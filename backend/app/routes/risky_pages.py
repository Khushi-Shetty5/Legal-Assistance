from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.db.mongo import mongo
from app.models.schemas import RiskyPageCard, RiskyPagesResponse


router = APIRouter(tags=["risky-pages"])


@router.get("/risky-pages/{doc_id}", response_model=RiskyPagesResponse)
async def risky_pages(doc_id: str):
    db = mongo.db
    assert db is not None
    doc = await db["documents"].find_one({"doc_id": doc_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found. Run /analyze first.")

    clauses = doc.get("clauses") or []
    pages = doc.get("pages") or []

    # Collect high-risk clauses by page.
    page_cards: dict[int, RiskyPageCard] = {}
    for c in clauses:
        if c.get("label") != "risk":
            continue
        page = int(c.get("page") or 1)
        snippet = str(c.get("text") or "")[:280]
        expl = str(c.get("explanation") or "")
        highlights = c.get("highlights") or []

        if page not in page_cards:
            page_cards[page] = RiskyPageCard(page=page, risky_text=snippet, explanation=expl, highlights=highlights)
        else:
            # append multiple risky snippets
            existing = page_cards[page]
            existing.risky_text = (existing.risky_text + "\n\n" + snippet)[:800]

    # Only include pages that contain high-risk clauses.
    cards = [page_cards[p] for p in sorted(page_cards.keys())]

    # If page text is missing (OCR failed), still return clause-based cards.
    if not pages and cards:
        return RiskyPagesResponse(doc_id=doc_id, pages=cards)

    return RiskyPagesResponse(doc_id=doc_id, pages=cards)

