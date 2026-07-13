const DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile";

function parseInteger(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseFloatValue(value, fallback) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const llmConfig = {
  enabled: process.env.USE_LLM !== "false",
  provider: "groq",
  apiKeyConfigured: Boolean(process.env.GROQ_API_KEY),
  model: process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL,
  maxRetries: parseInteger(process.env.MAX_RETRIES, 3),
  initialRetryDelayMs: parseInteger(process.env.INITIAL_RETRY_DELAY_MS, 1000),
  maxRetryDelayMs: parseInteger(process.env.MAX_RETRY_DELAY_MS, 8000),
  delayBetweenRequestsMs: parseInteger(process.env.DELAY_BETWEEN_AGENTS_MS, 1500),
  requestTimeoutMs: parseInteger(process.env.REQUEST_TIMEOUT, 60000),
  temperature: parseFloatValue(process.env.LLM_TEMPERATURE, 0.3),
  maxOutputTokens: parseInteger(process.env.LLM_MAX_OUTPUT_TOKENS, 8192),
  executionMode: process.env.EXECUTION_MODE === "parallel" ? "parallel" : "sequential",
  enableCache: process.env.LLM_CACHE === "true",
};

