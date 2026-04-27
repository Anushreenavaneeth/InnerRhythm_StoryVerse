"""
LangGraph pipeline — chains all 8 MCP tools as graph nodes.
State flows left to right; each node calls the tool and writes output back to state.
"""
import json
from typing import TypedDict, Optional, List
from langgraph.graph import StateGraph, END

from tools.cycle_phase import detect_phase
from tools.energy_predictor import predict_energy
from tools.symptom_mapper import map_symptoms
from tools.pcos_analyzer import analyze_pcos
from tools.performance_engine import get_performance_plan
from tools.character_generator import generate_character
from tools.story_generator import generate_story
from tools.validator import validate_output
from memory import load_memory, update_memory

# ── State schema ──────────────────────────────────────────────────────────────
class RhythmState(TypedDict):
    user_id:         str
    day:             int
    cycle_length:    int
    symptoms:        List[str]
    genre:           str
    cycle_history:   List[int]
    phase:           Optional[str]
    phase_info:      Optional[dict]
    energy:          Optional[dict]
    mapped_symptoms: Optional[dict]
    pcos:            Optional[dict]
    plan:            Optional[dict]
    character:       Optional[dict]
    story:           Optional[dict]
    final_story:     Optional[dict]

# ── Nodes ─────────────────────────────────────────────────────────────────────
def node_load_memory(state: RhythmState) -> dict:
    mem  = load_memory()
    user = mem.get(state["user_id"], {"cycles": [], "symptoms": []})
    history = state.get("cycle_history") or []
    if not history:
        history = user.get("cycles", [])
        if state["cycle_length"] not in history:
            history = history + [state["cycle_length"]]
    return {"cycle_history": history}

def node_detect_phase(state: RhythmState) -> dict:
    result = detect_phase(state["day"], state["cycle_length"])
    # detect_phase now returns a dict — extract the phase string
    phase = result.get("phase", result) if isinstance(result, dict) else result
    return {"phase": phase, "phase_info": result}

def node_predict_energy(state: RhythmState) -> dict:
    return {"energy": predict_energy(state["phase"])}

def node_map_symptoms(state: RhythmState) -> dict:
    return {"mapped_symptoms": map_symptoms(state["symptoms"])}

def node_analyze_pcos(state: RhythmState) -> dict:
    return {"pcos": analyze_pcos(state["cycle_history"])}

def node_performance_plan(state: RhythmState) -> dict:
    return {"plan": get_performance_plan(state["energy"]["energy"], state["phase"])}

def node_generate_character(state: RhythmState) -> dict:
    return {"character": generate_character(state.get("genre", "anime/fantasy"))}

def node_generate_story(state: RhythmState) -> dict:
    return {"story": generate_story(
        state["character"], state["phase"],
        state["energy"],    state["pcos"],
    )}

def node_validate(state: RhythmState) -> dict:
    # Validate the main story text, keep the rest of the dict intact
    story_dict = state["story"] or {}
    validated_story = validate_output(story_dict.get("story", ""))
    return {"final_story": {**story_dict, "story": validated_story}}

def node_save_memory(state: RhythmState) -> dict:
    update_memory(state["user_id"], {
        "cycle_length": state["cycle_length"],
        "day":          state["day"],
        "phase":        state["phase"],
        "energy":       state["energy"].get("energy", "") if state["energy"] else "",
        "symptoms":     state["symptoms"],
    })
    return {}

# ── Build & compile graph ─────────────────────────────────────────────────────
def _build():
    g = StateGraph(RhythmState)

    g.add_node("load_memory",        node_load_memory)
    g.add_node("detect_phase",       node_detect_phase)
    g.add_node("predict_energy",     node_predict_energy)
    g.add_node("map_symptoms",       node_map_symptoms)
    g.add_node("analyze_pcos",       node_analyze_pcos)
    g.add_node("performance_plan",   node_performance_plan)
    g.add_node("generate_character", node_generate_character)
    g.add_node("generate_story",     node_generate_story)
    g.add_node("validate",           node_validate)
    g.add_node("save_memory",        node_save_memory)

    g.set_entry_point("load_memory")
    g.add_edge("load_memory",        "detect_phase")
    g.add_edge("detect_phase",       "predict_energy")
    g.add_edge("predict_energy",     "map_symptoms")
    g.add_edge("map_symptoms",       "analyze_pcos")
    g.add_edge("analyze_pcos",       "performance_plan")
    g.add_edge("performance_plan",   "generate_character")
    g.add_edge("generate_character", "generate_story")
    g.add_edge("generate_story",     "validate")
    g.add_edge("validate",           "save_memory")
    g.add_edge("save_memory",        END)

    return g.compile()

rhythm_graph = _build()

# ── Public API ────────────────────────────────────────────────────────────────
def run_pipeline(data: dict) -> dict:
    result = rhythm_graph.invoke({
        "user_id":       data.get("user_id", "default"),
        "day":           data["day"],
        "cycle_length":  data["cycle_length"],
        "symptoms":      data.get("symptoms", []),
        "genre":         data.get("genre", "anime/fantasy"),
        "cycle_history": data.get("cycle_history", []),
        "phase": None, "phase_info": None, "energy": None, "mapped_symptoms": None,
        "pcos": None, "plan": None, "character": None,
        "story": None, "final_story": None,
    })
    return {
        "phase":     result["phase"],
        "energy":    result["energy"],
        "symptoms":  result["mapped_symptoms"],
        "pcos":      result["pcos"],
        "plan":      result["plan"],
        "character": result["character"],
        "story":     result["final_story"],   # dict: {intro, story, suggestion, pcos_insight?}
    }
