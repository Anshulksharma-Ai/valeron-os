"""
VALERON OS — User, Role & Permission Models
Phase 4: Backend + AI Orchestration Systems

Enterprise RBAC with many-to-many associations, UUID keys, timestamps, and serialisation.
"""

from datetime import datetime
from typing import List, Optional
from uuid import uuid4

from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    String,
    Table,
    Boolean,
    func,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, UUIDMixin, TimestampMixin, SerialisationMixin


# --------------------------------------------------------------------------- #
# Association tables
# --------------------------------------------------------------------------- #
user_roles = Table(
    "user_roles",
    Base.metadata,
    Column("user_id", String, ForeignKey("user.id", ondelete="CASCADE"), primary_key=True),
    Column("role_id", String, ForeignKey("role.id", ondelete="CASCADE"), primary_key=True),
)

role_permissions = Table(
    "role_permissions",
    Base.metadata,
    Column("role_id", String, ForeignKey("role.id", ondelete="CASCADE"), primary_key=True),
    Column("permission_id", String, ForeignKey("permission.id", ondelete="CASCADE"), primary_key=True),
)


# --------------------------------------------------------------------------- #
# User
# --------------------------------------------------------------------------- #
class User(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "user"

    email: Mapped[str] = mapped_column(
        String(320), unique=True, index=True, nullable=False
    )
    hashed_password: Mapped[str] = mapped_column(String(128), nullable=False)
    full_name: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_superuser: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    last_login: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    # Relationships
    roles: Mapped[List["Role"]] = relationship(
        secondary=user_roles,
        back_populates="users",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<User {self.email}>"


# --------------------------------------------------------------------------- #
# Role
# --------------------------------------------------------------------------- #
class Role(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "role"

    name: Mapped[str] = mapped_column(
        String(100), unique=True, index=True, nullable=False
    )
    description: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    # Relationships
    users: Mapped[List["User"]] = relationship(
        secondary=user_roles,
        back_populates="roles",
        lazy="selectin",
    )
    permissions: Mapped[List["Permission"]] = relationship(
        secondary=role_permissions,
        back_populates="roles",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<Role {self.name}>"


# --------------------------------------------------------------------------- #
# Permission
# --------------------------------------------------------------------------- #
class Permission(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "permission"

    codename: Mapped[str] = mapped_column(
        String(120), unique=True, index=True, nullable=False
    )
    description: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    # Relationships
    roles: Mapped[List["Role"]] = relationship(
        secondary=role_permissions,
        back_populates="permissions",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<Permission {self.codename}>"
