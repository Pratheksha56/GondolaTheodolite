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
    fpsEl: document.getElementById("hud-fps"),
    entitiesEl: document.getElementById("hud-entities"),
  };

  const game = new Game(canvas, hud);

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

  // Keyboard shortcut: Escape / P to pause or return from submenus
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
    }
  });

  // Render initial background frame behind the menu overlay
  game.render();

  // Expose for quick console debugging if needed
  window.game = game;
  window.menu = menu;
});
