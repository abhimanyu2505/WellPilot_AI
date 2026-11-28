from typing import List, Dict, Any
import numpy as np
import pandas as pd
from app.ml.model_loader import model_loader
from app.ml.feature_engineering import FeatureEngineer
from app.models.sensor import SensorReading
from app.models.prediction import ChokeOptimizationResult, CandidateChokePrediction
from app.core.config import settings
from app.core.logging import logger

CANDIDATE_CHOKES = [30.0, 35.0, 40.0, 45.0, 50.0, 55.0, 60.0, 65.0]


class ChokeOptimizerPredictor:
    """
    XGBoost Choke Optimizer:
    1. Evaluates candidate chokes [30, 35, 40, 45, 50, 55, 60, 65].
    2. Recalculates FlowEfficiency (OilRate / candidate_choke) and pressure features per candidate.
    3. Reorders feature columns matching feature_columns.pkl.
    4. Passes candidate matrix to the loaded XGBoost model.
    5. Selects the candidate choke setting yielding the highest predicted oil production rate.
    """

    def optimize_choke(self, reading: SensorReading) -> ChokeOptimizationResult:
        if not model_loader.is_loaded:
            if not model_loader.load_artifacts():
                raise RuntimeError(
                    model_loader.load_error
                    or (
                        "ML model artifacts 'models/xgboost_oilwell_model.pkl' or 'models/feature_columns.pkl' "
                        "are missing or incompatible. Place an authorized compatible model in models/."
                    )
                )

        model = model_loader.model
        feature_columns = model_loader.feature_columns

        if model is None or not feature_columns:
            raise RuntimeError("XGBoost model or feature_columns artifact is uninitialized.")

        # Step 1: Generate feature dataframe for candidate chokes
        df_candidates = FeatureEngineer.create_feature_dataframe(
            reading=reading,
            candidate_chokes=CANDIDATE_CHOKES,
            expected_columns=feature_columns
        )

        logger.debug(f"Candidate Feature Matrix Shape: {df_candidates.shape}, Columns: {list(df_candidates.columns)}")

        # Step 2: Run XGBoost Model Inference
        try:
            raw_preds = model.predict(df_candidates)
            raw_preds = np.array(raw_preds).flatten()
        except Exception as e:
            logger.error(f"XGBoost model predict error: {e}", exc_info=True)
            raise RuntimeError("Error executing XGBoost model prediction.")

        # Step 3: Reconstruct oil rates (supports optional TARGET_BASE_RATE for target-demeaned models)
        predictions_map: Dict[float, float] = {}
        for choke_val, raw_pred in zip(CANDIDATE_CHOKES, raw_preds):
            if settings.TARGET_BASE_RATE != 0.0 and abs(raw_pred) < 100.0:
                abs_rate = float(raw_pred + settings.TARGET_BASE_RATE)
            else:
                abs_rate = float(raw_pred)

            predictions_map[choke_val] = float(max(0.0, abs_rate))

        candidate_curve = [
            CandidateChokePrediction(
                choke=float(choke_val),
                predicted_oil_rate=round(float(predictions_map[choke_val]), 2)
            )
            for choke_val in CANDIDATE_CHOKES
        ]

        # Measured baseline oil rate
        baseline_rate = reading.OilRate_bbl_hr

        # Step 4: Find optimal choke percentage producing maximum predicted oil rate
        best_choke = max(predictions_map, key=predictions_map.get)
        best_predicted_rate = predictions_map[best_choke]

        # Calculate expected gain
        expected_gain = max(0.0, best_predicted_rate - baseline_rate)

        # Step 5: Formulate recommendation action & reasoning
        current_choke = reading.Choke_pct
        if best_choke > current_choke:
            action = "OPEN_CHOKE"
            reason = f"{int(best_choke)}% choke provides highest predicted production of {best_predicted_rate:.2f} bbl/hr while maintaining acceptable pressure conditions."
        elif best_choke < current_choke:
            action = "CLOSE_CHOKE"
            reason = f"Reducing choke to {int(best_choke)}% optimizes pressure drawdown for max predicted production of {best_predicted_rate:.2f} bbl/hr."
        else:
            action = "MAINTAIN"
            reason = f"Current choke setting of {int(best_choke)}% is already optimal for current pressure conditions ({best_predicted_rate:.2f} bbl/hr)."

        return ChokeOptimizationResult(
            recommended_choke=float(best_choke),
            predicted_oil_rate=round(float(best_predicted_rate), 2),
            expected_gain=round(float(expected_gain), 2),
            action=action,
            recommendation_reason=reason,
            candidate_predictions=candidate_curve
        )


choke_optimizer_predictor = ChokeOptimizerPredictor()
