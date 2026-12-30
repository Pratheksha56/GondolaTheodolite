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
    name: "Alpine Ridge",
    theodolites: [
      { id: "TH-01", cableT: 0.24, isActive: true },
      { id: "TH-02", cableT: 0.76, isActive: false },
    ],
    mirrors: [
      { x: 640, y: 205, length: 90, angleDeg: 18, label: "M-01" },
    ],
    obstacles: [
      { x: 640, y: 405, radius: 30 },
    ],
    gondolas: [
      { id: "G-01", startT: 0.42, speed: 0.045, direction: 1, cabinColor: "#e11d48" },
    ],
    targets: [
      { x: 930, y: 295, radius: 22, label: "BEACON-A" },
      { x: 350, y: 215, radius: 20, label: "BEACON-B" },
    ],
    tutorial: false,
  },
  3: {
    name: "Misty Gorge",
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
    tutorial: false,
  },
  4: {
    name: "High Peak Observatory",
    theodolites: [
      { id: "TH-01", cableT: 0.22, isActive: true },
      { id: "TH-02", cableT: 0.78, isActive: false },
    ],
    mirrors: [
      { x: 640, y: 190, length: 90, angleDeg: 20, label: "M-01" },
    ],
    obstacles: [
      { x: 615, y: 380, radius: 32 },
      { x: 785, y: 305, radius: 25 },
    ],
    gondolas: [
      { id: "G-01", startT: 0.34, speed: 0.06, direction: 1, cabinColor: "#e11d48" },
      { id: "G-02", startT: 0.7, speed: 0.045, direction: -1, cabinColor: "#0284c7" },
    ],
    targets: [
      { x: 955, y: 265, radius: 20, label: "BEACON-A" },
      { x: 340, y: 200, radius: 19, label: "BEACON-B" },
    ],
    tutorial: false,
  },
};
