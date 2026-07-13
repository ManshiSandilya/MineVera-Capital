import { Annotation } from "@langchain/langgraph";

/**
 * LangGraph state schema for the Investment Research Agent pipeline.
 * 
 * Each node reads from and writes to this shared state.
 * Fields with reducers (sources, errors, metrics) accumulate values from parallel nodes.
 * All other fields use last-write-wins semantics.
 */
export const InvestmentState = Annotation.Root({
  // ─── Inputs ──────────────────────────────────────────────
  /** The company name to research */
  companyName: Annotation,

  /** Investor persona: "conservative" | "growth" | "esg" */
  persona: Annotation,

  // ─── Research & Overview Outputs ─────────────────────────
  /** Aggregated research data from web searches */
  researchData: Annotation,

  /** Quick company info: industry, founded, HQ, stage */
  companySnapshot: Annotation,

  /** Synthesized investment overview from Groq */
  overview: Annotation,

  /** Shared unified context for downstream agents */
  sharedContext: Annotation,

  // ─── Analysis Node Outputs ───────────────────────────────
  /** Red flags: { flags: [{flag, severity, description, sourceUrl}] } */
  redFlags: Annotation,

  /** Bull case: { arguments: [{point, evidence, sourceUrl, strength}] } */
  bullCase: Annotation,

  /** Bear case: { arguments: [{point, evidence, sourceUrl, strength}] } */
  bearCase: Annotation,

  // ─── Synthesis Outputs ───────────────────────────────────
  /** Judge verdict: { decision, confidence, positives, risks, reasoning } */
  verdict: Annotation,

  // ─── Self-Critique Outputs ───────────────────────────────
  /** Critique: { counterPoints, revisedConfidence, originalConfidence, adjustmentNote } */
  critique: Annotation,

  // ─── Accumulated Data (with reducers for parallel safety) ─
  /** All sources collected across nodes */
  sources: Annotation({
    reducer: (a, b) => {
      const existing = new Set(a.map((s) => s.url));
      const newSources = b.filter((s) => !existing.has(s.url));
      return [...a, ...newSources];
    },
    default: () => [],
  }),

  /** Error messages accumulated across nodes */
  errors: Annotation({
    reducer: (a, b) => [...a, ...b],
    default: () => [],
  }),

  /** Metrics tracker for performance profiling and costs */
  metrics: Annotation({
    reducer: (a, b) => {
      const merged = { ...a, ...b };
      merged.steps = { ...(a.steps || {}), ...(b.steps || {}) };
      merged.tokenUsage = {
        promptTokens: (a.tokenUsage?.promptTokens || 0) + (b.tokenUsage?.promptTokens || 0),
        completionTokens: (a.tokenUsage?.completionTokens || 0) + (b.tokenUsage?.completionTokens || 0),
        totalTokens: (a.tokenUsage?.totalTokens || 0) + (b.tokenUsage?.totalTokens || 0),
      };
      merged.retries = (a.retries || 0) + (b.retries || 0);
      return merged;
    },
    default: () => ({
      startTime: Date.now(),
      steps: {},
      retries: 0,
      tokenUsage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
    }),
  }),
});
