from pydantic import BaseModel
from typing import List, Optional


class SolveRequest(BaseModel):
    notification_type: str
    category: str
    priority: str
    region: str
    ticket_id: Optional[str] = None
    task_id: Optional[str] = None
    engineer_name: Optional[str] = None
    message: str
    sla_deadline: str  # ISO format string


class TechnicianInfo(BaseModel):
    id: str
    name: str
    region: str
    distance_km: float
    eta_mins: int
    skills: List[str]
    certifications: List[str]
    first_time_fix_rate: float
    current_workload: int
    years_experience: int
    status: str


class Recommendation(BaseModel):
    rank: int
    technician: TechnicianInfo
    match_score: int
    reasoning: str


class SolveResponse(BaseModel):
    task_summary: str
    recommendations: List[Recommendation]
    ai_analysis: str
