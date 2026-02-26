"""
Claude API integration for intelligent technician recommendations.
Sends pre-filtered candidates + task context to Claude and parses
the structured response.
"""

import json
import os
import logging
from typing import List

import anthropic

from backend.data.task_requirements import get_requirements
from backend.services.matching import find_candidates

logger = logging.getLogger(__name__)


def _build_prompt(
    notification_type: str,
    category: str,
    priority: str,
    region: str,
    message: str,
    sla_deadline: str,
    ticket_id: str | None,
    task_id: str | None,
    engineer_name: str | None,
    candidates: List[dict],
) -> str:
    """Build the structured prompt for Claude."""

    requirements = get_requirements(notification_type)

    # Format candidates into a readable list
    candidate_lines = []
    for i, c in enumerate(candidates, 1):
        candidate_lines.append(
            f"  {i}. {c['name']} (ID: {c['id']})\n"
            f"     Region: {c['region']} | Distance: {c['distance_km']} km | ETA: {c['eta_mins']} min\n"
            f"     Status: {c['status']} | Workload: {c['current_workload']} active tasks\n"
            f"     Skills: {', '.join(c['skills'])}\n"
            f"     Certifications: {', '.join(c['certifications'])}\n"
            f"     First-Time Fix Rate: {c['first_time_fix_rate'] * 100:.0f}%\n"
            f"     Experience: {c['years_experience']} years\n"
            f"     Pre-filter Score: {c['match_score']}/100"
        )

    candidates_text = "\n".join(candidate_lines)

    return f"""You are an expert field service dispatch optimizer for a UK utility company.
A dispatcher needs help deciding which technician to assign to the following task.

TASK NOTIFICATION:
- Type: {notification_type}
- Category: {category}
- Priority: {priority}
- Region: {region}
- Message: {message}
- SLA Deadline: {sla_deadline}
- Ticket: {ticket_id or 'N/A'}
- Task: {task_id or 'N/A'}
- Currently assigned engineer: {engineer_name or 'None (needs assignment)'}

TASK REQUIREMENTS:
- Description: {requirements.get('description', '')}
- Required Skills: {', '.join(requirements.get('required_skills', []))}
- Preferred Skills: {', '.join(requirements.get('preferred_skills', []))}
- Required Certifications: {', '.join(requirements.get('required_certifications', []))}
- Preferred Certifications: {', '.join(requirements.get('preferred_certifications', []))}

AVAILABLE TECHNICIANS (pre-filtered, sorted by initial score):
{candidates_text}

INSTRUCTIONS:
Recommend the top 3 best technicians for this task. Rank them by overall suitability.
Consider these factors in order of importance:
1. Required skills and certifications match (hard requirement)
2. Proximity to the task region and ETA (shorter = better)
3. First-time fix rate (higher = better)
4. Current workload (lower = better)
5. Years of experience
6. Technician availability status

CRITICAL RANKING RULES:
- If two technicians both satisfy required skills/certifications and are available, always rank the one with lower ETA/distance higher.
- Do NOT rank a far technician ahead of a much closer qualified technician just because of slightly better fix rate or experience.
- Only rank a farther technician above a closer one when the closer one is missing required qualifications or is operationally unavailable.

For each recommendation provide:
- technician_id: the tech ID
- match_score: your assessed score 0-100
- reasoning: 2-3 sentences explaining why this tech is a good fit

Also provide an "analysis" field: 2-3 sentences about the overall situation, urgency, and your top recommendation.

Respond ONLY with valid JSON in this exact format (no markdown fences, no extra text):
{{
  "recommendations": [
    {{
      "technician_id": "tech-xxx",
      "match_score": 95,
      "reasoning": "..."
    }},
    {{
      "technician_id": "tech-yyy",
      "match_score": 85,
      "reasoning": "..."
    }},
    {{
      "technician_id": "tech-zzz",
      "match_score": 75,
      "reasoning": "..."
    }}
  ],
  "analysis": "..."
}}"""


def _parse_ai_response(response_text: str) -> dict:
    """Parse Claude's JSON response, handling potential formatting issues."""
    text = response_text.strip()

    # Strip markdown fences if present
    if text.startswith("```"):
        lines = text.split("\n")
        # Remove first and last fence lines
        lines = [l for l in lines if not l.strip().startswith("```")]
        text = "\n".join(lines)

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        # Try to extract JSON from the response
        start = text.find("{")
        end = text.rfind("}") + 1
        if start != -1 and end > start:
            try:
                return json.loads(text[start:end])
            except json.JSONDecodeError:
                pass

    # Return a fallback structure
    return {
        "recommendations": [],
        "analysis": "AI analysis unavailable — using pre-filtered scoring results.",
    }


def get_ai_recommendations(
    notification_type: str,
    category: str,
    priority: str,
    region: str,
    message: str,
    sla_deadline: str,
    ticket_id: str | None = None,
    task_id: str | None = None,
    engineer_name: str | None = None,
) -> dict:
    """
    Full pipeline: pre-filter candidates → call Claude → merge results.
    Returns a dict with recommendations and analysis ready for the API response.
    """
    # Step 1: Pre-filter and score candidates
    candidates = find_candidates(notification_type, region, priority, max_candidates=10)

    if not candidates:
        return {
            "candidates": [],
            "ai_result": {
                "recommendations": [],
                "analysis": "No technicians available in or near the task region.",
            },
        }

    # Step 2: Call Claude API
    api_key = os.environ.get("ANTHROPIC_API_KEY", "")
    ai_result = None

    if api_key and api_key != "your-api-key-here":
        try:
            client = anthropic.Anthropic(api_key=api_key)

            prompt = _build_prompt(
                notification_type=notification_type,
                category=category,
                priority=priority,
                region=region,
                message=message,
                sla_deadline=sla_deadline,
                ticket_id=ticket_id,
                task_id=task_id,
                engineer_name=engineer_name,
                candidates=candidates,
            )

            response = client.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=1024,
                messages=[{"role": "user", "content": prompt}],
            )

            response_text = response.content[0].text
            ai_result = _parse_ai_response(response_text)

        except Exception as e:
            logger.error(f"Claude API error: {e}")
            ai_result = None

    # Step 3: If AI call failed or no key, use pre-filtered scores as fallback
    if ai_result is None or not ai_result.get("recommendations"):
        top_3 = candidates[:3]
        ai_result = {
            "recommendations": [
                {
                    "technician_id": c["id"],
                    "match_score": c["match_score"],
                    "reasoning": (
                        f"{c['name']} is located in {c['region']} "
                        f"({c['distance_km']} km away, ~{c['eta_mins']} min ETA). "
                        f"Has a {c['first_time_fix_rate'] * 100:.0f}% first-time fix rate "
                        f"with {c['years_experience']} years experience and "
                        f"{c['current_workload']} active tasks."
                    ),
                }
                for c in top_3
            ],
            "analysis": (
                f"Based on pre-filtered scoring: the top candidate is {top_3[0]['name']} "
                f"in {top_3[0]['region']} with a score of {top_3[0]['match_score']}/100. "
                f"{'Urgent: this is a ' + priority + ' task — immediate dispatch recommended.' if priority in ('P1', 'P2') else 'Standard priority — normal dispatch process.'}"
            ),
        }

    return {
        "candidates": candidates,
        "ai_result": ai_result,
    }
