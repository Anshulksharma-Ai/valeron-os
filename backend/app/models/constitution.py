"""
VALERON OS — Constitutional Governance Models
Phase 4: Backend + AI Orchestration Systems

Enterprise constitutional rule engine with policy management, violation logging,
governance audit, override workflows, and compliance checkpoints.
"""

import enum
from datetime import datetime, timezone
from typing import List, Optional

from sqlalchemy import (
    Boolean,
    DateTime,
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
class RuleSeverity(str, enum.Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class RuleStatus(str, enum.Enum):
    ACTIVE = "active"
    DRAFT = "draft"
    DEPRECATED = "deprecated"


class PolicyStatus(str, enum.Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    DRAFT = "draft"


class OverrideStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    DENIED = "denied"
    CANCELLED = "cancelled"


class OverrideApprovalStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class ComplianceResult(str, enum.Enum):
    PASS = "pass"
    FAIL = "fail"
    WARNING = "warning"


# --------------------------------------------------------------------------- #
# ConstitutionalRule
# --------------------------------------------------------------------------- #
class ConstitutionalRule(
    Base,
    UUIDMixin,
    TimestampMixin,
    SerialisationMixin,
):
    __tablename__ = "constitutional_rule"

    __table_args__ = (
        Index(
            "ix_constitution_rule_category_status",
            "category",
            "status",
        ),
    )

    name: Mapped[str] = mapped_column(
        String(200),
        unique=True,
        nullable=False,
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    category: Mapped[str] = mapped_column(
        String(100),
        index=True,
        nullable=False,
    )

    severity: Mapped[RuleSeverity] = mapped_column(
        default=RuleSeverity.MEDIUM,
        nullable=False,
    )

    status: Mapped[RuleStatus] = mapped_column(
        default=RuleStatus.ACTIVE,
        nullable=False,
        index=True,
    )

    rule_content: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    version: Mapped[str] = mapped_column(
        String(50),
        default="1.0",
        nullable=False,
    )

    policy_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey(
            "constitutional_policy.id",
            ondelete="SET NULL",
        ),
        nullable=True,
    )

    # Relationships
    policy: Mapped[Optional["ConstitutionalPolicy"]] = relationship(
        back_populates="rules",
        lazy="selectin",
    )

    violations: Mapped[List["ConstitutionalViolationLog"]] = relationship(
        back_populates="rule",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<ConstitutionalRule "
            f"{self.name} "
            f"v{self.version}>"
        )


# --------------------------------------------------------------------------- #
# ConstitutionalPolicy
# --------------------------------------------------------------------------- #
class ConstitutionalPolicy(
    Base,
    UUIDMixin,
    TimestampMixin,
    SerialisationMixin,
):
    __tablename__ = "constitutional_policy"

    name: Mapped[str] = mapped_column(
        String(200),
        unique=True,
        nullable=False,
    )

    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    status: Mapped[PolicyStatus] = mapped_column(
        default=PolicyStatus.DRAFT,
        nullable=False,
        index=True,
    )

    version: Mapped[str] = mapped_column(
        String(50),
        default="1.0",
        nullable=False,
    )

    issued_by: Mapped[Optional[str]] = mapped_column(
        String(200),
        nullable=True,
    )

    # Relationships
    rules: Mapped[List["ConstitutionalRule"]] = relationship(
        back_populates="policy",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<ConstitutionalPolicy {self.name}>"


# --------------------------------------------------------------------------- #
# ConstitutionalViolationLog
# --------------------------------------------------------------------------- #
class ConstitutionalViolationLog(
    Base,
    UUIDMixin,
    TimestampMixin,
    SerialisationMixin,
):
    __tablename__ = "constitutional_violation_log"

    __table_args__ = (
        Index(
            "ix_violation_severity_resolved",
            "severity",
            "resolved",
        ),
    )

    rule_id: Mapped[str] = mapped_column(
        String,
        ForeignKey(
            "constitutional_rule.id",
            ondelete="CASCADE",
        ),
        nullable=False,
        index=True,
    )

    violation_type: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    severity: Mapped[RuleSeverity] = mapped_column(
        default=RuleSeverity.MEDIUM,
        nullable=False,
    )

    detected_by_agent_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="SET NULL"),
        nullable=True,
    )

    task_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey(
            "autonomous_task.id",
            ondelete="SET NULL",
        ),
        nullable=True,
    )

    workflow_instance_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey(
            "workflow_instance.id",
            ondelete="SET NULL",
        ),
        nullable=True,
    )

    decision_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey(
            "decision_log.id",
            ondelete="SET NULL",
        ),
        nullable=True,
    )

    resolved: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    resolved_by_user_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("user.id", ondelete="SET NULL"),
        nullable=True,
    )

    resolution_note: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    resolved_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    # Relationships
    rule: Mapped["ConstitutionalRule"] = relationship(
        back_populates="violations",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<ConstitutionalViolationLog "
            f"{self.violation_type} "
            f"[{'resolved' if self.resolved else 'open'}]>"
        )


# --------------------------------------------------------------------------- #
# GovernanceAuditEntry
# --------------------------------------------------------------------------- #
class GovernanceAuditEntry(
    Base,
    UUIDMixin,
    TimestampMixin,
    SerialisationMixin,
):
    __tablename__ = "governance_audit_entry"

    __table_args__ = (
        Index(
            "ix_governance_actor_action",
            "actor_type",
            "action",
        ),
    )

    actor_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    actor_id: Mapped[Optional[str]] = mapped_column(
        String,
        nullable=True,
    )

    action: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    entity_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    entity_id: Mapped[Optional[str]] = mapped_column(
        String,
        nullable=True,
    )

    details: Mapped[Optional[dict]] = mapped_column(
        JSONB,
        nullable=True,
    )

    outcome: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
    )

    rule_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey(
            "constitutional_rule.id",
            ondelete="SET NULL",
        ),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self) -> str:
        return (
            f"<GovernanceAuditEntry "
            f"{self.action} "
            f"by {self.actor_type}:{self.actor_id}>"
        )


# --------------------------------------------------------------------------- #
# OverrideRequest
# --------------------------------------------------------------------------- #
class OverrideRequest(
    Base,
    UUIDMixin,
    TimestampMixin,
    SerialisationMixin,
):
    __tablename__ = "override_request"

    __table_args__ = (
        Index("ix_override_status", "status"),
    )

    requesting_user_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("user.id", ondelete="CASCADE"),
        nullable=False,
    )

    decision_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey(
            "decision_log.id",
            ondelete="SET NULL",
        ),
        nullable=True,
    )

    rule_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey(
            "constitutional_rule.id",
            ondelete="SET NULL",
        ),
        nullable=True,
    )

    title: Mapped[str] = mapped_column(
        String(300),
        nullable=False,
    )

    reason: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    status: Mapped[OverrideStatus] = mapped_column(
        default=OverrideStatus.PENDING,
        nullable=False,
    )

    expires_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    approvals: Mapped[List["OverrideApproval"]] = relationship(
        back_populates="override_request",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<OverrideRequest "
            f"{self.title} "
            f"[{self.status.value}]>"
        )


# --------------------------------------------------------------------------- #
# OverrideApproval
# --------------------------------------------------------------------------- #
class OverrideApproval(
    Base,
    UUIDMixin,
    TimestampMixin,
    SerialisationMixin,
):
    __tablename__ = "override_approval"

    override_request_id: Mapped[str] = mapped_column(
        String,
        ForeignKey(
            "override_request.id",
            ondelete="CASCADE",
        ),
        nullable=False,
        index=True,
    )

    approver_user_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("user.id", ondelete="SET NULL"),
        nullable=True,
    )

    status: Mapped[OverrideApprovalStatus] = mapped_column(
        default=OverrideApprovalStatus.PENDING,
        nullable=False,
    )

    comments: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    responded_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    override_request: Mapped["OverrideRequest"] = relationship(
        back_populates="approvals",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<OverrideApproval "
            f"req={self.override_request_id} "
            f"[{self.status.value}]>"
        )


# --------------------------------------------------------------------------- #
# ComplianceCheckpoint
# --------------------------------------------------------------------------- #
class ComplianceCheckpoint(
    Base,
    UUIDMixin,
    TimestampMixin,
    SerialisationMixin,
):
    __tablename__ = "compliance_checkpoint"

    task_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey(
            "autonomous_task.id",
            ondelete="SET NULL",
        ),
        nullable=True,
        index=True,
    )

    workflow_instance_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey(
            "workflow_instance.id",
            ondelete="SET NULL",
        ),
        nullable=True,
    )

    decision_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey(
            "decision_log.id",
            ondelete="SET NULL",
        ),
        nullable=True,
    )

    rule_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey(
            "constitutional_rule.id",
            ondelete="SET NULL",
        ),
        nullable=True,
    )

    result: Mapped[ComplianceResult] = mapped_column(
        nullable=False,
    )

    details: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    metadata_: Mapped[Optional[dict]] = mapped_column(
        "metadata",
        JSONB,
        nullable=True,
    )

    checked_by_agent_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="SET NULL"),
        nullable=True,
    )

    checked_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self) -> str:
        return (
            f"<ComplianceCheckpoint "
            f"result={self.result.value}>"
  )
