from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.logging import logger
from app.api.v1.router import api_v1_router
from app.ml.model_loader import model_loader


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifecycle event handler: Loads ML models on application startup.
    """
    logger.info("Initializing WellPilot AI Backend Application...")
    logger.info(f"Checking for ML model artifacts in models/{settings.MODEL_FILENAME}...")
    
    # Load ML Model & Feature Columns
    loaded = model_loader.load_artifacts()
    if loaded:
        logger.info("XGBoost ML Model & Feature Columns successfully loaded into memory.")
    else:
        logger.warning(
            model_loader.load_error
            or "ML model artifacts missing or incompatible. Place authorized xgboost_oilwell_model.pkl and feature_columns.pkl in models/."
        )

    yield

    logger.info("Shutting down WellPilot AI Backend Application...")


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="REST API for ML-powered predictive choke optimization and decision support on naturally flowing oil wells.",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# CORS Configuration
if settings.CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

# Include API v1 Router
app.include_router(api_v1_router, prefix=settings.API_V1_STR)


@app.get("/", summary="Root Health Check")
def root():
    return {
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "online",
        "docs_url": "/docs",
        "api_v1": settings.API_V1_STR
    }


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global unhandled exception on {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "message": "An internal server error occurred.",
            "error": str(exc) if settings.DEBUG else "Internal server error"
        }
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG
    )
