import { tavily } from "@tavily/core";

const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });

/**
 * Normalize Tavily results into a consistent format.
 * @param {Array} results - Raw Tavily search results
 * @returns {Array<{title: string, url: string, content: string, score: number}>}
 */
function normalizeResults(results = []) {
  return results.map((r) => ({
    title: r.title || "Untitled",
    url: r.url || "",
    content: r.content || "",
    score: r.score || 0,
  }));
}

/**
 * Search for recent news about a company.
 * @param {string} query - Company name or search query
 * @returns {Promise<Array>} Normalized search results
 */
export async function searchNews(query) {
  try {
    const response = await withRetry(() => tvly.search(`${query} latest news funding announcements`, {
      topic: "news",
      searchDepth: "basic",
      maxResults: 5,
      timeRange: "month",
    }));
    return normalizeResults(response.results);
  } catch (error) {
    console.error("Tavily news search failed:", error.message);
    return [];
  }
}

/**
 * Search for financial analysis and metrics.
 * @param {string} query - Company name or search query
 * @returns {Promise<Array>} Normalized search results
 */
export async function searchFinance(query) {
  try {
    const response = await withRetry(() => tvly.search(`${query} financial analysis revenue earnings valuation`, {
      topic: "finance",
      searchDepth: "advanced",
      maxResults: 5,
    }));
    return normalizeResults(response.results);
  } catch (error) {
    console.error("Tavily finance search failed:", error.message);
    return [];
  }
}

/**
 * Search for general company information.
 * @param {string} query - Company name or search query
 * @returns {Promise<Array>} Normalized search results
 */
export async function searchGeneral(query) {
  try {
    const response = await withRetry(() => tvly.search(`${query} company overview industry headquarters founded`, {
      topic: "general",
      searchDepth: "basic",
      maxResults: 5,
    }));
    return normalizeResults(response.results);
  } catch (error) {
    console.error("Tavily general search failed:", error.message);
    return [];
  }
}

/**
 * Search specifically for red flags and controversies.
 * @param {string} query - Company name
 * @returns {Promise<Array>} Normalized search results
 */
export async function searchRedFlags(query) {
  try {
    const response = await withRetry(() => tvly.search(`${query} lawsuit controversy scandal regulatory issues problems`, {
      topic: "news",
      searchDepth: "advanced",
      maxResults: 5,
    }));
    return normalizeResults(response.results);
  } catch (error) {
    console.error("Tavily red flags search failed:", error.message);
    return [];
  }
}

/**
 * Retry wrapper with exponential backoff for transient Tavily errors (429/503)
 */
async function withRetry(fn, retries = 4, baseDelay = 500) {
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      const status = err?.status || err?.statusCode || err?.response?.status;
      const message = err?.message || "";
      const retryable = [429, 503].includes(status) || /rate limit|too many requests/i.test(message);
      if (!retryable || i === retries) throw err;
      const delay = baseDelay * Math.pow(2, i);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}
