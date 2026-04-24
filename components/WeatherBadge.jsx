"use client";

const ICONS = {
  CLEAR: "☀️",
  RAIN: "🌧️",
  STORM: "⛈️",
  FOG: "🌫️",
  SNOW: "❄️",
  HEATWAVE: "🌡️",
  HIGH_WIND: "💨",
};

const STATUS_COLOR = {
  CLEAR: "weather-clear",
  RAIN: "weather-rain",
  STORM: "weather-storm",
  FOG: "weather-fog",
  SNOW: "weather-snow",
  HEATWAVE: "weather-heatwave",
  HIGH_WIND: "weather-wind",
};

export default function WeatherBadge({ weather }) {
  if (!weather) return null;

  return (
    <div className={`weather-badge ${STATUS_COLOR[weather.condition] || ""}`}>
      <span className="weather-icon">{ICONS[weather.condition]}</span>
      <div className="weather-details">
        <div className="weather-type">{weather.condition.replace("_", " ")}</div>
        <div className="weather-subtext">
          {Math.round(weather.temperature)}°C · {Math.round(weather.wind_speed)}km/h
        </div>
      </div>
    </div>
  );
}
