import React, { useState } from "react";

export function Header({ theme, onToggleTheme, onReset }) {
  const [clicked, setClicked] = useState(false);

  const handleLogoClick = () => {
    setClicked(true);
    setTimeout(() => setClicked(false), 500);
    onReset();
  };

  return (
    <header className="header-bar animate-fade-in-down">
      <div
        className="logo-container"
        onClick={handleLogoClick}
        style={{ transform: clicked ? "scale(0.96)" : "scale(1)", transition: "transform 0.18s ease" }}
        title="Back to home"
      >
        <h1 className="logo-text">MineVera Capital</h1>
        <span className="logo-sub">⚡ AI · Multi-Agent · Investment Research</span>
      </div>

      <div className="header-actions">
        <button
          className="theme-toggle-btn"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          id="theme-toggle"
        >
          <span style={{ position: "relative", zIndex: 1, fontSize: "1.1rem" }}>
            {theme === "dark" ? "☀️" : "🌙"}
          </span>
        </button>
      </div>
    </header>
  );
}
