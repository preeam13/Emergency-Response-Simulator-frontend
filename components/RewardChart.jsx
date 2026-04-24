"use client";
import { useEffect, useRef } from "react";
export default function RewardChart({ data }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    if (!canvasRef.current || !data?.length) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    if (data.length < 2) return;
    const rewards = data.map((d) => d.reward);
    const minR = Math.min(...rewards), maxR = Math.max(...rewards);
    const range = maxR - minR || 1;
    const pad = { top: 10, right: 10, bottom: 20, left: 40 };
    const w = W - pad.left - pad.right;
    const h = H - pad.top - pad.bottom;

    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (h / 4) * i;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(W - pad.right, y);
      ctx.stroke();
    }

    ctx.fillStyle = "#94a3b8";
    ctx.font = "9px monospace";
    ctx.textAlign = "right";
    [0, 0.5, 1].forEach((pct) => {
      const val = minR + pct * range;
      const y = pad.top + h - pct * h;
      ctx.fillText(Math.round(val), pad.left - 4, y + 3);
    });

    const ws = Math.max(5, Math.floor(data.length / 20));
    const smooth = data.map((_, i) => {
      const sl = data.slice(Math.max(0, i - ws), i + 1);
      return sl.reduce((s, d) => s + d.reward, 0) / sl.length;
    });

    const gradient = ctx.createLinearGradient(0, pad.top, 0, H - pad.bottom);
    gradient.addColorStop(0, "rgba(34,197,94,0.3)");
    gradient.addColorStop(1, "rgba(34,197,94,0)");

    ctx.beginPath();
    smooth.forEach((r, i) => {
      const x = pad.left + (i / (smooth.length - 1)) * w;
      const y = pad.top + h - ((r - minR) / range) * h;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.lineTo(pad.left + w, H - pad.bottom);
    ctx.lineTo(pad.left, H - pad.bottom);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.beginPath();
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 1.5;
    smooth.forEach((r, i) => {
      const x = pad.left + (i / (smooth.length - 1)) * w;
      const y = pad.top + h - ((r - minR) / range) * h;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.fillStyle = "#4ade80";
    ctx.font = "10px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Cumulative reward", pad.left, pad.top + 10);
  }, [data]);
  return (
    <div className="reward-chart-wrapper">
      <div className="chart-title">Performance Metrics</div>
      <canvas
        ref={canvasRef}
        width={500}
        height={160}
        className="sparkline-canvas"
      />
    </div>
  );
}
