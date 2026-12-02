"""API Routers Package."""

from backend.routers.auth import router as auth_router
from backend.routers.chat import router as chat_router
from backend.routers.faq import router as faq_router
from backend.routers.intent import router as intent_router
from backend.routers.admin import router as admin_router
from backend.routers.knowledge import router as knowledge_router

__all__ = [
    "auth_router",
    "chat_router",
    "faq_router",
    "intent_router",
    "admin_router",
    "knowledge_router",
]

