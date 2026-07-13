import React, { useState } from "react";

export function SelfCritiqueCard({ critique }) {
  if (!critique || !critique.counterPoints || critique.counterPoints.length === 0) return null;

  const { counterPoints, originalConfidence, revisedConfidence, adjustmentNote, critiqueSummary } = critique;
  const isAdjusted = originalConfidence !== revisedConfidence;
  const [expanded, setExpanded] = useState(false);

  const displayPoints = expanded ? counterPoints : counterPoints.slice(0, 3);
  const hasMore = counterPoints.length > 3;

  return (
    <div className="card critique-card animate-fade-in-up" id="self-critique-card">
      <div className="card-title">
        <span
          style={{
            background: "rgba(245,158,11,0.12)",
            border: "1px solid rgba(245,158,11,0.25)",
            borderRadius: "10px",
            width: "36px",
            height: "36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.1rem",
            flexShrink: 0,
          }}
        >
          🔍
        </span>
        <span>Self-Critique &amp; Devil's Advocate</span>
        <span
          style={{
            fontSize: "0.72rem",
            background: "rgba(245,158,11,0.1)",
            border: "1px solid rgba(245,158,11,0.2)",
            color: "var(--warning)",
            padding: "0.2rem 0.55rem",
            borderRadius: "99px",
            fontWeight: 700,
            marginLeft: "auto",
            flexShrink: 0,
          }}
        >
          {counterPoints.length} Points
        </span>
      </div>

      {critiqueSummary && (
        <p
          style={{
            fontSize: "0.875rem",
            color: "var(--text-secondary)",
            margin: 0,
            fontStyle: "italic",
            lineHeight: 1.6,
            borderBottom: "1px solid rgba(245,158,11,0.1)",
            paddingBottom: "0.85rem",
          }}
        >
          {critiqueSummary}
        </p>
      )}

      <ul className="critique-bullets">
        {displayPoints.map((point, index) => (
          <li key={index} className="critique-bullet-item" style={{ animationDelay: `${index * 80}ms` }}>
            {point}
          </li>
        ))}
      </ul>

      {hasMore && (
        <button
          className="show-all-toggle-btn"
          onClick={() => setExpanded(!expanded)}
          style={{ alignSelf: "center", borderColor: "rgba(245,158,11,0.2)", color: "var(--warning)" }}
        >
          {expanded
            ? <><span>▲</span> Show Less</>
            : <><span>▼</span> Show All {counterPoints.length} Points</>
          }
        </button>
      )}

      {isAdjusted && (
        <div className="critique-adjustment-banner">
          <strong style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: "0.35rem", color: "var(--warning)" }}>
            <span>⚠️</span> Confidence Markdown Applied
          </strong>
          <span style={{ fontSize: "0.88rem" }}>
            The pipeline self-critiqued the original verdict of{" "}
            <strong style={{ color: "var(--text-primary)" }}>{originalConfidence}%</strong> confidence and
            adjusted it to{" "}
            <strong style={{ color: "var(--danger)" }}>{revisedConfidence}%</strong>.
          </span>
          {adjustmentNote && (
            <p style={{ margin: "0.5rem 0 0 0", fontSize: "0.82rem", opacity: 0.85 }}>
              Reason: {adjustmentNote}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
