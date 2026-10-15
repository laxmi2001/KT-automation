"""
End-to-End API and Static Asset Integration Tests for KT-Genius.
Uses FastAPI TestClient to test all HTTP endpoints, static assets,
ServiceNow Incidents & Change Requests, Jira Agile, and Salesforce.
"""

import sys
import os

# Add backend directory to path
backend_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "backend")
sys.path.insert(0, backend_dir)

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_index_page():
    print("Testing GET / ...")
    response = client.get("/")
    assert response.status_code == 200, f"Expected 200, got {response.status_code}"
    assert "KT-Genius" in response.text
    assert "Masterclass" in response.text
    # MuleSoft should NOT be in the rendered UI
    assert "muleSandboxContainer" not in response.text, "muleSandboxContainer must be removed"
    assert "sandbox_mulesoft.js" not in response.text, "sandbox_mulesoft.js script tag must be removed"
    print("[OK] Landing page served successfully without MuleSoft.")


def test_static_assets():
    print("Testing static assets...")
    css_res = client.get("/static/css/style.css")
    assert css_res.status_code == 200
    js_res = client.get("/static/js/app.js")
    assert js_res.status_code == 200
    sn_res = client.get("/static/js/sandbox_servicenow.js")
    assert sn_res.status_code == 200
    jira_res = client.get("/static/js/sandbox_jira.js")
    assert jira_res.status_code == 200
    sf_res = client.get("/static/js/sandbox_salesforce.js")
    assert sf_res.status_code == 200
    gen_res = client.get("/static/js/sandbox_generic.js")
    assert gen_res.status_code == 200
    print("[OK] Static CSS and core Sandbox JS bundles accessible.")


def test_courses_api():
    print("Testing Course Catalog APIs...")
    res = client.get("/api/courses")
    assert res.status_code == 200
    data = res.json()
    assert "courses" in data
    assert len(data["courses"]) >= 3
    print(f"[OK] Found {len(data['courses'])} courses in catalog.")

    # Get ServiceNow course detail
    sn_res = client.get("/api/courses/servicenow-itsm")
    assert sn_res.status_code == 200
    sn = sn_res.json()
    assert sn["id"] == "servicenow-itsm"
    assert len(sn["modules"]) >= 3
    assert len(sn["labs"]) == 3, f"Expected 3 ServiceNow labs, got {len(sn['labs'])}"
    print("[OK] ServiceNow curriculum with 3 modules and 3 labs retrieved.")

    # Get Jira course detail
    jira_res = client.get("/api/courses/jira-agile")
    assert jira_res.status_code == 200
    jira = jira_res.json()
    assert jira["id"] == "jira-agile"
    assert len(jira["modules"]) >= 2
    assert len(jira["labs"]) == 2
    print("[OK] Jira Agile curriculum and lab definitions retrieved.")

    # Get Salesforce course detail
    sf_res = client.get("/api/courses/salesforce-crm")
    assert sf_res.status_code == 200
    sf = sf_res.json()
    assert sf["id"] == "salesforce-crm"
    assert len(sf["modules"]) >= 2
    assert len(sf["labs"]) == 2
    print("[OK] Salesforce curriculum and lab definitions retrieved.")


def test_doubt_chat_api():
    print("Testing AI Doubt Tutor endpoint...")
    # Priority matrix doubt
    payload_p1 = {
        "question": "What is the ITIL priority formula in ServiceNow?",
        "course_id": "servicenow-itsm",
        "current_slide": {
            "title": "The ITIL Priority Matrix Formula",
            "bullets": ["High Impact + High Urgency = P1"]
        }
    }
    res_p1 = client.post("/api/chat", json=payload_p1)
    assert res_p1.status_code == 200
    data_p1 = res_p1.json()
    assert data_p1["status"] == "success"
    assert "P1" in data_p1["answer"] or "Critical" in data_p1["answer"]
    print("[OK] Priority matrix doubt returned correct ITIL SLA.")

    # Change Request vs Incident doubt
    payload_chg = {
        "question": "What is the difference between an Incident ticket and a Change Request RFC?",
        "course_id": "servicenow-itsm",
        "current_slide": {
            "title": "Tickets Explained: Incidents vs. Change Requests",
            "bullets": ["Incident: Something is broken", "Change Request: Planning to touch production"]
        }
    }
    res_chg = client.post("/api/chat", json=payload_chg)
    assert res_chg.status_code == 200
    data_chg = res_chg.json()
    assert "Incident" in data_chg["answer"] and ("Change" in data_chg["answer"] or "RFC" in data_chg["answer"])
    print("[OK] Incident vs Change Request doubt returned clear distinction.")

    # Jira Story vs Bug doubt
    payload_jira = {
        "question": "What is the difference between a Story and a Bug in Jira?",
        "course_id": "jira-agile",
        "current_slide": {
            "title": "Jira Ticket Types: Stories vs Bugs",
            "bullets": ["Story is user feature", "Bug is software defect"]
        }
    }
    res_jira = client.post("/api/chat", json=payload_jira)
    assert res_jira.status_code == 200
    data_jira = res_jira.json()
    assert "Story" in data_jira["answer"] and "Bug" in data_jira["answer"]
    print("[OK] Jira Story vs Bug doubt tutor responded accurately.")


def test_sandbox_proctor_api():
    print("Testing Live Sandbox Proctor endpoint...")

    # Lab SN-01: Raise Incident (P1 Outage)
    sn1_payload = {
        "lab_id": "lab-sn-01",
        "form_state": {
            "view": "incident_form",
            "caller_id": "Beth Anglin",
            "category": "Database",
            "priority": "1 - Critical",
            "short_description": "Production Oracle DB connection pool failure in US-East",
            "assignment_group": "Database Engineering"
        },
        "tool_type": "servicenow"
    }
    res_sn1 = client.post("/api/sandbox/validate", json=sn1_payload)
    assert res_sn1.status_code == 200
    data_sn1 = res_sn1.json()
    assert data_sn1["all_passed"] is True, f"Lab SN-01 failed: {data_sn1}"
    assert data_sn1["score"] == 100
    print("[OK] Sandbox Proctor validated 100% on ServiceNow Lab 1 (Raise Incident).")

    # Lab SN-02: Raise Change Request (RFC)
    sn2_payload = {
        "lab_id": "lab-sn-02",
        "form_state": {
            "view": "change_form",
            "change_type": "Normal",
            "category": "Database",
            "risk": "Moderate",
            "short_description": "Upgrade Oracle database connection pool and apply memory patch",
            "implementation_plan": "Apply connection pool configuration update and restart listener during maintenance window",
            "backout_plan": "Revert configuration to previous backup and restore original listener settings"
        },
        "tool_type": "servicenow"
    }
    res_sn2 = client.post("/api/sandbox/validate", json=sn2_payload)
    assert res_sn2.status_code == 200
    data_sn2 = res_sn2.json()
    assert data_sn2["all_passed"] is True, f"Lab SN-02 failed: {data_sn2}"
    assert data_sn2["score"] == 100
    print("[OK] Sandbox Proctor validated 100% on ServiceNow Lab 2 (Raise Change Request RFC).")

    # Lab SN-03: Resolve Incident
    sn3_payload = {
        "lab_id": "lab-sn-03",
        "form_state": {
            "state": "Resolved",
            "close_code": "Solved (Permanently)",
            "work_notes": "Recycled Oracle listener and verified latency restored to 2ms."
        },
        "tool_type": "servicenow"
    }
    res_sn3 = client.post("/api/sandbox/validate", json=sn3_payload)
    assert res_sn3.status_code == 200
    data_sn3 = res_sn3.json()
    assert data_sn3["all_passed"] is True, f"Lab SN-03 failed: {data_sn3}"
    assert data_sn3["score"] == 100
    print("[OK] Sandbox Proctor validated 100% on ServiceNow Lab 3 (Resolve Incident).")

    # Jira Lab 1: Premature typing check (< 8 chars)
    jira_premature = {
        "lab_id": "lab-jira-01",
        "form_state": {
            "issue_type": "Story",
            "summary": "auth",
            "story_points": "5",
            "sprint": "Sprint 24"
        },
        "tool_type": "jira"
    }
    res_jp = client.post("/api/sandbox/validate", json=jira_premature)
    assert res_jp.status_code == 200
    assert res_jp.json()["all_passed"] is False, "Premature typing should fail"
    print("[OK] Jira Lab 1 correctly rejects premature typing.")

    # Jira Lab 1: Valid submission
    jira_valid = {
        "lab_id": "lab-jira-01",
        "form_state": {
            "issue_type": "Story",
            "summary": "Implement OAuth2 Multi-Factor Authentication for Enterprise SSO",
            "story_points": "5",
            "sprint": "Sprint 24"
        },
        "tool_type": "jira"
    }
    res_jv = client.post("/api/sandbox/validate", json=jira_valid)
    assert res_jv.status_code == 200
    assert res_jv.json()["all_passed"] is True
    print("[OK] Jira Lab 1 validated 100% on User Story creation.")

    # Jira Lab 2: Board transition to Done with QA notes
    jira2_valid = {
        "lab_id": "lab-jira-02",
        "form_state": {
            "board_status": "Done",
            "resolution_notes": "Tested in staging environment and verified session token migration passed QA."
        },
        "tool_type": "jira"
    }
    res_j2 = client.post("/api/sandbox/validate", json=jira2_valid)
    assert res_j2.status_code == 200
    assert res_j2.json()["all_passed"] is True
    print("[OK] Jira Lab 2 validated 100% on Scrum Board transition to Done.")

    # Salesforce Lab 1: Qualify Lead & $250k Opp
    sf1_valid = {
        "lab_id": "lab-sf-01",
        "form_state": {
            "account_name": "Acme Corp",
            "amount": "$250,000",
            "stage": "Proposal/Price Quote"
        },
        "tool_type": "salesforce"
    }
    res_sf1 = client.post("/api/sandbox/validate", json=sf1_valid)
    assert res_sf1.status_code == 200
    assert res_sf1.json()["all_passed"] is True
    print("[OK] Salesforce Lab 1 validated 100% on Opportunity creation.")

    # Salesforce Lab 2: Closed Won with Contract Notes
    sf2_valid = {
        "lab_id": "lab-sf-02",
        "form_state": {
            "stage": "Closed Won",
            "contract_notes": "Signed contract received from Acme Corp and approved by legal."
        },
        "tool_type": "salesforce"
    }
    res_sf2 = client.post("/api/sandbox/validate", json=sf2_valid)
    assert res_sf2.status_code == 200
    assert res_sf2.json()["all_passed"] is True
    print("[OK] Salesforce Lab 2 validated 100% on Contract Finalization.")


def test_sop_ingest_api():
    print("Testing AI Ingestion Studio endpoint...")
    payload = {
        "sop_title": "ServiceNow Database Cluster Outage Recovery SOP",
        "tool_name": "ServiceNow",
        "raw_text": "When the database cluster experiences unexpected connection timeouts, raise an Emergency Change Request RFC. Run the listener diagnostic commands and execute the approved rollback plan if errors persist.",
        "category": "Change Management"
    }
    res = client.post("/api/ingest", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert "ServiceNow" in data["course"]["title"]
    print("[OK] AI Ingestion Studio converted raw SOP into a structured course with labs.")


def test_chaos_drill_api():
    print("Testing Chaos Outage Drill endpoints...")
    gen_res = client.get("/api/drill/generate")
    assert gen_res.status_code == 200
    drill = gen_res.json()
    assert "title" in drill
    assert "time_limit_seconds" in drill

    eval_payload = {
        "drill_id": drill["id"],
        "form_state": {
            "caller_id": "Beth Anglin",
            "category": "Database",
            "priority": "1 - Critical",
            "assignment_group": "Database Engineering"
        },
        "time_taken_seconds": 45
    }
    eval_res = client.post("/api/drill/evaluate", json=eval_payload)
    assert eval_res.status_code == 200
    result = eval_res.json()
    assert result["passed"] is True
    assert result["score"] == 100
    print("[OK] Chaos Outage Drill generated and evaluated successfully.")


def test_tts_api():
    print("Testing TTS endpoint...")
    tts_res = client.post("/api/tts", json={"text": "ServiceNow knowledge transfer test.", "voice": "aria"})
    assert tts_res.status_code == 200
    tts_data = tts_res.json()
    assert tts_data["status"] in ["success", "fallback"]
    print(f"[OK] TTS API responded with status: {tts_data['status']}")


if __name__ == "__main__":
    print("=== STARTING FULL END-TO-END INTEGRATION TESTS ===")
    test_index_page()
    test_static_assets()
    test_courses_api()
    test_doubt_chat_api()
    test_sandbox_proctor_api()
    test_sop_ingest_api()
    test_chaos_drill_api()
    test_tts_api()
    print("\n[SUCCESS] ALL END-TO-END TESTS PASSED PERFECTLY!")
