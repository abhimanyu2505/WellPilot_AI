# WellPilot AI — FastAPI Backend

REST API and machine learning inference service for **WellPilot AI (ML-Powered Predictive Choke Optimization for Naturally Flowing Oil Wells)**.

---

## Directory Structure

```text
backend/
├── app/
│   ├── api/
│   │   └── v1/
│   │       ├── endpoints/
│   │       │   ├── health.py            # GET /api/v1/health readiness & model probe
│   │       │   ├── predict.py           # POST /api/v1/predict & /predict/batch
│   │       │   └── telemetry.py         # POST /api/v1/telemetry/summary
│   │       └── router.py                # API v1 router registration
│   ├── core/
│   │   ├── config.py                    # Environment-driven Pydantic Settings
│   │   └── logging.py                   # Structured stdout logger
│   ├── ml/
│   │   ├── feature_engineering.py       # 13-feature hydraulic & pressure ratio pipeline
│   │   ├── model_loader.py              # Singleton artifact loader (joblib / pickle)
│   │   ├── predictor.py                 # Candidate choke (30%-65%) XGBoost optimizer
│   │   └── inference.py                 # Single & batch inference orchestration
│   ├── models/
│   │   ├── common.py                    # APIResponse[T] & SystemHealthResponse schemas
│   │   ├── sensor.py                    # SensorReading & SensorBatchRequest schemas
│   │   └── prediction.py               # ChokeOptimizationResult & CandidateChokePrediction
│   ├── services/
│   │   ├── choke_controller.py          # Choke optimization service layer
│   │   └── telemetry_service.py         # Telemetry summary statistics service
│   ├── utils/
│   │   ├── physics.py                   # Critical choke flow regime helper functions
│   │   └── validators.py                # Physical pressure hierarchy validators
│   └── main.py                          # FastAPI application entrypoint & lifespan hook
├── .dockerignore
├── .env.example
├── .gitignore
├── Dockerfile
├── README.md
└── requirements.txt
```

---

## Telemetry Inputs & Engineered Features

Each prediction request (`SensorReading`) accepts six telemetry inputs:
- `Time_hr` (`>= 0`)
- `Choke_pct` (`0` to `100`)
- `OilRate_bbl_hr` (`>= 0`)
- `WHP_psi` (`>= 0`)
- `FLP_psi` (`>= 0`)
- `BHP_psi` (`>= 0`)

For each candidate choke setting in `[30, 35, 40, 45, 50, 55, 60, 65]`, `FeatureEngineer` computes 13 features and aligns their column order with `models/feature_columns.pkl`:
1. `Time_hr`
2. `Choke_pct` (candidate choke percentage)
3. `WHP_psi`
4. `FLP_psi`
5. `BHP_psi`
6. `PressureDrop_BHP_WHP` (`BHP_psi - WHP_psi`)
7. `PressureDrop_WHP_FLP` (`WHP_psi - FLP_psi`)
8. `PressureRatio_BHP_WHP` (`BHP_psi / WHP_psi`)
9. `PressureRatio_WHP_FLP` (`WHP_psi / FLP_psi`)
10. `FlowEfficiency` (`OilRate_bbl_hr / candidate_choke`)
11. `WHP_Change` (`0.0` for single-point requests)
12. `FLP_Change` (`0.0` for single-point requests)
13. `BHP_Change` (`0.0` for single-point requests)

---

## Model Artifact Requirements

Because the original oil well dataset is private, trained model files are **not included** in the public repository.

To enable genuine ML inference, place authorized compatible artifacts in the top-level `models/` directory:
- `models/xgboost_oilwell_model.pkl`
- `models/feature_columns.pkl`

When these files are absent or incompatible with the runtime Python/XGBoost environment:
- The backend still starts cleanly.
- `GET /api/v1/health` returns `200 OK` with `"status": "degraded"` and `"model_loaded": false`.
- `POST /api/v1/predict` and `POST /api/v1/predict/batch` return `503 Service Unavailable` with an explicit diagnostic message (no fake predictions are substituted).

---

## Local Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- OpenAPI Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

---

## Docker Usage

```bash
cd backend
docker build -t wellpilot-ai-backend .

# Run (mount local models/ directory if you have authorized artifacts)
docker run --rm -p 8000:8000 -v "$(pwd)/../models:/app/models:ro" wellpilot-ai-backend
```

---

## API Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Root service metadata check |
| `GET` | `/api/v1/health` | Service readiness and `model_loaded` probe |
| `POST` | `/api/v1/predict` | Single-reading candidate choke optimization (`30%–65%`) |
| `POST` | `/api/v1/predict/batch` | Sequential batch choke optimization |
| `POST` | `/api/v1/telemetry/summary` | Descriptive telemetry aggregation |
