/**
 * Audio Player & TTS Engine for KT-Genius
 * Supports Edge-TTS server audio with Web Speech API instant fallback,
 * karaoke sentence highlighting, and dynamic audio visualizer.
 */

class KTAudioPlayer {
  constructor() {
    this.audioElement = new Audio();
    this.isPlaying = false;
    this.currentText = "";
    this.currentSlideIndex = 0;
    this.currentBullets = [];
    this.voice = "aria";
    this.playbackRate = 1.0;
    this.useWebSpeech = false;
    this.speechUtterance = null;
    this.onProgressCallback = null;
    this.onEndCallback = null;

    this.initAudioListeners();
  }

  initAudioListeners() {
    this.audioElement.addEventListener("play", () => {
      this.isPlaying = true;
      this.updateVisualizer(true);
      this.updatePlayButtonUI(true);
    });

    this.audioElement.addEventListener("pause", () => {
      this.isPlaying = false;
      this.updateVisualizer(false);
      this.updatePlayButtonUI(false);
    });

    this.audioElement.addEventListener("ended", () => {
      this.isPlaying = false;
      this.updateVisualizer(false);
      this.updatePlayButtonUI(false);
      if (this.onEndCallback) this.onEndCallback();
    });

    this.audioElement.addEventListener("timeupdate", () => {
      if (this.audioElement.duration) {
        const progress = (this.audioElement.currentTime / this.audioElement.duration) * 100;
        this.updateProgressBar(progress);
        this.syncKaraokeHighlight(this.audioElement.currentTime, this.audioElement.duration);
      }
    });
  }

  async playNarration(text, bullets = []) {
    this.currentText = text;
    this.currentBullets = bullets;

    if (!text || text.trim() === "") return;

    this.stop();

    // Show loading state
    const playBtn = document.getElementById("playNarrationBtn");
    if (playBtn) playBtn.innerHTML = '<i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i>';
    if (window.lucide) window.lucide.createIcons();

    try {
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text, voice: this.voice })
      });

      const data = await response.json();

      if (data.status === "success" && data.audio_url) {
        this.useWebSpeech = false;
        this.audioElement.src = data.audio_url;
        this.audioElement.playbackRate = this.playbackRate;
        await this.audioElement.play();
      } else {
        // Fallback to client-side Web Speech API
        this.playViaWebSpeech(text);
      }
    } catch (err) {
      console.warn("Server TTS error, switching to Web Speech API:", err);
      this.playViaWebSpeech(text);
    }
  }

  playViaWebSpeech(text) {
    if (!('speechSynthesis' in window)) {
      alert("TTS audio is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();
    this.useWebSpeech = true;
    this.speechUtterance = new SpeechSynthesisUtterance(text);
    this.speechUtterance.rate = this.playbackRate;

    // Pick appropriate browser voice
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith("en") && (v.name.includes("Natural") || v.name.includes("Google") || v.name.includes("Aria") || v.name.includes("Samantha")));
    if (englishVoice) {
      this.speechUtterance.voice = englishVoice;
    }

    this.speechUtterance.onstart = () => {
      this.isPlaying = true;
      this.updateVisualizer(true);
      this.updatePlayButtonUI(true);
    };

    this.speechUtterance.onboundary = (event) => {
      if (event.name === "sentence" || event.name === "word") {
        this.simulateKaraokeStep();
      }
    };

    this.speechUtterance.onend = () => {
      this.isPlaying = false;
      this.updateVisualizer(false);
      this.updatePlayButtonUI(false);
      this.resetKaraokeHighlight();
      if (this.onEndCallback) this.onEndCallback();
    };

    this.speechUtterance.onerror = (e) => {
      console.error("SpeechSynthesis error:", e);
      this.isPlaying = false;
      this.updateVisualizer(false);
      this.updatePlayButtonUI(false);
    };

    window.speechSynthesis.speak(this.speechUtterance);
  }

  togglePlayPause() {
    if (this.isPlaying) {
      this.pause();
    } else {
      if (this.useWebSpeech) {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
          this.isPlaying = true;
          this.updateVisualizer(true);
          this.updatePlayButtonUI(true);
        } else if (this.currentText) {
          this.playNarration(this.currentText, this.currentBullets);
        }
      } else {
        if (this.audioElement.src) {
          this.audioElement.play();
        } else if (this.currentText) {
          this.playNarration(this.currentText, this.currentBullets);
        }
      }
    }
  }

  pause() {
    if (this.useWebSpeech) {
      window.speechSynthesis.pause();
    } else {
      this.audioElement.pause();
    }
    this.isPlaying = false;
    this.updateVisualizer(false);
    this.updatePlayButtonUI(false);
  }

  resume() {
    if (this.useWebSpeech) {
      window.speechSynthesis.resume();
      this.isPlaying = true;
      this.updateVisualizer(true);
      this.updatePlayButtonUI(true);
    } else if (this.audioElement.src) {
      this.audioElement.play();
    }
  }

  stop() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.audioElement.pause();
    this.audioElement.currentTime = 0;
    this.isPlaying = false;
    this.updateVisualizer(false);
    this.updatePlayButtonUI(false);
    this.updateProgressBar(0);
    this.resetKaraokeHighlight();
  }

  setSpeed(rate) {
    this.playbackRate = parseFloat(rate);
    this.audioElement.playbackRate = this.playbackRate;
    if (this.speechUtterance) {
      this.speechUtterance.rate = this.playbackRate;
    }
  }

  setVoice(voiceKey) {
    this.voice = voiceKey;
    if (this.isPlaying) {
      this.playNarration(this.currentText, this.currentBullets);
    }
  }

  updateVisualizer(active) {
    const bars = document.querySelectorAll(".waveform-bar");
    bars.forEach((bar, idx) => {
      if (active) {
        bar.classList.add(`animate-wave-${(idx % 5) + 1}`);
      } else {
        bar.classList.remove("animate-wave-1", "animate-wave-2", "animate-wave-3", "animate-wave-4", "animate-wave-5");
        bar.style.height = "6px";
      }
    });
  }

  updatePlayButtonUI(isPlaying) {
    const playBtn = document.getElementById("playNarrationBtn");
    if (!playBtn) return;
    if (isPlaying) {
      playBtn.innerHTML = '<i data-lucide="pause" class="w-5 h-5"></i><span>Pause Narration</span>';
      playBtn.classList.add("bg-amber-600", "hover:bg-amber-700");
      playBtn.classList.remove("bg-blue-600", "hover:bg-blue-700");
    } else {
      playBtn.innerHTML = '<i data-lucide="play" class="w-5 h-5"></i><span>Play Lesson Audio</span>';
      playBtn.classList.remove("bg-amber-600", "hover:bg-amber-700");
      playBtn.classList.add("bg-blue-600", "hover:bg-blue-700");
    }
    if (window.lucide) window.lucide.createIcons();
  }

  updateProgressBar(percentage) {
    const bar = document.getElementById("audioProgressBar");
    if (bar) bar.style.width = `${Math.min(100, percentage)}%`;
  }

  syncKaraokeHighlight(currentTime, duration) {
    if (!this.currentBullets || this.currentBullets.length === 0) return;
    const fraction = currentTime / duration;
    const activeIndex = Math.min(
      Math.floor(fraction * this.currentBullets.length),
      this.currentBullets.length - 1
    );

    const bulletElements = document.querySelectorAll(".slide-bullet-item");
    bulletElements.forEach((el, idx) => {
      if (idx === activeIndex) {
        el.classList.add("active-slide-item", "text-blue-900", "font-semibold");
      } else {
        el.classList.remove("active-slide-item", "font-semibold");
      }
    });
  }

  simulateKaraokeStep() {
    // For Web Speech fallback
    const bulletElements = document.querySelectorAll(".slide-bullet-item");
    if (!bulletElements.length) return;
    const randomIdx = Math.floor(Math.random() * bulletElements.length);
    bulletElements.forEach((el, idx) => {
      if (idx === randomIdx) {
        el.classList.add("active-slide-item");
      } else {
        el.classList.remove("active-slide-item");
      }
    });
  }

  resetKaraokeHighlight() {
    const bulletElements = document.querySelectorAll(".slide-bullet-item");
    bulletElements.forEach(el => el.classList.remove("active-slide-item", "font-semibold"));
  }
}

// Global player instance
window.ktPlayer = new KTAudioPlayer();
