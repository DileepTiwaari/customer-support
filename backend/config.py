from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv
from pydantic import Field
from pydantic_settings import BaseSettings

load_dotenv()


class Settings(BaseSettings):
    app_name: str = "Emotion-Aware Support Voice Bot"
    app_env: str = "development"
    jwt_secret: str = "change-this-before-production"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440
    cors_origins_raw: str = Field(default="http://localhost:5173", alias="CORS_ORIGINS")
    groq_api_key: str | None = None
    groq_model: str = "llama-3.3-70b-versatile"
    mongodb_uri: str | None = None
    mongodb_database: str = "auralis_support"
    chroma_path: str = "../chromadb"
    upload_dir: str = "../uploads"
    data_dir: str = "./data"

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins_raw.split(",") if origin.strip()]

    @property
    def upload_path(self) -> Path:
        path = Path(self.upload_dir).resolve()
        path.mkdir(parents=True, exist_ok=True)
        return path

    @property
    def data_path(self) -> Path:
        path = Path(self.data_dir).resolve()
        path.mkdir(parents=True, exist_ok=True)
        return path


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
