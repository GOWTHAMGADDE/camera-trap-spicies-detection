from pydantic_settings import BaseSettings, SettingsConfigDict
from pathlib import Path

class Settings(BaseSettings):
    PROJECT_NAME: str = "CTSD - Camera Trap Species Detection System"
    VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api"
    
    # Base paths
    BASE_DIR: Path = Path(__file__).resolve().parent.parent.parent.parent
    MODEL_PATH: Path = BASE_DIR / "models" / "capstone_model.pt"
    UPLOAD_DIR: Path = BASE_DIR / "outputs" / "predictions"
    DATA_YAML: Path = BASE_DIR / "dataset" / "data.yaml"
    
    # SQLite Database URI
    DATABASE_URL: str = f"sqlite:///{BASE_DIR / 'backend' / 'app' / 'database' / 'ctsd.db'}"

    # Inference defaults
    DEFAULT_CONF_THRESHOLD: float = 0.25
    DEFAULT_IOU_THRESHOLD: float = 0.45
    MAX_FILE_SIZE_MB: int = 25
    ALLOWED_EXTENSIONS: set = {"jpg", "jpeg", "png", "webp"}

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True)

settings = Settings()
settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
