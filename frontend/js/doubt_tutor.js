/**
 * Context-Aware AI Doubt Tutor for KT-Genius
 * Supports grounded doubt clearing, quick-prompt chips,
 * microphone voice input, and seamless audio interruptibility ("Raise Hand").
 */

class DoubtTutor {
  constructor() {
    this.drawer = document.getElementById("doubtTutorDrawer");
    this.messagesContainer = document.getElementById("doubtChatMessages");
    this.inputField = document.getElementById("doubtInput");
    this.isOpen = false;
    this.isRecording = false;
    this.recognition = null;

    this.initVoiceRecognition();
    this.initListeners();
  }

  initVoiceRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = "en-US";

      this.recognition.onstart = () => {
        this.isRecording = true;
        const micBtn = document.getElementById("doubtMicBtn");
        if (micBtn) micBtn.classList.add("text-red-500", "animate-pulse");
      };

      this.recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (this.inputField) {
          this.inputField.value = transcript;
          this.submitQuery(transcript);
        }
      };

      this.recognition.onerror = (e) => {
        console.error("Speech recognition error:", e);
        this.stopRecording();
      };

      this.recognition.onend = () => {
        this.stopRecording();
      };
    }
  }

  stopRecording() {
    this.isRecording = false;
    const micBtn = document.getElementById("doubtMicBtn");
    if (micBtn) micBtn.classList.remove("text-red-500", "animate-pulse");
  }

  toggleRecording() {
    if (!this.recognition) {
      alert("Microphone speech recognition is not supported in this browser. Please use text input.");
      return;
    }
    if (this.isRecording) {
      this.recognition.stop();
    } else {
      this.recognition.start();
    }
  }

  initListeners() {
    document.getElementById("openDoubtTutorBtn")?.addEventListener("click", () => this.toggleDrawer());
    document.getElementById("closeDoubtTutorBtn")?.addEventListener("click", () => this.closeDrawer());
    document.getElementById("raiseHandBtn")?.addEventListener("click", () => this.handleRaiseHand());
    document.getElementById("doubtSendBtn")?.addEventListener("click", () => {
      if (this.inputField && this.inputField.value.trim()) {
        this.submitQuery(this.inputField.value.trim());
      }
    });

    this.inputField?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (this.inputField.value.trim()) {
          this.submitQuery(this.inputField.value.trim());
        }
      }
    });

    document.getElementById("doubtMicBtn")?.addEventListener("click", () => {
      this.toggleRecording();
    });

    // Quick chips
    document.querySelectorAll(".doubt-quick-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        const query = chip.getAttribute("data-query");
        if (query) this.submitQuery(query);
      });
    });
  }

  handleRaiseHand() {
    // 1. Pause active audio lesson
    if (window.ktPlayer && window.ktPlayer.isPlaying) {
      window.ktPlayer.pause();
    }

    // 2. Open doubt drawer with custom alert
    this.openDrawer();
    this.appendSystemMessage("✋ Lesson paused for your doubt. Ask anything about the current slide or ServiceNow workflow!");
  }

  toggleDrawer() {
    if (this.isOpen) this.closeDrawer();
    else this.openDrawer();
  }

  openDrawer() {
    this.isOpen = true;
    if (this.drawer) {
      this.drawer.classList.remove("translate-x-full");
    }
    this.inputField?.focus();
  }

  closeDrawer() {
    this.isOpen = false;
    if (this.drawer) {
      this.drawer.classList.add("translate-x-full");
    }
  }

  async submitQuery(question) {
    if (!question) return;

    // Append user bubble
    this.appendUserMessage(question);
    if (this.inputField) this.inputField.value = "";

    // Append typing indicator
    const typingId = this.appendTypingIndicator();

    try {
      const activeSlide = window.app ? window.app.getCurrentSlideData() : null;
      const courseId = window.app ? window.app.currentCourse?.id : "servicenow-itsm";

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question,
          course_id: courseId,
          current_slide: activeSlide
        })
      });

      const data = await res.json();
      this.removeTypingIndicator(typingId);

      if (data.status === "success") {
        this.appendAIMessage(data.answer, data.best_practice, data.related_actions);
      } else {
        this.appendAIMessage("I am currently processing that request. Please verify your lab inputs or ask about the active slide.", "", []);
      }
    } catch (err) {
      this.removeTypingIndicator(typingId);
      this.appendAIMessage("Could not reach tutor service. " + err.message, "", []);
    }
  }

  appendUserMessage(text) {
    if (!this.messagesContainer) return;
    const div = document.createElement("div");
    div.className = "flex justify-end mb-3";
    div.innerHTML = `
      <div class="bg-blue-600 text-white text-xs rounded-2xl rounded-tr-none px-3.5 py-2 max-w-[85%] shadow-md">
        <p>${this.escapeHtml(text)}</p>
      </div>
    `;
    this.messagesContainer.appendChild(div);
    this.scrollToBottom();
  }

  appendAIMessage(answer, bestPractice = "", actions = []) {
    if (!this.messagesContainer) return;
    const div = document.createElement("div");
    div.className = "flex justify-start mb-3";
    
    // Convert basic markdown formatting to HTML
    const formatted = answer
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/• (.*?)(<br\/>|$)/g, '<li class="ml-2">$1</li>');

    let bpHTML = "";
    if (bestPractice) {
      bpHTML = `
        <div class="mt-2.5 p-2 bg-amber-50 dark:bg-amber-950/40 border-l-2 border-amber-500 rounded text-[11px] text-amber-900 dark:text-amber-200">
          <strong>💡 Enterprise Best Practice:</strong> ${bestPractice}
        </div>
      `;
    }

    let actionsHTML = "";
    if (actions && actions.length > 0) {
      actionsHTML = `
        <div class="mt-2 flex flex-wrap gap-1">
          ${actions.map(act => `
            <span class="text-[10px] bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded cursor-pointer transition">
              ${act}
            </span>
          `).join("")}
        </div>
      `;
    }

    div.innerHTML = `
      <div class="flex items-start space-x-2 max-w-[90%]">
        <div class="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold shadow flex-shrink-0 mt-0.5">
          AI
        </div>
        <div class="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs rounded-2xl rounded-tl-none px-3.5 py-2.5 shadow">
          <div class="leading-relaxed">${formatted}</div>
          ${bpHTML}
          ${actionsHTML}
          <div class="mt-2 pt-1 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <button onclick="window.ktPlayer.resume(); window.doubtTutor.closeDrawer();" class="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-1">
              ▶ Resume Lesson
            </button>
            <span class="text-[9px] text-slate-400">Grounded in ITIL / Slide Context</span>
          </div>
        </div>
      </div>
    `;
    this.messagesContainer.appendChild(div);
    this.scrollToBottom();
  }

  appendSystemMessage(text) {
    if (!this.messagesContainer) return;
    const div = document.createElement("div");
    div.className = "flex justify-center mb-2";
    div.innerHTML = `
      <div class="bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 text-[11px] px-3 py-1 rounded-full border border-amber-300 dark:border-amber-800 shadow-sm text-center">
        ${text}
      </div>
    `;
    this.messagesContainer.appendChild(div);
    this.scrollToBottom();
  }

  appendTypingIndicator() {
    const id = "typing-" + Date.now();
    const div = document.createElement("div");
    div.id = id;
    div.className = "flex justify-start mb-3";
    div.innerHTML = `
      <div class="flex items-center space-x-2">
        <div class="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">AI</div>
        <div class="bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-2xl rounded-tl-none flex space-x-1 items-center">
          <div class="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
          <div class="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style="animation-delay: 0.15s"></div>
          <div class="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style="animation-delay: 0.3s"></div>
        </div>
      </div>
    `;
    this.messagesContainer?.appendChild(div);
    this.scrollToBottom();
    return id;
  }

  removeTypingIndicator(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  scrollToBottom() {
    if (this.messagesContainer) {
      this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }
  }

  escapeHtml(str) {
    return str.replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[m]);
  }
}

window.DoubtTutor = DoubtTutor;
