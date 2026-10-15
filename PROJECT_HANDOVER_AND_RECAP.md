# KT-Genius: Project Handover, Architecture & Issue Recap

> **Purpose**: This document provides a complete, chronological record of the KT-Genius platform development. It details all implementation phases, the exact issues encountered, root-cause analyses, step-by-step fixes, current test statuses, and instructions to resume work in any new session.

---

## 1. Executive Summary & Architecture

**KT-Genius** is an AI-powered Knowledge Transfer (KT) automation platform designed for enterprise software onboarding (specifically **ServiceNow**, **Jira**, and **Salesforce**). It replaces manual, repetitive training sessions with an interactive, multi-modal learning experience:

1. **Automated Classroom & Text-to-Speech (TTS)**:
   - Synchronized slides with clear bullet points, process diagrams, and audio narration powered by `edge-tts` (cached locally as MP3s).
   - Audio speed control, voice selector, auto-play, and auto-advance.
2. **Context-Aware AI Doubt Tutor**:
   - Floating chat tutor with slide-awareness and voice input (Web Speech API).
   - Capable of resolving enterprise ITIL/Agile questions (e.g., Incident vs. Change Request, Story Points, ITIL Priority calculations).
3. **High-Fidelity Digital-Twin Sandboxes**:
   - **ServiceNow Polaris Simulator**: Real-time ITIL Priority Matrix calculation ($Impact \times Urgency = Priority$), Incident Form, Change Request (RFC) Form with Implementation and Backout (Rollback) plans, and Work Notes vs. Customer Comments.
   - **Jira Software Simulator**: Agile Backlog creation (User Stories vs. Bugs vs. Tasks, Fibonacci Story Points) and interactive Scrum Board with `To Do` $\rightarrow$ `In Progress` $\rightarrow$ `Done` workflow and staging QA verification.
   - **Salesforce Sales Cloud Simulator**: Lead Qualification, Opportunity pipeline chevron progression, and contract finalization (Closed Won).
4. **Real-Time AI Proctor**:
   - Live form evaluation via `/api/sandbox/validate` that validates learner inputs against real-world enterprise criteria.
   - Objective checklists, real-time accuracy scoring ($0\% - 100\%$), AI hints, and XP gamification.
5. **AI KT Ingestion Studio**:
   - Converts raw SOP text or documents into structured courses with modules, slides, narrations, and custom sandbox labs.
6. **Chaos Outage Drill**:
   - Timed production outage scenarios where learners triage incidents, inspect blast radius, and execute emergency fixes under pressure.

### Technology Stack
- **Backend**: Python 3.12+, FastAPI, Uvicorn, `edge-tts`, Pydantic.
- **Frontend**: Modern vanilla HTML5 / Tailwind CSS (CDN) / Lucide Icons. Zero heavy Node.js build step needed.
- **Testing**: FastAPI `TestClient`, Python test suites (`tests/test_api.py`, `tests/test_e2e.py`), Node.js sandbox unit tests.
- **Server Port**: `127.0.0.1:8000`

---

## 2. Project File Structure

```
c:\Users\GenAIKOCVISUSR7\Documents\Nisource\
├── backend/
│   ├── main.py                 # FastAPI application, static routing, API endpoints
│   ├── courses_db.py           # Curriculum database (ServiceNow, Jira, Salesforce)
│   ├── ai_service.py           # AI Proctor validation engine & Doubt Tutor resolution
│   ├── tts_service.py          # Edge-TTS speech generation & local MP3 caching
│   ├── audio_cache/            # Cached MP3 audio narrations
│   └── custom_courses/         # Dynamically ingested SOP courses
├── frontend/
│   ├── index.html              # Main single-page application layout
│   ├── css/
│   │   └── style.css           # Styling, theme rules, animations
│   └── js/
│       ├── app.js              # Core application controller & tab/lab switcher
│       ├── audio_player.js     # Audio playback, speed, voice, progress tracking
│       ├── sandbox_servicenow.js# ServiceNow Polaris digital twin
│       ├── sandbox_jira.js      # Jira Agile & Scrum board simulator
│       ├── sandbox_salesforce.js# Salesforce CRM simulator
│       ├── sandbox_generic.js   # Generic sandbox fallback for custom SOPs
│       ├── doubt_tutor.js       # AI Chat Tutor drawer & speech recognition
│       ├── course_studio.js     # SOP Course Generator studio
│       └── outage_drill.js      # Production emergency drill simulator
├── tests/
│   ├── test_api.py             # Backend unit test suite
│   └── test_e2e.py             # End-to-end integration & static asset verification
└── PROJECT_HANDOVER_AND_RECAP.md # Repository recap document
```

---

## 3. Implementation Steps Completed

### Step 1: Core Framework & Audio Classroom
- Built the FastAPI backend in `backend/main.py` with static directory mounts for frontend assets and audio files.
- Implemented `tts_service.py` using `edge-tts` (default voice `en-US-ChristopherNeural` and alternate `en-US-JennyNeural`). Implemented SHA-256 caching so audio files are generated once and served instantly.
- Built `frontend/js/audio_player.js` supporting HTML5 Audio playback, narration scrubbing, speed controls (0.75x to 1.5x), and slide auto-advance.

### Step 2: Curriculum & SOP Database (`backend/courses_db.py`)
- Designed 3 structured courses focusing on enterprise workflows:
  1. **`servicenow-itsm`**:
     - *Module 1*: What is a Ticket? (Incidents vs. Change Requests vs. Service Requests).
     - *Module 2*: How to Raise an Incident (Caller, Category, Impact $\times$ Urgency = Priority calculation).
     - *Module 3*: Raising Change Requests (RFCs) & Safe Resolution (Normal vs Emergency changes, CAB review, Rollback plans, Work Notes vs Comments).
     - *Labs*: `lab-sn-01` (Raise P1 Incident), `lab-sn-02` (Raise Change Request RFC), `lab-sn-03` (Resolve Incident).
  2. **`jira-agile`**:
     - *Module 1*: What is Jira? (Stories vs Bugs vs Tasks, Sprint Backlog).
     - *Module 2*: Story Points & The Active Scrum Board (Fibonacci estimation, Board workflow, QA sign-off).
     - *Labs*: `lab-jira-01` (Create Feature Story with 5 points in Sprint 24), `lab-jira-02` (Scrum Board transition to Done with QA notes).
  3. **`salesforce-crm`**:
     - *Module 1*: Leads, Accounts, and Opportunities.
     - *Module 2*: Opportunity Chevron Pipeline & Contract Closing.
     - *Labs*: `lab-sf-01` (Qualify Lead to $250k Opportunity), `lab-sf-02` (Finalize Enterprise Contract to Closed Won).

### Step 3: Digital-Twin Sandboxes (`frontend/js/`)
- **ServiceNow Sandbox (`sandbox_servicenow.js`)**:
  - Polaris Next-Gen design with left filter navigator (`Create New Incident`, `Incidents (Open)`, `Create Change (RFC)`, `Change Requests`, `Resolve Incident`).
  - Dynamic Priority Calculation Engine ($1 \times 1 = \text{Critical 1-Hour SLA}$).
  - Full RFC Form with Implementation and Rollback (Backout) plans.
  - Work Notes (confidential yellow box) and Resolution Code dropdown.
- **Jira Sandbox (`sandbox_jira.js`)**:
  - Multi-tab navigation: `📋 Backlog (Lab 1)` and `📊 Active Sprint Board (Lab 2)`.
  - Issue creation modal with Issue Type, Summary, Story Points, and Sprint picker.
  - Interactive Scrum Board with `TO DO`, `IN PROGRESS`, and `DONE` cards. Transition modal requiring staging QA verification notes.
- **Salesforce Sandbox (`sandbox_salesforce.js`)**:
  - Interactive pipeline chevrons (`Prospecting` $\rightarrow$ `Qualification` $\rightarrow$ `Proposal/Price Quote` $\rightarrow$ `Negotiation/Review` $\rightarrow$ `Closed Won`).
  - Contract & Legal confirmation notes section.

### Step 4: AI Proctor Engine & Doubt Tutor
- Implemented `/api/sandbox/validate` in `backend/ai_service.py` evaluating exact field matching, case-insensitive keyword inclusion, and non-empty checks.
- Real-time updates to score progress bar, objective checkmarks, and modal triggers.
- Implemented `/api/chat` with slide context injection for precise answers.

### Step 5: Advanced Hackathon Features
- **AI KT Studio**: Ingests raw SOP text, calls AI generation, and automatically adds new courses to the catalog.
- **Chaos Outage Drill**: Generates random production scenarios (e.g., Database Outage, Payment Gateway Timeout) with countdown timers and post-drill remediation analysis.

---

## 4. Issues Encountered & Step-by-Step Fixes

### Issue 1: Labs Auto-Passing or Not Advancing to Next Session
- **Problem**: Clicking "Validate" immediately marked tests as passed even if the user didn't type anything. After completing a lab, the app did not advance to the next lab or module.
- **Root Cause**:
  1. Default sandbox state had populated fields that matched validation criteria.
  2. The completion modal did not distinguish between automatic background proctoring and manual "Submit" clicks.
  3. No handler linked the completion modal button to the next lab.
- **Fix Applied**:
  - Cleaned all default sandbox states to empty strings (`""`) and unsolved values.
  - Added `isManualTrigger` parameter to `validateCurrentLab(isManualTrigger)`. Background typing updates objective checkmarks without interrupting; only manual "Submit" or "Validate" opens the modal.
  - Implemented `nextLabOrSession()` in `app.js` which smoothly advances:
    $\text{Next Lab} \rightarrow \text{Next Module} \rightarrow \text{Next Course} \rightarrow \text{Chaos Drill}$.

### Issue 2: Tool Sandboxes Cross-Contaminating & Premature Jira Validation
- **Problem**: Opening Salesforce still displayed the ServiceNow sandbox; Jira validated notes before the user typed authentication keywords.
- **Root Cause**:
  1. `updateSandboxVisibility()` in `app.js` did not properly toggle visibility containers for Salesforce.
  2. Jira validation criteria used loose matching.
- **Fix Applied**:
  - Added strict container toggling for `#snSandboxContainer`, `#jiraSandboxContainer`, and `#sfSandboxContainer`.
  - Added strict keyword checking for `oauth` and `token` in Jira, ensuring validation fails if incomplete.

### Issue 3: Removing Unrequested Tools (MuleSoft, AWS, Kubernetes)
- **Problem**: The catalog initially contained AWS, Kubernetes, and MuleSoft, cluttering the enterprise focus.
- **Fix Applied**:
  - Removed AWS and Kubernetes from all files.
  - Removed MuleSoft from `backend/courses_db.py`, `backend/ai_service.py`, `frontend/index.html` (removed `#muleSandboxContainer` and script tag), and test files (`tests/test_api.py`, `tests/test_e2e.py`).
  - Catalog now strictly contains: **ServiceNow**, **Jira**, and **Salesforce**.

### Issue 4: Teaching Plain-English Ticket Raising (Incidents & RFCs)
- **Problem**: ServiceNow content was too generic and didn't explain *how to raise tickets, incidents, or change requests*.
- **Fix Applied**:
  - Rewrote Module 1: *What is a Ticket? (Incidents vs Changes)*.
  - Rewrote Module 2: *Step-by-step Incident Raising & Priority Matrix*.
  - Rewrote Module 3: *How to raise Change Requests (RFCs) with Rollback plans*.
  - Added dedicated labs for Incident Raising (`lab-sn-01`), Change Requests (`lab-sn-02`), and Incident Resolution (`lab-sn-03`).

### Issue 5: ServiceNow Hands-on Lab Not Working (Critical Clobbering Bug)
- **Problem**: Users could not pass ServiceNow Lab 1 or Lab 3. In Lab 1, Category, Priority, and Short Description never validated; in Lab 3, State never validated.
- **Root Cause Analysis**:
  - In `frontend/js/sandbox_servicenow.js`, `getCurrentState()` had a critical object spread order bug:
    ```javascript
    return {
      view: viewKey,
      ...this.currentIncident,
      ...this.currentChange, // BUG: Clobbered incident fields!
      ...(this.currentView.startsWith("change") ? {
        short_description: this.currentChange.short_description,
        category: this.currentChange.category
      } : {})
    };
    ```
  - `this.currentChange` has `category: ""`, `priority: "3 - Moderate"`, `short_description: ""`, `state: "Draft"`.
  - Because `...this.currentChange` was spread **after** `...this.currentIncident`, it wiped out whatever the user typed/selected for Incidents!
  - In addition, Lab 1 initial state was `incident_list`, and table rows lacked click handlers, making the table appear frozen to users who didn't notice the "New Incident" button.
- **Fix Applied**:
  1. Rewrote `getCurrentState()` in `sandbox_servicenow.js` to branch cleanly:
     - When `currentView` is an incident view (`incident_form` or `incident_list`), `this.currentIncident` properties take precedence and are never overwritten by change properties.
     - When `currentView` is a change view, `this.currentChange` takes precedence.
  2. Added an action banner in the Incident List view:
     `💡 Lab 1 Action: Click "➕ New Incident" above or in the left navigation to open the incident form.`
  3. Added click listeners to all table rows (`.incident-row`) so clicking any row immediately navigates to `incident_form`.
  4. Made `resolutionSection` visible and highlighted with guidance for Lab 3.
  5. Verified with a Node.js simulator script (`test_sn_sandbox.js`) confirming 100% pass across all 3 ServiceNow labs.

---

## 5. Verification & Test Evidence

### Backend Unit Tests (`tests/test_api.py`)
Run command:
```powershell
python tests/test_api.py
```
**Results**:
- `test_courses`: Loaded 3 default courses. Verified ServiceNow (3 modules, 3 labs), Jira (2 modules, 2 labs), Salesforce (2 modules, 2 labs).
- `test_ai_doubt`: Priority matrix SLA calculation, Incident vs Change Request, and Jira Story vs Bug verified.
- `test_sandbox_validation`:
  - Unknown lab rejected (0%).
  - ServiceNow Lab 1: Initial unsolved = 0%, Solved = 100%.
  - ServiceNow Lab 2: Initial unsolved = 0%, Solved = 100%.
  - ServiceNow Lab 3: Initial unsolved = 0%, Solved = 100%.
  - Jira Lab 1: Initial unsolved = 0%, Solved = 100%.
  - Jira Lab 2: Initial unsolved = 0%, Solved = 100%.
  - Salesforce Lab 1: Initial unsolved = 0%, Solved = 100%.
  - Salesforce Lab 2: Initial unsolved = 0%, Solved = 100%.
- `test_custom_studio_ingestion`: Custom SOP ingestion verified.
- `test_tts_service`: MP3 caching and generation verified.
- **Status: ALL TESTS PASSED (Exit Code: 0)**

### End-to-End Tests (`tests/test_e2e.py`)
Run command:
```powershell
python tests/test_e2e.py
```
**Results**:
- `test_index_page`: Landing page served, MuleSoft confirmed completely absent.
- `test_static_assets`: CSS and all 5 JS bundles accessible.
- `test_courses_api`: Course catalog retrieved and verified.
- `test_doubt_chat_api`: AI Chat endpoints verified.
- `test_sandbox_proctor_api`: Live `/api/sandbox/validate` verified for all 7 labs.
- `test_chaos_drill`: Chaos outage generation and submission verified.
- **Status: ALL TESTS PASSED (Exit Code: 0)**

### JavaScript Sandbox Unit Test (`scratch/test_sn_sandbox.js`)
Run command:
```powershell
node "C:\Users\GenAIKOCVISUSR7\.gemini\antigravity\brain\38916754-a598-4175-8739-1566ed00c3a9\scratch\test_sn_sandbox.js"
```
**Results**:
- Lab 1: Solved state preserves `category: "Database"`, `priority: "1 - Critical"`, `short_description`, and `state: "New"`.
- Lab 2: Solved state preserves `change_type: "Normal"`, `risk: "Moderate"`, `implementation_plan`, `backout_plan`.
- Lab 3: Solved state preserves `state: "Resolved"`, `close_code: "Solved (Permanently)"`, `work_notes`.
- **Status: 100% PASSED**

---

## 6. How to Run & Continue the Project

### Running the Live Server
Start the Uvicorn daemon from the workspace root:
```powershell
python -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
```
Access the application in the browser:
```
http://127.0.0.1:8000
```

### Running Test Verification
```powershell
# Run backend tests
python tests/test_api.py

# Run end-to-end integration tests
python tests/test_e2e.py
```

### Key Reference Files for Next Iterations
1. **Curriculum & Lab Definitions**: [`backend/courses_db.py`](file:///c:/Users/GenAIKOCVISUSR7/Documents/Nisource/backend/courses_db.py)
2. **AI Proctor Rules & Grading**: [`backend/ai_service.py`](file:///c:/Users/GenAIKOCVISUSR7/Documents/Nisource/backend/ai_service.py)
3. **ServiceNow Digital Twin**: [`frontend/js/sandbox_servicenow.js`](file:///c:/Users/GenAIKOCVISUSR7/Documents/Nisource/frontend/js/sandbox_servicenow.js)
4. **Jira Agile Digital Twin**: [`frontend/js/sandbox_jira.js`](file:///c:/Users/GenAIKOCVISUSR7/Documents/Nisource/frontend/js/sandbox_jira.js)
5. **Salesforce Digital Twin**: [`frontend/js/sandbox_salesforce.js`](file:///c:/Users/GenAIKOCVISUSR7/Documents/Nisource/frontend/js/sandbox_salesforce.js)
6. **Main UI & Controller**: [`frontend/js/app.js`](file:///c:/Users/GenAIKOCVISUSR7/Documents/Nisource/frontend/js/app.js) and [`frontend/index.html`](file:///c:/Users/GenAIKOCVISUSR7/Documents/Nisource/frontend/index.html)
