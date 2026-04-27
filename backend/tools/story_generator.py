"""
MCP Tool 7 — Story Generator (Groq LLM)
Generates a cinematic, character-driven story from cycle data.

Standalone:  python -m tools.story_generator --phase Luteal --energy Medium --name Aira
In pipeline: generate_story(character, phase, energy, pcos) -> dict
Via MCP:     POST /mcp/tools/call  {"name":"generate_story","arguments":{...}}
"""
import os, argparse, json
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
            temperature=0.9,
        )
    return _llm

# ── Phase narrative context ───────────────────────────────────────────────────
_PHASE_NARRATIVE = {
    "Menstrual":  "in her rest phase — she's pulling back her power inward, like a warrior sheathing her sword",
    "Follicular": "in her rising phase — she's waking up, sharpening her blade, ready to train again",
    "Ovulation":  "at her absolute peak — standing in full light, unstoppable and magnetic",
    "Luteal":     "in her reflection phase — battle-worn but wise, preparing for the next cycle",
}

_ENERGY_NARRATIVE = {
    "Peak":   "Her power is at its fullest. The world feels within reach.",
    "Rising": "Her strength is building, like a tide coming in.",
    "Medium": "She moves at a steady, deliberate pace — not rushing, not stopping.",
    "Low":    "She is not at full strength today — and that's exactly as it should be.",
}

# ── Core logic ────────────────────────────────────────────────────────────────
def generate_story(character: dict, phase: str, energy: dict, pcos: dict) -> dict:
    """
    Generate a cinematic character-driven story.
    Returns dict with: intro, story, suggestion, pcos_insight (if irregular).
    """
    name         = character.get("name", "Aira")
    title        = character.get("title", "The Warrior")
    personality  = character.get("personality", "a calm warrior")
    trait        = character.get("phase_traits", {}).get(phase, "navigating her journey")
    energy_lvl   = energy.get("energy", "Medium")
    focus_lvl    = energy.get("focus", "Moderate")
    phase_narr   = _PHASE_NARRATIVE.get(phase, "on her journey")
    energy_narr  = _ENERGY_NARRATIVE.get(energy_lvl, "")
    pcos_note    = f"\nAlso: {pcos.get('message', '')}" if pcos.get("irregular") else ""

    prompt = f"""You are writing for a beautiful wellness app. Write in the style of a warm, cinematic narrator — like a fantasy novel meets a best friend.

CHARACTER: {name}, {title}
Personality: {personality}
Right now: {name} is {phase_narr}.
What she does: {trait}
Energy: {energy_lvl} | Focus: {focus_lvl}
{energy_narr}
{pcos_note}

Write EXACTLY this structure, each on its own line, no labels, no extra text:

Line 1 (Character Intro — 1 sentence, poetic, like "Meet [name], [poetic description of who they are]"):
Line 2 (Today's Story — 2-3 sentences, cinematic, use the character's name, describe what they're going through TODAY in story form, end with something empowering):
Line 3 (One-line suggestion — practical, warm, starts with an action word):

Rules:
- No medical terms ever
- Sound like a narrator who deeply cares about this character
- Make it feel personal and alive, not generic
- Under 100 words total
- Return ONLY the 3 lines, nothing else"""

    resp = _get_llm().invoke([HumanMessage(content=prompt)])
    raw  = resp.content.strip()
    lines = [l.strip() for l in raw.split("\n") if l.strip()]

    # Parse into structured output
    intro      = lines[0] if len(lines) > 0 else f"Meet {name}, a warrior whose strength comes in waves."
    story      = lines[1] if len(lines) > 1 else f"{name} is navigating today with quiet strength."
    suggestion = lines[2] if len(lines) > 2 else "Take it one step at a time today."

    result = {
        "intro":      intro,
        "story":      story,
        "suggestion": suggestion,
    }

    if pcos.get("irregular"):
        result["pcos_insight"] = (
            f"{name}'s rhythm has been a little unpredictable lately. "
            "It may just be her body finding its new beat — but keeping track helps her understand the pattern."
        )

    return result

# ── Standalone entry point ────────────────────────────────────────────────────
if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="MCP Tool: Story Generator")
    parser.add_argument("--phase",  type=str, default="Luteal")
    parser.add_argument("--energy", type=str, default="Medium")
    parser.add_argument("--name",   type=str, default="Aira")
    parser.add_argument("--title",  type=str, default="The Calm Warrior")
    args = parser.parse_args()

    char  = {"name": args.name, "title": args.title, "personality": "a calm warrior",
             "phase_traits": {args.phase: "navigating her journey"}}
    nrg   = {"energy": args.energy, "focus": "Moderate"}
    pcos  = {"irregular": False}
    print(json.dumps(generate_story(char, args.phase, nrg, pcos), indent=2))
