"""
Pre-filtering and scoring logic for technician matching.
Calculates distance, skill match, and an overall composite score
before the candidates are sent to Claude for final ranking.
"""

import math
from typing import List

from backend.data.technicians import REGION_COORDINATES, get_all_technicians
from backend.data.task_requirements import get_requirements


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Calculate the great-circle distance between two points in km."""
    R = 6371.0
    d_lat = math.radians(lat2 - lat1)
    d_lng = math.radians(lng2 - lng1)
    a = (
        math.sin(d_lat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(d_lng / 2) ** 2
    )
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def estimate_eta_mins(distance_km: float) -> int:
    """Rough ETA assuming 45 km/h average speed + 5 min prep."""
    if distance_km < 1:
        return 5
    return int((distance_km / 45) * 60) + 5


def compute_skill_match(tech: dict, requirements: dict) -> dict:
    """Return detailed skill/cert match info."""
    req_skills = set(requirements.get("required_skills", []))
    pref_skills = set(requirements.get("preferred_skills", []))
    req_certs = set(requirements.get("required_certifications", []))
    pref_certs = set(requirements.get("preferred_certifications", []))

    tech_skills = set(tech.get("skills", []))
    tech_certs = set(tech.get("certifications", []))

    return {
        "has_required_skills": req_skills.issubset(tech_skills),
        "has_required_certs": req_certs.issubset(tech_certs),
        "required_skills_match": len(req_skills & tech_skills),
        "required_skills_total": len(req_skills),
        "preferred_skills_match": len(pref_skills & tech_skills),
        "preferred_skills_total": len(pref_skills),
        "required_certs_match": len(req_certs & tech_certs),
        "required_certs_total": len(req_certs),
        "preferred_certs_match": len(pref_certs & tech_certs),
        "preferred_certs_total": len(pref_certs),
    }


def compute_score(tech: dict, distance_km: float, match_info: dict) -> int:
    """
    Composite score (0-100) with weighted factors:
      - Required skills/certs match:  30 pts (hard requirement)
      - Proximity/ETA:                 35 pts
      - First-time fix rate:           15 pts
      - Preferred skills/certs:         5 pts
      - Low workload:                  10 pts
      - Experience:                     5 pts
    """
    score = 0.0

    # Required skills & certs (30 pts — binary gate, partial credit)
    if match_info["required_skills_total"] > 0:
        score += 15 * (match_info["required_skills_match"] / match_info["required_skills_total"])
    else:
        score += 15
    if match_info["required_certs_total"] > 0:
        score += 15 * (match_info["required_certs_match"] / match_info["required_certs_total"])
    else:
        score += 15

    # Proximity (35 pts — closer is better, max 200 km considered)
    proximity_score = max(0, 1 - distance_km / 200)
    score += 35 * proximity_score

    # First-time fix rate (15 pts)
    score += 15 * tech.get("first_time_fix_rate", 0.5)

    # Preferred skills/certs (5 pts)
    pref_total = match_info["preferred_skills_total"] + match_info["preferred_certs_total"]
    pref_match = match_info["preferred_skills_match"] + match_info["preferred_certs_match"]
    if pref_total > 0:
        score += 5 * (pref_match / pref_total)
    else:
        score += 5

    # Low workload (10 pts — 0 tasks = full score, 5+ tasks = 0)
    workload = tech.get("current_workload", 0)
    score += 10 * max(0, 1 - workload / 5)

    # Experience (5 pts — cap at 20 years)
    years = min(tech.get("years_experience", 0), 20)
    score += 5 * (years / 20)

    return min(100, max(0, int(round(score))))


def find_candidates(
    notification_type: str,
    task_region: str,
    priority: str,
    max_candidates: int = 10,
) -> List[dict]:
    """
    Pre-filter and score technicians for a given task.
    Returns up to `max_candidates` sorted by score (descending).
    """
    requirements = get_requirements(notification_type)
    technicians = get_all_technicians()

    # Region coordinates for distance calculation
    task_coords = REGION_COORDINATES.get(task_region)
    if not task_coords:
        # Fallback: no distance filtering, set distance to 0
        task_coords = (0, 0)

    candidates = []

    for tech in technicians:
        # Skip off-shift technicians entirely
        if tech["status"] == "off-shift":
            continue

        # Calculate distance
        tech_loc = tech.get("location", {})
        lat = tech_loc.get("lat", 0)
        lng = tech_loc.get("lng", 0)
        distance = haversine_km(task_coords[0], task_coords[1], lat, lng)

        # Skill/cert matching
        match_info = compute_skill_match(tech, requirements)

        # Compute composite score
        score = compute_score(tech, distance, match_info)

        # Availability penalty: busy techs get -15, on-break get -5
        if tech["status"] == "busy":
            score = max(0, score - 15)
        elif tech["status"] == "on-break":
            score = max(0, score - 5)

        # Priority boost: for P1/P2, heavily penalise techs without required certs
        if priority in ("P1", "P2"):
            if not match_info["has_required_skills"] or not match_info["has_required_certs"]:
                score = max(0, score - 25)

        eta = estimate_eta_mins(distance)

        candidates.append({
            **tech,
            "distance_km": round(distance, 1),
            "eta_mins": eta,
            "match_score": score,
            "match_info": match_info,
        })

    # Sort by score descending
    candidates.sort(key=lambda c: c["match_score"], reverse=True)

    return candidates[:max_candidates]
