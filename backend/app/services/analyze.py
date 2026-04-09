from __future__ import annotations

import re
import uuid
from typing import Any

from app.models.schemas import Clause, Highlight, Keywords
from app.services.llm import llm
from app.services.prompts import clause_analysis_prompt


RISK_TERMS = [
    "indemnif",
    "penalt",
    "liquidated damages",
    "terminate",
    "arbitration",
    "jurisdiction",
    "interest",
    "late fee",
    "non-refundable",
    "auto-renew",
    "limitation of liability",
    "waiver",
    "confidential",
]


def _segment_clauses(text: str) -> list[str]:
    # Simple heuristic: split by numbered headings or long paragraphs.
    if not text:
        return []
    parts = re.split(r"\n\s*(?:\d+\.|\d+\)|\([a-z]\)|\([ivx]+\))\s+", text)
    clauses = [p.strip() for p in parts if p.strip()]
    if len(clauses) < 4:
        # fallback by paragraphs
        clauses = [p.strip() for p in re.split(r"\n{2,}", text) if p.strip()]
    return clauses[:80]


def _classify_clause(text: str) -> tuple[str, int, str]:
    t = text.lower()
    score = 15
    label = "safe"
    for term in RISK_TERMS:
        if term in t:
            score += 15
    score = min(95, score)
    if score >= 60:
        label = "risk"
    elif score >= 35:
        label = "important"
    explanation = (
        "This clause may affect your legal/financial position. Consider reviewing the scope, exceptions, and remedies."
        if label != "safe"
        else "This clause appears standard and lower-risk, but verify it matches your business intent."
    )
    return label, score, explanation


def _risk_distribution(clauses: list[Clause]) -> dict[str, int]:
    out = {"risk": 0, "important": 0, "safe": 0}
    for c in clauses:
        out[c.label] += 1
    return out


def _overall_risk(clauses: list[Clause]) -> int:
    if not clauses:
        return 0
    weighted = 0
    for c in clauses:
        w = 1
        if c.label == "risk":
            w = 3
        elif c.label == "important":
            w = 2
        weighted += c.risk_score * w
    denom = sum(3 if c.label == "risk" else 2 if c.label == "important" else 1 for c in clauses)
    return int(round(weighted / max(1, denom)))


def _page_for_clause(pages: list[str], clause_text: str) -> int | None:
    if not pages:
        return None
    needle = clause_text.strip()[:60].lower()
    best_i = None
    best_score = -1
    for i, p in enumerate(pages):
        p_l = p.lower()
        score = 0
        for tok in re.findall(r"[a-z]{4,}", needle)[:10]:
            if tok in p_l:
                score += 1
        if score > best_score:
            best_score = score
            best_i = i
    return (best_i + 1) if best_i is not None else None


def _highlights_for_page_text(page_text: str) -> list[Highlight]:
    highlights: list[Highlight] = []
    lower = page_text.lower()
    for term in RISK_TERMS:
        idx = lower.find(term)
        if idx != -1:
            highlights.append(Highlight(start=idx, end=min(len(page_text), idx + len(term)), label="risk"))
    return highlights[:30]


async def analyze_document(extracted_text: str, pages: list[str]) -> dict[str, Any]:
    clauses_raw = _segment_clauses(extracted_text)

    clauses: list[Clause] = []
    for raw in clauses_raw:
        label, score, explanation = _classify_clause(raw)
        page = _page_for_clause(pages, raw)
        highlights = []
        if page and 1 <= page <= len(pages):
            highlights = _highlights_for_page_text(pages[page - 1])
        clauses.append(
            Clause(
                clause_id=str(uuid.uuid4()),
                text=raw,
                label=label,  # type: ignore[arg-type]
                risk_score=score,
                explanation=explanation,
                page=page,
                highlights=highlights,
            )
        )

    risk_score = _overall_risk(clauses)

    system, user = clause_analysis_prompt(extracted_text)
    schema_hint = {
        "doc_type": "string",
        "summary": "string",
        "insights": ["string"],
        "keywords": {"financial": ["string"], "risk": ["string"], "obligation": ["string"]},
    }
    try:
        llm_json = await llm.complete_json(system=system, user=user, schema_hint=schema_hint)
        keywords = Keywords.model_validate(llm_json.get("keywords") or {})
        insights = [str(x) for x in (llm_json.get("insights") or [])][:5]
        summary = str(llm_json.get("summary") or "No summary available.")
        doc_type = str(llm_json.get("doc_type") or "Document")
    except Exception:
        # Keep upload/analyze flow working even when external LLM provider fails.
        keywords = Keywords(
            financial=["payment", "fees", "invoice"],
            risk=["indemnity", "liability", "termination"],
            obligation=["notice", "confidentiality", "compliance"],
        )
        insights = [
            "Automated fallback analysis was used because LLM provider was unavailable.",
            "Review high-risk clauses for indemnity, termination, and penalty exposure.",
            "Validate payment terms, notice period, and dispute-resolution language.",
        ]
        summary = "Document analyzed with fallback mode. Core risks and key clauses were extracted without external LLM."
        doc_type = "Document"

    return {
        "type": doc_type,
        "risk_score": risk_score,
        "risk_distribution": _risk_distribution(clauses),
        "summary": summary,
        "keywords": keywords.model_dump(),
        "insights": insights,
        "clauses": [c.model_dump() for c in clauses],
        "pages": pages,
    }

