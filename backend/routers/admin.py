"""Admin Dashboard and Support Escalation API Endpoints."""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models.user import User, UserRole
from backend.models.conversation import Conversation
from backend.models.escalation import Escalation, EscalationStatus
from backend.schemas.admin import AnalyticsSummaryResponse
from backend.schemas.auth import UserResponse
from backend.schemas.chat import (
    EscalationResponse,
    EscalationUpdate,
    ConversationResponse
)
from backend.services.auth_service import require_role
from backend.services.admin_service import admin_service

router = APIRouter(prefix="/admin", tags=["Admin Operations"])


@router.get("/analytics", response_model=AnalyticsSummaryResponse)
def get_analytics(
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value, UserRole.AGENT.value]))
):
    """Retrieve full operational metrics and intent breakdown."""
    return admin_service.get_analytics(db)


@router.get("/escalations", response_model=List[EscalationResponse])
def list_escalations(
    status_filter: Optional[str] = Query(None, description="pending, in_progress, resolved"),
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value, UserRole.AGENT.value]))
):
    """Retrieve all customer support escalations requiring human attention."""
    query = db.query(Escalation)
    if status_filter:
        query = query.filter(Escalation.status == status_filter)
    escalations = query.order_by(Escalation.created_at.desc()).all()
    return [EscalationResponse.model_validate(e) for e in escalations]


@router.put("/escalations/{escalation_id}", response_model=EscalationResponse)
def update_escalation_status(
    escalation_id: int,
    payload: EscalationUpdate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value, UserRole.AGENT.value]))
):
    """Update human support ticket status and internal resolution notes."""
    escalation = db.query(Escalation).filter(Escalation.id == escalation_id).first()
    if not escalation:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Escalation ticket not found")

    escalation.status = payload.status
    if payload.notes is not None:
        escalation.notes = payload.notes

    db.commit()
    db.refresh(escalation)
    return EscalationResponse.model_validate(escalation)


@router.get("/users", response_model=List[UserResponse])
def list_users(
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value]))
):
    """List all registered system users (Admin only)."""
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [UserResponse.model_validate(u) for u in users]


@router.get("/conversations", response_model=List[ConversationResponse])
def list_all_conversations(
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value, UserRole.AGENT.value]))
):
    """List all user conversations across the entire platform."""
    conversations = db.query(Conversation).order_by(Conversation.updated_at.desc()).all()
    return [ConversationResponse.model_validate(c) for c in conversations]

