"""Generalized LLM Service supporting Gemini, OpenAI-compatible APIs, and local Ollama."""

import logging
import re
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import quote
import httpx

from backend.config import settings

logger = logging.getLogger("chatbuddy.llm")

SYSTEM_PROMPT = (
    "You are ChatBuddy, an intelligent, helpful, and concise AI assistant. "
    "You help customers with support questions AND answer general-knowledge, technical, "
    "or everyday questions accurately.\n\n"
    "Guidelines:\n"
    "1. If 'Knowledge Base Context' is provided below and is relevant to the user's question, "
    "prioritize those facts accurately and naturally.\n"
    "2. If the question is outside the Knowledge Base (e.g., general knowledge, coding, "
    "explanations, advice, or follow-up questions), answer clearly and helpfully using your general knowledge.\n"
    "3. Keep responses well-structured, polite, and concise. Do not invent company-specific policies "
    "that are not in the Knowledge Base Context — if asked about private order/account data you don't have, "
    "suggest checking the user's account or escalating to human support."
)


class LLMService:
    """Provider-agnostic LLM client with automatic provider detection."""

    def resolve_provider(self) -> Tuple[str, Optional[str]]:
        """Determine which LLM provider and model are active."""
        pref = (settings.LLM_PROVIDER or "auto").lower().strip()
        if pref == "none":
            return ("none", None)

        if pref in ("auto", "gemini") and settings.GEMINI_API_KEY:
            return ("gemini", settings.GEMINI_MODEL)

        if pref in ("auto", "openai") and settings.OPENAI_API_KEY:
            return ("openai", settings.OPENAI_MODEL)

        if pref == "ollama":
            return ("ollama", settings.OLLAMA_MODEL)

        if pref == "auto" and settings.OLLAMA_BASE_URL:
            if self._is_ollama_running():
                return ("ollama", settings.OLLAMA_MODEL)

        return ("none", None)

    def _is_ollama_running(self) -> bool:
        """Quickly check if a local Ollama server is reachable."""
        try:
            with httpx.Client(timeout=0.6) as client:
                resp = client.get(f"{settings.OLLAMA_BASE_URL.rstrip('/')}/api/tags")
                return resp.status_code == 200
        except Exception:
            return False

    def generate_reply(
        self,
        user_message: str,
        history: Optional[List[Dict[str, str]]] = None,
        rag_context: Optional[List[Dict[str, Any]]] = None,
    ) -> Optional[Dict[str, Any]]:
        """Generate a generalized AI response using the active LLM provider.

        Returns None if no LLM provider is available or if all calls fail.
        """
        provider, model = self.resolve_provider()
        if provider == "none" or not model:
            return None

        system_content = SYSTEM_PROMPT
        if rag_context:
            context_blocks = []
            for idx, item in enumerate(rag_context, start=1):
                context_blocks.append(f"[{idx}] ({item['title']}): {item['content']}")
            system_content += "\n\nKnowledge Base Context:\n" + "\n".join(context_blocks)

        messages = list(history or [])
        messages.append({"role": "user", "content": user_message})

        try:
            if provider == "gemini":
                text = self._call_gemini(model, system_content, messages)
            elif provider == "openai":
                text = self._call_openai(model, system_content, messages)
            elif provider == "ollama":
                text = self._call_ollama(model, system_content, messages)
            else:
                return None

            if not text:
                return None

            return {
                "reply": text.strip(),
                "provider": provider,
                "model": model,
            }
        except Exception as exc:
            logger.warning(f"LLM generation failed ({provider}/{model}): {exc}")
            return None

    def _call_gemini(
        self, model: str, system_prompt: str, messages: List[Dict[str, str]]
    ) -> Optional[str]:
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{model}:generateContent?key={settings.GEMINI_API_KEY}"
        )
        contents = []
        for msg in messages:
            role = "model" if msg["role"] == "assistant" else "user"
            contents.append({"role": role, "parts": [{"text": msg["content"]}]})

        payload = {
            "system_instruction": {"parts": [{"text": system_prompt}]},
            "contents": contents,
            "generationConfig": {"temperature": 0.4, "maxOutputTokens": 1024},
        }
        with httpx.Client(timeout=25.0) as client:
            resp = client.post(url, json=payload)
            resp.raise_for_status()
            data = resp.json()
            candidates = data.get("candidates", [])
            if not candidates:
                return None
            parts = candidates[0].get("content", {}).get("parts", [])
            return "".join(p.get("text", "") for p in parts)

    def _call_openai(
        self, model: str, system_prompt: str, messages: List[Dict[str, str]]
    ) -> Optional[str]:
        url = f"{settings.OPENAI_BASE_URL.rstrip('/')}/chat/completions"
        headers = {
            "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
            "Content-Type": "application/json",
        }
        full_messages = [{"role": "system", "content": system_prompt}] + messages
        payload = {
            "model": model,
            "messages": full_messages,
            "temperature": 0.4,
            "max_tokens": 1024,
        }
        with httpx.Client(timeout=25.0) as client:
            resp = client.post(url, headers=headers, json=payload)
            resp.raise_for_status()
            data = resp.json()
            choices = data.get("choices", [])
            if not choices:
                return None
            return choices[0].get("message", {}).get("content")

    def _call_ollama(
        self, model: str, system_prompt: str, messages: List[Dict[str, str]]
    ) -> Optional[str]:
        url = f"{settings.OLLAMA_BASE_URL.rstrip('/')}/api/chat"
        full_messages = [{"role": "system", "content": system_prompt}] + messages
        payload = {
            "model": model,
            "messages": full_messages,
            "stream": False,
        }
        with httpx.Client(timeout=45.0) as client:
            resp = client.post(url, json=payload)
            resp.raise_for_status()
            data = resp.json()
            return data.get("message", {}).get("content")

    def wikipedia_fallback(self, query: str) -> Optional[Dict[str, Any]]:
        """Zero-key general knowledge fallback using Wikipedia's public REST API."""
        cleaned = re.sub(
            r"^(who is|who was|what is|what are|tell me about|explain|define|where is)\s+",
            "",
            query.strip(),
            flags=re.IGNORECASE,
        ).strip(" ?!.")
        if len(cleaned) < 2 or len(cleaned) > 120:
            return None

        try:
            headers = {"User-Agent": "ChatBuddy-Assistant/1.0"}
            with httpx.Client(timeout=3.5, follow_redirects=True) as client:
                search_resp = client.get(
                    "https://en.wikipedia.org/w/api.php",
                    params={
                        "action": "query",
                        "list": "search",
                        "srsearch": cleaned,
                        "format": "json",
                        "srlimit": 1,
                    },
                    headers=headers,
                )
                search_resp.raise_for_status()
                hits = search_resp.json().get("query", {}).get("search", [])
                if not hits:
                    return None

                title = hits[0]["title"]
                summary_resp = client.get(
                    f"https://en.wikipedia.org/api/rest_v1/page/summary/{quote(title)}",
                    headers=headers,
                )
                summary_resp.raise_for_status()
                summary_data = summary_resp.json()
                extract = (summary_data.get("extract") or "").strip()
                if not extract or summary_data.get("type") == "disambiguation":
                    return None

                return {
                    "reply": extract,
                    "title": f"Wikipedia: {title}",
                    "url": summary_data.get("content_urls", {}).get("desktop", {}).get("page"),
                }
        except Exception as exc:
            logger.debug(f"Wikipedia fallback skipped: {exc}")
            return None

    def update_runtime_config(
        self,
        provider: str,
        api_key: Optional[str] = None,
        base_url: Optional[str] = None,
        model: Optional[str] = None,
    ) -> Tuple[str, Optional[str]]:
        """Update LLM settings in memory and persist them to .env."""
        prov = (provider or "auto").lower().strip()
        settings.LLM_PROVIDER = prov

        updates: Dict[str, str] = {"LLM_PROVIDER": prov}

        if prov == "gemini":
            if api_key is not None and api_key.strip():
                settings.GEMINI_API_KEY = api_key.strip()
                updates["GEMINI_API_KEY"] = settings.GEMINI_API_KEY
            if model and model.strip():
                settings.GEMINI_MODEL = model.strip()
                updates["GEMINI_MODEL"] = settings.GEMINI_MODEL
        elif prov == "openai":
            if api_key is not None and api_key.strip():
                settings.OPENAI_API_KEY = api_key.strip()
                updates["OPENAI_API_KEY"] = settings.OPENAI_API_KEY
            if base_url and base_url.strip():
                settings.OPENAI_BASE_URL = base_url.strip()
                updates["OPENAI_BASE_URL"] = settings.OPENAI_BASE_URL
            if model and model.strip():
                settings.OPENAI_MODEL = model.strip()
                updates["OPENAI_MODEL"] = settings.OPENAI_MODEL
        elif prov == "ollama":
            if base_url and base_url.strip():
                settings.OLLAMA_BASE_URL = base_url.strip()
                updates["OLLAMA_BASE_URL"] = settings.OLLAMA_BASE_URL
            if model and model.strip():
                settings.OLLAMA_MODEL = model.strip()
                updates["OLLAMA_MODEL"] = settings.OLLAMA_MODEL

        self._persist_env_updates(updates)
        return self.resolve_provider()

    def _persist_env_updates(self, updates: Dict[str, str]) -> None:
        env_path = Path(".env")
        if not env_path.exists():
            return
        lines = env_path.read_text(encoding="utf-8").splitlines()
        seen = set()
        new_lines = []
        for line in lines:
            stripped = line.strip()
            if not stripped or stripped.startswith("#") or "=" not in line:
                new_lines.append(line)
                continue
            key = line.split("=", 1)[0].strip()
            if key in updates:
                new_lines.append(f'{key}="{updates[key]}"')
                seen.add(key)
            else:
                new_lines.append(line)
        for key, val in updates.items():
            if key not in seen:
                new_lines.append(f'{key}="{val}"')
        env_path.write_text("\n".join(new_lines) + "\n", encoding="utf-8")


llm_service = LLMService()
