from fastapi import APIRouter, HTTPException, status
from app.models.common import APIResponse
from app.models.sensor import SensorReading, SensorBatchRequest
from app.models.prediction import ChokeOptimizationResult, BatchPredictionResponse
from app.services.choke_controller import choke_control_service
from app.core.config import settings
from app.core.logging import logger

router = APIRouter()


@router.post(
    "/predict",
    response_model=APIResponse[ChokeOptimizationResult],
    summary="Predict Optimal Choke Valve Opening using Production XGBoost Model",
    responses={
        200: {
            "description": "Successful Choke Optimization Recommendation from Trained XGBoost Model",
            "content": {
                "application/json": {
                    "example": {
                        "success": True,
                        "message": "Choke optimization completed successfully",
                        "data": {
                            "recommended_choke": 55.0,
                            "predicted_oil_rate": 158.28,
                            "expected_gain": 2.28,
                            "action": "MAINTAIN",
                            "recommendation_reason": "Current choke setting of 55% is already optimal for current pressure conditions (158.28 bbl/hr)."
                        },
                        "error": None
                    }
                }
            }
        },
        503: {
            "description": "ML Model Artifact Missing Error",
            "content": {
                "application/json": {
                    "example": {
                        "success": False,
                        "message": "ML Model Unavailable",
                        "error": "ML model artifacts 'models/xgboost_oilwell_model.pkl' or 'models/feature_columns.pkl' missing or invalid."
                    }
                }
            }
        }
    }
)
def predict_choke_control(reading: SensorReading):
    """
    Receives current well sensor telemetry:
    - Time_hr
    - Choke_pct
    - OilRate_bbl_hr
    - WHP_psi
    - FLP_psi
    - BHP_psi

    Automated Workflow:
    1. Computes exact engineered features (Pressure drops, Pressure ratios, Flow efficiency, Pressure change rates) matching Colab training.
    2. Dynamically reorders feature columns matching `feature_columns.pkl`.
    3. Simulates candidate choke openings [30, 35, 40, 45, 50, 55, 60, 65].
    4. Runs inference using the production XGBoost model (`xgboost_oilwell_model.pkl`).
    5. Identifies choke setting yielding maximum oil production rate (~158.28 bbl/hr).
    """
    try:
        optimization_result = choke_control_service.process_realtime_reading(reading)
        return APIResponse(
            success=True,
            message="Choke optimization completed successfully",
            data=optimization_result
        )
    except RuntimeError as re:
        logger.warning(f"Model artifact unavailable during prediction: {re}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(re)
        )
    except Exception as e:
        logger.error(f"Prediction endpoint error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating choke control prediction: {e}" if settings.DEBUG else "An internal error occurred while generating the choke recommendation."
        )


@router.post(
    "/predict/batch",
    response_model=APIResponse[BatchPredictionResponse],
    summary="Batch Choke Control Optimization"
)
def predict_batch_choke_control(payload: SensorBatchRequest):
    """
    Processes time-series telemetry readings and returns choke optimization recommendations for each timestamp.
    """
    try:
        batch_result = choke_control_service.process_historical_batch(payload.readings)
        return APIResponse(
            success=True,
            message=f"Successfully processed {batch_result.total_samples} batch readings",
            data=batch_result
        )
    except RuntimeError as re:
        logger.warning(f"Model artifact unavailable during batch prediction: {re}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(re)
        )
    except Exception as e:
        logger.error(f"Batch prediction endpoint error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing batch predictions: {e}" if settings.DEBUG else "An internal error occurred while processing batch predictions."
        )
