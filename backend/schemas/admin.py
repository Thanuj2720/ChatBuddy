"""Admin & Analytics Pydantic Schemas."""

from typing import List, Optional
from pydantic import BaseModel


class MetricStat(BaseModel):
    label: str
    value: float | int | str
    change_percent: Optional[float] = None
    trend: Optional[str] = None  # up, down, neutral


class IntentDistributionItem(BaseModel):
    intent: str
    count: int
    percentage: float


class DailyActivityItem(BaseModel):
    date: str
    messages: int
    conversations: int


class AnalyticsSummaryResponse(BaseModel):
    total_users: int
    total_conversations: int
    total_messages: int
    total_escalations: int
    average_confidence: float
    fallback_rate_percent: float
    escalation_rate_percent: float
    intent_distribution: List[IntentDistributionItem]
    daily_activity: List[DailyActivityItem]
    most_common_intents: List[str]

