import "dotenv/config";
import { llmConfig } from "./llm.js";

export const config = {
  port: Number.parseInt(process.env.PORT, 10) || 3001,
  groqApiKey: process.env.GROQ_API_KEY,
  executionMode: llmConfig.executionMode,
  llm: llmConfig,
};

if (config.llm.enabled && !config.groqApiKey) {
  console.warn("Warning: GROQ_API_KEY is not set while LLM execution is enabled.");
}

