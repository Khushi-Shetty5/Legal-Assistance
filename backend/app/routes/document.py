from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.db.mongo import mongo


router = APIRouter(tags=["document"])


@router.get("/document/{doc_id}")
async def get_document(doc_id: str):
    db = mongo.db
    assert db is not None
    doc = await db["documents"].find_one({"doc_id": doc_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found. Run /analyze first.")
    return {
        "doc_id": doc["doc_id"],
        "type": doc.get("type", "Document"),
        "risk_score": int(doc.get("risk_score", 0)),
        "summary": doc.get("summary", ""),
        "keywords": doc.get("keywords") or {"financial": [], "risk": [], "obligation": []},
        "insights": doc.get("insights") or [],
        "pages": doc.get("pages") or [],
        "clauses": doc.get("clauses") or [],
    }

