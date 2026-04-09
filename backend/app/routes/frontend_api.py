from __future__ import annotations

import uuid
from datetime import UTC, datetime
from typing import Any

from fastapi import APIRouter, Body, File, HTTPException, UploadFile

from app.db.mongo import mongo
from app.sample_data import SAMPLE_TEXT
from app.services.analyze import analyze_document
from app.services.credits import ensure_user
from app.services.llm import llm
from app.services.ocr import extract_text
from app.services.prompts import general_chat_prompt
from app.services.rag import build_rag_index, retrieve

router = APIRouter(prefix="/api", tags=["frontend-api"])

DEMO_USER_ID = "demo"


def _iso_now() -> str:
    return datetime.now(UTC).isoformat()


def _severity_from_clause(clause: dict[str, Any]) -> str:
    score = int(clause.get("risk_score", 0))
    label = str(clause.get("label", "safe"))
    if label == "risk" and score >= 75:
        return "critical"
    if label == "risk":
        return "high"
    if label == "important":
        return "medium"
    return "low"


def _risk_level(score: int) -> str:
    if score >= 70:
        return "high"
    if score >= 40:
        return "medium"
    return "low"


def _to_document_list_item(doc: dict[str, Any]) -> dict[str, Any]:
    clauses = doc.get("clauses") or []
    risky_count = sum(1 for c in clauses if str(c.get("label")) == "risk")
    pages = doc.get("pages") or []
    score = int(doc.get("risk_score", 0))
    return {
        "id": doc.get("doc_id"),
        "name": doc.get("filename") or f"Document {str(doc.get('doc_id', ''))[:8]}",
        "type": doc.get("type", "Document"),
        "contentType": doc.get("content_type", "application/octet-stream"),
        "uploadTime": doc.get("upload_time") or _iso_now(),
        "pages": len(pages),
        "riskScore": score,
        "riskLevel": _risk_level(score),
        "riskyPageCount": risky_count,
    }


def _keyword_terms(doc: dict[str, Any]) -> list[dict[str, str]]:
    out: list[dict[str, str]] = []
    keywords = doc.get("keywords") or {}
    for category, terms in keywords.items():
        for t in terms or []:
            out.append({"term": str(t), "meaning": f"Related to {category}"})
    return out[:12]


def _risk_distribution_cards(dist: dict[str, int]) -> list[dict[str, Any]]:
    return [
        {"name": "High Risk", "value": int(dist.get("risk", 0)), "color": "#ef4444"},
        {"name": "Important", "value": int(dist.get("important", 0)), "color": "#f59e0b"},
        {"name": "Safe", "value": int(dist.get("safe", 0)), "color": "#22c55e"},
    ]


async def _log_activity(action: str, status: str, detail: str) -> None:
    db = mongo.db
    assert db is not None
    await db["activity_logs"].insert_one(
        {
            "user_id": DEMO_USER_ID,
            "timestamp": _iso_now(),
            "action": action,
            "status": status,
            "detail": detail,
        }
    )


async def _save_document_after_analysis(
    *,
    filename: str,
    content_type: str,
    extracted_text: str,
    pages: list[str],
    user_id: str = DEMO_USER_ID,
) -> dict[str, Any]:
    db = mongo.db
    assert db is not None

    doc_id = str(uuid.uuid4())
    analyzed = await analyze_document(extracted_text=extracted_text, pages=pages)
    doc = {
        "doc_id": doc_id,
        "user_id": user_id,
        "filename": filename,
        "content_type": content_type,
        "upload_time": _iso_now(),
        "type": analyzed.get("type", "Document"),
        "risk_score": analyzed.get("risk_score", 0),
        "risk_distribution": analyzed.get("risk_distribution", {"risk": 0, "important": 0, "safe": 0}),
        "clauses": analyzed.get("clauses", []),
        "keywords": analyzed.get("keywords", {"financial": [], "risk": [], "obligation": []}),
        "insights": analyzed.get("insights", []),
        "summary": analyzed.get("summary", ""),
        "pages": analyzed.get("pages", pages),
        "extracted_text": extracted_text,
    }
    await db["documents"].update_one({"doc_id": doc_id}, {"$set": doc}, upsert=True)
    return doc


@router.get("/health")
async def health() -> dict[str, bool]:
    return {"ok": True}


@router.get("/documents")
async def get_documents() -> list[dict[str, Any]]:
    db = mongo.db
    assert db is not None
    docs = await db["documents"].find({"user_id": DEMO_USER_ID}).sort("upload_time", -1).to_list(length=100)
    return [_to_document_list_item(d) for d in docs]


@router.get("/documents/{document_id}/overview")
async def get_overview(document_id: str) -> dict[str, Any]:
    db = mongo.db
    assert db is not None
    doc = await db["documents"].find_one({"doc_id": document_id, "user_id": DEMO_USER_ID})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    base = _to_document_list_item(doc)
    dist = doc.get("risk_distribution") or {}
    clauses = doc.get("clauses") or []
    risky = [c for c in clauses if str(c.get("label")) == "risk"]
    important = [c for c in clauses if str(c.get("label")) == "important"]

    return {
        **base,
        "aiInsights": doc.get("summary") or "AI summary unavailable.",
        "keyPoints": [str(x) for x in (doc.get("insights") or [])][:5],
        "riskDistribution": _risk_distribution_cards(dist),
        "riskCategories": [
            {"category": "Liability & Indemnity", "score": min(100, int(base["riskScore"]) + 8)},
            {"category": "Termination", "score": max(0, int(base["riskScore"]) - 5)},
            {"category": "Payment & Penalties", "score": min(100, int(base["riskScore"]) + 2)},
        ],
        "quickHighlights": {
            "critical": [str(c.get("text", ""))[:140] for c in risky[:3]],
            "important": [str(c.get("text", ""))[:140] for c in important[:3]],
        },
        "keywords": _keyword_terms(doc),
    }


@router.get("/documents/{document_id}/risks")
async def get_risks(document_id: str, severity: str = "all", sort: str = "severity") -> dict[str, Any]:
    db = mongo.db
    assert db is not None
    doc = await db["documents"].find_one({"doc_id": document_id, "user_id": DEMO_USER_ID})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    by_page: dict[int, dict[str, Any]] = {}
    for clause in doc.get("clauses") or []:
        page = int(clause.get("page") or 1)
        sev = _severity_from_clause(clause)
        if severity != "all" and sev != severity:
            continue
        entry = by_page.get(page)
        if entry is None:
            entry = {
                "pageNumber": page,
                "summary": f"Risk signals detected on page {page}",
                "risks": [],
                "whyItMatters": "These clauses can impact legal exposure and financial obligations.",
                "severity": sev,
                "confidence": max(55, int(clause.get("risk_score", 0))),
            }
            by_page[page] = entry
        entry["risks"].append(str(clause.get("text", ""))[:160])
        levels = {"critical": 4, "high": 3, "medium": 2, "low": 1}
        if levels[sev] > levels[entry["severity"]]:
            entry["severity"] = sev
            entry["confidence"] = max(entry["confidence"], int(clause.get("risk_score", 0)))

    risky_pages = list(by_page.values())
    if sort == "page":
        risky_pages.sort(key=lambda x: x["pageNumber"])
    else:
        rank = {"critical": 0, "high": 1, "medium": 2, "low": 3}
        risky_pages.sort(key=lambda x: (rank.get(x["severity"], 99), x["pageNumber"]))

    return {"document": _to_document_list_item(doc), "riskyPages": risky_pages}


@router.get("/documents/{document_id}/pages/{page}/clauses")
async def get_page_clauses(document_id: str, page: int) -> dict[str, Any]:
    db = mongo.db
    assert db is not None
    doc = await db["documents"].find_one({"doc_id": document_id, "user_id": DEMO_USER_ID})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    clauses = [c for c in (doc.get("clauses") or []) if int(c.get("page") or 1) == page]
    transformed = []
    placements = ["top-left", "top-right", "bottom-left", "bottom-right"]
    for i, c in enumerate(clauses[:8]):
        transformed.append(
            {
                "id": i + 1,
                "title": str(c.get("text", "Clause")).split(".")[0][:70] or f"Clause {i+1}",
                "explanation": str(c.get("explanation", "No explanation available.")),
                "whyItMatters": "It may create obligations, penalties, or legal risk.",
                "severity": _severity_from_clause(c),
                "highlightPosition": {
                    "top": 110 + (i % 4) * 120,
                    "left": 100 + ((i // 4) % 2) * 280,
                    "width": 210,
                    "height": 52,
                },
                "boxPosition": placements[i % len(placements)],
            }
        )

    total_pages = max(1, len(doc.get("pages") or []))
    return {"pageNumber": page, "totalPages": total_pages, "clauses": transformed}


@router.post("/uploads")
async def upload_files(files: list[UploadFile] = File(...)) -> dict[str, Any]:
    await ensure_user(DEMO_USER_ID)
    await _log_activity("upload", "started", f"Uploading {len(files)} file(s)")
    docs: list[dict[str, Any]] = []
    for file in files:
        content = await file.read()
        extracted = await extract_text(filename=file.filename or "document", content=content)
        doc = await _save_document_after_analysis(
            filename=file.filename or "document",
            content_type=file.content_type or "application/octet-stream",
            extracted_text=extracted.text,
            pages=extracted.pages,
            user_id=DEMO_USER_ID,
        )
        docs.append(_to_document_list_item(doc))
    await _log_activity("upload", "completed", f"Uploaded {len(docs)} file(s)")
    return {"documents": docs}


@router.post("/uploads/url")
async def upload_url(payload: dict[str, str] = Body(...)) -> dict[str, Any]:
    await ensure_user(DEMO_USER_ID)
    url = str(payload.get("url", "")).strip()
    if not url:
        raise HTTPException(status_code=400, detail="URL is required")
    synthetic_text = f"Source URL: {url}\n\n{SAMPLE_TEXT}"
    doc = await _save_document_after_analysis(
        filename=f"from-url-{url.split('/')[-1] or 'document'}.txt",
        content_type="text/plain",
        extracted_text=synthetic_text,
        pages=[synthetic_text],
        user_id=DEMO_USER_ID,
    )
    await _log_activity("upload_url", "completed", f"Uploaded from URL: {url}")
    return {"document": _to_document_list_item(doc)}


@router.post("/uploads/demo")
async def upload_demo() -> dict[str, Any]:
    await ensure_user(DEMO_USER_ID)
    demo_pages = [p.strip() for p in SAMPLE_TEXT.split("\n\n") if p.strip()]
    doc = await _save_document_after_analysis(
        filename="demo-service-agreement.txt",
        content_type="text/plain",
        extracted_text=SAMPLE_TEXT,
        pages=demo_pages,
        user_id=DEMO_USER_ID,
    )
    await _log_activity("upload_demo", "completed", "Demo document loaded")
    return {"documents": [_to_document_list_item(doc)]}


@router.post("/chat/sessions")
async def create_chat_session(payload: dict[str, Any] = Body(default={})) -> dict[str, str]:
    db = mongo.db
    assert db is not None
    session_id = str(uuid.uuid4())
    await db["chat_sessions"].insert_one(
        {
            "session_id": session_id,
            "user_id": DEMO_USER_ID,
            "document_id": payload.get("documentId"),
            "messages": [],
            "created_at": _iso_now(),
        }
    )
    await _log_activity("chat_session", "completed", "Chat session created")
    return {"sessionId": session_id}


@router.get("/chat/sessions/{session_id}/messages")
async def get_chat_messages(session_id: str) -> list[dict[str, Any]]:
    db = mongo.db
    assert db is not None
    session = await db["chat_sessions"].find_one({"session_id": session_id, "user_id": DEMO_USER_ID})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session.get("messages") or []


@router.post("/chat/sessions/{session_id}/messages")
async def send_chat_message(session_id: str, payload: dict[str, str] = Body(...)) -> dict[str, str]:
    db = mongo.db
    assert db is not None
    session = await db["chat_sessions"].find_one({"session_id": session_id, "user_id": DEMO_USER_ID})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    message = str(payload.get("message", "")).strip()
    if not message:
        raise HTTPException(status_code=400, detail="Message is required")

    document_id = session.get("document_id")
    doc = None
    if document_id:
        doc = await db["documents"].find_one({"doc_id": document_id, "user_id": DEMO_USER_ID})

    context: list[str] = []
    if doc:
        chunks: list[dict[str, str]] = []
        for i, c in enumerate(doc.get("clauses") or []):
            text = str(c.get("text", "")).strip()
            if text:
                chunks.append({"chunk_id": f"clause:{i}", "text": text[:2000]})
        if not chunks:
            for i, p in enumerate((doc.get("pages") or [])[:20]):
                text = str(p).strip()
                if text:
                    chunks.append({"chunk_id": f"page:{i+1}", "text": text[:2000]})
        if chunks:
            idx = build_rag_index(chunks)
            context = retrieve(idx, message, k=8)
            print(f"DEBUG frontend: Retrieved {len(context)} context chunks for message: {message[:50]}...")

    if not context:
        print("DEBUG frontend: No context found, using fallback")
        summary = str(doc.get("summary") or "").strip()
        pages = [str(p) for p in (doc.get("pages") or [])[:5] if p]
        context = [summary] if summary else []
        context.extend(pages)

    if not context:
        print("DEBUG frontend: No fallback context either")
        context = [
            "No specific document context available. "
            "Answer from general Indian legal knowledge and best practices."
        ]

    system, user = general_chat_prompt(message, context_chunks=context)
    try:
        answer_json = await llm.complete_json(system=system, user=user, schema_hint={"answer": "string"})
        answer = str(answer_json.get("answer") or "I could not find enough context to answer that.")
        await _log_activity("chat", "completed", f"Answered: {message[:80]}")
    except Exception:
        answer = (
            "I could not reach the model provider right now. "
            "Please retry in a moment. I have kept your question and context ready."
        )
        await _log_activity("chat", "failed", "Model provider error during chat")

    user_msg = {"role": "user", "content": message, "createdAt": _iso_now()}
    assistant_msg = {"role": "assistant", "content": answer, "createdAt": _iso_now()}
    await db["chat_sessions"].update_one(
        {"session_id": session_id, "user_id": DEMO_USER_ID},
        {"$push": {"messages": {"$each": [user_msg, assistant_msg]}}},
    )
    return {"answer": answer}


@router.get("/activity")
async def get_activity(limit: int = 40) -> list[dict[str, Any]]:
    db = mongo.db
    assert db is not None
    safe_limit = max(1, min(limit, 200))
    logs = (
        await db["activity_logs"]
        .find({"user_id": DEMO_USER_ID})
        .sort("timestamp", -1)
        .to_list(length=safe_limit)
    )
    return [
        {
            "timestamp": item.get("timestamp"),
            "action": item.get("action"),
            "status": item.get("status"),
            "detail": item.get("detail"),
        }
        for item in logs
    ]


@router.post("/activity")
async def add_activity(payload: dict[str, str] = Body(...)) -> dict[str, bool]:
    action = str(payload.get("action", "")).strip() or "manual"
    status = str(payload.get("status", "")).strip() or "completed"
    detail = str(payload.get("detail", "")).strip() or "Activity recorded"
    await _log_activity(action, status, detail)
    return {"ok": True}


@router.get("/credits")
async def get_credits() -> dict[str, Any]:
    db = mongo.db
    assert db is not None
    user = await ensure_user(DEMO_USER_ID)
    current = await db["users"].find_one({"user_id": DEMO_USER_ID}) or user
    remaining = int(current.get("credits", 0))
    used = max(0, 20 - remaining)
    return {"remaining": remaining, "usedThisMonth": used, "plan": "Starter"}
