"""
VALERON OS — Pydantic Schemas: User, Role, Permission & Authentication
Phase 4: Backend + AI Orchestration Systems

Founder: Anshul Kumar Sharma
Brand: Valeron Group
Instagram: @anshulksharma.lux
Email: valerongroupindia@gmail.com

Enterprise RBAC schemas for FastAPI/OpenAPI documentation.
"""

from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field


# --------------------------------------------------------------------------- #
# Permission Schemas
# --------------------------------------------------------------------------- #
class PermissionBase(BaseModel):
    codename: str = Field(
        ...,
        max_length=120,
        description="Permission codename e.g. task.read",
    )
    description: Optional[str] = Field(
        default=None,
        max_length=500,
    )


class PermissionCreate(PermissionBase):
    """Schema for creating a permission."""
    pass


class PermissionUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    codename: Optional[str] = Field(
        default=None,
        max_length=120,
    )
    description: Optional[str] = Field(
        default=None,
        max_length=500,
    )


class PermissionResponse(PermissionBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
    updated_at: datetime


# --------------------------------------------------------------------------- #
# Role Schemas
# --------------------------------------------------------------------------- #
class RoleBase(BaseModel):
    name: str = Field(
        ...,
        max_length=100,
        description="Unique role name",
    )
    description: Optional[str] = Field(
        default=None,
        max_length=500,
    )


class RoleCreate(RoleBase):
    """Schema for creating a role."""
    pass


class RoleUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: Optional[str] = Field(
        default=None,
        max_length=100,
    )

    description: Optional[str] = Field(
        default=None,
        max_length=500,
    )


class RoleResponse(RoleBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
    updated_at: datetime

    permissions: List["PermissionResponse"] = Field(
        default_factory=list,
    )


# --------------------------------------------------------------------------- #
# User Schemas
# --------------------------------------------------------------------------- #
class UserBase(BaseModel):
    email: EmailStr = Field(
        ...,
        description="Enterprise user email",
    )

    full_name: Optional[str] = Field(
        default=None,
        max_length=150,
    )

    is_active: bool = Field(default=True)
    is_superuser: bool = Field(default=False)


class UserCreate(UserBase):
    password: str = Field(
        ...,
        min_length=8,
        max_length=128,
        description="Minimum 8 characters",
    )


class UserUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: Optional[EmailStr] = None

    full_name: Optional[str] = Field(
        default=None,
        max_length=150,
    )

    password: Optional[str] = Field(
        default=None,
        min_length=8,
        max_length=128,
    )

    is_active: Optional[bool] = None
    is_superuser: Optional[bool] = None


class UserResponse(UserBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
    updated_at: datetime
    last_login: Optional[datetime] = None

    roles: List[RoleResponse] = Field(
        default_factory=list,
    )


class UserPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: EmailStr
    full_name: Optional[str] = None

    is_active: bool
    is_superuser: bool


class UserAdmin(UserResponse):
    """Extended admin-facing user schema."""
    pass


# --------------------------------------------------------------------------- #
# Authentication Schemas
# --------------------------------------------------------------------------- #
class LoginRequest(BaseModel):
    email: EmailStr

    password: str = Field(
        ...,
        min_length=1,
    )


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenRefreshRequest(BaseModel):
    refresh_token: str


class TokenPayload(BaseModel):
    sub: str
    type: str
    role: Optional[str] = None
    exp: Optional[int] = None


class PasswordChangeRequest(BaseModel):
    current_password: str

    new_password: str = Field(
        ...,
        min_length=8,
        max_length=128,
    )


class PasswordResetRequest(BaseModel):
    email: EmailStr
    reset_token: Optional[str] = None


# --------------------------------------------------------------------------- #
# Schema Rebuilds
# --------------------------------------------------------------------------- #
RoleResponse.model_rebuild()
