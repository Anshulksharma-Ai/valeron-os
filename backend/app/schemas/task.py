"""
VALERON OS — Pydantic Schemas: Task, Assignment & Execution Event
Phase 4: Backend + AI Orchestration Systems

Founder: Anshul Kumar Sharma
Brand: Valeron Group
Instagram: @anshulksharma.lux
Email: valerongroupindia@gmail.com

Enterprise task schemas for FastAPI, dashboards, orchestration engines,
and realtime WebSocket updates.
"""

from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)

from app.models.task import (
    AssignmentStatus,
    ExecutionEventType,
    TaskCategory,
    TaskPriority,
    TaskStatus,
)


# --------------------------------------------------------------------------- #
# Task Assignment Schemas
# --------------------------------------------------------------------------- #
class TaskAssignmentBase(BaseModel):
    agent_id: UUID = Field(
        ...,
        description="UUID of the assigned agent",
    )

    reason: Optional[str] = Field(
        default=None,
        description="Reason for assignment",
    )


class TaskAssignmentCreate(TaskAssignmentBase):
    """Schema for creating task assignments."""
    pass


class TaskAssignmentResponse(TaskAssignmentBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    task_id: UUID

    status: AssignmentStatus

    created_at: datetime
    updated_at: datetime


# --------------------------------------------------------------------------- #
# Task Execution Event Schemas
# --------------------------------------------------------------------------- #
class TaskExecutionEventBase(BaseModel):
    agent_id: Optional[UUID] = None

    event_type: ExecutionEventType

    progress_delta: Optional[float] = Field(
        default=None,
        ge=0,
        le=100,
    )

    message: Optional[str] = None

    metadata_: Optional[dict] = Field(
        default=None,
        alias="metadata",
    )


class TaskExecutionEventResponse(TaskExecutionEventBase):
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
    )

    id: UUID
    task_id: UUID

    created_at: datetime


# --------------------------------------------------------------------------- #
# Task Base Schemas
# --------------------------------------------------------------------------- #
class TaskBase(BaseModel):
    title: str = Field(
        ...,
        max_length=300,
    )

    description: Optional[str] = None

    category: TaskCategory

    priority: TaskPriority = Field(
        default=TaskPriority.MEDIUM,
    )


class TaskCreate(TaskBase):
    assigned_agent_id: Optional[UUID] = None

    depends_on: Optional[List[UUID]] = Field(
        default_factory=list,
        description="Task dependencies",
    )

    constitutional_flags: Optional[List[str]] = Field(
        default_factory=list,
        description="Constitutional rules applied to task",
    )


class TaskUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: Optional[str] = Field(
        default=None,
        max_length=300,
    )

    description: Optional[str] = None

    category: Optional[TaskCategory] = None
    priority: Optional[TaskPriority] = None
    status: Optional[TaskStatus] = None

    assigned_agent_id: Optional[UUID] = None

    progress: Optional[float] = Field(
        default=None,
        ge=0,
        le=100,
    )

    estimated_completion_at: Optional[datetime] = None

    depends_on: Optional[List[UUID]] = None

    constitutional_flags: Optional[List[str]] = None

    delegate_chain: Optional[List[UUID]] = None

    @field_validator("progress")
    @classmethod
    def validate_progress(
        cls,
        value: Optional[float],
    ) -> Optional[float]:
        if value is not None and (value < 0 or value > 100):
            raise ValueError(
                "progress must be between 0 and 100",
            )
        return value


# --------------------------------------------------------------------------- #
# Progress / Event Payload Schemas
# --------------------------------------------------------------------------- #
class TaskProgressUpdate(BaseModel):
    """Lightweight progress update payload."""

    model_config = ConfigDict(extra="forbid")

    progress: float = Field(
        ...,
        ge=0,
        le=100,
    )

    message: Optional[str] = None

    event_type: ExecutionEventType = (
        ExecutionEventType.PROGRESS
    )


class TaskEventPayload(BaseModel):
    """Realtime execution event payload."""

    model_config = ConfigDict(extra="forbid")

    task_id: UUID

    event_type: ExecutionEventType

    message: Optional[str] = None

    progress: Optional[float] = Field(
        default=None,
        ge=0,
        le=100,
    )

    timestamp: datetime


# --------------------------------------------------------------------------- #
# Task Response Schemas
# --------------------------------------------------------------------------- #
class TaskResponse(TaskBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID

    status: TaskStatus

    progress: float

    estimated_completion_at: Optional[datetime] = None

    assigned_agent_id: Optional[UUID] = None

    delegate_chain: Optional[List[UUID]] = None

    depends_on: Optional[List[UUID]] = None

    constitutional_flags: Optional[List[str]] = None

    created_at: datetime
    updated_at: datetime

    assignments: List[TaskAssignmentResponse] = Field(
        default_factory=list,
        description="Task assignment history",
    )

    execution_events: List[
        TaskExecutionEventResponse
    ] = Field(
        default_factory=list,
        description="Recent execution lifecycle events",
    )


class TaskPublic(BaseModel):
    """Public-safe task summary."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID

    title: str

    category: TaskCategory
    priority: TaskPriority
    status: TaskStatus

    progress: float

    estimated_completion_at: Optional[
        datetime
    ] = None

    assigned_agent_id: Optional[UUID] = None

    created_at: datetime


# --------------------------------------------------------------------------- #
# Metrics / Filter Schemas
# --------------------------------------------------------------------------- #
class TaskMetrics(BaseModel):
    """Aggregated task metrics."""

    total: int

    by_status: dict[TaskStatus, int] = Field(
        default_factory=dict,
    )

    by_priority: dict[TaskPriority, int] = Field(
        default_factory=dict,
    )

    average_progress: float = Field(
        default=0.0,
        ge=0,
        le=100,
    )


class TaskFilters(BaseModel):
    """Task query filtering schema."""

    model_config = ConfigDict(extra="forbid")

    status: Optional[TaskStatus] = None

    priority: Optional[TaskPriority] = None

    category: Optional[TaskCategory] = None

    assigned_agent_id: Optional[UUID] = None

    search: Optional[str] = Field(
        default=None,
        description="Search title or description",
    )


# --------------------------------------------------------------------------- #
# Realtime WebSocket Payloads
# --------------------------------------------------------------------------- #
class TaskRealtimePayload(BaseModel):
    """Realtime WebSocket task payload."""

    model_config = ConfigDict(extra="forbid")

    id: UUID

    title: str

    status: TaskStatus

    progress: float

    priority: TaskPriority

    assigned_agent_id: Optional[UUID] = None

    updated_at: datetime

    timestamp: datetime


# --------------------------------------------------------------------------- #
# Schema Rebuild Safety
# --------------------------------------------------------------------------- #
TaskResponse.model_rebuild()
