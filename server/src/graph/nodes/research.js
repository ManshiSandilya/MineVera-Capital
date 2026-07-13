import { searchNews, searchFinance, searchGeneral, searchRedFlags } from "../../services/tavily.js";

/**
 * Research Node â€” Gathers data from Tavily exactly once.
 *
 * @param {object} state
 * @returns {object}
 */
export async function researchNode(state) {
  const { companyName } = state;
  const errors = [];
  const startedAt = Date.now();

  if (!process.env.TAVILY_API_KEY) {
    const fallbackSources = [
      {
        title: `${companyName} overview`,
        url: `https://example.com/${encodeURIComponent(companyName)}`,
        content: `Fallback research summary for ${companyName}. Tavily search is unavailable, so placeholder content is being used.`,
        score: 0.9,
      },
      {
        title: `${companyName} market context`,
        url: `https://example.com/${encodeURIComponent(companyName)}-context`,
        content: `Fallback market context for ${companyName}. This data is intentionally lightweight and used for local validation.`,
        score: 0.8,
      },
    ];

    return {
      researchData: {
        news: fallbackSources,
        financials: fallbackSources,
        general: fallbackSources,
        redFlagsSearch: fallbackSources,
        totalSources: fallbackSources.length,
        insufficientData: false,
        searchedAt: new Date().toISOString(),
      },
      sources: fallbackSources,
      errors: ["Tavily API key is missing. Research node used fallback data."],
      metrics: {
        steps: {
          research: {
            provider: "tavily",
            latency: (Date.now() - startedAt) / 1000,
            status: "warning",
          },
        },
      },
    };
  }

  const newsResults = await searchNews(companyName);
  const financeResults = await searchFinance(companyName);
  const generalResults = await searchGeneral(companyName);
  const redFlagsResults = await searchRedFlags(companyName);

  const allResults = [...newsResults, ...financeResults, ...generalResults, ...redFlagsResults];

  if (allResults.length < 3) {
    errors.push(
      `Limited public information found for "${companyName}". Only ${allResults.length} sources discovered. Results may be less reliable.`
    );
  }

  const researchData = {
    news: newsResults,
    financials: financeResults,
    general: generalResults,
    redFlagsSearch: redFlagsResults,
    totalSources: allResults.length,
    insufficientData: allResults.length < 3,
    searchedAt: new Date().toISOString(),
  };

  const sources = allResults.map((result) => ({
    title: result.title,
    url: result.url,
    content: result.content,
    score: result.score,
  }));

  const latency = (Date.now() - startedAt) / 1000;
  console.log(`[Tavily]\nResearch completed\nLatency: ${latency.toFixed(2)} s`);

  return {
    researchData,
    sources,
    errors,
    metrics: {
      steps: {
        research: {
          provider: "tavily",
          latency,
          status: errors.length > 0 ? "warning" : "success",
        },
      },
    },
  };
}

