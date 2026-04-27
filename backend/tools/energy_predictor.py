"""
MCP Tool 2 — Energy & Focus Predictor
Deterministic energy mapping + LLM-generated description.

Standalone:  python -m tools.energy_predictor --phase Ovulation
In pipeline: predict_energy(phase) -> dict
Via MCP:     POST /mcp/tools/call  {"name":"predict_energy","arguments":{...}}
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

# ── Deterministic mapping (always correct) ────────────────────────────────────
_ENERGY_BASE = {
    "Menstrual":  {"energy": "Low",    "focus": "Low",       "level": 20, "mood": "Introspective"},
    "Follicular": {"energy": "Rising",  "focus": "High",      "level": 65, "mood": "Optimistic"},
    "Ovulation":  {"energy": "Peak",    "focus": "Very High", "level": 95, "mood": "Magnetic"},
    "Luteal":     {"energy": "Medium",  "focus": "Moderate",  "level": 50, "mood": "Reflective"},
}

def predict_energy(phase: str) -> dict:
    """
    Predict energy/focus with deterministic mapping, then use LLM to write
    a warm description of how this energy feels.
    Returns: { energy, focus, level, mood, description }
    """
    base = _ENERGY_BASE.get(phase, _ENERGY_BASE["Luteal"])

    prompt = f"""You are a warm wellness guide. Write ONE sentence (max 20 words) describing how {base['energy']} energy during the {phase} phase feels in daily life. Be warm and relatable. No medical terms. Return only the sentence."""

    try:
        resp = _get_llm().invoke([HumanMessage(content=prompt)])
        description = resp.content.strip().strip('"').strip("'")
    except Exception:
        description = f"Your energy is {base['energy'].lower()} right now — honour where you are."

    return {**base, "description": description}

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="MCP Tool: Energy & Focus Predictor")
    parser.add_argument("--phase", type=str, required=True,
                        choices=["Menstrual", "Follicular", "Ovulation", "Luteal"])
    args = parser.parse_args()
    print(json.dumps(predict_energy(args.phase), indent=2))
