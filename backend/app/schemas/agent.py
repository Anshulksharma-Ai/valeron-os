"""
VALERON OS — Pydantic Schemas: Agent, Capability & Execution Log
Phase 4: Backend + AI Orchestration Systems

Founder: Anshul Kumar Sharma
Brand: Valeron Group
Instagram: @anshulksharma.lux
Email: valerongroupindia@gmail.com

Enterprise agent schemas for FastAPI, dashboards, and realtime WebSocket payloads.
"""

from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.agent import (
    AgentRole,
    AgentStatus,
    ExecutionStatus,
)


# --------------------------------------------------------------------------- #
# Capability Schemas
# --------------------------------------------------------------------------- #
class AgentCapabilityBase(BaseModel):
    name: str = Field(
        ...,
        max_length=150,
    )

    description: Optional[str] = None

    proficiency_score: float = Field(
        default=0.0,
        ge=0,
        le=100.0,
    )


class AgentCapabilityCreate(AgentCapabilityBase):
    """Capability registration schema."""
    pass


class AgentCapabilityResponse(AgentCapabilityBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    agent_id: UUID

    created_at: datetime
    updated_at: datetime


# --------------------------------------------------------------------------- #
# Execution Log Schemas
# --------------------------------------------------------------------------- #
class AgentExecutionLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    agent_id: UUID

    action: str
    status: ExecutionStatus

    duration_ms: float
    details: Optional[str] = None

    task_id: Optional[UUID] = None

    created_at: datetime


# --------------------------------------------------------------------------- #
# Agent Base Schemas
# --------------------------------------------------------------------------- #
class AgentBase(BaseModel):
    name: str = Field(
        ...,
        max_length=100,
        description="Unique agent identifier name",
    )

    role: AgentRole


class AgentCreate(AgentBase):
    capabilities: Optional[List[AgentCapabilityCreate]] = Field(
        default_factory=list,
        description="Initial capabilities to register",
    )


class AgentUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: Optional[str] = Field(
        default=None,
        max_length=100,
    )

    status: Optional[AgentStatus] = None

    current_load: Optional[float] = Field(
        default=None,
        ge=0,
        le=100,
    )

    constitution_score: Optional[float] = Field(
        default=None,
        ge=0,
        le=100,
    )

    avg_response_time_ms: Optional[float] = None
    active_connections: Optional[int] = None

    delegated_tasks: Optional[int] = None
    completed_tasks: Optional[int] = None
    failed_tasks: Optional[int] = None


# --------------------------------------------------------------------------- #
# Agent Response Schemas
# --------------------------------------------------------------------------- #
class AgentResponse(AgentBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID

    status: AgentStatus

    current_load: float
    active_connections: int
    avg_response_time_ms: float

    delegated_tasks: int
    completed_tasks: int
    failed_tasks: int

    constitution_score: float

    last_active_at: Optional[datetime] = None

    created_at: datetime
    updated_at: datetime

    capabilities: List[AgentCapabilityResponse] = Field(
        default_factory=list,
    )

    execution_logs: List[AgentExecutionLogResponse] = Field(
        default_factory=list,
        description="Recent execution logs (truncated in high-volume responses)",
    )


class AgentPublicResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str

    role: AgentRole
    status: AgentStatus


class AgentHealthResponse(BaseModel):
    """Lightweight health snapshot for dashboards."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str

    role: AgentRole
    status: AgentStatus

    current_load: float
    avg_response_time_ms: float

    constitution_score: float
    active_connections: int

    last_active_at: Optional[datetime] = None


class AgentMetricsResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    agent_id: UUID

    delegated_tasks: int
    completed_tasks: int
    failed_tasks: int

    current_load: float
    avg_response_time_ms: float

    constitution_score: float
    active_connections: int


# --------------------------------------------------------------------------- #
# Realtime / WebSocket Payload Schemas
# --------------------------------------------------------------------------- #
class AgentRealtimeStatusPayload(BaseModel):
    """High-frequency realtime WebSocket payload."""

    model_config = ConfigDict(extra="forbid")

    id: UUID
    name: str

    status: AgentStatus

    current_load: float
    active_connections: int

    last_active_at: Optional[datetime] = None

    timestamp: datetime


# --------------------------------------------------------------------------- #
# Schema Rebuild Safety
# --------------------------------------------------------------------------- #
AgentResponse.model_rebuild()
