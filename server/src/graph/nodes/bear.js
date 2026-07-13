import { llmService, serializeSharedContext } from "../../services/llmService.js";

export async function bearNode(state) {
  const { companyName, researchData, sharedContext } = state;

  const context = sharedContext?.overview
    ? serializeSharedContext(sharedContext)
    : (researchData?.general || researchData?.news || [])
        .slice(0, 3)
        .map((r) => `- ${r.title}: ${(r.content || "").slice(0, 150)}`)
        .join("\n");

  if (!context?.trim()) {
    return { bearCase: { arguments: [], summary: "Insufficient data." } };
  }

  if (!llmService.isEnabled()) {
    return {
      bearCase: {
        arguments: [{ point: "Market risks detected", evidence: context.slice(0, 120), sourceUrl: "", strength: "suggestive" }],
        summary: "Fallback bear case.",
      },
    };
  }

  try {
    const system = `You are a bearish investment analyst. Build the strongest case AGAINST investing in this company using ONLY the data below. Be concise.
Respond ONLY with valid JSON:
{"arguments":[{"point":"title","evidence":"2 sentences max","sourceUrl":"url or empty","strength":"strong|moderate|suggestive"}],"summary":"1 sentence"}
Maximum 3 arguments.`;

    const user = `Company: ${companyName}\n\nData:\n${context}`;
    const res  = await llmService.callLLM("bear", system, user);
    console.log(`[Bear] Done. Latency: ${res.latency.toFixed(2)}s`);
    return { bearCase: res.data };
  } catch (err) {
    console.error("[Bear] Failed:", err.message);
    return {
      bearCase: {
        arguments: [{ point: "Risk factors present", evidence: context.slice(0, 120), sourceUrl: "", strength: "suggestive" }],
        summary: `Fallback — LLM error: ${err.message}`,
      },
    };
  }
}
