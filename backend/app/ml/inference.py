from typing import List, Optional
from app.models.sensor import SensorReading
from app.models.prediction import ChokeOptimizationResult, BatchPredictionResponse
from app.ml.predictor import choke_optimizer_predictor
from app.core.logging import logger


class InferenceEngine:
    """
    High-level Inference Engine wrapper
    """

    def run_single_inference(self, reading: SensorReading) -> ChokeOptimizationResult:
        return choke_optimizer_predictor.optimize_choke(reading)

    def run_batch_inference(self, readings: List[SensorReading]) -> BatchPredictionResponse:
        if not readings:
            return BatchPredictionResponse(total_samples=0, predictions=[])

        predictions: List[ChokeOptimizationResult] = []
        for reading in readings:
            res = self.run_single_inference(reading)
            predictions.append(res)

        return BatchPredictionResponse(
            total_samples=len(predictions),
            predictions=predictions
        )


inference_engine = InferenceEngine()
