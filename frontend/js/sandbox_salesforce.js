/**
 * Salesforce Sales Cloud Sandbox Simulator for KT-Genius
 * High-fidelity interactive mock of Salesforce Lightning Experience,
 * featuring Lead Qualification, Opportunity Pipeline Chevron Stages,
 * and Enterprise Contract Finalization (Closed Won).
 */

class SalesforceSandbox {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.currentOpportunity = this.getDefaultOpportunity();
    this.onStateChangeCallback = null;
  }

  getDefaultOpportunity() {
    return {
      account_name: "",
      opportunity_name: "Acme Corp - Enterprise Cloud 2026",
      amount: "",
      stage: "",
      contract_notes: "",
      close_date: "2026-12-31"
    };
  }

  resetState() {
    this.currentOpportunity = this.getDefaultOpportunity();
    this.render();
    this.notifyStateChange();
  }

  loadOpportunityForLab(labId) {
    if (labId === "lab-sf-02") {
      // Lab 2: Finalize Enterprise Contract & Close-Won Deal
      this.currentOpportunity = {
        account_name: "Acme Corp",
        opportunity_name: "Acme Corp - Enterprise Cloud 2026",
        amount: "$250,000",
        stage: "Proposal/Price Quote",
        contract_notes: "",
        close_date: "2026-12-31"
      };
    } else {
      // Lab 1: Qualify Lead and Create Opportunity
      this.currentOpportunity = this.getDefaultOpportunity();
    }
    this.render();
    this.notifyStateChange();
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="flex flex-col h-full bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden shadow-2xl">
        <!-- Salesforce Lightning Top Banner -->
        <div class="bg-[#00A1E0] text-white px-4 py-2.5 flex items-center justify-between border-b border-sky-700">
          <div class="flex items-center space-x-3">
            <div class="w-7 h-7 bg-white rounded-lg flex items-center justify-center font-bold text-sky-600 text-xs shadow">
              ☁️
            </div>
            <div>
              <span class="text-sm font-bold tracking-wide">Salesforce</span>
              <span class="text-[11px] bg-sky-800 text-sky-100 px-2 py-0.5 rounded ml-2 font-mono">Sales Cloud • Lightning</span>
            </div>
          </div>
          <div class="flex items-center space-x-2 text-xs">
            <div class="flex items-center space-x-1 bg-sky-800/80 px-2.5 py-1 rounded border border-sky-600">
              <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Acme Corp Org (Sandbox)</span>
            </div>
            <button id="btnSubmitSalesforce" class="bg-white hover:bg-slate-100 text-sky-700 font-bold px-3 py-1 rounded text-xs shadow transition">
              Save & Finalize Deal
            </button>
          </div>
        </div>

        <!-- Salesforce Lightning Tabs -->
        <div class="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 py-1.5 flex items-center space-x-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <button class="text-sky-600 border-b-2 border-sky-600 pb-1 flex items-center gap-1">
            <span>💼 Opportunities</span>
          </button>
          <button class="hover:text-slate-900 pb-1">👥 Leads</button>
          <button class="hover:text-slate-900 pb-1">🏢 Accounts</button>
          <button class="hover:text-slate-900 pb-1">📇 Contacts</button>
          <button class="hover:text-slate-900 pb-1">📊 Pipeline Reports</button>
        </div>

        <!-- Main Form Area -->
        <div class="flex-1 overflow-y-auto p-5 bg-slate-50 dark:bg-slate-900">
          <div class="max-w-2xl mx-auto bg-white dark:bg-slate-850 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 text-xs">
            <div class="border-b pb-3 border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h3 class="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Opportunity Record • Pipeline Management
                </h3>
                <p class="text-[11px] text-slate-500">Qualify enterprise inbound prospect and advance through sales pipeline.</p>
              </div>
              <span class="text-[10px] bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 px-2 py-0.5 rounded font-mono font-bold">
                B2B PIPELINE
              </span>
            </div>

            <!-- Fields Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Account Name <span class="text-red-500">*</span>
                </label>
                <select id="sfAccountName" class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 p-2 rounded-lg border border-slate-300 dark:border-slate-700">
                  <option value="">-- Select or Search Account --</option>
                  <option value="Acme Corp" ${this.currentOpportunity.account_name === "Acme Corp" ? "selected" : ""}>Acme Corp (Global Enterprise)</option>
                  <option value="Global Logistics Inc" ${this.currentOpportunity.account_name === "Global Logistics Inc" ? "selected" : ""}>Global Logistics Inc</option>
                  <option value="Nexus Financial" ${this.currentOpportunity.account_name === "Nexus Financial" ? "selected" : ""}>Nexus Financial Group</option>
                </select>
                <span class="text-[10px] text-slate-400 mt-0.5 block">Select 'Acme Corp' as requested in lab</span>
              </div>

              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Opportunity Name
                </label>
                <input id="sfOppName" type="text" value="${this.currentOpportunity.opportunity_name}" class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 p-2 rounded-lg border border-slate-300 dark:border-slate-700">
              </div>

              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Deal Amount ($ USD) <span class="text-red-500">*</span>
                </label>
                <input id="sfAmount" type="text" placeholder="e.g. 250000 or $250,000" value="${this.currentOpportunity.amount}" class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 p-2 rounded-lg border border-slate-300 dark:border-slate-700 font-mono">
                <span class="text-[10px] text-slate-400 mt-0.5 block">Required value: $250,000</span>
              </div>

              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Stage Gate <span class="text-red-500">*</span>
                </label>
                <select id="sfStage" class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 p-2 rounded-lg border border-slate-300 dark:border-slate-700">
                  <option value="">-- Select Pipeline Stage Gate --</option>
                  <option value="Prospecting" ${this.currentOpportunity.stage === "Prospecting" ? "selected" : ""}>1. Prospecting (10%)</option>
                  <option value="Qualification" ${this.currentOpportunity.stage === "Qualification" ? "selected" : ""}>2. Qualification (25%)</option>
                  <option value="Proposal/Price Quote" ${this.currentOpportunity.stage === "Proposal/Price Quote" ? "selected" : ""}>3. Proposal/Price Quote (75%)</option>
                  <option value="Negotiation/Review" ${this.currentOpportunity.stage === "Negotiation/Review" ? "selected" : ""}>4. Negotiation/Review (90%)</option>
                  <option value="Closed Won" ${this.currentOpportunity.stage === "Closed Won" ? "selected" : ""}>5. Closed Won (100% Contract Signed)</option>
                </select>
                <span class="text-[10px] text-slate-400 mt-0.5 block">Select pipeline stage according to lab</span>
              </div>
            </div>

            <!-- Pipeline Visual Bar -->
            <div class="pt-3 border-t border-slate-200 dark:border-slate-700">
              <span class="font-semibold text-[11px] text-slate-500 uppercase tracking-wider block mb-2">Opportunity Chevron Pipeline</span>
              <div class="grid grid-cols-5 gap-1 text-center text-[10px] font-bold">
                <div class="p-1.5 rounded ${this.currentOpportunity.stage === 'Prospecting' ? 'bg-sky-600 text-white shadow' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}">Prospecting</div>
                <div class="p-1.5 rounded ${this.currentOpportunity.stage === 'Qualification' ? 'bg-sky-600 text-white shadow' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}">Qualification</div>
                <div class="p-1.5 rounded ${this.currentOpportunity.stage === 'Proposal/Price Quote' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}">Proposal/Quote</div>
                <div class="p-1.5 rounded ${this.currentOpportunity.stage === 'Negotiation/Review' ? 'bg-sky-600 text-white shadow' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}">Negotiation</div>
                <div class="p-1.5 rounded ${this.currentOpportunity.stage === 'Closed Won' ? 'bg-emerald-700 text-white shadow ring-2 ring-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}">Closed Won</div>
              </div>
            </div>

            <!-- Contract Notes (Required for Lab 2) -->
            <div class="pt-3 border-t border-slate-200 dark:border-slate-700">
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                <span>Contract & Legal Confirmation Notes</span>
                <span class="text-[10px] text-slate-400">Required for Closed Won</span>
              </label>
              <textarea id="sfContractNotes" rows="2" placeholder="e.g. Signed contract received from Acme Corp and approved by legal" 
                        class="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 p-2.5 rounded-lg border border-slate-300 dark:border-slate-700">${this.currentOpportunity.contract_notes}</textarea>
            </div>

            <button id="btnSubmitSalesforceBottom" class="w-full mt-2 bg-[#00A1E0] hover:bg-sky-600 text-white font-bold py-2.5 rounded-lg shadow transition active:scale-95">
              Submit & Finalize Salesforce Deal
            </button>
          </div>
        </div>
      </div>
    `;

    this.attachEventListeners();
  }

  attachEventListeners() {
    document.getElementById("sfAccountName")?.addEventListener("change", (e) => {
      this.currentOpportunity.account_name = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("sfOppName")?.addEventListener("input", (e) => {
      this.currentOpportunity.opportunity_name = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("sfAmount")?.addEventListener("input", (e) => {
      this.currentOpportunity.amount = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("sfStage")?.addEventListener("change", (e) => {
      this.currentOpportunity.stage = e.target.value;
      this.notifyStateChange();
      this.render(); // update chevron bar
    });

    document.getElementById("sfContractNotes")?.addEventListener("input", (e) => {
      this.currentOpportunity.contract_notes = e.target.value;
      this.notifyStateChange();
    });

    const submitAction = () => {
      if (window.app) window.app.validateCurrentLab(true);
    };

    document.getElementById("btnSubmitSalesforce")?.addEventListener("click", submitAction);
    document.getElementById("btnSubmitSalesforceBottom")?.addEventListener("click", submitAction);
  }

  getCurrentState() {
    return {
      tool_type: "salesforce",
      ...this.currentOpportunity
    };
  }

  notifyStateChange() {
    if (this.onStateChangeCallback) {
      this.onStateChangeCallback(this.getCurrentState());
    }
  }
}

window.SalesforceSandbox = SalesforceSandbox;
