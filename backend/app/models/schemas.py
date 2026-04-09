from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


RiskLabel = Literal["risk", "important", "safe"]


class Highlight(BaseModel):
    start: int
    end: int
    label: RiskLabel


class Clause(BaseModel):
    clause_id: str
    text: str
    label: RiskLabel
    risk_score: int = Field(ge=0, le=100)
    explanation: str
    page: int | None = None
    highlights: list[Highlight] = Field(default_factory=list)


class Keywords(BaseModel):
    financial: list[str] = Field(default_factory=list)
    risk: list[str] = Field(default_factory=list)
    obligation: list[str] = Field(default_factory=list)


class AnalyzeRequest(BaseModel):
    doc_id: str
    user_id: str = "demo"
    extracted_text: str
    pages: list[str] = Field(default_factory=list)
    doc_type: str | None = None


class AnalyzeResponse(BaseModel):
    doc_id: str
    type: str
    risk_score: int
    summary: str
    keywords: Keywords
    insights: list[str]


class UploadResponse(BaseModel):
    doc_id: str
    filename: str
    type: str
    extracted_text: str
    pages: list[str]


class InsightsResponse(BaseModel):
    doc_id: str
    type: str
    risk_score: int
    risk_distribution: dict[str, int]
    keywords: Keywords
    insights: list[str]
    summary: str


class RiskyPageCard(BaseModel):
    page: int
    risky_text: str
    explanation: str
    highlights: list[Highlight] = Field(default_factory=list)


class RiskyPagesResponse(BaseModel):
    doc_id: str
    pages: list[RiskyPageCard]


class ClauseChatRequest(BaseModel):
    doc_id: str
    user_id: str = "demo"
    selected_text: str


class ClauseChatResponse(BaseModel):
    meaning: str
    risk_explanation: str
    example: str
    label: RiskLabel
    risk_score: int


class GeneralChatRequest(BaseModel):
    doc_id: str
    user_id: str = "demo"
    query: str


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class GeneralChatResponse(BaseModel):
    answer: str
    sources: list[dict[str, Any]] = Field(default_factory=list)


class DeepDiveRequest(BaseModel):
    doc_id: str
    user_id: str = "demo"
    action: str


class DeepDiveResponse(BaseModel):
    action: str
    result: dict[str, Any]


class MemoryResponse(BaseModel):
    user_id: str
    past_clauses: list[str] = Field(default_factory=list)
    patterns: list[str] = Field(default_factory=list)
    decisions: list[str] = Field(default_factory=list)

