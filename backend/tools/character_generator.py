"""MCP Tool 6 — Character Generator (Groq LLM)"""
import os, json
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

_FALLBACK = {
    "name": "Aira",
    "title": "The Calm Warrior",
    "role": "Guardian of Inner Tides",
    "personality": "Aira moves like water — gentle but unstoppable. She knows when to fight and when to flow.",
    "energy_style": "calm tides that rise into waves",
    "phase_traits": {
        "Menstrual": "retreats to her sanctuary to restore power",
        "Follicular": "begins her training with renewed focus",
        "Ovulation": "stands at full power, ready for any challenge",
        "Luteal": "reflects on battles won, preparing for rest",
    },
    "color": "#8B5CF6",
    "element": "water",
}

def generate_character(genre: str = "anime/fantasy") -> dict:
    prompt = f"""Create a unique fictional character inspired by {genre} for a wellness app.

Return ONLY valid JSON with exactly these fields, no explanation:
{{
  "name": "character name",
  "title": "short title like The Storm Weaver",
  "role": "their role or archetype",
  "personality": "2-3 sentence personality description",
  "energy_style": "how they express energy",
  "phase_traits": {{
    "Menstrual": "how they act in rest phase",
    "Follicular": "how they act in rising phase",
    "Ovulation": "how they act at peak",
    "Luteal": "how they act in reflection phase"
  }},
  "color": "#hexcolor",
  "element": "fire or water or earth or air or lightning or shadow or light"
}}"""

    try:
        resp = _get_llm().invoke([HumanMessage(content=prompt)])
        text = resp.content.strip()
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        result = json.loads(text.strip())
        result["genre"] = genre   # always stamp the genre so frontend knows which avatar to render
        return result
    except Exception:
        return {**_FALLBACK, "genre": genre}
