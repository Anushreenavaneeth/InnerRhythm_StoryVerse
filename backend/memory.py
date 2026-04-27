"""
Persistent memory — stores cycle logs with dates per user.
Each log entry: { date, day, cycle_length, phase, energy, symptoms }
"""
import json
from pathlib import Path
from datetime import datetime

_FILE = Path(__file__).parent / "memory.json"

def load_memory() -> dict:
    try:
        return json.loads(_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {}

def save_memory(data: dict):
    _FILE.write_text(json.dumps(data, indent=2), encoding="utf-8")

def update_memory(user_id: str, new_data: dict):
    memory = load_memory()
    if user_id not in memory:
        memory[user_id] = {"cycles": [], "logs": []}

    # Legacy compat — keep cycles list
    cycle_len = new_data.get("cycle_length")
    if cycle_len and cycle_len not in memory[user_id].get("cycles", []):
        memory[user_id].setdefault("cycles", []).append(cycle_len)

    # Dated log entry
    log_entry = {
        "date":         datetime.utcnow().strftime("%Y-%m-%d"),
        "day":          new_data.get("day", 1),
        "cycle_length": cycle_len,
        "phase":        new_data.get("phase", ""),
        "energy":       new_data.get("energy", ""),
        "symptoms":     new_data.get("symptoms", []),
    }
    memory[user_id].setdefault("logs", []).append(log_entry)

    # Keep last 12 cycles, last 365 logs
    memory[user_id]["cycles"] = memory[user_id]["cycles"][-12:]
    memory[user_id]["logs"]   = memory[user_id]["logs"][-365:]

    save_memory(memory)

def get_user_history(user_id: str) -> dict:
    return load_memory().get(user_id, {"cycles": [], "logs": []})
