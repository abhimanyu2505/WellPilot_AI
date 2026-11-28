from fastapi import APIRouter
from app.models.common import SystemHealthResponse, APIResponse
from app.ml.model_loader import model_loader
from app.core.config import settings

router = APIRouter()


@router.get("/health", response_model=APIResponse[SystemHealthResponse], summary="System Health & Model Readiness Probe")
def get_health_status():
    model_loaded = model_loader.is_loaded
    health_info = SystemHealthResponse(
        status="healthy" if model_loaded else "degraded",
        version=settings.VERSION,
        model_loaded=model_loaded,
        model_path=f"models/{settings.MODEL_FILENAME}"
    )
    message = (
        "Backend service operational and ML model loaded"
        if model_loaded
        else (
            f"Backend service operational, but ML model artifacts are unavailable "
            f"({model_loader.load_error or 'place authorized xgboost_oilwell_model.pkl and feature_columns.pkl in models/'})"
        )
    )
    return APIResponse(
        success=True,
        message=message,
        data=health_info
    )
