from fastapi import APIRouter
from app.api.v1.endpoints import health, predict, telemetry

api_v1_router = APIRouter()

api_v1_router.include_router(health.router, tags=["Health Probe"])
api_v1_router.include_router(predict.router, tags=["Choke Prediction & Control"])
api_v1_router.include_router(telemetry.router, tags=["Well Telemetry Processing"])
