import React, { useState } from "react";

export function QueryHistory({ history = [], onSelect, onClear, currentActiveId }) {
  const [search, setSearch] = useState("");

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        month: "short", day: "numeric",
        hour: "2-digit", minute: "2-digit",
      });
    } catch { return "recently"; }
  };

  const filtered = search
    ? history.filter(i => i.companyName.toLowerCase().includes(search.toLowerCase()))
    : history;

  const personaIcon = (p) =>
    p === "conservative" ? "🛡️" : p === "esg" ? "🌱" : "🚀";

  const verdictColor = (v) => {
    const l = (v || "watch").toLowerCase();
    return l === "invest" ? "#10b981" : l === "pass" ? "#f43f5e" : "#f59e0b";
  };

  return (
    /* Full height flex column — no gaps, no extra space */
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>

      {/* ── Search (only when enough items) ── */}
      {history.length > 2 && (
        <div style={{ padding: "0.65rem 0.85rem", borderBottom: "1px solid var(--border-color)", flexShrink: 0 }}>
          <div style={{ position: "relative" }}>
            <span style={{
              position: "absolute", left: "0.65rem", top: "50%",
              transform: "translateY(-50%)", fontSize: "0.72rem",
              color: "var(--text-muted)", pointerEvents: "none",
            }}>🔎</span>
            <input
              type="text"
              placeholder="Search companies..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="sidebar-search-input"
              style={{ paddingLeft: "2rem" }}
            />
          </div>
        </div>
      )}

      {/* ── Items list (scrollable, fills remaining space) ── */}
      <div style={{
        flex: 1,
        overflowY: "auto",
        padding: "0.65rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.4rem",
        /* Hide scrollbar but keep scrollability */
        scrollbarWidth: "thin",
        scrollbarColor: "rgba(139,92,246,0.3) transparent",
      }}>
        {history.length === 0 ? (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", gap: "0.6rem", padding: "2rem 1rem",
            height: "100%",
          }}>
            <span style={{ fontSize: "2.5rem", animation: "float 3s ease-in-out infinite", display: "block" }}>🔭</span>
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.88rem", color: "var(--text-secondary)" }}>
              No analyses yet
            </span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "var(--text-muted)", maxWidth: 180, lineHeight: 1.55, textAlign: "center" }}>
              Search a company to start your first analysis
            </span>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem", padding: "1.5rem" }}>
            <span style={{ fontSize: "1.6rem" }}>🔍</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--text-muted)" }}>
              No results for "{search}"
            </span>
          </div>
        ) : (
          filtered.map((item, idx) => {
            const verdictLower = (item.verdict || "watch").toLowerCase();
            const isActive = currentActiveId === item.id;
            const vColor = verdictColor(verdictLower);

            return (
              <div
                key={item.id}
                className={`history-item-card ${isActive ? "active" : ""} animate-slide-in-left`}
                onClick={() => onSelect(item.id)}
                style={{ animationDelay: `${idx * 30}ms`, cursor: "pointer" }}
                id={`history-item-${item.id}`}
                role="button" tabIndex={0}
                onKeyDown={e => e.key === "Enter" && onSelect(item.id)}
                title={`View ${item.companyName} analysis`}
              >
                {/* Verdict accent bar */}
                <div style={{
                  position: "absolute", left: 0, top: 0, bottom: 0,
                  width: 3, borderRadius: "3px 0 0 3px",
                  background: `linear-gradient(180deg, ${vColor}, ${vColor}66)`,
                  opacity: isActive ? 1 : 0.45,
                  transition: "opacity 0.2s ease",
                }} />

                <div className="history-company-info" style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.87rem", color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {item.companyName}
                  </div>
                  <div style={{ display: "flex", gap: "0.4rem", alignItems: "center", marginTop: "0.18rem" }}>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.61rem", color: "var(--text-muted)" }}>
                      {formatDate(item.timestamp)}
                    </span>
                    <span style={{ color: "var(--text-muted)", fontSize: "0.6rem" }}>·</span>
                    <span style={{ fontSize: "0.72rem" }}>{personaIcon(item.persona)}</span>
                  </div>
                </div>

                {/* Verdict pill */}
                <span style={{
                  fontFamily: "var(--font-mono)", fontSize: "0.62rem", fontWeight: 800,
                  padding: "0.2rem 0.55rem", borderRadius: 6,
                  textTransform: "uppercase", letterSpacing: "0.06em",
                  background: `${vColor}18`, color: vColor, border: `1px solid ${vColor}40`,
                  flexShrink: 0,
                }}>
                  {verdictLower}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* ── Footer — only renders when there IS history, sticks to bottom ── */}
      {history.length > 0 && (
        <div style={{
          padding: "0.75rem 0.85rem",
          borderTop: "1px solid var(--border-color)",
          flexShrink: 0,
          background: "rgba(5,3,20,0.6)",
        }}>
          {/* Stats strip */}
          <div style={{
            display: "flex", justifyContent: "space-around",
            padding: "0.55rem 0.5rem",
            background: "rgba(139,92,246,0.05)",
            border: "1px solid var(--border-color)",
            borderRadius: 10, marginBottom: "0.65rem",
          }}>
            {[
              { val: history.filter(i => (i.verdict || "").toLowerCase() === "invest").length, label: "Invest", color: "#10b981" },
              { val: history.filter(i => (i.verdict || "").toLowerCase() === "watch").length,  label: "Watch",  color: "#f59e0b" },
              { val: history.filter(i => (i.verdict || "").toLowerCase() === "pass").length,   label: "Pass",   color: "#f43f5e" },
            ].map(stat => (
              <div key={stat.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.05rem" }}>
                <span style={{ fontFamily: "var(--font-display)", fontSize: "1.05rem", fontWeight: 800, color: stat.color }}>{stat.val}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.57rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>{stat.label}</span>
              </div>
            ))}
          </div>

          <button className="clear-history-btn" onClick={onClear} id="clear-history-button">
            🗑️ Clear All History
          </button>
        </div>
      )}
    </div>
  );
}
