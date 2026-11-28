from typing import List, Optional
from app.models.sensor import SensorReading
from app.models.prediction import ChokeOptimizationResult, BatchPredictionResponse
from app.ml.inference import inference_engine
from app.core.logging import logger


class ChokeControlService:
    """
    Business service layer managing choke control optimization requests.
    """

    def process_realtime_reading(self, reading: SensorReading) -> ChokeOptimizationResult:
        logger.info(f"Processing choke control recommendation for time {reading.Time_hr} hr")
        return inference_engine.run_single_inference(reading)

    def process_historical_batch(self, readings: List[SensorReading]) -> BatchPredictionResponse:
        logger.info(f"Processing batch choke control optimization for {len(readings)} readings")
        return inference_engine.run_batch_inference(readings)


choke_control_service = ChokeControlService()
