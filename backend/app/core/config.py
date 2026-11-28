from pathlib import Path
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "WellPilot AI — Predictive Choke Optimization API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    DEBUG: bool = False

    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # Path to top-level models/ directory outside backend/
    BASE_DIR: Path = Path(__file__).resolve().parent.parent.parent
    MODEL_DIR: Path = BASE_DIR.parent / "models"
    MODEL_FILENAME: str = "xgboost_oilwell_model.pkl"
    FEATURE_COLUMNS_FILENAME: str = "feature_columns.pkl"

    # Optional target offset (0.0 for models predicting absolute oil rate directly)
    TARGET_BASE_RATE: float = 0.0

    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )

    @property
    def model_path(self) -> Path:
        return self.MODEL_DIR / self.MODEL_FILENAME

    @property
    def feature_columns_path(self) -> Path:
        return self.MODEL_DIR / self.FEATURE_COLUMNS_FILENAME


settings = Settings()
