"""
Automated backend verification script for KT-Genius.
Tests all core API endpoints, TTS, AI doubt solving, sandbox proctoring for
ServiceNow (Incidents & Change Requests), Jira (Stories, Bugs & Scrum Boards),
and Salesforce (Leads & Closed Deals).
"""

import sys
import os

# Add backend directory to sys.path
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(__file__)), "backend"))

import asyncio
import courses_db
import tts_service
import ai_service


def test_courses():
    print("Testing Courses DB...")
    courses = courses_db.load_all_courses()
    assert len(courses) >= 3, f"Expected at least 3 default courses, got {len(courses)}"
    print(f"Loaded {len(courses)} courses successfully.")

    sn = courses_db.get_course_by_id("servicenow-itsm")
    assert sn is not None
    assert sn["tool"] == "ServiceNow"
    assert len(sn["modules"]) >= 3
    assert len(sn["labs"]) == 3, f"Expected 3 ServiceNow labs, got {len(sn['labs'])}"
    print("[OK] ServiceNow course structure verified with 3 modules and 3 labs.")

    jira = courses_db.get_course_by_id("jira-agile")
    assert jira is not None
    assert jira["tool"] == "Jira"
    assert len(jira["modules"]) >= 2
    assert len(jira["labs"]) == 2
    print("[OK] Jira course structure verified with 2 modules and 2 labs.")

    sf = courses_db.get_course_by_id("salesforce-crm")
    assert sf is not None
    assert sf["tool"] == "Salesforce"
    assert len(sf["modules"]) >= 2
    assert len(sf["labs"]) == 2
    print("[OK] Salesforce course structure verified with 2 modules and 2 labs.")


def test_ai_doubt():
    print("Testing AI Doubt Tutor...")
    resp = ai_service.resolve_doubt(
        question="Why is priority Critical when impact is high and urgency is high?",
        course_id="servicenow-itsm"
    )
    assert resp["status"] == "success"
    assert "P1" in resp["answer"] or "Critical" in resp["answer"]
    print("[OK] Priority formula doubt verified.")

    resp_chg = ai_service.resolve_doubt(
        question="What is the difference between an Incident and a Change Request RFC?",
        course_id="servicenow-itsm"
    )
    assert resp_chg["status"] == "success"
    assert "Incident" in resp_chg["answer"] and ("Change" in resp_chg["answer"] or "RFC" in resp_chg["answer"])
    print("[OK] Incident vs Change Request doubt verified.")

    resp_jira = ai_service.resolve_doubt(
        question="What is the difference between a Story and a Bug in Jira?",
        course_id="jira-agile"
    )
    assert resp_jira["status"] == "success"
    assert "Story" in resp_jira["answer"] and "Bug" in resp_jira["answer"]
    print("[OK] Jira Story vs Bug doubt verified.")


def test_sandbox_validation():
    print("Testing Sandbox Proctor & Validator for All Tools & Labs...")

    # 1. Unknown lab must NOT pass
    res_unk = ai_service.validate_sandbox_task("unknown-lab-id", {"view": "open"})
    assert res_unk["all_passed"] is False, "Unknown lab should fail!"
    assert res_unk["score"] == 0
    print("[OK] Unknown lab correctly fails with score 0%.")

    # 2. ServiceNow Lab 1: Raise an Incident
    sn1_init = {
        "view": "incident_list",
        "caller_id": "",
        "category": "",
        "priority": "4 - Low",
        "short_description": "",
        "assignment_group": ""
    }
    res_sn1_init = ai_service.validate_sandbox_task("lab-sn-01", sn1_init, "servicenow")
    assert res_sn1_init["all_passed"] is False
    assert res_sn1_init["score"] == 0, f"Expected 0% on initial, got {res_sn1_init['score']}%"
    print(f"[OK] ServiceNow Lab 1 initial state is unsolved: {res_sn1_init['score']}%.")

    sn1_solved = {
        "view": "incident_form",
        "caller_id": "Beth Anglin",
        "category": "Database",
        "priority": "1 - Critical",
        "short_description": "Production Oracle DB connection pool failure in US-East",
        "assignment_group": "Database Engineering"
    }
    res_sn1_solved = ai_service.validate_sandbox_task("lab-sn-01", sn1_solved, "servicenow")
    assert res_sn1_solved["all_passed"] is True
    assert res_sn1_solved["score"] == 100
    print("[OK] ServiceNow Lab 1 solved state passes 100%.")

    # 3. ServiceNow Lab 2: Raise a Change Request (RFC)
    sn2_init = {
        "view": "change_list",
        "change_type": "",
        "category": "",
        "risk": "",
        "short_description": "",
        "implementation_plan": "",
        "backout_plan": ""
    }
    res_sn2_init = ai_service.validate_sandbox_task("lab-sn-02", sn2_init, "servicenow")
    assert res_sn2_init["all_passed"] is False
    assert res_sn2_init["score"] == 0
    print("[OK] ServiceNow Lab 2 (Change Request) initial state is unsolved: 0%.")

    sn2_solved = {
        "view": "change_form",
        "change_type": "Normal",
        "category": "Database",
        "risk": "Moderate",
        "short_description": "Upgrade Oracle database connection pool and apply memory patch",
        "implementation_plan": "Apply connection pool configuration update and restart listener during maintenance window",
        "backout_plan": "Revert configuration to previous backup and restore original listener settings"
    }
    res_sn2_solved = ai_service.validate_sandbox_task("lab-sn-02", sn2_solved, "servicenow")
    assert res_sn2_solved["all_passed"] is True, f"Lab 2 failed: {res_sn2_solved}"
    assert res_sn2_solved["score"] == 100
    print("[OK] ServiceNow Lab 2 (Change Request) solved state passes 100%.")

    # 4. ServiceNow Lab 3: Resolve Incident
    sn3_init = {"state": "In Progress", "close_code": "", "work_notes": ""}
    res_sn3_init = ai_service.validate_sandbox_task("lab-sn-03", sn3_init, "servicenow")
    assert res_sn3_init["all_passed"] is False
    assert res_sn3_init["score"] == 0
    print("[OK] ServiceNow Lab 3 initial state is unsolved: 0%.")

    sn3_solved = {
        "state": "Resolved",
        "close_code": "Solved (Permanently)",
        "work_notes": "Recycled Oracle listener and verified latency restored to 2ms."
    }
    res_sn3_solved = ai_service.validate_sandbox_task("lab-sn-03", sn3_solved, "servicenow")
    assert res_sn3_solved["all_passed"] is True
    assert res_sn3_solved["score"] == 100
    print("[OK] ServiceNow Lab 3 solved state passes 100%.")

    # 5. Jira Lab 1: Raise Feature Story
    jira1_init = {"issue_type": "", "summary": "", "story_points": "", "sprint": ""}
    res_j1_init = ai_service.validate_sandbox_task("lab-jira-01", jira1_init, "jira")
    assert res_j1_init["all_passed"] is False
    assert res_j1_init["score"] == 0
    print("[OK] Jira Lab 1 initial state is unsolved: 0%.")

    jira1_solved = {
        "issue_type": "Story",
        "summary": "Implement OAuth2 Multi-Factor Authentication for Enterprise SSO",
        "story_points": "5",
        "sprint": "Sprint 24"
    }
    res_j1_solved = ai_service.validate_sandbox_task("lab-jira-01", jira1_solved, "jira")
    assert res_j1_solved["all_passed"] is True
    assert res_j1_solved["score"] == 100
    print("[OK] Jira Lab 1 solved state passes 100%.")

    # 6. Jira Lab 2: Board Transition to Done with QA Notes
    jira2_init = {"board_status": "In Progress", "resolution_notes": ""}
    res_j2_init = ai_service.validate_sandbox_task("lab-jira-02", jira2_init, "jira")
    assert res_j2_init["all_passed"] is False
    print("[OK] Jira Lab 2 initial state is unsolved.")

    jira2_solved = {
        "board_status": "Done",
        "resolution_notes": "Tested in staging environment and verified session token migration passed QA."
    }
    res_j2_solved = ai_service.validate_sandbox_task("lab-jira-02", jira2_solved, "jira")
    assert res_j2_solved["all_passed"] is True
    assert res_j2_solved["score"] == 100
    print("[OK] Jira Lab 2 solved state passes 100%.")

    # 7. Salesforce Lab 1: Qualify Lead & $250k Opp
    sf1_init = {"account_name": "", "amount": "", "stage": ""}
    res_sf1_init = ai_service.validate_sandbox_task("lab-sf-01", sf1_init, "salesforce")
    assert res_sf1_init["all_passed"] is False
    assert res_sf1_init["score"] == 0
    print("[OK] Salesforce Lab 1 initial state is unsolved: 0%.")

    sf1_solved = {
        "account_name": "Acme Corp",
        "amount": "$250,000",
        "stage": "Proposal/Price Quote"
    }
    res_sf1_solved = ai_service.validate_sandbox_task("lab-sf-01", sf1_solved, "salesforce")
    assert res_sf1_solved["all_passed"] is True
    assert res_sf1_solved["score"] == 100
    print("[OK] Salesforce Lab 1 solved state passes 100%.")

    # 8. Salesforce Lab 2: Closed Won with Contract Notes
    sf2_init = {"stage": "Proposal/Price Quote", "contract_notes": ""}
    res_sf2_init = ai_service.validate_sandbox_task("lab-sf-02", sf2_init, "salesforce")
    assert res_sf2_init["all_passed"] is False
    print("[OK] Salesforce Lab 2 initial state is unsolved.")

    sf2_solved = {
        "stage": "Closed Won",
        "contract_notes": "Signed contract received from Acme Corp and approved by legal."
    }
    res_sf2_solved = ai_service.validate_sandbox_task("lab-sf-02", sf2_solved, "salesforce")
    assert res_sf2_solved["all_passed"] is True
    assert res_sf2_solved["score"] == 100
    print("[OK] Salesforce Lab 2 solved state passes 100%.")


def test_sop_ingestion():
    print("Testing AI KT Studio (SOP Ingestion)...")
    sample_sop = """
    ServiceNow Emergency Production Patch SOP:
    When applying hotfixes to critical production databases, an Emergency Change Request (RFC) must be logged immediately.
    The engineer must document the exact listener restart commands in the implementation plan.
    A tested rollback configuration must be detailed in the backout plan to ensure immediate recovery if latencies spike.
    """
    new_course = ai_service.ingest_sop_to_course(
        sop_title="ServiceNow Emergency Production Patch",
        tool_name="ServiceNow",
        raw_text=sample_sop,
        category="Change Management"
    )
    assert new_course["tool"] == "ServiceNow"
    assert len(new_course["modules"]) >= 1
    assert len(new_course["labs"]) >= 1
    cid = courses_db.save_custom_course(new_course)
    print(f"[OK] Ingested custom SOP and generated course '{cid}'!")


async def test_tts():
    print("Testing Edge-TTS Service...")
    sample_text = "Welcome to ServiceNow automated knowledge transfer."
    res = await tts_service.synthesize_speech(sample_text, "aria")
    print(f"TTS result status: {res['status']}, source: {res['source']}, audio_url: {res.get('audio_url')}")
    assert res["status"] in ["success", "fallback"]


if __name__ == "__main__":
    print("=== STARTING KT-GENIUS BACKEND VERIFICATION ===")
    test_courses()
    test_ai_doubt()
    test_sandbox_validation()
    test_sop_ingestion()
    asyncio.run(test_tts())
    print("\nALL BACKEND TESTS PASSED SUCCESSFULLY!")
