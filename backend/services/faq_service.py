"""FAQ Management Service."""

from typing import List, Optional
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import or_

from backend.models.faq import FAQ
from backend.schemas.faq import FAQCreate, FAQUpdate, FAQResponse
from backend.services.knowledge_service import knowledge_service


class FAQService:
    def get_all(
        self, db: Session, category: Optional[str] = None, search: Optional[str] = None
    ) -> List[FAQResponse]:
        """Query FAQs with optional category filter and keyword search."""
        query = db.query(FAQ)
        if category and category.lower() != "all":
            query = query.filter(FAQ.category.ilike(category))
        if search:
            pattern = f"%{search}%"
            query = query.filter(
                or_(FAQ.question.ilike(pattern), FAQ.answer.ilike(pattern))
            )
        faqs = query.order_by(FAQ.category.asc(), FAQ.id.asc()).all()
        return [FAQResponse.model_validate(f) for f in faqs]

    def get_by_id(self, db: Session, faq_id: int) -> FAQResponse:
        faq = db.query(FAQ).filter(FAQ.id == faq_id).first()
        if not faq:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="FAQ not found")
        return FAQResponse.model_validate(faq)

    def create(self, db: Session, faq_in: FAQCreate) -> FAQResponse:
        faq = FAQ(
            question=faq_in.question,
            answer=faq_in.answer,
            category=faq_in.category
        )
        db.add(faq)
        db.commit()
        db.refresh(faq)
        knowledge_service.invalidate_index()
        return FAQResponse.model_validate(faq)

    def update(self, db: Session, faq_id: int, faq_in: FAQUpdate) -> FAQResponse:
        faq = db.query(FAQ).filter(FAQ.id == faq_id).first()
        if not faq:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="FAQ not found")

        if faq_in.question is not None:
            faq.question = faq_in.question
        if faq_in.answer is not None:
            faq.answer = faq_in.answer
        if faq_in.category is not None:
            faq.category = faq_in.category

        db.commit()
        db.refresh(faq)
        knowledge_service.invalidate_index()
        return FAQResponse.model_validate(faq)

    def delete(self, db: Session, faq_id: int) -> None:
        faq = db.query(FAQ).filter(FAQ.id == faq_id).first()
        if not faq:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="FAQ not found")
        db.delete(faq)
        db.commit()
        knowledge_service.invalidate_index()


faq_service = FAQService()

