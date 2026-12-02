"""Chat and Conversation API Endpoints."""

from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models.user import User
from backend.schemas.chat import (
    MessageCreate,
    ChatReplyResponse,
    ConversationResponse,
    ConversationDetailResponse,
    EscalationCreate,
    EscalationResponse
)
from backend.services.auth_service import get_current_user
from backend.services.chat_service import chat_service

router = APIRouter(prefix="/chat", tags=["Chat & Conversations"])


@router.post("/message", response_model=ChatReplyResponse, status_code=status.HTTP_200_OK)
def send_message(
    payload: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Submit a user query to the customer support chatbot."""
    return chat_service.process_user_message(
        db=db,
        user=current_user,
        message_text=payload.message,
        conversation_id=payload.conversation_id
    )


@router.get("/conversations", response_model=List[ConversationResponse])
def get_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all previous conversations for the authenticated user."""
    return chat_service.get_user_conversations(db=db, user=current_user)


@router.get("/conversations/{conversation_id}", response_model=ConversationDetailResponse)
def get_conversation(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve full message history for a specific conversation."""
    return chat_service.get_conversation_detail(
        db=db, user=current_user, conversation_id=conversation_id
    )


@router.delete("/conversations/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a conversation thread and its messages."""
    chat_service.delete_conversation(db=db, user=current_user, conversation_id=conversation_id)
    return None


@router.post("/escalate", response_model=EscalationResponse, status_code=status.HTTP_201_CREATED)
def escalate_to_human(
    payload: EscalationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Escalate a conversation to human agent assistance."""
    return chat_service.escalate_conversation(
        db=db,
        user=current_user,
        conversation_id=payload.conversation_id,
        reason=payload.reason,
        notes=payload.notes
    )

