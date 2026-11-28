# WellPilot AI — Public Release Audit Report

**Audit Scope:** Full pre-release technical, security, and data-privacy inspection of the WellPilot AI codebase prior to public GitHub publication.  
**Repository Target:** `WellPilot-AI`

---

## 1. Executive Summary

WellPilot AI is a full-stack machine learning decision-support web application for choke optimization on naturally flowing oil wells, consisting of a **FastAPI + XGBoost** backend (`backend/`) and a **React 18 + TypeScript + Vite + Tailwind CSS** dashboard frontend (`frontend/`).

Before this audit:
- **Git was not initialized** in the workspace root (`fatal: not a git repository`), and **no root `.gitignore` or `LICENSE` file existed**.
- **Private assets were stored directly inside the project tree** (`data/oil_well_feature_engineered.csv`, `models/xgboost_oilwell_model.pkl`, `models/feature_columns.pkl`, and `notebooks/Copy_of_WellPilot_AI_ML (1).ipynb`).
- **Private dataset summary statistics and local filesystem paths** had leaked into `backend/app/core/config.py` (`TARGET_BASE_RATE` set to the exact private dataset mean), `GET /api/v1/health` (`model_path` exposing absolute host paths), and multiple generated markdown files under `docs/`.
- **Frontend fallback behavior silently masked missing models/offline backends** on the Dashboard, System Health, and Digital Twin pages by displaying cached mock predictions (`158.28 bbl/hr`, `Artifact Verified`) without indicating that genuine ML inference was unavailable.

---

## 2. Functional & Technical Audit Findings

### 2.1 Implemented Features (Verified in Code)
1. **FastAPI REST Backend (`backend/app/`)**:
   - `GET /` — Root service metadata probe.
   - `GET /api/v1/health` — Backend health and ML artifact readiness status (`model_loaded`).
   - `POST /api/v1/predict` — Single-reading choke optimization across 8 candidate choke openings (`30%, 35%, 40%, 45%, 50%, 55%, 60%, 65%`), dynamic 13-feature engineering, column alignment against `feature_columns.pkl`, and action recommendation (`OPEN_CHOKE`, `CLOSE_CHOKE`, `MAINTAIN`).
   - `POST /api/v1/predict/batch` — Sequential batch evaluation over an array of `SensorReading` records.
   - `POST /api/v1/telemetry/summary` — Descriptive aggregation (time range, pressure averages, production mean/max, average choke) over submitted readings.
2. **React 18 + TypeScript Frontend (`frontend/src/`)**:
   - **Dashboard (`DashboardPage.tsx`)**: Hero chart with 3 view modes (`AI Optimization Curve`, `Production Trend`, `Pressure Dynamics`), recommendation summary card, 4 KPI cards with engineering tooltips, interactive 7-stage SVG/card well nodal schematic (`WellSchematic.tsx`), and expandable hydraulic summary.
   - **Live Prediction Simulator (`LivePredictionPage.tsx`)**: Telemetry input form with 3 operational presets (`Nominal 55%`, `High Pressure`, `Drawdown Risk`), animated reasoning stepper, candidate response bar chart (`ChokeCurveChart.tsx`), and recommendation result card.
   - **What-If Digital Twin Sandbox (`WhatIfAnalysisPage.tsx`)**: Debounced interactive sliders for `Choke_pct`, `WHP_psi`, `FLP_psi`, and `BHP_psi`, quick scenario presets, heuristic confidence/risk badges, and current-vs-simulated comparison panel.
   - **ML Pipeline & Model Insights (`MLPipelinePage.tsx`, `ModelInsightsPage.tsx`)**: Interactive 10-stage architecture walkthrough, algorithm comparison table, feature importance chart, and petroleum physics primer.
   - **Control Action History (`RecommendationHistoryPage.tsx`)**: Session recommendation log combined with demonstration records, expandable telemetry details, and CSV export (`HistoryTable.tsx`, `DecisionTimeline.tsx`).
   - **System Health (`SystemHealthPage.tsx`)**: Live `/api/v1/health` polling and latency measurement.
   - **Cross-Cutting UI Utilities**: Local keyword-based engineering knowledge assistant (`CopilotDrawer.tsx` + `ragEngine.ts`), rule-based safety alert drawer with Web Audio API chimes/buzzers (`NotificationPanel.tsx`, `alerts.ts`, `audio.ts`), printable/downloadable HTML executive summary modal (`ExecutiveSummaryModal.tsx`), presentation fullscreen tab auto-cycler, demo shortcut (`D`), audio test shortcut (`T`), and English/Hindi/Marathi translations (`i18n/index.ts`).

### 2.2 Partially Implemented Features
1. **Candidate Curve Visualization on Frontend (`LivePredictionPage.tsx`, `WhatIfAnalysisPage.tsx`)**:
   - The backend evaluates all 8 candidate chokes (`30%` to `65%`) in `ChokeOptimizerPredictor.optimize_choke()`, but `ChokeOptimizationResult` only returned the winning choke and peak rate (`recommended_choke`, `predicted_oil_rate`), causing the frontend to approximate non-optimal bars (`predicted_oil_rate - 2.48` / `- 2.5`) instead of rendering actual per-candidate model predictions.
2. **Time-Derivative Features During Single & Batch Inference (`feature_engineering.py`, `inference.py`)**:
   - `FeatureEngineer.create_feature_dict()` supports `prev_reading` to compute `WHP_Change`, `FLP_Change`, and `BHP_Change`, but `optimize_choke()` and `run_batch_inference()` invoke single-point inference without passing `prev_reading`, leaving those 3 derivative features at `0.0` during API calls.
3. **Multilingual Coverage (`frontend/src/i18n/index.ts`)**:
   - Translation dictionaries exist for `en`, `hi`, and `mr`, and `Navbar`, `Sidebar`, and `ActionBadge` consume `t(...)`, whereas body text inside several page components remains hardcoded in English.
4. **Docker Model Volume Configuration (`backend/Dockerfile`)**:
   - `Dockerfile` copies `app/` into `/app/app`, while `Settings.MODEL_DIR` defaulted to `BASE_DIR.parent / "models"` (`/models` inside container), which requires explicit `MODEL_DIR` environment configuration and volume mounting instructions.

### 2.3 Mock, Heuristic, or Simulated Functionality
1. **Default Telemetry & Offline Fallback (`frontend/src/mock/*`)**:
   - `mockTelemetry.ts` generates a 24-point synthetic time series via trigonometric functions; `mockPredictions.ts` and `mockModelInfo.ts` supply static demonstration curves, historical entries, and feature importances.
2. **AI Copilot (`CopilotDrawer.tsx`, `ragEngine.ts`)**:
   - Described in UI as "local project RAG"; implemented as deterministic client-side keyword matching over static documentation chunks interpolated with current telemetry state (no external LLM API calls or vector embeddings).
3. **AI Confidence Score & Risk Level (`frontend/src/utils/confidence.ts`)**:
   - Computed client-side via deterministic petroleum engineering heuristics (`WHP - FLP`, `BHP / WHP`, choke range, and gain margin), not predictive variance from XGBoost.
4. **AI Reasoning Stepper (`LivePredictionPage.tsx`)**:
   - Visual 8-step UI progress animation (`2.4s` timer) paired with the real `POST /api/v1/predict` call.
5. **No Physical Valve Actuation**:
   - WellPilot AI is a **decision-support and predictive optimization web application**. No SCADA, OPC-UA, Modbus, PLC, or physical choke actuator control loop is implemented.

### 2.4 Unused, Legacy, or Duplicate Files
1. **Unused Backend Modules** (from an earlier 17-feature prototype iteration, never imported by active routers/services):
   - `backend/app/ml/preprocess.py`
   - `backend/app/models/feature.py`
   - `backend/app/utils/physics.py`
   - `backend/app/utils/validators.py`
2. **Unused Frontend Components** (superseded during UI iteration, not imported by active pages):
   - `frontend/src/components/common/SkeletonCard.tsx`
   - `frontend/src/components/dashboard/DecisionExplainer.tsx`
   - `frontend/src/components/dashboard/DecisionTimeline.tsx`
   - `frontend/src/components/dashboard/LiveStatusPanel.tsx`
   - `frontend/src/components/dashboard/TelemetryOverview.tsx`
   - `frontend/src/components/health/SystemMetrics.tsx`
   - `frontend/src/components/history/HistoryTable.tsx`
3. **Generated Build/Cache Artifacts & Temporary Files**:
   - `frontend/node_modules/`
   - `frontend/dist/`
   - `backend/app/**/__pycache__/` and `*.pyc`
   - `docs/test.txt` (`WellPilot AI Documentation Test`)
4. **Duplicate & Overlapping Documentation (`docs/`)**:
   - `docs/Volume_1_SRS.md` through `docs/Volume_6_Presentation_Guide.md`, `docs/Documentation_Index.md`, `docs/Deployment_Guide.md`, and `docs/ML_Report.md` duplicate and contradict `README.md`, `docs/Architecture.md`, and `docs/API_Documentation.md`.

### 2.5 Broken Links, Artifact Issues, & Dependency Findings
1. **Corrupted/Incompatible Local Model Binary (`models/xgboost_oilwell_model.pkl`)**:
   - Attempting to load `models/xgboost_oilwell_model.pkl` under the local Windows Python 3.14 / XGBoost 3.3.0 environment raises `xgboost._c_api.XGBoostError: input stream corrupted`. `ModelLoader.load_artifacts()` catches this exception cleanly and sets `is_loaded = False`, causing `POST /api/v1/predict` to return `HTTP 503 Service Unavailable`.
2. **Broken Root README License Link & Missing Favicon**:
   - `README.md` linked to `[LICENSE](LICENSE)` despite no `LICENSE` file existing in the repository.
   - `frontend/index.html` references `/favicon.svg`, while `frontend/public/` did not exist.
3. **Outdated `backend/.env.example`**:
   - Referenced non-existent `MODEL_FILENAME="choke_controller_model.joblib"` and `SCALER_FILENAME="feature_scaler.joblib"` instead of `xgboost_oilwell_model.pkl` and `feature_columns.pkl`.

### 2.6 Security & Data Privacy Risks Identified
1. **Private Dataset on Disk (`data/oil_well_feature_engineered.csv`)**:
   - Contains private time-series well operating records and engineered features. Must be excluded from Git.
2. **Private Training Notebook (`notebooks/Copy_of_WellPilot_AI_ML (1).ipynb`)**:
   - Contains raw dataset rows (`df.head()`, `df.tail()`, `df.iloc[-1]`), embedded PNG plots of private data distributions, SHAP plots, and training outputs. Must remain outside the public repository untouched.
3. **Private-Data-Trained Model Artifacts (`models/xgboost_oilwell_model.pkl`, `models/feature_columns.pkl`)**:
   - Trained on private operational data without verified redistribution clearance. Must be excluded from Git for initial public release.
4. **Private Dataset Mean Hardcoded in Source & Docs**:
   - `backend/app/core/config.py` hardcoded `TARGET_BASE_RATE` to the exact arithmetic mean of `OilRate_bbl_hr` in the private CSV, and `docs/Volume_3_ML_Documentation.md` published exact `Min`, `Max`, `Mean`, and `Std Dev` values of the private dataset.
5. **Host Filesystem Path Disclosure (`GET /api/v1/health` & Docs)**:
   - `backend/app/api/v1/endpoints/health.py` returned `str(settings.model_path)` (full local drive/directory path), and `docs/API_Documentation.md`, `docs/Documentation_Index.md`, and `docs/Volume_4_Developer_Guide.md` contained local machine paths.
6. **Wildcard CORS with Credentials & Debug Mode Default (`backend/app/core/config.py`, `main.py`)**:
   - `CORS_ORIGINS` included `"*"` alongside `allow_credentials=True`, and `DEBUG` defaulted to `True`.
7. **Raw Internal Exception Details in HTTP 500 Responses (`main.py`, `predict.py`, `telemetry.py`)**:
   - Unhandled 500 responses echoed `str(exc)` directly to API callers.
8. **Tracked/Present `.env` File (`frontend/.env`)**:
   - Contains `VITE_API_BASE_URL=http://localhost:8000/api/v1` (no secret keys found), but `.env` files must be ignored by Git.

### 2.7 Missing Setup & Deployment Instructions
- No root `.env.example` or root `.gitignore` existed.
- No documentation explained **how the application behaves when `models/` artifacts are absent**, how to supply an authorized compatible `XGBRegressor` + `feature_columns.pkl`, or how to mount `models/` into the Docker container.

### 2.8 Documentation vs. Implementation Inconsistencies
1. **`backend/README.md` vs. `backend/app/`**: `backend/README.md` claimed a 17-feature pipeline using `choke_controller_model.joblib` with automatic "physics-based simulation mode" fallback when no model is present. In reality, `backend/app/` uses 13 features (`feature_columns.pkl`) with `xgboost_oilwell_model.pkl` and returns `HTTP 503` (no fake fallback) when artifacts are missing.
2. **Action Threshold Logic (`Volume_2_SDD.md` vs. `predictor.py`)**: `Volume_2_SDD.md` claimed a `±2.5%` deadband for `MAINTAIN`, whereas `predictor.py` compares `best_choke > current_choke`, `best_choke < current_choke`, and `==`.
3. **Contradictory Benchmark Metrics**: `Volume_3_ML_Documentation.md`, `ModelComparison.tsx`, and the Colab notebook each listed different `R²` and `MAE` numbers (`0.984` vs `0.9976` for XGBoost; `0.812` vs `0.782` vs `0.9930` for Linear Regression), and `DataJourneyPipeline.tsx` claimed `10,000+ hourly telemetry records`.
4. **Misleading UI Status When Model Is Missing**: `SystemHealthPage.tsx` hardcoded `"Artifact Verified"` and `"13 Loaded"`, while `DashboardPage.tsx` and `WhatIfAnalysisPage.tsx` silently displayed cached mock predictions (`158.28 bbl/hr`) without warning the user when `POST /api/v1/predict` returned `503` or failed to connect.

---

## 3. Asset-by-Asset Public Release Classification

| Path | Classification | Rationale & Action |
| :--- | :--- | :--- |
| `data/oil_well_feature_engineered.csv` | **PRIVATE** | Original private feature-engineered oil well dataset. Keep on disk; exclude via `.gitignore`. |
| `notebooks/Copy_of_WellPilot_AI_ML (1).ipynb` | **PRIVATE** | Contains embedded private dataset slices, plots, and training outputs. Keep untouched on disk; exclude via `.gitignore`. |
| `models/xgboost_oilwell_model.pkl` | **REVIEW REQUIRED** (Treat as **PRIVATE** for initial release) | Trained on private data; redistribution permission unverified; binary stream also fails local unpickling. Exclude via `.gitignore`. |
| `models/feature_columns.pkl` | **REVIEW REQUIRED** (Treat as **PRIVATE** for initial release) | Companion artifact generated from private training pipeline. Exclude via `.gitignore`; document expected 13-column schema in docs. |
| `frontend/.env` | **PRIVATE** (Environment-local) | Contains local endpoint URL (`http://localhost:8000/api/v1`). Do not track in Git; provide `.env.example`. |
| `docs/Volume_1_SRS.md` .. `Volume_6_Presentation_Guide.md` | **PRIVATE / REMOVE FROM PUBLIC DOCS** | Marked confidential, contained private dataset summary statistics (`Min`/`Max`/`Mean`/`Std`), local host paths, and contradictory claims. Consolidated verified technical content into clean public docs and removed duplicates. |
| `docs/Documentation_Index.md`, `docs/ML_Report.md`, `docs/Deployment_Guide.md`, `docs/test.txt` | **PRIVATE / REMOVE FROM PUBLIC DOCS** | Duplicate/temporary files containing local host paths and private dataset target statistics. Replaced with sanitized public documentation suite. |
| `frontend/node_modules/`, `frontend/dist/`, `backend/**/__pycache__/` | **EXCLUDE / REMOVE** | Generated dependencies, build bundles, and Python bytecode caches. Clean and exclude via `.gitignore`. |
| `backend/app/**` | **PUBLIC** (after sanitization) | Original FastAPI backend & ML inference pipeline. Sanitize `config.py` (`TARGET_BASE_RATE`, `DEBUG`, `CORS_ORIGINS`), `health.py` (`model_path` sanitization), and 500 error messages. |
| `backend/Dockerfile`, `backend/.dockerignore`, `backend/requirements.txt`, `backend/.env.example`, `backend/README.md` | **PUBLIC** (after update) | Container & dependency manifests. Update `.env.example` and `backend/README.md` to match actual implementation. |
| `frontend/src/**`, `frontend/index.html`, `frontend/package.json`, `frontend/package-lock.json`, `frontend/vite.config.ts`, `frontend/tsconfig.json`, `frontend/tailwind.config.js`, `frontend/postcss.config.js`, `frontend/.env.example` | **PUBLIC** (after verification) | Original React + TypeScript dashboard UI and synthetic mock fallback modules. Update UI states to clearly surface missing-model/offline fallback status and label demo/reported metrics accurately. |
| `examples/synthetic_sample.csv` | **PUBLIC** (newly generated) | Independently synthesized demonstration telemetry generated from generic physics formulas with explicit synthetic labeling. |
| `README.md`, `docs/Architecture.md`, `docs/API_Documentation.md`, `docs/ML_Overview.md`, `docs/Setup_Guide.md`, `docs/PUBLIC_RELEASE_AUDIT.md`, `docs/GITHUB_RELEASE_CHECKLIST.md`, `.gitignore`, `.env.example` | **PUBLIC** | Clean, verified public documentation and repository configuration. |
| `LICENSE` | **PUBLIC** | Owner selected and approved **Apache License 2.0**; standard `LICENSE` file added at repository root. |

