/**
 * Kubernetes Cloud Native Dashboard & CLI Simulator for KT-Genius
 * High-fidelity interactive mock for Kubernetes CrashLoopBackOff & Helm triage.
 */

class KubernetesSandbox {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.state = {
      view: "active_form",
      pod_name: "payment-service-pod-7d48f-x9kz",
      short_description: "Kubernetes pod CrashLoopBackOff OOMKilled resolution",
      priority: "1 - Critical",
      memory_limit: "1Gi",
      action: "rollout_restart"
    };
    this.onStateChangeCallback = null;
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="flex flex-col h-full bg-slate-900 text-slate-100 border border-slate-700 rounded-xl overflow-hidden shadow-2xl font-sans">
        <!-- K8s Header -->
        <div class="bg-[#326CE5] text-white px-4 py-2.5 flex items-center justify-between border-b border-blue-700 text-xs">
          <div class="flex items-center space-x-3">
            <div class="w-6 h-6 bg-white/20 rounded flex items-center justify-center font-bold text-xs">
              ☸️
            </div>
            <span class="font-bold tracking-wide">Kubernetes Dashboard</span>
            <span class="bg-blue-900 text-blue-200 px-2 py-0.5 rounded font-mono text-[11px]">cluster: prod-us-east-1</span>
          </div>
          <div class="flex items-center space-x-2">
            <span class="text-blue-100 text-[11px]">Namespace: production-payments</span>
            <button id="btnSubmitK8s" class="bg-white hover:bg-slate-100 text-[#326CE5] font-bold px-3 py-1 rounded text-xs shadow transition">
              Apply Deployment Rollout
            </button>
          </div>
        </div>

        <!-- Pod Crash Status Banner -->
        <div class="bg-slate-850 bg-slate-950 p-4 border-b border-slate-800 text-xs flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <span class="w-3 h-3 rounded-full bg-red-500 animate-ping"></span>
            <div>
              <div class="font-mono font-bold text-red-400 flex items-center gap-2">
                <span>Pod: ${this.state.pod_name}</span>
                <span class="bg-red-950 text-red-300 border border-red-800 text-[10px] px-1.5 rounded">CrashLoopBackOff</span>
              </div>
              <p class="text-slate-400 text-[11px] mt-0.5">Termination Reason: OOMKilled (Exit Code 137 • Memory limit exceeded)</p>
            </div>
          </div>
          <div class="text-right font-mono text-[11px] text-slate-400">
            <div>Restarts: 14</div>
            <div>Age: 42m</div>
          </div>
        </div>

        <!-- Interactive Spec Configuration Form -->
        <div class="flex-1 overflow-y-auto p-5 bg-slate-900">
          <div class="max-w-2xl mx-auto bg-slate-850 bg-slate-900/90 p-6 rounded-xl border border-slate-800 space-y-4 text-xs">
            <div class="border-b pb-3 border-slate-800">
              <h3 class="text-sm font-bold text-white">Helm Deployment Values Remediation</h3>
              <p class="text-slate-400 text-[11px] mt-0.5">Increase container memory limits to prevent kernel OOM killer eviction.</p>
            </div>

            <div>
              <label class="block font-semibold mb-1 text-slate-300">Action / SOP Title <span class="text-red-500">*</span></label>
              <input id="k8sShortDesc" type="text" value="${this.state.short_description}" placeholder="e.g. Kubernetes pod CrashLoopBackOff OOMKilled resolution" 
                     class="w-full bg-slate-800 text-white p-2 rounded-lg border border-slate-700">
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold mb-1 text-slate-300">Target Memory Limit (resources.limits.memory)</label>
                <select id="k8sMemoryLimit" class="w-full bg-slate-800 text-white p-2 rounded-lg border border-slate-700 font-mono">
                  <option value="512Mi">512Mi (Current - Evicted)</option>
                  <option value="1Gi" selected>1Gi (Recommended)</option>
                  <option value="2Gi">2Gi (High Throughput)</option>
                </select>
              </div>

              <div>
                <label class="block font-semibold mb-1 text-slate-300">Incident Severity / Priority</label>
                <select id="k8sPriority" class="w-full bg-slate-800 text-white p-2 rounded-lg border border-slate-700">
                  <option value="1 - Critical" ${this.state.priority === "1 - Critical" ? "selected" : ""}>1 - Critical (Production Outage)</option>
                  <option value="2 - High">2 - High</option>
                  <option value="3 - Moderate">3 - Moderate</option>
                </select>
              </div>
            </div>

            <!-- Kubectl Terminal Preview -->
            <div class="p-3 bg-black rounded-lg border border-slate-800 font-mono text-[11px] text-emerald-400 space-y-1">
              <div class="text-slate-500"># Automated kubectl execution:</div>
              <div>$ kubectl set resources deployment/payment-service --limits=memory=1Gi</div>
              <div>$ kubectl rollout restart deployment/payment-service</div>
              <div class="text-blue-400">deployment.apps/payment-service restarted</div>
            </div>

            <button id="btnSubmitK8sBottom" class="w-full bg-[#326CE5] hover:bg-blue-600 text-white font-bold py-2.5 rounded-lg shadow transition active:scale-95 text-xs">
              Execute Deployment Rollout & Verify Pod Health
            </button>
          </div>
        </div>
      </div>
    `;

    this.attachEventListeners();
  }

  attachEventListeners() {
    document.getElementById("k8sShortDesc")?.addEventListener("input", (e) => {
      this.state.short_description = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("k8sPriority")?.addEventListener("change", (e) => {
      this.state.priority = e.target.value;
      this.notifyStateChange();
    });

    document.getElementById("k8sMemoryLimit")?.addEventListener("change", (e) => {
      this.state.memory_limit = e.target.value;
      this.notifyStateChange();
    });

    const submit = () => {
      if (window.app) window.app.validateCurrentLab(true);
    };

    document.getElementById("btnSubmitK8s")?.addEventListener("click", submit);
    document.getElementById("btnSubmitK8sBottom")?.addEventListener("click", submit);
  }

  getCurrentState() {
    return {
      tool_type: "kubernetes",
      ...this.state
    };
  }

  notifyStateChange() {
    if (this.onStateChangeCallback) {
      this.onStateChangeCallback(this.getCurrentState());
    }
  }
}

window.KubernetesSandbox = KubernetesSandbox;
