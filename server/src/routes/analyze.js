import { Router } from "express";
import { buildPipeline, PIPELINE_NODES } from "../graph/pipeline.js";
import { researchNode } from "../graph/nodes/research.js";
import { companySnapshotNode } from "../graph/nodes/snapshot.js";
import { bullNode } from "../graph/nodes/bull.js";
import { bearNode } from "../graph/nodes/bear.js";
import { redFlagNode } from "../graph/nodes/redFlag.js";
import { judgeNode } from "../graph/nodes/judge.js";
import { selfCritiqueNode } from "../graph/nodes/selfCritique.js";
import { config } from "../config/index.js";
import { getLLMExecutionMetrics, withLLMExecutionContext } from "../services/llm.js";

const router = Router();

function createExecutionStatuses() {
  return Object.fromEntries(PIPELINE_NODES.map((node) => [node.id, "Pending"]));
}

function logExecutionSummary(statuses, startedAt) {
  const metrics = getLLMExecutionMetrics();
  const elapsedSeconds = ((Date.now() - startedAt) / 1000).toFixed(2);

  console.log([
    "Execution Summary",
    "",
    `Research: ${statuses.research}`,
    `Company Snapshot: ${statuses.company_snapshot}`,
    `Bull: ${statuses.bull_agent}`,
    `Bear: ${statuses.bear_agent}`,
    `Red Flag: ${statuses.red_flag}`,
    `Judge: ${statuses.judge}`,
    `Self Critique: ${statuses.self_critique}`,
    "",
    `Total Time: ${elapsedSeconds} seconds`,
    `Total Tokens: ${metrics.totalTokens}`,
    `Retries: ${metrics.totalRetries}`,
  ].join("\n"));
}

router.post("/analyze", async (req, res) => {
  const { companyName, persona = "growth" } = req.body;

  if (!companyName || typeof companyName !== "string" || companyName.trim().length === 0) {
    return res.status(400).json({
      error: "Company name is required",
      message: "Please provide a valid company name to analyze.",
    });
  }

  const validPersonas = ["conservative", "growth", "esg"];
  const normalizedPersona = validPersonas.includes(persona) ? persona : "growth";
  const executionStatuses = createExecutionStatuses();
  const executionStartedAt = Date.now();

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  let clientDisconnected = false;
  req.on("aborted", () => { clientDisconnected = true; });
  res.on("close", () => { clientDisconnected = true; });

  const heartbeatInterval = setInterval(() => {
    if (clientDisconnected) {
      clearInterval(heartbeatInterval);
      return;
    }

    try {
      res.write(": heartbeat\n\n");
    } catch {
      clientDisconnected = true;
      clearInterval(heartbeatInterval);
    }
  }, 8000);

  function sendSSE(event, data) {
    if (clientDisconnected) return;

    try {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    } catch {
      clientDisconnected = true;
      clearInterval(heartbeatInterval);
    }
  }

  const startedNodes = new Set();
  const completedNodes = new Set();

  try {
    await withLLMExecutionContext(async () => {
      const pipeline = buildPipeline();
      const trimmedCompanyName = companyName.trim();

      executionStatuses.research = "Running";
      sendSSE("node_start", {
        node: "research",
        message: `Researching ${trimmedCompanyName}...`,
      });
      startedNodes.add("research");

      const stream = await pipeline.stream(
        { companyName: trimmedCompanyName, persona: normalizedPersona },
        { streamMode: "updates" }
      );

      for await (const chunk of stream) {
        if (clientDisconnected) break;

        for (const [nodeName, nodeOutput] of Object.entries(chunk)) {
          if (nodeName === "__start__" || nodeName === "__end__") continue;

          completedNodes.add(nodeName);
          executionStatuses[nodeName] = "Success";

          let payload = {};
          let message = "";

          switch (nodeName) {
            case "research":
              payload = { researchData: nodeOutput.researchData };
              message = `Found ${nodeOutput.researchData?.totalSources || 0} sources`;
              break;
            case "company_snapshot":
              payload = { companySnapshot: nodeOutput.companySnapshot };
              message = `Profile: ${nodeOutput.companySnapshot?.name || trimmedCompanyName}`;
              break;
            case "bull_agent":
              payload = nodeOutput.bullCase;
              message = `Bull case: ${nodeOutput.bullCase?.arguments?.length || 0} arguments`;
              break;
            case "bear_agent":
              payload = nodeOutput.bearCase;
              message = `Bear case: ${nodeOutput.bearCase?.arguments?.length || 0} arguments`;
              break;
            case "red_flag": {
              payload = nodeOutput.redFlags;
              const flagCount = nodeOutput.redFlags?.flags?.length || 0;
              message = flagCount > 0
                ? `Found ${flagCount} red flag${flagCount > 1 ? "s" : ""}`
                : "No significant red flags found";
              break;
            }
            case "judge":
              payload = nodeOutput.verdict;
              message = `Verdict: ${nodeOutput.verdict?.decision || "Unknown"} (${nodeOutput.verdict?.confidence || 0}%)`;
              break;
            case "self_critique": {
              payload = nodeOutput.critique;
              const adjusted = nodeOutput.critique?.confidenceAdjustment > 0;
              message = adjusted
                ? `Confidence adjusted: ${nodeOutput.critique.originalConfidence}% -> ${nodeOutput.critique.revisedConfidence}%`
                : "Verdict confirmed";
              break;
            }
            default:
              payload = nodeOutput;
              message = `${nodeName} completed`;
          }

          sendSSE("node_complete", { node: nodeName, message, payload });

          if (config.executionMode === "parallel") {
            if (nodeName === "company_snapshot") {
              for (const analystId of ["bull_agent", "bear_agent", "red_flag"]) {
                if (!startedNodes.has(analystId)) {
                  const analystNode = PIPELINE_NODES.find((node) => node.id === analystId);
                  executionStatuses[analystId] = "Running";
                  sendSSE("node_start", {
                    node: analystId,
                    message: `${analystNode.icon} ${analystNode.label}...`,
                  });
                  startedNodes.add(analystId);
                }
              }
            } else if (["bull_agent", "bear_agent", "red_flag"].includes(nodeName)) {
              const allAnalystsComplete = ["bull_agent", "bear_agent", "red_flag"]
                .every((id) => completedNodes.has(id));

              if (allAnalystsComplete && !startedNodes.has("judge")) {
                const judgeNodeDef = PIPELINE_NODES.find((node) => node.id === "judge");
                executionStatuses.judge = "Running";
                sendSSE("node_start", {
                  node: "judge",
                  message: `${judgeNodeDef.icon} ${judgeNodeDef.label}...`,
                });
                startedNodes.add("judge");
              }
            } else if (nodeName === "judge" && !startedNodes.has("self_critique")) {
              const critiqueNode = PIPELINE_NODES.find((node) => node.id === "self_critique");
              executionStatuses.self_critique = "Running";
              sendSSE("node_start", {
                node: "self_critique",
                message: `${critiqueNode.icon} ${critiqueNode.label}...`,
              });
              startedNodes.add("self_critique");
            }
          } else {
            const nodeIndex = PIPELINE_NODES.findIndex((node) => node.id === nodeName);
            if (nodeIndex >= 0 && nodeIndex < PIPELINE_NODES.length - 1) {
              const nextNode = PIPELINE_NODES[nodeIndex + 1];
              if (!startedNodes.has(nextNode.id)) {
                executionStatuses[nextNode.id] = "Running";
                sendSSE("node_start", {
                  node: nextNode.id,
                  message: `${nextNode.icon} ${nextNode.label}...`,
                });
                startedNodes.add(nextNode.id);
              }
            }
          }

          if (nodeOutput.errors && nodeOutput.errors.length > 0) {
            for (const error of nodeOutput.errors) {
              sendSSE("error", { node: nodeName, message: error });
            }
          }
        }
      }

      sendSSE("done", { message: "Analysis complete" });
      logExecutionSummary(executionStatuses, executionStartedAt);
    });
  } catch (error) {
    console.error("Pipeline execution error:", error);
    sendSSE("error", {
      node: "pipeline",
      message: error.message || "An unexpected error occurred during analysis.",
    });
    sendSSE("done", { message: "Analysis completed with errors" });

    const runningNode = Object.entries(executionStatuses).find(([, status]) => status === "Running");
    if (runningNode) {
      executionStatuses[runningNode[0]] = "Failed";
    }
    logExecutionSummary(executionStatuses, executionStartedAt);
  } finally {
    clearInterval(heartbeatInterval);
    if (!res.writableEnded) {
      res.end();
    }
  }
});

router.post("/debug-node", async (req, res) => {
  const { node, companyName, persona, state: customState = {} } = req.body;
  if (!node || typeof node !== "string") {
    return res.status(400).json({ error: "node is required" });
  }

  const validNodes = {
    research: researchNode,
    company_snapshot: companySnapshotNode,
    bull_agent: bullNode,
    bear_agent: bearNode,
    red_flag: redFlagNode,
    judge: judgeNode,
    self_critique: selfCritiqueNode,
  };

  const selectedNode = validNodes[node];
  if (!selectedNode) {
    return res.status(400).json({ error: `Unknown node: ${node}` });
  }

  if (!companyName || typeof companyName !== "string" || companyName.trim().length === 0) {
    return res.status(400).json({ error: "companyName is required" });
  }

  const state = {
    companyName: companyName.trim(),
    persona: persona || "growth",
    ...customState,
  };

  try {
    const result = await withLLMExecutionContext(() => selectedNode(state));
    return res.json({ node, result, state });
  } catch (error) {
    console.error(`Debug node ${node} failed:`, error);
    return res.status(500).json({ error: error.message || "Node execution failed" });
  }
});

export default router;
