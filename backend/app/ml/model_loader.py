import pickle
from pathlib import Path
from typing import Optional, Any, List
import joblib
from app.core.config import settings
from app.core.logging import logger


class ModelLoader:
    """
    Singleton class for loading and caching trained XGBoost model artifacts
    (models/xgboost_oilwell_model.pkl and models/feature_columns.pkl).
    No fallback or dummy logic is used.
    """
    _instance: Optional["ModelLoader"] = None
    _model: Any = None
    _feature_columns: Optional[List[str]] = None
    _is_loaded: bool = False
    _load_error: Optional[str] = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(ModelLoader, cls).__new__(cls)
        return cls._instance

    def load_artifacts(self, force_reload: bool = False) -> bool:
        """
        Loads xgboost_oilwell_model.pkl and feature_columns.pkl from settings.MODEL_DIR.
        Returns True if both artifacts are successfully loaded.
        """
        if self._is_loaded and not force_reload and self._model is not None and self._feature_columns is not None:
            return True

        model_path = settings.model_path
        columns_path = settings.feature_columns_path

        logger.info(f"Checking XGBoost model artifact: models/{settings.MODEL_FILENAME}")
        logger.info(f"Checking Feature Columns artifact: models/{settings.FEATURE_COLUMNS_FILENAME}")

        if not model_path.exists():
            self._load_error = (
                f"Required model artifact 'models/{settings.MODEL_FILENAME}' was not found. "
                "Place an authorized compatible XGBoost model in the models/ directory."
            )
            logger.warning(self._load_error)
            self._model = None
            self._is_loaded = False
            return False

        if not columns_path.exists():
            self._load_error = (
                f"Required feature schema artifact 'models/{settings.FEATURE_COLUMNS_FILENAME}' was not found. "
                "Place a compatible feature_columns.pkl in the models/ directory."
            )
            logger.warning(self._load_error)
            self._feature_columns = None
            self._is_loaded = False
            return False

        try:
            # Load model artifact
            try:
                self._model = joblib.load(model_path)
            except Exception:
                with open(model_path, "rb") as f:
                    self._model = pickle.load(f)

            # Load feature columns artifact
            try:
                cols = joblib.load(columns_path)
            except Exception:
                with open(columns_path, "rb") as f:
                    cols = pickle.load(f)

            self._feature_columns = list(cols)

            logger.info(f"Successfully loaded XGBoost model: {type(self._model).__name__}")
            logger.info(f"Successfully loaded {len(self._feature_columns)} feature columns: {self._feature_columns}")

            self._load_error = None
            self._is_loaded = True
            return True

        except Exception as e:
            self._load_error = (
                f"Model artifact 'models/{settings.MODEL_FILENAME}' or 'models/{settings.FEATURE_COLUMNS_FILENAME}' "
                "could not be deserialized in the current Python/XGBoost environment. "
                "Ensure an authorized compatible model artifact is installed."
            )
            logger.error(f"Failed to load ML artifacts ({type(e).__name__}): {e}")
            self._model = None
            self._feature_columns = None
            self._is_loaded = False
            return False

    def load_model(self, force_reload: bool = False) -> bool:
        return self.load_artifacts(force_reload=force_reload)

    @property
    def model(self) -> Any:
        return self._model

    @property
    def feature_columns(self) -> Optional[List[str]]:
        return self._feature_columns

    @property
    def is_loaded(self) -> bool:
        return self._is_loaded and self._model is not None and self._feature_columns is not None

    @property
    def load_error(self) -> Optional[str]:
        return self._load_error


model_loader = ModelLoader()
