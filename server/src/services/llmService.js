import { AsyncLocalStorage } from "node:async_hooks";
import { llmConfig } from "../config/llm.js";
import { GroqProvider } from "../providers/groqProvider.js";

const executionStore = new AsyncLocalStorage();

// ── Global rate-limit guard ───────────────────────────────────────────────────
// Keeps a module-level timestamp so delay is ALWAYS enforced between every
// Groq call, even across different pipeline nodes or execution contexts.
let globalLastCallAt = 0;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ── JSON extraction ───────────────────────────────────────────────────────────
function extractJSON(text) {
  if (!text || !text.trim()) return null;
  try { return JSON.parse(text.trim()); } catch {}

  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) {
    try { return JSON.parse(codeBlockMatch[1].trim()); } catch {}
  }

  let braceCount = 0, inString = false, escapeNext = false, startIdx = -1;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (escapeNext) { escapeNext = false; continue; }
    if (char === "\\") { escapeNext = true; continue; }
    if (char === '"') { inString = !inString; continue; }
    if (!inString) {
      if (char === "{") { if (!braceCount) startIdx = i; braceCount++; }
      else if (char === "}") {
        braceCount--;
        if (!braceCount && startIdx !== -1) {
          try { return JSON.parse(text.slice(startIdx, i + 1)); } catch {}
        }
      }
    }
  }
  return null;
}

// ── Shared context serializer — keeps context TINY to avoid token overflow ───
export function serializeSharedContext(sharedContext) {
  if (!sharedContext) return "";
  const overview = sharedContext.overview || {};
  const truncate = (str, max = 200) => str ? String(str).slice(0, max) : "N/A";

  // Only top-3 news items, 150 chars each
  const news = (sharedContext.latestNews || [])
    .slice(0, 3)
    .map((n) => `- ${n.title}: ${(n.content || "").slice(0, 150)}`)
    .join("\n");

  return [
    `Company: ${sharedContext.company?.stage || ""} | ${sharedContext.company?.industry || ""}`,
    `Summary: ${truncate(overview.businessSummary, 200)}`,
    `Revenue: ${truncate(overview.revenueModel, 150)}`,
    `Moat: ${truncate(overview.competitiveMoat, 150)}`,
    `Financials: ${truncate(overview.financialPerformance, 150)}`,
    `Risks: ${truncate(overview.majorRisks, 150)}`,
    `Sentiment: ${overview.marketSentiment || "N/A"}`,
    news ? `News:\n${news}` : "",
  ].filter(Boolean).join("\n");
}

// ── LLM Service ───────────────────────────────────────────────────────────────
class LLMService {
  constructor(config = llmConfig) {
    this.config = config;
    this.provider = new GroqProvider(config);
  }

  isEnabled() {
    return this.config.enabled && this.provider.isConfigured();
  }

  async withExecutionContext(fn) {
    const metrics = { totalCalls: 0, totalTokens: 0, calls: [], lastRequestAt: 0 };
    return executionStore.run(metrics, fn);
  }

  getExecutionMetrics() {
    return executionStore.getStore() || {};
  }

  // ── Main call methods ─────────────────────────────────────────────────────
  async callLLM(stage, systemPrompt, userPrompt) {
    return this._execute(stage, systemPrompt, userPrompt, true);
  }

  async callLLMText(stage, systemPrompt, userPrompt) {
    return this._execute(stage, systemPrompt, userPrompt, false);
  }

  // ── Core execute ──────────────────────────────────────────────────────────
  async _execute(stage, systemPrompt, userPrompt, parseJson) {
    if (!this.isEnabled()) {
      throw new Error("LLM service disabled or GROQ_API_KEY missing.");
    }

    // Always enforce global inter-call delay BEFORE the request
    await this._globalThrottle();

    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user",   content: userPrompt   },
    ];

    const options = parseJson ? { response_format: { type: "json_object" } } : {};
    const t0 = Date.now();

    const response = await this.provider.invoke(messages, options);
    const latency = (Date.now() - t0) / 1000;

    console.log(`[Groq] Stage: ${stage} | Latency: ${latency.toFixed(2)}s | Tokens: ${response.usage?.totalTokens ?? "?"}`);

    const data = parseJson ? extractJSON(response.content) : response.content;
    if (parseJson && !data) {
      throw new Error(`Groq returned non-JSON for stage "${stage}".`);
    }

    return {
      provider: this.provider.name,
      model:    this.provider.model,
      latency,
      data,
      usage:   response.usage,
      retries: response.attempt - 1,
    };
  }

  // ── Global throttle: always waits N ms since the last call ────────────────
  async _globalThrottle() {
    const delay = this.config.delayBetweenRequestsMs || 5000;
    const elapsed = Date.now() - globalLastCallAt;
    if (elapsed < delay) {
      const wait = delay - elapsed;
      console.log(`[LLM] Throttling ${wait}ms to respect rate limits...`);
      await sleep(wait);
    }
    globalLastCallAt = Date.now();
  }
}

export const llmService = new LLMService();
export default llmService;
