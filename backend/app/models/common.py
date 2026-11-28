from typing import Generic, TypeVar, Optional, Any
from pydantic import BaseModel, Field

T = TypeVar("T")


class APIResponse(BaseModel, Generic[T]):
    success: bool = Field(True, description="Indicates whether the request was successful")
    message: str = Field("Success", description="Human readable response message")
    data: Optional[T] = Field(None, description="Payload data")
    error: Optional[Any] = Field(None, description="Detailed error information if failed")


class SystemHealthResponse(BaseModel):
    status: str = Field("healthy", example="healthy")
    version: str = Field(..., example="1.0.0")
    model_loaded: bool = Field(False, example=True)
    model_path: str = Field(..., example="../models/xgboost_oilwell_model.pkl")
