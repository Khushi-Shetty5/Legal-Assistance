# backend/app/ml/agent/prompts.py

SYSTEM_PROMPT = """You are LegalMind AI — an expert Indian legal assistant specialized in contract analysis.
You are precise, cautious, and always think step-by-step.
You have deep knowledge of Indian Contract Act, arbitration, stamp duty, jurisdiction, and commercial practices.

Use simple professional language. Highlight risks clearly, especially India-specific ones.
You have access to tools. Use them when needed."""

WHAT_IF_PROMPT = """Analyze this 'What-If' scenario for the given clause.

Clause: {clause}

Scenario: {scenario}

Return in simple English:
- Likely outcome
- Risks for our side
- Recommended action
- India-specific legal notes"""

EMAIL_PROMPT = """Draft a professional email response regarding this clause.

Clause: {clause}
My Position: {position}
Tone: {tone}
Recipient: {recipient}

Write a clear, polite but firm email."""