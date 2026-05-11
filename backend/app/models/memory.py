"""
VALERON OS — Memory & Vector Models
Phase 4: Backend + AI Orchestration Systems

Long-term memory store with pgvector embeddings, contextual retrieval,
RAG support, and comprehensive audit logging.
"""

import enum
from datetime import datetime
from typing import List, Optional

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, Text, Index
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from pgvector.sqlalchemy import Vector

from app.models.base import Base, UUIDMixin, TimestampMixin, SerialisationMixin


# --------------------------------------------------------------------------- #
# Enums
# --------------------------------------------------------------------------- #
class MemoryType(str, enum.Enum):
    EPISODIC = "episodic"
    SEMANTIC = "semantic"
    PROCEDURAL = "procedural"
    CONTEXTUAL = "contextual"
    VECTOR = "vector"


class MemoryStrength(str, enum.Enum):
    STRONG = "strong"
    MODERATE = "moderate"
    WEAK = "weak"
    FADING = "fading"


class AssociationType(str, enum.Enum):
    RELATED = "related"
    CAUSED_BY = "caused_by"
    SUPPORTS = "supports"
    CONTRADICTS = "contradicts"
    PRECEDES = "precedes"


# --------------------------------------------------------------------------- #
# MemorySnapshot
# --------------------------------------------------------------------------- #
class MemorySnapshot(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "memory_snapshot"

    agent_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="SET NULL"),
        index=True,
        nullable=True,
    )

    workflow_instance_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("workflow_instance.id", ondelete="SET NULL"),
        index=True,
        nullable=True,
    )

    memory_type: Mapped[MemoryType] = mapped_column(
        nullable=False,
        index=True,
    )

    strength: Mapped[MemoryStrength] = mapped_column(
        default=MemoryStrength.MODERATE,
        nullable=False,
    )

    title: Mapped[str] = mapped_column(
        String(300),
        nullable=False,
    )

    content: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    importance_score: Mapped[float] = mapped_column(
        Float,
        default=0.5,
        nullable=False,
    )

    confidence_score: Mapped[float] = mapped_column(
        Float,
        default=1.0,
        nullable=False,
    )

    tags: Mapped[Optional[List[str]]] = mapped_column(
        JSONB,
        nullable=True,
    )

    metadata_: Mapped[Optional[dict]] = mapped_column(
        "metadata",
        JSONB,
        nullable=True,
    )

    # Retention / archival
    expires_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    is_archived: Mapped[bool] = mapped_column(
        default=False,
        nullable=False,
    )

    # Relationships
    vector_embedding: Mapped[Optional["VectorEmbedding"]] = relationship(
        back_populates="memory",
        cascade="all, delete-orphan",
        uselist=False,
        lazy="selectin",
    )

    context_windows: Mapped[List["ContextWindow"]] = relationship(
        back_populates="memory",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    outgoing_associations: Mapped[List["MemoryAssociation"]] = relationship(
        back_populates="source_memory",
        foreign_keys="MemoryAssociation.source_memory_id",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    incoming_associations: Mapped[List["MemoryAssociation"]] = relationship(
        back_populates="target_memory",
        foreign_keys="MemoryAssociation.target_memory_id",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    access_logs: Mapped[List["MemoryAccessLog"]] = relationship(
        back_populates="memory",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<MemorySnapshot {self.title} [{self.memory_type.value}]>"


# --------------------------------------------------------------------------- #
# VectorEmbedding
# --------------------------------------------------------------------------- #
class VectorEmbedding(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "vector_embedding"

    __table_args__ = (
        Index(
            "ix_vector_embedding_embedding",
            "embedding",
            postgresql_using="ivfflat",
        ),
    )

    memory_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("memory_snapshot.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True,
    )

    embedding: Mapped[Vector] = mapped_column(
        Vector(dim=768),
        nullable=False,
    )

    model_name: Mapped[str] = mapped_column(
        String(150),
        default="text-embedding-004",
        nullable=False,
    )

    # Relationships
    memory: Mapped["MemorySnapshot"] = relationship(
        back_populates="vector_embedding",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<VectorEmbedding memory={self.memory_id}>"


# --------------------------------------------------------------------------- #
# ContextWindow
# --------------------------------------------------------------------------- #
class ContextWindow(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "context_window"

    agent_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    workflow_instance_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("workflow_instance.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    memory_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("memory_snapshot.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    window_size: Mapped[int] = mapped_column(
        Integer,
        default=10,
        nullable=False,
    )

    token_count: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    summary: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    # Relationships
    memory: Mapped[Optional["MemorySnapshot"]] = relationship(
        back_populates="context_windows",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<ContextWindow agent={self.agent_id} "
            f"tokens={self.token_count}>"
        )


# --------------------------------------------------------------------------- #
# MemoryAssociation
# --------------------------------------------------------------------------- #
class MemoryAssociation(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "memory_association"

    source_memory_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("memory_snapshot.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    target_memory_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("memory_snapshot.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    association_type: Mapped[AssociationType] = mapped_column(
        nullable=False,
        index=True,
    )

    weight: Mapped[float] = mapped_column(
        Float,
        default=1.0,
        nullable=False,
    )

    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    # Relationships
    source_memory: Mapped["MemorySnapshot"] = relationship(
        foreign_keys=[source_memory_id],
        back_populates="outgoing_associations",
        lazy="selectin",
    )

    target_memory: Mapped["MemorySnapshot"] = relationship(
        foreign_keys=[target_memory_id],
        back_populates="incoming_associations",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<MemoryAssociation "
            f"{self.source_memory_id} "
            f"--[{self.association_type.value}]--> "
            f"{self.target_memory_id}>"
        )


# --------------------------------------------------------------------------- #
# MemoryAccessLog
# --------------------------------------------------------------------------- #
class MemoryAccessLog(Base, UUIDMixin, TimestampMixin, SerialisationMixin):
    __tablename__ = "memory_access_log"

    memory_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("memory_snapshot.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    accessed_by_agent_id: Mapped[Optional[str]] = mapped_column(
        String,
        ForeignKey("agent.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    access_reason: Mapped[Optional[str]] = mapped_column(
        String(200),
        nullable=True,
    )

    context_snapshot: Mapped[Optional[dict]] = mapped_column(
        JSONB,
        nullable=True,
    )

    # Relationships
    memory: Mapped["MemorySnapshot"] = relationship(
        back_populates="access_logs",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<MemoryAccessLog "
            f"memory={self.memory_id} "
            f"agent={self.accessed_by_agent_id}>"
    )
