"""FAQ REST API Endpoints."""

from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models.user import User, UserRole
from backend.schemas.faq import FAQCreate, FAQUpdate, FAQResponse
from backend.services.auth_service import get_current_user, require_role
from backend.services.faq_service import faq_service

router = APIRouter(prefix="/faqs", tags=["Frequently Asked Questions"])


@router.get("", response_model=List[FAQResponse])
def list_faqs(
    category: Optional[str] = Query(None, description="Filter by category"),
    search: Optional[str] = Query(None, description="Search keyword in question or answer"),
    db: Session = Depends(get_db)
):
    """Retrieve all public customer service FAQs."""
    return faq_service.get_all(db=db, category=category, search=search)


@router.get("/{faq_id}", response_model=FAQResponse)
def get_faq(faq_id: int, db: Session = Depends(get_db)):
    """Retrieve single FAQ by identifier."""
    return faq_service.get_by_id(db=db, faq_id=faq_id)


@router.post("", response_model=FAQResponse, status_code=status.HTTP_201_CREATED)
def create_faq(
    faq_in: FAQCreate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value, UserRole.AGENT.value]))
):
    """Create a new FAQ entry (Admin/Agent role required)."""
    return faq_service.create(db=db, faq_in=faq_in)


@router.put("/{faq_id}", response_model=FAQResponse)
def update_faq(
    faq_id: int,
    faq_in: FAQUpdate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value, UserRole.AGENT.value]))
):
    """Update an existing FAQ entry (Admin/Agent role required)."""
    return faq_service.update(db=db, faq_id=faq_id, faq_in=faq_in)


@router.delete("/{faq_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_faq(
    faq_id: int,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value]))
):
    """Delete an FAQ entry (Admin role required)."""
    faq_service.delete(db=db, faq_id=faq_id)
    return None

