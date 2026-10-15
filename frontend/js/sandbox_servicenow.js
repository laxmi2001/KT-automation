/**
 * Digital-Twin ServiceNow Sandbox Simulator for KT-Genius
 * High-fidelity interactive mock of the ServiceNow Next-Gen Polaris interface,
 * featuring Incident Creation, Change Request (RFC) Management, ITIL Priority Matrix,
 * Work Notes / Comments toggles, and real-time AI Proctor integration.
 */

class ServiceNowSandbox {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.currentView = "incident_list"; // "incident_list", "incident_form", "change_list", "change_form"
    this.currentIncident = this.getDefaultIncident();
    this.currentChange = this.getDefaultChange();
    this.existingIncidents = [
      { number: "INC0010041", short_description: "LDAP sync delay on secondary domain controller", caller: "David Loo", priority: "2 - High", state: "In Progress", category: "Security" },
      { number: "INC0010042", short_description: "SAP finance monthly report timeout", caller: "Fred Luddy", priority: "3 - Moderate", state: "New", category: "Software" },
      { number: "INC0010045", short_description: "Global VPN throughput degraded in EU-Central", caller: "Abel Tuter", priority: "2 - High", state: "Open", category: "Network" }
    ];
    this.existingChanges = [
      { number: "CHG0029410", type: "Normal", short_description: "Quarterly security patch update for Linux web cluster", risk: "Moderate", state: "Scheduled" },
      { number: "CHG0029805", type: "Emergency", short_description: "SSL Certificate renewal for payment gateway checkout", risk: "High", state: "Approved" }
    ];
    this.onStateChangeCallback = null;
  }

  getDefaultIncident() {
    return {
      number: "INC0010049",
      caller_id: "",
      category: "",
      subcategory: "",
      impact: "3 - Low",
      urgency: "3 - Low",
      priority: "4 - Low",
      ci: "",
      short_description: "",
      description: "",
      assignment_group: "",
      assigned_to: "",
      state: "New",
      work_notes: "",
      comments: "",
      close_code: "",
      resolution_notes: ""
    };
  }

  getDefaultChange() {
    return {
      number: "CHG0030102",
      change_type: "",
      category: "",
      risk: "",
      impact: "2 - Medium",
      priority: "3 - Moderate",
      short_description: "",
      description: "",
      implementation_plan: "",
      backout_plan: "",
      test_plan: "",
      assignment_group: "Database Engineering",
      state: "Draft"
    };
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="flex flex-col h-full bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden shadow-2xl">
        <!-- Polaris Top Banner -->
        <div class="bg-[#1F3A52] text-white px-4 py-2.5 flex items-center justify-between border-b border-slate-800">
          <div class="flex items-center space-x-3">
            <div class="w-7 h-7 bg-emerald-500 rounded flex items-center justify-center font-bold text-xs tracking-wider shadow">
              now
            </div>
            <div>
              <span class="text-sm font-semibold tracking-wide">ServiceNow</span>
              <span class="text-[11px] bg-slate-800 text-emerald-400 px-2 py-0.5 rounded ml-2 font-mono">dev104829.service-now.com</span>
            </div>
          </div>
          <div class="flex items-center space-x-3 text-xs">
            <div class="hidden sm:flex items-center bg-[#152737] rounded px-2.5 py-1 text-slate-300 w-64 border border-slate-700">
              <i data-lucide="search" class="w-3.5 h-3.5 mr-2 text-slate-400"></i>
              <input type="text" placeholder="Search Incidents, Changes, CIs..." class="bg-transparent border-none text-xs text-white focus:outline-none w-full">
            </div>
            <div class="flex items-center space-x-1.5 bg-[#152737] px-2 py-1 rounded border border-slate-700">
              <div class="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center text-[10px] font-bold">SA</div>
              <span class="text-slate-200">System Administrator</span>
            </div>
          </div>
        </div>

        <!-- Main Body: Left Nav + Content Area -->
        <div class="flex flex-1 overflow-hidden">
          <!-- Left Filter Navigator -->
          <div class="w-56 bg-slate-900 text-slate-300 border-r border-slate-800 flex flex-col text-xs">
            <div class="p-2 border-b border-slate-800">
              <div class="relative">
                <input id="snNavFilter" type="text" placeholder="Filter navigator..." 
                       class="w-full bg-slate-800 text-slate-200 px-2.5 py-1.5 rounded text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500">
              </div>
            </div>
            <div class="flex-1 overflow-y-auto p-2 space-y-1">
              <div class="text-[10px] uppercase font-bold text-slate-400 px-2 py-1">Incidents (Broken Systems)</div>
              <button id="navCreateIncident" class="w-full text-left px-2 py-1.5 rounded hover:bg-slate-800 text-emerald-400 font-medium flex items-center justify-between">
                <span>➕ Create New Incident</span>
                <span class="text-[10px] bg-emerald-950 text-emerald-300 px-1.5 py-0.2 rounded font-mono">Lab 1</span>
              </button>
              <button id="navOpenIncidents" class="w-full text-left px-2 py-1.5 rounded hover:bg-slate-800 flex items-center justify-between">
                <span>Incidents (Open)</span>
                <span class="text-[10px] bg-slate-800 px-1 rounded">3</span>
              </button>

              <div class="text-[10px] uppercase font-bold text-slate-400 px-2 pt-3 pb-1">Change Management (RFC)</div>
              <button id="navCreateChange" class="w-full text-left px-2 py-1.5 rounded hover:bg-slate-800 text-purple-400 font-medium flex items-center justify-between">
                <span>➕ Create Change (RFC)</span>
                <span class="text-[10px] bg-purple-950 text-purple-300 px-1.5 py-0.2 rounded font-mono">Lab 2</span>
              </button>
              <button id="navOpenChanges" class="w-full text-left px-2 py-1.5 rounded hover:bg-slate-800 flex items-center justify-between">
                <span>Change Requests</span>
                <span class="text-[10px] bg-slate-800 px-1 rounded">2</span>
              </button>

              <div class="text-[10px] uppercase font-bold text-slate-400 px-2 pt-3 pb-1">Service Operations</div>
              <button id="navResolveLab3" class="w-full text-left px-2 py-1.5 rounded hover:bg-slate-800 text-indigo-400 font-medium flex items-center justify-between">
                <span>⚡ Resolve Incident</span>
                <span class="text-[10px] bg-indigo-950 text-indigo-300 px-1.5 py-0.2 rounded font-mono">Lab 3</span>
              </button>
              <button class="w-full text-left px-2 py-1.5 rounded hover:bg-slate-800 text-slate-400">Major Incidents</button>
              <button class="w-full text-left px-2 py-1.5 rounded hover:bg-slate-800 text-slate-400">CMDB CIs & Blast Radius</button>
            </div>
          </div>

          <!-- Dynamic Content View -->
          <div id="snContentView" class="flex-1 overflow-y-auto p-4 bg-white dark:bg-slate-900">
            <!-- Injected dynamically based on view -->
          </div>
        </div>
      </div>
    `;

    this.attachNavListeners();
    this.renderCurrentView();
  }

  attachNavListeners() {
    document.getElementById("navCreateIncident")?.addEventListener("click", () => {
      this.currentView = "incident_form";
      this.renderCurrentView();
      this.notifyStateChange();
    });

    document.getElementById("navOpenIncidents")?.addEventListener("click", () => {
      this.currentView = "incident_list";
      this.renderCurrentView();
      this.notifyStateChange();
    });

    document.getElementById("navCreateChange")?.addEventListener("click", () => {
      this.currentView = "change_form";
      this.renderCurrentView();
      this.notifyStateChange();
    });

    document.getElementById("navOpenChanges")?.addEventListener("click", () => {
      this.currentView = "change_list";
      this.renderCurrentView();
      this.notifyStateChange();
    });

    document.getElementById("navResolveLab3")?.addEventListener("click", () => {
      this.loadIncidentForLab("lab-sn-03");
    });
  }

  renderCurrentView() {
    const content = document.getElementById("snContentView");
    if (!content) return;

    if (this.currentView === "incident_list") {
      this.renderIncidentListView(content);
    } else if (this.currentView === "incident_form") {
      this.renderIncidentFormView(content);
    } else if (this.currentView === "change_list") {
      this.renderChangeListView(content);
    } else if (this.currentView === "change_form") {
      this.renderChangeFormView(content);
    }

    if (window.lucide) window.lucide.createIcons();
  }

  renderIncidentListView(content) {
    content.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800">
          <div>
            <h2 class="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <span>Incidents (Unplanned Outages)</span>
              <span class="text-xs bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded font-normal">All Active</span>
            </h2>
            <p class="text-xs text-slate-500">ServiceNow IT Service Management • Log tickets when systems break</p>
          </div>
          <button id="listNewIncidentBtn" class="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 shadow">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
            <span>New Incident</span>
          </button>
        </div>

        <div class="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-lg flex items-center justify-between text-xs text-emerald-900 dark:text-emerald-200">
          <div class="flex items-center space-x-2">
            <span class="text-base">💡</span>
            <span><strong>Lab 1 Action:</strong> Click <strong>"➕ New Incident"</strong> above or in the left navigation to open the incident form.</span>
          </div>
          <button id="bannerNewIncidentBtn" class="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded text-xs font-semibold shadow">
            Open New Incident Form →
          </button>
        </div>

        <div class="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-slate-850 shadow-sm">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700 font-semibold">
              <tr>
                <th class="p-2.5">Number</th>
                <th class="p-2.5">Priority</th>
                <th class="p-2.5">Caller</th>
                <th class="p-2.5">Category</th>
                <th class="p-2.5">Short Description</th>
                <th class="p-2.5">State</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-800">
              ${this.existingIncidents.map(inc => `
                <tr class="incident-row hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer">
                  <td class="p-2.5 font-mono text-blue-600 dark:text-blue-400 font-semibold">${inc.number}</td>
                  <td class="p-2.5">
                    <span class="px-2 py-0.5 rounded text-[11px] font-bold ${
                      inc.priority.includes("Critical") ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300" :
                      inc.priority.includes("High") ? "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300" :
                      "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"
                    }">
                      ${inc.priority}
                    </span>
                  </td>
                  <td class="p-2.5 text-slate-700 dark:text-slate-300">${inc.caller}</td>
                  <td class="p-2.5 text-slate-500">${inc.category}</td>
                  <td class="p-2.5 text-slate-800 dark:text-slate-200">${inc.short_description}</td>
                  <td class="p-2.5"><span class="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[11px]">${inc.state}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById("listNewIncidentBtn")?.addEventListener("click", () => {
      this.currentView = "incident_form";
      this.renderCurrentView();
      this.notifyStateChange();
    });

    document.getElementById("bannerNewIncidentBtn")?.addEventListener("click", () => {
      this.currentView = "incident_form";
      this.renderCurrentView();
      this.notifyStateChange();
    });

    content.querySelectorAll(".incident-row").forEach(row => {
      row.addEventListener("click", () => {
        this.currentView = "incident_form";
        this.renderCurrentView();
        this.notifyStateChange();
      });
    });
  }

  renderChangeListView(content) {
    content.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800">
          <div>
            <h2 class="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <span>Change Requests (RFC Repository)</span>
              <span class="text-xs bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded font-normal">Planned Maintenance</span>
            </h2>
            <p class="text-xs text-slate-500">ServiceNow ITIL Change Management • Requires rollback plans & CAB review</p>
          </div>
          <button id="listNewChangeBtn" class="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 shadow">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
            <span>Create Change (RFC)</span>
          </button>
        </div>

        <div class="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-slate-850 shadow-sm">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700 font-semibold">
              <tr>
                <th class="p-2.5">Number</th>
                <th class="p-2.5">Type</th>
                <th class="p-2.5">Risk</th>
                <th class="p-2.5">Short Description</th>
                <th class="p-2.5">State</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-800">
              ${this.existingChanges.map(chg => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer">
                  <td class="p-2.5 font-mono text-purple-600 dark:text-purple-400 font-semibold">${chg.number}</td>
                  <td class="p-2.5"><span class="bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300 px-2 py-0.5 rounded font-bold">${chg.type}</span></td>
                  <td class="p-2.5 text-slate-700 dark:text-slate-300">${chg.risk}</td>
                  <td class="p-2.5 text-slate-800 dark:text-slate-200">${chg.short_description}</td>
                  <td class="p-2.5"><span class="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[11px]">${chg.state}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById("listNewChangeBtn")?.addEventListener("click", () => {
      this.currentView = "change_form";
      this.renderCurrentView();
      this.notifyStateChange();
    });
  }

  renderIncidentFormView(content) {
    const inc = this.currentIncident;

    content.innerHTML = `
      <div class="space-y-4">
        <!-- Top Action Bar -->
        <div class="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg">
          <div class="flex items-center space-x-2">
            <button id="btnBackToList" class="text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700">
              <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
              <span>Incidents List</span>
            </button>
            <span class="text-slate-300">|</span>
            <span class="text-xs font-mono font-bold text-slate-800 dark:text-slate-100">${inc.number}</span>
            <span class="text-[10px] bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-1.5 py-0.5 rounded font-semibold">Incident Form (Broken Service)</span>
          </div>
          <div class="flex items-center space-x-2">
            <button id="btnSubmitIncident" class="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded text-xs font-semibold shadow flex items-center gap-1">
              <i data-lucide="check" class="w-3.5 h-3.5"></i>
              <span>Save & Submit Incident</span>
            </button>
          </div>
        </div>

        <!-- Incident Form Fields Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <!-- Left Column -->
          <div class="space-y-3 bg-white dark:bg-slate-850 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Number</label>
              <input type="text" value="${inc.number}" disabled class="w-full bg-slate-100 dark:bg-slate-800 text-slate-500 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 font-mono text-xs">
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                <span>Caller <span class="text-red-500">*</span></span>
                <span class="text-[10px] text-blue-600 dark:text-blue-400 font-normal">Lookup reference</span>
              </label>
              <select id="fieldCaller" class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 focus:ring-1 focus:ring-emerald-500">
                <option value="">-- Select Caller --</option>
                <option value="Beth Anglin" ${inc.caller_id === "Beth Anglin" ? "selected" : ""}>Beth Anglin (Director of Core Banking)</option>
                <option value="Fred Luddy" ${inc.caller_id === "Fred Luddy" ? "selected" : ""}>Fred Luddy (CTO)</option>
                <option value="David Loo" ${inc.caller_id === "David Loo" ? "selected" : ""}>David Loo (VP Infrastructure)</option>
                <option value="Abel Tuter" ${inc.caller_id === "Abel Tuter" ? "selected" : ""}>Abel Tuter (Staff DevOps)</option>
              </select>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Category <span class="text-red-500">*</span></label>
                <select id="fieldCategory" class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700">
                  <option value="">-- Select Category --</option>
                  <option value="Database" ${inc.category === "Database" ? "selected" : ""}>Database</option>
                  <option value="Network" ${inc.category === "Network" ? "selected" : ""}>Network</option>
                  <option value="Software" ${inc.category === "Software" ? "selected" : ""}>Software</option>
                  <option value="Hardware" ${inc.category === "Hardware" ? "selected" : ""}>Hardware</option>
                  <option value="Security & Identity" ${inc.category === "Security & Identity" ? "selected" : ""}>Security & Identity</option>
                </select>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Subcategory</label>
                <select id="fieldSubcategory" class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700">
                  <option value="">-- Optional --</option>
                  <option value="Oracle" ${inc.subcategory === "Oracle" ? "selected" : ""}>Oracle</option>
                  <option value="Postgres" ${inc.subcategory === "Postgres" ? "selected" : ""}>PostgreSQL</option>
                  <option value="VPN" ${inc.subcategory === "VPN" ? "selected" : ""}>VPN</option>
                  <option value="SSO" ${inc.subcategory === "SSO" ? "selected" : ""}>SSO Auth</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Configuration Item (CI)</label>
              <select id="fieldCI" class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700">
                <option value="">-- Search CMDB --</option>
                <option value="db_oracle_prod_01" ${inc.ci === "db_oracle_prod_01" ? "selected" : ""}>db_oracle_prod_01 (Core Ledger DB)</option>
                <option value="vpn_corp_gateway" ${inc.ci === "vpn_corp_gateway" ? "selected" : ""}>vpn_corp_gateway (Global Gateway)</option>
                <option value="sso_okta_prod" ${inc.ci === "sso_okta_prod" ? "selected" : ""}>sso_okta_prod (Authentication CI)</option>
              </select>
            </div>
          </div>

          <!-- Right Column: Priority Matrix & Assignment -->
          <div class="space-y-3 bg-white dark:bg-slate-850 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Impact <span class="text-red-500">*</span></label>
                <select id="fieldImpact" class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700">
                  <option value="1 - High" ${inc.impact === "1 - High" ? "selected" : ""}>1 - High</option>
                  <option value="2 - Medium" ${inc.impact === "2 - Medium" ? "selected" : ""}>2 - Medium</option>
                  <option value="3 - Low" ${inc.impact === "3 - Low" ? "selected" : ""}>3 - Low</option>
                </select>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Urgency <span class="text-red-500">*</span></label>
                <select id="fieldUrgency" class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700">
                  <option value="1 - High" ${inc.urgency === "1 - High" ? "selected" : ""}>1 - High</option>
                  <option value="2 - Medium" ${inc.urgency === "2 - Medium" ? "selected" : ""}>2 - Medium</option>
                  <option value="3 - Low" ${inc.urgency === "3 - Low" ? "selected" : ""}>3 - Low</option>
                </select>
              </div>
            </div>

            <!-- Auto-Calculated Priority Field -->
            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="font-semibold text-slate-700 dark:text-slate-300">Priority (ITIL Matrix)</label>
                <span class="text-[10px] text-amber-600 dark:text-amber-400">⚡ Auto-calculated</span>
              </div>
              <div id="priorityDisplay" class="p-2 rounded font-bold font-mono text-xs flex items-center justify-between border ${
                inc.priority === "1 - Critical" ? "bg-red-100 border-red-300 text-red-900 dark:bg-red-950 dark:border-red-800 dark:text-red-200" :
                inc.priority === "2 - High" ? "bg-orange-100 border-orange-300 text-orange-900 dark:bg-orange-950 dark:border-orange-800 dark:text-orange-200" :
                "bg-slate-100 border-slate-300 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
              }">
                <span id="priorityText">${inc.priority}</span>
                <span class="text-[10px] font-normal opacity-75">${inc.priority === "1 - Critical" ? "1-Hour SLA" : "Standard SLA"}</span>
              </div>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Assignment Group <span class="text-red-500">*</span></label>
              <select id="fieldAssignmentGroup" class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700">
                <option value="">-- Select Resolver Group --</option>
                <option value="Database Engineering" ${inc.assignment_group === "Database Engineering" ? "selected" : ""}>Database Engineering (Tier 2)</option>
                <option value="Network Operations" ${inc.assignment_group === "Network Operations" ? "selected" : ""}>Network Operations (Tier 2)</option>
                <option value="Identity & Access Management" ${inc.assignment_group === "Identity & Access Management" ? "selected" : ""}>Identity & Access Management</option>
                <option value="Service Desk" ${inc.assignment_group === "Service Desk" ? "selected" : ""}>Service Desk (Tier 1)</option>
              </select>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">State</label>
              <select id="fieldState" class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 font-medium">
                <option value="New" ${inc.state === "New" ? "selected" : ""}>New</option>
                <option value="In Progress" ${inc.state === "In Progress" ? "selected" : ""}>In Progress</option>
                <option value="On Hold" ${inc.state === "On Hold" ? "selected" : ""}>On Hold</option>
                <option value="Resolved" ${inc.state === "Resolved" ? "selected" : ""}>Resolved</option>
                <option value="Closed" ${inc.state === "Closed" ? "selected" : ""}>Closed</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Description Fields -->
        <div class="bg-white dark:bg-slate-850 p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Short Description <span class="text-red-500">*</span>
            </label>
            <input id="fieldShortDesc" type="text" value="${inc.short_description}" placeholder="e.g. Production Oracle DB connection pool failure in US-East" 
                   class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2.5 py-2 rounded border border-slate-300 dark:border-slate-700 focus:ring-1 focus:ring-emerald-500">
          </div>

          <!-- Notes & Comments Tabs -->
          <div class="border-t pt-3 border-slate-200 dark:border-slate-800">
            <div class="flex space-x-2 mb-2">
              <span class="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                🔒 Work Notes (Internal Only)
              </span>
              <span class="text-xs text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                💬 Additional Comments (Customer Visible)
              </span>
            </div>
            <textarea id="fieldWorkNotes" rows="2" placeholder="Document internal technical steps, error logs, and listener restarts..." 
                      class="w-full bg-[#FFFDF0] dark:bg-amber-950/20 text-slate-800 dark:text-slate-200 p-2 rounded border border-amber-300 dark:border-amber-800 text-xs">${inc.work_notes}</textarea>
          </div>

          <!-- Resolution Info (for Lab 3) -->
          <div id="resolutionSection" class="border-t pt-3 border-slate-200 dark:border-slate-800">
            <div class="flex items-center justify-between mb-2">
              <h4 class="font-bold text-indigo-600 dark:text-indigo-400">Resolution Information</h4>
              <span class="text-[10px] text-indigo-500 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800 font-mono">Lab 3: Set State to 'Resolved' & choose Code</span>
            </div>
            <div class="grid grid-cols-2 gap-2 mb-2">
              <div>
                <label class="block text-slate-700 dark:text-slate-300 mb-1">Resolution Code <span class="text-red-500">*</span></label>
                <select id="fieldCloseCode" class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 p-1.5 rounded border border-slate-300 dark:border-slate-700">
                  <option value="">-- Select Code --</option>
                  <option value="Solved (Permanently)" ${inc.close_code === "Solved (Permanently)" ? "selected" : ""}>Solved (Permanently)</option>
                  <option value="Solved (Work Around)" ${inc.close_code === "Solved (Work Around)" ? "selected" : ""}>Solved (Work Around)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.attachIncidentFormListeners();
  }

  renderChangeFormView(content) {
    const chg = this.currentChange;

    content.innerHTML = `
      <div class="space-y-4">
        <!-- Top Action Bar -->
        <div class="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800 bg-purple-50/50 dark:bg-purple-950/30 p-3 rounded-lg border border-purple-200 dark:border-purple-800">
          <div class="flex items-center space-x-2">
            <button id="btnBackToChangeList" class="text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700">
              <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
              <span>Change Requests</span>
            </button>
            <span class="text-slate-300">|</span>
            <span class="text-xs font-mono font-bold text-purple-700 dark:text-purple-300">${chg.number}</span>
            <span class="text-[10px] bg-purple-200 dark:bg-purple-900 text-purple-900 dark:text-purple-200 px-2 py-0.5 rounded font-bold">Request For Change (RFC)</span>
          </div>
          <div class="flex items-center space-x-2">
            <button id="btnSubmitChange" class="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded text-xs font-semibold shadow flex items-center gap-1">
              <i data-lucide="check" class="w-3.5 h-3.5"></i>
              <span>Submit for CAB Approval</span>
            </button>
          </div>
        </div>

        <!-- Change Form Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <!-- Left Column -->
          <div class="space-y-3 bg-white dark:bg-slate-850 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Change Number</label>
              <input type="text" value="${chg.number}" disabled class="w-full bg-slate-100 dark:bg-slate-800 text-slate-500 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 font-mono text-xs">
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Change Type <span class="text-red-500">*</span>
              </label>
              <select id="fieldChangeType" class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700">
                <option value="">-- Select Change Type --</option>
                <option value="Normal" ${chg.change_type === "Normal" ? "selected" : ""}>Normal (Scheduled Maintenance with CAB Review)</option>
                <option value="Emergency" ${chg.change_type === "Emergency" ? "selected" : ""}>Emergency (Active Outage Hotfix)</option>
                <option value="Standard" ${chg.change_type === "Standard" ? "selected" : ""}>Standard (Pre-Approved Routine Procedure)</option>
              </select>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Category <span class="text-red-500">*</span>
              </label>
              <select id="fieldChangeCategory" class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700">
                <option value="">-- Select Category --</option>
                <option value="Database" ${chg.category === "Database" ? "selected" : ""}>Database</option>
                <option value="Network" ${chg.category === "Network" ? "selected" : ""}>Network</option>
                <option value="Software" ${chg.category === "Software" ? "selected" : ""}>Software</option>
                <option value="Hardware" ${chg.category === "Hardware" ? "selected" : ""}>Hardware</option>
                <option value="Security & Identity" ${chg.category === "Security & Identity" ? "selected" : ""}>Security & Identity</option>
              </select>
            </div>
          </div>

          <!-- Right Column -->
          <div class="space-y-3 bg-white dark:bg-slate-850 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Risk Assessment <span class="text-red-500">*</span>
              </label>
              <select id="fieldChangeRisk" class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700">
                <option value="">-- Select Risk Level --</option>
                <option value="Low" ${chg.risk === "Low" ? "selected" : ""}>Low (No expected downtime)</option>
                <option value="Moderate" ${chg.risk === "Moderate" ? "selected" : ""}>Moderate (Requires scheduled maintenance window)</option>
                <option value="High" ${chg.risk === "High" ? "selected" : ""}>High (Service interruption anticipated)</option>
              </select>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Assignment Group</label>
              <input type="text" value="${chg.assignment_group}" disabled class="w-full bg-slate-100 dark:bg-slate-800 text-slate-500 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-xs">
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">State</label>
              <span class="inline-block bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 px-2.5 py-1 rounded font-semibold text-xs">${chg.state}</span>
            </div>
          </div>
        </div>

        <!-- Change Details & Technical Plans -->
        <div class="bg-white dark:bg-slate-850 p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-4 text-xs">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Short Description <span class="text-red-500">*</span>
            </label>
            <input id="fieldChangeShortDesc" type="text" value="${chg.short_description}" placeholder="e.g. Upgrade Oracle database connection pool and apply memory patch" 
                   class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2.5 py-2 rounded border border-slate-300 dark:border-slate-700 focus:ring-1 focus:ring-purple-500">
          </div>

          <!-- Implementation Plan -->
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
              <span>Implementation Plan (Step-by-Step Execution) <span class="text-red-500">*</span></span>
              <span class="text-[10px] text-slate-400">Required by CAB</span>
            </label>
            <textarea id="fieldChangeImpl" rows="2" placeholder="Document the exact commands and restart steps (e.g. Apply connection pool configuration update and restart listener during maintenance window)..." 
                      class="w-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 p-2.5 rounded border border-slate-300 dark:border-slate-700">${chg.implementation_plan}</textarea>
          </div>

          <!-- Backout / Rollback Plan -->
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
              <span>Backout (Rollback) Plan <span class="text-red-500">*</span></span>
              <span class="text-[10px] text-red-500 font-bold">Mandatory for all Production Changes</span>
            </label>
            <textarea id="fieldChangeBackout" rows="2" placeholder="Document how to revert immediately if errors occur (e.g. Revert configuration to previous backup and restore original listener settings)..." 
                      class="w-full bg-rose-50/50 dark:bg-rose-950/20 text-slate-800 dark:text-slate-200 p-2.5 rounded border border-rose-300 dark:border-rose-800">${chg.backout_plan}</textarea>
          </div>
        </div>
      </div>
    `;

    this.attachChangeFormListeners();
  }

  attachIncidentFormListeners() {
    document.getElementById("btnBackToList")?.addEventListener("click", () => {
      this.currentView = "incident_list";
      this.renderCurrentView();
      this.notifyStateChange();
    });

    const impactEl = document.getElementById("fieldImpact");
    const urgencyEl = document.getElementById("fieldUrgency");

    const updatePriority = () => {
      const imp = impactEl?.value || "3 - Low";
      const urg = urgencyEl?.value || "3 - Low";
      let priority = "4 - Low";

      if (imp.includes("1") && urg.includes("1")) {
        priority = "1 - Critical";
      } else if (imp.includes("1") && urg.includes("2") || imp.includes("2") && urg.includes("1")) {
        priority = "2 - High";
      } else if (imp.includes("2") && urg.includes("2") || imp.includes("1") && urg.includes("3") || imp.includes("3") && urg.includes("1")) {
        priority = "3 - Moderate";
      } else {
        priority = "4 - Low";
      }

      this.currentIncident.impact = imp;
      this.currentIncident.urgency = urg;
      this.currentIncident.priority = priority;

      const priorityText = document.getElementById("priorityText");
      const priorityDisplay = document.getElementById("priorityDisplay");
      if (priorityText) priorityText.innerText = priority;
      if (priorityDisplay) {
        priorityDisplay.className = `p-2 rounded font-bold font-mono text-xs flex items-center justify-between border ${
          priority === "1 - Critical" ? "bg-red-100 border-red-300 text-red-900 dark:bg-red-950 dark:border-red-800 dark:text-red-200" :
          priority === "2 - High" ? "bg-orange-100 border-orange-300 text-orange-900 dark:bg-orange-950 dark:border-orange-800 dark:text-orange-200" :
          "bg-slate-100 border-slate-300 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
        }`;
      }

      this.notifyStateChange();
    };

    impactEl?.addEventListener("change", updatePriority);
    urgencyEl?.addEventListener("change", updatePriority);

    document.getElementById("fieldCaller")?.addEventListener("change", (e) => {
      this.currentIncident.caller_id = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("fieldCategory")?.addEventListener("change", (e) => {
      this.currentIncident.category = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("fieldSubcategory")?.addEventListener("change", (e) => {
      this.currentIncident.subcategory = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("fieldAssignmentGroup")?.addEventListener("change", (e) => {
      this.currentIncident.assignment_group = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("fieldState")?.addEventListener("change", (e) => {
      this.currentIncident.state = e.target.value;
      const resSection = document.getElementById("resolutionSection");
      if (resSection) {
        if (e.target.value === "Resolved") resSection.classList.remove("hidden");
        else resSection.classList.add("hidden");
      }
      this.notifyStateChange();
    });

    document.getElementById("fieldShortDesc")?.addEventListener("input", (e) => {
      this.currentIncident.short_description = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("fieldWorkNotes")?.addEventListener("input", (e) => {
      this.currentIncident.work_notes = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("fieldCloseCode")?.addEventListener("change", (e) => {
      this.currentIncident.close_code = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("btnSubmitIncident")?.addEventListener("click", () => {
      if (window.app) window.app.validateCurrentLab(true);
    });
  }

  attachChangeFormListeners() {
    document.getElementById("btnBackToChangeList")?.addEventListener("click", () => {
      this.currentView = "change_list";
      this.renderCurrentView();
      this.notifyStateChange();
    });

    document.getElementById("fieldChangeType")?.addEventListener("change", (e) => {
      this.currentChange.change_type = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("fieldChangeCategory")?.addEventListener("change", (e) => {
      this.currentChange.category = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("fieldChangeRisk")?.addEventListener("change", (e) => {
      this.currentChange.risk = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("fieldChangeShortDesc")?.addEventListener("input", (e) => {
      this.currentChange.short_description = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("fieldChangeImpl")?.addEventListener("input", (e) => {
      this.currentChange.implementation_plan = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("fieldChangeBackout")?.addEventListener("input", (e) => {
      this.currentChange.backout_plan = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("btnSubmitChange")?.addEventListener("click", () => {
      if (window.app) window.app.validateCurrentLab(true);
    });
  }

  resetState() {
    this.currentView = "incident_list";
    this.currentIncident = this.getDefaultIncident();
    this.currentChange = this.getDefaultChange();
    this.renderCurrentView();
    this.notifyStateChange();
  }

  loadIncidentForLab(labId) {
    if (labId === "lab-sn-02") {
      // Lab 2: Raise a Change Request (RFC)
      this.currentView = "change_form";
      this.currentChange = this.getDefaultChange();
      this.renderCurrentView();
      this.notifyStateChange();
    } else if (labId === "lab-sn-03") {
      // Lab 3: Resolve Incident
      this.currentView = "incident_form";
      this.currentIncident = {
        number: "INC0010049",
        caller_id: "Beth Anglin",
        category: "Database",
        subcategory: "Oracle",
        impact: "1 - High",
        urgency: "1 - High",
        priority: "1 - Critical",
        ci: "db_oracle_prod_01",
        short_description: "Production Oracle DB connection pool failure in US-East",
        description: "Oracle listener crashed due to locked sessions.",
        assignment_group: "Database Engineering",
        assigned_to: "Beth Anglin",
        state: "In Progress",
        work_notes: "",
        comments: "",
        close_code: "",
        resolution_notes: ""
      };
      this.renderCurrentView();
      this.notifyStateChange();
    } else {
      // Lab 1: Raise an Incident
      this.currentView = "incident_list";
      this.currentIncident = this.getDefaultIncident();
      this.renderCurrentView();
      this.notifyStateChange();
    }
  }

  getCurrentState() {
    let viewKey = "incident_list";
    if (this.currentView === "incident_form") viewKey = "incident_form";
    else if (this.currentView === "change_form") viewKey = "change_form";
    else if (this.currentView === "change_list") viewKey = "change_list";

    if (this.currentView.startsWith("change")) {
      return {
        tool_type: "servicenow",
        view: viewKey,
        ...this.currentIncident,
        ...this.currentChange,
        change_type: this.currentChange.change_type || "",
        category: this.currentChange.category || "",
        risk: this.currentChange.risk || "",
        impact: this.currentChange.impact || "",
        priority: this.currentChange.priority || "",
        short_description: this.currentChange.short_description || "",
        implementation_plan: this.currentChange.implementation_plan || "",
        backout_plan: this.currentChange.backout_plan || "",
        state: this.currentChange.state || "Draft"
      };
    } else {
      return {
        tool_type: "servicenow",
        view: viewKey,
        ...this.currentChange,
        ...this.currentIncident,
        caller_id: this.currentIncident.caller_id || "",
        category: this.currentIncident.category || "",
        subcategory: this.currentIncident.subcategory || "",
        impact: this.currentIncident.impact || "",
        urgency: this.currentIncident.urgency || "",
        priority: this.currentIncident.priority || "",
        short_description: this.currentIncident.short_description || "",
        assignment_group: this.currentIncident.assignment_group || "",
        state: this.currentIncident.state || "New",
        work_notes: this.currentIncident.work_notes || "",
        close_code: this.currentIncident.close_code || ""
      };
    }
  }

  notifyStateChange() {
    if (this.onStateChangeCallback) {
      this.onStateChangeCallback(this.getCurrentState());
    }
  }
}

window.ServiceNowSandbox = ServiceNowSandbox;
