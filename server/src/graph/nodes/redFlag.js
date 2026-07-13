import { llmService, serializeSharedContext } from "../../services/llmService.js";

export async function redFlagNode(state) {
  const { companyName, researchData, sharedContext } = state;

  const context = sharedContext?.overview
    ? serializeSharedContext(sharedContext)
    : (researchData?.general || researchData?.news || [])
        .slice(0, 3)
        .map((r) => `- ${r.title}: ${(r.content || "").slice(0, 150)}`)
        .join("\n");

  if (!context?.trim()) {
    return { redFlags: { flags: [], summary: "No data for red flag analysis." } };
  }

  if (!llmService.isEnabled()) {
    return { redFlags: { flags: [], summary: "Fallback — LLM disabled." } };
  }

  try {
    const system = `You are a risk analyst. Identify the top red flags or concerns for this company using ONLY the data below.
Respond ONLY with valid JSON:
{"flags":[{"flag":"short title","description":"1 sentence","severity":"high|medium|low","sourceUrl":"url or empty"}],"summary":"1 sentence"}
Maximum 3 flags. If none found, return empty flags array.`;

    const user = `Company: ${companyName}\n\nData:\n${context}`;
    const res  = await llmService.callLLM("redFlag", system, user);
    console.log(`[RedFlag] Done. Latency: ${res.latency.toFixed(2)}s`);
    return { redFlags: res.data };
  } catch (err) {
    console.error("[RedFlag] Failed:", err.message);
    return {
      redFlags: {
        flags: [{ flag: "Analysis incomplete", description: `LLM error: ${err.message}`, severity: "low", sourceUrl: "" }],
        summary: "Fallback red flag analysis.",
      },
    };
  }
}
