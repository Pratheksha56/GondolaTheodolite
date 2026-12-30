/**
 * Manages main menu screens, animated transitions, navigation history,
 * level selection, and persistent settings.
 */
class MenuManager {
  /**
   * @param {object} options
   * @param {HTMLElement} options.container The #game-container element.
   * @param {function(number): void} options.onStartLevel Called when a level is selected/started.
   * @param {function(object): void} [options.onSettingsChange] Called when a setting changes.
   */
  constructor({ container, onStartLevel, onSettingsChange = () => {} }) {
    this.container = container;
    this.onStartLevel = onStartLevel;
    this.onSettingsChange = onSettingsChange;

    this.screens = new Map();
    this.history = [];
    this.currentScreen = null;
    this.storageKey = "gondola-theodolite-settings";
    this.progressKey = "gondola-theodolite-progress";
    this.maxLevels = 5;

    this.settings = this._loadSettings();
    this.progress = this._loadProgress();

    this._cacheScreens();
    this._bindEvents();
    this._syncSettingsUI();
    this.updateLevelCards();

    this.showScreen("main-menu", { pushHistory: false });
  }

  _cacheScreens() {
    this.container.querySelectorAll(".menu-screen[data-screen]").forEach((el) => {
      this.screens.set(el.dataset.screen, el);
    });
  }

  _bindEvents() {
    // Screen navigation buttons
    this.container.querySelectorAll("[data-navigate]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.showScreen(btn.dataset.navigate);
      });
    });

    // Back buttons
    this.container.querySelectorAll('[data-action="back"]').forEach((btn) => {
      btn.addEventListener("click", () => this.goBack());
    });

    // Start Game button (starts Level 1)
    const startBtn = this.container.querySelector('[data-action="start-game"]');
    if (startBtn) {
      startBtn.addEventListener("click", () => this.startLevel(1));
    }

    // Level selection cards (only launch unlocked levels)
    this.container.querySelectorAll(".level-card[data-level]").forEach((card) => {
      card.addEventListener("click", () => {
        const level = Number(card.dataset.level) || 1;
        if (level > this.progress.unlockedLevel) return;
        this.startLevel(level);
      });
    });

    // Settings controls
    const sfxEl = document.getElementById("setting-sfx");
    const musicEl = document.getElementById("setting-music");
    const gridEl = document.getElementById("setting-grid");
    const guideEl = document.getElementById("setting-guide");
    const volEl = document.getElementById("setting-volume");
    const volValEl = document.getElementById("setting-volume-val");
    const sensEl = document.getElementById("setting-sensitivity");
    const sensValEl = document.getElementById("setting-sensitivity-val");
    const resetProgBtn = document.getElementById("btn-reset-progress");

    if (sfxEl) {
      sfxEl.addEventListener("change", () => {
        this.settings.sfx = sfxEl.checked;
        this._saveSettings();
      });
    }
    if (musicEl) {
      musicEl.addEventListener("change", () => {
        this.settings.music = musicEl.checked;
        this._saveSettings();
      });
    }
    if (gridEl) {
      gridEl.addEventListener("change", () => {
        this.settings.showGrid = gridEl.checked;
        this._saveSettings();
      });
    }
    if (guideEl) {
      guideEl.addEventListener("change", () => {
        this.settings.showGuide = guideEl.checked;
        this._saveSettings();
      });
    }
    if (volEl) {
      volEl.addEventListener("input", () => {
        const val = parseFloat(volEl.value);
        this.settings.volume = val;
        if (volValEl) volValEl.textContent = `${Math.round(val * 100)}%`;
        this._saveSettings();
      });
    }
    if (sensEl) {
      sensEl.addEventListener("input", () => {
        const val = parseFloat(sensEl.value);
        this.settings.sensitivity = val;
        if (sensValEl) sensValEl.textContent = `${val.toFixed(1)}x`;
        this._saveSettings();
      });
    }
    if (resetProgBtn) {
      resetProgBtn.addEventListener("click", () => {
        this.resetProgress();
      });
    }
  }

  /**
   * Show a specific menu screen with animated transition.
   * @param {string} screenId
   * @param {object} [options]
   * @param {boolean} [options.pushHistory=true]
   */
  showScreen(screenId, { pushHistory = true } = {}) {
    const nextEl = this.screens.get(screenId);
    if (!nextEl || screenId === this.currentScreen) return;

    this.container.classList.add("menu-active");

    if (this.currentScreen) {
      const prevEl = this.screens.get(this.currentScreen);
      if (pushHistory) {
        this.history.push(this.currentScreen);
      }
      if (prevEl) {
        prevEl.classList.remove("is-active");
        prevEl.classList.add("is-leaving");
        window.setTimeout(() => prevEl.classList.remove("is-leaving"), 300);
      }
    }

    nextEl.classList.remove("is-leaving");
    nextEl.classList.add("is-active");
    this.currentScreen = screenId;
  }

  /**
   * Navigate back to the previous screen, defaulting to main-menu.
   */
  goBack() {
    const previous = this.history.pop() || "main-menu";
    this.showScreen(previous, { pushHistory: false });
  }

  /**
   * Open the main menu overlay and clear navigation history.
   */
  openMainMenu() {
    this.history = [];
    this.container.classList.add("menu-active");
    if (this.currentScreen === "main-menu") return;
    this.showScreen("main-menu", { pushHistory: false });
  }

  /**
   * Hide the menu overlay and start the selected level.
   * @param {number} level
   */
  startLevel(level) {
    this.container.classList.remove("menu-active");
    this.onStartLevel(level);
  }

  /**
   * Whether the menu overlay is currently visible.
   * @returns {boolean}
   */
  get isOpen() {
    return this.container.classList.contains("menu-active");
  }

  /**
   * Mark a level as completed, record best score/stars, and unlock the next level.
   * @param {number} level
   * @param {object} [results]
   */
  completeLevel(level, results = null) {
    if (level < 1 || level > this.maxLevels) return;
    if (!this.progress.completedLevels.includes(level)) {
      this.progress.completedLevels.push(level);
    }
    if (results && typeof results.score === "number") {
      const prev = this.progress.levelScores[level] || { score: 0, stars: 0 };
      if (results.score > prev.score) {
        this.progress.levelScores[level] = {
          score: results.score,
          stars: results.stars,
        };
      }
    }
    if (level < this.maxLevels && level + 1 > this.progress.unlockedLevel) {
      this.progress.unlockedLevel = level + 1;
    }
    this._saveProgress();
    this.updateLevelCards();
  }

  /**
   * Total campaign score summed from best scores across completed levels.
   * @returns {number}
   */
  getTotalScore() {
    return Object.values(this.progress.levelScores || {}).reduce(
      (sum, entry) => sum + (Number(entry.score) || 0),
      0
    );
  }

  /**
   * Update visual state (locked / unlocked / completed) for all 5 level cards.
   */
  updateLevelCards() {
    this.container.querySelectorAll(".level-card[data-level]").forEach((card) => {
      const level = Number(card.dataset.level) || 1;
      const statusEl = card.querySelector(".level-status");
      const isCompleted = this.progress.completedLevels.includes(level);
      const isUnlocked = level <= this.progress.unlockedLevel;

      card.classList.remove("is-locked", "is-unlocked", "is-completed");
      if (isCompleted) {
        const entry = this.progress.levelScores[level] || { score: 0, stars: 1 };
        const starStr = "★".repeat(entry.stars) + "☆".repeat(3 - entry.stars);
        card.classList.add("is-completed");
        card.disabled = false;
        if (statusEl) statusEl.textContent = `${starStr} · ${entry.score}`;
      } else if (isUnlocked) {
        card.classList.add("is-unlocked");
        card.disabled = false;
        if (statusEl) statusEl.textContent = "UNLOCKED";
      } else {
        card.classList.add("is-locked");
        card.disabled = true;
        if (statusEl) statusEl.textContent = "LOCKED";
      }
    });

    const totalScoreEl = document.getElementById("total-campaign-score");
    if (totalScoreEl) {
      totalScoreEl.textContent = String(this.getTotalScore());
    }
  }

  _loadProgress() {
    const defaults = { unlockedLevel: 1, completedLevels: [], levelScores: {} };
    try {
      const saved = localStorage.getItem(this.progressKey);
      if (!saved) return defaults;
      const parsed = JSON.parse(saved);
      return {
        unlockedLevel: Math.min(this.maxLevels, Math.max(1, Number(parsed.unlockedLevel) || 1)),
        completedLevels: Array.isArray(parsed.completedLevels)
          ? parsed.completedLevels.filter((n) => n >= 1 && n <= this.maxLevels)
          : [],
        levelScores: parsed.levelScores && typeof parsed.levelScores === "object"
          ? parsed.levelScores
          : {},
      };
    } catch {
      return defaults;
    }
  }

  _saveProgress() {
    try {
      localStorage.setItem(this.progressKey, JSON.stringify(this.progress));
    } catch {
      // Ignore storage errors
    }
  }

  /**
   * Reset all saved campaign progress (unlocks & scores) back to Level 1.
   */
  resetProgress() {
    this.progress = { unlockedLevel: 1, completedLevels: [], levelScores: {} };
    this._saveProgress();
    this.updateLevelCards();
  }

  _loadSettings() {
    const defaults = {
      sfx: true,
      music: true,
      showGrid: true,
      showGuide: true,
      volume: 1.0,
      sensitivity: 1.0,
    };

    try {
      const saved = localStorage.getItem(this.storageKey);
      if (!saved) return defaults;
      return { ...defaults, ...JSON.parse(saved) };
    } catch {
      return defaults;
    }
  }

  _saveSettings() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.settings));
    } catch {
      // Ignore storage quota/privacy errors
    }
    this.onSettingsChange({ ...this.settings });
  }

  _syncSettingsUI() {
    const sfxEl = document.getElementById("setting-sfx");
    const musicEl = document.getElementById("setting-music");
    const gridEl = document.getElementById("setting-grid");
    const guideEl = document.getElementById("setting-guide");
    const volEl = document.getElementById("setting-volume");
    const volValEl = document.getElementById("setting-volume-val");
    const sensEl = document.getElementById("setting-sensitivity");
    const sensValEl = document.getElementById("setting-sensitivity-val");

    if (sfxEl) sfxEl.checked = this.settings.sfx;
    if (musicEl) musicEl.checked = this.settings.music;
    if (gridEl) gridEl.checked = this.settings.showGrid;
    if (guideEl) guideEl.checked = this.settings.showGuide;
    if (volEl) volEl.value = String(this.settings.volume);
    if (volValEl) volValEl.textContent = `${Math.round(this.settings.volume * 100)}%`;
    if (sensEl) sensEl.value = String(this.settings.sensitivity);
    if (sensValEl) sensValEl.textContent = `${this.settings.sensitivity.toFixed(1)}x`;

    this.onSettingsChange({ ...this.settings });
  }
}
