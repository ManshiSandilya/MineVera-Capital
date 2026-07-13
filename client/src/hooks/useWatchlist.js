import { useState, useCallback } from "react";

const STORAGE_KEY = "investiq_watchlist";

function load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
}

function save(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState(() => load());

  const addToWatchlist = useCallback((companyName, verdict, persona) => {
    setWatchlist(prev => {
      if (prev.find(i => i.name === companyName)) return prev;
      const next = [
        { id: Date.now(), name: companyName, verdict, persona, addedAt: new Date().toISOString() },
        ...prev,
      ].slice(0, 20);
      save(next);
      return next;
    });
  }, []);

  const removeFromWatchlist = useCallback((id) => {
    setWatchlist(prev => {
      const next = prev.filter(i => i.id !== id);
      save(next);
      return next;
    });
  }, []);

  const isWatched = useCallback(
    (name) => watchlist.some(i => i.name.toLowerCase() === name?.toLowerCase()),
    [watchlist]
  );

  const clearWatchlist = useCallback(() => {
    setWatchlist([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return { watchlist, addToWatchlist, removeFromWatchlist, isWatched, clearWatchlist };
}
