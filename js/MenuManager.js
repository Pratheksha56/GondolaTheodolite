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

    this.settings = this._loadSettings();

    this._cacheScreens();
    this._bindEvents();
    this._syncSettingsUI();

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

    // Level selection cards
    this.container.querySelectorAll(".level-card[data-level]").forEach((card) => {
      card.addEventListener("click", () => {
        const level = Number(card.dataset.level) || 1;
        this.startLevel(level);
      });
    });

    // Settings controls
    const sfxEl = document.getElementById("setting-sfx");
    const musicEl = document.getElementById("setting-music");
    const gridEl = document.getElementById("setting-grid");
    const sensEl = document.getElementById("setting-sensitivity");
    const sensValEl = document.getElementById("setting-sensitivity-val");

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
    if (sensEl) {
      sensEl.addEventListener("input", () => {
        const val = parseFloat(sensEl.value);
        this.settings.sensitivity = val;
        if (sensValEl) sensValEl.textContent = `${val.toFixed(1)}x`;
        this._saveSettings();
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

  _loadSettings() {
    const defaults = {
      sfx: true,
      music: true,
      showGrid: true,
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
    const sensEl = document.getElementById("setting-sensitivity");
    const sensValEl = document.getElementById("setting-sensitivity-val");

    if (sfxEl) sfxEl.checked = this.settings.sfx;
    if (musicEl) musicEl.checked = this.settings.music;
    if (gridEl) gridEl.checked = this.settings.showGrid;
    if (sensEl) sensEl.value = String(this.settings.sensitivity);
    if (sensValEl) sensValEl.textContent = `${this.settings.sensitivity.toFixed(1)}x`;

    this.onSettingsChange({ ...this.settings });
  }
}
