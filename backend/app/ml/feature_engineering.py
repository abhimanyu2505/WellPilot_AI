from typing import Dict, Any, List, Optional
import pandas as pd
import numpy as np
from app.models.sensor import SensorReading
from app.core.logging import logger


class FeatureEngineer:
    """
    Performs production feature engineering identically matching Colab notebook:
    - PressureDrop_BHP_WHP = BHP_psi - WHP_psi
    - PressureDrop_WHP_FLP = WHP_psi - FLP_psi
    - PressureRatio_BHP_WHP = BHP_psi / WHP_psi
    - PressureRatio_WHP_FLP = WHP_psi / FLP_psi
    - FlowEfficiency = OilRate_bbl_hr / Choke_pct
    - WHP_Change, FLP_Change, BHP_Change
    """

    @staticmethod
    def create_feature_dict(
        reading: SensorReading,
        candidate_choke_pct: Optional[float] = None,
        prev_reading: Optional[SensorReading] = None
    ) -> Dict[str, float]:
        choke = float(candidate_choke_pct) if candidate_choke_pct is not None else float(reading.Choke_pct)
        choke_denom = choke if choke > 1e-5 else 1.0

        dp_bhp_whp = reading.BHP_psi - reading.WHP_psi
        dp_whp_flp = reading.WHP_psi - reading.FLP_psi

        whp_denom = reading.WHP_psi if reading.WHP_psi > 1e-5 else 1.0
        flp_denom = reading.FLP_psi if reading.FLP_psi > 1e-5 else 1.0

        pr_bhp_whp = reading.BHP_psi / whp_denom
        pr_whp_flp = reading.WHP_psi / flp_denom

        # Flow efficiency matching Colab formula: OilRate_bbl_hr / Choke_pct
        flow_efficiency = reading.OilRate_bbl_hr / choke_denom

        whp_change = 0.0
        flp_change = 0.0
        bhp_change = 0.0

        if prev_reading is not None:
            dt = reading.Time_hr - prev_reading.Time_hr
            if dt > 1e-6:
                whp_change = (reading.WHP_psi - prev_reading.WHP_psi) / dt
                flp_change = (reading.FLP_psi - prev_reading.FLP_psi) / dt
                bhp_change = (reading.BHP_psi - prev_reading.BHP_psi) / dt

        return {
            "Time_hr": float(reading.Time_hr),
            "Choke_pct": float(choke),
            "WHP_psi": float(reading.WHP_psi),
            "FLP_psi": float(reading.FLP_psi),
            "BHP_psi": float(reading.BHP_psi),
            "PressureDrop_BHP_WHP": float(dp_bhp_whp),
            "PressureDrop_WHP_FLP": float(dp_whp_flp),
            "PressureRatio_BHP_WHP": float(pr_bhp_whp),
            "PressureRatio_WHP_FLP": float(pr_whp_flp),
            "FlowEfficiency": float(flow_efficiency),
            "WHP_Change": float(whp_change),
            "FLP_Change": float(flp_change),
            "BHP_Change": float(bhp_change)
        }

    @staticmethod
    def create_feature_dataframe(
        reading: SensorReading,
        candidate_chokes: List[float],
        expected_columns: List[str],
        prev_reading: Optional[SensorReading] = None
    ) -> pd.DataFrame:
        """
        Generates feature DataFrame for candidate chokes and enforces exact column ordering
        loaded from feature_columns.pkl.
        """
        rows = [
            FeatureEngineer.create_feature_dict(reading, candidate_choke_pct=c, prev_reading=prev_reading)
            for c in candidate_chokes
        ]
        df = pd.DataFrame(rows)

        # Validate missing columns
        missing = [col for col in expected_columns if col not in df.columns]
        if missing:
            raise ValueError(f"Feature engineering generated dictionary missing expected column(s): {missing}")

        # Reorder columns according to feature_columns.pkl
        return df[expected_columns]
