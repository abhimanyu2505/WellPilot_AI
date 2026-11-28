# Setup & Development Guide — WellPilot AI

Step-by-step instructions for running, testing, and building WellPilot AI on **Windows (PowerShell)** and **Linux / macOS (Bash)**.

---

## 1. Prerequisites

| Tool | Recommended Version | Check Command |
| :--- | :--- | :--- |
| **Python** | `3.10` – `3.13` (or `3.14` with compatible wheels) | `python --version` |
| **Node.js** | `18.x` or `20.x+` LTS | `node --version` |
| **npm** | `9.x+` | `npm --version` |
| **Git** | `2.30+` | `git --version` |
| **Docker** *(optional)* | `24.x+` | `docker --version` |

---

## 2. Backend Setup

### Windows (PowerShell)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

Start the FastAPI server:
```powershell
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### Linux / macOS (Bash)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Verify backend startup:
- Root status: `http://localhost:8000/`
- Health endpoint: `http://localhost:8000/api/v1/health`
- Interactive OpenAPI docs: `http://localhost:8000/docs`

---

## 3. Model Artifact Setup (`models/`)

Trained model artifacts (`models/xgboost_oilwell_model.pkl` and `models/feature_columns.pkl`) are **not included** in the public repository.

### Option A — Use Authorized Compatible Model Artifacts
If you have permission to use an authorized model trained for the 13-feature WellPilot AI schema:
1. Copy `xgboost_oilwell_model.pkl` and `feature_columns.pkl` into the top-level `models/` directory.
2. Restart the backend (or let `--reload` pick up startup) and check `GET http://localhost:8000/api/v1/health` — `"model_loaded"` should be `true`.
3. **Compatibility Note:** Ensure the `.pkl` files were serialized with a compatible `xgboost` and Python version. If `GET /api/v1/health` reports `"model_loaded": false` with a deserialization warning, re-export the artifacts in your active Python virtual environment.

### Option B — Run Without Model Artifacts (UI & Telemetry Inspection)
You can run both backend and frontend without placing any `.pkl` files in `models/`:
- `GET /api/v1/health` returns `200 OK` with `"status": "degraded"` and `"model_loaded": false`.
- `POST /api/v1/telemetry/summary` works normally.
- `POST /api/v1/predict` returns `503 Service Unavailable` with an explicit diagnostic message, and the frontend clearly flags that synthetic demonstration defaults are displayed.

### Option C — Train a Local Synthetic Demo Model (For End-to-End Software Testing)
To test full end-to-end XGBoost inference locally using **only** the public synthetic sample (`examples/synthetic_sample.csv`), run from the `backend/` directory with your virtual environment activated:

```powershell
python -c "import joblib, pandas as pd; from pathlib import Path; from xgboost import XGBRegressor; from app.ml.feature_engineering import FeatureEngineer; from app.models.sensor import SensorReading; cols=['Time_hr','Choke_pct','WHP_psi','FLP_psi','BHP_psi','PressureDrop_BHP_WHP','PressureDrop_WHP_FLP','PressureRatio_BHP_WHP','PressureRatio_WHP_FLP','FlowEfficiency','WHP_Change','FLP_Change','BHP_Change']; df=pd.read_csv('../examples/synthetic_sample.csv', comment='#'); rows=[FeatureEngineer.create_feature_dict(SensorReading(**r[['Time_hr','Choke_pct','OilRate_bbl_hr','WHP_psi','FLP_psi','BHP_psi']].to_dict())) for _,r in df.iterrows()]; X=pd.DataFrame(rows)[cols]; y=df['OilRate_bbl_hr']; m=XGBRegressor(n_estimators=40, max_depth=3, learning_rate=0.1, random_state=42).fit(X,y); out=Path('../models'); out.mkdir(exist_ok=True); joblib.dump(m, out/'xgboost_oilwell_model.pkl'); joblib.dump(cols, out/'feature_columns.pkl'); print('Saved synthetic demo model to ../models/')"
```

*(Note: Any `.pkl` files written to `models/` remain ignored by `.gitignore` so they will not be accidentally committed. Remember that models trained on `examples/synthetic_sample.csv` are strictly for software testing, not real oilfield engineering.)*

---

## 4. Frontend Setup

### Windows (PowerShell)

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

### Linux / macOS (Bash)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Frontend Type Check & Production Build

```powershell
cd frontend
npx tsc --noEmit
npm run build
```

---

## 5. Running Automated Backend Tests

From the repository root:

```powershell
python -B -m unittest discover -s backend/tests -v
```

This test suite verifies:
- `GET /` root status.
- `GET /api/v1/health` and `POST /api/v1/predict` (`HTTP 503`) graceful handling when model artifacts are missing, plus path sanitization.
- `POST /api/v1/predict` (`HTTP 422`) Pydantic input range validation.
- `POST /api/v1/telemetry/summary` statistical aggregation.
- Full end-to-end 13-feature + 8-candidate-choke inference (`HTTP 200`) using an isolated temporary `XGBRegressor` trained on `examples/synthetic_sample.csv`.

---

## 6. Docker Backend Deployment

Build the backend image from `backend/`:

```bash
cd backend
docker build -t wellpilot-ai-backend .
```

Run without model artifacts:
```bash
docker run --rm -p 8000:8000 wellpilot-ai-backend
```

Run with an external `models/` directory mounted read-only:
```bash
# Linux / macOS
docker run --rm -p 8000:8000 -v "$(pwd)/../models:/app/models:ro" wellpilot-ai-backend

# Windows PowerShell
docker run --rm -p 8000:8000 -v "${PWD}/../models:/app/models:ro" wellpilot-ai-backend
```

