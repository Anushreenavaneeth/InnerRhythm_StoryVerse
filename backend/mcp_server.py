"""
MCP Server — Model Context Protocol
Exposes all 8 tools as MCP-compatible JSON-RPC endpoints.

Modes:
  Modular  → POST /mcp/tools/call  (run any single tool independently)
  Pipeline → POST /analyze          (all 8 tools chained via LangGraph)
  Discover → GET  /mcp/tools/list   (schema for every tool)
"""
from typing import Any
from fastapi import APIRouter
from pydantic import BaseModel

from tools.cycle_phase import detect_phase
from tools.energy_predictor import predict_energy
from tools.symptom_mapper import map_symptoms
from tools.pcos_analyzer import analyze_pcos
from tools.performance_engine import get_performance_plan
from tools.character_generator import generate_character
from tools.story_generator import generate_story
from tools.validator import validate_output

router = APIRouter(prefix="/mcp", tags=["MCP"])

# ── Tool Registry — full MCP-compliant schemas ────────────────────────────────
TOOL_REGISTRY = {
    "detect_phase": {
        "description": "Detect menstrual cycle phase (Menstrual/Follicular/Ovulation/Luteal) from current day and cycle length. Pure logic, instant.",
        "mode": "logic",
        "inputSchema": {
            "type": "object",
            "properties": {
                "day":          {"type": "integer", "description": "Current day of the cycle (1-60)"},
                "cycle_length": {"type": "integer", "description": "Total cycle length in days (18-60)", "default": 28},
            },
            "required": ["day"],
        },
        "outputSchema": {
            "type": "object",
            "properties": {
                "phase":   {"type": "string"},
                "icon":    {"type": "string"},
                "tagline": {"type": "string"},
                "days":    {"type": "string"},
            }
        },
        "example": {"day": 10, "cycle_length": 28},
    },
    "predict_energy": {
        "description": "Predict energy level, focus, mood and a description based on cycle phase. Pure logic, instant.",
        "mode": "logic",
        "inputSchema": {
            "type": "object",
            "properties": {
                "phase": {"type": "string", "enum": ["Menstrual","Follicular","Ovulation","Luteal"]},
            },
            "required": ["phase"],
        },
        "outputSchema": {
            "type": "object",
            "properties": {
                "energy":      {"type": "string"},
                "focus":       {"type": "string"},
                "level":       {"type": "integer", "description": "0-100 energy score"},
                "mood":        {"type": "string"},
                "description": {"type": "string"},
            }
        },
        "example": {"phase": "Ovulation"},
    },
    "map_symptoms": {
        "description": "Categorize user-reported symptoms into physical, emotional, and energy-related groups using LLM.",
        "mode": "llm",
        "inputSchema": {
            "type": "object",
            "properties": {
                "symptoms": {"type": "array", "items": {"type": "string"}, "description": "List of symptom strings"},
            },
            "required": ["symptoms"],
        },
        "outputSchema": {
            "type": "object",
            "properties": {
                "physical":      {"type": "array", "items": {"type": "string"}},
                "emotional":     {"type": "array", "items": {"type": "string"}},
                "energy_related":{"type": "array", "items": {"type": "string"}},
            }
        },
        "example": {"symptoms": ["fatigue", "mood swings", "cramps"]},
    },
    "analyze_pcos": {
        "description": "Analyze cycle history for irregular patterns. Returns status, insight, and stats. NOT a medical diagnosis.",
        "mode": "logic",
        "inputSchema": {
            "type": "object",
            "properties": {
                "cycle_history": {"type": "array", "items": {"type": "integer"}, "description": "List of past cycle lengths in days"},
            },
            "required": ["cycle_history"],
        },
        "outputSchema": {
            "type": "object",
            "properties": {
                "status":     {"type": "string"},
                "message":    {"type": "string"},
                "insight":    {"type": "string"},
                "irregular":  {"type": "boolean"},
                "spread":     {"type": "number"},
                "average":    {"type": "number"},
                "risk_level": {"type": "string"},
            }
        },
        "example": {"cycle_history": [28, 30, 27, 35, 40]},
    },
    "get_performance_plan": {
        "description": "Generate a daily performance plan with tasks, things to avoid, and a motivational tip based on energy level.",
        "mode": "logic",
        "inputSchema": {
            "type": "object",
            "properties": {
                "energy_level": {"type": "string", "enum": ["Peak","Rising","Medium","Low"]},
            },
            "required": ["energy_level"],
        },
        "outputSchema": {
            "type": "object",
            "properties": {
                "headline": {"type": "string"},
                "tasks":    {"type": "array", "items": {"type": "string"}},
                "avoid":    {"type": "array", "items": {"type": "string"}},
                "tip":      {"type": "string"},
                "emoji":    {"type": "string"},
            }
        },
        "example": {"energy_level": "Low"},
    },
    "generate_character": {
        "description": "Generate a unique fictional wellness character with name, personality, element, and phase-specific traits.",
        "mode": "llm",
        "inputSchema": {
            "type": "object",
            "properties": {
                "genre": {"type": "string", "description": "Character genre/style", "default": "anime/fantasy"},
            },
            "required": [],
        },
        "outputSchema": {
            "type": "object",
            "properties": {
                "name":         {"type": "string"},
                "title":        {"type": "string"},
                "role":         {"type": "string"},
                "personality":  {"type": "string"},
                "energy_style": {"type": "string"},
                "phase_traits": {"type": "object"},
                "color":        {"type": "string"},
                "element":      {"type": "string"},
            }
        },
        "example": {"genre": "dark fantasy"},
    },
    "generate_story": {
        "description": "Generate a cinematic character-driven story with intro, today's narrative, suggestion, and optional PCOS insight.",
        "mode": "llm",
        "inputSchema": {
            "type": "object",
            "properties": {
                "character": {"type": "object", "description": "Character object from generate_character"},
                "phase":     {"type": "string"},
                "energy":    {"type": "object", "description": "Energy object from predict_energy"},
                "pcos":      {"type": "object", "description": "PCOS object from analyze_pcos"},
            },
            "required": ["character", "phase", "energy", "pcos"],
        },
        "outputSchema": {
            "type": "object",
            "properties": {
                "intro":        {"type": "string", "description": "One-line character intro"},
                "story":        {"type": "string", "description": "2-3 sentence cinematic story"},
                "suggestion":   {"type": "string", "description": "One practical suggestion"},
                "pcos_insight": {"type": "string", "description": "Optional — only if irregular pattern"},
            }
        },
        "example": {
            "character": {"name": "Aira", "title": "The Calm Warrior"},
            "phase": "Luteal",
            "energy": {"energy": "Medium", "focus": "Moderate"},
            "pcos": {"irregular": False},
        },
    },
}

# ── MCP Endpoints ─────────────────────────────────────────────────────────────
@router.get("/tools/list")
def mcp_list_tools():
    """MCP: discover all available tools with full schemas."""
    return {
        "protocol": "MCP",
        "version":  "1.0",
        "tools": [{"name": name, **meta} for name, meta in TOOL_REGISTRY.items()],
    }

@router.get("/tools/list/{name}")
def mcp_get_tool(name: str):
    """MCP: get schema for a single tool."""
    if name not in TOOL_REGISTRY:
        return {"error": f"Unknown tool '{name}'", "available": list(TOOL_REGISTRY.keys())}
    return {"name": name, **TOOL_REGISTRY[name]}

class CallRequest(BaseModel):
    name:      str
    arguments: dict = {}

@router.post("/tools/call")
def mcp_call_tool(req: CallRequest):
    """MCP: invoke a single tool by name (modular mode)."""
    if req.name not in TOOL_REGISTRY:
        return {"error": f"Unknown tool '{req.name}'", "available": list(TOOL_REGISTRY.keys())}
    try:
        result = _dispatch(req.name, req.arguments)
        return {"tool": req.name, "result": result}
    except KeyError as e:
        return {"tool": req.name, "error": f"Missing required argument: {e}"}
    except Exception as e:
        return {"tool": req.name, "error": str(e)}

# ── Dispatch ──────────────────────────────────────────────────────────────────
def _dispatch(name: str, args: dict) -> Any:
    if name == "detect_phase":
        return detect_phase(args["day"], args.get("cycle_length", 28))

    if name == "predict_energy":
        return predict_energy(args["phase"])

    if name == "map_symptoms":
        return map_symptoms(args.get("symptoms", []))

    if name == "analyze_pcos":
        return analyze_pcos(args.get("cycle_history", []))

    if name == "get_performance_plan":
        return get_performance_plan(args["energy_level"])

    if name == "generate_character":
        return generate_character(args.get("genre", "anime/fantasy"))

    if name == "generate_story":
        return generate_story(
            args["character"], args["phase"],
            args["energy"],    args["pcos"],
        )

    if name == "validate_output":
        return validate_output(args["story"])
