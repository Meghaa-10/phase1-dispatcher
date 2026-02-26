"""
FastAPI backend for the Field Dispatch Console AI assistant.
Provides the /api/solve endpoint for technician recommendations.
"""

import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

# Ensure the project root is on sys.path so `backend.*` imports work
project_root = str(Path(__file__).resolve().parent.parent)
if project_root not in sys.path:
    sys.path.insert(0, project_root)

# Load .env from the backend directory
load_dotenv(Path(__file__).resolve().parent / ".env")

from backend.models.schemas import SolveRequest, SolveResponse, Recommendation, TechnicianInfo
from backend.services.ai_recommend import get_ai_recommendations
from backend.data.technicians import get_all_technicians

app = FastAPI(title="Field Dispatch AI", version="1.0.0")

# CORS — allow the Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:3000", "http://localhost:8080", "http://127.0.0.1:5173", "http://127.0.0.1:8080","https://phase1-dispatcher-e7xsme22m-meghaa-10s-projects.vercel.app"],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    """Health check endpoint."""
    has_key = bool(os.environ.get("ANTHROPIC_API_KEY", "")) and os.environ.get("ANTHROPIC_API_KEY") != "your-api-key-here"
    return {"status": "ok", "ai_enabled": has_key}


@app.get("/api/technicians")
def list_technicians():
    """Return all technicians (useful for debugging)."""
    return get_all_technicians()


@app.post("/api/solve", response_model=SolveResponse)
def solve_task(req: SolveRequest):
    """
    Main endpoint: given a notification/task, return AI-powered
    technician recommendations.
    """
    try:
        result = get_ai_recommendations(
            notification_type=req.notification_type,
            category=req.category,
            priority=req.priority,
            region=req.region,
            message=req.message,
            sla_deadline=req.sla_deadline,
            ticket_id=req.ticket_id,
            task_id=req.task_id,
            engineer_name=req.engineer_name,
        )

        candidates = result["candidates"]
        ai_result = result["ai_result"]

        # Build a lookup of candidates by ID
        candidate_map = {c["id"]: c for c in candidates}

        # Build response recommendations by merging AI result with candidate data
        recommendations = []
        for i, rec in enumerate(ai_result.get("recommendations", [])[:3], 1):
            tech_id = rec.get("technician_id", "")
            tech = candidate_map.get(tech_id)

            if not tech:
                continue

            recommendations.append(
                Recommendation(
                    rank=i,
                    technician=TechnicianInfo(
                        id=tech["id"],
                        name=tech["name"],
                        region=tech["region"],
                        distance_km=tech["distance_km"],
                        eta_mins=tech["eta_mins"],
                        skills=tech["skills"],
                        certifications=tech["certifications"],
                        first_time_fix_rate=tech["first_time_fix_rate"],
                        current_workload=tech["current_workload"],
                        years_experience=tech["years_experience"],
                        status=tech["status"],
                    ),
                    match_score=rec.get("match_score", tech["match_score"]),
                    reasoning=rec.get("reasoning", ""),
                )
            )

        # If AI didn't return valid recommendations, fall back to top scored
        if not recommendations:
            for i, tech in enumerate(candidates[:3], 1):
                recommendations.append(
                    Recommendation(
                        rank=i,
                        technician=TechnicianInfo(
                            id=tech["id"],
                            name=tech["name"],
                            region=tech["region"],
                            distance_km=tech["distance_km"],
                            eta_mins=tech["eta_mins"],
                            skills=tech["skills"],
                            certifications=tech["certifications"],
                            first_time_fix_rate=tech["first_time_fix_rate"],
                            current_workload=tech["current_workload"],
                            years_experience=tech["years_experience"],
                            status=tech["status"],
                        ),
                        match_score=tech["match_score"],
                        reasoning=(
                            f"{tech['name']} is in {tech['region']} "
                            f"({tech['distance_km']} km, ~{tech['eta_mins']} min). "
                            f"{tech['first_time_fix_rate'] * 100:.0f}% fix rate, "
                            f"{tech['years_experience']}y experience."
                        ),
                    )
                )

        task_summary = (
            f"{req.notification_type} — {req.priority} priority in {req.region}. "
            f"Ticket: {req.ticket_id or 'N/A'}, Task: {req.task_id or 'N/A'}."
        )

        return SolveResponse(
            task_summary=task_summary,
            recommendations=recommendations,
            ai_analysis=ai_result.get("analysis", "Analysis unavailable."),
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
