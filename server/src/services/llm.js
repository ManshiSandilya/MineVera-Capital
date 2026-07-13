import { llmService } from "./llmService.js";

export function isLLMEnabled() {
  return llmService.isEnabled();
}

export function withLLMExecutionContext(fn) {
  return llmService.withExecutionContext(fn);
}

export function getLLMExecutionMetrics() {
  return llmService.getExecutionMetrics();
}

export async function callLLM(systemPrompt, userPrompt) {
  const result = await llmService.callLLM("analyst", systemPrompt, userPrompt);
  return result.data;
}

export async function callLLMText(systemPrompt, userPrompt) {
  const result = await llmService.callLLMText("analyst", systemPrompt, userPrompt);
  return result.data;
}
