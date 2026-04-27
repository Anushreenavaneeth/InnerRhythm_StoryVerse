# 🌙 AI Inner Rhythm Storyverse

## Free LLM API — Groq (recommended)
- Sign up at https://console.groq.com (Google login, no card needed)
- Free tier: 14,400 requests/day on Llama 3
- Create an API key and paste it below

## Setup

Edit `.env`:
```env
GROQ_API_KEY=gsk_your_key_here
```

Install backend dependencies:
```bash
pip install -r requirements.txt
```

Install frontend dependencies:
```bash
cd frontend
npm install
```

---

## Run Backend
```bash
cd backend
..\venv\Scripts\uvicorn main:app --reload --port 8000
```

Docs at: http://localhost:8000/docs

---

## Run Frontend
```bash
cd frontend
npm run dev
```

App at: http://localhost:5173

---

## API Reference

| Method | Path | Description |
|--------|------|-------------|
| POST | `/analyze` | Full LangGraph pipeline (all 8 tools chained) |
| GET | `/mcp/tools/list` | List all MCP tools with schemas |
| POST | `/mcp/tools/call` | Call a single MCP tool independently |
| GET | `/memory/{user_id}` | View stored cycle history |

---

## Call a single tool (modular mode)

```bash
# Detect phase only
curl -X POST http://localhost:8000/mcp/tools/call \
  -H "Content-Type: application/json" \
  -d '{"name": "detect_phase", "arguments": {"day": 10, "cycle_length": 28}}'

# Generate character only
curl -X POST http://localhost:8000/mcp/tools/call \
  -H "Content-Type: application/json" \
  -d '{"name": "generate_character", "arguments": {"genre": "dark fantasy"}}'
```

---

## Architecture

```text
.env (GROQ_API_KEY)
    ↓

frontend/
  React UI (Calendar + Dashboard)

    ↓

backend/
  main.py           ← FastAPI app, mounts MCP router + /analyze
  mcp_server.py     ← MCP protocol: /mcp/tools/list + /mcp/tools/call
  graph.py          ← LangGraph pipeline orchestration
  memory.py         ← JSON persistence for user cycle history

  tools/
    cycle_phase.py         ← pure logic
    energy_predictor.py    ← pure logic
    symptom_mapper.py      ← Groq LLM
    pcos_analyzer.py       ← pure logic
    performance_engine.py  ← pure logic
    character_generator.py ← Groq LLM
    story_generator.py     ← Groq LLM
    validator.py           ← Groq LLM
```

---

## Security Note

Make sure `.gitignore` contains:

```bash
.env
venv/
node_modules/
__pycache__/
dist/
.vscode/
```

Do not upload your real API key to GitHub.