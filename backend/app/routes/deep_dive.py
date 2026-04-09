from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.db.mongo import mongo
from app.models.schemas import DeepDiveRequest, DeepDiveResponse
from app.services.credits import charge, ensure_user
from app.services.llm import llm
from app.services.prompts import deep_dive_prompt


router = APIRouter(tags=["deep-dive"])


@router.post("/deep-dive", response_model=DeepDiveResponse)
async def deep_dive(req: DeepDiveRequest):
    await ensure_user(req.user_id)
    try:
        await charge(req.user_id, "deep_analysis")
    except ValueError as e:
        raise HTTPException(status_code=402, detail=str(e))

    db = mongo.db
    assert db is not None
    doc = await db["documents"].find_one({"doc_id": req.doc_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found. Run /analyze first.")

    summary = str(doc.get("summary") or "")
    top_risks = [c.get("text") for c in (doc.get("clauses") or []) if c.get("label") == "risk"]
    top_risks = [str(x) for x in top_risks if x][:8]

    system, user = deep_dive_prompt(req.action, doc_summary=summary, top_risks=top_risks)
    schema_hint = {"headline": "string", "key_points": ["string"], "what_to_check": ["string"], "india_notes": ["string"]}
    j = await llm.complete_json(system=system, user=user, schema_hint=schema_hint)

    # Always return structured object; fill missing keys.
    result = {
        "headline": str(j.get("headline") or req.action),
        "key_points": j.get("key_points") or [],
        "what_to_check": j.get("what_to_check") or [],
        "india_notes": j.get("india_notes") or [],
    }
    return DeepDiveResponse(action=req.action, result=result)

