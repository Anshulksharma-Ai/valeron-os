"""
VALERON OS — Database Session Management
Phase 4: Backend + AI Orchestration Systems

Async SQLAlchemy session factory with connection pooling and FastAPI dependency injection.
"""

from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.pool import NullPool
from app.core.config import settings

# --------------------------------------------------------------------------- #
# Async Engine
# --------------------------------------------------------------------------- #
engine = create_async_engine(
    settings.ASYNC_DATABASE_URL,
    echo=settings.DEBUG,
    pool_size=settings.DB_POOL_SIZE,
    max_overflow=settings.DB_MAX_OVERFLOW,
    pool_timeout=settings.DB_POOL_TIMEOUT,
    pool_recycle=settings.DB_POOL_RECYCLE,
    pool_pre_ping=True,               # verify connections before use
    connect_args={
        "server_settings": {
            "application_name": f"valeron_{settings.ENVIRONMENT}",
        }
    },
)

# --------------------------------------------------------------------------- #
# Async Session Factory
# --------------------------------------------------------------------------- #
async_session_factory = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
    autocommit=False,
)

# --------------------------------------------------------------------------- #
# FastAPI Dependency — get_db
# --------------------------------------------------------------------------- #
async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """
    Provide an async database session per request.

    Example usage:
        @router.get("/items")
        async def list_items(db: AsyncSession = Depends(get_db)):
            ...
    """
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()

# --------------------------------------------------------------------------- #
# Initialisation helper (for tests / dev convenience)
# --------------------------------------------------------------------------- #
async def init_db():
    """
    Create all tables using the ORM metadata.
    Not for production migrations; use Alembic in production.
    """
    from app.models.base import Base  # deferred import to avoid circular imports
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
