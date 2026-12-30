/**
 * Phase 9: Dynamic Crosswind Simulation.
 * Smoothly shifts wind direction and intensity, creates gusts,
 * computes stability metrics, and drives cable/theodolite sway.
 */
class WindSystem {
  /**
   * @param {number} [level=1] Difficulty level scaling max wind intensity.
   */
  constructor(level = 1) {
    this.time = 0;
    this.setLevel(level);
  }

  setLevel(level) {
    this.level = level;
    // Higher levels experience stronger alpine crosswinds
    const profiles = {
      1: { base: 4.5, gust: 4.0 },
      2: { base: 8.5, gust: 7.0 },
      3: { base: 11.5, gust: 9.0 },
      4: { base: 14.5, gust: 11.0 },
    };
    const p = profiles[level] || profiles[1];
    this.baseSpeed = p.base;
    this.gustAmplitude = p.gust;

    this.speed = this.baseSpeed; // Current wind speed (m/s)
    this.direction = 1; // +1 = eastward (right), -1 = westward (left)
    this.signedSpeed = this.speed * this.direction;
    this.swayOffset = 0; // Current cable sag/sway offset in px
    this.stability = 100; // 0..100%
  }

  update(dt) {
    this.time += dt;

    // Smoothly shift wind direction and intensity using layered waves
    const dirWave =
      Math.sin(this.time * 0.22) * 0.75 + Math.sin(this.time * 0.09) * 0.55;
    this.direction = dirWave >= 0 ? 1 : -1;

    const gustWave =
      Math.sin(this.time * 0.75) * 0.5 +
      Math.sin(this.time * 1.65 + 1.2) * 0.3 +
      Math.sin(this.time * 0.31) * 0.2;

    this.speed = Math.max(
      0.8,
      this.baseSpeed + gustWave * this.gustAmplitude
    );
    this.signedSpeed = this.speed * (dirWave >= 0 ? 1 : -1);

    // Cable sway responds smoothly to wind force
    const targetSway =
      Math.sin(this.time * 1.8) * (this.speed * 0.85) + this.signedSpeed * 0.6;
    this.swayOffset += (targetSway - this.swayOffset) * Math.min(1, dt * 4.5);

    // Stability percentage drops as crosswind intensifies
    const maxRef = 26;
    this.stability = Math.round(
      Math.max(12, Math.min(100, 100 - (this.speed / maxRef) * 88))
    );
  }

  /**
   * Returns true when wind speed drops into a favorable calm window.
   * @returns {boolean}
   */
  isCalmWindow() {
    return this.stability >= 65;
  }

  /**
   * Returns a compact directional arrow and formatted speed string.
   * @returns {string}
   */
  getTelemetryLabel() {
    const arrow = this.direction >= 0 ? "→" : "←";
    return `${arrow} ${this.speed.toFixed(1)} m/s`;
  }
}
