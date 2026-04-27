"""
MCP Tool 1 — Cycle Phase Detector
Deterministic phase calculation + LLM-generated description.

Standalone:  python -m tools.cycle_phase --day 10 --cycle_length 28
In pipeline: detect_phase(day, cycle_length) -> dict
Via MCP:     POST /mcp/tools/call  {"name":"detect_phase","arguments":{...}}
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

# ── Deterministic phase calculation (always correct) ─────────────────────────
_PHASE_BASE = {
    "Menstrual":  {"icon": "🌑", "tagline": "Rest & Restore",    "days": "1–5"},
    "Follicular": {"icon": "🌱", "tagline": "Rise & Build",      "days": "6–13"},
    "Ovulation":  {"icon": "☀️",  "tagline": "Peak Power",        "days": "14"},
    "Luteal":     {"icon": "🌙", "tagline": "Reflect & Prepare", "days": "15–end"},
}

def _calc_phase(day: int, cycle_length: int) -> str:
    """Pure deterministic phase calculation — never wrong."""
    if day <= 5:
        return "Menstrual"
    elif day <= 13:
        return "Follicular"
    elif day == 14:
        return "Ovulation"
    else:
        return "Luteal"

def detect_phase(day: int, cycle_length: int) -> dict:
    """
    Detect cycle phase with deterministic logic, then use LLM to write
    a warm personalised description for that phase.
    Returns: { phase, icon, tagline, days, description }
    """
    # Step 1 — always correct phase from math
    phase = _calc_phase(day, cycle_length)
    base  = _PHASE_BASE[phase]

    # Step 2 — LLM writes the description only
    prompt = f"""You are a warm wellness guide. Write ONE sentence (max 20 words) describing how the {phase} phase of the menstrual cycle feels emotionally and physically. Be poetic and supportive. No medical terms. Return only the sentence."""

    try:
        resp = _get_llm().invoke([HumanMessage(content=prompt)])
        description = resp.content.strip().strip('"').strip("'")
    except Exception:
        description = f"The {phase} phase is a time to honour your body's natural rhythm."

    return {
        "phase":       phase,
        "icon":        base["icon"],
        "tagline":     base["tagline"],
        "days":        base["days"],
        "description": description,
    }

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="MCP Tool: Cycle Phase Detector")
    parser.add_argument("--day",          type=int, required=True)
    parser.add_argument("--cycle_length", type=int, default=28)
    args = parser.parse_args()
    print(json.dumps(detect_phase(args.day, args.cycle_length), indent=2))
