from typing import Dict, Any
from fastapi import APIRouter, HTTPException, status
from app.models.common import APIResponse
from app.models.sensor import SensorBatchRequest
from app.services.telemetry_service import telemetry_service
from app.core.config import settings
from app.core.logging import logger

router = APIRouter()


@router.post("/telemetry/summary", response_model=APIResponse[Dict[str, Any]], summary="Summarize Sensor Telemetry")
def summarize_telemetry_data(payload: SensorBatchRequest):
    """
    Computes summary metrics (averages, time ranges, flow efficiency) across a set of telemetry readings.
    """
    try:
        summary_data = telemetry_service.summarize_telemetry(payload.readings)
        return APIResponse(
            success=True,
            message="Telemetry summary calculated successfully",
            data=summary_data
        )
    except Exception as e:
        logger.error(f"Telemetry summary error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating telemetry summary: {e}" if settings.DEBUG else "An internal error occurred while summarizing telemetry."
        )
