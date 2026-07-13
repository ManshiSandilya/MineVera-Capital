import React, { useState, useEffect, useRef } from "react";
import { Header }            from "./components/Header";
import { SearchInput }       from "./components/SearchInput";
import { StreamingProgress } from "./components/StreamingProgress";
import { CompanySnapshot }   from "./components/CompanySnapshot";
import { VerdictCard }       from "./components/VerdictCard";
import { AnalysisCard }      from "./components/AnalysisCard";
import { SelfCritiqueCard }  from "./components/SelfCritiqueCard";
import { ReasoningTrace }    from "./components/ReasoningTrace";
import { SourcesList }       from "./components/SourcesList";
import { QueryHistory }      from "./components/QueryHistory";
import { ExportButton }      from "./components/ExportButton";
import { ParticleBackground }from "./components/ParticleBackground";
import { StockChart }        from "./components/StockChart";
import { CompareMode }       from "./components/CompareMode";
import { WatchlistPanel }    from "./components/WatchlistPanel";
import { SplashScreen }      from "./components/SplashScreen";

import { useSSE }          from "./hooks/useSSE";
import { useQueryHistory } from "./hooks/useQueryHistory";
import { useWatchlist }    from "./hooks/useWatchlist";

import "./styles/index.css";
import "./styles/components.css";
import "./styles/animations.css";
import "./styles/features.css";

export default function App() {
  const [showSplash, setShowSplash]     = useState(true);
  const [theme, setTheme]               = useState(() => localStorage.getItem("minivera_theme") || "dark");
  const [sidebarTab, setSidebarTab] = useState("history");
  const [searchedName, setSearchedName]     = useState("");
  const [selectedPersona, setSelectedPersona] = useState("growth");
  const [showCompare, setShowCompare]       = useState(false);
  const [viewingHistoryId, setViewingHistoryId] = useState(null);

  const { startAnalysis, nodeStatuses, results, isStreaming, error, reset } = useSSE();
  const { history, addEntry, clearHistory } = useQueryHistory();
  const { watchlist, addToWatchlist, removeFromWatchlist, isWatched, clearWatchlist } = useWatchlist();

  // Track last saved to avoid double-saving
  const lastSavedRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("minivera_theme", theme);
  }, [theme]);

  // Save to history when streaming finishes and verdict is ready
  useEffect(() => {
    if (!isStreaming && results?.verdict && searchedName && !viewingHistoryId) {
      const key = `${searchedName}-${results.verdict.decision}`;
      if (lastSavedRef.current !== key) {
        lastSavedRef.current = key;
        addEntry(searchedName, selectedPersona, results);
      }
    }
  }, [isStreaming, results?.verdict, searchedName, viewingHistoryId]);

  const handleSearch = (name, persona) => {
    setSearchedName(name);
    setSelectedPersona(persona);
    setViewingHistoryId(null);
    reset();
    startAnalysis(name, persona);
  };

  const handleHistorySelect = (id) => {
    setViewingHistoryId(id);
    setSearchedName("");
    reset();
  };

  const handleWatchlistSelect = (name) => handleSearch(name, selectedPersona);

  const handleReset = () => {
    setSearchedName("");
    setViewingHistoryId(null);
    reset();
  };

  const handleReanalyze = () => {
    if (searchedName) {
      setViewingHistoryId(null);
      reset();
      startAnalysis(searchedName, selectedPersona);
    }
  };

  const handleToggleWatch = () => {
    const name = viewingHistoryId
      ? history.find(i => i.id === viewingHistoryId)?.companyName
      : searchedName;
    const verdict = activeResults?.verdict?.decision;
    if (!name || !verdict) return;
    if (isWatched(name)) {
      const item = watchlist.find(i => i.name.toLowerCase() === name.toLowerCase());
      if (item) removeFromWatchlist(item.id);
    } else {
      addToWatchlist(name, verdict, selectedPersona);
    }
  };

  // Decide what to display
  const historyEntry = viewingHistoryId ? history.find(i => i.id === viewingHistoryId) : null;
  const activeResults = historyEntry ? historyEntry.fullResults : results;
  const displayName   = historyEntry ? historyEntry.companyName : searchedName;
  const displayPersona = historyEntry ? historyEntry.persona : selectedPersona;
  const showResults   = !!(activeResults?.verdict);

  return (
    <>
      {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
      <ParticleBackground />

      {/* ── Fixed sidebar ──────────────────────────────────────── */}
      <div className="app-sidebar" style={{
        position: "fixed", top: 0, left: 0, bottom: 0,
        width: 285, zIndex: 20,
        display: "flex", flexDirection: "column",
      }}>
        {/* Brand */}
        <div style={{
          padding: "1rem 1rem 0.85rem",
          borderBottom: "1px solid rgba(139,92,246,0.15)",
          background: "linear-gradient(180deg,rgba(124,58,237,0.1),transparent)",
          flexShrink: 0,
        }}>
          <div style={{
            fontFamily: "var(--font-display)", fontWeight: 900,
            fontSize: "1rem", letterSpacing: "-0.02em",
            background: "linear-gradient(135deg,#a78bfa,#06b6d4)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
          }}>MineVera Capital</div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.55rem", color: "rgba(139,92,246,0.6)", letterSpacing: "0.12em", marginTop: "0.12rem" }}>
            AI RESEARCH DASHBOARD
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", borderBottom: "1px solid rgba(139,92,246,0.15)", flexShrink: 0 }}>
          {[
            { id: "history",   icon: "📜", label: "History",   count: history.length   },
            { id: "watchlist", icon: "⭐", label: "Watchlist", count: watchlist.length },
          ].map(tab => (
            <button key={tab.id} onClick={() => setSidebarTab(tab.id)} style={{
              flex: 1, padding: "0.65rem 0.3rem",
              background: sidebarTab === tab.id ? "rgba(139,92,246,0.1)" : "transparent",
              borderBottom: sidebarTab === tab.id ? "2px solid #8b5cf6" : "2px solid transparent",
              border: "none", cursor: "pointer",
              fontFamily: "var(--font-mono)", fontSize: "0.65rem", fontWeight: 700,
              color: sidebarTab === tab.id ? "#c4b5fd" : "rgba(139,92,246,0.5)",
              transition: "all 0.2s ease",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem",
            }}>
              {tab.icon} {tab.label}
              {tab.count > 0 && (
                <span style={{
                  background: sidebarTab === tab.id ? "#7c3aed" : "rgba(139,92,246,0.2)",
                  color: sidebarTab === tab.id ? "#fff" : "rgba(200,190,255,0.7)",
                  fontFamily: "var(--font-mono)", fontSize: "0.58rem", fontWeight: 800,
                  padding: "0.06rem 0.35rem", borderRadius: 99,
                }}>{tab.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* Tab content — fills rest of sidebar */}
        <div style={{ flex: 1, minHeight: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          {sidebarTab === "history" ? (
            <QueryHistory
              history={history}
              onSelect={handleHistorySelect}
              onClear={clearHistory}
              currentActiveId={viewingHistoryId}
            />
          ) : (
            <WatchlistPanel
              watchlist={watchlist}
              onSelect={handleWatchlistSelect}
              onRemove={removeFromWatchlist}
              onClear={clearWatchlist}
            />
          )}
        </div>
      </div>

      {/* ── Main content — offset by sidebar width ───────────────── */}
      <div style={{
        marginLeft: 285,
        width: "calc(100% - 285px)",
        minHeight: "100vh",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        padding: "2rem 2.25rem",
        gap: "1.75rem",
        position: "relative",
        zIndex: 1,
      }}>
        <Header theme={theme} onToggleTheme={() => setTheme(p => p === "dark" ? "light" : "dark")} onReset={handleReset} />

        {/* Compare button */}
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "-1rem" }}>
          <button className="export-btn" onClick={() => setShowCompare(true)} id="compare-mode-btn">
            ⚔️ Compare Companies
          </button>
        </div>

        {/* Search */}
        <SearchInput
          onSubmit={handleSearch}
          isDisabled={isStreaming}
          initialCompanyName={displayName}
          initialPersona={displayPersona}
        />

        {/* Error */}
        {error && (
          <div className="error-callout animate-fade-in" id="analysis-error-message">
            <span>⚠️</span>
            <span><strong>Error:</strong> {error}</span>
          </div>
        )}

        {/* Pipeline */}
        {isStreaming && <StreamingProgress nodeStatuses={nodeStatuses} />}

        {/* Results */}
        {showResults && (
          <div id="report-content" style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
            <div className="actions-row">
              <span className="analysis-date">
                📅 {new Date(activeResults.researchData?.searchedAt || Date.now()).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}
              </span>
              <ExportButton companyName={displayName} disabled={isStreaming} />
            </div>

            <CompanySnapshot snapshot={activeResults.companySnapshot} />
            <StockChart companyName={displayName} />

            <VerdictCard
              verdict={activeResults.verdict}
              critique={activeResults.critique}
              persona={displayPersona}
              isWatched={isWatched(displayName)}
              onToggleWatch={handleToggleWatch}
              onReanalyze={!viewingHistoryId ? handleReanalyze : undefined}
            />

            <div className="analysis-grid">
              <AnalysisCard title="Bull Case" icon="📈" type="bull"
                items={activeResults.bullCase?.arguments} summary={activeResults.bullCase?.summary} />
              <AnalysisCard title="Bear Case" icon="📉" type="bear"
                items={activeResults.bearCase?.arguments} summary={activeResults.bearCase?.summary} />
            </div>

            <AnalysisCard title="Red Flags" icon="🚩" type="redFlag"
              items={activeResults.redFlags?.flags} summary={activeResults.redFlags?.summary} />

            <SelfCritiqueCard critique={activeResults.critique} />
            <ReasoningTrace reasoning={activeResults.verdict?.reasoning} />
            <SourcesList sources={activeResults.sources} />
          </div>
        )}
      </div>

      {/* Compare overlay */}
      {showCompare && <CompareMode onClose={() => setShowCompare(false)} history={history} />}
    </>
  );
}
