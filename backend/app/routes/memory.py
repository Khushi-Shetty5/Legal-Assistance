from __future__ import annotations

from fastapi import APIRouter

from app.db.mongo import mongo
from app.models.schemas import MemoryResponse
from app.services.credits import ensure_user


router = APIRouter(tags=["memory"])


@router.get("/memory/{user_id}", response_model=MemoryResponse)
async def memory(user_id: str):
    await ensure_user(user_id)
    db = mongo.db
    assert db is not None
    m = await db["memory"].find_one({"user_id": user_id}) or {}
    recent_docs = await db["documents"].find(
        {"user_id": user_id},
        {"_id": 0, "doc_id": 1, "type": 1, "risk_score": 1, "summary": 1},
    ).to_list(length=10)
    return MemoryResponse(
        user_id=user_id,
        past_clauses=m.get("past_clauses") or [],
        patterns=(m.get("patterns") or []) + [f"recent_doc:{d.get('doc_id')}" for d in recent_docs[:3]],
        decisions=m.get("decisions") or [],
    )

