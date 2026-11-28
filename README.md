# WellPilot AI
### ML-Powered Predictive Choke Optimization for Naturally Flowing Oil Wells

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi&logoColor=white)
![XGBoost](https://img.shields.io/badge/ML-XGBoost-EC6C25)
![React](https://img.shields.io/badge/Frontend-React%2018-61DAFB?logo=react&logoColor=0f172a)
![TypeScript](https://img.shields.io/badge/Language-TypeScript%205-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Bundler-Vite%205-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS%203-06B6D4?logo=tailwindcss&logoColor=white)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

---

## 1. Project Introduction

**WellPilot AI** is an ML-powered predictive choke optimization and engineering decision-support web platform for naturally flowing oil wells. It pairs a **FastAPI + XGBoost** inference backend with an interactive **React 18 + TypeScript** dashboard to evaluate candidate choke apertures and recommend operating settings based on surface and subsurface pressure telemetry.

> **Scope Note:** WellPilot AI generates advisory recommendations from a trained machine learning model. Direct physical choke valve actuation, PLC/RTU integration, and closed-loop field control are outside the implemented and verified scope of this software.

---

## 2. Problem Statement

In naturally flowing oil wells, fluids are lifted from the reservoir to surface separation facilities using natural reservoir pressure energy. The surface adjustable choke valve governs backpressure on the wellbore:

- **Excessive throttling (overly small choke opening)** imposes high surface backpressure, restricting oil flow below sustainable well deliverability.
- **Excessive opening (overly large choke opening)** accelerates bottomhole pressure drawdown, increasing the risk of sub-critical flow instability, gas breakout, water/gas coning, or liquid loading.
- **Static manual setpoints** do not adapt smoothly as Wellhead Pressure (`WHP`), Flowline Pressure (`FLP`), and Bottomhole Pressure (`BHP`) evolve over time.

Engineers therefore need an interpretable tool to evaluate how candidate choke settings affect expected oil rate under current pressure conditions before making operational adjustments.

---

## 3. Proposed Solution

WellPilot AI provides a decoupled full-stack decision-support workflow:

1. **Telemetry Validation & Hydraulic Feature Engineering:** Validates incoming operating readings (`Time_hr`, `Choke_pct`, `OilRate_bbl_hr`, `WHP_psi`, `FLP_psi`, `BHP_psi`) and computes domain-specific pressure drops, pressure expansion ratios, and flow efficiency indicators.
2. **Candidate Choke Evaluation (`30%–65%`):** Evaluates a discrete grid of eight candidate choke openings (`30%`, `35%`, `40%`, `45%`, `50%`, `55%`, `60%`, `65%`) using a serialized `XGBRegressor` model aligned to a strict 13-feature schema.
3. **Interactive Engineering Interface:** Presents optimization curves, What-If Digital Twin slider simulations, rule-based hydraulic alerts with Web Audio cues, printable HTML/PDF executive summaries, and a local documentation assistant.

---

## 4. Key Capabilities

- **Candidate Choke Optimization (`POST /api/v1/predict`):** Evaluates 8 candidate choke settings (`30%` to `65%` in `5%` increments) and returns the recommended choke setting, predicted oil rate, expected gain over measured baseline, advisory action (`OPEN_CHOKE`, `CLOSE_CHOKE`, `MAINTAIN`), and per-candidate predictions.
- **Batch & Telemetry Endpoints:** Supports sequential batch evaluation (`POST /api/v1/predict/batch`) and descriptive telemetry aggregation (`POST /api/v1/telemetry/summary`).
- **Dashboard & Well Nodal Schematic:** Visualizes optimization curves, synthetic/demo time-series pressure and production trends, KPI cards with petroleum engineering tooltips, and a 7-stage reservoir-to-separator flow schematic.
- **What-If Digital Twin Sandbox:** Allows interactive slider exploration of `Choke_pct`, `WHP_psi`, `FLP_psi`, and `BHP_psi` with side-by-side active vs. simulated state comparison.
- **Rule-Based Safety Alerts & Web Audio Synthesizer:** Flags low choke differential pressure (`WHP - FLP < 20 psi`), low pressure ratio (`WHP / FLP < 1.30`), and low flow efficiency (`< 2.0 bbl/hr/%`) with optional synthesized browser audio alerts (`T` key test shortcut).
- **Local Engineering Knowledge Assistant:** Client-side keyword-matched reference drawer interpolating current telemetry with platform documentation.
- **Executive Summary Export:** Printable report modal (`window.print()`) and standalone `.html` summary download.
- **Multilingual Navigation & Labels:** Supports English (`en`), Hindi (`hi`), and Marathi (`mr`) navigation/interface labels via `react-i18next`.
- **Transparent Missing-Model Handling:** Never substitutes fabricated ML predictions on the backend when model artifacts are absent; returns `HTTP 503` and surfaces clear status banners in the UI.

---

## 5. System Architecture

```mermaid
flowchart LR
    subgraph Frontend["React 18 + TypeScript Frontend (Vite)"]
        DASH["Dashboard & Nodal Schematic"]
        SIM["Live Prediction Simulator"]
        TWIN["What-If Digital Twin Sandbox"]
        AUX["Rule Alerts, Copilot & Reports"]
        API_CLIENT["Axios Client (src/services/api.ts)"]
    end

    subgraph Backend["FastAPI Backend (backend/app)"]
        ROUTER["API v1 Router (/api/v1)"]
        VALID["Pydantic Sensor Schemas"]
        FE["13-Feature Engineering Pipeline"]
        OPT["Candidate Choke Optimizer (30%–65%)"]
        LOADER["Singleton ModelLoader"]
    end

    subgraph Artifacts["External Authorized Artifacts (models/)"]
        PKL_MODEL["xgboost_oilwell_model.pkl"]
        PKL_COLS["feature_columns.pkl"]
    end

    DASH --> API_CLIENT
    SIM --> API_CLIENT
    TWIN --> API_CLIENT
    API_CLIENT -->|"GET /health & POST /predict"| ROUTER
    ROUTER --> VALID --> FE --> OPT --> LOADER
    LOADER -.->|"Loaded at startup if present"| PKL_MODEL
    LOADER -.->|"Column order alignment"| PKL_COLS
```

See [docs/Architecture.md](docs/Architecture.md) for detailed component diagrams and data flow.

---

## 6. ML Workflow

Based on the verified implementation in `backend/app/ml/`, each single-point prediction executes the following eight steps:

1. **Receive well operating parameters:** Accepts `Time_hr`, `Choke_pct`, `OilRate_bbl_hr`, `WHP_psi`, `FLP_psi`, and `BHP_psi`.
2. **Validate incoming telemetry:** Enforces non-negative numeric bounds and `0–100%` choke limits via Pydantic v2 (`SensorReading`).
3. **Generate engineering and pressure-related features:** Computes differential pressures, pressure expansion ratios, candidate flow efficiency, and rate-of-change placeholders.
4. **Prepare candidate choke settings:** Constructs an 8-row candidate DataFrame across `CANDIDATE_CHOKES = [30.0, 35.0, 40.0, 45.0, 50.0, 55.0, 60.0, 65.0]`.
5. **Align features with the model's expected columns:** Verifies and orders all columns strictly according to `models/feature_columns.pkl`.
6. **Run XGBoost inference:** Executes `model.predict(df_candidates)` across all 8 candidate rows and clamps outputs to non-negative rates.
7. **Compare predicted production values:** Identifies `best_choke = argmax(predictions_map)` and computes `expected_gain = max(0.0, best_predicted_rate - reading.OilRate_bbl_hr)`.
8. **Return recommended choke setting and prediction results:** Assigns `OPEN_CHOKE` (`best > current`), `CLOSE_CHOKE` (`best < current`), or `MAINTAIN` (`best == current`) alongside per-candidate predictions.

See [docs/ML_Overview.md](docs/ML_Overview.md) for complete details.

---

## 7. Feature Engineering Overview

`FeatureEngineer` (`backend/app/ml/feature_engineering.py`) produces 13 features for each candidate choke `c`:

| # | Feature Column | Formula / Source | Description |
| :--- | :--- | :--- | :--- |
| 1 | `Time_hr` | Input telemetry | Elapsed operating timestamp (hours) |
| 2 | `Choke_pct` | Candidate `c` (`30%–65%`) | Evaluated choke opening percentage |
| 3 | `WHP_psi` | Input telemetry | Surface Wellhead Pressure (psi) |
| 4 | `FLP_psi` | Input telemetry | Downstream Flowline Pressure (psi) |
| 5 | `BHP_psi` | Input telemetry | Subsurface Bottomhole Pressure (psi) |
| 6 | `PressureDrop_BHP_WHP` | `BHP_psi - WHP_psi` | Tubing pressure drop / drawdown (psi) |
| 7 | `PressureDrop_WHP_FLP` | `WHP_psi - FLP_psi` | Differential pressure across choke valve (psi) |
| 8 | `PressureRatio_BHP_WHP` | `BHP_psi / max(WHP_psi, 1.0)` | Subsurface-to-wellhead pressure ratio |
| 9 | `PressureRatio_WHP_FLP` | `WHP_psi / max(FLP_psi, 1.0)` | Choke upstream-to-downstream pressure ratio |
| 10 | `FlowEfficiency` | `OilRate_bbl_hr / max(c, 1.0)` | Baseline oil rate normalized by candidate choke (%) |
| 11 | `WHP_Change` | `0.0` (or `ΔWHP / Δt` if `prev_reading` supplied) | Wellhead pressure rate of change (psi/hr) |
| 12 | `FLP_Change` | `0.0` (or `ΔFLP / Δt` if `prev_reading` supplied) | Flowline pressure rate of change (psi/hr) |
| 13 | `BHP_Change` | `0.0` (or `ΔBHP / Δt` if `prev_reading` supplied) | Bottomhole pressure rate of change (psi/hr) |

---

## 8. Technology Stack

| Layer | Technology | Version / Specification | Purpose |
| :--- | :--- | :--- | :--- |
| **Backend API** | FastAPI + Uvicorn | FastAPI `>=0.110`, Uvicorn `>=0.28` | REST endpoints, OpenAPI schema, lifespan hooks |
| **Validation & Config** | Pydantic + Pydantic Settings | `>=2.6` / `>=2.2` | Telemetry validation and `.env` configuration |
| **ML & Data** | XGBoost, Scikit-learn, Pandas, NumPy, Joblib | XGBoost `>=2.0`, Pandas `>=2.2` | Feature DataFrame construction and tree inference |
| **Frontend UI** | React + TypeScript + Vite | React `18.2`, TS `5.2`, Vite `5.x` | Interactive dashboard, Digital Twin, and simulators |
| **Styling & Motion** | Tailwind CSS + Framer Motion + Lucide | Tailwind `3.4`, Framer Motion `12.x` | Control-room visual theme, transitions, and icons |
| **Visualization** | Recharts | `2.12` | Optimization bar/line curves and telemetry charts |
| **Localization & HTTP** | `i18next` / `react-i18next` + Axios | Axios `1.18` | `EN`/`HI`/`MR` translations and HTTP retry client |
| **Containerization** | Docker | `python:3.11-slim` | Backend container image (`backend/Dockerfile`) |

---

## 9. Application Screenshots

No static screenshots are bundled in the repository to ensure zero risk of exposing private telemetry or environment details. After starting the frontend locally (`http://localhost:3000`), you can capture sanitized screenshots using **Demo Mode** (`D` key) or `examples/synthetic_sample.csv` and place them under `docs/screenshots/` if desired:

- **Dashboard View:** Hero optimization curve, KPI summary cards, and interactive 7-node well schematic.
- **Live Prediction Simulator:** Telemetry parameter presets, step-by-step workflow indicator, and candidate response chart.
- **What-If Digital Twin Sandbox:** Real-time parameter sliders and active-vs-simulated comparison panel.
- **System Health Diagnostic:** Live backend connectivity and ML artifact readiness status.

---

## 10. Project Structure

```text
WellPilot-AI/
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/       # health.py, predict.py, telemetry.py
│   │   ├── core/                   # config.py, logging.py
│   │   ├── ml/                     # feature_engineering.py, model_loader.py, predictor.py, inference.py
│   │   ├── models/                 # common.py, sensor.py, prediction.py
│   │   ├── services/               # choke_controller.py, telemetry_service.py
│   │   ├── utils/                  # physics.py, validators.py
│   │   └── main.py                 # FastAPI entrypoint
│   ├── tests/
│   │   └── test_api.py             # Automated API & synthetic ML pipeline tests
│   ├── .dockerignore
│   ├── .env.example
│   ├── .gitignore
│   ├── Dockerfile
│   ├── README.md
│   └── requirements.txt
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/             # Dashboard, Predict, Insights, Copilot, Alerts, Reports
│   │   ├── i18n/                   # English, Hindi, Marathi translation dictionaries
│   │   ├── mock/                   # Labeled synthetic fallback & demonstration data
│   │   ├── pages/                  # 7 main application views
│   │   ├── services/               # Axios API client (api.ts) & local RAG helper (ragEngine.ts)
│   │   ├── types/                  # TypeScript interfaces
│   │   ├── utils/                  # Rule alerts, Web Audio synthesizer, heuristic confidence
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
├── docs/
│   ├── API_Documentation.md
│   ├── Architecture.md
│   ├── GITHUB_RELEASE_CHECKLIST.md
│   ├── ML_Overview.md
│   ├── PUBLIC_RELEASE_AUDIT.md
│   └── Setup_Guide.md
├── examples/
│   └── synthetic_sample.csv        # Independently generated synthetic demo telemetry
├── models/
│   └── README.md                   # Instructions for placing authorized .pkl artifacts
├── .env.example
├── .gitignore
├── LICENSE
└── README.md
```

---

## 11. Installation Instructions

### Prerequisites
- **Python:** `3.10+`
- **Node.js:** `18+` with `npm`
- **Git:** `2.30+`
- *(Optional)* **Docker:** `24+` for containerized backend execution

Clone the repository after publication:
```bash
git clone https://github.com/<your-username>/WellPilot-AI.git
cd WellPilot-AI
```

---

## 12. Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- **Root Status:** `http://localhost:8000/`
- **Health Endpoint:** `http://localhost:8000/api/v1/health`
- **Swagger OpenAPI UI:** `http://localhost:8000/docs`

Run automated backend tests:
```powershell
python -B -m unittest discover -s backend/tests -v
```

---

## 13. Frontend Setup

Open a second terminal:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

- **Local Development URL:** `http://localhost:3000`
- **Production Build Check:** `npm run build`

See [docs/Setup_Guide.md](docs/Setup_Guide.md) for Linux/macOS and Docker instructions.

---

## 14. Environment Configuration

Never commit `.env` files to version control. Copy `.env.example` templates locally:

- **`backend/.env`** (from [backend/.env.example](backend/.env.example)):
  - `DEBUG=False` — Keeps internal stack traces hidden in HTTP 500 responses.
  - `HOST="0.0.0.0"` / `PORT=8000` — Uvicorn bind address and port.
  - `MODEL_DIR="../models"` — Directory containing authorized model artifacts.
  - `MODEL_FILENAME="xgboost_oilwell_model.pkl"` — Serialized `XGBRegressor` filename.
  - `FEATURE_COLUMNS_FILENAME="feature_columns.pkl"` — Serialized 13-feature list filename.
  - `TARGET_BASE_RATE=0.0` — Optional offset (`0.0` when model predicts absolute oil rate directly).
  - `CORS_ORIGINS=["http://localhost:3000","http://127.0.0.1:3000","http://localhost:5173","http://127.0.0.1:5173"]`
- **`frontend/.env`** (from [frontend/.env.example](frontend/.env.example)):
  - `VITE_API_BASE_URL=http://localhost:8000/api/v1`

---

## 15. Model Artifact Requirements

The trained model artifacts (`models/xgboost_oilwell_model.pkl` and `models/feature_columns.pkl`) are **excluded from the initial public release** because they were trained using a private dataset whose redistribution permissions have not been granted for public open-source distribution.

- **With Authorized Compatible Artifacts:** Place both `.pkl` files inside `models/` (serialized in a compatible Python/`xgboost`/`joblib` environment). `GET /api/v1/health` will report `"model_loaded": true`, and `POST /api/v1/predict` will run genuine XGBoost inference.
- **Without Model Artifacts:** The backend starts normally, `GET /api/v1/health` reports `"model_loaded": false` (`"status": "degraded"`), and `POST /api/v1/predict` returns `HTTP 503 Service Unavailable`. The frontend displays explicit warning banners indicating when synthetic demonstration defaults are shown.
- **Training a Synthetic Demo Model:** You can train a local demonstration `XGBRegressor` on `examples/synthetic_sample.csv` for software testing — see [docs/Setup_Guide.md](docs/Setup_Guide.md) for the exact command.

---

## 16. API Documentation

Base path: `/api/v1`

| Method | Endpoint | Summary | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Service name, version, and docs link | `200` |
| `GET` | `/api/v1/health` | Backend readiness and `model_loaded` check | `200` |
| `POST` | `/api/v1/predict` | Single-reading candidate choke optimization (`30%–65%`) | `200`, `422`, `503`, `500` |
| `POST` | `/api/v1/predict/batch` | Sequential batch choke optimization | `200`, `422`, `503`, `500` |
| `POST` | `/api/v1/telemetry/summary` | Statistical summary across telemetry readings | `200`, `422`, `500` |

Full request/response JSON payloads and error contracts are documented in [docs/API_Documentation.md](docs/API_Documentation.md).

---

## 17. Synthetic Demonstration Data

- **[examples/synthetic_sample.csv](examples/synthetic_sample.csv):** Contains 20 analytical demonstration records explicitly tagged with `Data_Source = SYNTHETIC_DEMONSTRATION_ONLY` and `Well_ID = SYNTH-DEMO-WELL-01`. Generated independently without copying or transforming the private dataset.
- **`frontend/src/mock/`:** Provides client-side synthetic time-series curves and sample recommendations so the UI layout, charts, and workflow remain inspectable when no private model artifact is installed.

---

## 18. Limitations

1. **Decision Support Only:** Does not connect to field SCADA systems, Modbus/OPC-UA servers, PLCs, or physical choke actuators.
2. **Discrete Candidate Grid:** Evaluates 8 fixed candidate choke settings (`30%` to `65%` in `5%` steps) rather than continuous constrained optimization.
3. **Single-Point Derivative Defaults:** Single and current batch API inference calls evaluate each reading independently (`WHP_Change`, `FLP_Change`, and `BHP_Change` default to `0.0`).
4. **Heuristic Client Indicators:** The UI Confidence Score (`0–100%`), Risk Level (`LOW`/`MEDIUM`/`HIGH`), and AI Copilot responses are computed via deterministic domain heuristics and keyword matching on the client rather than probabilistic model uncertainty or an external LLM.
5. **Previously Reported Benchmarks:** Historical `R²` and `MAE` figures shown in the UI Insights/Pipeline tabs reflect previously reported development runs and cannot be independently reproduced from the public repository without an authorized dataset.

---

## 19. Security and Data Privacy Note

- The original oil well dataset (`data/`), original model training notebook (`notebooks/`), and private-data-trained model binaries (`models/*.pkl`) are **strictly excluded** from Git tracking via `.gitignore`.
- API health and error endpoints sanitize filesystem paths and internal tracebacks when `DEBUG=False`.
- See [docs/PUBLIC_RELEASE_AUDIT.md](docs/PUBLIC_RELEASE_AUDIT.md) for the full security and asset classification report.

---

## 20. Future Scope

- Optional stateful time-series windowing in `POST /api/v1/predict/batch` to populate pressure time-derivative features (`WHP_Change`, `FLP_Change`, `BHP_Change`) from sequential timestamps.
- Model serialization via native XGBoost JSON/UBJ format (`model.save_model("model.ubj")`) for cross-platform/cross-version portability alongside `joblib`.
- Constrained optimization incorporating explicit gas-oil ratio (GOR), water cut, and sand-face drawdown limits.
- Read-only historian/OPC-UA ingestion adapters for lab or field shadow-mode testing.

---

## 21. License and Contribution Information

- **License:** Distributed under the **Apache License, Version 2.0**. See [LICENSE](LICENSE) for full terms and conditions.
- **Contributions:** Issues and pull requests improving code quality, documentation, test coverage, or synthetic physics benchmarks are welcome. Under Section 5 of the Apache License 2.0, any contribution intentionally submitted for inclusion is licensed under the same terms. Never submit real well telemetry, proprietary field identifiers, or confidential operational datasets in issues or pull requests.
