import { llmService } from "../../services/llmService.js";

export async function selfCritiqueNode(state) {
  const { companyName, verdict, bullCase, bearCase, redFlags } = state;

  if (!verdict) {
    return { critique: { points: [], confidenceAdjustment: 0, revisedConfidence: 0, adjustmentNote: "" } };
  }

  if (!llmService.isEnabled()) {
    return {
      critique: {
        points: ["LLM disabled — no self-critique available."],
        confidenceAdjustment: 0,
        revisedConfidence: verdict.confidence || 50,
        adjustmentNote: "N/A",
      },
    };
  }

  try {
    const system = `You are a devil's advocate reviewing an investment verdict. Identify flaws or blind spots.
Respond ONLY with valid JSON:
{"points":["flaw 1","flaw 2"],"confidenceAdjustment":-20 to 0,"adjustmentNote":"1 sentence reason"}
Max 2 points. confidenceAdjustment must be 0 or negative.`;

    const user = `Company: ${companyName}
Verdict: ${verdict.decision} (${verdict.confidence}% confidence)
Bull summary: ${bullCase?.summary?.slice(0, 150) || "N/A"}
Bear summary: ${bearCase?.summary?.slice(0, 150) || "N/A"}
Red flags: ${(redFlags?.flags || []).map((f) => f.flag).slice(0, 3).join(", ") || "None"}`;

    const res = await llmService.callLLM("selfCritique", system, user);
    console.log(`[SelfCritique] Done. Latency: ${res.latency.toFixed(2)}s`);

    const adj = res.data?.confidenceAdjustment || 0;
    return {
      critique: {
        points: res.data?.points || [],
        confidenceAdjustment: Math.abs(adj),
        revisedConfidence: Math.max(0, (verdict.confidence || 50) + adj),
        adjustmentNote: res.data?.adjustmentNote || "",
      },
    };
  } catch (err) {
    console.error("[SelfCritique] Failed:", err.message);
    return {
      critique: {
        points: [`Self-critique failed: ${err.message}`],
        confidenceAdjustment: 0,
        revisedConfidence: verdict.confidence || 50,
        adjustmentNote: "Could not complete self-critique.",
      },
    };
  }
}
