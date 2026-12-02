"""Chat and Conversation Pydantic Schemas."""

from datetime import datetime
from typing import List, Optional, Any, Dict
from pydantic import BaseModel, Field


class MessageCreate(BaseModel):
    conversation_id: Optional[int] = Field(None, description="Existing conversation ID or null to create new")
    message: str = Field(..., min_length=1, max_length=2000, description="User query text")


class MessageResponse(BaseModel):
    id: int
    conversation_id: int
    sender: str
    message: str
    intent: Optional[str] = None
    confidence: Optional[float] = None
    is_fallback: bool = False
    created_at: datetime

    model_config = {"from_attributes": True}


class ChatReplyResponse(BaseModel):
    user_message: MessageResponse
    bot_message: MessageResponse
    conversation_id: int
    intent: str
    confidence: float
    is_fallback: bool
    suggested_questions: List[str] = []
    should_offer_escalation: bool = False
    top_candidates: List[Dict[str, Any]] = []
    sources: List[str] = []
    ai_provider: Optional[str] = None


class ConversationCreate(BaseModel):
    title: Optional[str] = "Customer Support Session"


class ConversationResponse(BaseModel):
    id: int
    user_id: int
    title: str
    status: str
    created_at: datetime
    updated_at: datetime
    last_message: Optional[str] = None

    model_config = {"from_attributes": True}


class ConversationDetailResponse(ConversationResponse):
    messages: List[MessageResponse] = []


class EscalationCreate(BaseModel):
    conversation_id: int
    reason: str = Field(..., min_length=3, max_length=255)
    notes: Optional[str] = None


class EscalationResponse(BaseModel):
    id: int
    conversation_id: int
    user_id: int
    reason: str
    status: str
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class EscalationUpdate(BaseModel):
    status: str
    notes: Optional[str] = None

