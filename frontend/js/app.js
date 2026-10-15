/**
 * Main Application Orchestrator for KT-Genius
 * Coordinates Course Loading, Classroom Masterclass, Digital-Twin Sandbox,
 * Live AI Proctoring, and Gamified XP.
 */

class KTApp {
  constructor() {
    this.courses = [];
    this.currentCourse = null;
    this.currentModuleIndex = 0;
    this.currentSlideIndex = 0;
    this.activeTab = "classroom";
    this.activeTool = "servicenow";
    this.snSandbox = null;
    this.jiraSandbox = null;
    this.userXP = 120;
    this.completedLabs = new Set();

    this.init();
  }

  async init() {
    // Initialize components
    window.doubtTutor = new DoubtTutor();
    window.courseStudio = new CourseStudio();
    window.outageDrill = new OutageDrill();

    this.initTabNavigation();
    this.initSlideControls();
    this.initSandbox();
    await this.loadCoursesList();

    // Default load ServiceNow course
    await this.loadCourse("servicenow-itsm");
  }

  initTabNavigation() {
    document.querySelectorAll(".nav-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-tab");
        if (tab) this.switchTab(tab);
      });
    });
  }

  switchTab(tabName) {
    this.activeTab = tabName;

    document.querySelectorAll(".nav-tab-btn").forEach(btn => {
      if (btn.getAttribute("data-tab") === tabName) {
        btn.classList.add("bg-blue-600", "text-white", "shadow");
        btn.classList.remove("text-slate-600", "dark:text-slate-300", "hover:bg-slate-100", "dark:hover:bg-slate-800");
      } else {
        btn.classList.remove("bg-blue-600", "text-white", "shadow");
        btn.classList.add("text-slate-600", "dark:text-slate-300", "hover:bg-slate-100", "dark:hover:bg-slate-800");
      }
    });

    document.querySelectorAll(".view-panel").forEach(panel => {
      if (panel.id === `view-${tabName}`) {
        panel.classList.remove("hidden");
      } else {
        panel.classList.add("hidden");
      }
    });

    if (tabName === "sandbox") {
      this.updateSandboxVisibility();
      this.validateCurrentLab(false);
    }

    if (window.lucide) window.lucide.createIcons();
  }

  initSlideControls() {
    document.getElementById("btnPrevSlide")?.addEventListener("click", () => this.prevSlide());
    document.getElementById("btnNextSlide")?.addEventListener("click", () => this.nextSlide());
    document.getElementById("playNarrationBtn")?.addEventListener("click", () => {
      if (window.ktPlayer) {
        if (window.ktPlayer.isPlaying) {
          window.ktPlayer.pause();
        } else {
          const slide = this.getCurrentSlideData();
          if (slide) {
            window.ktPlayer.playNarration(slide.narration, slide.bullets);
          }
        }
      }
    });

    document.getElementById("audioSpeedSelect")?.addEventListener("change", (e) => {
      if (window.ktPlayer) window.ktPlayer.setSpeed(e.target.value);
    });

    document.getElementById("audioVoiceSelect")?.addEventListener("change", (e) => {
      if (window.ktPlayer) window.ktPlayer.setVoice(e.target.value);
    });

    // Auto-advance or callback on audio end
    if (window.ktPlayer) {
      window.ktPlayer.onEndCallback = () => {
        const autoAdvanceCheckbox = document.getElementById("autoAdvanceCheckbox");
        if (autoAdvanceCheckbox && autoAdvanceCheckbox.checked) {
          this.nextSlide();
        }
      };
    }
  }

  initSandbox() {
    this.snSandbox = new ServiceNowSandbox("snSandboxContainer");
    this.snSandbox.render();
    this.snSandbox.onStateChangeCallback = () => this.validateCurrentLab(false);

    this.jiraSandbox = new JiraSandbox("jiraSandboxContainer");
    this.jiraSandbox.render();
    this.jiraSandbox.onStateChangeCallback = () => this.validateCurrentLab(false);

    this.sfSandbox = new SalesforceSandbox("sfSandboxContainer");
    this.sfSandbox.render();
    this.sfSandbox.onStateChangeCallback = () => this.validateCurrentLab(false);



    this.genericSandbox = new GenericSandbox("genericSandboxContainer");
    this.genericSandbox.render();
    this.genericSandbox.onStateChangeCallback = () => this.validateCurrentLab(false);

    document.getElementById("btnProctorValidate")?.addEventListener("click", () => {
      this.validateCurrentLab(true);
    });

    document.getElementById("btnAIHint")?.addEventListener("click", () => {
      this.showAIHint();
    });
  }

  async loadCoursesList() {
    try {
      const res = await fetch("/api/courses");
      const data = await res.json();
      this.courses = data.courses || [];
      this.renderCoursesDropdown();
    } catch (err) {
      console.error("Failed to load course list:", err);
    }
  }

  renderCoursesDropdown() {
    const selector = document.getElementById("courseSelectorDropdown");
    if (!selector) return;

    selector.innerHTML = this.courses.map(c => `
      <option value="${c.id}" ${this.currentCourse?.id === c.id ? "selected" : ""}>
        ${c.tool} • ${c.title}
      </option>
    `).join("");

    selector.addEventListener("change", (e) => {
      this.loadCourse(e.target.value);
    });
  }

  async loadCourse(courseId) {
    try {
      const res = await fetch(`/api/courses/${courseId}`);
      if (!res.ok) throw new Error("Course not found");
      const course = await res.json();

      this.currentCourse = course;
      this.currentModuleIndex = 0;
      this.currentSlideIndex = 0;
      this.currentLabIndex = 0;

      const lab = this.getCurrentLab();
      if (lab && lab.tool_type) {
        this.activeTool = lab.tool_type.toLowerCase();
      } else {
        this.activeTool = (course.tool || "servicenow").toLowerCase();
      }

      // Update header banner
      document.getElementById("activeCourseTitle").innerText = course.title;
      document.getElementById("activeCourseBadge").innerText = course.badge || "Certified";

      // Render modules sidebar & active slide
      this.renderModulesSidebar();
      this.renderSlide();
      this.updateSandboxVisibility();
      this.renderLabObjectives();

      // Reset active sandbox to clean initial unsolved state
      if (this.activeTool.includes("servicenow") && this.snSandbox) {
        this.snSandbox.loadIncidentForLab(lab?.id);
      } else if (this.activeTool.includes("jira") && this.jiraSandbox) {
        this.jiraSandbox.loadIssueForLab(lab?.id);
      } else if (this.activeTool.includes("salesforce") && this.sfSandbox) {
        this.sfSandbox.loadOpportunityForLab(lab?.id);
      }

      // Sync selector dropdown
      const sel = document.getElementById("courseSelectorDropdown");
      if (sel) sel.value = courseId;
    } catch (err) {
      console.error("Load course error:", err);
    }
  }

  updateSandboxVisibility() {
    const containers = {
      servicenow: document.getElementById("snSandboxContainer"),
      jira: document.getElementById("jiraSandboxContainer"),
      salesforce: document.getElementById("sfSandboxContainer"),
      generic: document.getElementById("genericSandboxContainer")
    };

    // Hide all first
    Object.values(containers).forEach(el => {
      if (el) el.classList.add("hidden");
    });

    const tool = (this.activeTool || "").toLowerCase();
    const lab = this.getCurrentLab();

    if (tool.includes("jira") && containers.jira) {
      containers.jira.classList.remove("hidden");
      if (lab && this.jiraSandbox) {
        this.jiraSandbox.loadIssueForLab(lab.id);
      } else {
        this.jiraSandbox?.render();
      }
    } else if (tool.includes("salesforce") && containers.salesforce) {
      containers.salesforce.classList.remove("hidden");
      if (lab && this.sfSandbox) {
        this.sfSandbox.loadOpportunityForLab(lab.id);
      } else {
        this.sfSandbox?.render();
      }
    } else if (tool.includes("servicenow") && containers.servicenow) {
      containers.servicenow.classList.remove("hidden");
      if (lab && this.snSandbox) {
        this.snSandbox.loadIncidentForLab(lab.id);
      }
    } else {
      if (containers.generic) {
        containers.generic.classList.remove("hidden");
        this.genericSandbox?.setTool(this.currentCourse?.tool || tool, this.getCurrentLab());
      }
    }
  }

  renderModulesSidebar() {
    const container = document.getElementById("classroomModulesSidebar");
    if (!container || !this.currentCourse) return;

    const modules = this.currentCourse.modules || [];
    container.innerHTML = modules.map((mod, mIdx) => `
      <div class="mb-3">
        <div class="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 px-2">
          ${mod.title}
        </div>
        <div class="space-y-1">
          ${mod.slides.map((s, sIdx) => {
            const isActive = (mIdx === this.currentModuleIndex && sIdx === this.currentSlideIndex);
            return `
              <button onclick="window.app.jumpToSlide(${mIdx}, ${sIdx})" 
                      class="w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between transition ${
                        isActive 
                          ? 'bg-blue-600 text-white font-semibold shadow' 
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }">
                <span class="truncate">${s.title}</span>
                <span class="text-[10px] opacity-75">${s.content_type || 'concept'}</span>
              </button>
            `;
          }).join("")}
        </div>
      </div>
    `).join("");
  }

  jumpToSlide(modIdx, slideIdx) {
    if (window.ktPlayer) window.ktPlayer.stop();
    this.currentModuleIndex = modIdx;
    this.currentSlideIndex = slideIdx;
    this.renderSlide();
    this.renderModulesSidebar();

    // Auto play audio if checkbox checked
    const autoPlay = document.getElementById("autoPlayNarrationCheckbox");
    if (autoPlay && autoPlay.checked) {
      const slide = this.getCurrentSlideData();
      if (slide) window.ktPlayer.playNarration(slide.narration, slide.bullets);
    }
  }

  nextSlide() {
    if (!this.currentCourse) return;
    const modules = this.currentCourse.modules || [];
    const currentModule = modules[this.currentModuleIndex];

    if (this.currentSlideIndex < currentModule.slides.length - 1) {
      this.jumpToSlide(this.currentModuleIndex, this.currentSlideIndex + 1);
    } else if (this.currentModuleIndex < modules.length - 1) {
      this.jumpToSlide(this.currentModuleIndex + 1, 0);
    } else {
      // Finished all slides -> prompt to do lab
      this.switchTab("sandbox");
    }
  }

  prevSlide() {
    if (this.currentSlideIndex > 0) {
      this.jumpToSlide(this.currentModuleIndex, this.currentSlideIndex - 1);
    } else if (this.currentModuleIndex > 0) {
      const prevMod = this.currentCourse.modules[this.currentModuleIndex - 1];
      this.jumpToSlide(this.currentModuleIndex - 1, prevMod.slides.length - 1);
    }
  }

  getCurrentSlideData() {
    if (!this.currentCourse) return null;
    const mod = this.currentCourse.modules[this.currentModuleIndex];
    if (!mod) return null;
    return mod.slides[this.currentSlideIndex] || null;
  }

  renderSlide() {
    const slide = this.getCurrentSlideData();
    if (!slide) return;

    // Header & metadata
    document.getElementById("slideTitle").innerText = slide.title;
    document.getElementById("slideSubtitle").innerText = slide.subtitle || "";
    document.getElementById("slideCounter").innerText = `Slide ${this.currentSlideIndex + 1} of ${this.currentCourse.modules[this.currentModuleIndex].slides.length}`;

    // Render bullets
    const bulletsContainer = document.getElementById("slideBulletsContainer");
    if (bulletsContainer) {
      bulletsContainer.innerHTML = (slide.bullets || []).map((b, idx) => `
        <div class="slide-bullet-item p-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm flex items-start space-x-3 transition">
          <div class="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-300 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
            ${idx + 1}
          </div>
          <div class="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-normal">
            ${b}
          </div>
        </div>
      `).join("");
    }

    // Render visual diagram
    this.renderDiagram(slide.diagram, slide.content_type);

    // Render live transcript preview
    const transcriptEl = document.getElementById("slideNarrationTranscript");
    if (transcriptEl) transcriptEl.innerText = slide.narration || "";

    if (window.lucide) window.lucide.createIcons();
  }

  renderDiagram(diagramType, contentType) {
    const container = document.getElementById("slideDiagramContainer");
    if (!container) return;

    if (diagramType === "matrix_grid") {
      container.innerHTML = `
        <div class="p-3 bg-slate-900 text-white rounded-lg shadow font-mono text-[11px] space-y-2 border border-slate-700">
          <div class="font-bold text-emerald-400 flex items-center justify-between">
            <span>ITIL v4 Priority Formula Matrix</span>
            <span class="text-[9px] bg-emerald-950 px-1.5 py-0.5 rounded">REALTIME CALC</span>
          </div>
          <div class="grid grid-cols-3 gap-1.5 text-center text-[10px]">
            <div class="p-1.5 bg-red-950/80 border border-red-500 rounded font-bold text-red-200">
              High Impact × High Urgency<br/><strong class="text-xs text-white">Priority 1 (Critical)</strong><br/>1-Hr SLA
            </div>
            <div class="p-1.5 bg-amber-950/80 border border-amber-500 rounded font-bold text-amber-200">
              High Impact × Med Urgency<br/><strong class="text-xs text-white">Priority 2 (High)</strong><br/>4-Hr SLA
            </div>
            <div class="p-1.5 bg-blue-950/80 border border-blue-500 rounded font-bold text-blue-200">
              Med Impact × Med Urgency<br/><strong class="text-xs text-white">Priority 3 (Moderate)</strong><br/>8-Hr SLA
            </div>
          </div>
        </div>
      `;
    } else if (diagramType === "incident_flow") {
      container.innerHTML = `
        <div class="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
          <div class="font-bold text-slate-800 dark:text-slate-200 mb-2">ServiceNow Incident Flow Sequence:</div>
          <div class="flex items-center space-x-1.5 overflow-x-auto text-[11px]">
            <div class="bg-blue-600 text-white px-2 py-1 rounded shadow">1. New</div>
            <span class="text-slate-400">→</span>
            <div class="bg-indigo-600 text-white px-2 py-1 rounded shadow">2. Assigned</div>
            <span class="text-slate-400">→</span>
            <div class="bg-amber-600 text-white px-2 py-1 rounded shadow">3. In Progress</div>
            <span class="text-slate-400">→</span>
            <div class="bg-emerald-600 text-white px-2 py-1 rounded shadow">4. Resolved</div>
            <span class="text-slate-400">→</span>
            <div class="bg-slate-700 text-white px-2 py-1 rounded shadow">5. Closed</div>
          </div>
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="p-3 bg-gradient-to-r from-blue-900 to-indigo-900 text-white rounded-lg shadow text-xs flex items-center justify-between">
          <div>
            <div class="font-bold">Automated KT Sandbox Ready</div>
            <div class="text-[11px] text-blue-200">Switch to the Hands-on Sandbox tab anytime to practice.</div>
          </div>
          <button onclick="window.app.switchTab('sandbox')" class="bg-blue-500 hover:bg-blue-600 px-3 py-1.5 rounded text-xs font-semibold shadow">
            Launch Sandbox →
          </button>
        </div>
      `;
    }
  }

  getCurrentLab() {
    if (!this.currentCourse || !this.currentCourse.labs || !this.currentCourse.labs.length) return null;
    if (this.currentLabIndex >= this.currentCourse.labs.length) {
      this.currentLabIndex = 0;
    }
    return this.currentCourse.labs[this.currentLabIndex];
  }

  switchLab(labIdx) {
    if (!this.currentCourse || !this.currentCourse.labs) return;
    this.currentLabIndex = Math.max(0, Math.min(labIdx, this.currentCourse.labs.length - 1));
    const lab = this.getCurrentLab();
    if (!lab) return;

    if (lab.tool_type) {
      this.activeTool = lab.tool_type.toLowerCase();
    } else if (this.currentCourse.tool) {
      this.activeTool = this.currentCourse.tool.toLowerCase();
    }

    // Reset status banner
    const banner = document.getElementById("proctorStatusBanner");
    if (banner) {
      banner.classList.add("hidden");
      banner.innerHTML = "";
    }

    this.renderLabObjectives();
    this.updateSandboxVisibility();

    // Prepare sandbox state for this lab
    if (this.activeTool.includes("servicenow") && this.snSandbox) {
      this.snSandbox.loadIncidentForLab(lab.id);
    } else if (this.activeTool.includes("jira") && this.jiraSandbox) {
      this.jiraSandbox.loadIssueForLab(lab.id);
    } else if (this.activeTool.includes("salesforce") && this.sfSandbox) {
      this.sfSandbox.loadOpportunityForLab(lab.id);
    }

    // Run initial validation check
    this.validateCurrentLab(false);
  }

  renderLabObjectives() {
    const lab = this.getCurrentLab();
    if (!lab) return;

    document.getElementById("labTitle").innerText = lab.title;
    document.getElementById("labScenario").innerText = lab.scenario;

    // Render multi-lab selector tabs
    const tabsContainer = document.getElementById("labSelectorTabs");
    if (tabsContainer && this.currentCourse && this.currentCourse.labs) {
      tabsContainer.innerHTML = this.currentCourse.labs.map((l, idx) => {
        const isCurrent = (idx === this.currentLabIndex);
        const isDone = this.completedLabs.has(l.id);
        const shortName = l.title.includes(":") ? l.title.split(":")[0] : `Lab ${idx + 1}`;
        return `
          <button onclick="window.app.switchLab(${idx})" 
                  class="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition flex items-center space-x-1 shadow-sm ${
                    isCurrent 
                      ? 'bg-blue-600 text-white shadow' 
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:bg-slate-100'
                  }">
            <span>${shortName}</span>
            ${isDone ? '<span class="text-emerald-400 font-bold ml-1">✓</span>' : ''}
          </button>
        `;
      }).join("");
    }

    // Render objective cards
    const list = document.getElementById("labObjectivesList");
    if (!list) return;

    list.innerHTML = lab.objectives.map((obj, idx) => `
      <div id="obj-card-${obj.id}" class="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-xs space-y-1 transition">
        <div class="flex items-center justify-between font-semibold">
          <div class="flex items-center space-x-2">
            <span id="obj-check-${obj.id}" class="w-4 h-4 rounded-full border border-slate-400 flex items-center justify-center text-[9px] text-transparent">
              ✓
            </span>
            <span class="text-slate-800 dark:text-slate-200">${obj.title}</span>
          </div>
          <span class="text-[10px] text-slate-400">Step ${idx + 1}</span>
        </div>
        <p class="text-[11px] text-slate-500 pl-6">${obj.description}</p>
        <div id="obj-feed-${obj.id}" class="hidden pl-6 text-[10px] font-medium text-amber-600 dark:text-amber-400"></div>
      </div>
    `).join("");
  }

  async validateCurrentLab(isManualTrigger = false) {
    const lab = this.getCurrentLab();
    if (!lab) return;

    let formState = {};
    const tool = (this.activeTool || "").toLowerCase();
    if (tool.includes("jira")) {
      formState = this.jiraSandbox ? this.jiraSandbox.getCurrentState() : {};
    } else if (tool.includes("salesforce")) {
      formState = this.sfSandbox ? this.sfSandbox.getCurrentState() : {};
    } else if (tool.includes("servicenow")) {
      formState = this.snSandbox ? this.snSandbox.getCurrentState() : {};
    } else {
      formState = this.genericSandbox ? this.genericSandbox.getCurrentState() : {};
    }

    try {
      const res = await fetch("/api/sandbox/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lab_id: lab.id,
          form_state: formState,
          tool_type: this.activeTool
        })
      });

      const data = await res.json();
      this.updateProctorUI(data, isManualTrigger);
    } catch (err) {
      console.warn("Validation error:", err);
    }
  }

  updateProctorUI(result, isManualTrigger = false) {
    // Update progress score
    const scoreBar = document.getElementById("proctorScoreBar");
    const scoreText = document.getElementById("proctorScoreText");
    if (scoreBar) scoreBar.style.width = `${result.score}%`;
    if (scoreText) scoreText.innerText = `${result.score}% Accuracy (${result.passed_count}/${result.total_count} Objectives)`;

    // Update status badge
    const badge = document.getElementById("labStatusBadge");
    if (badge) {
      if (result.all_passed) {
        badge.className = "text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-1.5 py-0.2 rounded font-mono font-bold";
        badge.innerText = "PASSED 100%";
      } else {
        badge.className = "text-[10px] bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-1.5 py-0.2 rounded font-mono font-bold";
        badge.innerText = `IN PROGRESS (${result.passed_count}/${result.total_count})`;
      }
    }

    // Update individual objective cards
    (result.objectives_status || []).forEach(obj => {
      const card = document.getElementById(`obj-card-${obj.id}`);
      const check = document.getElementById(`obj-check-${obj.id}`);
      const feed = document.getElementById(`obj-feed-${obj.id}`);

      if (obj.passed) {
        if (check) {
          check.className = "w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] font-bold shadow";
          check.innerText = "✓";
        }
        if (card) {
          card.classList.add("border-emerald-300", "dark:border-emerald-800", "bg-emerald-50/50", "dark:bg-emerald-950/20");
        }
        if (feed) feed.classList.add("hidden");
      } else {
        if (check) {
          check.className = "w-4 h-4 rounded-full border border-slate-400 flex items-center justify-center text-[9px] text-transparent";
          check.innerText = "";
        }
        if (card) {
          card.classList.remove("border-emerald-300", "dark:border-emerald-800", "bg-emerald-50/50", "dark:bg-emerald-950/20");
        }
        if (feed && obj.feedback) {
          feed.innerText = obj.feedback;
          feed.classList.remove("hidden");
        }
      }
    });

    // Update inline Proctor Status Banner
    const banner = document.getElementById("proctorStatusBanner");
    if (banner) {
      banner.classList.remove("hidden");
      if (result.all_passed) {
        banner.className = "p-3 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 shadow-sm space-y-1.5";
        banner.innerHTML = `
          <div class="flex items-center justify-between">
            <span class="flex items-center gap-1.5">
              <span>🎉</span>
              <strong>Lab Completed (100% Passed)!</strong>
            </span>
            <span class="text-[10px] bg-emerald-200 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-200 px-2 py-0.5 rounded font-mono">+${result.xp_earned} XP</span>
          </div>
          <p class="text-[11px] font-normal text-emerald-800 dark:text-emerald-300">All objectives satisfied according to enterprise specifications.</p>
          <button onclick="window.app.nextLabOrSession()" class="w-full mt-1 bg-emerald-600 hover:bg-emerald-700 text-white py-1.5 rounded-lg text-xs font-bold shadow transition active:scale-95 flex items-center justify-center gap-1">
            <span>Proceed to Next Session →</span>
          </button>
        `;
      } else {
        banner.className = "p-3 rounded-xl text-xs font-medium bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 shadow-sm space-y-1";
        banner.innerHTML = `
          <div class="flex items-center justify-between font-bold">
            <span>⚠️ ${result.total_count - result.passed_count} step(s) pending completion</span>
            <span class="font-mono text-[10px]">${result.score}%</span>
          </div>
          <p class="text-[11px] font-normal text-amber-800 dark:text-amber-300">Check the objective cards above or click 'Get AI Hint'.</p>
          ${result.ai_hint ? `<div class="p-2 bg-white/70 dark:bg-black/30 rounded border border-amber-200 text-[11px] text-amber-900 dark:text-amber-200 font-semibold">${result.ai_hint}</div>` : ''}
        `;
      }
    }

    // Check if fully passed
    if (result.all_passed) {
      if (!this.completedLabs.has(result.lab_id)) {
        this.completedLabs.add(result.lab_id);
        this.addXP(result.xp_earned || 100);
        this.renderLabObjectives(); // refresh tabs with checkmark
      }
      // ONLY pop up modal if user explicitly clicked submit or validate!
      // This prevents interrupting the learner while they are actively typing notes!
      if (isManualTrigger) {
        this.showCompletionModal(result);
      }
    } else if (isManualTrigger) {
      banner?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  showAIHint() {
    const lab = this.getCurrentLab();
    if (!lab) return;
    let formState = {};
    const tool = (this.activeTool || "").toLowerCase();
    if (tool.includes("jira")) formState = this.jiraSandbox?.getCurrentState() || {};
    else if (tool.includes("salesforce")) formState = this.sfSandbox?.getCurrentState() || {};
    else if (tool.includes("servicenow")) formState = this.snSandbox?.getCurrentState() || {};
    else formState = this.genericSandbox?.getCurrentState() || {};

    fetch("/api/sandbox/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lab_id: lab.id, form_state: formState, tool_type: this.activeTool })
    }).then(r => r.json()).then(data => {
      if (data.ai_hint) {
        alert(data.ai_hint);
      } else {
        alert("Great job! All active objectives are satisfied. Click 'Submit' to finalize.");
      }
    });
  }

  nextLabOrSession() {
    const modal = document.getElementById("labCompletionModal");
    if (modal) modal.classList.add("hidden");

    if (!this.currentCourse) return;

    // 1. If more labs in current course, switch to next lab
    const labs = this.currentCourse.labs || [];
    if (this.currentLabIndex < labs.length - 1) {
      this.switchLab(this.currentLabIndex + 1);
      return;
    }

    // 2. If more modules in current course, go to next module
    const modules = this.currentCourse.modules || [];
    if (this.currentModuleIndex < modules.length - 1) {
      this.currentModuleIndex += 1;
      this.currentSlideIndex = 0;
      this.switchTab("classroom");
      this.renderSlide();
      this.renderModulesSidebar();
      const slide = this.getCurrentSlideData();
      if (slide && window.ktPlayer) {
        window.ktPlayer.playNarration(slide.narration, slide.bullets);
      }
      return;
    }

    // 3. If finished all labs and modules, progress to next course
    if (this.courses && this.courses.length) {
      const currentCourseIdx = this.courses.findIndex(c => c.id === this.currentCourse.id);
      if (currentCourseIdx !== -1 && currentCourseIdx < this.courses.length - 1) {
        const nextCourse = this.courses[currentCourseIdx + 1];
        this.loadCourse(nextCourse.id);
        this.switchTab("classroom");
        return;
      }
    }

    // 4. Otherwise go to Chaos Outage Drill
    this.switchTab("drill");
  }

  addXP(points) {
    this.userXP += points;
    const xpEl = document.getElementById("userXPValue");
    if (xpEl) xpEl.innerText = `${this.userXP} XP`;
  }

  showCompletionModal(result) {
    const modal = document.getElementById("labCompletionModal");
    if (!modal) return;

    const titleEl = document.getElementById("completionTitle");
    const textEl = document.getElementById("completionScoreDetail");
    const btnTextEl = document.getElementById("btnProceedNextText");

    const lab = this.getCurrentLab();
    if (titleEl) titleEl.innerText = `${lab ? lab.title : 'Lab'} Completed!`;

    if (textEl) {
      textEl.innerText = `You earned +${result.xp_earned} XP and satisfied 100% of the enterprise SLA & triage requirements!`;
    }

    // Determine next step text
    if (btnTextEl && this.currentCourse) {
      const labs = this.currentCourse.labs || [];
      if (this.currentLabIndex < labs.length - 1) {
        const nextLab = labs[this.currentLabIndex + 1];
        const nextName = nextLab.title.includes(":") ? nextLab.title.split(":")[0] : nextLab.title;
        btnTextEl.innerText = `Proceed to Next Lab: ${nextName} →`;
      } else if (this.currentModuleIndex < (this.currentCourse.modules || []).length - 1) {
        btnTextEl.innerText = `Proceed to Next Session: Module ${this.currentModuleIndex + 2} →`;
      } else if (this.courses && this.courses.length) {
        const currentCourseIdx = this.courses.findIndex(c => c.id === this.currentCourse.id);
        if (currentCourseIdx !== -1 && currentCourseIdx < this.courses.length - 1) {
          const nextCourse = this.courses[currentCourseIdx + 1];
          btnTextEl.innerText = `Proceed to Next Course (${nextCourse.tool || nextCourse.title}) →`;
        } else {
          btnTextEl.innerText = "Start Chaos Outage Drill →";
        }
      } else {
        btnTextEl.innerText = "Start Chaos Outage Drill →";
      }
    }

    modal.classList.remove("hidden");
  }
}

// Global bootstrap
document.addEventListener("DOMContentLoaded", () => {
  window.app = new KTApp();
});
