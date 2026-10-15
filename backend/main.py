"""
FastAPI Backend Server for KT-Genius.
Serves automated KT masterclasses, TTS audio, Doubt Tutor, Digital Twin Sandbox,
AI SOP Ingestion, and Chaos Outage Drills.
"""

import os
from typing import Dict, Any, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel

import courses_db
import tts_service
import ai_service

app = FastAPI(
    title="KT-Genius API",
    description="Autonomous AI Knowledge Transfer & Interactive Hands-on Sandbox",
    version="1.0.0"
)

# Enable CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

FRONTEND_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
AUDIO_CACHE_DIR = os.path.join(os.path.dirname(__file__), "audio_cache")
os.makedirs(FRONTEND_DIR, exist_ok=True)
os.makedirs(AUDIO_CACHE_DIR, exist_ok=True)

# Mount static directories
app.mount("/audio", StaticFiles(directory=AUDIO_CACHE_DIR), name="audio")
app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")


# Pydantic Request Models
class TTSRequest(BaseModel):
    text: str
    voice: Optional[str] = "aria"


class ChatRequest(BaseModel):
    question: str
    course_id: Optional[str] = "servicenow-itsm"
    module_id: Optional[str] = None
    slide_id: Optional[str] = None
    current_slide: Optional[Dict[str, Any]] = None


class SandboxValidateRequest(BaseModel):
    lab_id: str
    form_state: Dict[str, Any]
    tool_type: Optional[str] = "servicenow"


class IngestSOPRequest(BaseModel):
    sop_title: str
    tool_name: str
    raw_text: str
    category: Optional[str] = "Enterprise IT Operations"


class DrillEvaluateRequest(BaseModel):
    drill_id: str
    form_state: Dict[str, Any]
    time_taken_seconds: int


# API Endpoints
@app.get("/")
async def serve_index():
    """Serve the single page application."""
    index_file = os.path.join(FRONTEND_DIR, "index.html")
    if os.path.exists(index_file):
        return FileResponse(index_file)
    return JSONResponse({"message": "KT-Genius backend is running. Frontend UI will be served here."})


@app.get("/health")
async def health():
    return {"status": "ok", "app": "KT-Genius", "version": "1.0.0"}


@app.get("/api/courses")
async def list_courses():
    """Retrieve list of all courses (built-in and AI-ingested custom courses)."""
    courses = courses_db.load_all_courses()
    # Return summary list
    summary = []
    for c in courses:
        summary.append({
            "id": c["id"],
            "title": c["title"],
            "tool": c["tool"],
            "icon": c.get("icon", "layers"),
            "badge": c.get("badge", "Certified"),
            "category": c.get("category", "General"),
            "description": c["description"],
            "duration": c.get("duration", "15 mins"),
            "level": c.get("level", "Intermediate"),
            "modules_count": len(c.get("modules", [])),
            "labs_count": len(c.get("labs", []))
        })
    return {"courses": summary}


@app.get("/api/courses/{course_id}")
async def get_course_detail(course_id: str):
    """Retrieve full course details including modules, slides, and hands-on labs."""
    course = courses_db.get_course_by_id(course_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return course


@app.post("/api/tts")
async def generate_tts(req: TTSRequest):
    """Synthesize speech using Edge-TTS or provide Web Speech API fallback."""
    result = await tts_service.synthesize_speech(text=req.text, voice_key=req.voice or "aria")
    return result


@app.post("/api/chat")
async def ask_doubt_tutor(req: ChatRequest):
    """Context-aware AI Doubt Tutor that clears learner doubts grounded in the active slide/course."""
    response = ai_service.resolve_doubt(
        question=req.question,
        course_id=req.course_id,
        module_id=req.module_id,
        slide_id=req.slide_id,
        current_slide_data=req.current_slide
    )
    return response


@app.post("/api/sandbox/validate")
async def validate_sandbox(req: SandboxValidateRequest):
    """Validate learner's form entries in the Digital-Twin Sandbox in real time."""
    result = ai_service.validate_sandbox_task(
        lab_id=req.lab_id,
        form_state=req.form_state,
        tool_type=req.tool_type or "servicenow"
    )
    return result


@app.post("/api/ingest")
async def ingest_custom_sop(req: IngestSOPRequest):
    """AI KT Studio: Ingest arbitrary SOP text and auto-generate an entire KT course with labs."""
    if not req.raw_text.strip() or not req.tool_name.strip():
        raise HTTPException(status_code=400, detail="Tool name and SOP text are required.")

    new_course = ai_service.ingest_sop_to_course(
        sop_title=req.sop_title,
        tool_name=req.tool_name,
        raw_text=req.raw_text,
        category=req.category or "Enterprise Operations"
    )
    cid = courses_db.save_custom_course(new_course)
    return {"status": "success", "course_id": cid, "course": new_course}


@app.get("/api/drill/generate")
async def generate_drill():
    """Generate a Chaos Outage Drill scenario."""
    drill = ai_service.generate_chaos_drill()
    return drill


@app.post("/api/drill/evaluate")
async def evaluate_drill(req: DrillEvaluateRequest):
    """Evaluate completion of a Chaos Outage Drill under time pressure."""
    state = req.form_state
    passed = (
        state.get("priority") == "1 - Critical"
        and ("database" in str(state.get("category", "")).lower() or "security" in str(state.get("category", "")).lower())
        and bool(state.get("caller_id"))
        and bool(state.get("assignment_group"))
    )
    score = 100 if passed else 40
    if req.time_taken_seconds > 180:
        score = max(score - 20, 20)

    return {
        "passed": passed,
        "score": score,
        "time_taken_seconds": req.time_taken_seconds,
        "feedback": "Outstanding triage! Outage averted within strict SLA target." if passed else "Check priority calculation and assignment group routing.",
        "badge_awarded": "Chaos Drill Certified" if passed else None
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)

