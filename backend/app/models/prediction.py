from typing import List, Optional
from pydantic import BaseModel, Field, ConfigDict


class CandidateChokePrediction(BaseModel):
    choke: float = Field(..., description="Evaluated candidate choke opening percentage (%)", example=55.0)
    predicted_oil_rate: float = Field(..., description="Model-predicted oil rate at this candidate choke (bbl/hr)", example=158.28)


class ChokeOptimizationResult(BaseModel):
    recommended_choke: float = Field(..., description="Choke percentage producing maximum oil rate (0 - 100%)", example=55.0)
    predicted_oil_rate: float = Field(..., description="Predicted oil production rate in bbl/hr for recommended choke", example=158.28)
    expected_gain: float = Field(..., description="Expected oil production gain compared to measured baseline rate (bbl/hr)", example=2.28)
    action: str = Field(..., description="Control action recommendation: OPEN_CHOKE, CLOSE_CHOKE, MAINTAIN", example="MAINTAIN")
    recommendation_reason: str = Field(
        ...,
        description="Engineering explanation for choke adjustment decision",
        example="Current choke setting of 55% is already optimal for current pressure conditions (158.28 bbl/hr)."
    )
    candidate_predictions: Optional[List[CandidateChokePrediction]] = Field(
        default=None,
        description="Predicted oil production rates across all evaluated candidate choke settings (30% - 65%)"
    )

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "recommended_choke": 55.0,
                "predicted_oil_rate": 158.28,
                "expected_gain": 2.28,
                "action": "MAINTAIN",
                "recommendation_reason": "Current choke setting of 55% is already optimal for current pressure conditions (158.28 bbl/hr).",
                "candidate_predictions": [
                    {"choke": 30.0, "predicted_oil_rate": 112.40},
                    {"choke": 35.0, "predicted_oil_rate": 124.15},
                    {"choke": 40.0, "predicted_oil_rate": 135.80},
                    {"choke": 45.0, "predicted_oil_rate": 146.20},
                    {"choke": 50.0, "predicted_oil_rate": 153.90},
                    {"choke": 55.0, "predicted_oil_rate": 158.28},
                    {"choke": 60.0, "predicted_oil_rate": 157.10},
                    {"choke": 65.0, "predicted_oil_rate": 154.60}
                ]
            }
        }
    )


class BatchPredictionResponse(BaseModel):
    total_samples: int = Field(..., description="Total time-series samples evaluated")
    predictions: List[ChokeOptimizationResult] = Field(..., description="Individual timestamp prediction decisions")
