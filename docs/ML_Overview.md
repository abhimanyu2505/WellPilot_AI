# Machine Learning Overview — WellPilot AI

This document describes the machine learning inference pipeline, feature engineering logic, candidate choke evaluation procedure, assumptions, and limitations implemented in `backend/app/ml/`.

---

## 1. Data Privacy & Model Artifact Policy

- **Private Training Dataset Excluded:** The original time-series oil well dataset used during model development is private and is **not included** in this repository.
- **Model Artifacts Excluded from Initial Release:** `models/xgboost_oilwell_model.pkl` and `models/feature_columns.pkl` are excluded from version control until model redistribution permissions are separately verified.
- **Previously Reported Metrics:** Benchmark metrics displayed in the frontend educational views (such as `R² = 0.984` and `MAE = 1.42 bbl/hr`) represent **previously reported training-phase results** from historical development runs. They are not independently verified or reproduced within this public repository without an authorized dataset.

---

## 2. Inference Pipeline Architecture

The inference workflow in `backend/app/ml/` consists of four focused modules:

1. **`model_loader.py` (`ModelLoader`):**
   - Singleton loader that checks `settings.model_path` (`models/xgboost_oilwell_model.pkl`) and `settings.feature_columns_path` (`models/feature_columns.pkl`).
   - Attempts deserialization via `joblib.load()` with fallback to `pickle.load()`.
   - Never substitutes a mock or dummy estimator: if either file is missing or incompatible with the runtime Python/`xgboost` build, `is_loaded` remains `False` and `load_error` records a sanitized diagnostic message.
2. **`feature_engineering.py` (`FeatureEngineer`):**
   - Transforms a validated `SensorReading` and a candidate choke value `c` into a 13-feature dictionary and aligns the resulting `pandas.DataFrame` column order strictly to `feature_columns.pkl`.
3. **`predictor.py` (`ChokeOptimizerPredictor`):**
   - Evaluates the 8 discrete candidate choke settings, calls `model.predict(df_candidates)`, clamps negative outputs to `0.0`, selects the peak-rate choke setting, and constructs `ChokeOptimizationResult`.
4. **`inference.py` (`InferenceEngine`):**
   - Orchestrates single-reading and sequential batch inference calls from `ChokeControlService`.

---

## 3. Feature Engineering Specification (13 Features)

Given an input `SensorReading` (`Time_hr`, `Choke_pct`, `OilRate_bbl_hr`, `WHP_psi`, `FLP_psi`, `BHP_psi`) and a candidate choke percentage $c \in \{30, 35, 40, 45, 50, 55, 60, 65\}$:

### 3.1 Base Operating Parameters
- `Time_hr`: Operating timestamp in hours.
- `Choke_pct`: Candidate choke opening $c$ (%).
- `WHP_psi`: Surface Wellhead Pressure upstream of the choke (psi).
- `FLP_psi`: Surface Flowline Pressure downstream of the choke (psi).
- `BHP_psi`: Subsurface Bottomhole Pressure (psi).

### 3.2 Differential Pressure Features
$$\text{PressureDrop\_BHP\_WHP} = \text{BHP\_psi} - \text{WHP\_psi}$$

$$\text{PressureDrop\_WHP\_FLP} = \text{WHP\_psi} - \text{FLP\_psi}$$

- `PressureDrop_BHP_WHP` captures combined hydrostatic head and friction loss along the production tubing column.
- `PressureDrop_WHP_FLP` captures pressure drop across the surface choke orifice.

### 3.3 Pressure Ratio Features
$$\text{PressureRatio\_BHP\_WHP} = \frac{\text{BHP\_psi}}{\max(\text{WHP\_psi}, 1.0)}$$

$$\text{PressureRatio\_WHP\_FLP} = \frac{\text{WHP\_psi}}{\max(\text{FLP\_psi}, 1.0)}$$

*(Note: Denominators `<= 1e-5` fall back to `1.0` to guard against division by zero.)*

### 3.4 Candidate Flow Efficiency
$$\text{FlowEfficiency}(c) = \frac{\text{OilRate\_bbl\_hr}}{\max(c, 1.0)}$$

- Normalizes the current measured oil flow rate by the candidate choke aperture $c$. Note that during candidate evaluation, `OilRate_bbl_hr` in the numerator is the current measured rate from the input telemetry reading while $c$ varies across `[30..65]`.

### 3.5 Temporal Pressure Derivatives
- `WHP_Change`, `FLP_Change`, `BHP_Change`: Computed as $\Delta P / \Delta t$ when `prev_reading` with $\Delta t > 10^{-6}$ is provided to `FeatureEngineer.create_feature_dict()`; otherwise `0.0` (all current REST API calls evaluate readings without `prev_reading`, so these three columns are `0.0` at inference time).

### 3.6 Leakage Prevention Note
Lag/rolling target columns (such as moving-average oil rate or previous-hour oil rate changes) are intentionally excluded from the 13-feature inference schema so the model predicts oil rate strictly from pressure, time, choke, and normalized flow features.

---

## 4. Candidate Choke Evaluation & Decision Rule

1. Build `df_candidates` of shape `(8, 13)` for `CANDIDATE_CHOKES = [30.0, 35.0, 40.0, 45.0, 50.0, 55.0, 60.0, 65.0]`.
2. Predict oil production rate $\hat{q}(c)$ for each candidate $c$ via `XGBRegressor.predict(df_candidates)`.
   - If an optional `TARGET_BASE_RATE != 0.0` is configured for a target-demeaned model and $|\hat{y}| < 100$, the offset is added; by default `TARGET_BASE_RATE = 0.0` and the model's direct output is used.
3. Select optimal choke:
   $$c^* = \arg\max_{c \in \{30, 35, \dots, 65\}} \hat{q}(c)$$
4. Compute expected gain against measured baseline oil rate $q_{\text{measured}}$:
   $$\text{expected\_gain} = \max\left(0.0,\; \hat{q}(c^*) - q_{\text{measured}}\right)$$
5. Determine advisory control action by comparing $c^*$ against `reading.Choke_pct` ($c_{\text{current}}$):
   - $c^* > c_{\text{current}} \implies$ `OPEN_CHOKE`
   - $c^* < c_{\text{current}} \implies$ `CLOSE_CHOKE`
   - $c^* == c_{\text{current}} \implies$ `MAINTAIN`

---

## 5. Assumptions & Technical Limitations

1. **Quasi-Steady Pressure Assumption Across Candidates:** During a single prediction call, `WHP_psi`, `FLP_psi`, and `BHP_psi` are held at their current measured values while `Choke_pct` (and consequently `FlowEfficiency`) varies across `[30..65]`. In physical wells, changing choke aperture also perturbs `WHP` and `BHP` over time; the What-If Digital Twin sandbox allows engineers to co-vary pressures manually to explore coupled responses.
2. **Training Domain Extrapolation:** Tree-based ensembles (`XGBRegressor`) do not extrapolate linearly outside the pressure and choke ranges seen during training. Inputs far outside typical operating ranges should be treated with caution.
3. **Pickle Binary Compatibility:** `joblib`/`pickle` artifacts of `XGBRegressor` depend on compatible Python and `xgboost` versions between training and serving environments. Re-exporting models in the target deployment environment (or training a synthetic demonstration model locally as shown in [Setup_Guide.md](Setup_Guide.md)) avoids binary deserialization mismatches.
4. **Advisory Scope Only:** Recommendations are intended for engineering review and simulation, not automated physical valve control.

