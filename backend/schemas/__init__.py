"""Pydantic Schemas Package."""

from backend.schemas.auth import (
    UserRegister,
    UserLogin,
    UserResponse,
    TokenResponse,
    TokenData
)
from backend.schemas.chat import (
    MessageCreate,
    MessageResponse,
    ChatReplyResponse,
    ConversationCreate,
    ConversationResponse,
    ConversationDetailResponse,
    EscalationCreate,
    EscalationResponse,
    EscalationUpdate
)
from backend.schemas.faq import FAQCreate, FAQUpdate, FAQResponse
from backend.schemas.intent import IntentCreate, IntentUpdate, IntentResponse
from backend.schemas.admin import AnalyticsSummaryResponse, IntentDistributionItem, DailyActivityItem

__all__ = [
    "UserRegister",
    "UserLogin",
    "UserResponse",
    "TokenResponse",
    "TokenData",
    "MessageCreate",
    "MessageResponse",
    "ChatReplyResponse",
    "ConversationCreate",
    "ConversationResponse",
    "ConversationDetailResponse",
    "EscalationCreate",
    "EscalationResponse",
    "EscalationUpdate",
    "FAQCreate",
    "FAQUpdate",
    "FAQResponse",
    "IntentCreate",
    "IntentUpdate",
    "IntentResponse",
    "AnalyticsSummaryResponse",
    "IntentDistributionItem",
    "DailyActivityItem"
]

