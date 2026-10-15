/**
 * AWS Management Console Sandbox Simulator for KT-Genius
 * Realistic interactive mock of the AWS S3 Console & Security Hub triage.
 */

class AWSSandbox {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.state = {
      view: "active_form",
      bucket_name: "corp-finance-export-prod",
      short_description: "AWS S3 public read/write permission remediation",
      priority: "1 - Critical",
      block_public_access: true,
      cloudtrail_audited: true
    };
    this.onStateChangeCallback = null;
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="flex flex-col h-full bg-slate-900 text-slate-100 border border-slate-700 rounded-xl overflow-hidden shadow-2xl">
        <!-- AWS Console Top Header -->
        <div class="bg-[#232F3E] text-white px-4 py-2.5 flex items-center justify-between border-b border-slate-800 text-xs">
          <div class="flex items-center space-x-3">
            <div class="w-7 h-5 bg-amber-500 rounded flex items-center justify-center font-extrabold text-slate-900 text-[10px] tracking-wider">
              AWS
            </div>
            <span class="font-bold">Amazon Web Services</span>
            <span class="bg-slate-800 text-amber-400 px-2 py-0.5 rounded font-mono text-[11px]">Console • us-east-1</span>
          </div>
          <div class="flex items-center space-x-2">
            <span class="text-slate-400 text-[11px]">IAM: CloudAdmin@enterprise</span>
            <button id="btnSubmitAWS" class="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3 py-1 rounded text-xs shadow transition">
              Apply Security Remediation
            </button>
          </div>
        </div>

        <!-- AWS S3 Subheader -->
        <div class="bg-[#19222D] px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs">
          <div class="flex items-center space-x-2">
            <span class="text-slate-400">Amazon S3 > Buckets ></span>
            <span class="font-bold text-white">${this.state.bucket_name}</span>
            <span class="bg-red-950 text-red-300 border border-red-700 text-[10px] px-1.5 py-0.2 rounded font-mono font-bold animate-pulse">PUBLIC LEAK ALERT</span>
          </div>
          <div class="flex space-x-2">
            <span class="bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[11px]">Region: US East (N. Virginia)</span>
          </div>
        </div>

        <!-- Main S3 Settings Panel -->
        <div class="flex-1 overflow-y-auto p-5 bg-slate-950">
          <div class="max-w-2xl mx-auto bg-slate-900 p-6 rounded-xl border border-slate-800 space-y-4 text-xs">
            <div>
              <h3 class="text-sm font-bold text-white flex items-center gap-2">
                <span>Block Public Access (Bucket Settings)</span>
                <span class="text-[10px] bg-amber-950 text-amber-300 px-2 py-0.5 rounded font-mono">SOP COMPLIANCE</span>
              </h3>
              <p class="text-slate-400 text-[11px] mt-1">
                Security Hub flagged unauthenticated public reads. Turn on Block all public access immediately.
              </p>
            </div>

            <div class="p-4 bg-slate-850 rounded-lg border border-slate-700 space-y-3">
              <label class="flex items-start space-x-3 cursor-pointer">
                <input id="awsBlockPublic" type="checkbox" ${this.state.block_public_access ? 'checked' : ''} class="w-4 h-4 rounded text-amber-500 mt-0.5">
                <div>
                  <span class="font-bold text-white block">Block all public access</span>
                  <span class="text-[11px] text-slate-400">Turning this on ensures no external internet users can list or read objects from this S3 bucket.</span>
                </div>
              </label>
            </div>

            <div>
              <label class="block font-semibold mb-1 text-slate-300">Incident Remediation Title / Summary <span class="text-red-500">*</span></label>
              <input id="awsShortDesc" type="text" value="${this.state.short_description}" placeholder="e.g. AWS S3 public read/write permission remediation" 
                     class="w-full bg-slate-800 text-white p-2 rounded-lg border border-slate-700">
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold mb-1 text-slate-300">Remediation Priority</label>
                <select id="awsPriority" class="w-full bg-slate-800 text-white p-2 rounded-lg border border-slate-700">
                  <option value="1 - Critical" ${this.state.priority === "1 - Critical" ? "selected" : ""}>1 - Critical (SEV-1 Security Leak)</option>
                  <option value="2 - High" ${this.state.priority === "2 - High" ? "selected" : ""}>2 - High</option>
                  <option value="3 - Moderate" ${this.state.priority === "3 - Moderate" ? "selected" : ""}>3 - Moderate</option>
                </select>
              </div>

              <div>
                <label class="block font-semibold mb-1 text-slate-300">CloudTrail Forensic Audit</label>
                <div class="p-2 bg-slate-800 rounded-lg border border-slate-700 text-[11px] text-emerald-400 font-mono flex items-center justify-between">
                  <span>Audit Event: GetObject</span>
                  <span>✓ 0 Leaks</span>
                </div>
              </div>
            </div>

            <button id="btnSubmitAWSBottom" class="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-2.5 rounded-lg shadow transition active:scale-95 text-xs">
              Confirm & Save Security Configuration
            </button>
          </div>
        </div>
      </div>
    `;

    this.attachEventListeners();
  }

  attachEventListeners() {
    document.getElementById("awsShortDesc")?.addEventListener("input", (e) => {
      this.state.short_description = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("awsPriority")?.addEventListener("change", (e) => {
      this.state.priority = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("awsBlockPublic")?.addEventListener("change", (e) => {
      this.state.block_public_access = e.target.checked;
      this.notifyStateChange();
    });

    const submit = () => {
      if (window.app) window.app.validateCurrentLab(true);
    };

    document.getElementById("btnSubmitAWS")?.addEventListener("click", submit);
    document.getElementById("btnSubmitAWSBottom")?.addEventListener("click", submit);
  }

  getCurrentState() {
    return {
      tool_type: "aws",
      ...this.state
    };
  }

  notifyStateChange() {
    if (this.onStateChangeCallback) {
      this.onStateChangeCallback(this.getCurrentState());
    }
  }
}

window.AWSSandbox = AWSSandbox;
