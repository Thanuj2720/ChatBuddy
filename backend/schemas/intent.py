"""Intent Pydantic Schemas."""

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class IntentBase(BaseModel):
    tag: str = Field(..., min_length=2, max_length=100)
    description: Optional[str] = None
    patterns: List[str] = Field(..., min_length=1)
    responses: List[str] = Field(..., min_length=1)
    suggested_questions: List[str] = []


class IntentCreate(IntentBase):
    pass


class IntentUpdate(BaseModel):
    description: Optional[str] = None
    patterns: Optional[List[str]] = None
    responses: Optional[List[str]] = None
    suggested_questions: Optional[List[str]] = None


class IntentResponse(IntentBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

