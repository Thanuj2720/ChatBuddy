"""RAG Knowledge Base Service: Document Ingestion, Chunking, and Retrieval."""

import io
import re
import html
import logging
from typing import Any, Dict, List, Optional
import httpx
import numpy as np
from pypdf import PdfReader
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import FeatureUnion
from sklearn.metrics.pairwise import cosine_similarity
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from backend.models.faq import FAQ
from backend.models.knowledge import KnowledgeDocument, KnowledgeChunk
from backend.nlp.preprocessing import preprocess_text, INTENT_CRITICAL_WORDS
from backend.schemas.knowledge import KnowledgeDocumentResponse

logger = logging.getLogger("chatbuddy.knowledge")


def _rag_preprocess(text: str) -> str:
    """Preprocess text for RAG retrieval, normalizing synonyms and stripping generic question words."""
    processed = preprocess_text(text, stem=True, normalize_synonyms=True)
    tokens = [t for t in processed.split() if t not in INTENT_CRITICAL_WORDS]
    return " ".join(tokens)


def chunk_text(text: str, chunk_size: int = 700, overlap: int = 120) -> List[str]:
    """Split text into overlapping chunks along sentence/whitespace boundaries."""
    cleaned = re.sub(r"\s+", " ", text or "").strip()
    if not cleaned:
        return []
    if len(cleaned) <= chunk_size:
        return [cleaned]

    chunks: List[str] = []
    start = 0
    while start < len(cleaned):
        end = min(start + chunk_size, len(cleaned))
        if end < len(cleaned):
            # Try to break at a sentence boundary or space
            boundary = max(cleaned.rfind(". ", start, end), cleaned.rfind(" ", start, end))
            if boundary > start + chunk_size // 2:
                end = boundary + 1
        segment = cleaned[start:end].strip()
        if segment:
            chunks.append(segment)
        if end >= len(cleaned):
            break
        start = max(end - overlap, start + 1)
    return chunks


def extract_text_from_html(raw_html: str) -> str:
    """Strip scripts, styles, and HTML tags to extract readable page text."""
    no_scripts = re.sub(r"(?is)<(script|style|noscript).*?>.*?</\1>", " ", raw_html)
    no_tags = re.sub(r"(?s)<[^>]+>", " ", no_scripts)
    unescaped = html.unescape(no_tags)
    return re.sub(r"\s+", " ", unescaped).strip()


def extract_text_from_file(filename: str, content_bytes: bytes) -> str:
    """Extract plain text from PDF, TXT, MD, CSV, or JSON uploads."""
    lower = filename.lower()
    if lower.endswith(".pdf"):
        reader = PdfReader(io.BytesIO(content_bytes))
        pages = [page.extract_text() or "" for page in reader.pages]
        return "\n\n".join(pages).strip()

    if lower.endswith((".txt", ".md", ".csv", ".json", ".log")):
        return content_bytes.decode("utf-8", errors="replace").strip()

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Unsupported file type. Please upload .pdf, .txt, .md, .csv, or .json files.",
    )


class KnowledgeService:
    """Manages Knowledge Base documents and provides TF-IDF RAG retrieval over FAQs + Docs."""

    def __init__(self):
        self._vectorizer: Optional[TfidfVectorizer] = None
        self._matrix: Optional[np.ndarray] = None
        self._entries: List[Dict[str, Any]] = []
        self._dirty: bool = True

    def invalidate_index(self) -> None:
        """Mark the in-memory RAG index stale so it rebuilds on next search."""
        self._dirty = True

    def _build_index(self, db: Session) -> None:
        entries: List[Dict[str, Any]] = []
        corpus: List[str] = []

        # 1. Index all FAQs from the database
        faqs = db.query(FAQ).all()
        for faq in faqs:
            combined = f"{faq.question} {faq.answer}"
            processed = _rag_preprocess(combined)
            if processed:
                corpus.append(processed)
                entries.append({
                    "source_type": "faq",
                    "title": f"FAQ ({faq.category}): {faq.question}",
                    "content": faq.answer,
                    "raw_question": faq.question,
                })

        # 2. Index all uploaded KnowledgeChunks
        chunks = (
            db.query(KnowledgeChunk, KnowledgeDocument)
            .join(KnowledgeDocument, KnowledgeChunk.document_id == KnowledgeDocument.id)
            .all()
        )
        for chunk, doc in chunks:
            processed = _rag_preprocess(f"{doc.title} {chunk.content}")
            if processed:
                corpus.append(processed)
                entries.append({
                    "source_type": "document",
                    "title": doc.title,
                    "content": chunk.content,
                    "document_id": doc.id,
                })

        self._entries = entries
        if corpus:
            self._vectorizer = FeatureUnion([
                ("word", TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, norm="l2")),
                ("char", TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), sublinear_tf=True, norm="l2")),
            ])
            self._matrix = self._vectorizer.fit_transform(corpus)
        else:
            self._vectorizer = None
            self._matrix = None

        self._dirty = False

    def search(
        self, db: Session, query: str, top_k: int = 4, min_score: float = 0.12
    ) -> List[Dict[str, Any]]:
        """Retrieve top-k relevant FAQ or Document passages for a user query."""
        if self._dirty:
            self._build_index(db)

        if not self._entries or self._vectorizer is None or self._matrix is None:
            return []

        processed_query = _rag_preprocess(query)
        if not processed_query:
            return []

        q_vec = self._vectorizer.transform([processed_query])
        scores = cosine_similarity(q_vec, self._matrix).flatten()
        top_indices = np.argsort(scores)[::-1][:top_k]

        results: List[Dict[str, Any]] = []
        for idx in top_indices:
            score = float(scores[idx])
            if score >= min_score:
                item = dict(self._entries[idx])
                item["score"] = round(score, 4)
                results.append(item)
        return results

    def list_documents(self, db: Session) -> List[KnowledgeDocumentResponse]:
        docs = db.query(KnowledgeDocument).order_by(KnowledgeDocument.created_at.desc()).all()
        return [KnowledgeDocumentResponse.model_validate(d) for d in docs]

    def ingest_text(
        self,
        db: Session,
        title: str,
        raw_text: str,
        source_type: str = "text",
        source_name: Optional[str] = None,
    ) -> KnowledgeDocumentResponse:
        chunks = chunk_text(raw_text)
        if not chunks:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No readable text content found to index.",
            )

        doc = KnowledgeDocument(
            title=title.strip(),
            source_type=source_type,
            source_name=source_name,
            char_count=len(raw_text),
            chunk_count=len(chunks),
        )
        db.add(doc)
        db.commit()
        db.refresh(doc)

        for idx, segment in enumerate(chunks):
            db.add(KnowledgeChunk(document_id=doc.id, chunk_index=idx, content=segment))
        db.commit()

        self.invalidate_index()
        return KnowledgeDocumentResponse.model_validate(doc)

    def ingest_url(self, db: Session, url: str, title: Optional[str] = None) -> KnowledgeDocumentResponse:
        if not url.startswith(("http://", "https://")):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="URL must start with http:// or https://",
            )
        try:
            with httpx.Client(timeout=15.0, follow_redirects=True) as client:
                resp = client.get(url, headers={"User-Agent": "ChatBuddy-Bot/1.0"})
                resp.raise_for_status()
        except Exception as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Failed to fetch URL: {exc}",
            )

        text = extract_text_from_html(resp.text)
        doc_title = (title or "").strip() or url.split("//", 1)[-1][:80]
        return self.ingest_text(db, title=doc_title, raw_text=text, source_type="url", source_name=url)

    def delete_document(self, db: Session, doc_id: int) -> None:
        doc = db.query(KnowledgeDocument).filter(KnowledgeDocument.id == doc_id).first()
        if not doc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
        db.delete(doc)
        db.commit()
        self.invalidate_index()


knowledge_service = KnowledgeService()
