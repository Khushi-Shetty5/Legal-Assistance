from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from app.ml.agent.legal_agent import LegalMindAgent

router = APIRouter(prefix="/api/agent", tags=["agent"])

_agent_instance: Optional[LegalMindAgent] = None

def get_agent() -> LegalMindAgent:
    global _agent_instance
    if _agent_instance is None:
        _agent_instance = LegalMindAgent()
    return _agent_instance


# Request models (same as before)
class QueryRequest(BaseModel):
    query: str
    user_id: Optional[str] = "anonymous"
    doc_id: Optional[str] = None

class ExplainRequest(BaseModel):
    clause: str
    user_id: Optional[str] = "anonymous"

class WhatIfRequest(BaseModel):
    clause: str
    scenario: str
    user_id: Optional[str] = "anonymous"

class EmailRequest(BaseModel):
    clause: str
    position: str
    tone: Optional[str] = "Professional"
    recipient: Optional[str] = "Other party"
    user_id: Optional[str] = "anonymous"

class DwellTimeRequest(BaseModel):
    page_content: str
    page_number: Optional[int] = None
    dwell_seconds: Optional[int] = 30
    user_id: Optional[str] = "anonymous"


@router.post("/query")
async def general_query(req: QueryRequest):
    agent = get_agent()
    return await agent.run(req.query, user_id=req.user_id, doc_id=req.doc_id)

@router.post("/explain")
async def explain_clause(req: ExplainRequest):
    agent = get_agent()
    return await agent.explain(req.clause)

@router.post("/risk")
async def analyze_risk(req: ExplainRequest):
    agent = get_agent()
    return await agent.analyze_risk(req.clause)

@router.post("/whatif")
async def what_if_simulation(req: WhatIfRequest):
    agent = get_agent()
    return await agent.what_if(req.clause, req.scenario)

@router.post("/email")
async def draft_email(req: EmailRequest):
    agent = get_agent()
    return await agent.draft_email(req.clause, req.position, req.tone, req.recipient)

@router.post("/dwell-explain")
async def dwell_time_explainer(req: DwellTimeRequest):
    agent = get_agent()
    result = await agent.explain(req.page_content[:1500])
    result["page_number"] = req.page_number
    result["triggered_by"] = "dwell_time"
    return result

@router.post("/reset")
async def reset_conversation(user_id: str = "anonymous"):
    agent = get_agent()
    agent.reset_history()
    return {"status": "success", "message": "Conversation history cleared"}