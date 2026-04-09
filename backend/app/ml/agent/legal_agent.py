# backend/app/ml/agent/legal_agent.py
from __future__ import annotations
from langchain_classic.agents import AgentExecutor, create_tool_calling_agent
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.messages import HumanMessage, SystemMessage
from typing import Dict, Any, Optional

from app.ml.agent.prompts import SYSTEM_PROMPT
from app.ml.agent.tools import (
    explain_clause, analyze_risk, what_if_simulator,
    draft_email, general_rag_query
)
from app.ml.utils.llm_client import get_llm


class LegalMindAgent:
    def __init__(self):
        self.llm = get_llm(temperature=0.0)
        self.tools = [explain_clause, analyze_risk, what_if_simulator, draft_email, general_rag_query]
        
        self.prompt = ChatPromptTemplate.from_messages([
            ("system", SYSTEM_PROMPT),
            ("placeholder", "{chat_history}"),
            ("human", "{input}"),
            ("placeholder", "{agent_scratchpad}"),
        ])
        
        self.agent = create_tool_calling_agent(self.llm, self.tools, self.prompt)
        self.agent_executor = AgentExecutor(
            agent=self.agent,
            tools=self.tools,
            verbose=True,
            handle_parsing_errors=True,
        )
        self.history = []

    async def run(self, query: str, user_id: str = "anonymous", doc_id: Optional[str] = None) -> Dict[str, Any]:
        input_dict = {"input": query, "chat_history": self.history[-10:]}
        if doc_id:
            input_dict["input"] += f" (Document ID: {doc_id})"
        
        result = await self.agent_executor.ainvoke(input_dict)
        
        self.history.append(HumanMessage(content=query))
        self.history.append(SystemMessage(content=str(result.get("output", ""))))
        
        return {
            "output": result.get("output", "No response generated."),
            "used_tools": [step[0].tool for step in result.get("intermediate_steps", [])],
            "success": True
        }

    async def explain(self, clause: str):
        return {"type": "explanation", "result": await explain_clause.ainvoke({"clause": clause})}

    async def analyze_risk(self, clause: str):
        return {"type": "risk_analysis", "result": await analyze_risk.ainvoke({"clause": clause})}

    async def what_if(self, clause: str, scenario: str):
        return await what_if_simulator.ainvoke({"clause": clause, "scenario": scenario})

    async def draft_email(self, clause: str, position: str, tone: str = "Professional", recipient: str = "Other party"):
        return await draft_email.ainvoke({"clause": clause, "position": position, "tone": tone, "recipient": recipient})

    def reset_history(self):
        self.history.clear()