import React, { useEffect, useState } from "react";

export function SplashScreen({ onDone }) {
  const [phase, setPhase] = useState("in"); // "in" | "hold" | "out"

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("hold"), 500);
    const t2 = setTimeout(() => setPhase("out"), 2200);
    const t3 = setTimeout(() => onDone(), 2700);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onDone]);

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 9999,
      background: "linear-gradient(135deg, #02030f 0%, #06091c 50%, #02030f 100%)",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      opacity: phase === "out" ? 0 : 1,
      transition: "opacity 0.5s ease",
      gap: "1.5rem",
    }}>
      {/* Glow orbs */}
      <div style={{
        position: "absolute", width: 400, height: 400,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%)",
        top: "50%", left: "50%",
        transform: "translate(-50%, -60%)",
        animation: "float 4s ease-in-out infinite",
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute", width: 300, height: 300,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)",
        top: "50%", left: "50%",
        transform: "translate(-30%, -40%)",
        animation: "float 6s ease-in-out infinite reverse",
        pointerEvents: "none",
      }} />

      {/* Logo icon */}
      <div style={{
        width: 90, height: 90, borderRadius: 28,
        background: "linear-gradient(135deg, #7c3aed, #8b5cf6 50%, #06b6d4)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: "2.5rem",
        boxShadow: "0 0 60px rgba(124,58,237,0.5), 0 0 120px rgba(6,182,212,0.2)",
        animation: "pulse-glow 2s ease-in-out infinite",
        transform: phase === "in" ? "scale(0.7) translateY(20px)" : "scale(1) translateY(0)",
        opacity: phase === "in" ? 0 : 1,
        transition: "transform 0.6s cubic-bezier(0.34,1.56,0.64,1), opacity 0.5s ease",
      }}>
        💎
      </div>

      {/* Brand name */}
      <div style={{
        textAlign: "center",
        transform: phase === "in" ? "translateY(20px)" : "translateY(0)",
        opacity: phase === "in" ? 0 : 1,
        transition: "transform 0.6s cubic-bezier(0.34,1.56,0.64,1) 0.1s, opacity 0.5s ease 0.1s",
      }}>
        <div style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontWeight: 900, fontSize: "2.2rem",
          letterSpacing: "-0.04em",
          background: "linear-gradient(135deg, #a78bfa, #c084fc 40%, #06b6d4 80%)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}>
          MineVera Capital
        </div>
        <div style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "0.72rem", color: "rgba(139,92,246,0.6)",
          letterSpacing: "0.2em", marginTop: "0.3rem", textTransform: "uppercase",
        }}>
          AI Investment Research Platform
        </div>
      </div>

      {/* Loading bar */}
      <div style={{
        width: 220, height: 3, borderRadius: 99,
        background: "rgba(139,92,246,0.15)",
        overflow: "hidden",
        transform: phase === "in" ? "scaleX(0)" : "scaleX(1)",
        opacity: phase === "in" ? 0 : 1,
        transition: "transform 0.5s ease 0.2s, opacity 0.4s ease 0.2s",
      }}>
        <div style={{
          height: "100%", borderRadius: 99,
          background: "linear-gradient(90deg, #7c3aed, #a78bfa, #06b6d4)",
          animation: "loading-bar 2s ease-in-out forwards",
        }} />
      </div>

      {/* Developer credit */}
      <div style={{
        position: "absolute", bottom: "2rem",
        textAlign: "center",
        transform: phase === "in" ? "translateY(10px)" : "translateY(0)",
        opacity: phase === "in" ? 0 : 0.7,
        transition: "transform 0.5s ease 0.3s, opacity 0.5s ease 0.3s",
      }}>
        <div style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "0.68rem", color: "rgba(200,185,255,0.65)",
          letterSpacing: "0.12em",
        }}>
          ✦ Developed by{" "}
          <span style={{
            color: "#a78bfa", fontWeight: 700,
          }}>Manshi Sandilya</span>
        </div>
      </div>

      <style>{`
        @keyframes loading-bar {
          0% { width: 0%; }
          60% { width: 80%; }
          100% { width: 100%; }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 60px rgba(124,58,237,0.5), 0 0 120px rgba(6,182,212,0.2); }
          50% { box-shadow: 0 0 80px rgba(124,58,237,0.7), 0 0 160px rgba(6,182,212,0.3); }
        }
      `}</style>
    </div>
  );
}
