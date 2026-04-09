# backend/app/ml/agent/tools.py
from langchain_core.tools import tool
from typing import Dict, Any
from pydantic import BaseModel, Field
import json

from app.ml.agent.prompts import WHAT_IF_PROMPT, EMAIL_PROMPT
from app.ml.utils.llm_client import get_llm
from app.ml.chroma_store import retrieve_relevant_chunks


class ExplainOutput(BaseModel):
    explanation: str
    obligations: list[str] = Field(default_factory=list)
    risks: list[str] = Field(default_factory=list)
    india_notes: list[str] = Field(default_factory=list)


@tool
async def explain_clause(clause: str) -> Dict[str, Any]:
    """Explain a legal clause in plain English."""
    llm = get_llm(temperature=0.3)
    prompt = f"Explain this clause in simple terms suitable for a non-lawyer:\n\n{clause}"
    
    structured_llm = llm.with_structured_output(ExplainOutput, method="json_schema")
    result = await structured_llm.ainvoke(prompt)
    return result.model_dump()


@tool
async def analyze_risk(clause: str) -> Dict[str, Any]:
    """Analyze risk level of a clause."""
    llm = get_llm(temperature=0.2)
    prompt = f"""Analyze risk of this clause. Return JSON only with keys: 
risk_level (High/Medium/Low), risk_score (0-100), explanation, key_concerns, india_notes.

Clause: {clause}"""
    
    try:
        structured = llm.with_structured_output(dict, method="json_schema")
        return await structured.ainvoke(prompt)
    except:
        response = await llm.ainvoke(prompt)
        try:
            return json.loads(response.content)
        except:
            return {"risk_level": "Medium", "risk_score": 50, "explanation": response.content[:400], "key_concerns": [], "india_notes": []}


@tool
async def what_if_simulator(clause: str, scenario: str) -> Dict[str, Any]:
    """What-If simulator."""
    llm = get_llm(temperature=0.4)
    prompt = WHAT_IF_PROMPT.format(clause=clause, scenario=scenario)
    response = await llm.ainvoke(prompt)
    return {"output": response.content, "type": "what_if"}


@tool
async def draft_email(clause: str, position: str, tone: str = "Professional", recipient: str = "Other party") -> Dict[str, Any]:
    """Draft professional email."""
    llm = get_llm(temperature=0.3)
    prompt = EMAIL_PROMPT.format(clause=clause, position=position, tone=tone, recipient=recipient)
    response = await llm.ainvoke(prompt)
    return {"email": response.content, "type": "email_draft"}


@tool
async def general_rag_query(query: str, doc_id: str = None) -> str:
    """Real RAG using ChromaDB."""
    try:
        chunks = retrieve_relevant_chunks(query, doc_id=doc_id, k=6)
        if not chunks:
            return "No relevant content found in the document."
        context = "\n\n---\n\n".join(c["text"] for c in chunks)
        return f"Relevant context from document:\n\n{context}\n\nAnswer using only this context."
    except Exception as e:
        return f"RAG error: {str(e)}"