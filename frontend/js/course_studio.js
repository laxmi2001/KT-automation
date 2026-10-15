/**
 * AI KT Studio for KT-Genius
 * Transforms arbitrary enterprise SOP documents, runbooks, or tool manuals
 * into fully automated KT masterclasses with interactive hands-on labs.
 */

class CourseStudio {
  constructor() {
    this.templates = {
      snow_chg: {
        title: "ServiceNow Production Emergency Change Request (RFC)",
        tool: "ServiceNow",
        category: "Change Management",
        sop: "When a critical production bug requires an emergency hotfix deployment, navigate to Change Requests and create an Emergency Change Request (RFC).\n\nClassify Risk as Moderate or High, link the Configuration Item (CI), and provide a short description detailing the emergency patch.\n\nDocument the step-by-step Implementation Plan and mandatory Backout (Rollback) Plan to revert changes within 5 minutes if unexpected regressions occur. Submit for CAB review."
      },
      snow: {
        title: "ServiceNow Major Incident Triage & Root-Cause Resolution",
        tool: "ServiceNow",
        category: "IT Service Management",
        sop: "When high-impact database listener or cluster failures halt business operations, create a P1 Critical incident ticket in ServiceNow ITSM.\n\nAssign the incident directly to Database Engineering Tier-2 queue and document real-time diagnostics.\n\nOnce database sessions are recycled and latency normalized, update internal work notes, set close code to 'Solved (Permanently)', and transition state to 'Resolved'."
      },
      sf: {
        title: "Salesforce Sales Cloud Enterprise Deal Qualification",
        tool: "Salesforce",
        category: "Revenue Operations",
        sop: "Upon receiving qualified inbound enterprise leads, execute atomic lead conversion into Account, Contact, and Opportunity records.\n\nAssociate the opportunity with the client account entity, enter total contract value, and advance pipeline stage gate to Proposal/Price Quote.\n\nAttach enterprise terms and generate CPQ discount approvals before review."
      },
      jira: {
        title: "Jira Agile Sprint Backlog & Story Point Estimation",
        tool: "Jira",
        category: "Product & Engineering",
        sop: "During sprint planning ceremonies, product managers create standard User Stories linked to quarterly strategic epics.\n\nDefine clear acceptance criteria and technical implementation scope for OAuth2 multi-factor authentication.\n\nEstimate story complexity using Fibonacci story points (5 points) and commit the ticket into the active sprint backlog."
      }
    };

    this.initListeners();
  }

  initListeners() {
    // Template buttons
    document.querySelectorAll(".sop-template-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-template");
        const tmpl = this.templates[key];
        if (tmpl) {
          const titleEl = document.getElementById("studioSopTitle");
          const toolEl = document.getElementById("studioToolName");
          const catEl = document.getElementById("studioCategory");
          const textEl = document.getElementById("studioRawText");

          if (titleEl) titleEl.value = tmpl.title;
          if (toolEl) toolEl.value = tmpl.tool;
          if (catEl) catEl.value = tmpl.category;
          if (textEl) textEl.value = tmpl.sop;
        }
      });
    });

    // Ingest submit button
    document.getElementById("btnGenerateCourse")?.addEventListener("click", () => this.handleIngest());
  }

  async handleIngest() {
    const titleEl = document.getElementById("studioSopTitle");
    const toolEl = document.getElementById("studioToolName");
    const catEl = document.getElementById("studioCategory");
    const textEl = document.getElementById("studioRawText");
    const statusEl = document.getElementById("studioStatus");

    const title = titleEl?.value.trim() || "";
    const tool = toolEl?.value.trim() || "";
    const category = catEl?.value.trim() || "Enterprise Operations";
    const text = textEl?.value.trim() || "";

    if (!title || !tool || !text) {
      alert("Please enter a Title, Tool Name, and SOP text.");
      return;
    }

    if (statusEl) {
      statusEl.classList.remove("hidden");
      statusEl.innerHTML = `
        <div class="flex items-center space-x-2 text-blue-600 dark:text-blue-400 text-xs">
          <i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i>
          <span>AI Engine is parsing SOP, generating slides, synthesized speech scripts, and hands-on lab objectives...</span>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons();
    }

    try {
      const res = await fetch("/api/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sop_title: title,
          tool_name: tool,
          category: category,
          raw_text: text
        })
      });

      const data = await res.json();

      if (data.status === "success" && data.course) {
        if (statusEl) {
          statusEl.innerHTML = `
            <div class="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-lg text-xs text-emerald-800 dark:text-emerald-200">
              <div class="font-bold flex items-center gap-1.5 mb-1">
                <i data-lucide="check-circle" class="w-4 h-4 text-emerald-600"></i>
                <span>Course Generated Successfully!</span>
              </div>
              <p>Created <strong>${data.course.title}</strong> with ${data.course.modules[0].slides.length} slides and 1 Hands-On Lab.</p>
              <button onclick="window.app.loadCourse('${data.course_id}')" class="mt-2 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded font-semibold text-xs shadow">
                Launch Masterclass & Lab Now →
              </button>
            </div>
          `;
          if (window.lucide) window.lucide.createIcons();
        }

        // Refresh course catalog in app
        if (window.app) window.app.loadCoursesList();
      } else {
        throw new Error(data.detail || "Ingestion failed.");
      }
    } catch (err) {
      if (statusEl) {
        statusEl.innerHTML = `
          <div class="p-3 bg-red-50 text-red-800 border border-red-300 rounded text-xs">
            Failed to generate course: ${err.message}
          </div>
        `;
      }
    }
  }
}

window.CourseStudio = CourseStudio;
