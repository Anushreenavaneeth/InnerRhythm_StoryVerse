"""MCP Tool 8 — Output Validator (Groq LLM)"""
import os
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
            temperature=0.2,
        )
    return _llm

def validate_output(story: str) -> str:
    prompt = f"""Review this wellness app story. Ensure:
1. NO medical diagnosis
2. NO harmful advice
3. Warm and supportive tone
4. Clear and easy to understand

If it's fine, return it exactly as-is.
If it needs minor fixes, fix and return the improved version.
Return ONLY the story text, nothing else.

Story: {story}"""

    try:
        resp = _get_llm().invoke([HumanMessage(content=prompt)])
        return resp.content.strip()
    except Exception:
        return story  # fallback: return original if validation fails
