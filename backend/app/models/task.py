"""
VALERON OS — Task, Assignment & Execution Event Models
Phase 4: Backend + AI Orchestration Systems

Autonomous task lifecycle, agent assignment, and execution audit trail.
Compatible with multi-agent orchestration, real‑time dashboards, and workflow engines.
"""

import enum
from datetime import datetime
from typing import List, Optional

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, UUIDMixin, TimestampMixin, SerialisationMixin


# --------------------------------------------------------------------------- #
# Enums
# --------------------------------------------------------------------------- #
class TaskStatus(str, enum.Enum):
    EXECUTING = "executing"
    VALIDATING = "validating"
    STAGED = "staged"
    COMPLETED = "completed"
    BLOCKED = "blocked"
    FAILED = "failed"


class TaskPriority(str, enum.Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class TaskCategory(str, enum.Enum):
    REVENUE = "revenue"
    COMPLIANCE = "compliance"
    OPERATIONS = "operations"
    STRATEGY = "strategy"


class AssignmentStatus(str, enum.Enum):
    ASSIGNED = "assigned"
    ACCEPTED = "accepted"
    DECLINED = "declined"
    HANDED_OFF = "handed_off"


class ExecutionEventType(str, enum.Enum):
    STARTED = "started"
    PROGRESS = "progress"
    VALIDATION = "validation"
    COMPLETED = "completed"
    ERROR = "error"
    RETRY = "retry"


# --------------------------------------------------------------------------- #
# AutonomousTask
# --------------------------------------------------------------------------- #
class AutonomousTask(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "autonomous_task"

    title: Mapped[str] = mapped_column(String(300), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    priority: Mapped[TaskPriority] = mapped_column(
        default=TaskPriority.MEDIUM, nullable=False, index=True
    )
    status: Mapped[TaskStatus] = mapped_column(
        default=TaskStatus.STAGED, nullable=False, index=True
    )
    category: Mapped[TaskCategory] = mapped_column(nullable=False, index=True)

    progress: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    estimated_completion_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    # Orchestration
    assigned_agent_id: Mapped[Optional[str]] = mapped_column(
        String, ForeignKey("agent.id", ondelete="SET NULL"), index=True, nullable=True
    )
    delegate_chain: Mapped[Optional[List[str]]] = mapped_column(
        JSONB, nullable=True
    )  # ordered list of agent ids through which the task passed

    # Relationships
    assigned_agent: Mapped[Optional["Agent"]] = relationship(
        back_populates="assigned_tasks", lazy="selectin"
    )
    assignments: Mapped[List["TaskAssignment"]] = relationship(
        back_populates="task", cascade="all, delete-orphan", lazy="selectin"
    )
    execution_events: Mapped[List["TaskExecutionEvent"]] = relationship(
        back_populates="task", cascade="all, delete-orphan", lazy="selectin"
    )

    # Dependencies & constitutional flags
    depends_on: Mapped[Optional[List[str]]] = mapped_column(JSONB, nullable=True)
    constitutional_flags: Mapped[Optional[List[str]]] = mapped_column(JSONB, nullable=True)

    def __repr__(self) -> str:
        return f"<AutonomousTask {self.title} [{self.status.value}]>"


# --------------------------------------------------------------------------- #
# TaskAssignment
# --------------------------------------------------------------------------- #
class TaskAssignment(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "task_assignment"

    task_id: Mapped[str] = mapped_column(
        String, ForeignKey("autonomous_task.id", ondelete="CASCADE"), nullable=False, index=True
    )
    agent_id: Mapped[str] = mapped_column(
        String, ForeignKey("agent.id", ondelete="CASCADE"), nullable=False, index=True
    )
    status: Mapped[AssignmentStatus] = mapped_column(
        default=AssignmentStatus.ASSIGNED, nullable=False
    )
    reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Relationships
    task: Mapped["AutonomousTask"] = relationship(back_populates="assignments")
    agent: Mapped["Agent"] = relationship(back_populates="task_assignments")

    def __repr__(self) -> str:
        return f"<TaskAssignment {self.id} task={self.task_id} agent={self.agent_id}>"


# --------------------------------------------------------------------------- #
# TaskExecutionEvent
# --------------------------------------------------------------------------- #
class TaskExecutionEvent(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "task_execution_event"

    task_id: Mapped[str] = mapped_column(
        String, ForeignKey("autonomous_task.id", ondelete="CASCADE"), nullable=False, index=True
    )
    agent_id: Mapped[Optional[str]] = mapped_column(
        String, ForeignKey("agent.id", ondelete="SET NULL"), nullable=True, index=True
    )
    event_type: Mapped[ExecutionEventType] = mapped_column(nullable=False)
    progress_delta: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    metadata_: Mapped[Optional[dict]] = mapped_column("metadata", JSONB, nullable=True)
    message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Relationships
    task: Mapped["AutonomousTask"] = relationship(back_populates="execution_events")

    def __repr__(self) -> str:
        return f"<TaskExecutionEvent {self.id} [{self.event_type.value}]>"
