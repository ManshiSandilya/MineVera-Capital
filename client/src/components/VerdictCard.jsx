import React, { useEffect, useRef } from "react";
import { RiskMeter } from "./RiskMeter";

export function VerdictCard({ verdict, critique, persona, isWatched, onToggleWatch, onReanalyze }) {
  if (!verdict) return null;

  const { decision, confidence, positives, risks, reasoning } = verdict;
  const svgBarRef = useRef(null);

  const isAdjusted      = critique && critique.confidenceAdjustment > 0;
  const finalConfidence = isAdjusted ? critique.revisedConfidence : confidence;
  const radius          = 36;
  const circumference   = 2 * Math.PI * radius;
  const strokeOffset    = circumference - (circumference * finalConfidence) / 100;
  const verdictLower    = (decision || "watch").toLowerCase();

  const personaLabels = {
    conservative: "🛡️ Conservative",
    growth:       "🚀 Growth",
    esg:          "🌱 ESG-Focused",
  };

  const verdictDesc = {
    invest: "Strong opportunity — evidence supports entering a position.",
    pass:   "High risk — avoid or wait for improved conditions.",
    watch:  "Mixed signals — monitor before committing capital.",
  };

  useEffect(() => {
    if (!svgBarRef.current) return;
    svgBarRef.current.style.strokeDashoffset = circumference;
    const t = setTimeout(() => {
      if (svgBarRef.current) svgBarRef.current.style.strokeDashoffset = strokeOffset;
    }, 150);
    return () => clearTimeout(t);
  }, [finalConfidence]);

  return (
    <div className={`card verdict-card ${verdictLower} animate-fade-in-up`} id="verdict-hero-card">

      {/* Left — verdict info */}
      <div className="verdict-info">
        <span className="verdict-tagline">Investment Verdict</span>

        <div className="verdict-badge" id="verdict-decision-badge">
          {decision?.toUpperCase()}
        </div>

        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
          <div className="verdict-persona">{personaLabels[persona] || "🚀 Growth"}</div>
        </div>

        <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", lineHeight: 1.55, maxWidth: 340 }}>
          {verdictDesc[verdictLower]}
        </p>

        <div className="verdict-chips">
          <span className="verdict-chip bull">📈 {positives?.length || 0} Bullish</span>
          <span className="verdict-chip bear">📉 {risks?.length    || 0} Risk Factors</span>
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: "0.65rem", marginTop: "0.35rem", flexWrap: "wrap" }}>
          {onToggleWatch && (
            <button
              onClick={onToggleWatch}
              title={isWatched ? "Remove from Watchlist" : "Add to Watchlist"}
              style={{
                display: "inline-flex", alignItems: "center", gap: "0.4rem",
                padding: "0.42rem 1rem", borderRadius: 10, cursor: "pointer",
                fontFamily: "var(--font-mono)", fontSize: "0.78rem", fontWeight: 700,
                border: `1px solid ${isWatched ? "rgba(245,158,11,0.5)" : "var(--border-color)"}`,
                background: isWatched ? "rgba(245,158,11,0.1)" : "var(--surface-primary)",
                color: isWatched ? "#f59e0b" : "var(--text-muted)",
                transition: "all 0.22s ease",
              }}
            >
              {isWatched ? "⭐ Watching" : "☆ Watchlist"}
            </button>
          )}
          {onReanalyze && (
            <button
              onClick={onReanalyze}
              title="Re-run analysis with fresh data"
              style={{
                display: "inline-flex", alignItems: "center", gap: "0.4rem",
                padding: "0.42rem 1rem", borderRadius: 10, cursor: "pointer",
                fontFamily: "var(--font-mono)", fontSize: "0.78rem", fontWeight: 700,
                border: "1px solid var(--border-color)",
                background: "var(--surface-primary)",
                color: "var(--text-muted)",
                transition: "all 0.22s ease",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(6,182,212,0.1)"; e.currentTarget.style.borderColor = "rgba(6,182,212,0.4)"; e.currentTarget.style.color = "var(--brand-cyan)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "var(--surface-primary)"; e.currentTarget.style.borderColor = "var(--border-color)"; e.currentTarget.style.color = "var(--text-muted)"; }}
            >
              🔄 Re-analyze
            </button>
          )}
        </div>
      </div>

      {/* Right — confidence ring + risk meter */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>

        {/* Confidence ring */}
        <div className="confidence-container">
          {isAdjusted && (
            <div className="confidence-adjustment-tag">
              <span style={{ fontSize: "0.68rem", color: "var(--text-muted)", fontWeight: 700, fontFamily: "var(--font-mono)" }}>
                Critique Adj.
              </span>
              <div className="confidence-change-flow">
                <span className="confidence-original">{confidence}%</span>
                <span style={{ color: "var(--text-muted)" }}>→</span>
                <span className="confidence-revised">{finalConfidence}%</span>
              </div>
            </div>
          )}

          <div className="confidence-svg-wrapper" title={`Confidence: ${finalConfidence}%`}>
            <svg width="100%" height="100%" viewBox="0 0 90 90">
              <defs>
                <linearGradient id="successGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#059669" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
              </defs>
              <circle cx="45" cy="45" r={radius} className="confidence-svg-bg" />
              <circle
                ref={svgBarRef}
                cx="45" cy="45" r={radius}
                className="confidence-svg-bar"
                strokeDasharray={circumference}
                strokeDashoffset={circumference}
              />
            </svg>
            <div className="confidence-text-inside">
              <span className="confidence-percentage" id="verdict-confidence-value">{finalConfidence}%</span>
              <span className="confidence-label">Confidence</span>
            </div>
          </div>
        </div>

        {/* Risk Meter */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.25rem" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.62rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
            Risk Score
          </span>
          <RiskMeter
            redFlags={[]} /* passed from parent if available */
            bearArgs={risks || []}
            confidence={finalConfidence}
          />
        </div>
      </div>
    </div>
  );
}
