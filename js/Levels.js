/**
 * Phase 11: Level Definitions.
 * Level 1 ("The First Sight") is a calm, beginner-friendly tutorial with
 * one theodolite, a direct laser route, and one target endpoint.
 */
const LevelConfigs = {
  1: {
    name: "The First Sight",
    windOverride: { base: 1.4, gust: 0.9 },
    theodolites: [
      { id: "TH-01", cableT: 0.24, isActive: true },
    ],
    mirrors: [],
    obstacles: [],
    gondolas: [],
    targets: [
      { x: 920, y: 270, radius: 26, label: "BEACON-A" },
    ],
    tutorial: true,
  },
  2: {
    name: "Mirror Calibration",
    windOverride: { base: 3.2, gust: 2.4 },
    theodolites: [
      { id: "TH-01", cableT: 0.24, isActive: true },
    ],
    mirrors: [
      { x: 640, y: 205, length: 92, angleDeg: 90, label: "M-01" },
    ],
    obstacles: [
      { x: 640, y: 315, radius: 34 },
    ],
    gondolas: [],
    targets: [
      { x: 940, y: 295, radius: 24, label: "BEACON-A" },
    ],
    tutorial: true,
    tutorialSteps: {
      default: "Level 2: Click M-01's ↻45° switch to redirect the laser around the rock",
      aligned: "Reflected! Press SPACE (or Enter) to lock the viaduct connection",
      complete: "Mirror Calibrated! Level 2 Complete — press Menu to try Level 3",
    },
  },
  3: {
    name: "Crosswind Challenge",
    windOverride: { base: 10.5, gust: 8.5 },
    theodolites: [
      { id: "TH-01", cableT: 0.24, isActive: true },
      { id: "TH-02", cableT: 0.76, isActive: false },
    ],
    mirrors: [
      { x: 640, y: 195, length: 90, angleDeg: 15, label: "M-01" },
    ],
    obstacles: [
      { x: 640, y: 395, radius: 32 },
      { x: 785, y: 305, radius: 24 },
    ],
    gondolas: [
      { id: "G-01", startT: 0.36, speed: 0.052, direction: 1, cabinColor: "#e11d48" },
      { id: "G-02", startT: 0.68, speed: 0.038, direction: -1, cabinColor: "#0284c7" },
    ],
    targets: [
      { x: 940, y: 280, radius: 21, label: "BEACON-A" },
      { x: 350, y: 210, radius: 20, label: "BEACON-B" },
    ],
    tutorial: true,
    crosswindChallenge: true,
    tutorialSteps: {
      default: "Level 3: Monitor Wind & Stability — wait for a CALM WINDOW to aim accurately",
      aligned: "Target Aligned! Press SPACE to lock (lock in a CALM WINDOW for bonus precision)",
      complete: "Crosswind Mastered! Level 3 Complete — press Menu to try Level 4",
    },
  },
  4: {
    name: "Double Mirror Path",
    windOverride: { base: 12.0, gust: 9.5 },
    theodolites: [
      { id: "TH-01", cableT: 0.22, isActive: true },
      { id: "TH-02", cableT: 0.78, isActive: false },
    ],
    mirrors: [
      { x: 540, y: 185, length: 84, angleDeg: 90, label: "M-01" },
      { x: 820, y: 185, length: 84, angleDeg: 45, label: "M-02" },
    ],
    obstacles: [
      { x: 540, y: 345, radius: 34 },
      { x: 700, y: 315, radius: 28 },
      { x: 820, y: 395, radius: 26 },
    ],
    gondolas: [
      { id: "G-01", startT: 0.34, speed: 0.06, direction: 1, cabinColor: "#e11d48" },
      { id: "G-02", startT: 0.7, speed: 0.045, direction: -1, cabinColor: "#0284c7" },
    ],
    targets: [
      { x: 960, y: 285, radius: 18, label: "BEACON-A" },
      { x: 340, y: 205, radius: 17, label: "BEACON-B" },
    ],
    tutorial: true,
    crosswindChallenge: true,
    tutorialSteps: {
      default: "Level 4: Rotate M-01 & M-02 to chain reflections around obstacles during calm windows",
      aligned: "Double-Reflection Aligned! Press SPACE to lock the viaduct connection",
      complete: "Double Mirror Path Mastered! Press Menu to face Level 5: Final Mountain Network",
    },
  },
  5: {
    name: "Final Mountain Network",
    windOverride: { base: 13.5, gust: 10.5 },
    theodolites: [
      { id: "TH-01", cableT: 0.2, isActive: true },
      { id: "TH-02", cableT: 0.5, isActive: false },
      { id: "TH-03", cableT: 0.8, isActive: false },
    ],
    mirrors: [
      { x: 420, y: 180, length: 82, angleDeg: 45, label: "M-01" },
      { x: 640, y: 155, length: 82, angleDeg: 0, label: "M-02" },
      { x: 860, y: 180, length: 82, angleDeg: 135, label: "M-03" },
    ],
    obstacles: [
      { x: 520, y: 345, radius: 30 },
      { x: 640, y: 305, radius: 26 },
      { x: 760, y: 345, radius: 30 },
    ],
    gondolas: [
      { id: "G-01", startT: 0.3, speed: 0.065, direction: 1, cabinColor: "#e11d48" },
      { id: "G-02", startT: 0.72, speed: 0.052, direction: -1, cabinColor: "#0284c7" },
    ],
    targets: [
      { x: 965, y: 270, radius: 18, label: "BEACON-A" },
      { x: 315, y: 270, radius: 18, label: "BEACON-B" },
      { x: 640, y: 225, radius: 17, label: "BEACON-C" },
    ],
    tutorial: true,
    crosswindChallenge: true,
    isFinalLevel: true,
    tutorialSteps: {
      default: "FINAL NETWORK: Switch TH-01/02/03 (Tab/1-3), rotate M-01/02/03 & lock all 3 beacons",
      aligned: "Network Link Ready! Press SPACE to lock this viaduct segment",
      complete: "GRAND VICTORY! The Alpine Mountain Network is Complete!",
    },
  },
};
