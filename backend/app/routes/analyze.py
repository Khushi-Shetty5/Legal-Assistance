from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.ml.chroma_store import add_document_chunks
from app.db.mongo import mongo
from app.models.schemas import AnalyzeRequest, AnalyzeResponse
from app.services.analyze import analyze_document
from app.services.credits import charge, ensure_user


router = APIRouter(tags=["analysis"])


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(req: AnalyzeRequest):
    await ensure_user(req.user_id)
    try:
        await charge(req.user_id, "deep_analysis")
    except ValueError as e:
        raise HTTPException(status_code=402, detail=str(e))

    result = await analyze_document(extracted_text=req.extracted_text, pages=req.pages)
    db = mongo.db
    assert db is not None

    doc = {
        "doc_id": req.doc_id,
        "user_id": req.user_id,
        "type": result["type"],
        "risk_score": result["risk_score"],
        "risk_distribution": result["risk_distribution"],
        "clauses": result["clauses"],
        "keywords": result["keywords"],
        "insights": result["insights"],
        "summary": result["summary"],
        "pages": result["pages"],
    }
    await db["documents"].update_one({"doc_id": req.doc_id}, {"$set": doc}, upsert=True)

    chunks = [c.get("text", "") for c in result.get("clauses", [])]
    if not chunks:
        chunks = result.get("pages", []) or [req.extracted_text]
    add_document_chunks(doc_id=req.doc_id, user_id=req.user_id, chunks=chunks)

    # Memory: lightweight pattern accumulation
    risks = [c["text"] for c in result["clauses"] if c["label"] == "risk"][:10]
    await db["memory"].update_one(
        {"user_id": req.user_id},
        {
            "$setOnInsert": {"user_id": req.user_id, "past_clauses": [], "patterns": [], "decisions": []},
            "$push": {"past_clauses": {"$each": risks}},
        },
        upsert=True,
    )

    return AnalyzeResponse(
        doc_id=req.doc_id,
        type=result["type"],
        risk_score=result["risk_score"],
        summary=result["summary"],
        keywords=result["keywords"],
        insights=result["insights"],
    )

