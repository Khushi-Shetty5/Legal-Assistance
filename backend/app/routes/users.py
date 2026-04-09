from __future__ import annotations

from fastapi import APIRouter

from app.db.mongo import mongo
from app.services.credits import ensure_user


router = APIRouter(tags=["users"])


@router.get("/user/{user_id}")
async def get_user(user_id: str):
    await ensure_user(user_id)
    db = mongo.db
    assert db is not None
    u = await db["users"].find_one({"user_id": user_id}) or {}
    return {"user_id": user_id, "credits": int(u.get("credits", 0)), "free_trial": bool(u.get("free_trial", False))}


@router.post("/user/{user_id}/credits/add")
async def add_credits(user_id: str, amount: int = 10):
    await ensure_user(user_id)
    db = mongo.db
    assert db is not None
    amount = max(1, min(amount, 1000))
    await db["users"].update_one({"user_id": user_id}, {"$inc": {"credits": amount}})
    u = await db["users"].find_one({"user_id": user_id}) or {}
    return {"user_id": user_id, "credits": int(u.get("credits", 0)), "added": amount}

