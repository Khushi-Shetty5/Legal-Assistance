# backend/app/ml/test_day1.py
# Run from backend/app directory:  python ml/test_day1.py

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from ml.agent.legal_agent import LegalMindAgent

SAMPLE_CLAUSE = (
    "The employer may terminate this agreement without cause upon giving "
    "15 days written notice. All intellectual property created during "
    "employment remains the exclusive property of the company."
)

RISKY_CLAUSE = (
    "The company reserves the right to modify the terms of this agreement "
    "at any time without prior notice to the employee. Continued employment "
    "constitutes acceptance of the modified terms."
)

def sep(title):
    print(f"\n{'='*60}")
    print(f"  {title}")
    print('='*60)

def run_test(agent, label, method, *args):
    sep(label)
    result = method(*args)
    print("STATUS:", result["status"])
    print("TOOLS USED:", [t["tool"] for t in result.get("tools_used", [])])
    print("\nOUTPUT:\n", result["output"])

def main():
    print("\n🧠 LegalMind AI — Day 1 Full Test (6 Tools)")
    agent = LegalMindAgent()

    run_test(agent, "TEST 1: Explain Clause",
             agent.explain, SAMPLE_CLAUSE)

    run_test(agent, "TEST 2: Risk Analysis",
             agent.analyze_risk, RISKY_CLAUSE)

    run_test(agent, "TEST 3: What-If Simulator",
             agent.what_if,
             SAMPLE_CLAUSE,
             "What if the company fires me on the 10th day after a verbal agreement to extend?")

    run_test(agent, "TEST 4: Decision Engine",
             agent.decide,
             RISKY_CLAUSE,
             "I am a software engineer joining a startup. I have no other offers right now.")

    run_test(agent, "TEST 5: Email Response Automation",
             agent.draft_email,
             SAMPLE_CLAUSE,
             "I want to negotiate the notice period to 30 days",
             "Professional",
             "Employer")

    run_test(agent, "TEST 6: Page Auto-Explainer (dwell-time trigger)",
             agent.auto_explain_page,
             """Section 12 — Indemnification and Limitation of Liability.
             The Employee shall indemnify and hold harmless the Company, its officers,
             directors, and agents from any claims, damages, losses, or expenses
             (including attorney fees) arising out of or related to: (a) any breach
             of this Agreement by Employee; (b) Employee's gross negligence or willful
             misconduct; (c) any third-party claims related to work product delivered
             by Employee under this Agreement, to the maximum extent permitted by law.""")

    sep("✅ ALL TESTS COMPLETE")
    print("Agent is live with 6 tools.\n")

if __name__ == "__main__":
    main()