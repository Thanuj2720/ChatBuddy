"""Knowledge Base Document and Chunk Models for RAG Retrieval."""

from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from backend.database import Base


class KnowledgeDocument(Base):
    """Represents an uploaded file, URL, or custom text ingested into the RAG Knowledge Base."""

    __tablename__ = "knowledge_documents"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    source_type = Column(String(50), nullable=False, default="text")  # file | url | text
    source_name = Column(String(500), nullable=True)  # filename or URL
    char_count = Column(Integer, nullable=False, default=0)
    chunk_count = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    chunks = relationship(
        "KnowledgeChunk",
        back_populates="document",
        cascade="all, delete-orphan",
        lazy="select"
    )


class KnowledgeChunk(Base):
    """Represents a searchable text chunk belonging to a KnowledgeDocument."""

    __tablename__ = "knowledge_chunks"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("knowledge_documents.id", ondelete="CASCADE"), nullable=False, index=True)
    chunk_index = Column(Integer, nullable=False, default=0)
    content = Column(Text, nullable=False)

    document = relationship("KnowledgeDocument", back_populates="chunks")
