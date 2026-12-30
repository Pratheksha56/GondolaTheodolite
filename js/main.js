/**
 * Application entry point.
 * Bootstraps the canvas, HUD bindings, main Game instance, and MenuManager.
 */
document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("game-container");
  const canvas = document.getElementById("game-canvas");
  if (!container || !canvas) {
    console.error("Failed to find required game container or canvas elements.");
    return;
  }

  const hud = {
    levelEl: document.getElementById("hud-level"),
    stateEl: document.getElementById("hud-state"),
    instrumentEl: document.getElementById("hud-instrument"),
    azimuthEl: document.getElementById("hud-azimuth"),
    elevationEl: document.getElementById("hud-elevation"),
    objectivesEl: document.getElementById("hud-objectives"),
    windEl: document.getElementById("hud-wind"),
    stabilityEl: document.getElementById("hud-stability"),
    fpsEl: document.getElementById("hud-fps"),
  };

  const game = new Game(canvas, hud);
  const audio = new AudioManager();
  game.audio = audio;

  // Unlock Web Audio on first user interaction
  const unlockAudio = () => audio.unlock();
  document.addEventListener("pointerdown", unlockAudio, { once: true });
  document.addEventListener("keydown", unlockAudio, { once: true });

  const toggleBtn = document.getElementById("btn-toggle");
  const resetBtn = document.getElementById("btn-reset");
  const menuBtn = document.getElementById("btn-menu");

  const menu = new MenuManager({
    container,
    onStartLevel: (level) => {
      game.loadLevel(level);
      if (toggleBtn) toggleBtn.textContent = "Pause";
    },
    onSettingsChange: (settings) => {
      game.applySettings(settings);
    },
  });

  game.onLevelComplete = (level, results) => {
    menu.completeLevel(level, results);
  };

  let lastFinishedLevel = 1;
  game.onShowResults = (level, results) => {
    lastFinishedLevel = level;
    game.pause();
    const titleEl = document.getElementById("results-title");
    const starsEl = document.getElementById("results-stars");
    const scoreEl = document.getElementById("results-score");
    const timeEl = document.getElementById("results-time");
    const switchesEl = document.getElementById("results-switches");
    const calmEl = document.getElementById("results-calm");
    const totalEl = document.getElementById("results-total");

    if (titleEl) titleEl.textContent = `Level ${level} Complete`;
    if (starsEl) starsEl.textContent = "★".repeat(results.stars) + "☆".repeat(3 - results.stars);
    if (scoreEl) scoreEl.textContent = String(results.score);
    if (timeEl) timeEl.textContent = `${results.timeSec.toFixed(1)}s`;
    if (switchesEl) switchesEl.textContent = String(results.switches);
    if (calmEl) calmEl.textContent = `${results.calmLocks} / ${results.totalTargets}`;
    if (totalEl) totalEl.textContent = String(menu.getTotalScore());

    menu.showScreen("results", { pushHistory: false });
  };

  game.onVictory = () => {
    game.pause();
    const vScoreEl = document.getElementById("victory-total-score");
    if (vScoreEl) vScoreEl.textContent = String(menu.getTotalScore());
    menu.showScreen("victory", { pushHistory: false });
  };

  const nextLevelBtn = document.getElementById("btn-next-level");
  const replayLevelBtn = document.getElementById("btn-replay-level");
  if (nextLevelBtn) {
    nextLevelBtn.addEventListener("click", () => {
      menu.startLevel(Math.min(5, lastFinishedLevel + 1));
    });
  }
  if (replayLevelBtn) {
    replayLevelBtn.addEventListener("click", () => {
      menu.startLevel(lastFinishedLevel);
    });
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      game.togglePause();
      toggleBtn.textContent =
        game.state === GameConfig.STATES.RUNNING ? "Pause" : "Resume";
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      game.reset();
      if (toggleBtn) toggleBtn.textContent = "Pause";
    });
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      game.pause();
      if (toggleBtn) toggleBtn.textContent = "Resume";
      menu.openMainMenu();
    });
  }

  // Wire up centralized input controller (mouse aiming, arrow keys, A/D fine tuning, click-to-select)
  game.inputController = new InputController({
    canvas,
    game,
    isBlocked: () => menu.isOpen,
  });

  // Keyboard shortcuts: Escape / P to pause, Tab / 1 / 2 to switch theodolite
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (menu.isOpen) {
        if (menu.currentScreen !== "main-menu") {
          menu.goBack();
        }
      } else {
        game.pause();
        if (toggleBtn) toggleBtn.textContent = "Resume";
        menu.openMainMenu();
      }
    } else if ((event.key === "p" || event.key === "P") && !menu.isOpen) {
      game.togglePause();
      if (toggleBtn) {
        toggleBtn.textContent =
          game.state === GameConfig.STATES.RUNNING ? "Pause" : "Resume";
      }
    } else if (!menu.isOpen && event.key === "Tab") {
      event.preventDefault();
      game.switchTheodolite();
    } else if (!menu.isOpen && event.key === "1") {
      game.switchTheodolite(0);
    } else if (!menu.isOpen && event.key === "2") {
      game.switchTheodolite(1);
    } else if (!menu.isOpen && event.key === "3") {
      game.switchTheodolite(2);
    }
  });

  // Render initial background frame behind the menu overlay
  game.render();

  // Expose for quick console debugging if needed
  window.game = game;
  window.menu = menu;
});
