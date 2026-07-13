import { llmService } from "../../services/llmService.js";

export async function companySnapshotNode(state) {
  const { companyName, researchData } = state;

  const allData = [
    ...(researchData?.general  || []),
    ...(researchData?.news     || []),
    ...(researchData?.financials || []),
  ];

  const defaultSnapshot = {
    name: companyName, industry: "Unknown", founded: "Unknown",
    hq: "Unknown", stage: "Unknown",
    description: "Insufficient public data.",
  };

  if (allData.length === 0 || !llmService.isEnabled()) {
    return {
      companySnapshot: defaultSnapshot,
      overview: {},
      sharedContext: {
        company: defaultSnapshot, overview: {},
        latestNews: researchData?.news || [],
        financialHighlights: researchData?.financials || [],
      },
    };
  }

  // Keep only top-5 snippets, 200 chars each — avoids token overflow
  const snippets = allData
    .slice(0, 5)
    .map((r) => `- ${r.title}: ${(r.content || "").slice(0, 200)}`)
    .join("\n");

  try {
    const system = `You are an investment research analyst.
Extract a company snapshot and brief overview.
IMPORTANT: The provided data snippets are usually recent news. Use your OWN general knowledge to fill in basic static facts like industry, founded year, headquarters, and stage if they aren't in the data.

Respond ONLY with valid JSON:
{
  "companySnapshot":{"name":"string","industry":"string","founded":"string","hq":"string","stage":"Public|Private|Startup|Unknown","description":"1 sentence overview of what the company does"},
  "overview":{"businessSummary":"2 sentences","revenueModel":"1 sentence","competitiveMoat":"1 sentence","financialPerformance":"1 sentence","recentDevelopments":"1 sentence based on provided data","marketSentiment":"bullish|bearish|neutral|mixed","majorRisks":"1 sentence","keyOpportunities":"1 sentence"}
}`;

    const user = `Company: ${companyName}\n\nData:\n${snippets}`;
    const res  = await llmService.callLLM("overview", system, user);
    console.log(`[Snapshot] Done. Latency: ${res.latency.toFixed(2)}s`);

    const snap     = res.data?.companySnapshot || defaultSnapshot;
    const overview = res.data?.overview        || {};

    return {
      companySnapshot: snap,
      overview,
      sharedContext: {
        company: snap,
        overview,
        latestNews:          (researchData?.news      || []).slice(0, 3),
        financialHighlights: (researchData?.financials || []).slice(0, 3),
      },
    };
  } catch (err) {
    console.error("[Snapshot] Failed:", err.message);
    return {
      companySnapshot: defaultSnapshot,
      overview: {},
      sharedContext: {
        company: defaultSnapshot, overview: {},
        latestNews: researchData?.news || [],
        financialHighlights: researchData?.financials || [],
      },
    };
  }
}
