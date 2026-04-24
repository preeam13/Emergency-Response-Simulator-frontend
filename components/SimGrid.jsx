"use client";

import { useEffect, useRef } from "react";

const CELL_COLORS = {
  0: "#1a1a2e",
  1: "#16213e",
  2: "#0f3460",
  3: "#1a1a2e",
  4: "#e94560",
  5: "#0f3460",
  6: "#0f3460",
  7: "#2a2a3e",
  8: "#1a3a1a",
  9: "#0d2137",
};

const EVENT_COLORS = {
  FIRE: "#ff4500",
  WILDFIRE: "#ff6800",
  MEDICAL: "#00bfff",
  TRAFFIC_ACCIDENT: "#ffd700",
  CRIME: "#9b59b6",
  INFRASTRUCTURE: "#e67e22",
  FLOOD: "#2196f3",
  POWER_OUTAGE: "#ffeb3b",
};

const AGENT_COLORS = {
  EMS: "#00e5ff",
  FIRE: "#ff5722",
  POLICE: "#3f51b5",
  DISPATCHER: "#9c27b0",
};

const AGENT_SHAPES = {
  EMS: "cross",
  FIRE: "triangle",
  POLICE: "circle",
  DISPATCHER: "diamond",
};

export default function SimGrid({ state }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!state || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const N = state.grid_size;
    const W = canvas.width;
    const H = canvas.height;
    const cellW = W / N;
    const cellH = H / N;

    ctx.fillStyle = "#0d0d1a";
    ctx.fillRect(0, 0, W, H);

    const cityGrid = state.city_grid;
    const fireGrid = state.fire_grid;
    const infraGrid = state.infra_grid;
    const popGrid = state.population_grid;

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const x = c * cellW;
        const y = r * cellH;
        const cellType = cityGrid[r][c];
        const fire = fireGrid[r][c];
        const infra = infraGrid[r][c];

        ctx.fillStyle = CELL_COLORS[cellType] || "#1a1a2e";
        ctx.fillRect(x, y, cellW, cellH);

        const pop = popGrid[r][c];
        if (pop > 0.1) {
          ctx.fillStyle = `rgba(100, 149, 237, ${pop * 0.15})`;
          ctx.fillRect(x, y, cellW, cellH);
        }

        if (fire > 0.05) {
          const alpha = Math.min(fire * 0.9, 0.85);
          ctx.fillStyle = `rgba(255, ${Math.floor(100 - fire * 100)}, 0, ${alpha})`;
          ctx.fillRect(x, y, cellW, cellH);
          if (fire > 0.4 && Math.random() < 0.3) {
            ctx.fillStyle = "rgba(255, 220, 50, 0.6)";
            ctx.beginPath();
            ctx.arc(
              x + cellW / 2 + (Math.random() - 0.5) * cellW,
              y + cellH / 2 + (Math.random() - 0.5) * cellH,
              1,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }

        if (infra < 0.8) {
          ctx.fillStyle = `rgba(255, 140, 0, ${(1 - infra) * 0.3})`;
          ctx.fillRect(x, y, cellW, cellH);
        }

        if (cellW > 6) {
          ctx.strokeStyle = "rgba(255,255,255,0.03)";
          ctx.strokeRect(x, y, cellW, cellH);
        }
      }
    }

    for (const evt of state.events) {
      const x = evt.y * cellW;
      const y = evt.x * cellH;
      const color = EVENT_COLORS[evt.type] || "#ffffff";
      const urgency = 1 - evt.ttl / evt.max_ttl;
      const radius = Math.max(cellW * 0.8, 4);

      const gradient = ctx.createRadialGradient(
        x + cellW / 2,
        y + cellH / 2,
        0,
        x + cellW / 2,
        y + cellH / 2,
        radius * 2
      );
      gradient.addColorStop(0, color + "cc");
      gradient.addColorStop(1, color + "00");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x + cellW / 2, y + cellH / 2, radius * 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x + cellW / 2, y + cellH / 2, radius * 0.7, 0, Math.PI * 2);
      ctx.fill();

      if (urgency > 0.7) {
        ctx.strokeStyle = `rgba(255, 0, 0, ${(urgency - 0.7) * 2})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x + cellW / 2, y + cellH / 2, radius * 1.2, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (evt.victims > 0 && cellW > 8) {
        ctx.fillStyle = "#fff";
        ctx.font = `bold ${Math.max(8, cellW * 0.5)}px monospace`;
        ctx.textAlign = "center";
        ctx.fillText(evt.victims, x + cellW / 2, y + cellH / 2 - radius - 2);
      }
    }

    for (const agent of state.agents) {
      const x = agent.y * cellW;
      const y = agent.x * cellH;
      const color = AGENT_COLORS[agent.type] || "#ffffff";
      const shape = AGENT_SHAPES[agent.type] || "circle";
      const size = Math.max(cellW * 0.6, 5);
      const cx = x + cellW / 2;
      const cy = y + cellH / 2;

      if (agent.busy) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
      }

      ctx.fillStyle = color;
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1;

      if (shape === "circle") {
        ctx.beginPath();
        ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (shape === "cross") {
        const h = size / 2;
        ctx.fillRect(cx - 1, cy - h, 2, size);
        ctx.fillRect(cx - h, cy - 1, size, 2);
      } else if (shape === "triangle") {
        ctx.beginPath();
        ctx.moveTo(cx, cy - size / 2);
        ctx.lineTo(cx + size / 2, cy + size / 2);
        ctx.lineTo(cx - size / 2, cy + size / 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (shape === "diamond") {
        ctx.beginPath();
        ctx.moveTo(cx, cy - size / 2);
        ctx.lineTo(cx + size / 2, cy);
        ctx.lineTo(cx, cy + size / 2);
        ctx.lineTo(cx - size / 2, cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.shadowBlur = 0;
    }

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const ct = cityGrid[r][c];
        const x = c * cellW;
        const y = r * cellH;
        if (ct === 4) {
          ctx.fillStyle = "#e94560";
          ctx.fillRect(x + cellW * 0.4, y + cellH * 0.2, cellW * 0.2, cellH * 0.6);
          ctx.fillRect(x + cellW * 0.2, y + cellH * 0.4, cellW * 0.6, cellH * 0.2);
        } else if (ct === 5) {
          ctx.fillStyle = "#ff5722";
          ctx.fillRect(x + cellW * 0.3, y + cellH * 0.5, cellW * 0.4, cellH * 0.4);
        } else if (ct === 6) {
          ctx.fillStyle = "#3f51b5";
          ctx.fillRect(x + cellW * 0.35, y + cellH * 0.4, cellW * 0.3, cellH * 0.5);
        }
      }
    }

    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(4, H - 68, 120, 64);
    ctx.fillStyle = "#888";
    ctx.font = "8px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("LEGEND", 8, H - 55);
    const legendItems = [
      [EVENT_COLORS.FIRE, "Fire"],
      [EVENT_COLORS.MEDICAL, "Medical"],
      [AGENT_COLORS.EMS, "EMS"],
      [AGENT_COLORS.FIRE, "Fire unit"],
    ];
    legendItems.forEach(([color, label], i) => {
      const lx = 8 + (i % 2) * 58;
      const ly = H - 44 + Math.floor(i / 2) * 16;
      ctx.fillStyle = color;
      ctx.fillRect(lx, ly, 8, 8);
      ctx.fillStyle = "#aaa";
      ctx.fillText(label, lx + 11, ly + 7);
    });
  }, [state]);

  const size = Math.min(typeof window !== "undefined" ? window.innerWidth * 0.5 : 500, 520);

  return (
    <div className="simgrid-wrapper">
      <canvas ref={canvasRef} width={size} height={size} className="simgrid-canvas" />
      <div className="simgrid-meta">
        <div className="simgrid-meta-item">Grid: {state?.grid_size}x{state?.grid_size}</div>
      </div>
    </div>
  );
}
