"""
VALERON OS — Analytics & Observability Models
Phase 4: Backend + AI Orchestration Systems

Enterprise analytics for dashboards, executive reporting, agent performance,
revenue forecasting, and system health monitoring.
"""

import enum
from datetime import datetime, timezone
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
class KPICategory(str, enum.Enum):
    REVENUE = "revenue"
    OPERATIONS = "operations"
    COMPLIANCE = "compliance"
    AGENT_PERFORMANCE = "agent_performance"
    WORKFLOW = "workflow"


class MetricUnit(str, enum.Enum):
    PERCENT = "percent"
    COUNT = "count"
    DURATION_MS = "duration_ms"
    CURRENCY_USD = "currency_usd"
    SCORE = "score"


class EventType(str, enum.Enum):
    INFO = "info"
    WARNING = "warning"
    ERROR = "error"
    CRITICAL = "critical"


class HealthMetricType(str, enum.Enum):
    CPU_USAGE = "cpu_usage"
    MEMORY_USAGE = "memory_usage"
    API_LATENCY_MS = "api_latency_ms"
    DB_CONNECTION_POOL = "db_connection_pool"
    REDIS_MEMORY = "redis_memory"


class RevenueStatus(str, enum.Enum):
    OPEN = "open"
    WON = "won"
    LOST = "lost"
    AT_RISK = "at_risk"


class WorkflowStatus(str, enum.Enum):
    DRAFT = "draft"
    ACTIVE = "active"
    PAUSED = "paused"
    COMPLETED = "completed"
    FAILED = "failed"


# --------------------------------------------------------------------------- #
# KPI Definition
# --------------------------------------------------------------------------- #
class KPI(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "kpi"

    __table_args__ = (
        Index("ix_kpi_category_name", "category", "name"),
    )

    name: Mapped[str] = mapped_column(
        String(200),
        unique=True,
        nullable=False,
    )

    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    category: Mapped[KPICategory] = mapped_column(
        nullable=False,
        index=True,
    )

    unit: Mapped[MetricUnit] = mapped_column(
        default=MetricUnit.COUNT,
        nullable=False,
    )

    target_value: Mapped[Optional[float]] = mapped_column(
        Float,
        nullable=True,
    )

    current_value: Mapped[Optional[float]] = mapped_column(
        Float,
        nullable=True,
    )

    snapshots: Mapped[List["MetricSnapshot"]] = relationship(
        back_populates="kpi",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<KPI {self.name} [{self.category.value}]>"


# --------------------------------------------------------------------------- #
# Metric Snapshot
# --------------------------------------------------------------------------- #
class MetricSnapshot(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "metric_snapshot"

    kpi_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("kpi.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    value: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    recorded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    agent_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="SET NULL"),
        nullable=True,
    )

    workflow_instance_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("workflow_instance.id", ondelete="SET NULL"),
        nullable=True,
    )

    kpi: Mapped["KPI"] = relationship(
        back_populates="snapshots",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<MetricSnapshot {self.kpi_id} = {self.value}>"


# --------------------------------------------------------------------------- #
# Event Log
# --------------------------------------------------------------------------- #
class EventLog(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "event_log"

    __table_args__ = (
        Index("ix_eventlog_type_source", "event_type", "source"),
    )

    event_type: Mapped[EventType] = mapped_column(
        nullable=False,
        index=True,
    )

    source: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    message: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    details: Mapped[Optional[dict]] = mapped_column(
        "details",
        JSONB,
        nullable=True,
    )

    agent_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="SET NULL"),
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

    def __repr__(self) -> str:
        return f"<EventLog {self.source} [{self.event_type.value}]>"


# --------------------------------------------------------------------------- #
# System Health Metrics
# --------------------------------------------------------------------------- #
class SystemHealthMetric(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "system_health_metric"

    metric_type: Mapped[HealthMetricType] = mapped_column(
        nullable=False,
        index=True,
    )

    value: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    unit: Mapped[MetricUnit] = mapped_column(
        default=MetricUnit.PERCENT,
        nullable=False,
    )

    source: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    recorded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self) -> str:
        return (
            f"<SystemHealthMetric "
            f"{self.metric_type.value} = "
            f"{self.value} {self.unit.value}>"
        )


# --------------------------------------------------------------------------- #
# Revenue Insights
# --------------------------------------------------------------------------- #
class RevenueInsight(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "revenue_insight"

    account_name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    amount: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    status: Mapped[RevenueStatus] = mapped_column(
        default=RevenueStatus.OPEN,
        nullable=False,
        index=True,
    )

    probability: Mapped[Optional[float]] = mapped_column(
        Float,
        nullable=True,
    )

    expected_close_date: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    detected_by_agent_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="SET NULL"),
        nullable=True,
    )

    related_task_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("autonomous_task.id", ondelete="SET NULL"),
        nullable=True,
    )

    analysis: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    agent: Mapped[Optional["Agent"]] = relationship(
        foreign_keys=[detected_by_agent_id],
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<RevenueInsight "
            f"{self.account_name} "
            f"[{self.status.value}]>"
        )


# --------------------------------------------------------------------------- #
# Workflow Analytics
# --------------------------------------------------------------------------- #
class WorkflowAnalytics(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "workflow_analytics"

    __table_args__ = (
        Index("ix_workflowanalytics_status", "final_status"),
    )

    workflow_instance_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("workflow_instance.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True,
    )

    total_duration_ms: Mapped[Optional[float]] = mapped_column(
        Float,
        nullable=True,
    )

    node_count: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    node_success_count: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    node_failed_count: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    retry_count: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    final_status: Mapped[WorkflowStatus] = mapped_column(
        nullable=False,
    )

    completed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    metadata_: Mapped[Optional[dict]] = mapped_column(
        "metadata",
        JSONB,
        nullable=True,
    )

    def __repr__(self) -> str:
        return (
            f"<WorkflowAnalytics "
            f"instance={self.workflow_instance_id}>"
        )


# --------------------------------------------------------------------------- #
# Agent Performance Metrics
# --------------------------------------------------------------------------- #
class AgentPerformanceMetric(
    Base,
    UUIDMixin,
    TimestampMixin,
    SerialisationMixin,
):
    __tablename__ = "agent_performance_metric"

    agent_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    period_start: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    period_end: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    tasks_total: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    tasks_completed: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    tasks_failed: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    avg_response_time_ms: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )

    constitution_score: Mapped[float] = mapped_column(
        Float,
        default=100.0,
        nullable=False,
    )

    load_avg: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )

    agent: Mapped["Agent"] = relationship(
        back_populates="performance_metrics",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<AgentPerformanceMetric "
            f"agent={self.agent_id} "
            f"period={self.period_start.date()}>"
)
