import { useState, useCallback, useRef } from "react";

/**
 * Custom hook to stream analysis progress and results from the Express SSE endpoint.
 * Exposes startAnalysis, nodeStatuses, results, isStreaming, error, and reset.
 */
export function useSSE() {
  const [nodeStatuses, setNodeStatuses] = useState({});
  const [results, setResults] = useState({});
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  
  const activeReaderRef = useRef(null);
  const abortControllerRef = useRef(null);

  const reset = useCallback(() => {
    setNodeStatuses({});
    setResults({});
    setIsStreaming(false);
    setError(null);
  }, []);

  const startAnalysis = useCallback(async (companyName, persona) => {
    // Reset previous states
    setNodeStatuses({});
    setResults({});
    setError(null);
    setIsStreaming(true);

    // Cancel any active stream/fetch
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    // In dev: Vite proxy handles /api → localhost:3001
    // In production: VITE_API_URL points to the deployed backend (e.g. Render)
    let apiBase = import.meta.env.VITE_API_URL || "";
    if (apiBase.endsWith("/")) {
      apiBase = apiBase.slice(0, -1);
    }

    try {
      const response = await fetch(`${apiBase}/api/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ companyName, persona }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        let errData;
        try {
          errData = await response.json();
        } catch {
          errData = { message: `Server error: ${response.statusText}` };
        }
        throw new Error(errData.message || "Failed to start analysis");
      }

      if (!response.body) {
        throw new Error("No response body received from server");
      }

      const reader = response.body.getReader();
      activeReaderRef.current = reader;
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
      
        // Normalize CRLF to LF and split by double newlines which separate SSE events
        buffer = buffer.replace(/\r/g, "");
        const eventBlocks = buffer.split("\n\n");
        
        // Keep the last partial block in the buffer
        buffer = eventBlocks.pop() || "";

        for (const block of eventBlocks) {
          if (!block.trim()) continue;

          // Ignore comment/heartbeat lines that start with ':'
          if (block.trim().startsWith(":")) continue;

          // Parse event name and event data from the block
          let eventType = "message";
          let dataStr = "";

          const lines = block.split("\n");
          for (const line of lines) {
            if (line.startsWith("event:")) {
              eventType = line.slice(6).trim();
            } else if (line.startsWith("data:")) {
              dataStr += (line.slice(5).trim());
            }
          }

          if (!dataStr) continue;

          try {
            const parsedData = JSON.parse(dataStr);
            
            if (eventType === "node_start") {
              const { node, message } = parsedData;
              setNodeStatuses((prev) => ({
                ...prev,
                [node]: { status: "running", message },
              }));
            } else if (eventType === "node_complete") {
              const { node, message, payload } = parsedData;
              
              setNodeStatuses((prev) => ({
                ...prev,
                [node]: { status: "complete", message },
              }));

              // Accumulate results
              setResults((prev) => {
                const next = { ...prev };
                if (node === "research") {
                  next.researchData = payload.researchData;
                } else if (node === "company_snapshot") {
                  next.companySnapshot = payload.companySnapshot;
                } else if (node === "red_flag") {
                  next.redFlags = payload;
                } else if (node === "bull_agent") {
                  next.bullCase = payload;
                } else if (node === "bear_agent") {
                  next.bearCase = payload;
                } else if (node === "judge") {
                  next.verdict = payload;
                } else if (node === "self_critique") {
                  next.critique = payload;
                }
                return next;
              });
            } else if (eventType === "error") {
              const { node, message } = parsedData;
              setNodeStatuses((prev) => ({
                ...prev,
                [node || "general"]: { status: "error", message },
              }));
              setError(message);
            } else if (eventType === "done") {
              setIsStreaming(false);
            }
          } catch (e) {
            console.error("Failed to parse SSE data packet:", e, dataStr);
          }
        }
      }
      setIsStreaming(false);
    } catch (err) {
      if (err.name === "AbortError") {
        console.log("Analysis stream aborted by user/new request");
        return;
      }
      setError(err.message || "An unexpected error occurred.");
      setIsStreaming(false);
      console.error("SSE stream error:", err);
    }
  }, []);

  const injectResult = useCallback((cachedResult) => {
    setNodeStatuses({
      research: { status: "complete", message: "Loaded from cache" },
      judge: { status: "complete", message: "Loaded from cache" }
    });
    setResults(cachedResult);
    setIsStreaming(false);
    setError(null);
  }, []);

  return {
    startAnalysis,
    injectResult,
    nodeStatuses,
    results,
    isStreaming,
    error,
    reset,
  };
}
