import os
import sys
import tempfile
import unittest
from pathlib import Path

# Limit OpenMP threads for deterministic, fast single-process test runs
os.environ.setdefault("OMP_NUM_THREADS", "1")

import joblib
import pandas as pd
from fastapi import HTTPException
from pydantic import ValidationError
from xgboost import XGBRegressor

# Ensure backend directory is importable
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.main import app, root
from app.api.v1.endpoints.health import get_health_status
from app.api.v1.endpoints.predict import predict_choke_control, predict_batch_choke_control
from app.api.v1.endpoints.telemetry import summarize_telemetry_data
from app.core.config import settings
from app.ml.feature_engineering import FeatureEngineer
from app.ml.model_loader import model_loader
from app.ml.predictor import CANDIDATE_CHOKES
from app.models.sensor import SensorReading, SensorBatchRequest


EXPECTED_13_COLUMNS = [
    "Time_hr",
    "Choke_pct",
    "WHP_psi",
    "FLP_psi",
    "BHP_psi",
    "PressureDrop_BHP_WHP",
    "PressureDrop_WHP_FLP",
    "PressureRatio_BHP_WHP",
    "PressureRatio_WHP_FLP",
    "FlowEfficiency",
    "WHP_Change",
    "FLP_Change",
    "BHP_Change",
]


class TestWellPilotBackend(unittest.TestCase):
    def setUp(self):
        self._orig_model_dir = settings.MODEL_DIR

    def tearDown(self):
        settings.MODEL_DIR = self._orig_model_dir
        model_loader._model = None
        model_loader._feature_columns = None
        model_loader._is_loaded = False
        model_loader._load_error = None

    def test_routes_and_openapi_schema_registered(self):
        schema = app.openapi()
        registered_paths = set(schema["paths"].keys())
        for expected in [
            "/",
            "/api/v1/health",
            "/api/v1/predict",
            "/api/v1/predict/batch",
            "/api/v1/telemetry/summary",
        ]:
            self.assertIn(expected, registered_paths)

        # Verify CORS wildcard "*" is not present alongside allow_credentials=True
        self.assertNotIn("*", settings.CORS_ORIGINS)
        self.assertFalse(settings.DEBUG)

    def test_root_endpoint(self):
        body = root()
        self.assertEqual(body["status"], "online")
        self.assertEqual(body["api_v1"], "/api/v1")

    def test_missing_model_health_and_predict_503(self):
        with tempfile.TemporaryDirectory() as empty_dir:
            settings.MODEL_DIR = Path(empty_dir)
            model_loader.load_artifacts(force_reload=True)

            health_res = get_health_status()
            self.assertTrue(health_res.success)
            self.assertFalse(health_res.data.model_loaded)
            self.assertEqual(health_res.data.status, "degraded")
            # Ensure host filesystem path is NOT leaked
            self.assertEqual(health_res.data.model_path, "models/xgboost_oilwell_model.pkl")

            reading = SensorReading(
                Time_hr=40.0,
                Choke_pct=50.0,
                OilRate_bbl_hr=144.0,
                WHP_psi=230.0,
                FLP_psi=161.0,
                BHP_psi=2954.0,
            )
            with self.assertRaises(HTTPException) as ctx:
                predict_choke_control(reading)
            self.assertEqual(ctx.exception.status_code, 503)
            self.assertIn("xgboost_oilwell_model.pkl", ctx.exception.detail)

    def test_invalid_input_validation_errors(self):
        with self.assertRaises(ValidationError):
            SensorReading(
                Time_hr=-5.0,
                Choke_pct=120.0,
                OilRate_bbl_hr=100.0,
                WHP_psi=210.0,
                FLP_psi=150.0,
                BHP_psi=2800.0,
            )

    def test_telemetry_summary_endpoint(self):
        payload = SensorBatchRequest(
            readings=[
                SensorReading(
                    Time_hr=0.0,
                    Choke_pct=30.0,
                    OilRate_bbl_hr=88.4,
                    WHP_psi=268.0,
                    FLP_psi=182.0,
                    BHP_psi=3110.0,
                ),
                SensorReading(
                    Time_hr=40.0,
                    Choke_pct=55.0,
                    OilRate_bbl_hr=152.8,
                    WHP_psi=222.0,
                    FLP_psi=156.8,
                    BHP_psi=2915.0,
                ),
            ]
        )
        res = summarize_telemetry_data(payload)
        self.assertTrue(res.success)
        self.assertEqual(res.data["total_readings"], 2)
        self.assertEqual(res.data["time_range_hr"]["end"], 40.0)

    def test_end_to_end_synthetic_xgboost_inference(self):
        """
        Trains a temporary XGBRegressor strictly on examples/synthetic_sample.csv
        in a temporary directory to verify the full 13-feature + 8-candidate-choke pipeline.
        """
        synth_csv = BACKEND_DIR.parent / "examples" / "synthetic_sample.csv"
        df_raw = pd.read_csv(synth_csv, comment="#")

        feature_rows = []
        targets = []
        for _, r in df_raw.iterrows():
            reading = SensorReading(
                Time_hr=float(r["Time_hr"]),
                Choke_pct=float(r["Choke_pct"]),
                OilRate_bbl_hr=float(r["OilRate_bbl_hr"]),
                WHP_psi=float(r["WHP_psi"]),
                FLP_psi=float(r["FLP_psi"]),
                BHP_psi=float(r["BHP_psi"]),
            )
            feature_rows.append(FeatureEngineer.create_feature_dict(reading))
            targets.append(float(r["OilRate_bbl_hr"]))

        X_synth = pd.DataFrame(feature_rows)[EXPECTED_13_COLUMNS]
        y_synth = pd.Series(targets)

        synth_model = XGBRegressor(
            n_estimators=25, max_depth=3, learning_rate=0.1, n_jobs=1, random_state=42
        )
        synth_model.fit(X_synth, y_synth)

        with tempfile.TemporaryDirectory() as tmp_model_dir:
            tmp_path = Path(tmp_model_dir)
            joblib.dump(synth_model, tmp_path / "xgboost_oilwell_model.pkl")
            joblib.dump(EXPECTED_13_COLUMNS, tmp_path / "feature_columns.pkl")

            settings.MODEL_DIR = tmp_path
            loaded = model_loader.load_artifacts(force_reload=True)
            self.assertTrue(loaded)

            # Verify health reports model_loaded = True
            h_res = get_health_status()
            self.assertTrue(h_res.data.model_loaded)
            self.assertEqual(h_res.data.status, "healthy")

            # Verify single prediction across all 8 candidate chokes [30..65]
            p_res = predict_choke_control(
                SensorReading(
                    Time_hr=36.0,
                    Choke_pct=45.0,
                    OilRate_bbl_hr=132.0,
                    WHP_psi=230.0,
                    FLP_psi=160.0,
                    BHP_psi=2940.0,
                )
            )
            self.assertTrue(p_res.success)
            p_data = p_res.data
            self.assertIn(p_data.recommended_choke, CANDIDATE_CHOKES)
            self.assertIn(p_data.action, ["OPEN_CHOKE", "CLOSE_CHOKE", "MAINTAIN"])
            self.assertEqual(len(p_data.candidate_predictions), 8)
            self.assertEqual(
                [c.choke for c in p_data.candidate_predictions],
                CANDIDATE_CHOKES,
            )

            # Verify batch prediction
            b_res = predict_batch_choke_control(
                SensorBatchRequest(
                    readings=[
                        SensorReading(
                            Time_hr=16.0,
                            Choke_pct=40.0,
                            OilRate_bbl_hr=117.8,
                            WHP_psi=250.1,
                            FLP_psi=172.6,
                            BHP_psi=3042.0,
                        ),
                        SensorReading(
                            Time_hr=40.0,
                            Choke_pct=55.0,
                            OilRate_bbl_hr=152.8,
                            WHP_psi=222.0,
                            FLP_psi=156.8,
                            BHP_psi=2915.0,
                        ),
                    ]
                )
            )
            self.assertTrue(b_res.success)
            self.assertEqual(b_res.data.total_samples, 2)


if __name__ == "__main__":
    unittest.main()
