import React, { useEffect, useRef } from "react";

/**
 * RiskMeter — animated arc gauge (0-100) colour-coded by risk level.
 * Low risk = green, Medium = amber, High = red.
 */
export function RiskMeter({ redFlags = [], bearArgs = [], confidence = 50 }) {
  const canvasRef = useRef(null);

  // Compute a 0-100 risk score
  const highFlags   = (redFlags || []).filter(f => f.severity === "high").length;
  const medFlags    = (redFlags || []).filter(f => f.severity === "medium").length;
  const bearCount   = (bearArgs || []).length;
  const rawScore    = Math.min(100, highFlags * 22 + medFlags * 12 + bearCount * 8 + (100 - confidence) * 0.4);
  const riskScore   = Math.round(rawScore);

  const riskLabel = riskScore >= 65 ? "High Risk" : riskScore >= 35 ? "Medium Risk" : "Low Risk";
  const riskColor = riskScore >= 65 ? "#f43f5e"   : riskScore >= 35 ? "#f59e0b"     : "#10b981";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx    = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H * 0.75;
    const radius = W * 0.38;

    ctx.clearRect(0, 0, W, H);

    // Background arc (grey track)
    ctx.beginPath();
    ctx.arc(cx, cy, radius, Math.PI, 0, false);
    ctx.lineWidth   = 14;
    ctx.strokeStyle = "rgba(139,92,246,0.1)";
    ctx.stroke();

    // Colour-filled arc proportional to risk
    const endAngle = Math.PI + (Math.PI * riskScore / 100);
    const grad     = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy);
    grad.addColorStop(0,   "#10b981");
    grad.addColorStop(0.5, "#f59e0b");
    grad.addColorStop(1,   "#f43f5e");
    ctx.beginPath();
    ctx.arc(cx, cy, radius, Math.PI, endAngle, false);
    ctx.lineWidth   = 14;
    ctx.strokeStyle = grad;
    ctx.lineCap     = "round";
    ctx.stroke();

    // Needle
    const needleAngle = Math.PI + (Math.PI * riskScore / 100);
    const nx = cx + (radius - 18) * Math.cos(needleAngle);
    const ny = cy + (radius - 18) * Math.sin(needleAngle);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(nx, ny);
    ctx.lineWidth   = 3;
    ctx.strokeStyle = riskColor;
    ctx.lineCap     = "round";
    ctx.stroke();

    // Center dot
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fillStyle = riskColor;
    ctx.fill();
  }, [riskScore, riskColor]);

  return (
    <div className="risk-meter-wrapper" title={`Risk Score: ${riskScore}/100`}>
      <canvas ref={canvasRef} width={160} height={90} style={{ display: "block" }} />
      <div className="risk-meter-labels">
        <span style={{ color: "var(--text-muted)", fontSize: "0.6rem", fontFamily: "var(--font-mono)" }}>LOW</span>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.1rem" }}>
          <span style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 800, color: riskColor, lineHeight: 1 }}>
            {riskScore}
          </span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6rem", color: riskColor, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            {riskLabel}
          </span>
        </div>
        <span style={{ color: "var(--text-muted)", fontSize: "0.6rem", fontFamily: "var(--font-mono)" }}>HIGH</span>
      </div>
    </div>
  );
}
