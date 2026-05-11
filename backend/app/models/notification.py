"""
VALERON OS — Notification, Delivery, Alert & Preference Models
Phase 4: Backend + AI Orchestration Systems

Realtime notification system with multi-channel delivery, enterprise alerting,
escalation chains, and user-customisable preferences.
"""

import enum
from datetime import datetime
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
class NotificationType(str, enum.Enum):
    ALERT = "alert"
    RECOMMENDATION = "recommendation"
    SYSTEM = "system"
    WORKFLOW = "workflow"
    COMPLIANCE = "compliance"
    DECISION = "decision"


class NotificationPriority(str, enum.Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class NotificationStatus(str, enum.Enum):
    UNREAD = "unread"
    READ = "read"
    ARCHIVED = "archived"
    SNOOZED = "snoozed"


class DeliveryChannel(str, enum.Enum):
    IN_APP = "in_app"
    EMAIL = "email"
    SLACK = "slack"
    WEBHOOK = "webhook"
    SMS = "sms"


class DeliveryStatus(str, enum.Enum):
    PENDING = "pending"
    SENT = "sent"
    DELIVERED = "delivered"
    FAILED = "failed"
    RETRY = "retry"


class AlertSeverity(str, enum.Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class AlertStatus(str, enum.Enum):
    ACTIVE = "active"
    ACKNOWLEDGED = "acknowledged"
    RESOLVED = "resolved"
    ESCALATED = "escalated"


class EscalationStatus(str, enum.Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    COMPLETED = "completed"


# --------------------------------------------------------------------------- #
# Notification
# --------------------------------------------------------------------------- #
class Notification(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "notification"

    __table_args__ = (
        Index(
            "ix_notification_recipient_status",
            "recipient_user_id",
            "status",
        ),
        Index(
            "ix_notification_priority_type",
            "priority",
            "type",
        ),
    )

    # Sender (AI agent)
    sender_agent_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="SET NULL"),
        index=True,
        nullable=True,
    )

    # Recipient (human user)
    recipient_user_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("user.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )

    type: Mapped[NotificationType] = mapped_column(
        nullable=False,
        index=True,
    )

    priority: Mapped[NotificationPriority] = mapped_column(
        default=NotificationPriority.MEDIUM,
        nullable=False,
    )

    status: Mapped[NotificationStatus] = mapped_column(
        default=NotificationStatus.UNREAD,
        nullable=False,
    )

    title: Mapped[str] = mapped_column(
        String(300),
        nullable=False,
    )

    message: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    metadata_: Mapped[Optional[dict]] = mapped_column(
        "metadata",
        JSONB,
        nullable=True,
    )

    related_task_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("autonomous_task.id", ondelete="SET NULL"),
        nullable=True,
    )

    related_workflow_instance_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("workflow_instance.id", ondelete="SET NULL"),
        nullable=True,
    )

    related_decision_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("decision_log.id", ondelete="SET NULL"),
        nullable=True,
    )

    pinned: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    requires_action: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    # Relationships
    delivery_attempts: Mapped[List["NotificationDelivery"]] = relationship(
        back_populates="notification",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<Notification "
            f"{self.title} "
            f"[{self.type.value}]>"
        )


# --------------------------------------------------------------------------- #
# NotificationDelivery
# --------------------------------------------------------------------------- #
class NotificationDelivery(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "notification_delivery"

    notification_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("notification.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    channel: Mapped[DeliveryChannel] = mapped_column(
        nullable=False,
    )

    status: Mapped[DeliveryStatus] = mapped_column(
        default=DeliveryStatus.PENDING,
        nullable=False,
    )

    retry_count: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    max_retries: Mapped[int] = mapped_column(
        Integer,
        default=3,
        nullable=False,
    )

    last_attempt_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    delivered_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    error_message: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    # Relationships
    notification: Mapped["Notification"] = relationship(
        back_populates="delivery_attempts",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<NotificationDelivery "
            f"channel={self.channel.value} "
            f"status={self.status.value}>"
        )


# --------------------------------------------------------------------------- #
# Alert
# --------------------------------------------------------------------------- #
class Alert(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "alert"

    __table_args__ = (
        Index(
            "ix_alert_status_severity",
            "status",
            "severity",
        ),
    )

    triggered_by_agent_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="SET NULL"),
        index=True,
        nullable=True,
    )

    task_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("autonomous_task.id", ondelete="SET NULL"),
        nullable=True,
    )

    workflow_instance_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("workflow_instance.id", ondelete="SET NULL"),
        nullable=True,
    )

    decision_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("decision_log.id", ondelete="SET NULL"),
        nullable=True,
    )

    severity: Mapped[AlertSeverity] = mapped_column(
        default=AlertSeverity.MEDIUM,
        nullable=False,
    )

    status: Mapped[AlertStatus] = mapped_column(
        default=AlertStatus.ACTIVE,
        nullable=False,
        index=True,
    )

    title: Mapped[str] = mapped_column(
        String(300),
        nullable=False,
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    metadata_: Mapped[Optional[dict]] = mapped_column(
        "metadata",
        JSONB,
        nullable=True,
    )

    acknowledged_by_user_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("user.id", ondelete="SET NULL"),
        nullable=True,
    )

    acknowledged_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    # Relationships
    escalations: Mapped[List["AlertEscalation"]] = relationship(
        back_populates="alert",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<Alert "
            f"{self.title} "
            f"[{self.severity.value}]>"
        )


# --------------------------------------------------------------------------- #
# AlertEscalation
# --------------------------------------------------------------------------- #
class AlertEscalation(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "alert_escalation"

    alert_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("alert.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    escalated_to_agent_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="SET NULL"),
        nullable=True,
    )

    escalated_to_user_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("user.id", ondelete="SET NULL"),
        nullable=True,
    )

    status: Mapped[EscalationStatus] = mapped_column(
        default=EscalationStatus.PENDING,
        nullable=False,
    )

    reason: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    response_note: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    escalated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=datetime.utcnow,
        nullable=False,
    )

    resolved_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    # Relationships
    alert: Mapped["Alert"] = relationship(
        back_populates="escalations",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<AlertEscalation "
            f"alert={self.alert_id} "
            f"status={self.status.value}>"
        )


# --------------------------------------------------------------------------- #
# NotificationPreference
# --------------------------------------------------------------------------- #
class NotificationPreference(
    Base,
    UUIDMixin,
    TimestampMixin,
    SerialisationMixin,
):
    __tablename__ = "notification_preference"

    user_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("user.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True,
    )

    # Channel preferences
    enable_in_app: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )

    enable_email: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    enable_slack: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    enable_webhook: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    enable_sms: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    # Filtering
    muted_types: Mapped[Optional[List[str]]] = mapped_column(
        JSONB,
        nullable=True,
    )

    muted_priorities: Mapped[Optional[List[str]]] = mapped_column(
        JSONB,
        nullable=True,
    )

    # Quiet hours (UTC HH:MM)
    quiet_hours_start: Mapped[Optional[str]] = mapped_column(
        String(5),
        nullable=True,
    )

    quiet_hours_end: Mapped[Optional[str]] = mapped_column(
        String(5),
        nullable=True,
    )

    def __repr__(self) -> str:
        return f"<NotificationPreference user={self.user_id}>"
