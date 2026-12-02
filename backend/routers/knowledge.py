"""Knowledge Base RAG & AI Status API Endpoints."""

from typing import List
from fastapi import APIRouter, Depends, File, Form, UploadFile, status
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models.faq import FAQ
from backend.models.knowledge import KnowledgeChunk, KnowledgeDocument
from backend.models.user import User, UserRole
from backend.schemas.knowledge import (
    KnowledgeDocumentResponse,
    KnowledgeStatusResponse,
    KnowledgeTextCreate,
    KnowledgeUrlCreate,
    LLMConfigUpdate,
    LLMTestResponse,
)
from backend.services.auth_service import require_role
from backend.services.knowledge_service import extract_text_from_file, knowledge_service
from backend.services.llm_service import llm_service

router = APIRouter(prefix="/knowledge", tags=["Knowledge Base & RAG"])


@router.get("/status", response_model=KnowledgeStatusResponse)
def get_knowledge_status(db: Session = Depends(get_db)):
    """Return active LLM provider info and indexed Knowledge Base counts."""
    provider, model = llm_service.resolve_provider()
    return KnowledgeStatusResponse(
        llm_configured=provider != "none",
        active_provider=provider,
        active_model=model,
        indexed_faqs=db.query(FAQ).count(),
        indexed_documents=db.query(KnowledgeDocument).count(),
        indexed_chunks=db.query(KnowledgeChunk).count(),
    )


@router.get("/documents", response_model=List[KnowledgeDocumentResponse])
def list_documents(
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value, UserRole.AGENT.value])),
):
    """List all uploaded Knowledge Base documents."""
    return knowledge_service.list_documents(db)


@router.post("/upload", response_model=KnowledgeDocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    title: str = Form(default=""),
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value, UserRole.AGENT.value])),
):
    """Upload a PDF, TXT, MD, CSV, or JSON document into the RAG Knowledge Base."""
    content_bytes = await file.read()
    filename = file.filename or "document.txt"
    extracted_text = extract_text_from_file(filename, content_bytes)
    doc_title = title.strip() or filename
    return knowledge_service.ingest_text(
        db,
        title=doc_title,
        raw_text=extracted_text,
        source_type="file",
        source_name=filename,
    )


@router.post("/url", response_model=KnowledgeDocumentResponse, status_code=status.HTTP_201_CREATED)
def ingest_url(
    payload: KnowledgeUrlCreate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value, UserRole.AGENT.value])),
):
    """Fetch a web page URL and index its text into the RAG Knowledge Base."""
    return knowledge_service.ingest_url(db, url=payload.url, title=payload.title)


@router.post("/text", response_model=KnowledgeDocumentResponse, status_code=status.HTTP_201_CREATED)
def ingest_text(
    payload: KnowledgeTextCreate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value, UserRole.AGENT.value])),
):
    """Index raw text knowledge (policies, guides, product specs) into the RAG Knowledge Base."""
    return knowledge_service.ingest_text(
        db, title=payload.title, raw_text=payload.content, source_type="text"
    )


@router.delete("/documents/{doc_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(
    doc_id: int,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value, UserRole.AGENT.value])),
):
    """Delete a Knowledge Base document and rebuild the RAG index."""
    knowledge_service.delete_document(db, doc_id)
    return None


@router.post("/llm-config", response_model=KnowledgeStatusResponse)
def update_llm_config(
    payload: LLMConfigUpdate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_role([UserRole.ADMIN.value])),
):
    """Configure the active LLM provider (Gemini, OpenAI/Groq, or Ollama) at runtime and in .env."""
    provider, model = llm_service.update_runtime_config(
        provider=payload.provider,
        api_key=payload.api_key,
        base_url=payload.base_url,
        model=payload.model,
    )
    return KnowledgeStatusResponse(
        llm_configured=provider != "none",
        active_provider=provider,
        active_model=model,
        indexed_faqs=db.query(FAQ).count(),
        indexed_documents=db.query(KnowledgeDocument).count(),
        indexed_chunks=db.query(KnowledgeChunk).count(),
    )


@router.post("/llm-test", response_model=LLMTestResponse)
def test_llm_connection(
    admin_user: User = Depends(require_role([UserRole.ADMIN.value, UserRole.AGENT.value])),
):
    """Send a quick test prompt to verify the active LLM connection."""
    provider, model = llm_service.resolve_provider()
    if provider == "none":
        return LLMTestResponse(
            ok=False,
            provider="none",
            model=None,
            detail="No LLM provider configured. Add a Gemini, OpenAI/Groq, or Ollama configuration.",
        )
    res = llm_service.generate_reply("Reply with: ChatBuddy AI connection is active.")
    if not res:
        return LLMTestResponse(
            ok=False,
            provider=provider,
            model=model,
            detail=f"Failed to get a response from {provider} ({model}). Check your API key or server.",
        )
    return LLMTestResponse(
        ok=True,
        provider=provider,
        model=model,
        reply=res["reply"],
        detail="LLM connection verified successfully.",
    )
