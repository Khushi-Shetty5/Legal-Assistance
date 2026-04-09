from __future__ import annotations

import json
from typing import Any

import httpx

from app.core.config import settings


class LLMClient:
    async def complete_json(self, system: str, user: str, schema_hint: dict[str, Any]) -> dict[str, Any]:
        provider = (settings.llm_provider or "dummy").lower().strip()
        if provider == "openai":
            return await self._openai(system, user, schema_hint)
        if provider == "groq":
            return await self._groq(system, user, schema_hint)
        if provider == "ollama":
            return await self._ollama(system, user, schema_hint)
        return self._dummy(system, user, schema_hint)

    def _dummy(self, system: str, user: str, schema_hint: dict[str, Any]) -> dict[str, Any]:
        # Deterministic, hackathon-friendly fallback.
        # We return plausible JSON matching the expected schema shapes used in services/analyze.py.
        text = user.lower()
        base_risk = 30
        bump_terms = ["penalty", "liquidated damages", "indemnify", "termination", "arbitration", "interest", "late fee"]
        for t in bump_terms:
            if t in text:
                base_risk = min(90, base_risk + 10)
        return {
            "summary": "This document sets out obligations, payments, and key legal terms. Some clauses may increase your risk if breached.",
            "doc_type": "Agreement",
            "insights": [
                "Check payment terms and any late fee/interest clause.",
                "Watch for broad indemnity language that shifts liability to you.",
                "Review termination and dispute resolution (often arbitration) carefully.",
            ],
            "keywords": {
                "financial": ["payment", "fees", "interest"],
                "risk": ["indemnity", "penalty", "termination"],
                "obligation": ["confidentiality", "compliance", "notice"],
            },
        }

    async def _openai(self, system: str, user: str, schema_hint: dict[str, Any]) -> dict[str, Any]:
        if not settings.openai_api_key:
            return self._dummy(system, user, schema_hint)
        url = "https://api.openai.com/v1/chat/completions"
        headers = {"Authorization": f"Bearer {settings.openai_api_key}"}
        payload = {
            "model": settings.openai_model,
            "temperature": 0.2,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
        }
        async with httpx.AsyncClient(timeout=60) as client:
            r = await client.post(url, headers=headers, json=payload)
            r.raise_for_status()
            content = r.json()["choices"][0]["message"]["content"]
        try:
            return json.loads(content)
        except Exception:
            return {"raw": content, **self._dummy(system, user, schema_hint)}

    async def _groq(self, system: str, user: str, schema_hint: dict[str, Any]) -> dict[str, Any]:
        if not settings.groq_api_key:
            return self._dummy(system, user, schema_hint)
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {"Authorization": f"Bearer {settings.groq_api_key}"}
        payload = {
            "model": settings.groq_model,
            "temperature": 0.2,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
        }
        async with httpx.AsyncClient(timeout=60) as client:
            r = await client.post(url, headers=headers, json=payload)
            r.raise_for_status()
            content = r.json()["choices"][0]["message"]["content"]
        try:
            return json.loads(content)
        except Exception:
            return {"raw": content, **self._dummy(system, user, schema_hint)}

    async def _ollama(self, system: str, user: str, schema_hint: dict[str, Any]) -> dict[str, Any]:
        # Ollama's chat endpoint typically: POST /api/chat
        base = settings.ollama_base_url.rstrip("/")
        url = f"{base}/api/chat"
        payload = {
            "model": settings.ollama_model,
            "stream": False,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            "format": "json",
            "options": {"temperature": 0.2},
        }
        async with httpx.AsyncClient(timeout=120) as client:
            r = await client.post(url, json=payload)
            r.raise_for_status()
            content = r.json().get("message", {}).get("content", "")
        try:
            return json.loads(content)
        except Exception:
            return {"raw": content, **self._dummy(system, user, schema_hint)}


llm = LLMClient()

