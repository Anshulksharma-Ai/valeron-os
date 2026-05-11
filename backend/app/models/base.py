"""
VALERON OS — Declarative Base & Mixins
Phase 4: Backend + AI Orchestration Systems

Shared SQLAlchemy foundation: declarative base, UUID primary key mixin,
timestamp mixin with auto-updating, and a generic serialisation helper.
"""

import uuid
from datetime import datetime, timezone
from typing import Any, Dict, Optional

from sqlalchemy import DateTime, func, MetaData
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

# --------------------------------------------------------------------------- #
# Naming Convention
# --------------------------------------------------------------------------- #
CONVENTION = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}

metadata = MetaData(naming_convention=CONVENTION)


# --------------------------------------------------------------------------- #
# Base
# --------------------------------------------------------------------------- #
class Base(DeclarativeBase):
    """Shared declarative base with explicit metadata and naming conventions."""

    metadata = metadata


# --------------------------------------------------------------------------- #
# UUID Primary Key Mixin
# --------------------------------------------------------------------------- #
class UUIDMixin:
    """Provides a UUID-based primary key column."""

    id: Mapped[str] = mapped_column(
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        index=True,
    )


# --------------------------------------------------------------------------- #
# Timestamp Mixin
# --------------------------------------------------------------------------- #
class TimestampMixin:
    """Adds timezone-aware *created_at* and auto-updating *updated_at* columns."""

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )


# --------------------------------------------------------------------------- #
# Serialisation Helper
# --------------------------------------------------------------------------- #
class SerialisationMixin:
    """Generic ``to_dict()`` helper for SQLAlchemy models."""

    def to_dict(
        self,
        exclude: Optional[set[str]] = None,
        include: Optional[set[str]] = None,
    ) -> Dict[str, Any]:
        """
        Convert model instance to a dictionary.

        *exclude* – set of column names to omit.
        *include* – if provided, **only** these columns are returned.
        """
        if include is not None:
            return {c: getattr(self, c) for c in include if hasattr(self, c)}

        data: Dict[str, Any] = {}
        for col in self.__table__.columns:
            if exclude and col.name in exclude:
                continue
            val = getattr(self, col.name)
            # Convert datetime objects to ISO strings for JSON compatibility
            if isinstance(val, datetime):
                val = val.isoformat()
            data[col.name] = val
        return data
