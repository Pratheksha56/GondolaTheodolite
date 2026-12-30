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

  // Map pointer position to logical canvas coordinates to aim the active theodolite
  canvas.addEventListener("mousemove", (event) => {
    if (menu.isOpen || game.state !== GameConfig.STATES.RUNNING) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = GameConfig.WIDTH / rect.width;
    const scaleY = GameConfig.HEIGHT / rect.height;
    const logicalX = (event.clientX - rect.left) * scaleX;
    const logicalY = (event.clientY - rect.top) * scaleY;
    game.aimActiveTheodoliteAt(logicalX, logicalY);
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
    }
  });

  // Render initial background frame behind the menu overlay
  game.render();

  // Expose for quick console debugging if needed
  window.game = game;
  window.menu = menu;
});
