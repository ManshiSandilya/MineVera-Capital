import React, { useState } from "react";

export function CompanySnapshot({ snapshot }) {
  if (!snapshot) return null;

  const { name, industry, founded, hq, stage, description } = snapshot;

  const fields = [
    { icon: "🏢", label: "Industry", value: industry },
    { icon: "📅", label: "Founded",  value: founded  },
    { icon: "📍", label: "Headquarters", value: hq  },
    { icon: "📊", label: "Stage",    value: stage    },
  ];

  return (
    <div className="snapshot-card animate-fade-in-up" id="company-snapshot-card">
      {/* Company title row */}
      <div
        style={{
          gridColumn: "1 / -1",
          display: "flex",
          flexDirection: "column",
          gap: "0.4rem",
          borderBottom: "1px solid var(--border-color)",
          paddingBottom: "1rem",
          marginBottom: "0.25rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "12px",
              background: "var(--primary-gradient)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.3rem",
              flexShrink: 0,
              boxShadow: "0 4px 12px rgba(99,102,241,0.3)",
            }}
          >
            🏛️
          </div>
          <h2
            style={{
              fontSize: "1.5rem",
              fontWeight: "800",
              margin: 0,
              fontFamily: "var(--font-display)",
              letterSpacing: "-0.02em",
            }}
          >
            {name || "Company Overview"}
          </h2>
        </div>
        {description && (
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--text-secondary)",
              margin: 0,
              lineHeight: 1.6,
              maxWidth: "700px",
            }}
          >
            {description}
          </p>
        )}
      </div>

      {/* Metric fields */}
      {fields.map((f, idx) => (
        <div
          key={f.label}
          className="snapshot-item animate-fade-in-up"
          style={{ animationDelay: `${(idx + 1) * 80}ms`, opacity: 0, animationFillMode: "forwards" }}
        >
          <div className="snapshot-icon">{f.icon}</div>
          <div className="snapshot-content">
            <span className="snapshot-val">{f.value || "Unknown"}</span>
            <span className="snapshot-lbl">{f.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
