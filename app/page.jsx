"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import SimGrid from "@/components/SimGrid";
import MetricsPanel from "@/components/MetricsPanel";
import EventFeed from "@/components/EventFeed";
import RewardChart from "@/components/RewardChart";
import AgentPanel from "@/components/AgentPanel";
import WeatherBadge from "@/components/WeatherBadge";
import { createSession, stepBulk, getMetrics, getCities } from "@/lib/api";

export default function Dashboard() {
  const [sessionId, setSessionId] = useState(null);
  const [state, setState] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [rewardHistory, setRewardHistory] = useState([]);
  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cities, setCities] = useState([]);
  const [cityMetadata, setCityMetadata] = useState({});
  const [selectedCityMetadata, setSelectedCityMetadata] = useState(null);
  const [config, setConfig] = useState({
    num_ems: 2,
    num_fire: 2,
    num_police: 2,
    num_dispatcher: 1,
    grid_size: 32,
    seed: 42,
    weather_dynamic: true,
    cascade_enabled: true,
    curriculum_level: 2,
    city: "procedural",  // ← NEW: Procedural or Indian city
  });
  const intervalRef = useRef(null);
  const stepSpeedMs = 300;

  // Load available cities
  useEffect(() => {
    const loadCities = async () => {
      try {
        const data = await getCities();
        setCities(data.available_cities);
        setCityMetadata(data.metadata);
      } catch (e) {
        console.error("Failed to load cities:", e);
      }
    };
    loadCities();
  }, []);

  // Update selected city metadata
  useEffect(() => {
    if (config.city !== "procedural" && cityMetadata[config.city]) {
      setSelectedCityMetadata(cityMetadata[config.city]);
    } else {
      setSelectedCityMetadata(null);
    }
  }, [config.city, cityMetadata]);

  const startSimulation = async () => {
    setLoading(true);
    try {
      const res = await createSession(config);
      setSessionId(res.session_id);
      setState(res.initial_state);
      setRewardHistory([]);
      setMetrics(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchMetrics = useCallback(async (sid) => {
    if (!sid) return;
    const m = await getMetrics(sid);
    setMetrics(m);
    if (m.reward_history) {
      setRewardHistory(m.reward_history.map((r, i) => ({ step: i, reward: r })));
    }
  }, []);

  const tick = useCallback(async () => {
    if (!sessionId) return;
    try {
      const res = await stepBulk(sessionId, 5);
      if (res.states && res.states.length > 0) {
        setState(res.states[res.states.length - 1]);
      }
      if (res.states?.some((s) => s.step % 50 === 0)) {
        await fetchMetrics(sessionId);
      }
    } catch (e) {
      console.error(e);
      setRunning(false);
    }
  }, [sessionId, fetchMetrics]);

  useEffect(() => {
    if (running && sessionId) {
      intervalRef.current = setInterval(tick, stepSpeedMs);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, sessionId, tick]);

  useEffect(() => {
    if (sessionId) fetchMetrics(sessionId);
  }, [sessionId, fetchMetrics]);

  const handleToggleRun = () => {
    if (!sessionId) {
      startSimulation().then(() => setRunning(true));
    } else {
      setRunning((r) => !r);
    }
  };

  const handleReset = () => {
    setRunning(false);
    setSessionId(null);
    setState(null);
    setMetrics(null);
    setRewardHistory([]);
  };

  const configFields = [
    ["EMS Units", "num_ems", 1, 4, "🚑"],
    ["Fire Units", "num_fire", 1, 4, "🔥"],
    ["Police Units", "num_police", 1, 4, "🚔"],
    ["Curriculum", "curriculum_level", 1, 4, "📚"],
    ["Seed", "seed", 0, 9999, "🎲"],
  ];

  const toggles = [
    ["Weather Dynamic", "weather_dynamic", "🌤️"],
    ["Cascade Events", "cascade_enabled", "⚡"],
  ];

  const statcards = metrics
    ? [
        ["Lives Saved", metrics.summary?.total_lives_saved ?? 0, "stat-green", "💚"],
        ["Lives Lost", metrics.summary?.total_lives_lost ?? 0, "stat-red", "💔"],
        ["Resolution %", `${Math.round((metrics.summary?.resolution_rate ?? 0) * 100)}%`, "stat-blue", "📊"],
        ["Cascades", metrics.summary?.cascade_events ?? 0, "stat-orange", "⚡"],
      ]
    : [];

  return (
    <div className="dashboard-shell">
      <div className="dashboard-header">
        <div className="header-brand">
          <div className="brand-logo">OE</div>
          <div>
            <div className="brand-title">OpenEnv</div>
            <div className="brand-subtitle">Multi-Agent Emergency Response Simulator</div>
          </div>
        </div>

        <div className="header-actions">
          {state && (
            <div className="header-status-card">
              <span>Step {state.step}</span>
              <span>Day {state.sim_day}</span>
              <span>{String(state.sim_hour).padStart(2, "0")}:00</span>
            </div>
          )}

          {state && <WeatherBadge weather={state.weather} />}

          <button
            className={`button ${running ? "button-warning" : "button-primary"}`}
            onClick={handleToggleRun}
            disabled={loading}
          >
            {loading ? "Starting…" : running ? "⏸ Pause" : sessionId ? "▶ Resume" : "▶ Start"}
          </button>
          <button className="button button-secondary" onClick={handleReset}>
            ↺ Reset
          </button>
        </div>
      </div>

      <div className="dashboard-body">
        <aside className="dashboard-sidebar panel panel-glass">
          <div className="panel-title">Simulation Configuration</div>

          {/* City Selector */}
          <div style={{ marginBottom: "1.5rem", padding: "0.75rem", background: "rgba(255,255,255,0.05)", borderRadius: "0.5rem" }}>
            <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.9rem", fontWeight: "500" }}>
              🌍 City
            </label>
            <select
              value={config.city}
              onChange={(e) => setConfig((c) => ({ ...c, city: e.target.value }))}
              disabled={!!sessionId}
              style={{
                width: "100%",
                padding: "0.5rem",
                background: "#1a1a2e",
                color: "#fff",
                border: "1px solid #0f3460",
                borderRadius: "0.375rem",
                cursor: sessionId ? "not-allowed" : "pointer",
                opacity: sessionId ? 0.5 : 1,
              }}
            >
              <option value="procedural">🎲 Procedural (Generated)</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  🇮🇳 {city.charAt(0).toUpperCase() + city.slice(1)}
                </option>
              ))}
            </select>
            {selectedCityMetadata && (
              <div style={{ marginTop: "0.75rem", fontSize: "0.85rem", color: "#aaa", padding: "0.5rem", background: "rgba(0,0,0,0.2)", borderRadius: "0.375rem" }}>
                <div>👥 {selectedCityMetadata.population_real.toLocaleString()}</div>
                <div>📍 {selectedCityMetadata.area_km2} km²</div>
                <div>🚒 {selectedCityMetadata.fire_stations} · 🏥 {selectedCityMetadata.hospitals} · 🚔 {selectedCityMetadata.police_stations}</div>
              </div>
            )}
          </div>

          <div className="config-grid">
            {configFields.map(([label, key, min, max, icon]) => (
              <div key={key} className="config-row">
                <label className="config-label">
                  <span>{icon}</span>
                  {label}
                </label>
                <input
                  type="number"
                  min={min}
                  max={max}
                  value={config[key]}
                  onChange={(e) => setConfig((c) => ({ ...c, [key]: parseInt(e.target.value) || min }))}
                  disabled={!!sessionId}
                  className="config-input"
                />
              </div>
            ))}
          </div>

          <div className="panel">
            <div className="panel-title">Simulation Behavior</div>
            <div className="config-grid">
              {toggles.map(([label, key, icon]) => (
                <label key={key} className="toggle-row">
                  <span className="toggle-label">
                    <span>{icon}</span> {label}
                  </span>
                  <input
                    type="checkbox"
                    checked={config[key]}
                    onChange={(e) => setConfig((c) => ({ ...c, [key]: e.target.checked }))}
                    disabled={!!sessionId}
                    className="toggle-checkbox"
                  />
                </label>
              ))}
            </div>
          </div>

          {metrics && (
            <div className="panel live-stats-panel">
              <div className="panel-title">Live Statistics</div>
              <div className="stats-grid">
                {statcards.map(([label, value, tone, icon]) => (
                  <div key={label} className="stat-card">
                    <div className="stat-meta">
                      <span>{icon}</span>
                      <span>{label}</span>
                    </div>
                    <div className={`stat-value ${tone}`}>{value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        <main className="dashboard-main">
          <div className="panel panel-glass simgrid-wrapper">
            {state ? (
              <SimGrid state={state} />
            ) : (
              <div className="placeholder-card">
                <div className="placeholder-icon">🏙️</div>
                <div className="placeholder-title">Ready to Simulate</div>
                <div className="placeholder-text">Press Start to launch your emergency response simulation and watch the agents coordinate in real time.</div>
              </div>
            )}
          </div>
        </main>

        <section className="dashboard-right">
          {state && (
            <div className="panel panel-glass agent-panel">
              <AgentPanel agents={state.agents} />
            </div>
          )}
          {state && (
            <div className="panel panel-glass event-panel">
              <EventFeed events={state.events} />
            </div>
          )}
        </section>
      </div>

      <div className="dashboard-footer">
        <div className="panel panel-glass chart-panel">
          <RewardChart data={rewardHistory} />
        </div>
        {metrics && (
          <div className="panel panel-glass metrics-panel">
            <MetricsPanel metrics={metrics} />
          </div>
        )}
      </div>
    </div>
  );
}
