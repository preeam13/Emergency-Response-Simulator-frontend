// lib/api.js

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `API error ${res.status}`);
  }
  return res.json();
}

export async function createSession(config) {
  return apiFetch("/simulate/create", {
    method: "POST",
    body: JSON.stringify(config),
  });
}

export async function stepSimulation(sessionId, actions = null) {
  return apiFetch("/simulate/step", {
    method: "POST",
    body: JSON.stringify({ session_id: sessionId, actions }),
  });
}

export async function stepBulk(sessionId, nSteps = 5) {
  return apiFetch(`/simulate/step/bulk?n_steps=${nSteps}`, {
    method: "POST",
    body: JSON.stringify({ session_id: sessionId }),
  });
}

export async function getState(sessionId) {
  return apiFetch(`/simulate/state/${sessionId}`);
}

export async function getMetrics(sessionId) {
  return apiFetch(`/simulate/metrics/${sessionId}`);
}

export async function deleteSession(sessionId) {
  return apiFetch(`/simulate/${sessionId}`, { method: "DELETE" });
}

export async function getCities() {
  return apiFetch("/cities");
}

export async function startTraining(config) {
  return apiFetch("/train/start", { method: "POST", body: JSON.stringify(config) });
}

export async function getTrainingStatus(jobId) {
  return apiFetch(`/train/status/${jobId}`);
}

export async function getGlobalMetrics() {
  return apiFetch("/metrics/global");
}

export async function getDatasetInfo() {
  return apiFetch("/datasets/info");
}

export function streamSimulation(sessionId, onState, fps = 4) {
  const es = new EventSource(`${BASE_URL}/simulate/stream/${sessionId}?fps=${fps}`);
  es.onmessage = (e) => {
    const data = JSON.parse(e.data);
    if (data.done) {
      es.close();
    } else {
      onState(data.state);
    }
  };
  es.onerror = () => es.close();
  return () => es.close();
}
