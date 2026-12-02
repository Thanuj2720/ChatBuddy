"""Intent Management and NLP Testing API Endpoints."""

import json
from typing import Any, Dict, List
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models.intent import IntentModel
from backend.models.user import User, UserRole
from backend.nlp.classifier import get_classifier
from backend.schemas.intent import IntentCreate, IntentUpdate, IntentResponse
from backend.services.auth_service import require_role

router = APIRouter(prefix="/intents", tags=["Intent Management"])


class TestQueryRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=500)


@router.get("", response_model=List[IntentResponse])
def list_intents(db: Session = Depends(get_db)):
    """Retrieve all intents configured in the system."""
    intents = db.query(IntentModel).order_by(IntentModel.tag.asc()).all()
    results = []
    for item in intents:
        results.append(
            IntentResponse(
                id=item.id,
                tag=item.tag,
                description=item.description,
                patterns=json.loads(item.patterns or "[]"),
                responses=json.loads(item.responses or "[]"),
                suggested_questions=json.loads(item.suggested_questions or "[]"),
                created_at=item.created_at,
                updated_at=item.updated_at
            )
        )
    return results


@router.post("", response_model=IntentResponse, status_code=status.HTTP_201_CREATED)
def create_intent(
    intent_in: IntentCreate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value]))
):
    """Create a new intent and retrain the classifier (Admin required)."""
    existing = db.query(IntentModel).filter(IntentModel.tag == intent_in.tag).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Intent with tag '{intent_in.tag}' already exists."
        )

    new_intent = IntentModel(
        tag=intent_in.tag,
        description=intent_in.description,
        patterns=json.dumps(intent_in.patterns),
        responses=json.dumps(intent_in.responses),
        suggested_questions=json.dumps(intent_in.suggested_questions)
    )
    db.add(new_intent)
    db.commit()
    db.refresh(new_intent)

    # Retrain classifier
    retrain_classifier_from_db(db)

    return IntentResponse(
        id=new_intent.id,
        tag=new_intent.tag,
        description=new_intent.description,
        patterns=intent_in.patterns,
        responses=intent_in.responses,
        suggested_questions=intent_in.suggested_questions,
        created_at=new_intent.created_at,
        updated_at=new_intent.updated_at
    )


@router.put("/{intent_id}", response_model=IntentResponse)
def update_intent(
    intent_id: int,
    intent_in: IntentUpdate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value]))
):
    """Update an existing intent (Admin required)."""
    intent_obj = db.query(IntentModel).filter(IntentModel.id == intent_id).first()
    if not intent_obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Intent not found")

    if intent_in.description is not None:
        intent_obj.description = intent_in.description
    if intent_in.patterns is not None:
        intent_obj.patterns = json.dumps(intent_in.patterns)
    if intent_in.responses is not None:
        intent_obj.responses = json.dumps(intent_in.responses)
    if intent_in.suggested_questions is not None:
        intent_obj.suggested_questions = json.dumps(intent_in.suggested_questions)

    db.commit()
    db.refresh(intent_obj)

    # Retrain classifier
    retrain_classifier_from_db(db)

    return IntentResponse(
        id=intent_obj.id,
        tag=intent_obj.tag,
        description=intent_obj.description,
        patterns=json.loads(intent_obj.patterns or "[]"),
        responses=json.loads(intent_obj.responses or "[]"),
        suggested_questions=json.loads(intent_obj.suggested_questions or "[]"),
        created_at=intent_obj.created_at,
        updated_at=intent_obj.updated_at
    )


@router.delete("/{intent_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_intent(
    intent_id: int,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value]))
):
    """Delete an intent (Admin required)."""
    intent_obj = db.query(IntentModel).filter(IntentModel.id == intent_id).first()
    if not intent_obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Intent not found")

    db.delete(intent_obj)
    db.commit()
    retrain_classifier_from_db(db)
    return None


@router.post("/test")
def test_nlp_query(
    payload: TestQueryRequest,
    admin_user: User = Depends(require_role([UserRole.ADMIN.value, UserRole.AGENT.value]))
):
    """Test raw intent classification score for any customer phrase."""
    classifier = get_classifier()
    prediction = classifier.predict(payload.query)
    return prediction


def retrain_classifier_from_db(db: Session):
    """Sync classifier memory with database intents."""
    intents = db.query(IntentModel).all()
    if not intents:
        return

    classifier = get_classifier()
    intents_list = []
    for it in intents:
        intents_list.append({
            "tag": it.tag,
            "description": it.description,
            "patterns": json.loads(it.patterns or "[]"),
            "responses": json.loads(it.responses or "[]"),
            "suggested_questions": json.loads(it.suggested_questions or "[]")
        })

    dataset = {
        "intents": intents_list,
        "fallback": classifier.intents_data.get("fallback", {})
    }
    classifier.train(dataset)

