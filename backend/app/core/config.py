"""
VALERON OS — Core Configuration
Phase 4: Backend + AI Orchestration Systems

Pydantic Settings class for environment-aware, production-grade configuration.
"""

from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import field_validator


class Settings(BaseSettings):
    # ------------------------------------------------------------------ #
    # Project
    # ------------------------------------------------------------------ #
    PROJECT_NAME: str = "VALERON OS"
    VERSION: str = "1.0.0"
    DEBUG: bool = False
    ENVIRONMENT: str = "production"

    # ------------------------------------------------------------------ #
    # Server
    # ------------------------------------------------------------------ #
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    WORKERS: int = 4

    # ------------------------------------------------------------------ #
    # Security & JWT
    # ------------------------------------------------------------------ #
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # ------------------------------------------------------------------ #
    # Database (PostgreSQL async)
    # ------------------------------------------------------------------ #
    DATABASE_URL: str
    ASYNC_DATABASE_URL: Optional[str] = None
    DB_POOL_SIZE: int = 20
    DB_MAX_OVERFLOW: int = 10
    DB_POOL_TIMEOUT: int = 30
    DB_POOL_RECYCLE: int = 3600

    @field_validator("ASYNC_DATABASE_URL", mode="before")
    @classmethod
    def set_async_url(cls, v, info):
        if v is None:
            # Replace postgresql:// with postgresql+asyncpg://
            sync_url = info.data.get("DATABASE_URL", "")
            if sync_url.startswith("postgresql://"):
                return sync_url.replace("postgresql://", "postgresql+asyncpg://", 1)
            elif sync_url.startswith("postgresql+psycopg2://"):
                return sync_url.replace("postgresql+psycopg2://", "postgresql+asyncpg://", 1)
        return v

    # ------------------------------------------------------------------ #
    # Redis
    # ------------------------------------------------------------------ #
    REDIS_URL: str = "redis://localhost:6379/0"
    REDIS_MAX_CONNECTIONS: int = 20
    REDIS_SOCKET_TIMEOUT: int = 5
    REDIS_SOCKET_CONNECT_TIMEOUT: int = 10

    # ------------------------------------------------------------------ #
    # CORS
    # ------------------------------------------------------------------ #
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "https://valeron.ai"]

    # ------------------------------------------------------------------ #
    # LLM / Gemini
    # ------------------------------------------------------------------ #
    GEMINI_API_KEY: Optional[str] = None
    GEMINI_MODEL_PRO: str = "gemini-2.5-pro"
    GEMINI_MODEL_FLASH: str = "gemini-2.5-flash"
    GEMINI_EMBEDDING_MODEL: str = "models/text-embedding-004"
    GEMINI_TEMPERATURE: float = 0.7
    GEMINI_MAX_OUTPUT_TOKENS: int = 8192

    # ------------------------------------------------------------------ #
    # Vector Store (pgvector)
    # ------------------------------------------------------------------ #
    VECTOR_DIMENSIONS: int = 768
    VECTOR_INDEX_METHOD: str = "ivfflat"

    # ------------------------------------------------------------------ #
    # Supabase (optional integration)
    # ------------------------------------------------------------------ #
    SUPABASE_URL: Optional[str] = None
    SUPABASE_SERVICE_ROLE_KEY: Optional[str] = None
    SUPABASE_ANON_KEY: Optional[str] = None

    # ------------------------------------------------------------------ #
    # LangGraph / Agent orchestration
    # ------------------------------------------------------------------ #
    LANGGRAPH_TRACING: bool = False
    LANGGRAPH_API_URL: Optional[str] = None

    # ------------------------------------------------------------------ #
    # Constitutional governance
    # ------------------------------------------------------------------ #
    CONSTITUTION_PATH: str = "constitution.md"
    ENFORCE_CONSTITUTIONAL_RULES: bool = True

    # ------------------------------------------------------------------ #
    # Background tasks (optional Celery)
    # ------------------------------------------------------------------ #
    CELERY_BROKER_URL: Optional[str] = None
    CELERY_RESULT_BACKEND: Optional[str] = None

    # ------------------------------------------------------------------ #
    # Logging
    # ------------------------------------------------------------------ #
    LOG_LEVEL: str = "INFO"
    LOG_FORMAT_JSON: bool = True

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


# Cached instance
settings = Settings()
