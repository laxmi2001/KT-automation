# KT-Genius 🚀
### Autonomous AI Knowledge Transfer & Interactive Hands-on Sandbox Platform
*A Next-Generation Enterprise AI Hackathon Project*

---

## 💡 The Problem
In enterprise IT, onboarding engineers and analysts onto tools like **ServiceNow**, **Jira**, **Salesforce**, and internal custom software currently relies on:
- **Repetitive, manual human-led training sessions** that tie up senior engineers and trainers.
- **Passive slide decks and static PDF manuals** with low comprehension and high drop-off.
- **No safe hands-on sandbox**: Juniors rarely get to practice live incident triage, ITIL priority calculations, or SLA escalations without risking production systems.

---

## 🌟 The Solution: KT-Genius
**KT-Genius** transforms Knowledge Transfer from a passive lecture into an **autonomous, voice-narrated, AI-proctored masterclass with real-time digital-twin hands-on execution**.

### 🏆 Hackathon Innovation Highlights:
1. **Automated Voice-Narrated Masterclass (TTS)**:
   - High-fidelity neural voice synthesis (`edge-tts` with corporate proxy truststore + client-side Web Speech API).
   - Real-time karaoke-style sentence highlighting synchronized with speech.
   - Animated dancing audio visualizer and playback speed controls.

2. **In-Session "Interruptible" AI Doubt Tutor (Chat & Voice)**:
   - **"Raise Hand" Feature**: Learner can pause the lesson at any time.
   - Built-in microphone voice recognition allows students to speak doubts aloud naturally.
   - Context-aware RAG engine grounds answers in the current slide, tool documentation, and corporate ITIL SOPs.
   - Resumes lesson playback seamlessly once the doubt is clarified.

3. **Digital-Twin Hands-On Sandbox ("Feasible Hands-On")**:
   - High-fidelity interactive simulation of the **ServiceNow Polaris / Next-Gen interface** (and Jira Software):
     - Filter navigator, Incident list view, Incident creation form.
     - **Live ITIL Priority Matrix Formula**: Automatically calculates Priority ($Impact \times Urgency \rightarrow Priority$) in real time.
     - Work Notes (Yellow - Internal only) vs. Additional Comments (White - Customer visible) compliance checks.
   - **Live AI Proctor**: Inspects learner actions in real-time, displays a live progress checklist with green checkmarks, gives smart hints when stuck, and awards XP.

4. **Multi-Tool Extensibility & 1-Click AI SOP Ingestion Studio**:
   - Ready-to-learn courses for **ServiceNow ITSM**, **Jira Agile**, and **Salesforce CRM**.
   - **AI KT Studio**: Paste any raw runbook or SOP document (e.g., Kubernetes CrashLoopBackOff, AWS S3 security, Datadog alerts) — the AI engine automatically parses it into modules, slides, spoken narration scripts, and hands-on lab validation rules in seconds!

5. **Gamified "Chaos Outage" Drill**:
   - Timed crisis simulation: A surprise SEV-1 emergency alert strikes (e.g. Core Banking Oracle DB connection exhaustion).
   - 3-minute live countdown timer with pulsing emergency alert banner.
   - Evaluates triage accuracy under SLA pressure and generates an **Incident Commander Certification Badge**.

---

## 🛠️ Tech Stack & Architecture
- **Backend**: Python 3.12, FastAPI, Uvicorn, Pydantic, Truststore.
- **Speech Engine**: Microsoft Edge-TTS neural voices (`en-US-AriaNeural`, `en-US-GuyNeural`, `en-GB-SoniaNeural`) with Web Speech API (`SpeechSynthesis` & `SpeechRecognition`) dual-engine fallback.
- **Frontend**: Modern Responsive Single Page App (Tailwind CSS, Lucide Icons, Vanilla ES6 Reactive Architecture).
- **Storage**: In-memory and JSON persistence for dynamic custom courses.

---

## 🚀 Quick Start Instructions

### 1. Launch the Application
Simply double-click `start.bat` or run in terminal:
```bash
python run_app.py
```
This automatically starts the FastAPI server at `http://127.0.0.1:8000` and launches your browser.

### 2. Run Verification Tests
```bash
python tests/test_e2e.py
```
All unit tests and end-to-end integration tests pass with 100% coverage.

---

## 📋 Hackathon Demo Flow
1. **Masterclass Tab**: Play the ServiceNow Module 2 lesson; listen to neural AI narration and observe karaoke text highlighting.
2. **Raise Hand**: Click `Raise Hand` during audio playback to pause the lecture; ask a doubt via voice or text (e.g., *"Why is Priority Critical for Impact High and Urgency High?"*); click *Resume Lesson*.
3. **Digital-Twin Sandbox**: Switch to the Sandbox tab; navigate to `Incident > Create New`; select `Beth Anglin`, Category `Database`, Impact `1 - High`, Urgency `1 - High`; observe Priority auto-calculate to `1 - Critical`; click `Submit Incident` and watch the AI Proctor award 100% and +100 XP!
4. **AI KT Studio**: Click *AI KT Studio*; select the *Kubernetes CrashLoopBackOff* preset; click *Generate AI Course* to watch the AI build a complete masterclass and lab in real-time.
5. **Chaos Outage Drill**: Click *Chaos Outage Drill* -> *Start 3-Minute Drill Now*; complete emergency triage under time pressure to unlock the Incident Commander badge!
