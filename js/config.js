/**
 * Central configuration for Gondola Theodolite.
 * Keeps dimensions, colors, and loop settings in one place.
 */
const GameConfig = Object.freeze({
  // Logical canvas coordinate space (scaled cleanly to display size)
  WIDTH: 1280,
  HEIGHT: 720,

  // Timing constraints
  MAX_DELTA_TIME: 0.05, // Clamp dt to 50ms to prevent huge jumps after tab switch

  // Color palette
  COLORS: Object.freeze({
    BACKGROUND_TOP: "#0f172a",
    BACKGROUND_BOTTOM: "#1e293b",
    GRID: "rgba(148, 163, 184, 0.1)",
    HORIZON: "rgba(56, 189, 248, 0.35)",
    PRIMARY: "#38bdf8",
    ACCENT: "#f59e0b",
    TEXT: "#f1f5f9",
    TEXT_MUTED: "#94a3b8",
  }),

  // Game states
  STATES: Object.freeze({
    READY: "ready",
    RUNNING: "running",
    PAUSED: "paused",
  }),
});
