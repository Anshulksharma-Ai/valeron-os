"""
VALERON OS — Decision, Reasoning, Violation & Approval Models
Phase 4: Backend + AI Orchestration Systems

Enterprise-grade decision audit trail with explainable AI reasoning,
constitutional governance, and human-in-the-loop approval support.
"""

import enum
from datetime import datetime, timezone
from typing import List, Optional

from sqlalchemy import (
    Boolean,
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
class DecisionType(str, enum.Enum):
    APPROVAL = "approval"
    DENIAL = "denial"
    ESCALATION = "escalation"
    DELEGATION = "delegation"
    MODIFICATION = "modification"
    VALIDATION = "validation"


class DecisionOutcome(str, enum.Enum):
    EXECUTED = "executed"
    REJECTED = "rejected"
    PENDING = "pending"
    OVERRIDDEN = "overridden"
    EXPIRED = "expired"


class DecisionPriority(str, enum.Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class ViolationSeverity(str, enum.Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class ApprovalStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    DENIED = "denied"
    EXPIRED = "expired"


# --------------------------------------------------------------------------- #
# Decision Log
# --------------------------------------------------------------------------- #
class DecisionLog(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "decision_log"

    __table_args__ = (
        Index(
            "ix_decision_outcome_priority",
            "outcome",
            "priority",
        ),
    )

    # ------------------------------------------------------------------ #
    # Who made the decision
    # ------------------------------------------------------------------ #
    agent_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    # ------------------------------------------------------------------ #
    # Core Decision Attributes
    # ------------------------------------------------------------------ #
    decision_type: Mapped[DecisionType] = mapped_column(
        nullable=False,
        index=True,
    )

    outcome: Mapped[DecisionOutcome] = mapped_column(
        default=DecisionOutcome.PENDING,
        nullable=False,
        index=True,
    )

    priority: Mapped[DecisionPriority] = mapped_column(
        default=DecisionPriority.MEDIUM,
        nullable=False,
    )

    title: Mapped[str] = mapped_column(
        String(300),
        nullable=False,
    )

    summary: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    confidence_score: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )

    constitutional_compliant: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )

    override_authorized: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    # ------------------------------------------------------------------ #
    # Contextual Links
    # ------------------------------------------------------------------ #
    related_task_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("autonomous_task.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    workflow_instance_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("workflow_instance.id", ondelete="SET NULL"),
        nullable=True,
    )

    # ------------------------------------------------------------------ #
    # Flexible Metadata
    # ------------------------------------------------------------------ #
    metadata_: Mapped[Optional[dict]] = mapped_column(
        "metadata",
        JSONB,
        nullable=True,
    )

    # ------------------------------------------------------------------ #
    # Relationships
    # ------------------------------------------------------------------ #
    agent: Mapped[Optional["Agent"]] = relationship(
        foreign_keys=[agent_id],
        lazy="selectin",
    )

    reasoning_traces: Mapped[List["ReasoningTrace"]] = relationship(
        back_populates="decision",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    violations: Mapped[List["ConstitutionalViolation"]] = relationship(
        back_populates="decision",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    approval_checkpoints: Mapped[List["ApprovalCheckpoint"]] = relationship(
        back_populates="decision",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<DecisionLog {self.title} [{self.outcome.value}]>"


# --------------------------------------------------------------------------- #
# Reasoning Trace
# --------------------------------------------------------------------------- #
class ReasoningTrace(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "reasoning_trace"

    decision_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("decision_log.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    step_order: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    confidence_score: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )

    constitutional_rule: Mapped[Optional[str]] = mapped_column(
        String(200),
        nullable=True,
    )

    evidence_source: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True,
    )

    # ------------------------------------------------------------------ #
    # Relationships
    # ------------------------------------------------------------------ #
    decision: Mapped["DecisionLog"] = relationship(
        back_populates="reasoning_traces",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<ReasoningTrace step={self.step_order} "
            f"decision={self.decision_id}>"
        )


# --------------------------------------------------------------------------- #
# Constitutional Violation
# --------------------------------------------------------------------------- #
class ConstitutionalViolation(
    Base,
    UUIDMixin,
    TimestampMixin,
    SerialisationMixin,
):
    __tablename__ = "constitutional_violation"

    decision_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("decision_log.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    rule_name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    severity: Mapped[ViolationSeverity] = mapped_column(
        default=ViolationSeverity.MEDIUM,
        nullable=False,
    )

    resolved: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    resolved_by_agent_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="SET NULL"),
        nullable=True,
    )

    resolution_note: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    # ------------------------------------------------------------------ #
    # Relationships
    # ------------------------------------------------------------------ #
    decision: Mapped["DecisionLog"] = relationship(
        back_populates="violations",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<ConstitutionalViolation "
            f"{self.rule_name} [{self.severity.value}]>"
        )


# --------------------------------------------------------------------------- #
# Approval Checkpoint
# --------------------------------------------------------------------------- #
class ApprovalCheckpoint(
    Base,
    UUIDMixin,
    TimestampMixin,
    SerialisationMixin,
):
    __tablename__ = "approval_checkpoint"

    decision_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("decision_log.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    approver_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("user.id", ondelete="SET NULL"),
        nullable=True,
    )

    status: Mapped[ApprovalStatus] = mapped_column(
        default=ApprovalStatus.PENDING,
        nullable=False,
        index=True,
    )

    requested_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    responded_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    comments: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    # ------------------------------------------------------------------ #
    # Relationships
    # ------------------------------------------------------------------ #
    decision: Mapped["DecisionLog"] = relationship(
        back_populates="approval_checkpoints",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<ApprovalCheckpoint {self.id} [{self.status.value}]>"
