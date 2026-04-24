# FILE(2) — OpenEnv: Multi-Agent Emergency Response Simulator

> **Hackathon-grade · Production-ready · Real-time RL Environment**

A full-stack **Reinforcement Learning environment** built on the [Meta OpenEnv](https://github.com/meta-pytorch/OpenEnv) standard. Agents coordinate in real-time to respond to fires, medical emergencies, crimes, and cascading disaster events across a procedurally generated city grid.

---

## Architecture

```
Frontend (Next.js/React)          Backend (FastAPI/Python)
┌──────────────────────┐          ┌──────────────────────────────┐
│  Live Dashboard      │  HTTP/   │  FastAPI + Uvicorn           │
│  SimGrid Canvas      │◄────────►│  ├─ /simulate/create         │
│  RewardChart         │  SSE     │  ├─ /simulate/step/bulk      │
│  AgentPanel          │  stream  │  ├─ /simulate/stream/{id}    │
│  EventFeed           │          │  └─ /train/start             │
│  MetricsPanel        │          │                              │
│  WeatherBadge        │          │  RL Environment (OpenEnv)    │
└──────────────────────┘          │  ├─ reset()                  │
                                  │  ├─ step(actions) → rewards  │
 Vercel (CDN + Edge)              │  ├─ observation (8-channel)  │
                                  │  └─ multi-factor reward      │
                                  │                              │
                                  │  GRPO Trainer (PyTorch)      │
                                  │  ├─ ConvEncoder              │
                                  │  ├─ ActorCriticAgent         │
                                  │  └─ Curriculum Learning      │
                                  └──────────────────────────────┘
                                   Render.com (Docker/Python)
```

---

## OpenEnv Standard Compliance

This project strictly follows the Meta OpenEnv specification:

| Component | Implementation |
|-----------|---------------|
| `reset()` | Resets environment, spawns initial events per curriculum level |
| `step(actions)` | Processes agent actions, returns `(obs, rewards, terminated, truncated, info)` |
| `observation` | 8-channel local patch per agent: grid, population, fire, infra, events, urgency, agents, weather |
| `reward` | Multi-factor: lives_saved, response_time, cascade_prevention, coordination, coverage |
| Anti-reward-hacking | TTL constraints, locked state mutation, sandbox execution, timeout enforcement |

---

## Features

### 🏙️ Environment
- **32×32 city grid** with residential, commercial, industrial, hospitals, fire/police stations, roads, parks, water
- **9 event types**: Fire, Medical, Traffic Accident, Crime, Wildfire, Infrastructure, Flood, Power Outage
- **4 agent types**: EMS, Fire, Police, Dispatcher — each with compatible event sets
- **Dynamic weather**: 7 conditions (Clear, Rain, Storm, Fog, Snow, Heatwave, High Wind) with Markov transitions
- **Fire spread model** based on US Wildfire wind dynamics
- **Cascade system** (FEMA/EM-DAT graph): unresolved events trigger secondary disasters
- **Time-of-day multipliers** (NIBRS/FARS patterns): rush hours, late night incidents
- **Population density** layer (WorldPop-calibrated) affects victim counts

### 🤖 RL Training
- **GRPO** (Group Relative Policy Optimization) — efficient, no value model needed
- **ConvEncoder** (CNN) for spatial observation processing
- **MessageEncoder** for inter-agent communication
- **Curriculum learning**: 4 levels, gates advanced event types progressively
- **WandB integration** for experiment tracking

### 🔍 Verification & Reward Engineering
- **Multi-independent reward functions**: lives saved, response time, cascade prevention, coordination bonus, resource efficiency, coverage bonus, TTL penalty
- **Programmatic verification**: all rewards computed from ground-truth environment state
- **Anti-cheating safeguards**: restricted state mutation, timeout at MAX_STEPS=2000, locked spawn parameters

### 📡 Real-time Streaming
- **SSE stream** at `/simulate/stream/{session_id}` for live frontend updates
- **Bulk step** endpoint for efficient batch simulation
- **Session management** with in-memory state

---

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm or yarn

### 1. Clone & Setup

```bash
git clone <your-repo-url>
cd FILE2
```

### 2. Backend Setup

```bash
# Install Python dependencies
pip install -r backend/requirements.txt

# Copy env file
cp .env.example .env
# Edit .env with your settings (API keys optional)

# Start the backend
python run.py
# → Server starts at http://localhost:8000
# → Swagger docs at http://localhost:8000/docs
```

### 3. Frontend Setup

```bash
cd frontend

# Install Node dependencies
npm install

# Copy env file
cp .env.local.example .env.local
# Edit .env.local — set NEXT_PUBLIC_API_URL=http://localhost:8000

# Start frontend dev server
npm run dev
# → Opens at http://localhost:3000
```

### 4. Open Dashboard

Navigate to **http://localhost:3000** and click **▶ Start** to launch a simulation.

---

## API Reference

### Simulation Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |
| `POST` | `/simulate/create` | Create new simulation session |
| `POST` | `/simulate/step` | Step simulation once |
| `POST` | `/simulate/step/bulk?n_steps=N` | Step N times, return all states |
| `GET` | `/simulate/state/{id}` | Get current state |
| `GET` | `/simulate/stream/{id}` | SSE real-time stream |
| `GET` | `/simulate/metrics/{id}` | Reward history & summary |
| `DELETE` | `/simulate/{id}` | Delete session |

### Training Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/train/start` | Start background training job |
| `GET` | `/train/status/{job_id}` | Poll training progress |
| `GET` | `/train/list` | List all training jobs |

### Global Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/metrics/global` | Aggregate across all sessions |
| `GET` | `/datasets/info` | Dataset integration status |

**Full interactive docs**: `http://localhost:8000/docs`

---

## Configuration

### Simulation Config (POST `/simulate/create`)

```json
{
  "num_ems": 2,
  "num_fire": 2,
  "num_police": 2,
  "num_dispatcher": 1,
  "grid_size": 32,
  "seed": 42,
  "weather_dynamic": true,
  "cascade_enabled": true,
  "curriculum_level": 2,
  "max_steps": 500
}
```

### Training Config (POST `/train/start`)

```json
{
  "total_episodes": 500,
  "lr": 0.0003,
  "curriculum_thresholds": [0.45, 0.60, 0.75],
  "use_wandb": false,
  "run_name": "openenv-run"
}
```

---

## Deployment

### Frontend → Vercel

```bash
cd frontend

# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard:
# NEXT_PUBLIC_API_URL = https://emergency-response-simulator-backend.onrender.com
```

### Backend → Render

1. Push code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Settings:
   - **Build Command**: `pip install -r backend/requirements.txt`
   - **Start Command**: `python run.py`
   - **Environment**: Python 3.11
5. Add environment variables:
   - `PORT` = `8000`
   - `ENV` = `production`
   - `ALLOWED_ORIGINS` = `https://your-frontend.vercel.app`

Or use the included `render.yaml` for one-click deployment.

---

## Project Structure

```
FILE2/
├── backend/
│   ├── api/
│   │   ├── __init__.py
│   │   └── main.py          # FastAPI app, all endpoints
│   ├── core/
│   │   ├── __init__.py
│   │   ├── environment.py   # OpenEnv RL environment (1000+ lines)
│   │   └── trainer.py       # GRPO training pipeline
│   ├── __init__.py
│   └── requirements.txt
├── frontend/
│   ├── app/
│   │   ├── layout.jsx       # Root layout
│   │   ├── page.jsx         # Main dashboard
│   │   └── globals.css      # Global styles
│   ├── components/
│   │   ├── SimGrid.jsx      # Canvas-based city grid renderer
│   │   ├── AgentPanel.jsx   # Agent status cards
│   │   ├── EventFeed.jsx    # Live event log
│   │   ├── MetricsPanel.jsx # Performance metrics
│   │   ├── RewardChart.jsx  # Reward over time chart
│   │   └── WeatherBadge.jsx # Weather condition badge
│   ├── lib/
│   │   └── api.js           # API client functions
│   ├── .env.local.example
│   ├── jsconfig.json
│   ├── next.config.js
│   └── package.json
├── docs/
│   └── ARCHITECTURE.md      # Deep technical docs
├── .env.example
├── render.yaml              # Render.com deployment config
├── run.py                   # Backend entry point
└── README.md
```

---

## Reward Engineering Details

The reward function has **7 independent components**, making it hard to hack:

```python
reward_weights = {
    "lives_saved":          10.0,   # +10 per life rescued
    "response_time":        -0.05,  # penalty per step over 8-min baseline
    "cascade_prevented":     5.0,   # +5 per cascade stopped
    "coordination_bonus":    2.0,   # +2 per extra agent at same event
    "resource_efficiency":   0.5,   # scales with remaining resources
    "coverage_bonus":        0.3,   # bonus for spreading across quadrants
    "ttl_penalty":          -0.1,   # per step while assigned to active event
}
```

### Anti-Reward-Hacking Safeguards

1. **Multiple independent reward functions** — single-signal exploitation is impossible
2. **TTL constraints** — events expire, forcing timely action
3. **Locked spawn parameters** — dataset-calibrated, cannot be modified at runtime
4. **Timeout enforcement** — MAX_STEPS=2000 hard cap
5. **State mutation restriction** — agents can only modify their own position/resources
6. **Cascade probability** — resolved events still have 30% chance of spawning cascades (realistic)

---

## Demo Instructions

1. **Start** → Click ▶ Start with default config (curriculum level 2)
2. **Watch** → Agents (shapes on canvas) navigate toward event hotspots
3. **Events** → Colored circles appear: 🔴 Fire, 🔵 Medical, 🟡 Traffic, 🟣 Crime
4. **Metrics** → Side panel shows lives saved/lost, resolution rate, cascade count
5. **Chart** → Bottom panel shows cumulative reward over time
6. **Train** → Use POST `/train/start` API to run GRPO training (tracks curriculum progress)

---

## Datasets & Data Sources

| Dataset | Source | Usage |
|---------|--------|-------|
| NFIRS | FEMA | Fire incident spawn distributions |
| NEISS | CPSC | Medical emergency rates |
| NIBRS | FBI | Crime timing patterns |
| NHTSA FARS | NHTSA | Weather × accident rate |
| Boston EMS | Kaggle | Response time baseline (8 min) |
| FEMA Disasters | FEMA | Cascade probability graph |
| EM-DAT | CRED | Multi-hazard sequences |
| US Wildfires | Kaggle | Fire spread wind model |
| Open-Meteo | Open-Meteo | Weather condition distribution |
| WorldPop | WorldPop Hub | Population density calibration |
| OpenStreetMap | OSM | Road network structure |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React 18, Recharts, Canvas API |
| Backend | FastAPI, Uvicorn, Pydantic v2 |
| RL Environment | Pure Python + NumPy (OpenEnv standard) |
| Training | PyTorch, GRPO, Curriculum Learning |
| Deployment | Vercel (frontend) + Render (backend) |
| Real-time | Server-Sent Events (SSE) |

---

## License

MIT — Free to use, modify, and deploy.
