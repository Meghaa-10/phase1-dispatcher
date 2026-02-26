"""
Defines what skills and certifications are required for each notification type.
The matching service uses this to pre-filter technicians before sending to Claude.

Priority hierarchy:
  CSO/MSO  → Immediate (scheduled upon creation, no delay)
  P1       → < 4 hours
  P2       → < 8 hours
  P3       → < 24 hours
  P4       → Up to 3 days
  P5       → Up to 5 days
"""

# Required skills and certifications per notification type
TASK_REQUIREMENTS: dict[str, dict] = {
    # ── ERS ────────────────────────────────────────────────────────
    "ERS has been requested": {
        "required_skills": ["ERS", "Fault Finding"],
        "preferred_skills": ["HV Switching", "Cable Jointing"],
        "required_certifications": ["ERS Certified"],
        "preferred_certifications": ["HV Switching Authorised", "SHEA Power"],
        "description": "Emergency Restoration Service — requires ERS-certified technician for immediate dispatch to restore supply.",
    },
    "Ticket Updated": {
        "required_skills": ["Fault Finding"],
        "preferred_skills": ["ERS", "HV Switching", "Substation Maintenance"],
        "required_certifications": ["SHEA Power"],
        "preferred_certifications": ["CSO/MSO Authorised", "HV Switching Authorised"],
        "description": "Ticket priority has been escalated — dispatcher must assign a qualified technician matching the new priority level.",
    },
    "Ticket Created with CSO/MSO priority": {
        "required_skills": ["HV Switching", "Substation Maintenance"],
        "preferred_skills": ["ERS", "Fault Finding"],
        "required_certifications": ["CSO/MSO Authorised"],
        "preferred_certifications": ["HV Switching Authorised", "SHEA Power"],
        "description": "CSO/MSO priority ticket — must be scheduled immediately upon creation. Requires a CSO/MSO authorised technician with HV switching capability. No delay.",
    },
    "Ticket Updated to CSO/MSO priority": {
        "required_skills": ["HV Switching", "Substation Maintenance"],
        "preferred_skills": ["ERS", "Fault Finding"],
        "required_certifications": ["CSO/MSO Authorised"],
        "preferred_certifications": ["HV Switching Authorised", "SHEA Power"],
        "description": "Ticket escalated to CSO/MSO priority — immediate reassignment to a higher-certified technician required. No delay.",
    },
    # ── Assist ─────────────────────────────────────────────────────
    "Assist Engineer Dispatch Task": {
        "required_skills": ["Fault Finding"],
        "preferred_skills": ["Cable Jointing", "LV Network", "Overhead Lines"],
        "required_certifications": ["SHEA Power"],
        "preferred_certifications": ["First Aid"],
        "description": "Assist dispatch task needs a technician assigned. General field skills required.",
    },
    "Task Created": {
        "required_skills": ["Fault Finding"],
        "preferred_skills": ["LV Network", "Cable Jointing", "Overhead Lines"],
        "required_certifications": ["SHEA Power"],
        "preferred_certifications": ["First Aid"],
        "description": "New task created — needs an available technician with the right skills assigned.",
    },
    "Task Rejected": {
        "required_skills": ["Fault Finding"],
        "preferred_skills": ["Cable Jointing", "LV Network", "Overhead Lines"],
        "required_certifications": ["SHEA Power"],
        "preferred_certifications": ["First Aid"],
        "description": "Task was rejected by the originally assigned engineer — immediate reassignment needed.",
    },
    # ── Spares ─────────────────────────────────────────────────────
    "Critical Spare Request": {
        "required_skills": ["Fault Finding"],
        "preferred_skills": ["Cable Jointing", "LV Network", "Substation Maintenance"],
        "required_certifications": ["SHEA Power"],
        "preferred_certifications": ["Confined Spaces", "First Aid"],
        "description": "A critical spare is blocking task completion. Nearest technician with correct skills needed to install once spare arrives.",
    },
}


def get_requirements(notification_type: str) -> dict:
    """Return requirements for a notification type, with sensible defaults."""
    return TASK_REQUIREMENTS.get(notification_type, {
        "required_skills": ["Fault Finding"],
        "preferred_skills": [],
        "required_certifications": ["SHEA Power"],
        "preferred_certifications": [],
        "description": "General field task.",
    })
