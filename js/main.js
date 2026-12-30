/**
 * Application entry point.
 * Bootstraps the canvas, HUD bindings, and main Game instance.
 */
document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) {
    console.error("Failed to find #game-canvas element.");
    return;
  }

  const hud = {
    stateEl: document.getElementById("hud-state"),
    fpsEl: document.getElementById("hud-fps"),
    entitiesEl: document.getElementById("hud-entities"),
  };

  const game = new Game(canvas, hud);

  // Wire up control buttons
  const toggleBtn = document.getElementById("btn-toggle");
  const resetBtn = document.getElementById("btn-reset");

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

  // Expose for quick console debugging if needed
  window.game = game;

  // Start the loop
  game.start();
});
