"""
VALERON OS — Agent, Capability & Execution Log Models
Phase 4: Backend + AI Orchestration Systems

Multi-agent orchestration support: agent registry, capability mapping,
and execution audit trail for real-time monitoring dashboards.
"""

import enum
from datetime import datetime
from typing import List, Optional

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, UUIDMixin, TimestampMixin, SerialisationMixin


# --------------------------------------------------------------------------- #
# Enums
# --------------------------------------------------------------------------- #
class AgentStatus(str, enum.Enum):
    ACTIVE = "active"
    IDLE = "idle"
    PROCESSING = "processing"
    ERROR = "error"
    OFFLINE = "offline"


class AgentRole(str, enum.Enum):
    ARIA = "aria"           # Strategy Orchestrator
    NEXUS = "nexus"         # Revenue Intelligence
    SENTINEL = "sentinel"   # Compliance Guardian
    FORGE = "forge"         # Workflow Automation
    VAULT = "vault"         # Decision Governance


class ExecutionStatus(str, enum.Enum):
    SUCCESS = "success"
    FAILED = "failed"
    SKIPPED = "skipped"


# --------------------------------------------------------------------------- #
# Agent
# --------------------------------------------------------------------------- #
class Agent(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "agent"

    name: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        index=True,
        nullable=False,
    )

    role: Mapped[AgentRole] = mapped_column(nullable=False)

    status: Mapped[AgentStatus] = mapped_column(
        default=AgentStatus.IDLE,
        nullable=False,
        index=True,
    )

    # ------------------------------------------------------------------ #
    # Health / Monitoring
    # ------------------------------------------------------------------ #
    current_load: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )

    active_connections: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    avg_response_time_ms: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )

    # ------------------------------------------------------------------ #
    # Task Counters
    # ------------------------------------------------------------------ #
    delegated_tasks: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    completed_tasks: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    failed_tasks: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    # ------------------------------------------------------------------ #
    # Constitutional Governance
    # ------------------------------------------------------------------ #
    constitution_score: Mapped[float] = mapped_column(
        Float,
        default=100.0,
        nullable=False,
    )

    # ------------------------------------------------------------------ #
    # Activity Tracking
    # ------------------------------------------------------------------ #
    last_active_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    # ------------------------------------------------------------------ #
    # Relationships
    # ------------------------------------------------------------------ #
    capabilities: Mapped[List["AgentCapability"]] = relationship(
        back_populates="agent",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    execution_logs: Mapped[List["AgentExecutionLog"]] = relationship(
        back_populates="agent",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    # Task relationships
    assigned_tasks: Mapped[List["AutonomousTask"]] = relationship(
        back_populates="assigned_agent",
        lazy="selectin",
    )

    task_assignments: Mapped[List["TaskAssignment"]] = relationship(
        back_populates="agent",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<Agent {self.name} [{self.role.value}]>"


# --------------------------------------------------------------------------- #
# Agent Capability
# --------------------------------------------------------------------------- #
class AgentCapability(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "agent_capability"

    agent_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    proficiency_score: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )

    # Relationships
    agent: Mapped["Agent"] = relationship(
        back_populates="capabilities",
    )

    def __repr__(self) -> str:
        return f"<AgentCapability {self.name} (agent={self.agent_id})>"


# --------------------------------------------------------------------------- #
# Agent Execution Log
# --------------------------------------------------------------------------- #
class AgentExecutionLog(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "agent_execution_log"

    agent_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    action: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    status: Mapped[ExecutionStatus] = mapped_column(
        nullable=False,
    )

    duration_ms: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )

    details: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    # Optional task reference
    task_id: Mapped[Optional[str]] = mapped_column(
        String,
        nullable=True,
        index=True,
    )

    # Relationships
    agent: Mapped["Agent"] = relationship(
        back_populates="execution_logs",
    )

    def __repr__(self) -> str:
        return f"<ExecutionLog {self.action} [{self.status.value}]>"
