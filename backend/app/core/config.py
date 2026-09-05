from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    adzuna_app_id: str = ""
    adzuna_app_key: str = ""
    tavily_api_key: str = ""

    app_env: str = "development"
    debug: bool = True
    allowed_origins: str = "http://localhost:3000"

    # local embedding model — no API key needed
    embedding_model: str = "BAAI/bge-small-en-v1.5"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
