from __future__ import annotations

from app.db.mongo import mongo


COSTS = {"upload": 2, "deep_analysis": 3, "question": 1}


async def ensure_user(user_id: str) -> dict:
    db = mongo.db
    assert db is not None
    existing = await db["users"].find_one({"user_id": user_id})
    if existing:
        return existing
    doc = {"user_id": user_id, "credits": 20, "free_trial": True}
    await db["users"].insert_one(doc)
    return doc


async def charge(user_id: str, action: str) -> int:
    db = mongo.db
    assert db is not None
    await ensure_user(user_id)
    cost = COSTS.get(action, 1)
    user = await db["users"].find_one({"user_id": user_id})
    credits = int((user or {}).get("credits", 0))
    if credits < cost:
        raise ValueError("Insufficient credits")
    new_credits = credits - cost
    await db["users"].update_one({"user_id": user_id}, {"$set": {"credits": new_credits}})
    return new_credits

