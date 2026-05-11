"""
VALERON OS — Workflow Models
Phase 4: Backend + AI Orchestration Systems

LangGraph-compatible enterprise workflow definitions, instances, and execution audit.
Supports branching, retries, escalation, multi-agent orchestration, and real-time monitoring.
"""

import enum
from datetime import datetime
from typing import List, Optional

from sqlalchemy import (
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    Index,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import (
    Base,
    UUIDMixin,
    TimestampMixin,
    SerialisationMixin,
)


# --------------------------------------------------------------------------- #
# Enums
# --------------------------------------------------------------------------- #
class WorkflowStatus(str, enum.Enum):
    DRAFT = "draft"
    ACTIVE = "active"
    PAUSED = "paused"
    TESTING = "testing"
    PUBLISHED = "published"


class NodeType(str, enum.Enum):
    TRIGGER = "trigger"
    ACTION = "action"
    CONDITION = "condition"
    APPROVAL = "approval"
    NOTIFICATION = "notification"
    INTEGRATION = "integration"


class NodeExecutionStatus(str, enum.Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    SKIPPED = "skipped"
    WAITING_APPROVAL = "waiting_approval"


class InstanceStatus(str, enum.Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    PAUSED = "paused"
    CANCELLED = "cancelled"


# --------------------------------------------------------------------------- #
# Workflow Definition
# --------------------------------------------------------------------------- #
class WorkflowDefinition(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "workflow_definition"

    title: Mapped[str] = mapped_column(
        String(300),
        nullable=False,
    )

    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    status: Mapped[WorkflowStatus] = mapped_column(
        default=WorkflowStatus.DRAFT,
        nullable=False,
        index=True,
    )

    category: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
        index=True,
    )

    # ------------------------------------------------------------------ #
    # Relationships
    # ------------------------------------------------------------------ #
    nodes: Mapped[List["WorkflowNode"]] = relationship(
        back_populates="workflow",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    edges: Mapped[List["WorkflowEdge"]] = relationship(
        back_populates="workflow",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    instances: Mapped[List["WorkflowInstance"]] = relationship(
        back_populates="definition",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<WorkflowDefinition {self.title} [{self.status.value}]>"


# --------------------------------------------------------------------------- #
# Workflow Node
# --------------------------------------------------------------------------- #
class WorkflowNode(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "workflow_node"

    workflow_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("workflow_definition.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    type: Mapped[NodeType] = mapped_column(
        nullable=False,
    )

    label: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    config: Mapped[Optional[dict]] = mapped_column(
        "config",
        JSONB,
        nullable=True,
    )

    position_x: Mapped[float] = mapped_column(
        Float,
        default=0.0,
    )

    position_y: Mapped[float] = mapped_column(
        Float,
        default=0.0,
    )

    assigned_agent: Mapped[Optional[str]] = mapped_column(
        String,
        nullable=True,
    )

    is_start: Mapped[bool] = mapped_column(
        default=False,
    )

    is_end: Mapped[bool] = mapped_column(
        default=False,
    )

    # ------------------------------------------------------------------ #
    # Relationships
    # ------------------------------------------------------------------ #
    workflow: Mapped["WorkflowDefinition"] = relationship(
        back_populates="nodes",
    )

    outgoing_edges: Mapped[List["WorkflowEdge"]] = relationship(
        back_populates="source_node",
        foreign_keys="WorkflowEdge.source_node_id",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    incoming_edges: Mapped[List["WorkflowEdge"]] = relationship(
        back_populates="target_node",
        foreign_keys="WorkflowEdge.target_node_id",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<WorkflowNode {self.label} [{self.type.value}]>"


# --------------------------------------------------------------------------- #
# Workflow Edge
# --------------------------------------------------------------------------- #
class WorkflowEdge(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "workflow_edge"

    workflow_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("workflow_definition.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    source_node_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("workflow_node.id", ondelete="CASCADE"),
        nullable=False,
    )

    target_node_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("workflow_node.id", ondelete="CASCADE"),
        nullable=False,
    )

    condition: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    label: Mapped[Optional[str]] = mapped_column(
        String(200),
        nullable=True,
    )

    # ------------------------------------------------------------------ #
    # Relationships
    # ------------------------------------------------------------------ #
    workflow: Mapped["WorkflowDefinition"] = relationship(
        back_populates="edges",
    )

    source_node: Mapped["WorkflowNode"] = relationship(
        back_populates="outgoing_edges",
        foreign_keys=[source_node_id],
    )

    target_node: Mapped["WorkflowNode"] = relationship(
        back_populates="incoming_edges",
        foreign_keys=[target_node_id],
    )

    def __repr__(self) -> str:
        return f"<WorkflowEdge {self.source_node_id} -> {self.target_node_id}>"


# --------------------------------------------------------------------------- #
# Workflow Instance
# --------------------------------------------------------------------------- #
class WorkflowInstance(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "workflow_instance"

    definition_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("workflow_definition.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    status: Mapped[InstanceStatus] = mapped_column(
        default=InstanceStatus.PENDING,
        nullable=False,
        index=True,
    )

    current_node_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("workflow_node.id", ondelete="SET NULL"),
        nullable=True,
    )

    context: Mapped[Optional[dict]] = mapped_column(
        "context",
        JSONB,
        nullable=True,
    )

    started_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    completed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    retry_count: Mapped[int] = mapped_column(
        Integer,
        default=0,
    )

    max_retries: Mapped[int] = mapped_column(
        Integer,
        default=3,
    )

    # ------------------------------------------------------------------ #
    # Relationships
    # ------------------------------------------------------------------ #
    definition: Mapped["WorkflowDefinition"] = relationship(
        back_populates="instances",
    )

    current_node: Mapped[Optional["WorkflowNode"]] = relationship(
        foreign_keys=[current_node_id],
    )

    execution_logs: Mapped[List["WorkflowExecutionLog"]] = relationship(
        back_populates="instance",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<WorkflowInstance {self.id} [{self.status.value}]>"


# --------------------------------------------------------------------------- #
# Workflow Execution Log
# --------------------------------------------------------------------------- #
class WorkflowExecutionLog(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "workflow_execution_log"

    __table_args__ = (
        Index(
            "ix_workflow_execution_instance_status",
            "instance_id",
            "status",
        ),
    )

    instance_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("workflow_instance.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    node_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("workflow_node.id", ondelete="SET NULL"),
        nullable=True,
    )

    agent_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="SET NULL"),
        nullable=True,
    )

    status: Mapped[NodeExecutionStatus] = mapped_column(
        nullable=False,
    )

    input_data: Mapped[Optional[dict]] = mapped_column(
        "input_data",
        JSONB,
        nullable=True,
    )

    output_data: Mapped[Optional[dict]] = mapped_column(
        "output_data",
        JSONB,
        nullable=True,
    )

    error_message: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    duration_ms: Mapped[Optional[float]] = mapped_column(
        Float,
        nullable=True,
    )

    constitutional_flags: Mapped[Optional[List[str]]] = mapped_column(
        JSONB,
        nullable=True,
    )

    # ------------------------------------------------------------------ #
    # Relationships
    # ------------------------------------------------------------------ #
    instance: Mapped["WorkflowInstance"] = relationship(
        back_populates="execution_logs",
    )

    def __repr__(self) -> str:
        return f"<WorkflowExecutionLog {self.id} [{self.status.value}]>"
