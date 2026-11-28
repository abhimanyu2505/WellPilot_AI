from typing import List
from pydantic import BaseModel, Field, ConfigDict


class SensorReading(BaseModel):
    Time_hr: float = Field(..., description="Timestamp of reading in hours", ge=0.0)
    Choke_pct: float = Field(..., description="Choke valve opening percentage (0 - 100%)", ge=0.0, le=100.0)
    OilRate_bbl_hr: float = Field(..., description="Oil production rate in barrels/hour", ge=0.0)
    WHP_psi: float = Field(..., description="Wellhead Pressure in psi", ge=0.0)
    FLP_psi: float = Field(..., description="Flowline Pressure in psi", ge=0.0)
    BHP_psi: float = Field(..., description="Bottomhole Pressure in psi", ge=0.0)

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "Time_hr": 120.0,
                "Choke_pct": 55.0,
                "OilRate_bbl_hr": 156.0,
                "WHP_psi": 218.0,
                "FLP_psi": 155.0,
                "BHP_psi": 2890.0
            }
        }
    )


class SensorBatchRequest(BaseModel):
    readings: List[SensorReading] = Field(..., description="List of sequential time-series sensor readings")
