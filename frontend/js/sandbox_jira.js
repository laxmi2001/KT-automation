/**
 * Jira Software Sandbox Simulator for KT-Genius
 * High-fidelity interactive mock of Jira Backlog & Active Sprint Board,
 * supporting Issue Creation (Stories/Bugs) and Board Workflow Transitions.
 */

class JiraSandbox {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.currentView = "backlog"; // "backlog" or "board"
    this.currentIssue = this.getDefaultIssue();
    this.onStateChangeCallback = null;
  }

  getDefaultIssue() {
    return {
      issue_type: "",
      summary: "",
      story_points: "",
      sprint: "",
      board_status: "In Progress",
      resolution_notes: "",
      assignee: "Unassigned"
    };
  }

  resetState() {
    this.currentIssue = this.getDefaultIssue();
    this.currentView = "backlog";
    this.render();
    this.notifyStateChange();
  }

  loadIssueForLab(labId) {
    if (labId === "lab-jira-02") {
      this.currentView = "board";
      this.currentIssue = {
        issue_type: "Story",
        summary: "Migrate session token to Redis cluster",
        story_points: "3",
        sprint: "Sprint 24",
        board_status: "In Progress",
        resolution_notes: "",
        assignee: "Senior DevOps Engineer"
      };
    } else {
      this.currentView = "backlog";
      this.currentIssue = this.getDefaultIssue();
    }
    this.render();
    this.notifyStateChange();
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="flex flex-col h-full bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden shadow-2xl">
        <!-- Jira Header Banner -->
        <div class="bg-[#0052CC] text-white px-4 py-2.5 flex items-center justify-between border-b border-blue-900">
          <div class="flex items-center space-x-3">
            <div class="w-6 h-6 bg-white/20 rounded flex items-center justify-center font-bold text-xs">
              J
            </div>
            <div>
              <span class="text-sm font-semibold tracking-wide">Jira Software</span>
              <span class="text-[11px] bg-blue-900 text-blue-200 px-2 py-0.5 rounded ml-2 font-mono">CORE-PLATFORM (Scrum)</span>
            </div>
          </div>
          <div class="flex items-center space-x-2">
            <button id="jiraTabBacklog" class="px-2.5 py-1 rounded text-xs font-semibold ${this.currentView === 'backlog' ? 'bg-white text-blue-800 shadow' : 'bg-blue-700 text-white hover:bg-blue-600'}">
              📋 Backlog (Lab 1)
            </button>
            <button id="jiraTabBoard" class="px-2.5 py-1 rounded text-xs font-semibold ${this.currentView === 'board' ? 'bg-white text-blue-800 shadow' : 'bg-blue-700 text-white hover:bg-blue-600'}">
              📊 Active Sprint Board (Lab 2)
            </button>
          </div>
        </div>

        <!-- Jira Main View Area -->
        <div id="jiraMainArea" class="flex-1 overflow-y-auto p-4 bg-white dark:bg-slate-900">
          ${this.currentView === "backlog" ? this.renderBacklogHTML() : this.renderBoardHTML()}
        </div>
      </div>
    `;

    this.attachEventListeners();
    if (window.lucide) window.lucide.createIcons();
  }

  renderBacklogHTML() {
    return `
      <div class="space-y-4">
        <div class="flex items-center justify-between border-b pb-2 border-slate-200 dark:border-slate-800">
          <div>
            <h3 class="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <span>Sprint 24 Planning & Backlog</span>
              <span class="text-[10px] bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 px-1.5 py-0.2 rounded font-mono font-bold">PLANNED</span>
            </h3>
            <p class="text-xs text-slate-500">Raise User Stories or Bug tickets and estimate complexity using Fibonacci Story Points.</p>
          </div>
        </div>

        <!-- Existing Backlog Items -->
        <div class="space-y-2">
          <div class="p-2.5 bg-slate-50 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
            <div class="flex items-center space-x-2">
              <span class="bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.5 rounded font-bold">STORY</span>
              <span class="font-mono text-blue-600 font-semibold">PROJ-101</span>
              <span class="text-slate-700 dark:text-slate-300">Migrate session token to Redis cluster</span>
            </div>
            <span class="bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded font-bold">3 pts</span>
          </div>

          <div id="dynamicJiraIssue" class="p-2.5 bg-blue-50 dark:bg-blue-950/40 rounded border border-blue-200 dark:border-blue-800 flex items-center justify-between text-xs ${this.currentIssue.summary ? '' : 'hidden'}">
            <div class="flex items-center space-x-2">
              <span class="bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.5 rounded font-bold">${this.currentIssue.issue_type || 'Story'}</span>
              <span class="font-mono text-blue-600 font-semibold">PROJ-102</span>
              <span class="text-slate-700 dark:text-slate-300 font-medium">${this.currentIssue.summary || 'New Story'}</span>
            </div>
            <span class="bg-blue-200 text-blue-800 px-2 py-0.5 rounded font-bold">${this.currentIssue.story_points || '0'} pts</span>
          </div>
        </div>

        <!-- Issue Create Form -->
        <div class="mt-4 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-300 dark:border-slate-700 space-y-3 text-xs shadow-sm">
          <div class="flex items-center justify-between border-b pb-2 border-slate-200 dark:border-slate-700">
            <h4 class="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <span>➕ Raise New Jira Issue</span>
              <span class="text-[10px] bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded">Lab 1 Form</span>
            </h4>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">Issue Type <span class="text-red-500">*</span></label>
              <select id="jiraIssueType" class="w-full bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-300 dark:border-slate-700">
                <option value="">-- Select Issue Type --</option>
                <option value="Story" ${this.currentIssue.issue_type === 'Story' ? 'selected' : ''}>Story (New User Capability)</option>
                <option value="Bug" ${this.currentIssue.issue_type === 'Bug' ? 'selected' : ''}>Bug (Software Defect)</option>
                <option value="Task" ${this.currentIssue.issue_type === 'Task' ? 'selected' : ''}>Task (Technical Chore)</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Sprint <span class="text-red-500">*</span></label>
              <select id="jiraSprint" class="w-full bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-300 dark:border-slate-700">
                <option value="">-- Select Sprint --</option>
                <option value="Sprint 24" ${this.currentIssue.sprint === 'Sprint 24' ? 'selected' : ''}>Sprint 24 (Active)</option>
                <option value="Sprint 25" ${this.currentIssue.sprint === 'Sprint 25' ? 'selected' : ''}>Sprint 25 (Upcoming)</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block font-semibold mb-1">Summary (Short Description) <span class="text-red-500">*</span></label>
            <input id="jiraSummary" type="text" placeholder="e.g. Implement OAuth2 Multi-Factor Authentication for Enterprise SSO" 
                   value="${this.currentIssue.summary}"
                   class="w-full bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-300 dark:border-slate-700">
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">Story Points (Fibonacci Complexity) <span class="text-red-500">*</span></label>
              <select id="jiraStoryPoints" class="w-full bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-300 dark:border-slate-700">
                <option value="">-- Estimate Story Points --</option>
                <option value="1" ${this.currentIssue.story_points === '1' ? 'selected' : ''}>1 Point (Trivial)</option>
                <option value="2" ${this.currentIssue.story_points === '2' ? 'selected' : ''}>2 Points (Small)</option>
                <option value="3" ${this.currentIssue.story_points === '3' ? 'selected' : ''}>3 Points (Medium)</option>
                <option value="5" ${this.currentIssue.story_points === '5' ? 'selected' : ''}>5 Points (Moderate Feature)</option>
                <option value="8" ${this.currentIssue.story_points === '8' ? 'selected' : ''}>8 Points (Large / Complex)</option>
                <option value="13" ${this.currentIssue.story_points === '13' ? 'selected' : ''}>13 Points (Very Complex)</option>
              </select>
            </div>
            <div class="flex items-end">
              <button id="btnSubmitJira" class="w-full bg-[#0052CC] hover:bg-blue-700 text-white font-semibold py-2 rounded-lg shadow transition active:scale-95">
                Save & Link Issue to Sprint
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderBoardHTML() {
    const isDone = this.currentIssue.board_status === "Done";

    return `
      <div class="space-y-4">
        <div class="flex items-center justify-between border-b pb-2 border-slate-200 dark:border-slate-800">
          <div>
            <h3 class="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <span>Sprint 24 Scrum Board</span>
              <span class="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-1.5 py-0.2 rounded font-mono font-bold">ACTIVE SPRINT</span>
            </h3>
            <p class="text-xs text-slate-500">Drag or transition cards from In Progress to Done with staging QA verification.</p>
          </div>
        </div>

        <!-- 3 Scrum Columns -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          <!-- Column 1: TO DO -->
          <div class="bg-slate-100 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col space-y-2">
            <div class="flex items-center justify-between font-bold text-xs text-slate-600 dark:text-slate-400 pb-1 border-b border-slate-300 dark:border-slate-700">
              <span>TO DO</span>
              <span class="bg-slate-200 dark:bg-slate-700 px-1.5 rounded text-[10px]">1</span>
            </div>
            <div class="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm text-xs space-y-1">
              <div class="flex items-center justify-between">
                <span class="font-mono text-blue-600 text-[10px] font-bold">PROJ-103</span>
                <span class="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px] font-bold">2 pts</span>
              </div>
              <p class="text-slate-700 dark:text-slate-300 text-[11px]">Update API Gateway route timeout configs</p>
            </div>
          </div>

          <!-- Column 2: IN PROGRESS -->
          <div class="bg-blue-50/50 dark:bg-blue-950/20 p-3 rounded-xl border border-blue-200 dark:border-blue-900 flex flex-col space-y-2">
            <div class="flex items-center justify-between font-bold text-xs text-blue-800 dark:text-blue-300 pb-1 border-b border-blue-200 dark:border-blue-800">
              <span>IN PROGRESS</span>
              <span class="bg-blue-200 dark:bg-blue-900 px-1.5 rounded text-[10px]">${isDone ? '0' : '1'}</span>
            </div>
            ${!isDone ? `
              <div class="p-3 bg-white dark:bg-slate-900 rounded-lg border-2 border-blue-400 dark:border-blue-600 shadow-md text-xs space-y-2">
                <div class="flex items-center justify-between">
                  <span class="font-mono text-blue-600 font-bold">PROJ-101</span>
                  <span class="bg-blue-100 text-blue-800 text-[10px] px-1.5 py-0.5 rounded font-bold">3 pts</span>
                </div>
                <p class="font-semibold text-slate-800 dark:text-slate-200">Migrate session token to Redis cluster</p>
                <div class="text-[10px] text-slate-500">Assignee: Senior DevOps Engineer</div>
              </div>
            ` : '<div class="text-center py-4 text-xs text-slate-400 italic">No tickets in progress</div>'}
          </div>

          <!-- Column 3: DONE -->
          <div class="bg-emerald-50/50 dark:bg-emerald-950/20 p-3 rounded-xl border border-emerald-200 dark:border-emerald-900 flex flex-col space-y-2">
            <div class="flex items-center justify-between font-bold text-xs text-emerald-800 dark:text-emerald-300 pb-1 border-b border-emerald-200 dark:border-emerald-800">
              <span>DONE</span>
              <span class="bg-emerald-200 dark:bg-emerald-900 px-1.5 rounded text-[10px]">${isDone ? '2' : '1'}</span>
            </div>
            <div class="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm text-xs space-y-1">
              <div class="flex items-center justify-between">
                <span class="font-mono text-slate-400 text-[10px]">PROJ-99</span>
                <span class="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px]">5 pts</span>
              </div>
              <p class="text-slate-500 line-through text-[11px]">Database connection pool health check</p>
            </div>
            ${isDone ? `
              <div class="p-3 bg-white dark:bg-slate-900 rounded-lg border-2 border-emerald-500 shadow-md text-xs space-y-1">
                <div class="flex items-center justify-between">
                  <span class="font-mono text-emerald-600 font-bold">PROJ-101</span>
                  <span class="bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.5 rounded font-bold">✓ PASSED</span>
                </div>
                <p class="font-semibold text-slate-800 dark:text-slate-200">Migrate session token to Redis cluster</p>
                <p class="text-[10px] text-emerald-600 font-mono italic">${this.currentIssue.resolution_notes || 'Verified'}</p>
              </div>
            ` : ''}
          </div>
        </div>

        <!-- Transition & QA Sign-off Panel (Lab 2) -->
        <div class="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-300 dark:border-slate-700 space-y-3 text-xs shadow-sm">
          <div class="flex items-center justify-between border-b pb-2 border-slate-200 dark:border-slate-700">
            <h4 class="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <span>⚡ Transition Ticket PROJ-101</span>
              <span class="text-[10px] bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded">Lab 2 Action</span>
            </h4>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">Board Workflow Status <span class="text-red-500">*</span></label>
              <select id="jiraBoardStatus" class="w-full bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold">
                <option value="In Progress" ${this.currentIssue.board_status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                <option value="Done" ${this.currentIssue.board_status === 'Done' ? 'selected' : ''}>Done (Completed & Verified)</option>
                <option value="To Do" ${this.currentIssue.board_status === 'To Do' ? 'selected' : ''}>To Do</option>
              </select>
            </div>

            <div>
              <label class="block font-semibold mb-1">QA Testing & Verification Notes <span class="text-red-500">*</span></label>
              <textarea id="jiraQANotes" rows="2" placeholder="e.g. Tested in staging environment and verified session token migration passed QA" 
                        class="w-full bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-300 dark:border-slate-700">${this.currentIssue.resolution_notes}</textarea>
            </div>
          </div>

          <button id="btnCompleteBoardTask" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-lg shadow transition active:scale-95">
            Submit & Complete Sprint Ticket
          </button>
        </div>
      </div>
    `;
  }

  attachEventListeners() {
    document.getElementById("jiraTabBacklog")?.addEventListener("click", () => {
      this.currentView = "backlog";
      this.render();
      this.notifyStateChange();
    });

    document.getElementById("jiraTabBoard")?.addEventListener("click", () => {
      this.currentView = "board";
      this.render();
      this.notifyStateChange();
    });

    // Backlog form bindings
    document.getElementById("jiraIssueType")?.addEventListener("change", (e) => {
      this.currentIssue.issue_type = e.target.value;
      this.notifyStateChange();
    });
    document.getElementById("jiraSprint")?.addEventListener("change", (e) => {
      this.currentIssue.sprint = e.target.value;
      this.notifyStateChange();
    });
    document.getElementById("jiraSummary")?.addEventListener("input", (e) => {
      this.currentIssue.summary = e.target.value;
      this.notifyStateChange();
    });
    document.getElementById("jiraStoryPoints")?.addEventListener("change", (e) => {
      this.currentIssue.story_points = e.target.value;
      this.notifyStateChange();
    });
    document.getElementById("btnSubmitJira")?.addEventListener("click", () => {
      if (window.app) window.app.validateCurrentLab(true);
    });

    // Board form bindings
    document.getElementById("jiraBoardStatus")?.addEventListener("change", (e) => {
      this.currentIssue.board_status = e.target.value;
      this.render(); // refresh columns
      this.notifyStateChange();
    });
    document.getElementById("jiraQANotes")?.addEventListener("input", (e) => {
      this.currentIssue.resolution_notes = e.target.value;
      this.notifyStateChange();
    });
    document.getElementById("btnCompleteBoardTask")?.addEventListener("click", () => {
      if (window.app) window.app.validateCurrentLab(true);
    });
  }

  getCurrentState() {
    return {
      tool_type: "jira",
      view: this.currentView,
      ...this.currentIssue
    };
  }

  notifyStateChange() {
    if (this.onStateChangeCallback) {
      this.onStateChangeCallback(this.getCurrentState());
    }
  }
}

window.JiraSandbox = JiraSandbox;
