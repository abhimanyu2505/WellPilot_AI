# System Architecture — WellPilot AI

WellPilot AI is structured as a decoupled two-tier web application: a **FastAPI Python backend** responsible for telemetry validation, hydraulic feature engineering, and XGBoost candidate choke inference, and a **React 18 + TypeScript single-page frontend** providing interactive engineering visualization and decision support.

---

## 1. High-Level Component Architecture

```mermaid
flowchart TB
    subgraph Client["Frontend Application (frontend/src)"]
        UI_SHELL["App.tsx Shell (Navbar, Sidebar, Modes)"]
        PAGES["Pages: Dashboard, LivePrediction, WhatIf, MLPipeline, ModelInsights, History, SystemHealth"]
        UTILS["Client Utilities: Rule Alerts, Web Audio, Confidence Heuristics, Local RAG"]
        HTTP["Axios API Service (services/api.ts)"]
    end

    subgraph Server["FastAPI Backend (backend/app)"]
        MAIN["main.py (Lifespan Hook, CORS, Global Exception Handler)"]
        EP_HEALTH["GET /api/v1/health"]
        EP_PRED["POST /api/v1/predict & /predict/batch"]
        EP_TELEM["POST /api/v1/telemetry/summary"]
        SVC_CHOKE["ChokeControlService"]
        SVC_TELEM["TelemetryService"]
        INF["InferenceEngine & ChokeOptimizerPredictor"]
        FE["FeatureEngineer (13 Features)"]
        MLOAD["ModelLoader Singleton"]
    end

    subgraph Storage["External Model Directory (models/)"]
        M_PKL["xgboost_oilwell_model.pkl"]
        C_PKL["feature_columns.pkl"]
    end

    UI_SHELL --> PAGES
    PAGES --> UTILS
    PAGES --> HTTP
    HTTP -->|"REST JSON"| MAIN
    MAIN --> EP_HEALTH & EP_PRED & EP_TELEM
    EP_HEALTH --> MLOAD
    EP_PRED --> SVC_CHOKE --> INF
    EP_TELEM --> SVC_TELEM
    INF --> FE
    INF --> MLOAD
    MLOAD -.->|"joblib / pickle"| M_PKL & C_PKL
```

---

## 2. Backend Architecture (`backend/app/`)

| Layer / Module | File(s) | Responsibility |
| :--- | :--- | :--- |
| **Application Entrypoint** | `app/main.py` | Initializes FastAPI, configures CORS from `settings.CORS_ORIGINS`, triggers `model_loader.load_artifacts()` during startup lifespan, and registers sanitized HTTP 500 exception handling. |
| **Configuration & Logging** | `app/core/config.py`, `app/core/logging.py` | Loads typed configuration from environment variables / `.env` via `pydantic-settings`; configures stdout structured logging. |
| **API Routers** | `app/api/v1/router.py`, `endpoints/health.py`, `endpoints/predict.py`, `endpoints/telemetry.py` | Exposes versioned REST endpoints under `/api/v1`, maps `RuntimeError` (missing model) to `HTTP 503`, and maps invalid payloads to `HTTP 422`. |
| **Pydantic Schemas** | `app/models/common.py`, `sensor.py`, `prediction.py` | Defines generic `APIResponse[T]`, `SensorReading`, `SensorBatchRequest`, `CandidateChokePrediction`, `ChokeOptimizationResult`, and `BatchPredictionResponse`. |
| **Service Layer** | `app/services/choke_controller.py`, `telemetry_service.py` | Separates HTTP transport concerns from inference orchestration and descriptive telemetry statistics. |
| **ML Pipeline** | `app/ml/feature_engineering.py`, `model_loader.py`, `predictor.py`, `inference.py` | Loads `.pkl` model/column artifacts once in memory, builds the `(8, 13)` candidate feature DataFrame across chokes `30%–65%`, runs `XGBRegressor.predict()`, and selects the optimal choke. |
| **Domain Helpers** | `app/utils/physics.py`, `validators.py` | Standalone helper functions for sonic/sub-critical choke flow regime classification and physical pressure hierarchy checks (`BHP > WHP > FLP`). |

---

## 3. Request & Inference Sequence

```mermaid
sequenceDiagram
    autonumber
    actor User as Engineer / User
    participant UI as React Page (LivePrediction / WhatIf)
    participant API as Axios Client (api.ts)
    participant FastAPI as POST /api/v1/predict
    participant Pred as ChokeOptimizerPredictor
    participant FE as FeatureEngineer
    participant Loader as ModelLoader

    User->>UI: Submits SensorReading (Time, Choke, OilRate, WHP, FLP, BHP)
    UI->>API: apiService.predictChoke(reading)
    API->>FastAPI: POST /api/v1/predict (JSON)
    FastAPI->>FastAPI: Validate SensorReading bounds (Pydantic v2)
    FastAPI->>Pred: optimize_choke(reading)
    Pred->>Loader: Check is_loaded / load_artifacts()
    alt Model artifacts missing or incompatible
        Loader-->>Pred: False (load_error)
        Pred-->>FastAPI: Raise RuntimeError
        FastAPI-->>API: HTTP 503 Service Unavailable
        API-->>UI: Display explicit Model Unavailable banner
    else Authorized model loaded
        Pred->>FE: create_feature_dataframe(reading, [30..65], feature_columns)
        FE-->>Pred: DataFrame shape (8, 13) aligned to feature_columns.pkl
        Pred->>Loader: model.predict(df_candidates)
        Loader-->>Pred: 8 predicted oil rates
        Pred-->>FastAPI: ChokeOptimizationResult (best choke, rate, gain, action, candidate_predictions)
        FastAPI-->>API: HTTP 200 APIResponse[ChokeOptimizationResult]
        API-->>UI: Render candidate curve & recommendation card
    end
```

---

## 4. Frontend Architecture (`frontend/src/`)

- **Navigation & Modes (`App.tsx`, `Navbar.tsx`, `Sidebar.tsx`):**
  - Tab-based single-page navigation across 7 views (`dashboard`, `predict`, `whatif`, `pipeline`, `insights`, `history`, `health`), with secondary views lazy-loaded via `React.lazy` and `Suspense`.
  - Supports `LIVE` vs. `SIMULATION` mode state isolation (Simulation mode prevents What-If or Simulator runs from overwriting active dashboard telemetry), fullscreen 8-second `Presentation Mode`, and `Demo Mode` (`D` key).
- **API Integration & Resilience (`services/api.ts`):**
  - Uses `VITE_API_BASE_URL` (default `http://localhost:8000/api/v1`) with a `10,000 ms` timeout and a 1-time automatic retry interceptor for transient network/timeout failures.
- **Explicit Degraded/Demo State Handling:**
  - `SystemHealthPage.tsx` polls `GET /api/v1/health` every 10 seconds and distinguishes `healthy` (model loaded), `degraded` (backend online, model artifacts absent), and `offline` (backend unreachable).
  - `DashboardPage.tsx` and `WhatIfAnalysisPage.tsx` display explicit amber banners whenever live ML inference is unavailable so cached synthetic demonstration values are never mistaken for live model outputs.
  - `LivePredictionPage.tsx` surfaces distinct error states for `HTTP 503` (missing model artifacts), `HTTP 422` (input validation errors), and network connection failures.
- **Client-Side Analytical Helpers:**
  - `utils/alerts.ts` + `utils/audio.ts`: Evaluates choke differential pressure, pressure ratio, and flow efficiency thresholds and synthesizes warning/critical tones via the browser Web Audio API.
  - `utils/confidence.ts`: Computes heuristic operational confidence (`48–99%`) and risk bands (`LOW`, `MEDIUM`, `HIGH`) from pressure differentials and expansion ratios.
  - `services/ragEngine.ts`: Deterministic keyword-indexed documentation lookup interpolated with current telemetry values for the `CopilotDrawer`.
