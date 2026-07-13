import React, { useEffect, useRef } from "react";

export function ParticleBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width  = window.innerWidth;
    let height = window.innerHeight;
    canvas.width  = width;
    canvas.height = height;

    // Create stars
    const stars = Array.from({ length: 130 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.4 + 0.3,
      alpha: Math.random() * 0.7 + 0.1,
      speed: Math.random() * 0.3 + 0.05,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
      twinkleDir: Math.random() > 0.5 ? 1 : -1,
    }));

    // Create floating orbs
    const orbs = [
      { x: width * 0.15, y: height * 0.25, r: 260, color: "124,58,237",   vx: 0.12, vy: 0.08 },
      { x: width * 0.82, y: height * 0.65, r: 220, color: "6,182,212",    vx: -0.1, vy: 0.06 },
      { x: width * 0.55, y: height * 0.1,  r: 180, color: "139,92,246",   vx: 0.07, vy: 0.12 },
      { x: width * 0.1,  y: height * 0.8,  r: 150, color: "16,185,129",   vx: 0.09, vy: -0.07 },
    ];

    let frame;

    function draw() {
      ctx.clearRect(0, 0, width, height);

      // Draw orbs
      orbs.forEach(orb => {
        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        grad.addColorStop(0,   `rgba(${orb.color}, 0.18)`);
        grad.addColorStop(0.5, `rgba(${orb.color}, 0.07)`);
        grad.addColorStop(1,   `rgba(${orb.color}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();

        // Move orbs — bounce off edges
        orb.x += orb.vx;
        orb.y += orb.vy;
        if (orb.x - orb.r < 0 || orb.x + orb.r > width)  orb.vx *= -1;
        if (orb.y - orb.r < 0 || orb.y + orb.r > height) orb.vy *= -1;
      });

      // Draw stars with twinkle
      stars.forEach(s => {
        s.alpha += s.twinkleSpeed * s.twinkleDir;
        if (s.alpha >= 0.8 || s.alpha <= 0.05) s.twinkleDir *= -1;
        s.y -= s.speed;
        if (s.y < -2) { s.y = height + 2; s.x = Math.random() * width; }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 190, 255, ${s.alpha})`;
        ctx.fill();
      });

      frame = requestAnimationFrame(draw);
    }

    draw();

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width  = width;
      canvas.height = height;
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0, left: 0,
        width: "100%", height: "100%",
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}
