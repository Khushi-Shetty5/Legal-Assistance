from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.db.mongo import mongo
from app.models.schemas import InsightsResponse


router = APIRouter(tags=["insights"])


@router.get("/insights/{doc_id}", response_model=InsightsResponse)
async def insights(doc_id: str):
    db = mongo.db
    assert db is not None
    doc = await db["documents"].find_one({"doc_id": doc_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found. Run /analyze first.")

    return InsightsResponse(
        doc_id=doc["doc_id"],
        type=doc.get("type", "Document"),
        risk_score=int(doc.get("risk_score", 0)),
        risk_distribution=doc.get("risk_distribution") or {"risk": 0, "important": 0, "safe": 0},
        keywords=doc.get("keywords") or {"financial": [], "risk": [], "obligation": []},
        insights=doc.get("insights") or [],
        summary=doc.get("summary") or "",
    )

