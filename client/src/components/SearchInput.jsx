import React, { useState, useEffect } from "react";

const PERSONAS = [
  { id: "conservative", label: "Conservative", icon: "🛡️", description: "risk-averse · dividend-focused · capital preservation", color: "#10b981" },
  { id: "growth",       label: "Growth",       icon: "🚀", description: "high upside · momentum · long-horizon",               color: "#8b5cf6" },
  { id: "esg",          label: "ESG Focus",    icon: "🌿", description: "ethical · sustainable · impact-driven",              color: "#06b6d4" },
];

const TRENDING = [
  { name: "NVIDIA",    icon: "⚡", color: "#76ff03" },
  { name: "Apple",     icon: "🍎", color: "#a78bfa" },
  { name: "Tesla",     icon: "🔋", color: "#ef4444" },
  { name: "Microsoft", icon: "🪟", color: "#3b82f6" },
  { name: "Amazon",    icon: "📦", color: "#f59e0b" },
  { name: "Meta",      icon: "🌐", color: "#6366f1" },
  { name: "Google",    icon: "🔍", color: "#10b981" },
  { name: "Netflix",   icon: "🎬", color: "#ef4444" },
  { name: "TCS",       icon: "💻", color: "#06b6d4" },
  { name: "Reliance",  icon: "🏭", color: "#f59e0b" },
  { name: "Airtel",    icon: "📡", color: "#ec4899" },
  { name: "Infosys",   icon: "🏦", color: "#8b5cf6" },
];

const STATS = [
  { val: "7",       label: "AI Agents",       icon: "🤖", color: "#a78bfa" },
  { val: "Live",    label: "Web Research",    icon: "🌐", color: "#06b6d4" },
  { val: "3",       label: "Investor Modes",  icon: "🎯", color: "#10b981" },
  { val: "< 60s",   label: "Full Analysis",   icon: "⚡", color: "#f59e0b" },
];

export function SearchInput({ onSubmit, isDisabled, initialCompanyName = "", initialPersona = "growth" }) {
  const [companyName, setCompanyName] = useState(initialCompanyName);
  const [persona, setPersona]         = useState(initialPersona);

  useEffect(() => { setCompanyName(initialCompanyName); }, [initialCompanyName]);
  useEffect(() => { setPersona(initialPersona); }, [initialPersona]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (companyName.trim() && !isDisabled) onSubmit(companyName.trim(), persona);
  };

  const handleTrendingClick = (name) => {
    setCompanyName(name);
    if (!isDisabled) onSubmit(name, persona);
  };

  const currentPersona = PERSONAS.find(p => p.id === persona);

  return (
    <div className="search-hero-wrapper animate-fade-in-up" style={{ opacity: 0, animationFillMode: "forwards" }}>

      {/* Stats strip */}
      <div className="hero-stats-strip animate-fade-in" style={{ opacity: 0, animationDelay: "200ms", animationFillMode: "forwards" }}>
        {STATS.map((s, i) => (
          <React.Fragment key={s.label}>
            {i > 0 && <div className="hero-stat-divider" />}
            <div className="hero-stat">
              <span style={{ fontSize: "1.2rem" }}>{s.icon}</span>
              <span className="hero-stat-val" style={{ color: s.color }}>{s.val}</span>
              <span className="hero-stat-label">{s.label}</span>
            </div>
          </React.Fragment>
        ))}
      </div>

      {/* Glass card */}
      <form className="search-glass-card" onSubmit={handleSubmit} id="company-search-form">

        {/* Corner accent orbs */}
        <div style={{
          position: "absolute", top: -40, right: -40,
          width: 160, height: 160, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(139,92,246,0.25), transparent 70%)",
          pointerEvents: "none",
        }} />
        <div style={{
          position: "absolute", bottom: -30, left: -30,
          width: 120, height: 120, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(6,182,212,0.2), transparent 70%)",
          pointerEvents: "none",
        }} />

        <h2 className="hero-title">Analyze any company in seconds</h2>
        <p className="hero-sub">
          powered by <span style={{ color: "#a78bfa", fontWeight: 600 }}>multi-agent AI</span>
          {" · "}grounded in <span style={{ color: "#06b6d4", fontWeight: 600 }}>real-time web data</span>
        </p>

        <div className="search-box-wrapper">
          <span style={{
            position: "absolute", left: "1.1rem", top: "50%", transform: "translateY(-50%)",
            fontSize: "1.1rem", pointerEvents: "none", opacity: 0.6,
          }}>🏢</span>
          <input
            type="text" className="search-input-field"
            placeholder="Enter company name (e.g. NVIDIA, Apple, Tesla)..."
            value={companyName} onChange={e => setCompanyName(e.target.value)}
            disabled={isDisabled} required id="company-search-input"
            autoComplete="off" spellCheck="false"
            style={{ paddingLeft: "2.8rem" }}
          />
          <button type="submit" className="search-submit-btn"
            disabled={isDisabled || !companyName.trim()} aria-label="Analyze" id="search-submit-btn">
            {isDisabled
              ? <span className="animate-spin" style={{ display: "inline-block", fontSize: "1.1rem" }}>⚙️</span>
              : <span style={{ fontSize: "1.1rem" }}>🔍</span>}
          </button>
        </div>

        {/* Persona selector */}
        <div className="persona-selector-wrapper">
          <span className="persona-label">
            🎯 Investor Persona
          </span>
          <div className="persona-options" id="persona-group" role="group">
            {PERSONAS.map(p => (
              <div key={p.id}
                className={`persona-option${persona === p.id ? " active" : ""}`}
                onClick={() => !isDisabled && setPersona(p.id)}
                id={`persona-${p.id}`} role="button"
                tabIndex={isDisabled ? -1 : 0} aria-pressed={persona === p.id}
                onKeyDown={e => e.key === "Enter" && !isDisabled && setPersona(p.id)}
                style={persona === p.id ? {
                  background: `linear-gradient(135deg, ${p.color}22, ${p.color}10)`,
                  borderColor: `${p.color}60`,
                  color: p.color,
                } : {}}>
                <span style={{ fontSize: "1rem" }}>{p.icon}</span>
                <span style={{ marginLeft: "0.3rem" }}>{p.label}</span>
              </div>
            ))}
          </div>
          <p className="persona-desc">
            <span style={{ color: currentPersona?.color, marginRight: "0.3rem" }}>●</span>
            {currentPersona?.description}
          </p>
        </div>
      </form>

      {/* Trending */}
      <div className="trending-section animate-fade-in" style={{ opacity: 0, animationDelay: "350ms", animationFillMode: "forwards" }}>
        <span className="trending-label">🔥 Trending</span>
        <div className="trending-chips">
          {TRENDING.map(item => (
            <button key={item.name} className="trending-chip"
              onClick={() => !isDisabled && handleTrendingClick(item.name)}
              disabled={isDisabled} id={`trending-${item.name.toLowerCase()}`}
              title={`Analyze ${item.name}`}
              style={{ "--chip-color": item.color }}>
              <span>{item.icon}</span>
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
