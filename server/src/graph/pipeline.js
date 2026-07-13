import { StateGraph, START, END } from "@langchain/langgraph";
import { InvestmentState } from "./state.js";
import { researchNode } from "./nodes/research.js";
import { companySnapshotNode } from "./nodes/snapshot.js";
import { redFlagNode } from "./nodes/redFlag.js";
import { bullNode } from "./nodes/bull.js";
import { bearNode } from "./nodes/bear.js";
import { judgeNode } from "./nodes/judge.js";
import { selfCritiqueNode } from "./nodes/selfCritique.js";
import { config } from "../config/index.js";

/**
 * Build and compile the Investment Research Agent pipeline.
 * 
 * Graph structure supports both sequential and parallel analyst runs
 * depending on environmental variables.
 * 
 * @returns {CompiledGraph} The compiled LangGraph pipeline
 */
export function buildPipeline() {
  const workflow = new StateGraph(InvestmentState)
    // Register all nodes
    .addNode("research", researchNode)
    .addNode("company_snapshot", companySnapshotNode)
    .addNode("bull_agent", bullNode)
    .addNode("bear_agent", bearNode)
    .addNode("red_flag", redFlagNode)
    .addNode("judge", judgeNode)
    .addNode("self_critique", selfCritiqueNode);

  // Initial stage
  workflow.addEdge(START, "research");
  workflow.addEdge("research", "company_snapshot");

  // Analyst stage logic (Parallel vs Sequential)
  const isParallel = config.executionMode === "parallel";
  console.log(`[Pipeline] Building StateGraph in ${isParallel ? "PARALLEL" : "SEQUENTIAL"} execution mode.`);

  if (isParallel) {
    // Fan-out: Snapshot starts all analysts in parallel
    workflow.addEdge("company_snapshot", "bull_agent");
    workflow.addEdge("company_snapshot", "bear_agent");
    workflow.addEdge("company_snapshot", "red_flag");

    // Fan-in: All analysts must finish before Judge executes
    workflow.addEdge("bull_agent", "judge");
    workflow.addEdge("bear_agent", "judge");
    workflow.addEdge("red_flag", "judge");
  } else {
    // Sequential fallback: snapshot -> bull -> bear -> red_flag -> judge
    workflow.addEdge("company_snapshot", "bull_agent");
    workflow.addEdge("bull_agent", "bear_agent");
    workflow.addEdge("bear_agent", "red_flag");
    workflow.addEdge("red_flag", "judge");
  }

  // Synthesis and Critique stage
  workflow.addEdge("judge", "self_critique");
  workflow.addEdge("self_critique", END);

  return workflow.compile();
}

/**
 * The node execution order for streaming progress tracking.
 */
export const PIPELINE_NODES = [
  { id: "research", label: "Research", icon: "📊" },
  { id: "company_snapshot", label: "Company Overview", icon: "🏢" },
  { id: "bull_agent", label: "Bull Case", icon: "📈" },
  { id: "bear_agent", label: "Bear Case", icon: "📉" },
  { id: "red_flag", label: "Red Flags", icon: "🚩" },
  { id: "judge", label: "Verdict", icon: "⚖️" },
  { id: "self_critique", label: "Self-Critique", icon: "🔍" },
];

/** All analysis nodes */
export const PARALLEL_NODES = ["company_snapshot", "bull_agent", "bear_agent", "red_flag"];
