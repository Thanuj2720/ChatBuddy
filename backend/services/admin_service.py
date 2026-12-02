"""Admin and Analytics Service."""

from datetime import datetime, timedelta, timezone
from typing import Dict, List, Any
from sqlalchemy.orm import Session
from sqlalchemy import func

from backend.models.user import User
from backend.models.conversation import Conversation
from backend.models.message import Message, MessageSender
from backend.models.escalation import Escalation, EscalationStatus
from backend.schemas.admin import (
    AnalyticsSummaryResponse,
    IntentDistributionItem,
    DailyActivityItem
)


class AdminService:
    def get_analytics(self, db: Session) -> AnalyticsSummaryResponse:
        """Calculate executive metrics and operational chatbot statistics."""
        total_users = db.query(func.count(User.id)).scalar() or 0
        total_conversations = db.query(func.count(Conversation.id)).scalar() or 0
        total_messages = db.query(func.count(Message.id)).scalar() or 0
        total_escalations = db.query(func.count(Escalation.id)).scalar() or 0

        # Bot messages analytics
        bot_messages = (
            db.query(Message)
            .filter(Message.sender == MessageSender.BOT.value, Message.confidence.isnot(None))
            .all()
        )

        total_bot_msgs = len(bot_messages)
        if total_bot_msgs > 0:
            avg_conf = sum(m.confidence for m in bot_messages if m.confidence is not None) / total_bot_msgs
            fallbacks = sum(1 for m in bot_messages if m.is_fallback)
            fallback_rate = (fallbacks / total_bot_msgs) * 100.0
        else:
            avg_conf = 0.0
            fallback_rate = 0.0

        escalation_rate = (
            (total_escalations / total_conversations * 100.0) if total_conversations > 0 else 0.0
        )

        # Intent distribution
        intent_counts = (
            db.query(Message.intent, func.count(Message.id).label("cnt"))
            .filter(Message.sender == MessageSender.BOT.value, Message.intent.isnot(None))
            .group_by(Message.intent)
            .order_by(func.count(Message.id).desc())
            .all()
        )

        intent_distribution: List[IntentDistributionItem] = []
        for tag, count in intent_counts:
            pct = round((count / total_bot_msgs * 100.0), 1) if total_bot_msgs > 0 else 0.0
            intent_distribution.append(
                IntentDistributionItem(
                    intent=tag or "unknown",
                    count=count,
                    percentage=pct
                )
            )

        most_common = [item.intent for item in intent_distribution[:5]]

        # Daily activity for last 7 days
        today = datetime.now(timezone.utc).date()
        daily_activity: List[DailyActivityItem] = []
        for i in range(6, -1, -1):
            day = today - timedelta(days=i)
            day_start = datetime(day.year, day.month, day.day, tzinfo=timezone.utc)
            day_end = day_start + timedelta(days=1)

            msgs_count = (
                db.query(func.count(Message.id))
                .filter(Message.created_at >= day_start, Message.created_at < day_end)
                .scalar() or 0
            )

            convs_count = (
                db.query(func.count(Conversation.id))
                .filter(Conversation.created_at >= day_start, Conversation.created_at < day_end)
                .scalar() or 0
            )

            daily_activity.append(
                DailyActivityItem(
                    date=day.strftime("%b %d"),
                    messages=msgs_count,
                    conversations=convs_count
                )
            )

        return AnalyticsSummaryResponse(
            total_users=total_users,
            total_conversations=total_conversations,
            total_messages=total_messages,
            total_escalations=total_escalations,
            average_confidence=round(avg_conf, 3),
            fallback_rate_percent=round(fallback_rate, 1),
            escalation_rate_percent=round(escalation_rate, 1),
            intent_distribution=intent_distribution,
            daily_activity=daily_activity,
            most_common_intents=most_common
        )


admin_service = AdminService()

