# API Documentation — WellPilot AI

Complete reference for the FastAPI REST endpoints implemented in `backend/app/`.

- **Default Base URL:** `http://localhost:8000`
- **Versioned API Prefix:** `/api/v1`
- **Interactive OpenAPI Docs:** `http://localhost:8000/docs` (Swagger UI) and `http://localhost:8000/redoc` (ReDoc)

---

## Standard Response Envelope (`APIResponse[T]`)

All `200 OK` endpoints under `/api/v1` return the generic `APIResponse` wrapper defined in `backend/app/models/common.py`:

```json
{
  "success": true,
  "message": "Human-readable status summary",
  "data": {},
  "error": null
}
```

---

## 1. Root Service Check

### `GET /`

Verifies that the FastAPI ASGI process is running.

- **Success Response (`200 OK`):**
```json
{
  "service": "WellPilot AI — Predictive Choke Optimization API",
  "version": "1.0.0",
  "status": "online",
  "docs_url": "/docs",
  "api_v1": "/api/v1"
}
```

---

## 2. System Health & Model Readiness Probe

### `GET /api/v1/health`

Reports backend availability and whether compatible ML model artifacts (`models/xgboost_oilwell_model.pkl` and `models/feature_columns.pkl`) are currently loaded in memory. Does **not** expose host filesystem paths.

- **Response When Model Is Loaded (`200 OK`):**
```json
{
  "success": true,
  "message": "Backend service operational and ML model loaded",
  "data": {
    "status": "healthy",
    "version": "1.0.0",
    "model_loaded": true,
    "model_path": "models/xgboost_oilwell_model.pkl"
  },
  "error": null
}
```

- **Response When Model Artifacts Are Missing (`200 OK`):**
```json
{
  "success": true,
  "message": "Backend service operational, but ML model artifacts are unavailable (Required model artifact 'models/xgboost_oilwell_model.pkl' was not found. Place an authorized compatible XGBoost model in the models/ directory.)",
  "data": {
    "status": "degraded",
    "version": "1.0.0",
    "model_loaded": false,
    "model_path": "models/xgboost_oilwell_model.pkl"
  },
  "error": null
}
```

---

## 3. Single-Reading Choke Optimization

### `POST /api/v1/predict`

Validates a single well telemetry reading, computes 13 engineered features across all 8 candidate choke settings (`30%`, `35%`, `40%`, `45%`, `50%`, `55%`, `60%`, `65%`), runs XGBoost inference, and returns the recommended choke setting.

#### Request Body (`SensorReading`)

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `Time_hr` | `number` (`float`) | Required, `>= 0.0` | Elapsed timestamp of reading in hours |
| `Choke_pct` | `number` (`float`) | Required, `>= 0.0`, `<= 100.0` | Current choke valve opening percentage |
| `OilRate_bbl_hr` | `number` (`float`) | Required, `>= 0.0` | Measured baseline oil production rate (bbl/hr) |
| `WHP_psi` | `number` (`float`) | Required, `>= 0.0` | Surface Wellhead Pressure (psi) |
| `FLP_psi` | `number` (`float`) | Required, `>= 0.0` | Downstream Flowline Pressure (psi) |
| `BHP_psi` | `number` (`float`) | Required, `>= 0.0` | Subsurface Bottomhole Pressure (psi) |

Example request:
```json
{
  "Time_hr": 40.0,
  "Choke_pct": 50.0,
  "OilRate_bbl_hr": 144.0,
  "WHP_psi": 230.0,
  "FLP_psi": 161.0,
  "BHP_psi": 2954.0
}
```

#### Success Response (`200 OK` — `APIResponse[ChokeOptimizationResult]`)

| Field | Type | Description |
| :--- | :--- | :--- |
| `recommended_choke` | `float` | Candidate choke (`30.0`–`65.0`) producing highest predicted oil rate |
| `predicted_oil_rate` | `float` | Predicted oil rate (bbl/hr) at `recommended_choke`, rounded to 2 decimals |
| `expected_gain` | `float` | `max(0.0, predicted_oil_rate - OilRate_bbl_hr)`, rounded to 2 decimals |
| `action` | `string` | `"OPEN_CHOKE"`, `"CLOSE_CHOKE"`, or `"MAINTAIN"` |
| `recommendation_reason` | `string` | Human-readable explanation of the selected candidate setting |
| `candidate_predictions` | `array` | List of 8 `{ "choke": float, "predicted_oil_rate": float }` entries |

Example response (illustrative synthetic model output):
```json
{
  "success": true,
  "message": "Choke optimization completed successfully",
  "data": {
    "recommended_choke": 55.0,
    "predicted_oil_rate": 152.95,
    "expected_gain": 8.95,
    "action": "OPEN_CHOKE",
    "recommendation_reason": "55% choke provides highest predicted production of 152.95 bbl/hr while maintaining acceptable pressure conditions.",
    "candidate_predictions": [
      { "choke": 30.0, "predicted_oil_rate": 91.20 },
      { "choke": 35.0, "predicted_oil_rate": 104.50 },
      { "choke": 40.0, "predicted_oil_rate": 118.90 },
      { "choke": 45.0, "predicted_oil_rate": 132.40 },
      { "choke": 50.0, "predicted_oil_rate": 144.60 },
      { "choke": 55.0, "predicted_oil_rate": 152.95 },
      { "choke": 60.0, "predicted_oil_rate": 151.10 },
      { "choke": 65.0, "predicted_oil_rate": 145.80 }
    ]
  },
  "error": null
}
```

#### Error Responses

- **`422 Unprocessable Entity` (Validation Error):** Returned automatically by FastAPI/Pydantic when required fields are missing, non-numeric, negative, or `Choke_pct > 100`.
```json
{
  "detail": [
    {
      "type": "less_than_equal",
      "loc": ["body", "Choke_pct"],
      "msg": "Input should be less than or equal to 100",
      "input": 120.0
    }
  ]
}
```

- **`503 Service Unavailable` (Missing or Incompatible Model Artifacts):** Returned when `models/xgboost_oilwell_model.pkl` or `models/feature_columns.pkl` is absent or cannot be deserialized.
```json
{
  "detail": "Required model artifact 'models/xgboost_oilwell_model.pkl' was not found. Place an authorized compatible XGBoost model in the models/ directory."
}
```

- **`500 Internal Server Error`:** Logs full diagnostic details on the server while returning a sanitized error string when `DEBUG=False`.

---

## 4. Batch Choke Optimization

### `POST /api/v1/predict/batch`

Evaluates a list of telemetry readings sequentially using the same candidate choke optimizer.

#### Request Body (`SensorBatchRequest`)
```json
{
  "readings": [
    {
      "Time_hr": 16.0,
      "Choke_pct": 40.0,
      "OilRate_bbl_hr": 117.8,
      "WHP_psi": 250.1,
      "FLP_psi": 172.6,
      "BHP_psi": 3042.0
    },
    {
      "Time_hr": 40.0,
      "Choke_pct": 55.0,
      "OilRate_bbl_hr": 152.8,
      "WHP_psi": 222.0,
      "FLP_psi": 156.8,
      "BHP_psi": 2915.0
    }
  ]
}
```

#### Success Response (`200 OK` — `APIResponse[BatchPredictionResponse]`)
```json
{
  "success": true,
  "message": "Successfully processed 2 batch readings",
  "data": {
    "total_samples": 2,
    "predictions": [
      {
        "recommended_choke": 55.0,
        "predicted_oil_rate": 152.40,
        "expected_gain": 34.60,
        "action": "OPEN_CHOKE",
        "recommendation_reason": "55% choke provides highest predicted production of 152.40 bbl/hr while maintaining acceptable pressure conditions.",
        "candidate_predictions": [...]
      },
      {
        "recommended_choke": 55.0,
        "predicted_oil_rate": 152.95,
        "expected_gain": 0.15,
        "action": "MAINTAIN",
        "recommendation_reason": "Current choke setting of 55% is already optimal for current pressure conditions (152.95 bbl/hr).",
        "candidate_predictions": [...]
      }
    ]
  },
  "error": null
}
```
*(Returns `422` on invalid readings and `503` when ML model artifacts are unavailable.)*

---

## 5. Telemetry Operational Summary

### `POST /api/v1/telemetry/summary`

Computes descriptive operational statistics across a batch of telemetry readings. Does **not** require ML model artifacts to be loaded.

#### Request Body (`SensorBatchRequest`)
Same `{ "readings": [ ... ] }` schema as `/api/v1/predict/batch`. If `readings` is empty (`[]`), returns `{"count": 0, "message": "No telemetry readings provided"}` inside `data`.

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "message": "Telemetry summary calculated successfully",
  "data": {
    "total_readings": 2,
    "time_range_hr": {
      "start": 16.0,
      "end": 40.0
    },
    "pressure_averages_psi": {
      "avg_WHP": 236.05,
      "avg_FLP": 164.7,
      "avg_BHP": 2978.5
    },
    "production_stats": {
      "avg_oil_rate_bbl_hr": 135.3,
      "max_oil_rate_bbl_hr": 152.8,
      "avg_choke_pct": 47.5
    }
  },
  "error": null
}
```
