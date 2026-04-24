export default function MetricsPanel({ metrics }) {
  if (!metrics) return null;
  const s = metrics.summary || {};
  const items = [
    { label: "Resolution Rate", value: `${Math.round((s.resolution_rate ?? 0) * 100)}%`, tone: "blue", icon: "📊" },
    { label: "Survival Rate", value: `${Math.round((s.survival_rate ?? 0) * 100)}%`, tone: "green", icon: "💚" },
    { label: "Avg Response", value: `${Math.round(s.avg_response_time ?? 0)}s`, tone: "yellow", icon: "⚡" },
    { label: "Cascades", value: s.cascade_events ?? 0, tone: "orange", icon: "🌪️" },
  ];

  return (
    <div className="panel panel-glass">
      <div className="panel-title">System Metrics</div>
      <div className="metrics-grid">
        {items.map(({ label, value, tone, icon }) => (
          <div key={label} className="metric-card">
            <div className="metric-header">
              <span className="metric-icon">{icon}</span>
              <p className="metric-label">{label}</p>
            </div>
            <p className={`metric-value metric-${tone}`}>{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
