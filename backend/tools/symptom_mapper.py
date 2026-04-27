"""MCP Tool 3 — Symptom Mapper (Groq LLM)"""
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
            temperature=0.3,
        )
    return _llm

def map_symptoms(symptoms: list) -> dict:
    if not symptoms:
        return {"physical": [], "emotional": [], "energy_related": []}

    prompt = f"""Categorize these symptoms into physical, emotional, and energy-related.
Symptoms: {', '.join(symptoms)}

Return ONLY valid JSON, no explanation:
{{"physical": [], "emotional": [], "energy_related": []}}"""

    try:
        resp = _get_llm().invoke([HumanMessage(content=prompt)])
        text = resp.content.strip()
        # strip markdown code fences if present
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        return json.loads(text.strip())
    except Exception:
        return {"physical": symptoms, "emotional": [], "energy_related": []}
