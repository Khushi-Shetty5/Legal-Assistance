from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.db.mongo import mongo

# Import all normal routers from app.routes
from app.routes import (
    analyze,
    chat,
    debug_seed,
    deep_dive,
    document,
    frontend_api,
    insights,
    memory,
    pipeline,
    risky_pages,
    upload,
    users,
)

# Import the agent router separately (this was causing the error)
from app.routes.agent_routes import router as agent_router

app = FastAPI(
    title="LegalMind AI – Intelligent Legal Document Assistant",
    version="0.1.0",
    description="Persistent Memory-Based Legal Intelligence Assistant",
)


@app.on_event("startup")
async def _startup():
    await mongo.connect()


@app.on_event("shutdown")
async def _shutdown():
    await mongo.close()


# CORS
origins = [o.strip() for o in (settings.cors_origins or "").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Include all existing routers
app.include_router(upload.router)
app.include_router(analyze.router)
app.include_router(insights.router)
app.include_router(risky_pages.router)
app.include_router(chat.router)
app.include_router(deep_dive.router)
app.include_router(document.router)
app.include_router(memory.router)
app.include_router(users.router)
app.include_router(debug_seed.router)
app.include_router(pipeline.router)
app.include_router(frontend_api.router)

# Include the Agent Router (This line was missing earlier)
app.include_router(agent_router, prefix="/api")


@app.get("/health")
async def health():
    return {"ok": True, "service": "LegalMind AI"}


@app.get("/")
async def root():
    return {
        "message": "LegalMind AI Backend is running",
        "version": "0.1.0",
        "docs_url": "/docs"
    }