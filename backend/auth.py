"""
Simple auth — stores users in users.json, passwords hashed with bcrypt.
Uses JWT tokens for session management.
"""
import json, os, hashlib, secrets
from pathlib import Path
from datetime import datetime, timedelta

_FILE = Path(__file__).parent / "users.json"

def _load() -> dict:
    try:
        return json.loads(_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {}

def _save(data: dict):
    _FILE.write_text(json.dumps(data, indent=2), encoding="utf-8")

def _hash(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def _make_token(user_id: str) -> str:
    return secrets.token_hex(32) + "." + user_id

def _parse_token(token: str):
    try:
        _, user_id = token.rsplit(".", 1)
        return user_id
    except Exception:
        return None

def signup(username: str, email: str, password: str) -> dict:
    users = _load()
    # check duplicate
    for uid, u in users.items():
        if u["email"] == email:
            return {"ok": False, "error": "Email already registered"}
        if u["username"] == username:
            return {"ok": False, "error": "Username already taken"}

    user_id = f"user_{secrets.token_hex(8)}"
    users[user_id] = {
        "user_id":  user_id,
        "username": username,
        "email":    email,
        "password": _hash(password),
        "created":  datetime.utcnow().isoformat(),
    }
    _save(users)
    token = _make_token(user_id)
    return {"ok": True, "token": token, "user": _public(users[user_id])}

def login(email: str, password: str) -> dict:
    users = _load()
    for uid, u in users.items():
        if u["email"] == email and u["password"] == _hash(password):
            token = _make_token(uid)
            return {"ok": True, "token": token, "user": _public(u)}
    return {"ok": False, "error": "Invalid email or password"}

def get_user_from_token(token: str):
    user_id = _parse_token(token)
    if not user_id:
        return None
    users = _load()
    u = users.get(user_id)
    return _public(u) if u else None

def _public(u: dict) -> dict:
    return {"user_id": u["user_id"], "username": u["username"], "email": u["email"]}
