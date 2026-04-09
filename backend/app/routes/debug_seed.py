from __future__ import annotations

import uuid

from fastapi import APIRouter

from app.db.mongo import mongo
from app.sample_data import SAMPLE_TEXT
from app.services.analyze import analyze_document
from app.services.credits import ensure_user


router = APIRouter(tags=["debug"])


@router.post("/debug/seed")
async def seed_demo(user_id: str = "demo"):
    """Creates a demo analyzed document without upload/OCR (for quick UI testing)."""
    await ensure_user(user_id)
    doc_id = str(uuid.uuid4())
    pages = [SAMPLE_TEXT[:1400], SAMPLE_TEXT[1400:]]
    result = await analyze_document(SAMPLE_TEXT, pages=pages)

    db = mongo.db
    assert db is not None
    await db["documents"].update_one(
        {"doc_id": doc_id},
        {
            "$set": {
                "doc_id": doc_id,
                "user_id": user_id,
                "type": result["type"],
                "risk_score": result["risk_score"],
                "risk_distribution": result["risk_distribution"],
                "clauses": result["clauses"],
                "keywords": result["keywords"],
                "insights": result["insights"],
                "summary": result["summary"],
                "pages": result["pages"],
            }
        },
        upsert=True,
    )
    return {"doc_id": doc_id}

