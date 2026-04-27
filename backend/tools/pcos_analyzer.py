"""
MCP Tool 4 — PCOS Pattern Analyzer
Deterministic pattern detection + LLM-generated insight text.
NOT a medical  diagnosis tool.

Standalone:  python -m tools.pcos_analyzer --history 28 30 27 35 40
In pipeline: analyze_pcos(cycle_history) -> dict
Via MCP:     POST /mcp/tools/call  {"name":"analyze_pcos","arguments":{...}}
"""
import os, json, argparse
from dotenv import load_dotenv
load_dotenv()

from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage

_llm = None

def _get_llm():
    global _llm
    if _llm is None:
        _llm = ChatGroq(
            model="llama-3.1-8b-instant",
            api_key=os.getenv("GROQ_API_KEY"),
            temperature=0.4,
        )
    return _llm

def analyze_pcos(cycle_history: list) -> dict:
    """
    Detect irregular patterns with deterministic math, then use LLM to write
    a warm, non-medical insight message.
    Returns: { status, message, insight, irregular, spread, average, risk_level }
    """
    if not cycle_history or len(cycle_history) < 2:
        return {
            "status":     "Insufficient Data",
            "message":    "Track more cycles to get pattern insights.",
            "insight":    "Log at least 2 cycles to unlock pattern analysis.",
            "irregular":  False,
            "spread":     0,
            "average":    0,
            "risk_level": "unknown",
        }

    # Deterministic math — always correct
    spread    = max(cycle_history) - min(cycle_history)
    average   = round(sum(cycle_history) / len(cycle_history), 1)
    irregular = spread > 7 or average > 35 or average < 21
    status    = "Irregular Pattern Detected" if irregular else "Normal Pattern"
    risk      = "elevated" if irregular else "normal"

    # LLM writes the human-friendly message and insight
    context = f"Cycle history: {cycle_history}. Average: {average} days. Spread: {spread} days. Pattern: {status}."
    prompt = f"""{context}

Write exactly 2 short sentences for a wellness app:
1. A warm non-medical message about what this pattern means (no diagnosis language).
2. A practical insight about what might cause this variation.

Return only the 2 sentences separated by a newline. No labels."""

    try:
        resp  = _get_llm().invoke([HumanMessage(content=prompt)])
        lines = [l.strip() for l in resp.content.strip().split("\n") if l.strip()]
        message = lines[0] if len(lines) > 0 else ("Your rhythm has been a little unpredictable." if irregular else "Your cycle looks consistent.")
        insight = lines[1] if len(lines) > 1 else "Keep tracking to understand your pattern better."
    except Exception:
        message = "Your rhythm has been a little unpredictable." if irregular else "Your cycle looks consistent."
        insight = "Keep tracking to understand your pattern better."

    return {
        "status":     status,
        "message":    message,
        "insight":    insight,
        "irregular":  irregular,
        "spread":     spread,
        "average":    average,
        "risk_level": risk,
    }

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="MCP Tool: PCOS Pattern Analyzer")
    parser.add_argument("--history", type=int, nargs="+", required=True)
    args = parser.parse_args()
    print(json.dumps(analyze_pcos(args.history), indent=2))
