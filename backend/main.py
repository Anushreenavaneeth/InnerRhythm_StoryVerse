from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

from graph import run_pipeline
from mcp_server import router as mcp_router
from memory import load_memory
from auth import signup, login, get_user_from_token

app = FastAPI(title="AI Inner Rhythm Storyverse", version="2.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True,
allow_methods=["*"], allow_headers=["*"])
app.include_router(mcp_router)

# ── Auth models ───────────────────────────────────────────────────────────────
class SignupRequest(BaseModel):
    username: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

# ── Analyze model ─────────────────────────────────────────────────────────────
class AnalyzeRequest(BaseModel):
    user_id:       str
    day:           int
    cycle_length:  int
    symptoms:      List[str] = []
    genre:         Optional[str] = "anime/fantasy"
    cycle_history: Optional[List[int]] = []

# ── Auth routes ───────────────────────────────────────────────────────────────
@app.post("/auth/signup")
def auth_signup(data: SignupRequest):
    result = signup(data.username, data.email, data.password)
    if not result["ok"]:
        raise HTTPException(status_code=400, detail=result["error"])
    return result

@app.post("/auth/login")
def auth_login(data: LoginRequest):
    result = login(data.email, data.password)
    if not result["ok"]:
        raise HTTPException(status_code=401, detail=result["error"])
    return result

@app.get("/auth/me")
def auth_me(authorization: Optional[str] = Header(None)):
    token = (authorization or "").replace("Bearer ", "")
    user = get_user_from_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return user

# ── Core routes ───────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"message": "AI Inner Rhythm Storyverse 🌙"}

@app.post("/analyze")
def analyze(data: AnalyzeRequest, authorization: Optional[str] = Header(None)):
    token = (authorization or "").replace("Bearer ", "")
    user = get_user_from_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="Please log in first")
    try:
        return run_pipeline(data.model_dump())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/memory/{user_id}")
def get_memory(user_id: str, authorization: Optional[str] = Header(None)):
    token = (authorization or "").replace("Bearer ", "")
    user = get_user_from_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="Please log in first")
    mem = load_memory()
    return mem.get(user_id, {"cycles": [], "logs": []})

@app.get("/calendar/{user_id}")
def get_calendar(user_id: str, authorization: Optional[str] = Header(None)):
    token = (authorization or "").replace("Bearer ", "")
    user = get_user_from_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="Please log in first")
    from memory import get_user_history
    return get_user_history(user_id)
