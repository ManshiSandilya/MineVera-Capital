import { ChatGroq } from "@langchain/groq";
import { llmConfig } from "../config/llm.js";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getRetryAfterMs(error) {
  const retryAfterHeader =
    error?.response?.headers?.["retry-after"]
    ?? error?.response?.headers?.get?.("retry-after")
    ?? error?.headers?.["retry-after"];

  if (!retryAfterHeader) return null;

  const numericSeconds = Number.parseFloat(retryAfterHeader);
  if (Number.isFinite(numericSeconds)) {
    return Math.max(0, Math.round(numericSeconds * 1000));
  }

  const retryDateMs = Date.parse(retryAfterHeader);
  if (Number.isNaN(retryDateMs)) {
    return null;
  }

  return Math.max(0, retryDateMs - Date.now());
}

function classifyProviderError(error) {
  const status =
    error?.status
    ?? error?.statusCode
    ?? error?.response?.status
    ?? error?.cause?.status;

  const message = error?.message || "Unknown Groq error";
  const isTimeout = /timeout/i.test(message);
  const isRateLimit = status === 429 || /429|rate limit|too many requests/i.test(message);

  return {
    status,
    message,
    retryAfterMs: getRetryAfterMs(error),
    isTimeout,
    isRateLimit,
    isRetryable: isTimeout || isRateLimit,
  };
}

function computeBackoffDelayMs(attempt) {
  const delay = llmConfig.initialRetryDelayMs * (2 ** (attempt - 1));
  return Math.min(delay, llmConfig.maxRetryDelayMs);
}

function extractTextContent(response) {
  if (typeof response?.content === "string") {
    return response.content;
  }

  if (Array.isArray(response?.content)) {
    return response.content
      .map((part) => {
        if (typeof part === "string") return part;
        if (typeof part?.text === "string") return part.text;
        return "";
      })
      .join("");
  }

  return "";
}

function normalizeUsage(response) {
  const usage = response?.response_metadata?.tokenUsage || response?.usage_metadata;
  return {
    promptTokens: usage?.promptTokens ?? usage?.input_tokens ?? 0,
    completionTokens: usage?.completionTokens ?? usage?.output_tokens ?? 0,
    totalTokens: usage?.totalTokens ?? usage?.total_tokens ?? 0,
  };
}

export class GroqProvider {
  constructor(config = llmConfig) {
    this.config = config;
    this.client = new ChatGroq({
      apiKey: process.env.GROQ_API_KEY,
      model: config.model,
      temperature: config.temperature,
      maxTokens: config.maxOutputTokens,
      maxRetries: 0,
    });
  }

  get name() {
    return "groq";
  }

  get model() {
    return this.config.model;
  }

  isConfigured() {
    return this.config.enabled && this.config.apiKeyConfigured;
  }

  async invoke(messages, options = {}) {
    if (!this.isConfigured()) {
      throw new Error("Groq provider is disabled or GROQ_API_KEY is missing.");
    }

    for (let attempt = 1; attempt <= this.config.maxRetries + 1; attempt += 1) {
      const startedAt = Date.now();

      try {
        const response = await this.invokeWithTimeout(messages, options);
        const latencyMs = Date.now() - startedAt;

        return {
          provider: this.name,
          model: this.model,
          content: extractTextContent(response),
          latencyMs,
          usage: normalizeUsage(response),
          attempt,
        };
      } catch (error) {
        const classified = classifyProviderError(error);
        const hasAttemptsRemaining = attempt <= this.config.maxRetries;

        if (classified.isRetryable && hasAttemptsRemaining) {
          const delayMs = classified.retryAfterMs ?? computeBackoffDelayMs(attempt);
          await sleep(delayMs);
          continue;
        }

        const wrappedError = new Error(classified.message);
        wrappedError.provider = this.name;
        wrappedError.model = this.model;
        wrappedError.attempt = attempt;
        wrappedError.status = classified.status;
        wrappedError.retryAfterMs = classified.retryAfterMs;
        wrappedError.isRetryable = classified.isRetryable;
        wrappedError.isRateLimit = classified.isRateLimit;
        throw wrappedError;
      }
    }

    throw new Error("Groq provider exhausted all retries.");
  }

  async invokeWithTimeout(messages, options) {
    const invokePromise = this.client.invoke(messages, options);
    const timeoutPromise = (async () => {
      await sleep(this.config.requestTimeoutMs);
      throw new Error(`Groq request timeout after ${this.config.requestTimeoutMs} ms`);
    })();

    return Promise.race([invokePromise, timeoutPromise]);
  }
}

