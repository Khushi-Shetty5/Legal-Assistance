from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.db.mongo import mongo
from app.models.schemas import (
    ClauseChatRequest,
    ClauseChatResponse,
    GeneralChatRequest,
    GeneralChatResponse,
)
from app.services.credits import charge, ensure_user
from app.services.llm import llm
from app.services.prompts import clause_chat_prompt, general_chat_prompt
from app.services.rag import build_rag_index, retrieve


router = APIRouter(prefix="/chat", tags=["chat"])


async def _answer(query: str, doc_id: str | None, db: Any) -> str:
    """Core RAG + LLM answering logic with richer context."""
    context_chunks: list[str] = []

    if doc_id:
        doc = await db["documents"].find_one({"doc_id": doc_id})
        if doc:
            chunks = []
            for i, c in enumerate(doc.get("clauses") or []):
                text = str(c.get("text") or "").strip()
                if text:
                    chunks.append({"chunk_id": f"clause:{i}", "text": text[:2000]})
            if not chunks:
                for i, p in enumerate((doc.get("pages") or [])[:20]):
                    text = str(p).strip()
                    if text:
                        chunks.append({"chunk_id": f"page:{i+1}", "text": text[:2000]})
            print(f"DEBUG: Found {len(chunks)} chunks for query: {query}")
            if chunks:
                idx = build_rag_index(chunks)
                context_chunks = retrieve(idx, query, k=8)  # up from 5
                print(f"DEBUG: Retrieved {len(context_chunks)} context chunks")

    if not context_chunks:
        print("DEBUG: No context chunks found, using fallback")
        context_chunks = [
            "No specific document context available. "
            "Answer from general Indian legal knowledge and best practices."
        ]

    system, user = general_chat_prompt(query, context_chunks=context_chunks)
    schema_hint = {"answer": "string"}

    try:
        j = await llm.complete_json(system=system, user=user, schema_hint=schema_hint)
        answer = str(j.get("answer") or "").strip()
        if not answer:
            return "I couldn't generate an answer. Please try rephrasing your question."
        return answer
    except Exception as e:
        return (
            f"LLM error: {e}. "
            "Please check your LLM provider settings in .env "
            "(LLM_PROVIDER, OPENAI_API_KEY / GROQ_API_KEY, etc.)"
        )


@router.post("/clause", response_model=ClauseChatResponse)
async def chat_clause(req: ClauseChatRequest):
    await ensure_user(req.user_id)
    try:
        await charge(req.user_id, "question")
    except ValueError as e:
        raise HTTPException(status_code=402, detail=str(e))

    system, user = clause_chat_prompt(req.selected_text)
    schema_hint = {
        "meaning": "string",
        "risk_explanation": "string",
        "example": "string",
        "label": "risk|important|safe",
        "risk_score": 0,
    }
    j = await llm.complete_json(system=system, user=user, schema_hint=schema_hint)
    # Validate with graceful defaults
    return ClauseChatResponse(
        meaning=str(j.get("meaning") or "Meaning not available."),
        risk_explanation=str(j.get("risk_explanation") or "Risk explanation not available."),
        example=str(j.get("example") or "Example not available."),
        label=(j.get("label") if j.get("label") in {"risk", "important", "safe"} else "important"),
        risk_score=int(j.get("risk_score") or 40),
    )


@router.post("/general", response_model=GeneralChatResponse)
async def chat_general(req: GeneralChatRequest):
    await ensure_user(req.user_id)
    try:
        await charge(req.user_id, "question")
    except ValueError as e:
        raise HTTPException(status_code=402, detail=str(e))

    db = mongo.db
    assert db is not None
    doc = await db["documents"].find_one({"doc_id": req.doc_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found. Run /analyze first.")

    answer = await _answer(req.query, req.doc_id, db)

    sources = [{"type": "context", "text": "Document context used"}]
    return GeneralChatResponse(answer=answer, sources=sources)

