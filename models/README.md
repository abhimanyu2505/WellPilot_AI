# Model Artifacts Directory

Trained model artifacts are **not distributed** in the public repository because the original training dataset is private.

To run genuine XGBoost inference with the WellPilot AI backend, place an authorized, compatible model pair in this directory (`models/`):

1. `xgboost_oilwell_model.pkl` — Serialized `xgboost.XGBRegressor` trained in an environment compatible with your runtime Python / `xgboost` / `joblib` versions.
2. `feature_columns.pkl` — Serialized Python `list[str]` containing the exact 13 feature column names expected by the model:
   - `Time_hr`
   - `Choke_pct`
   - `WHP_psi`
   - `FLP_psi`
   - `BHP_psi`
   - `PressureDrop_BHP_WHP`
   - `PressureDrop_WHP_FLP`
   - `PressureRatio_BHP_WHP`
   - `PressureRatio_WHP_FLP`
   - `FlowEfficiency`
   - `WHP_Change`
   - `FLP_Change`
   - `BHP_Change`

## Behavior When Artifacts Are Absent

- `GET /api/v1/health` returns HTTP `200` with `"model_loaded": false` and `"status": "degraded"`.
- `POST /api/v1/predict` and `POST /api/v1/predict/batch` return HTTP `503 Service Unavailable` with a clear diagnostic message instead of substituting fabricated predictions.
- See [Setup_Guide.md](../docs/Setup_Guide.md) and [ML_Overview.md](../docs/ML_Overview.md) for instructions on training a compatible demonstration model from synthetic data (`examples/synthetic_sample.csv`).

