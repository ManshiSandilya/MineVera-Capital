import React, { useState } from "react";

export function ReasoningTrace({ reasoning }) {
  const [isOpen, setIsOpen] = useState(false);
  if (!reasoning) return null;

  const paragraphs = reasoning.split("\n\n").filter(p => p.trim());

  return (
    <div className="card animate-fade-in-up" id="reasoning-trace-section">
      <button
        className="reasoning-toggle-btn"
        onClick={() => setIsOpen(!isOpen)}
        style={{ borderTop: "none", marginTop: 0, background: "none", padding: 0, cursor: "pointer" }}
        aria-expanded={isOpen}
        id="reasoning-toggle-btn"
      >
        <span style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
          <span style={{
            background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.25)",
            borderRadius: "10px", width: "32px", height: "32px",
            display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "1rem",
          }}>⚖️</span>
          Full Reasoning Chain &amp; Synthesis Trace
          <span style={{
            fontSize: "0.68rem", background: "rgba(6,182,212,0.1)",
            border: "1px solid rgba(6,182,212,0.25)", color: "var(--brand-cyan)",
            padding: "0.15rem 0.55rem", borderRadius: "99px", fontWeight: 700,
            fontFamily: "var(--font-mono)",
          }}>
            {paragraphs.length} steps
          </span>
        </span>
        <span className="reasoning-toggle-icon" style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}>
          ▼
        </span>
      </button>

      {isOpen && (
        <div
          className="reasoning-text animate-fade-in"
          id="reasoning-trace-content"
          style={{ borderTop: "1px solid var(--border-color)", paddingTop: "1.25rem" }}
        >
          {paragraphs.map((para, i) => (
            <p
              key={i}
              className="reasoning-para animate-fade-in-up"
              style={{ animationDelay: `${i * 60}ms`, opacity: 0, animationFillMode: "forwards" }}
            >
              {para.trim()}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
