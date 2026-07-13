import { llmService } from "../../services/llmService.js";

const PERSONA_PROMPTS = {
  conservative: "Weight risks 2x. Only give high confidence (>70) to proven, profitable companies with low debt.",
  growth:       "Weight upside potential. High confidence (>70) for strong growth trajectory even if currently unprofitable.",
  esg:          "Heavily weigh ESG factors. Penalise ethical/governance violations heavily in confidence score.",
};

export async function judgeNode(state) {
  const { companyName, persona, bullCase, bearCase, redFlags } = state;

  const bullArgs  = bullCase?.arguments || [];
  const bearArgs  = bearCase?.arguments || [];
  const flags     = redFlags?.flags     || [];

  const strongBulls  = bullArgs.filter(a => a.strength === "strong").length;
  const strongBears  = bearArgs.filter(a => a.strength === "strong").length;
  const highFlags    = flags.filter(f => f.severity === "high").length;
  const totalBulls   = bullArgs.length;
  const totalBears   = bearArgs.length;

  // Give the model a computed starting score so it calibrates around real data
  const rawScore = Math.min(95, Math.max(15,
    50
    + (strongBulls * 12)
    + (totalBulls  *  5)
    - (strongBears * 14)
    - (totalBears  *  6)
    - (highFlags   * 18)
  ));

  const bullPoints = bullArgs.slice(0, 3)
    .map(a => `+ [${a.strength}] ${a.point}: ${(a.evidence || "").slice(0, 80)}`).join("\n") || "None";
  const bearPoints = bearArgs.slice(0, 3)
    .map(a => `- [${a.strength}] ${a.point}: ${(a.evidence || "").slice(0, 80)}`).join("\n") || "None";
  const flagPoints = flags.slice(0, 3)
    .map(f => `! [${f.severity}] ${f.flag}: ${(f.description || "").slice(0, 80)}`).join("\n") || "None";

  if (!llmService.isEnabled()) {
    return {
      verdict: {
        decision: rawScore >= 60 ? "Invest" : rawScore >= 40 ? "Watch" : "Pass",
        confidence: rawScore,
        positives: bullArgs.slice(0, 2).map(a => ({ point: a.point, sourceUrl: a.sourceUrl || "" })),
        risks: flags.slice(0, 2).map(f => ({ point: f.flag, sourceUrl: f.sourceUrl || "" })),
        reasoning: "LLM disabled — score computed from bull/bear/flag balance.",
      },
    };
  }

  try {
    const system = `You are a senior investment analyst.
Persona: ${PERSONA_PROMPTS[persona] || PERSONA_PROMPTS.growth}

IMPORTANT SCORING RULES — confidence must reflect the actual evidence balance:
- Data suggests a starting score of approximately ${rawScore}/100
- Adjust UP (max +15) if bull arguments are unusually strong or numerous
- Adjust DOWN (max -15) if high-severity red flags or many bear arguments
- NEVER output 50 as confidence unless evidence is perfectly balanced
- confidence must be between 15 and 95
- decision: "Invest" if confidence >= 62, "Pass" if confidence <= 38, else "Watch"

Respond ONLY with valid JSON — no extra text:
{"decision":"Invest|Pass|Watch","confidence":<number>,"positives":[{"point":"text","sourceUrl":""}],"risks":[{"point":"text","sourceUrl":""}],"reasoning":"3 sentences explaining your verdict and how you weighted the evidence"}
Max 2 positives and 2 risks.`;

    const user = `Company: ${companyName} | Persona: ${persona}
Bull score signals: ${strongBulls} strong, ${totalBulls} total
Bear score signals: ${strongBears} strong, ${totalBears} total
High-severity red flags: ${highFlags}

BULL:\n${bullPoints}
BEAR:\n${bearPoints}
RED FLAGS:\n${flagPoints}`;

    const res = await llmService.callLLM("judge", system, user);
    console.log(`[Judge] Done. Latency: ${res.latency.toFixed(2)}s | Confidence: ${res.data?.confidence}`);

    // Safety clamp — ensure confidence is never the same default number
    if (res.data) {
      res.data.confidence = Math.min(95, Math.max(15, Math.round(res.data.confidence)));
      // If model returned 50 exactly without a clear balanced case, nudge it
      if (res.data.confidence === 50) {
        res.data.confidence = rawScore;
      }
    }

    return { verdict: res.data };
  } catch (err) {
    console.error("[Judge] Failed:", err.message);
    return {
      verdict: {
        decision: rawScore >= 60 ? "Invest" : rawScore >= 40 ? "Watch" : "Pass",
        confidence: rawScore,
        positives: bullArgs.slice(0, 1).map(a => ({ point: a.point, sourceUrl: a.sourceUrl || "" })),
        risks: flags.slice(0, 1).map(f => ({ point: f.flag, sourceUrl: f.sourceUrl || "" })),
        reasoning: `Score computed from evidence balance (${strongBulls} strong bulls, ${highFlags} high flags). LLM error: ${err.message}`,
      },
    };
  }
}
