/**
 * Chaos Outage Drill Simulator for KT-Genius
 * High-pressure gamified incident triage drill with countdown timer,
 * real-time SLA tracking, and Incident Responder certification.
 */

class OutageDrill {
  constructor() {
    this.activeDrill = null;
    this.timerInterval = null;
    this.timeRemaining = 180;
    this.startTime = null;
    this.initListeners();
  }

  initListeners() {
    document.getElementById("btnStartDrill")?.addEventListener("click", () => this.startDrill());
    document.getElementById("btnSubmitDrill")?.addEventListener("click", () => this.submitDrill());
  }

  async startDrill() {
    try {
      const res = await fetch("/api/drill/generate");
      const drill = await res.json();
      this.activeDrill = drill;
      this.timeRemaining = drill.time_limit_seconds || 180;
      this.startTime = Date.now();

      // Show Drill UI
      const banner = document.getElementById("drillBanner");
      if (banner) {
        banner.classList.remove("hidden");
        banner.classList.add("emergency-glow");
      }

      document.getElementById("drillTitle").innerText = drill.title;
      document.getElementById("drillDescription").innerText = drill.description;
      document.getElementById("drillSeverity").innerText = drill.severity;

      // Switch to Sandbox tab automatically
      if (window.app) {
        window.app.switchTab("sandbox");
        // Open incident form
        if (window.app.snSandbox) {
          window.app.snSandbox.currentView = "form";
          window.app.snSandbox.currentIncident = window.app.snSandbox.getDefaultIncident();
          window.app.snSandbox.renderCurrentView();
        }
      }

      // Start Countdown
      this.startTimer();
    } catch (err) {
      alert("Failed to initialize drill: " + err.message);
    }
  }

  startTimer() {
    clearInterval(this.timerInterval);
    this.updateTimerDisplay();

    this.timerInterval = setInterval(() => {
      this.timeRemaining -= 1;
      this.updateTimerDisplay();

      if (this.timeRemaining <= 0) {
        clearInterval(this.timerInterval);
        this.handleTimeout();
      }
    }, 1000);
  }

  updateTimerDisplay() {
    const mins = Math.floor(this.timeRemaining / 60);
    const secs = this.timeRemaining % 60;
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    const timerEl = document.getElementById("drillTimer");
    if (timerEl) {
      timerEl.innerText = timeStr;
      if (this.timeRemaining < 30) {
        timerEl.classList.add("text-red-600", "font-extrabold");
      } else {
        timerEl.classList.remove("text-red-600");
      }
    }
  }

  handleTimeout() {
    alert("⚠️ SLA Breach Alert! Time expired before incident triage was completed.");
    this.endDrill();
  }

  async submitDrill() {
    if (!this.activeDrill) return;

    clearInterval(this.timerInterval);
    const timeTaken = Math.floor((Date.now() - this.startTime) / 1000);

    const formState = window.app && window.app.snSandbox 
      ? window.app.snSandbox.getCurrentState() 
      : {};

    try {
      const res = await fetch("/api/drill/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          drill_id: this.activeDrill.id,
          form_state: formState,
          time_taken_seconds: timeTaken
        })
      });

      const data = await res.json();
      this.showDrillResultModal(data);
      this.endDrill();
    } catch (err) {
      alert("Drill evaluation error: " + err.message);
    }
  }

  endDrill() {
    clearInterval(this.timerInterval);
    this.activeDrill = null;
    const banner = document.getElementById("drillBanner");
    if (banner) {
      banner.classList.add("hidden");
      banner.classList.remove("emergency-glow");
    }
  }

  showDrillResultModal(result) {
    const modal = document.getElementById("drillResultModal");
    if (!modal) return;

    const content = document.getElementById("drillModalContent");
    if (content) {
      content.innerHTML = `
        <div class="text-center space-y-4">
          <div class="w-16 h-16 ${result.passed ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'} rounded-full mx-auto flex items-center justify-center text-3xl shadow-lg">
            ${result.passed ? '🏆' : '⚠️'}
          </div>
          <div>
            <h3 class="text-xl font-bold text-slate-800 dark:text-slate-100">
              ${result.passed ? 'Outage Averted! Certification Earned' : 'Triage Incomplete'}
            </h3>
            <p class="text-xs text-slate-500 mt-1">${result.feedback}</p>
          </div>

          <div class="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg text-xs">
            <div>
              <span class="text-slate-400 block">Response Time</span>
              <span class="font-bold font-mono text-sm text-slate-700 dark:text-slate-200">${result.time_taken_seconds} seconds</span>
            </div>
            <div>
              <span class="text-slate-400 block">Readiness Score</span>
              <span class="font-bold font-mono text-sm ${result.passed ? 'text-emerald-600' : 'text-red-500'}">${result.score}/100</span>
            </div>
          </div>

          ${result.passed ? `
            <div class="p-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg text-white text-xs text-left shadow">
              <div class="font-bold flex items-center justify-between">
                <span>🏅 Incident Commander Certified</span>
                <span class="text-[10px] bg-white/20 px-2 py-0.5 rounded font-mono">VERIFIED</span>
              </div>
              <p class="text-[11px] text-indigo-100 mt-1">Demonstrated live ITIL Priority calculation, SLA management, and resolver group dispatch under pressure.</p>
            </div>
          ` : ''}

          <button onclick="document.getElementById('drillResultModal').classList.add('hidden')" class="w-full bg-slate-800 hover:bg-slate-900 text-white py-2 rounded text-xs font-semibold">
            Close Results
          </button>
        </div>
      `;
    }

    modal.classList.remove("hidden");
  }
}

window.OutageDrill = OutageDrill;
