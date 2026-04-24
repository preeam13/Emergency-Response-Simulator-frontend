"use client";

const EVENT_ICONS = {
  FIRE: "🔥",
  WILDFIRE: "🌲🔥",
  MEDICAL: "🚑",
  TRAFFIC_ACCIDENT: "🚗💥",
  CRIME: "🚔",
  INFRASTRUCTURE: "⚡",
  FLOOD: "💧🌊",
  POWER_OUTAGE: "🔌",
};

const EVENT_CLASS = {
  FIRE: "event-fire",
  WILDFIRE: "event-wildfire",
  MEDICAL: "event-medical",
  TRAFFIC_ACCIDENT: "event-accident",
  CRIME: "event-crime",
  INFRASTRUCTURE: "event-infra",
  FLOOD: "event-flood",
  POWER_OUTAGE: "event-power",
};

export default function EventFeed({ events }) {
  if (!events) return null;
  const sorted = [...events].sort((a, b) => (1 - a.ttl / a.max_ttl) - (1 - b.ttl / b.max_ttl));

  return (
    <div className="panel panel-glass event-panel">
      <div className="panel-title">Active Events ({events.length})</div>
      <div className="event-list">
        {sorted.slice(0, 12).map((evt) => {
          const urgency = 1 - evt.ttl / evt.max_ttl;
          const level = urgency > 0.7 ? "high" : urgency > 0.4 ? "medium" : "low";
          return (
            <div key={evt.id} className={`event-card ${EVENT_CLASS[evt.type]}`}>
              <div className="event-title">
                <div>
                  <span>{EVENT_ICONS[evt.type]}</span> {evt.type.replace("_", " ")}
                </div>
                <div className="event-note">{evt.victims} victims</div>
              </div>
              <div className="event-meta">
                <span>Position: ({evt.x}, {evt.y})</span>
                <span>Severity: {Math.round(evt.severity * 100)}%</span>
              </div>
              <div className="event-progress">
                <div className={`event-progress-fill ${level}`} style={{ width: `${Math.round(urgency * 100)}%` }} />
              </div>
              <div className="event-meta event-detail">Time remaining: {Math.round(evt.ttl)} steps</div>
            </div>
          );
        })}

        {events.length === 0 && (
          <div className="event-empty">
            <div className="event-empty-icon">✅</div>
            <p className="event-empty-text">All clear - no active emergencies</p>
          </div>
        )}
      </div>
    </div>
  );
}
