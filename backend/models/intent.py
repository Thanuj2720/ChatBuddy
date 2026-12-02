"""Intent Database Model."""

from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime
from backend.database import Base


class IntentModel(Base):
    __tablename__ = "intents"

    id = Column(Integer, primary_key=True, index=True)
    tag = Column(String(100), unique=True, index=True, nullable=False)
    description = Column(String(255), nullable=True)
    patterns = Column(Text, nullable=False)  # JSON-encoded array of pattern strings
    responses = Column(Text, nullable=False)  # JSON-encoded array of response strings
    suggested_questions = Column(Text, default="[]", nullable=False)  # JSON-encoded array
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )

