import React, { useState } from "react";

const STEPS = [
  { id: "research",         label: "Research",   icon: "📊", desc: "Web data gathering" },
  { id: "company_snapshot", label: "Overview",   icon: "🏢", desc: "Company profile" },
  { id: "bull_agent",       label: "Bull Case",  icon: "📈", desc: "Bullish analysis" },
  { id: "bear_agent",       label: "Bear Case",  icon: "📉", desc: "Bearish analysis" },
  { id: "red_flag",         label: "Red Flags",  icon: "🚩", desc: "Risk detection" },
  { id: "judge",            label: "Verdict",    icon: "⚖️", desc: "Final decision" },
  { id: "self_critique",    label: "Critique",   icon: "🔍", desc: "Self-validation" },
];

/* ── Full pipeline progress (used in main view) ─────────────── */
export function StreamingProgress({ nodeStatuses, compact = false }) {
  const [hoveredStep, setHoveredStep] = useState(null);
  if (Object.keys(nodeStatuses).length === 0) return null;

  const completedCount = Object.values(nodeStatuses).filter(s => s.status === "complete").length;
  const isRunning      = Object.values(nodeStatuses).some(s => s.status === "running");
  const progressPct    = Math.round((completedCount / STEPS.length) * 100);
  const currentStep    = STEPS.find(s => nodeStatuses[s.id]?.status === "running");

  /* ── Compact mode — slim bar for CompareMode columns ── */
  if (compact) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        {/* Status line */}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          fontFamily: "var(--font-mono)", fontSize: "0.7rem",
        }}>
          <span style={{ color: isRunning ? "var(--brand-cyan)" : "#10b981" }}>
            {isRunning
              ? currentStep ? `${currentStep.icon} ${currentStep.label}…` : "Running…"
              : "✅ Done"}
          </span>
          <span style={{ color: "var(--text-muted)" }}>{completedCount}/{STEPS.length}</span>
        </div>

        {/* Slim progress bar */}
        <div style={{
          height: 4, background: "rgba(139,92,246,0.12)",
          borderRadius: 99, overflow: "hidden",
        }}>
          <div style={{
            height: "100%", width: `${progressPct}%`,
            background: "linear-gradient(90deg,#7c3aed,#06b6d4)",
            borderRadius: 99, transition: "width 0.5s ease",
          }} />
        </div>

        {/* Mini step dots */}
        <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>
          {STEPS.map(step => {
            const { status = "pending" } = nodeStatuses[step.id] || {};
            const bg = status === "complete" ? "#10b981"
                     : status === "running"  ? "#06b6d4"
                     : status === "error"    ? "#f43f5e"
                     : "rgba(139,92,246,0.15)";
            return (
              <div key={step.id} title={step.label} style={{
                width: 22, height: 22, borderRadius: 6,
                background: bg,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "0.7rem", transition: "background 0.3s ease",
                border: status === "running" ? "1px solid rgba(6,182,212,0.6)" : "none",
              }}>
                {status === "running" ? "⚙️" : step.icon}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /* ── Full mode ── */
  return (
    <div className="progress-container animate-fade-in" id="pipeline-progress-tracker">
      <div className="progress-header">
        <h3 className="progress-title">
          <span className="progress-title-dot" />
          Multi-Agent Pipeline
        </h3>
        <span className="progress-status-text">
          {isRunning
            ? currentStep ? `${currentStep.icon} ${currentStep.label}...` : `${completedCount}/${STEPS.length} steps`
            : "✅ Complete"}
        </span>
      </div>

      {/* Progress bar */}
      <div className="progress-bar-track">
        <div className="progress-bar-fill" style={{ width: `${progressPct}%` }} />
      </div>

      {/* Steps */}
      <div className="pipeline-stepper">
        {STEPS.map(step => {
          const { status = "pending", message = "" } = nodeStatuses[step.id] || {};
          const statusClass = status === "running" ? "running"
                            : status === "complete" ? "complete"
                            : status === "error"    ? "error"
                            : "pending";
          const icon = status === "running" ? "⚙️"
                     : status === "complete" ? "✅"
                     : status === "error"    ? "❌"
                     : step.icon;

          return (
            <div
              key={step.id}
              className={`pipeline-step ${statusClass}`}
              id={`pipeline-step-${step.id}`}
              onMouseEnter={() => setHoveredStep(step.id)}
              onMouseLeave={() => setHoveredStep(null)}
            >
              <div className="step-bubble">
                {status === "running"
                  ? <span className="animate-spin">{icon}</span>
                  : <span>{icon}</span>
                }
              </div>
              <span className="step-label">{step.label}</span>

              {hoveredStep === step.id && (
                <div className="step-tooltip">
                  {message || step.desc}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
