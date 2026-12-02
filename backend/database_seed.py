"""Database Seeder and Initializer."""

import json
from pathlib import Path
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session

from backend.database import SessionLocal, Base, engine
from backend.models.user import User, UserRole
from backend.models.faq import FAQ
from backend.models.intent import IntentModel
from backend.models.conversation import Conversation, ConversationStatus
from backend.models.message import Message, MessageSender
from backend.models.escalation import Escalation, EscalationStatus
from backend.services.auth_service import hash_password
from backend.nlp.classifier import get_classifier


def seed_database():
    """Create tables and seed initial default users, FAQs, and Intents."""
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    try:
        # 1. Seed Users
        admin_email = "admin@chatbuddy.com"
        admin_user = db.query(User).filter(User.email == admin_email).first()
        if not admin_user:
            admin_user = User(
                name="Admin Manager",
                email=admin_email,
                password_hash=hash_password("Admin123!"),
                role=UserRole.ADMIN.value
            )
            db.add(admin_user)

        agent_email = "agent@chatbuddy.com"
        agent_user = db.query(User).filter(User.email == agent_email).first()
        if not agent_user:
            agent_user = User(
                name="Sarah Support Agent",
                email=agent_email,
                password_hash=hash_password("Agent123!"),
                role=UserRole.AGENT.value
            )
            db.add(agent_user)

        demo_email = "user@chatbuddy.com"
        demo_user = db.query(User).filter(User.email == demo_email).first()
        if not demo_user:
            demo_user = User(
                name="Alex Johnson",
                email=demo_email,
                password_hash=hash_password("User123!"),
                role=UserRole.USER.value
            )
            db.add(demo_user)

        db.commit()

        # 2. Seed FAQs (add any missing FAQs from faqs.json without duplicating)
        faq_path = Path(__file__).resolve().parent / "data" / "faqs.json"
        if faq_path.exists():
            with open(faq_path, "r", encoding="utf-8") as f:
                faqs_data = json.load(f)
            existing_questions = {q[0] for q in db.query(FAQ.question).all()}
            added_any = False
            for item in faqs_data:
                if item["question"] not in existing_questions:
                    faq = FAQ(
                        question=item["question"],
                        answer=item["answer"],
                        category=item.get("category", "General")
                    )
                    db.add(faq)
                    added_any = True
            if added_any:
                db.commit()

        # 3. Seed Intents
        intent_count = db.query(IntentModel).count()
        intents_path = Path(__file__).resolve().parent / "data" / "intents.json"
        if intent_count == 0 and intents_path.exists():
            with open(intents_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            for item in data.get("intents", []):
                new_intent = IntentModel(
                    tag=item["tag"],
                    description=item.get("description", ""),
                    patterns=json.dumps(item.get("patterns", [])),
                    responses=json.dumps(item.get("responses", [])),
                    suggested_questions=json.dumps(item.get("suggested_questions", []))
                )
                db.add(new_intent)
            db.commit()

        # 4. Seed sample historical conversation for immediate rich analytics
        if db.query(Conversation).count() == 0 and demo_user:
            db.refresh(demo_user)
            # Create a completed order conversation
            conv1 = Conversation(
                user_id=demo_user.id,
                title="Order Tracking Inquiry",
                status=ConversationStatus.RESOLVED.value,
                created_at=datetime.now(timezone.utc) - timedelta(days=2)
            )
            db.add(conv1)
            db.commit()
            db.refresh(conv1)

            m1 = Message(
                conversation_id=conv1.id,
                sender=MessageSender.USER.value,
                message="Where is my order?",
                created_at=conv1.created_at
            )
            m2 = Message(
                conversation_id=conv1.id,
                sender=MessageSender.BOT.value,
                message="You can track your order in real time by visiting your Account Dashboard > 'My Orders' section.",
                intent="order_tracking",
                confidence=0.94,
                is_fallback=False,
                created_at=conv1.created_at + timedelta(seconds=2)
            )
            db.add_all([m1, m2])

            # Create an escalated conversation
            conv2 = Conversation(
                user_id=demo_user.id,
                title="Return Package Claim",
                status=ConversationStatus.ESCALATED.value,
                created_at=datetime.now(timezone.utc) - timedelta(days=1)
            )
            db.add(conv2)
            db.commit()
            db.refresh(conv2)

            m3 = Message(
                conversation_id=conv2.id,
                sender=MessageSender.USER.value,
                message="I received a defective jacket, need assistance.",
                created_at=conv2.created_at
            )
            m4 = Message(
                conversation_id=conv2.id,
                sender=MessageSender.BOT.value,
                message="All products include a standard 1-year manufacturer warranty against defects. Please connect with our human support team.",
                intent="warranty_and_repairs",
                confidence=0.88,
                is_fallback=False,
                created_at=conv2.created_at + timedelta(seconds=2)
            )
            db.add_all([m3, m4])

            esc = Escalation(
                conversation_id=conv2.id,
                user_id=demo_user.id,
                reason="Damaged item arrived, warranty replacement requested",
                status=EscalationStatus.PENDING.value,
                notes="Customer uploaded photo of defective zipper",
                created_at=conv2.created_at + timedelta(minutes=1)
            )
            db.add(esc)
            db.commit()

        # Warm up classifier
        classifier = get_classifier()
        classifier.train()

    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
    print("Database seeded successfully.")

