"""
AI service for KT-Genius:
1. Contextual Doubt-Clearing Chatbot (RAG over slide context & ITIL/tool SOPs)
2. Real-Time Hands-on Lab Proctor & Validator
3. One-Click AI SOP Ingestion Engine (transforms raw docs into full KT courses with labs)
4. Chaos Outage Drill Generator & Evaluation
"""

import json
import random
import re
from typing import Dict, Any, List, Optional
from courses_db import get_course_by_id

# Knowledge base for instant grounded doubt clearing
DOMAIN_KNOWLEDGE = {
    "servicenow": {
        "tickets": "A Ticket is a centralized digital record with a unique number (INC or CHG) that tracks work, assigns ownership, and ensures audit compliance. Raising tickets prevents lost emails and accountability issues.",
        "incident_vs_change": "An Incident is logged when something is broken or offline (like email down or database crash) to restore service ASAP. A Change Request (RFC) is logged when planning to touch or upgrade production (like patching software or upgrading servers) to ensure there is a rollback plan and approval.",
        "priority_matrix": "In ServiceNow, Priority is determined automatically by the ITIL matrix: Impact multiplied by Urgency. High Impact (1) + High Urgency (1) = P1 Critical (1-hour SLA). High Impact (1) + Medium Urgency (2) = P2 High (4-hour SLA). Priority is intentionally locked against manual override to prevent SLA evasion.",
        "incident_vs_problem": "An Incident is an unplanned interruption to an IT service requiring immediate restoration. A Problem is the underlying root cause of one or more recurring incidents (e.g. memory leak bug in database driver v2.4).",
        "change_request": "A Change Request (RFC) requires: 1) Change Type (Normal for scheduled maintenance, Emergency for active outage hotfix), 2) Risk assessment, 3) Implementation Plan with step-by-step commands, and 4) Backout (Rollback) Plan to revert if issues occur.",
        "work_notes_vs_comments": "Work Notes (yellow border) are internal technical notes visible only to ITIL fulfillers. Additional Comments (white border) are sent to the customer/caller. Never post API keys, passwords, or internal server IPs in Additional Comments.",
        "cmdb": "The Configuration Management Database (CMDB) stores Configuration Items (CIs) such as servers, applications, and business services. Attaching a CI to an incident maps business impact and dependency blast radius.",
        "sla": "Service Level Agreements (SLAs) define contractual response and resolution time targets. When a P1 incident is logged, the SLA clock begins immediately. Breaching an SLA damages enterprise compliance and client trust.",
        "assignment_group": "Assignment Groups route tasks to functional resolver teams (e.g., 'Database Engineering', 'Network Operations', 'Service Desk Tier 1')."
    },
    "jira": {
        "story_vs_bug": "A User Story is a new customer feature ('As a shopper, I want...'). A Bug is an unexpected defect in existing code with steps to reproduce it. A Task is technical chore groundwork.",
        "story_points": "Story Points represent relative effort, complexity, and uncertainty, usually estimated using the Fibonacci sequence (1, 2, 3, 5, 8, 13). They represent team velocity rather than exact calendar hours.",
        "epic_vs_story": "An Epic is a large container of work spanning multiple sprints. A User Story is an end-user deliverable within a single sprint.",
        "agile_board": "On the Agile Scrum Board, cards move visually across columns: To Do -> In Progress -> Done. When completing a ticket, engineers log QA verification notes to confirm testing passed in staging."
    },
    "salesforce": {
        "lead_conversion": "Lead conversion is an atomic transaction in Salesforce that takes an unqualified lead and creates or links an Account (the organization), a Contact (the individual), and an Opportunity (the sales deal).",
        "pipeline_stages": "Standard stages: Prospecting -> Qualification -> Needs Analysis -> Value Proposition -> Proposal/Price Quote -> Negotiation/Review -> Closed Won / Closed Lost."
    }
}


def resolve_doubt(
    question: str,
    course_id: Optional[str] = "servicenow-itsm",
    module_id: Optional[str] = None,
    slide_id: Optional[str] = None,
    current_slide_data: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """
    Intelligent contextual doubt tutor that answers learner questions grounded
    in the active module, slide content, and enterprise ITIL/tool best practices.
    """
    q_lower = question.lower()
    course = get_course_by_id(course_id) if course_id else None
    tool_key = course.get("tool", "servicenow").lower() if course else "servicenow"

    slide_context = ""
    slide_title = ""
    if current_slide_data:
        slide_title = current_slide_data.get("title", "")
        bullets = current_slide_data.get("bullets", [])
        slide_context = f"Current Slide: '{slide_title}'. Details: {' '.join(bullets)}"

    # Determine response based on query analysis and grounded context
    answer = ""
    best_practice = ""
    related_actions = []

    # ServiceNow: Incidents vs Change Requests vs Tickets
    if ("change" in q_lower and "incident" in q_lower) or ("difference" in q_lower and "change" in q_lower) or ("rfc" in q_lower):
        answer = (
            "Here is the fundamental difference in enterprise IT:\n\n"
            "• **Incident Ticket**: 'Something is broken or down right now!' (e.g. database crashed, email offline). "
            "The goal is rapid service restoration. It is unplanned emergency triage.\n"
            "• **Change Request (RFC)**: 'We are planning to modify or upgrade production!' (e.g. updating database schema, patching servers). "
            "The goal is safe maintenance with zero downtime. It requires Change Advisory Board (CAB) approval, an Implementation Plan, and a Backout (Rollback) Plan."
        )
        best_practice = "Never touch production systems without an approved Change Request. Uncoordinated changes cause over 80% of enterprise outages."
        related_actions = ["Raise a Change Request in Lab 2", "Review ITIL Change Management SOP"]

    elif "raise" in q_lower and ("incident" in q_lower or "ticket" in q_lower):
        answer = (
            "To raise an Incident Ticket in ServiceNow:\n\n"
            "1. Click **➕ Create New** in the left filter navigator under Incidents.\n"
            "2. Select the **Caller** (who reported the problem).\n"
            "3. Select the **Category** (e.g. Database, Network, Software).\n"
            "4. Set **Impact** and **Urgency**; ServiceNow automatically computes the Priority.\n"
            "5. Type a concise **Short Description** summarizing the failure.\n"
            "6. Route the ticket to the specialized **Assignment Group** (e.g. Database Engineering)."
        )
        best_practice = "Always provide a clear short description mentioning the affected component to accelerate on-call engineer diagnosis."
        related_actions = ["Complete Lab 1: Raise an Incident", "View Incident Flow in Sandbox"]

    elif "raise" in q_lower and "change" in q_lower:
        answer = (
            "To raise a Change Request (RFC) in ServiceNow:\n\n"
            "1. In the left navigator, select **Change Requests** and click **➕ Create Change**.\n"
            "2. Choose **Change Type**: *Normal* for scheduled maintenance or *Emergency* for critical hotfixes.\n"
            "3. Select **Risk Assessment** (Low, Moderate, High).\n"
            "4. Detail the **Short Description** of the change.\n"
            "5. Fill out the **Implementation Plan** with exact step-by-step installation instructions.\n"
            "6. Provide a tested **Backout Plan** so engineers can revert within 5 minutes if errors occur."
        )
        best_practice = "Always test your Backout Plan in a staging environment before submitting the Change Request to CAB."
        related_actions = ["Complete Lab 2: Raise Change Request", "Explore Change Form in Sandbox"]

    elif "priority" in q_lower or "matrix" in q_lower or "impact" in q_lower or "urgency" in q_lower:
        answer = (
            "In ServiceNow, Priority is calculated automatically from the ITIL Matrix:\n\n"
            "• **1 - Critical (P1)**: Impact = High, Urgency = High (1h SLA, emergency alerts)\n"
            "• **2 - High (P2)**: Impact = High, Urgency = Medium OR Impact = Medium, Urgency = High (4h SLA)\n"
            "• **3 - Moderate (P3)**: Impact = Medium, Urgency = Medium (8h SLA)\n"
            "• **4 - Low (P4)**: Impact = Low, Urgency = Low\n\n"
            "The Priority field is locked to prevent support engineers from manually downgrading tickets to avoid SLA penalties."
        )
        best_practice = "Evaluate 'Impact' by count of impacted users/services, and 'Urgency' by impending financial or legal deadlines."
        related_actions = ["Check SLA countdown clock", "View ITIL Matrix in Sandbox"]

    elif "work note" in q_lower or "comment" in q_lower or "confidential" in q_lower:
        answer = (
            "The difference between Work Notes and Additional Comments is vital for compliance:\n\n"
            "• **Work Notes (Yellow Box)**: Strictly INTERNAL. Only IT support engineers can see this. Use this for server IPs, error logs, and listener restart commands.\n"
            "• **Additional Comments (White Box)**: PUBLIC / CUSTOMER-VISIBLE. Sent directly to the customer's email and displayed on the employee portal.\n\n"
            "**Golden Rule**: Never paste server passwords, API keys, or internal IP addresses into Additional Comments!"
        )
        best_practice = "Always verify the yellow Work Notes tab is highlighted before pasting technical diagnostics."
        related_actions = ["Practice updating Work Notes in Lab 3", "Review corporate communication guidelines"]

    elif "incident" in q_lower and "problem" in q_lower:
        answer = (
            "Here is the standard ITIL distinction:\n\n"
            "• **Incident**: An unexpected disruption right now (e.g., 'Oracle DB listener crashed'). Goal: Restore service ASAP.\n"
            "• **Problem**: The underlying root cause that caused one or more recurring incidents (e.g., 'Memory leak in Oracle driver v19.2'). Goal: Prevent recurrence through root cause analysis (RCA)."
        )
        best_practice = "Link child incidents to a single parent Problem record so resolving the Problem resolves all linked incidents."
        related_actions = ["Open Problem Management", "Search Known Error Database (KEDB)"]

    elif "cmdb" in q_lower or "ci" in q_lower or "configuration" in q_lower:
        answer = (
            "The Configuration Management Database (CMDB) is the central inventory of all IT assets and services (called Configuration Items or CIs).\n\n"
            "When you link a CI (like `db_oracle_prod_01`) to an incident or change, ServiceNow automatically performs dependency checks, showing which applications and teams could be affected."
        )
        best_practice = "Always populate the 'Configuration Item' field when logging tickets to enable automated blast-radius calculations."
        related_actions = ["View Dependency View in CMDB", "Check CI Health Score"]

    # Jira Domain
    elif "story point" in q_lower or "fibonacci" in q_lower:
        answer = (
            "Story points in Jira measure relative complexity, effort, and risk rather than raw hours. "
            "Agile teams use the Fibonacci sequence (1, 2, 3, 5, 8, 13) because estimation uncertainty increases as tasks grow larger. "
            "A 5-point story represents moderate complexity achievable within a single 2-week sprint."
        )
        best_practice = "Any story estimated at 13 or higher should be decomposed into smaller, deliverable user stories."
        related_actions = ["Estimate 5 points in Jira Lab 1", "Review Sprint Velocity Chart"]

    elif "story" in q_lower and "bug" in q_lower:
        answer = (
            "In Jira Software:\n\n"
            "• **User Story**: A new capability built for the customer (e.g., 'As a shopper, I want Apple Pay so that I can checkout in 1 tap').\n"
            "• **Bug**: An error or breakdown in existing software (e.g., 'Checkout button crashes with 500 error on iOS 17').\n"
            "• **Task**: Technical chore groundwork that doesn't directly change user UI (e.g., 'Upgrade database migration script')."
        )
        best_practice = "Always attach reproduction steps and environment details when raising Bug tickets."
        related_actions = ["Create User Story in Jira Lab 1", "View Active Sprint Board"]

    elif "board" in q_lower or "scrum" in q_lower or "kanban" in q_lower:
        answer = (
            "On the Jira Scrum Board, cards move visually across workflow columns:\n\n"
            "• **To Do**: Ready to be picked up by a developer.\n"
            "• **In Progress**: Actively being coded or debugged right now.\n"
            "• **Done**: Tested in staging environment, verified by QA, and ready for deployment.\n\n"
            "When moving to Done, engineers record testing verification notes confirming QA passed."
        )
        best_practice = "Never move a ticket directly to Done without documenting verification notes in staging."
        related_actions = ["Complete Jira Lab 2: Agile Board Transition", "Open Scrum Board"]

    # Salesforce Domain
    elif "lead" in q_lower and "opportunity" in q_lower:
        answer = (
            "In Salesforce Sales Cloud, a Lead is an unverified prospect (like a business card). "
            "Once qualified (budget and authority confirmed), converting the Lead creates an Account (Company), "
            "Contact (Person), and an active Opportunity (the revenue deal with a dollar value)."
        )
        best_practice = "Always link Opportunities to Accounts so company revenue history is accurately tracked."
        related_actions = ["Test Lead Conversion in Salesforce Lab 1"]

    else:
        # Context-aware fallback synthesizing slide content
        if slide_context:
            answer = (
                f"Regarding your question on **{slide_title or 'this topic'}**: "
                f"Based on the curriculum, {slide_context}. "
                "In enterprise environments, adhering to documented SOP workflows guarantees consistent audit trails, "
                "compliance with ITIL/ISO standards, and rapid escalation handling."
            )
        else:
            answer = (
                f"Great question about **{question}**. In enterprise tooling, following standardized workflows ensures "
                "clear ownership, measurable SLAs, and automated reporting. "
                "You can practice this exact sequence in the interactive Hands-On Sandbox on the right."
            )
        best_practice = "Verify all mandatory fields before state transitions to keep downstream audit logs clean."
        related_actions = ["Launch Hands-On Lab", "Ask specific question about Priority or Work Notes"]

    return {
        "status": "success",
        "question": question,
        "answer": answer,
        "best_practice": best_practice,
        "related_actions": related_actions,
        "grounded_context": {
            "course_id": course_id,
            "slide_title": slide_title,
            "tool": tool_key
        }
    }


def validate_sandbox_task(
    lab_id: str,
    form_state: Dict[str, Any],
    tool_type: str = "servicenow"
) -> Dict[str, Any]:
    """
    AI Live Proctor: Inspects learner's form actions in real-time,
    evaluating field correctness against curriculum objectives.
    """
    from courses_db import load_all_courses
    lab = None
    for c in load_all_courses():
        for l in c.get("labs", []):
            if l.get("id") == lab_id:
                lab = l
                break
        if lab:
            break

    if not lab:
        return {
            "lab_id": lab_id,
            "all_passed": False,
            "score": 0,
            "passed_count": 0,
            "total_count": 1,
            "objectives_status": [{
                "id": "err_lab",
                "title": "Lab Not Found",
                "description": f"Lab '{lab_id}' could not be located in the curriculum.",
                "passed": False,
                "feedback": "Unable to validate unknown lab."
            }],
            "message": "Lab not found in curriculum.",
            "ai_hint": "Please select a valid lab from the course menu.",
            "xp_earned": 0
        }

    objectives = lab.get("objectives", [])
    results = []
    passed_count = 0

    for obj in objectives:
        field_name = obj.get("field")
        expected = obj.get("expected")
        match_type = obj.get("match_type", "exact")
        user_val = form_state.get(field_name, "")

        passed = False
        feedback = ""

        # Validate form view (e.g. incident_form or change_form)
        if field_name == "view":
            user_view = str(user_val).strip().lower()
            exp_view = str(expected).strip().lower()
            if user_view in [exp_view, "active_form"] or (exp_view in user_view):
                passed = True
                feedback = "Form workspace opened!"
            else:
                passed = False
                feedback = f"Please open the form view (currently in '{user_val or 'list'}')."

        elif not str(user_val).strip():
            # Any non-view field with empty user input MUST FAIL
            passed = False
            feedback = f"Expected '{expected}', but currently has 'empty'."

        elif match_type == "exact":
            u_clean = str(user_val).strip().lower()
            e_clean = str(expected).strip().lower()

            # Numeric comparison (e.g. $250,000 vs 250000)
            u_digits = re.sub(r'[^0-9]', '', u_clean)
            e_digits = re.sub(r'[^0-9]', '', e_clean)
            if u_digits and e_digits and u_digits == e_digits:
                passed = True
            elif "solved" in e_clean and "solved" in u_clean:
                passed = True
            elif e_clean in u_clean or u_clean == e_clean:
                passed = True

            if not passed:
                feedback = f"Expected '{expected}', but currently has '{user_val}'."
            else:
                feedback = "Correctly set!"

        elif match_type == "contains":
            val_clean = str(user_val).strip().lower()
            exp_clean = str(expected).strip().lower()

            if exp_clean == "authentication":
                # Ensure learner has typed a meaningful summary of at least 8 chars
                synonyms = ["authentication", "auth", "mfa", "oauth", "sso"]
                passed = len(val_clean) >= 8 and any(s in val_clean for s in synonyms)
            elif exp_clean == "database":
                synonyms = ["database", "db", "oracle", "sql", "postgres", "crash", "failure", "outage", "down", "pool", "connection", "server", "error", "patch", "upgrade"]
                passed = any(s in val_clean for s in synonyms)
            elif exp_clean == "restart":
                # Implementation plan for change request
                synonyms = ["restart", "apply", "reboot", "install", "update", "patch", "config", "steps", "execute", "listener", "pool"]
                passed = len(val_clean) >= 5 and any(s in val_clean for s in synonyms)
            elif exp_clean == "revert":
                # Backout / rollback plan for change request
                synonyms = ["revert", "rollback", "restore", "backup", "undo", "previous", "recovery"]
                passed = len(val_clean) >= 5 and any(s in val_clean for s in synonyms)
            elif exp_clean == "recycle":
                synonyms = ["recycle", "restart", "recycled", "purged", "reboot", "restored", "fixed", "resolved", "purging", "latency", "listener"]
                passed = any(s in val_clean for s in synonyms)
            elif exp_clean == "verified":
                synonyms = ["verified", "tested", "passed", "staging", "qa", "validation", "approved", "completed", "migration"]
                passed = len(val_clean) >= 5 and any(s in val_clean for s in synonyms)
            elif exp_clean == "contract":
                synonyms = ["contract", "signed", "agreement", "msa", "legal", "approved", "deal"]
                passed = len(val_clean) >= 5 and any(s in val_clean for s in synonyms)
            else:
                synonyms = [exp_clean]
                passed = any(s in val_clean for s in synonyms)

            if not passed:
                feedback = f"Value should contain keywords like '{expected}'."
            else:
                feedback = "Matches expected description criteria!"

        if passed:
            passed_count += 1

        results.append({
            "id": obj["id"],
            "title": obj["title"],
            "description": obj["description"],
            "passed": passed,
            "feedback": feedback,
            "hint": obj.get("hint", "")
        })

    total = len(objectives)
    score = int((passed_count / total) * 100) if total > 0 else 100
    all_passed = (passed_count == total)

    # Contextual hint if stuck
    ai_hint = ""
    for r in results:
        if not r["passed"]:
            ai_hint = f"AI Proctor Hint: For '{r['title']}', {r['hint']}"
            break

    return {
        "lab_id": lab_id,
        "all_passed": all_passed,
        "score": score,
        "passed_count": passed_count,
        "total_count": total,
        "objectives_status": results,
        "ai_hint": ai_hint,
        "xp_earned": 100 if all_passed else int(score * 0.8)
    }


def ingest_sop_to_course(
    sop_title: str,
    tool_name: str,
    raw_text: str,
    category: str = "Enterprise Operations"
) -> Dict[str, Any]:
    """
    AI KT Studio: Automatically parses any raw SOP, Runbook, or tool manual
    and generates a complete, structured KT masterclass with:
    - Modules & Slides
    - Spoken narration script
    - Hands-on Lab objectives with validation rules
    """
    course_id = f"custom-{re.sub(r'[^a-zA-Z0-9]', '-', tool_name.lower())}-{abs(hash(sop_title)) % 10000}"

    paragraphs = [p.strip() for p in raw_text.split("\n\n") if len(p.strip()) > 30]
    if not paragraphs:
        paragraphs = [p.strip() for p in raw_text.split("\n") if len(p.strip()) > 20]

    if not paragraphs:
        paragraphs = [
            f"This Standard Operating Procedure governs operation and triage for {tool_name}.",
            "All practitioners must follow documented security, logging, and escalation requirements."
        ]

    slides = []
    for idx, para in enumerate(paragraphs[:4]):
        bullet_candidates = [s.strip() for s in re.split(r'[.!?]', para) if len(s.strip()) > 15]
        bullets = [b for b in bullet_candidates[:4] if len(b) > 10]
        if not bullets:
            bullets = [para[:100], "Ensure strict compliance with operational runbooks."]

        slides.append({
            "slide_id": f"{course_id}-slide-{idx+1}",
            "title": f"{tool_name} Standard Operation - Part {idx+1}",
            "subtitle": f"Key technical protocols and escalation paths for {tool_name}",
            "content_type": "concept" if idx == 0 else "workflow",
            "bullets": bullets,
            "diagram": "incident_flow" if idx % 2 == 0 else "matrix_grid",
            "narration": f"In this section covering {tool_name}, we review the critical operating procedures. {para[:280]}. Make sure to adhere to these guidelines during live triage."
        })

    modules = [{
        "id": f"{course_id}-mod-1",
        "title": f"Module 1: {sop_title}",
        "summary": f"Standardized operational guide and hands-on runbook for {tool_name}.",
        "slides": slides
    }]

    labs = [{
        "id": f"lab-{course_id}",
        "title": f"Lab: Hands-on Execution of {sop_title}",
        "difficulty": "Hands-On Practical",
        "estimated_minutes": 5,
        "scenario": f"Execute the standard configuration procedure for {tool_name} according to the ingested SOP guidelines.",
        "tool_type": tool_name.lower(),
        "objectives": [
            {
                "id": "obj_step_1",
                "title": f"Configure Primary {tool_name} Parameter",
                "description": "Populate the primary resource identifier specified in the SOP.",
                "field": "primary_config",
                "expected": "configured",
                "match_type": "contains",
                "hint": "Set the configuration parameter to an active value."
            },
            {
                "id": "obj_step_2",
                "title": "Verify Audit Notes",
                "description": "Document operational execution in the task record.",
                "field": "audit_notes",
                "expected": "verified",
                "match_type": "contains",
                "hint": "Provide verification documentation."
            }
        ]
    }]

    return {
        "id": course_id,
        "title": f"{tool_name}: {sop_title}",
        "tool": tool_name,
        "icon": "book-open",
        "badge": "AI Ingested",
        "category": category,
        "description": f"AI-generated Knowledge Transfer course generated from internal SOP: {sop_title}",
        "duration": f"{len(slides) * 4} mins",
        "level": "Intermediate",
        "modules": modules,
        "labs": labs
    }


def generate_chaos_drill() -> Dict[str, Any]:
    """Generate a dynamic high-stress SEV-1 outage drill with 180s SLA countdown."""
    scenarios = [
        {
            "id": "drill-sev1-01",
            "title": "SEV-1: Tier-1 Production Oracle Cluster Listener Dropped",
            "scenario": "Alert: Production database connection pool exhausted in US-East. Payment processing is completely halted. Triage to P1 Critical and route to Database Engineering before the 3-minute SLA window expires!",
            "caller_id": "Beth Anglin",
            "category": "Database",
            "expected_priority": "1 - Critical",
            "expected_group": "Database Engineering",
            "time_limit_seconds": 180
        },
        {
            "id": "drill-sev1-02",
            "title": "SEV-1: Global Authentication Gateway Locked",
            "scenario": "Alert: Enterprise SSO IdP auth endpoint returning HTTP 503 across EMEA and US. Employees cannot log into core systems. Triage as P1 Critical and route to Identity & Access Management!",
            "caller_id": "Fred Luddy",
            "category": "Security & Identity",
            "expected_priority": "1 - Critical",
            "expected_group": "Identity & Access Management",
            "time_limit_seconds": 180
        }
    ]
    return random.choice(scenarios)
