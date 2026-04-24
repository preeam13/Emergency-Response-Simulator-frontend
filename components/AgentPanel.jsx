"use client";

const AGENT_ICONS = {
  EMS: "🚑",
  FIRE: "🚒",
  POLICE: "🚓",
  DISPATCHER: "📡",
};

const AGENT_INFO = {
  EMS: { highlight: "rgba(34, 211, 238, 0.12)", border: "rgba(34, 211, 238, 0.35)", accent: "#22d3ee" },
  FIRE: { highlight: "rgba(251, 146, 60, 0.12)", border: "rgba(251, 146, 60, 0.35)", accent: "#fb923c" },
  POLICE: { highlight: "rgba(96, 165, 250, 0.12)", border: "rgba(96, 165, 250, 0.35)", accent: "#60a5fa" },
  DISPATCHER: { highlight: "rgba(168, 85, 247, 0.12)", border: "rgba(168, 85, 247, 0.35)", accent: "#a855f7" },
};

export default function AgentPanel({ agents }) {
  if (!agents || agents.length === 0) return null;

  return (
    <div className="agent-panel">
      <div className="panel-title">Active Agents</div>
      <div className="agent-list">
        {agents.map((agent) => {
          const info = AGENT_INFO[agent.type] || AGENT_INFO.EMS;
          return (
            <div
              key={agent.id}
              className="agent-card"
              style={{ background: info.highlight, borderColor: info.border }}
            >
              <div className="agent-row">
                <div className="agent-title">
                  <span className="agent-icon">{AGENT_ICONS[agent.type]}</span>
                  {agent.type}
                </div>
                {agent.busy && <span className="agent-status-pill">ACTIVE</span>}
              </div>
              <div className="agent-meta">
                <span>Position: ({agent.x}, {agent.y})</span>
                <span className="agent-metric">Lives Saved: <strong>{agent.lives_saved}</strong></span>
                <span className="agent-metric">Events: <strong>{agent.events_handled}</strong></span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
