import React from "react";

const verdictColor = (v) => {
  const l = (v || "watch").toLowerCase();
  return l === "invest" ? "#10b981" : l === "pass" ? "#f43f5e" : "#f59e0b";
};

export function WatchlistPanel({ watchlist, onSelect, onRemove, onClear }) {
  if (watchlist.length === 0) {
    return (
      <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.65rem" }}>
        <span style={{ fontSize: "2.5rem", animation: "float 3s ease-in-out infinite", display: "block" }}>⭐</span>
        <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.88rem", color: "var(--text-secondary)" }}>
          No watchlist yet
        </span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "var(--text-muted)", textAlign: "center", maxWidth: 180, lineHeight: 1.5 }}>
          Star any analysis to save it here for quick access
        </span>
      </div>
    );
  }

  // Stats
  const counts = { invest: 0, watch: 0, pass: 0 };
  watchlist.forEach(i => { const k = (i.verdict || "watch").toLowerCase(); if (counts[k] !== undefined) counts[k]++; });

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Stats strip */}
      <div style={{
        display: "flex", justifyContent: "space-around",
        padding: "0.7rem 1rem",
        background: "rgba(139,92,246,0.05)",
        borderBottom: "1px solid var(--border-color)",
      }}>
        {[
          { label: "Invest", val: counts.invest, color: "#10b981" },
          { label: "Watch",  val: counts.watch,  color: "#f59e0b" },
          { label: "Pass",   val: counts.pass,   color: "#f43f5e" },
        ].map(s => (
          <div key={s.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.1rem" }}>
            <span style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 800, color: s.color }}>{s.val}</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.58rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Items */}
      <div style={{ flex: 1, overflowY: "auto", padding: "0.75rem", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
        {watchlist.map((item) => {
          const vColor = verdictColor(item.verdict);
          return (
            <div
              key={item.id}
              style={{
                display: "flex", alignItems: "center", gap: "0.6rem",
                padding: "0.75rem 0.85rem",
                background: "rgba(139,92,246,0.04)",
                border: "1px solid var(--border-color)",
                borderLeft: `3px solid ${vColor}`,
                borderRadius: "0 12px 12px 0",
                cursor: "pointer",
                transition: "all 0.22s ease",
              }}
              onClick={() => onSelect(item.name)}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(139,92,246,0.09)"}
              onMouseLeave={e => e.currentTarget.style.background = "rgba(139,92,246,0.04)"}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.86rem", color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {item.name}
                </div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.62rem", color: "var(--text-muted)", marginTop: "0.1rem" }}>
                  {new Date(item.addedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                </div>
              </div>
              <span style={{
                fontFamily: "var(--font-mono)", fontSize: "0.63rem", fontWeight: 800,
                padding: "0.18rem 0.5rem", borderRadius: 6,
                textTransform: "uppercase", letterSpacing: "0.05em",
                background: `${vColor}18`, color: vColor, border: `1px solid ${vColor}40`,
                flexShrink: 0,
              }}>{item.verdict || "watch"}</span>
              <button
                onClick={e => { e.stopPropagation(); onRemove(item.id); }}
                style={{
                  background: "none", border: "none", cursor: "pointer",
                  color: "var(--text-muted)", fontSize: "0.8rem", padding: "0.2rem",
                  borderRadius: 6, transition: "color 0.2s ease", flexShrink: 0,
                }}
                onMouseEnter={e => e.currentTarget.style.color = "#f43f5e"}
                onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
                title="Remove from watchlist"
              >✕</button>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div style={{ padding: "0.75rem 1rem", borderTop: "1px solid var(--border-color)" }}>
        <button className="clear-history-btn" onClick={onClear}>🗑️ Clear Watchlist</button>
      </div>
    </div>
  );
}
