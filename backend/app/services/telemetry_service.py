from typing import List, Dict, Any
from app.models.sensor import SensorReading
from app.ml.feature_engineering import FeatureEngineer
from app.core.logging import logger


class TelemetryService:
    """
    Service for telemetry processing, stats aggregation, and feature extraction.
    """

    def summarize_telemetry(self, readings: List[SensorReading]) -> Dict[str, Any]:
        if not readings:
            return {"count": 0, "message": "No telemetry readings provided"}

        whp_values = [r.WHP_psi for r in readings]
        flp_values = [r.FLP_psi for r in readings]
        bhp_values = [r.BHP_psi for r in readings]
        oil_rates = [r.OilRate_bbl_hr for r in readings]
        choke_pcts = [r.Choke_pct for r in readings]

        return {
            "total_readings": len(readings),
            "time_range_hr": {
                "start": min(r.Time_hr for r in readings),
                "end": max(r.Time_hr for r in readings)
            },
            "pressure_averages_psi": {
                "avg_WHP": round(sum(whp_values) / len(whp_values), 2),
                "avg_FLP": round(sum(flp_values) / len(flp_values), 2),
                "avg_BHP": round(sum(bhp_values) / len(bhp_values), 2)
            },
            "production_stats": {
                "avg_oil_rate_bbl_hr": round(sum(oil_rates) / len(oil_rates), 2),
                "max_oil_rate_bbl_hr": round(max(oil_rates), 2),
                "avg_choke_pct": round(sum(choke_pcts) / len(choke_pcts), 2)
            }
        }


telemetry_service = TelemetryService()
