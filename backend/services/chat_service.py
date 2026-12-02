"""Chat and Conversation Management Service."""

from datetime import datetime, timezone
from typing import List, Optional, Tuple
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from backend.models.conversation import Conversation, ConversationStatus
from backend.models.message import Message, MessageSender
from backend.models.escalation import Escalation, EscalationStatus
from backend.models.user import User, UserRole
from backend.nlp.responses import get_response_generator
from backend.services.knowledge_service import knowledge_service
from backend.services.llm_service import llm_service
from backend.schemas.chat import (
    MessageResponse,
    ChatReplyResponse,
    ConversationResponse,
    ConversationDetailResponse,
    EscalationResponse
)


class ChatService:
    def __init__(self):
        self.response_generator = get_response_generator()

    def process_user_message(
        self,
        db: Session,
        user: User,
        message_text: str,
        conversation_id: Optional[int] = None
    ) -> ChatReplyResponse:
        """Core Chatbot Pipeline:

        1. Retrieve or create user conversation
        2. Persist user message
        3. Execute NLP classification and generate response
        4. Persist bot message
        5. Update conversation timestamp and title
        6. Return unified reply payload
        """
        conversation: Optional[Conversation] = None

        if conversation_id:
            conversation = (
                db.query(Conversation)
                .filter(Conversation.id == conversation_id, Conversation.user_id == user.id)
                .first()
            )
            if not conversation:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Conversation not found"
                )
        else:
            # Create a new conversation
            # Generate a clean initial title from the first query
            title = message_text.strip().capitalize()
            if len(title) > 35:
                title = title[:35] + "..."
            conversation = Conversation(
                user_id=user.id,
                title=title or "Support Chat",
                status=ConversationStatus.ACTIVE.value
            )
            db.add(conversation)
            db.commit()
            db.refresh(conversation)

        # 1. Save User Message
        user_msg = Message(
            conversation_id=conversation.id,
            sender=MessageSender.USER.value,
            message=message_text.strip(),
            created_at=datetime.now(timezone.utc)
        )
        db.add(user_msg)
        db.commit()
        db.refresh(user_msg)

        # 2. Run Classical NLP Pipeline first (fast intent matching)
        nlp_result = self.response_generator.generate(message_text)

        reply_text = nlp_result["reply"]
        intent_tag = nlp_result["intent"]
        confidence = nlp_result["confidence"]
        is_fallback = nlp_result["is_fallback"]
        suggested_questions = nlp_result["suggested_questions"]
        should_offer_escalation = nlp_result["should_offer_escalation"]
        sources: List[str] = []
        ai_provider: Optional[str] = None

        # 3. Generalized RAG + LLM Fallback for open-ended / Knowledge Base queries
        if is_fallback:
            rag_hits = knowledge_service.search(db, message_text, top_k=4, min_score=0.12)

            # Gather recent conversation history for multi-turn context
            recent_msgs = (
                db.query(Message)
                .filter(Message.conversation_id == conversation.id, Message.id != user_msg.id)
                .order_by(Message.created_at.desc())
                .limit(10)
                .all()
            )
            history = [
                {
                    "role": "user" if m.sender == MessageSender.USER.value else "assistant",
                    "content": m.message,
                }
                for m in reversed(recent_msgs)
            ]

            llm_result = llm_service.generate_reply(
                user_message=message_text.strip(),
                history=history,
                rag_context=rag_hits,
            )

            if llm_result:
                reply_text = llm_result["reply"]
                intent_tag = "ai_rag" if rag_hits else "ai_general"
                confidence = round(max(confidence, rag_hits[0]["score"] if rag_hits else 0.85), 4)
                is_fallback = False
                should_offer_escalation = False
                sources = list(dict.fromkeys(h["title"] for h in rag_hits[:3]))
                ai_provider = f"{llm_result['provider']}:{llm_result['model']}"
            elif rag_hits and rag_hits[0]["score"] >= 0.40:
                top_hit = rag_hits[0]
                reply_text = top_hit["content"]
                intent_tag = "knowledge_base"
                confidence = top_hit["score"]
                is_fallback = False
                should_offer_escalation = False
                sources = [top_hit["title"]]
                ai_provider = "local_rag"
            else:
                wiki_hit = llm_service.wikipedia_fallback(message_text)
                if wiki_hit:
                    reply_text = wiki_hit["reply"]
                    intent_tag = "general_knowledge"
                    confidence = 0.75
                    is_fallback = False
                    should_offer_escalation = False
                    sources = [wiki_hit["title"]]
                    ai_provider = "wikipedia"

        # 4. Save Bot Message
        bot_msg = Message(
            conversation_id=conversation.id,
            sender=MessageSender.BOT.value,
            message=reply_text,
            intent=intent_tag,
            confidence=confidence,
            is_fallback=is_fallback,
            created_at=datetime.now(timezone.utc)
        )
        db.add(bot_msg)

        # Update conversation updated_at
        conversation.updated_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(bot_msg)

        return ChatReplyResponse(
            user_message=MessageResponse.model_validate(user_msg),
            bot_message=MessageResponse.model_validate(bot_msg),
            conversation_id=conversation.id,
            intent=intent_tag,
            confidence=confidence,
            is_fallback=is_fallback,
            suggested_questions=suggested_questions,
            should_offer_escalation=should_offer_escalation,
            top_candidates=nlp_result["top_candidates"],
            sources=sources,
            ai_provider=ai_provider,
        )

    def get_user_conversations(self, db: Session, user: User) -> List[ConversationResponse]:
        """Fetch all conversations for a user, sorted by most recently updated."""
        conversations = (
            db.query(Conversation)
            .filter(Conversation.user_id == user.id)
            .order_by(Conversation.updated_at.desc())
            .all()
        )

        results = []
        for conv in conversations:
            last_msg = (
                db.query(Message)
                .filter(Message.conversation_id == conv.id)
                .order_by(Message.created_at.desc())
                .first()
            )
            results.append(
                ConversationResponse(
                    id=conv.id,
                    user_id=conv.user_id,
                    title=conv.title,
                    status=conv.status,
                    created_at=conv.created_at,
                    updated_at=conv.updated_at,
                    last_message=last_msg.message if last_msg else None
                )
            )
        return results

    def get_conversation_detail(
        self, db: Session, user: User, conversation_id: int
    ) -> ConversationDetailResponse:
        """Fetch full conversation history with all messages."""
        query = db.query(Conversation).filter(Conversation.id == conversation_id)
        if user.role != UserRole.ADMIN.value and user.role != UserRole.AGENT.value:
            query = query.filter(Conversation.user_id == user.id)

        conversation = query.first()
        if not conversation:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation not found or unauthorized access"
            )

        messages = (
            db.query(Message)
            .filter(Message.conversation_id == conversation.id)
            .order_by(Message.created_at.asc())
            .all()
        )

        last_msg = messages[-1].message if messages else None

        return ConversationDetailResponse(
            id=conversation.id,
            user_id=conversation.user_id,
            title=conversation.title,
            status=conversation.status,
            created_at=conversation.created_at,
            updated_at=conversation.updated_at,
            last_message=last_msg,
            messages=[MessageResponse.model_validate(m) for m in messages]
        )

    def delete_conversation(self, db: Session, user: User, conversation_id: int) -> None:
        """Delete a conversation and all cascading messages."""
        query = db.query(Conversation).filter(Conversation.id == conversation_id)
        if user.role != UserRole.ADMIN.value:
            query = query.filter(Conversation.user_id == user.id)

        conversation = query.first()
        if not conversation:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation not found"
            )

        db.delete(conversation)
        db.commit()

    def escalate_conversation(
        self, db: Session, user: User, conversation_id: int, reason: str, notes: Optional[str] = None
    ) -> EscalationResponse:
        """Escalate a conversation to human agent queue."""
        conversation = (
            db.query(Conversation)
            .filter(Conversation.id == conversation_id, Conversation.user_id == user.id)
            .first()
        )
        if not conversation:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation not found"
            )

        existing = db.query(Escalation).filter(Escalation.conversation_id == conversation_id).first()
        if existing:
            return EscalationResponse.model_validate(existing)

        conversation.status = ConversationStatus.ESCALATED.value

        escalation = Escalation(
            conversation_id=conversation.id,
            user_id=user.id,
            reason=reason,
            status=EscalationStatus.PENDING.value,
            notes=notes
        )
        db.add(escalation)

        # Add a system/bot notification message in chat
        escalate_msg = Message(
            conversation_id=conversation.id,
            sender=MessageSender.BOT.value,
            message="Your ticket has been escalated to human support. A representative has been notified and will review this chat shortly.",
            intent="escalate_support",
            confidence=1.0,
            is_fallback=False
        )
        db.add(escalate_msg)
        db.commit()
        db.refresh(escalation)

        return EscalationResponse.model_validate(escalation)


chat_service = ChatService()

