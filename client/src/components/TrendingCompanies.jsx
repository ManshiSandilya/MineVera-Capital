import React, { useState } from "react";

const TRENDING = [
  { name: "NVIDIA",    emoji: "🟢", sector: "Tech"     },
  { name: "Apple",     emoji: "🍎", sector: "Tech"     },
  { name: "Tesla",     emoji: "⚡", sector: "Auto"     },
  { name: "Microsoft", emoji: "🪟", sector: "Tech"     },
  { name: "Amazon",    emoji: "📦", sector: "Retail"   },
  { name: "Meta",      emoji: "🌐", sector: "Social"   },
  { name: "Google",    emoji: "🔍", sector: "Tech"     },
  { name: "Netflix",   emoji: "🎬", sector: "Media"    },
  { name: "Reliance",  emoji: "🇮🇳", sector: "Conglomerate" },
  { name: "TCS",       emoji: "💻", sector: "IT"       },
];

export function TrendingCompanies({ onSelect, isDisabled }) {
  const [hovered, setHovered] = useState(null);

  return (
    <div className="trending-section">
      <div className="trending-label">
        <span style={{ fontSize: "0.75rem" }}>🔥</span>
        Trending
      </div>
      <div className="trending-chips">
        {TRENDING.map((item) => (
          <button
            key={item.name}
            className={`trending-chip ${hovered === item.name ? "hovered" : ""}`}
            onClick={() => !isDisabled && onSelect(item.name)}
            onMouseEnter={() => setHovered(item.name)}
            onMouseLeave={() => setHovered(null)}
            disabled={isDisabled}
            title={`Analyze ${item.name} (${item.sector})`}
            id={`trending-${item.name.toLowerCase()}`}
          >
            <span>{item.emoji}</span>
            <span>{item.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
