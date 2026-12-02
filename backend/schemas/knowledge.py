"""Pydantic Schemas for Knowledge Base Documents and AI/RAG Status."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class KnowledgeDocumentResponse(BaseModel):
    id: int
    title: str
    source_type: str
    source_name: Optional[str] = None
    char_count: int
    chunk_count: int
    created_at: datetime

    model_config = {"from_attributes": True}


class KnowledgeTextCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=255)
    content: str = Field(..., min_length=10, max_length=200000)


class KnowledgeUrlCreate(BaseModel):
    title: Optional[str] = Field(None, max_length=255)
    url: str = Field(..., min_length=8, max_length=1000)


class KnowledgeStatusResponse(BaseModel):
    llm_configured: bool
    active_provider: str
    active_model: Optional[str] = None
    indexed_faqs: int
    indexed_documents: int
    indexed_chunks: int


class LLMConfigUpdate(BaseModel):
    provider: str = Field(..., pattern="^(auto|gemini|openai|ollama|none)$")
    api_key: Optional[str] = None
    base_url: Optional[str] = None
    model: Optional[str] = None


class LLMTestResponse(BaseModel):
    ok: bool
    provider: str
    model: Optional[str] = None
    reply: Optional[str] = None
    detail: str
