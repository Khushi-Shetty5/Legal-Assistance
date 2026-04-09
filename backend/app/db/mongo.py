from __future__ import annotations

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from app.core.config import settings


class Mongo:
    client: AsyncIOMotorClient | None = None
    db: AsyncIOMotorDatabase | None = None

    async def connect(self) -> None:
        self.client = AsyncIOMotorClient(settings.mongodb_uri)
        self.db = self.client[settings.mongodb_db]
        await self.db["documents"].create_index("doc_id", unique=True)
        await self.db["documents"].create_index("user_id")
        await self.db["users"].create_index("user_id", unique=True)
        await self.db["memory"].create_index("user_id", unique=True)

    async def close(self) -> None:
        if self.client is not None:
            self.client.close()
        self.client = None
        self.db = None


mongo = Mongo()

