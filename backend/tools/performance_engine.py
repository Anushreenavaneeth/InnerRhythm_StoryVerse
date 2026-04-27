"""
MCP Tool 5 — Performance Strategy Engine
Deterministic task lists + LLM-generated headline and tip.

Standalone:  python -m tools.performance_engine --energy Peak --phase Ovulation
In pipeline: get_performance_plan(energy_level, phase) -> dict
Via MCP:     POST /mcp/tools/call  {"name":"get_performance_plan","arguments":{...}}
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
            temperature=0.6,
        )
    return _llm

# ── Deterministic task/avoid lists (always correct) ───────────────────────────
_PLANS = {
    "Peak": {
        "tasks": ["Deep work & complex problems", "Creative projects", "Important meetings", "New challenges", "Physical training"],
        "avoid": ["Procrastination", "Mindless scrolling"],
        "emoji": "⚡",
    },
    "Rising": {
        "tasks": ["Planning & strategy", "Learning new skills", "Collaborative work", "Exercise", "Starting new projects"],
        "avoid": ["Isolation", "Skipping workouts"],
        "emoji": "🌱",
    },
    "Medium": {
        "tasks": ["Admin & organisation", "Reviewing work", "Light meetings", "Journaling", "Meal prep"],
        "avoid": ["High-pressure deadlines", "Overcommitting"],
        "emoji": "🌙",
    },
    "Low": {
        "tasks": ["Gentle rest", "Light stretching or yoga", "Short walks", "Self-care rituals", "Creative journaling"],
        "avoid": ["Heavy workloads", "Stressful decisions", "Skipping sleep"],
        "emoji": "🌑",
    },
}

def get_performance_plan(energy_level: str, phase: str = "") -> dict:
    """
    Return deterministic task lists, then use LLM to write a personalised
    headline and motivational tip.
    Returns: { headline, tasks, avoid, tip, emoji }
    """
    base = _PLANS.get(energy_level, _PLANS["Medium"])
    phase_ctx = f" during the {phase} phase" if phase else ""

    prompt = f"""You are a warm wellness performance coach. Someone has {energy_level} energy{phase_ctx}.

Write exactly 2 short lines:
1. A punchy one-line headline capturing today's energy vibe (max 10 words).
2. A warm motivational tip for today (max 15 words).

Return only the 2 lines separated by a newline. No labels."""

    try:
        resp  = _get_llm().invoke([HumanMessage(content=prompt)])
        lines = [l.strip() for l in resp.content.strip().split("\n") if l.strip()]
        headline = lines[0] if len(lines) > 0 else f"{energy_level} energy day — pace yourself."
        tip      = lines[1] if len(lines) > 1 else "Listen to your body today."
    except Exception:
        headline = f"{energy_level} energy day — pace yourself."
        tip      = "Listen to your body today."

    return {
        "headline": headline,
        "tasks":    base["tasks"],
        "avoid":    base["avoid"],
        "tip":      tip,
        "emoji":    base["emoji"],
    }

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="MCP Tool: Performance Strategy Engine")
    parser.add_argument("--energy", type=str, required=True, choices=["Peak", "Rising", "Medium", "Low"])
    parser.add_argument("--phase",  type=str, default="")
    args = parser.parse_args()
    print(json.dumps(get_performance_plan(args.energy, args.phase), indent=2))
