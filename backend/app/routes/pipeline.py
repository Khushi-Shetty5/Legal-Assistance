from __future__ import annotations

import uuid

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.db.mongo import mongo
from app.ml.agent.legal_agent import LegalMindAgent
from app.ml.chroma_store import add_document_chunks
from app.services.analyze import analyze_document
from app.services.credits import charge, ensure_user
from app.services.ocr import extract_text

router = APIRouter(prefix="/api/pipeline", tags=["pipeline"])

_agent_instance: LegalMindAgent | None = None


def get_agent() -> LegalMindAgent:
    global _agent_instance
    if _agent_instance is None:
        _agent_instance = LegalMindAgent()
    return _agent_instance


@router.post("/automate")
async def automate_pipeline(
    file: UploadFile = File(...),
    user_id: str = Form("demo"),
    run_agent: bool = Form(True),
    agent_query: str = Form("Summarize key legal risks and recommended actions."),
):
    await ensure_user(user_id)
    try:
        await charge(user_id, "upload")
        await charge(user_id, "deep_analysis")
    except ValueError as e:
        raise HTTPException(status_code=402, detail=str(e))

    content = await file.read()
    doc_id = str(uuid.uuid4())

    extracted = await extract_text(filename=file.filename or "document", content=content)
    if not extracted.text.strip():
        raise HTTPException(
            status_code=422,
            detail="Could not extract readable text from the uploaded file.",
        )

    result = await analyze_document(extracted_text=extracted.text, pages=extracted.pages)

    chunks = [c.get("text", "") for c in result.get("clauses", [])]
    if not chunks:
        chunks = extracted.pages or [extracted.text]
    vector_chunks = add_document_chunks(doc_id=doc_id, user_id=user_id, chunks=chunks)

    db = mongo.db
    assert db is not None
    doc = {
        "doc_id": doc_id,
        "user_id": user_id,
        "filename": file.filename or "document",
        "type": result["type"],
        "risk_score": result["risk_score"],
        "risk_distribution": result["risk_distribution"],
        "clauses": result["clauses"],
        "keywords": result["keywords"],
        "insights": result["insights"],
        "summary": result["summary"],
        "pages": result["pages"],
    }
    await db["documents"].update_one({"doc_id": doc_id}, {"$set": doc}, upsert=True)

    risks = [c["text"] for c in result["clauses"] if c["label"] == "risk"][:10]
    await db["memory"].update_one(
        {"user_id": user_id},
        {
            "$setOnInsert": {
                "user_id": user_id,
                "past_clauses": [],
                "patterns": [],
                "decisions": [],
            },
            "$push": {"past_clauses": {"$each": risks}},
        },
        upsert=True,
    )

    agent_output = None
    if run_agent:
        agent = get_agent()
        agent_output = await agent.run(agent_query, user_id=user_id, doc_id=doc_id)

    return {
        "doc_id": doc_id,
        "filename": file.filename or "document",
        "type": result["type"],
        "extracted_text": extracted.text,
        "pages": extracted.pages,
        "analysis": {
            "risk_score": result["risk_score"],
            "risk_distribution": result["risk_distribution"],
            "summary": result["summary"],
            "keywords": result["keywords"],
            "insights": result["insights"],
            "clause_count": len(result.get("clauses", [])),
        },
        "memory_updated": True,
        "vector_chunks_indexed": vector_chunks,
        "agent": agent_output,
    }
