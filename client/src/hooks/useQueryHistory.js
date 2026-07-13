import { useState, useEffect, useCallback } from "react";

const HISTORY_KEY = "investiq_query_history";
const MAX_HISTORY_ENTRIES = 20;

export function useQueryHistory() {
  const [history, setHistory] = useState([]);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY);
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load search history:", e);
    }
  }, []);

  const addEntry = useCallback((companyName, persona, results) => {
    if (!results || !results.verdict) return;

    setHistory((prev) => {
      // Avoid duplicate company entries in history (move most recent to top)
      const filtered = prev.filter(
        (item) => item.companyName.toLowerCase() !== companyName.toLowerCase()
      );

      const newEntry = {
        id: crypto.randomUUID(),
        companyName,
        persona,
        verdict: results.verdict.decision,
        confidence: results.critique?.revisedConfidence ?? results.verdict.confidence,
        timestamp: new Date().toISOString(),
        fullResults: results,
      };

      const updated = [newEntry, ...filtered].slice(0, MAX_HISTORY_ENTRIES);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getEntry = useCallback((id) => {
    return history.find((item) => item.id === id);
  }, [history]);

  const clearHistory = useCallback(() => {
    localStorage.removeItem(HISTORY_KEY);
    setHistory([]);
  }, []);

  return {
    history,
    addEntry,
    getEntry,
    clearHistory,
  };
}
