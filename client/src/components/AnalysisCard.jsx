import React, { useState } from "react";

export function AnalysisCard({ title, icon, type, items = [], summary }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedItems, setExpandedItems] = useState(new Set());

  const displayItems = isExpanded ? items : items.slice(0, 4);
  const showToggle = items.length > 4;

  const getAccentClass = () => {
    if (type === "bull") return "bull-item";
    if (type === "bear") return "bear-item";
    return "red-flag-item";
  };

  const getTypeColor = () => {
    if (type === "bull") return "var(--success)";
    if (type === "bear") return "var(--danger)";
    return "var(--warning)";
  };

  const getTypeGlow = () => {
    if (type === "bull") return "rgba(16,185,129,0.12)";
    if (type === "bear") return "rgba(239,68,68,0.12)";
    return "rgba(245,158,11,0.12)";
  };

  const toggleItemExpand = (idx) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div
      className="card animate-fade-in-up"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
        borderColor: `${getTypeColor()}22`,
      }}
    >
      {/* Card Title */}
      <div className="card-title">
        <span
          style={{
            background: getTypeGlow(),
            border: `1px solid ${getTypeColor()}33`,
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
          {icon}
        </span>
        <span style={{ flex: 1 }}>{title}</span>
        <span
          style={{
            fontSize: "0.75rem",
            padding: "0.2rem 0.55rem",
            borderRadius: "99px",
            background: getTypeGlow(),
            color: getTypeColor(),
            border: `1px solid ${getTypeColor()}33`,
            fontWeight: 700,
            marginLeft: "auto",
            flexShrink: 0,
          }}
        >
          {items.length}
        </span>
      </div>

      {/* Summary */}
      {summary && (
        <p
          style={{
            fontSize: "0.875rem",
            color: "var(--text-secondary)",
            fontStyle: "italic",
            borderBottom: "1px solid var(--border-color)",
            paddingBottom: "0.85rem",
            margin: 0,
            lineHeight: 1.6,
          }}
        >
          {summary}
        </p>
      )}

      {/* Items */}
      {items.length === 0 ? (
        <div
          style={{
            color: "var(--text-muted)",
            fontSize: "0.88rem",
            textAlign: "center",
            padding: "2rem 0",
            opacity: 0.7,
          }}
        >
          No findings available.
        </div>
      ) : (
        <div className="analysis-list">
          {displayItems.map((item, idx) => {
            const pointTitle = item.point || item.flag;
            const description = item.evidence || item.description;
            const sourceUrl = item.sourceUrl;
            const isItemExpanded = expandedItems.has(idx);
            const isLong = description && description.length > 120;

            return (
              <div
                key={idx}
                className={`analysis-item ${getAccentClass()} ${item.strength ? `strength-${item.strength}` : ""} ${item.severity ? `severity-${item.severity}` : ""}`}
                style={{ animationDelay: `${idx * 60}ms` }}
              >
                <div className="analysis-point">
                  <span style={{ flex: 1 }}>{pointTitle}</span>
                  <div style={{ display: "flex", gap: "0.4rem", alignItems: "center", flexShrink: 0 }}>
                    {item.severity && (
                      <span className={`severity-pill ${item.severity.toLowerCase()}`}>
                        {item.severity}
                      </span>
                    )}
                    {item.strength && (
                      <span
                        style={{
                          fontSize: "0.66rem",
                          color: "var(--text-muted)",
                          fontWeight: 600,
                          background: "var(--surface-secondary)",
                          padding: "0.1rem 0.4rem",
                          borderRadius: "4px",
                        }}
                      >
                        {item.strength}
                      </span>
                    )}
                  </div>
                </div>

                {description && (
                  <span className="analysis-evidence">
                    {isLong && !isItemExpanded
                      ? `${description.slice(0, 120)}...`
                      : description}
                    {isLong && (
                      <button
                        onClick={() => toggleItemExpand(idx)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "var(--primary)",
                          fontSize: "0.75rem",
                          fontWeight: 600,
                          cursor: "pointer",
                          marginLeft: "0.35rem",
                          padding: 0,
                        }}
                      >
                        {isItemExpanded ? "less ▲" : "more ▼"}
                      </button>
                    )}
                  </span>
                )}

                {sourceUrl && (
                  <a
                    href={sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="source-citation-link"
                  >
                    🔗 Source
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Show more toggle */}
      {showToggle && (
        <button
          className="show-all-toggle-btn"
          onClick={() => setIsExpanded(!isExpanded)}
          style={{ alignSelf: "center" }}
        >
          {isExpanded ? (
            <><span>▲</span> Show Less</>
          ) : (
            <><span>▼</span> Show All {items.length} Items</>
          )}
        </button>
      )}
    </div>
  );
}
