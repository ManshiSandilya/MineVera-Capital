import React, { useState } from "react";
import { useSSE } from "../hooks/useSSE";
import { StreamingProgress } from "./StreamingProgress";

const PERSONAS = ["growth", "conservative", "esg"];

const verdictColor = (v) => {
  const l = (v || "watch").toLowerCase();
  return l === "invest" ? "#10b981" : l === "pass" ? "#f43f5e" : "#f59e0b";
};

// Truncate at the nearest word boundary so text never cuts mid-word
function trunc(str, max = 120) {
  if (!str) return "N/A";
  if (str.length <= max) return str;
  const cut = str.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut) + "…";
}

/* ── Comparison Table ──────────────────────────────────────── */
function ComparisonTable({ nameA, nameB, resultsA, resultsB }) {
  const vA = resultsA?.verdict;
  const vB = resultsB?.verdict;
  if (!vA || !vB) return null;

  const bullA = resultsA?.bullCase?.arguments || [];
  const bullB = resultsB?.bullCase?.arguments || [];
  const bearA = resultsA?.bearCase?.arguments || [];
  const bearB = resultsB?.bearCase?.arguments || [];
  const flagA = resultsA?.redFlags?.flags || [];
  const flagB = resultsB?.redFlags?.flags || [];

  const rows = [
    {
      label: "Verdict",
      a: <span style={{ color: verdictColor(vA.decision), fontWeight: 800, fontFamily: "var(--font-mono)", fontSize: "0.85rem", textTransform: "uppercase" }}>{vA.decision}</span>,
      b: <span style={{ color: verdictColor(vB.decision), fontWeight: 800, fontFamily: "var(--font-mono)", fontSize: "0.85rem", textTransform: "uppercase" }}>{vB.decision}</span>,
      winner: vA.decision?.toLowerCase() === "invest" && vB.decision?.toLowerCase() !== "invest" ? "a"
            : vB.decision?.toLowerCase() === "invest" && vA.decision?.toLowerCase() !== "invest" ? "b"
            : null,
    },
    {
      label: "AI Confidence",
      a: `${vA.confidence ?? "?"}%`,
      b: `${vB.confidence ?? "?"}%`,
      winner: (vA.confidence ?? 0) > (vB.confidence ?? 0) ? "a" : (vB.confidence ?? 0) > (vA.confidence ?? 0) ? "b" : null,
    },
    {
      label: "Bull Arguments",
      a: `${bullA.length} points`,
      b: `${bullB.length} points`,
      winner: bullA.length > bullB.length ? "a" : bullB.length > bullA.length ? "b" : null,
    },
    {
      label: "Bear Arguments",
      a: `${bearA.length} risks`,
      b: `${bearB.length} risks`,
      winner: bearA.length < bearB.length ? "a" : bearB.length < bearA.length ? "b" : null, // fewer bears = better
    },
    {
      label: "Red Flags",
      a: `${flagA.length} flags`,
      b: `${flagB.length} flags`,
      winner: flagA.length < flagB.length ? "a" : flagB.length < flagA.length ? "b" : null, // fewer = better
    },
    {
      label: "High-Severity Flags",
      a: `${flagA.filter(f => f.severity === "high").length}`,
      b: `${flagB.filter(f => f.severity === "high").length}`,
      winner: flagA.filter(f => f.severity === "high").length < flagB.filter(f => f.severity === "high").length ? "a"
            : flagB.filter(f => f.severity === "high").length < flagA.filter(f => f.severity === "high").length ? "b"
            : null,
    },
    {
      label: "Bull Strength",
      a: bullA.some(a => a.strength === "strong") ? "Strong 💪" : bullA.length ? "Moderate" : "Weak",
      b: bullB.some(a => a.strength === "strong") ? "Strong 💪" : bullB.length ? "Moderate" : "Weak",
      winner: null,
    },
    {
      label: "Overall Summary",
      a: trunc(resultsA?.bullCase?.summary, 110),
      b: trunc(resultsB?.bullCase?.summary, 110),
      winner: null,
      isText: true,
    },
  ];

  // Compute overall winner
  let scoreA = 0, scoreB = 0;
  rows.forEach(r => { if (r.winner === "a") scoreA++; else if (r.winner === "b") scoreB++; });
  const overallWinner = scoreA > scoreB ? nameA : scoreB > scoreA ? nameB : null;
  const overallColor  = overallWinner === nameA ? "#8b5cf6" : "#06b6d4";

  return (
    <div style={{ padding: "0 1.5rem 1.5rem" }}>
      {/* Winner banner */}
      {overallWinner && (
        <div style={{
          background: `linear-gradient(135deg, ${overallColor}18, ${overallColor}08)`,
          border: `1px solid ${overallColor}40`,
          borderRadius: 16, padding: "1rem 1.5rem",
          display: "flex", alignItems: "center", gap: "1rem",
          marginBottom: "1.25rem",
        }}>
          <span style={{ fontSize: "2rem" }}>🏆</span>
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.1rem", color: overallColor }}>
              {overallWinner} wins
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "0.1rem" }}>
              {scoreA} vs {scoreB} advantage categories
            </div>
          </div>
        </div>
      )}

      {/* Comparison table */}
      <div style={{
        border: "1px solid var(--border-color)", borderRadius: 16, overflow: "hidden",
        background: "rgba(5,3,20,0.6)",
      }}>
        {/* Table header */}
        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr 1fr",
          background: "rgba(139,92,246,0.1)",
          borderBottom: "1px solid var(--border-color)",
        }}>
          {[
            { label: "Metric", align: "left", color: "var(--text-muted)" },
            { label: nameA, align: "center", color: "#8b5cf6" },
            { label: nameB, align: "center", color: "#06b6d4" },
          ].map((h, i) => (
            <div key={i} style={{
              padding: "0.75rem 1rem",
              fontFamily: "var(--font-mono)", fontSize: "0.72rem", fontWeight: 800,
              color: h.color, textAlign: h.align, textTransform: "uppercase", letterSpacing: "0.08em",
            }}>{h.label}</div>
          ))}
        </div>

        {/* Rows */}
        {rows.map((row, i) => (
          <div key={i} style={{
            display: "grid", gridTemplateColumns: "1fr 1fr 1fr",
            borderBottom: i < rows.length - 1 ? "1px solid var(--border-color)" : "none",
            background: i % 2 === 0 ? "transparent" : "rgba(139,92,246,0.03)",
          }}>
            {/* Metric label */}
            <div style={{
              padding: "0.7rem 1rem",
              fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "var(--text-muted)",
              display: "flex", alignItems: "center",
              borderRight: "1px solid var(--border-color)",
            }}>{row.label}</div>

            {/* Company A value */}
            <div style={{
              padding: "0.7rem 1rem", textAlign: "center",
              fontFamily: row.isText ? "var(--font-family)" : "var(--font-mono)",
              fontSize: row.isText ? "0.72rem" : "0.82rem",
              color: row.winner === "a" ? "#10b981" : "var(--text-primary)",
              fontWeight: row.winner === "a" ? 700 : 500,
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.35rem",
              borderRight: "1px solid var(--border-color)",
            }}>
              {row.winner === "a" && <span style={{ fontSize: "0.7rem" }}>✅</span>}
              {typeof row.a === "string" ? <span>{row.a}</span> : row.a}
            </div>

            {/* Company B value */}
            <div style={{
              padding: "0.7rem 1rem", textAlign: "center",
              fontFamily: row.isText ? "var(--font-family)" : "var(--font-mono)",
              fontSize: row.isText ? "0.72rem" : "0.82rem",
              color: row.winner === "b" ? "#10b981" : "var(--text-primary)",
              fontWeight: row.winner === "b" ? 700 : 500,
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.35rem",
            }}>
              {row.winner === "b" && <span style={{ fontSize: "0.7rem" }}>✅</span>}
              {typeof row.b === "string" ? <span>{row.b}</span> : row.b}
            </div>
          </div>
        ))}
      </div>

      {/* Key differences */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "1.25rem" }}>
        {[
          {
            name: nameA, color: "#8b5cf6",
            verdict: vA.decision,
            reasoning: vA.reasoning || "No reasoning available.",
            topBull: trunc(bullA[0]?.point, 90) || "—",
            topBear: trunc(bearA[0]?.point, 90) || "—",
          },
          {
            name: nameB, color: "#06b6d4",
            verdict: vB.decision,
            reasoning: vB.reasoning || "No reasoning available.",
            topBull: trunc(bullB[0]?.point, 90) || "—",
            topBear: trunc(bearB[0]?.point, 90) || "—",
          },
        ].map((col) => (
          <div key={col.name} style={{
            background: `${col.color}08`,
            border: `1px solid ${col.color}25`,
            borderRadius: 14, padding: "1rem 1.1rem",
          }}>
            <div style={{
              fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.9rem",
              color: col.color, marginBottom: "0.65rem",
              display: "flex", alignItems: "center", gap: "0.5rem",
            }}>
              {col.name}
              <span style={{
                fontFamily: "var(--font-mono)", fontSize: "0.65rem",
                background: `${verdictColor(col.verdict)}18`,
                color: verdictColor(col.verdict),
                border: `1px solid ${verdictColor(col.verdict)}40`,
                padding: "0.1rem 0.45rem", borderRadius: 99, textTransform: "uppercase",
              }}>{col.verdict}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                <span style={{ color: "#10b981", fontWeight: 700 }}>📈 </span>{col.topBull}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                <span style={{ color: "#f43f5e", fontWeight: 700 }}>📉 </span>{col.topBear}
              </div>
              <div style={{
                fontFamily: "var(--font-mono)", fontSize: "0.68rem",
                color: "var(--text-muted)", lineHeight: 1.6, marginTop: "0.25rem",
                borderTop: "1px solid var(--border-color)", paddingTop: "0.5rem",
              }}>
                {trunc(col.reasoning, 300)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Main Compare Component ────────────────────────────────── */
export function CompareMode({ onClose, history = [] }) {
  const [companyA, setCompanyA] = useState("");
  const [companyB, setCompanyB] = useState("");
  const [persona,  setPersona]  = useState("growth");
  const [started,  setStarted]  = useState(false);

  const sseA = useSSE();
  const sseB = useSSE();

  const bothDone = !sseA.isStreaming && !sseB.isStreaming && sseA.results?.verdict && sseB.results?.verdict;

  const handleCompare = async (e) => {
    e.preventDefault();
    if (!companyA.trim() || !companyB.trim()) return;
    setStarted(true);
    
    // Helper to find cached history
    const findCached = (name) => history.find(
      i => i.companyName.toLowerCase() === name.toLowerCase() && i.persona === persona
    );

    const cachedA = findCached(companyA.trim());
    const cachedB = findCached(companyB.trim());

    // A analysis
    if (cachedA) {
      sseA.injectResult(cachedA.fullResults);
    } else {
      sseA.startAnalysis(companyA.trim(), persona);
    }

    // B analysis (staggered if not cached to avoid Groq limits)
    if (cachedB) {
      setTimeout(() => sseB.injectResult(cachedB.fullResults), 500);
    } else {
      setTimeout(() => sseB.startAnalysis(companyB.trim(), persona), cachedA ? 0 : 8000);
    }
  };

  const handleReset = () => {
    setStarted(false);
    sseA.reset();
    sseB.reset();
    setCompanyA("");
    setCompanyB("");
  };

  return (
    /* Full-screen overlay with its own scroll */
    <div style={{
      position: "fixed", inset: 0,
      background: "rgba(2,3,15,0.9)",
      backdropFilter: "blur(12px)",
      zIndex: 100,
      overflowY: "auto",           /* ← scrollable overlay */
      display: "flex",
      justifyContent: "center",
      padding: "1.5rem 1rem 3rem",
    }}>
      <div style={{
        width: "100%", maxWidth: 1100,
        background: "rgba(5,3,22,0.98)",
        border: "1px solid rgba(139,92,246,0.25)",
        borderRadius: 24,
        boxShadow: "0 32px 80px rgba(0,0,0,0.7), 0 0 60px rgba(124,58,237,0.15)",
        display: "flex", flexDirection: "column",
        height: "fit-content",    /* ← grows with content */
      }}>

        {/* ── Header ── */}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "1.25rem 1.75rem",
          borderBottom: "1px solid var(--border-color)",
          background: "linear-gradient(180deg, rgba(124,58,237,0.08), transparent)",
          borderRadius: "24px 24px 0 0",
          position: "sticky", top: 0, zIndex: 10,
          backdropFilter: "blur(20px)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div style={{
              width: 38, height: 38, borderRadius: 11,
              background: "linear-gradient(135deg,#7c3aed,#06b6d4)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "1.1rem", boxShadow: "0 0 14px rgba(124,58,237,0.4)",
            }}>⚔️</div>
            <div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.15rem", letterSpacing: "-0.02em" }}>
                Compare Mode
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.62rem", color: "var(--text-muted)", letterSpacing: "0.08em" }}>
                HEAD-TO-HEAD INVESTMENT ANALYSIS
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {started && (
              <button onClick={handleReset} style={{
                background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.3)",
                borderRadius: 10, padding: "0.4rem 0.9rem", cursor: "pointer",
                fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--primary-light)",
                transition: "all 0.2s ease",
              }}>🔄 New</button>
            )}
            <button onClick={onClose} style={{
              background: "var(--surface-primary)", border: "1px solid var(--border-color)",
              borderRadius: 10, width: 36, height: 36,
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", color: "var(--text-muted)", fontSize: "1rem",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(244,63,94,0.12)"; e.currentTarget.style.color = "#f43f5e"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "var(--surface-primary)"; e.currentTarget.style.color = "var(--text-muted)"; }}>✕</button>
          </div>
        </div>

        {/* ── Input form ── */}
        {!started && (
          <form onSubmit={handleCompare} style={{
            display: "flex", flexDirection: "column", gap: "1.25rem",
            padding: "2rem 2.5rem", alignItems: "center",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", width: "100%", maxWidth: 680, flexWrap: "wrap" }}>
              {/* Company A */}
              <div style={{ flex: 1, minWidth: 200, display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                <label style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", fontWeight: 700, color: "#8b5cf6", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                  🅰 Company A
                </label>
                <input className="search-input-field" placeholder="e.g. Apple" value={companyA}
                  onChange={e => setCompanyA(e.target.value)} required
                  style={{ borderColor: "rgba(139,92,246,0.35)" }} />
              </div>

              {/* VS badge */}
              <div style={{
                fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 900,
                background: "linear-gradient(135deg,#7c3aed,#06b6d4)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                backgroundClip: "text", flexShrink: 0, marginTop: "1.4rem",
              }}>VS</div>

              {/* Company B */}
              <div style={{ flex: 1, minWidth: 200, display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                <label style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", fontWeight: 700, color: "#06b6d4", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                  🅱 Company B
                </label>
                <input className="search-input-field" placeholder="e.g. Microsoft" value={companyB}
                  onChange={e => setCompanyB(e.target.value)} required
                  style={{ borderColor: "rgba(6,182,212,0.35)" }} />
              </div>
            </div>

            {/* Persona */}
            <div style={{ display: "flex", gap: "0.5rem" }}>
              {PERSONAS.map(p => (
                <button key={p} type="button" onClick={() => setPersona(p)} style={{
                  padding: "0.45rem 1.1rem", borderRadius: 10, cursor: "pointer",
                  fontFamily: "var(--font-mono)", fontSize: "0.78rem", fontWeight: 700,
                  border: persona === p ? "none" : "1px solid var(--border-color)",
                  background: persona === p ? "linear-gradient(135deg,#7c3aed,#8b5cf6)" : "var(--surface-primary)",
                  color: persona === p ? "#fff" : "var(--text-muted)",
                  transition: "all 0.2s ease",
                  boxShadow: persona === p ? "0 4px 14px rgba(124,58,237,0.4)" : "none",
                }}>{p}</button>
              ))}
            </div>

            <button type="submit" style={{
              padding: "0.8rem 2.5rem",
              background: "linear-gradient(135deg,#7c3aed,#8b5cf6,#06b6d4)",
              color: "#fff", border: "none", borderRadius: 14,
              fontFamily: "var(--font-mono)", fontSize: "0.92rem", fontWeight: 800,
              letterSpacing: "0.04em", cursor: "pointer",
              boxShadow: "0 6px 24px rgba(124,58,237,0.4)",
              transition: "all 0.25s ease",
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 12px 36px rgba(124,58,237,0.55)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 6px 24px rgba(124,58,237,0.4)"; }}>
              ⚔️ Start Comparison
            </button>
          </form>
        )}

        {/* ── Side-by-side progress/results ── */}
        {started && (
          <>
            {/* Two columns — streaming progress */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1px 1fr", gap: 0 }}>
              {/* A column */}
              <div style={{ padding: "1.25rem 1.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <div style={{
                  fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.95rem",
                  color: "#8b5cf6", padding: "0.6rem 0.9rem",
                  background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.22)",
                  borderRadius: 12, textAlign: "center",
                }}>🅰 {companyA}</div>
                {sseA.isStreaming && <StreamingProgress nodeStatuses={sseA.nodeStatuses} compact />}
                {sseA.error && <div className="error-callout">⚠️ {sseA.error}</div>}
                {sseA.results?.verdict && (
                  <div style={{
                    padding: "0.9rem", background: `${verdictColor(sseA.results.verdict.decision)}10`,
                    border: `1px solid ${verdictColor(sseA.results.verdict.decision)}30`,
                    borderRadius: 12, textAlign: "center",
                  }}>
                    <div style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "1.4rem", color: verdictColor(sseA.results.verdict.decision) }}>
                      {sseA.results.verdict.decision?.toUpperCase()}
                    </div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
                      {sseA.results.verdict.confidence}% confidence
                    </div>
                  </div>
                )}
                {!sseA.isStreaming && !sseA.results?.verdict && !sseA.error && (
                  <div style={{ textAlign: "center", color: "var(--text-muted)", padding: "2rem", fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}>⏳ Waiting…</div>
                )}
              </div>

              {/* Divider */}
              <div style={{ background: "var(--border-color)" }} />

              {/* B column */}
              <div style={{ padding: "1.25rem 1.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <div style={{
                  fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.95rem",
                  color: "#06b6d4", padding: "0.6rem 0.9rem",
                  background: "rgba(6,182,212,0.08)", border: "1px solid rgba(6,182,212,0.22)",
                  borderRadius: 12, textAlign: "center",
                }}>🅱 {companyB}</div>
                {sseB.isStreaming && <StreamingProgress nodeStatuses={sseB.nodeStatuses} compact />}
                {sseB.error && <div className="error-callout">⚠️ {sseB.error}</div>}
                {sseB.results?.verdict && (
                  <div style={{
                    padding: "0.9rem", background: `${verdictColor(sseB.results.verdict.decision)}10`,
                    border: `1px solid ${verdictColor(sseB.results.verdict.decision)}30`,
                    borderRadius: 12, textAlign: "center",
                  }}>
                    <div style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "1.4rem", color: verdictColor(sseB.results.verdict.decision) }}>
                      {sseB.results.verdict.decision?.toUpperCase()}
                    </div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
                      {sseB.results.verdict.confidence}% confidence
                    </div>
                  </div>
                )}
                {!sseB.isStreaming && !sseB.results?.verdict && !sseB.error && (
                  <div style={{ textAlign: "center", color: "var(--text-muted)", padding: "2rem", fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}>⏳ Starts after A completes…</div>
                )}
              </div>
            </div>

            {/* ── Comparison Table — shows when BOTH are done ── */}
            {bothDone && (
              <>
                <div style={{
                  borderTop: "1px solid var(--border-color)",
                  padding: "1rem 1.5rem 0.5rem",
                  background: "rgba(139,92,246,0.05)",
                }}>
                  <div style={{
                    fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1rem",
                    letterSpacing: "-0.01em", display: "flex", alignItems: "center", gap: "0.6rem",
                  }}>
                    <span style={{
                      background: "linear-gradient(135deg,#7c3aed,#06b6d4)",
                      borderRadius: 8, width: 28, height: 28,
                      display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "0.9rem",
                    }}>📊</span>
                    Head-to-Head Comparison
                  </div>
                </div>
                <ComparisonTable
                  nameA={companyA} nameB={companyB}
                  resultsA={sseA.results} resultsB={sseB.results}
                />
              </>
            )}

            {/* Waiting for B hint */}
            {!bothDone && sseA.results?.verdict && !sseB.results?.verdict && (
              <div style={{
                borderTop: "1px solid var(--border-color)",
                padding: "1rem 1.5rem", textAlign: "center",
                fontFamily: "var(--font-mono)", fontSize: "0.8rem", color: "var(--text-muted)",
              }}>
                ⏳ Comparison table will appear when both analyses complete…
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
