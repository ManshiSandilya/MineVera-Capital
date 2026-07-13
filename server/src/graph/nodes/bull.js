import { llmService, serializeSharedContext } from "../../services/llmService.js";

export async function bullNode(state) {
  const { companyName, researchData, sharedContext } = state;

  const context = sharedContext?.overview
    ? serializeSharedContext(sharedContext)
    : (researchData?.general || researchData?.news || [])
        .slice(0, 3)
        .map((r) => `- ${r.title}: ${(r.content || "").slice(0, 150)}`)
        .join("\n");

  if (!context?.trim()) {
    return { bullCase: { arguments: [], summary: "Insufficient data." } };
  }

  if (!llmService.isEnabled()) {
    return {
      bullCase: {
        arguments: [{ point: "Positive signals detected", evidence: context.slice(0, 120), sourceUrl: "", strength: "suggestive" }],
        summary: "Fallback bull case.",
      },
    };
  }

  try {
    const system = `You are a bullish investment analyst. Build the strongest case FOR investing in this company using ONLY the data below. Be concise.
Respond ONLY with valid JSON:
{"arguments":[{"point":"title","evidence":"2 sentences max","sourceUrl":"url or empty","strength":"strong|moderate|suggestive"}],"summary":"1 sentence"}
Maximum 3 arguments.`;

    const user = `Company: ${companyName}\n\nData:\n${context}`;
    const res  = await llmService.callLLM("bull", system, user);
    console.log(`[Bull] Done. Latency: ${res.latency.toFixed(2)}s`);
    return { bullCase: res.data };
  } catch (err) {
    console.error("[Bull] Failed:", err.message);
    return {
      bullCase: {
        arguments: [{ point: "Growth potential", evidence: context.slice(0, 120), sourceUrl: "", strength: "suggestive" }],
        summary: `Fallback — LLM error: ${err.message}`,
      },
    };
  }
}
