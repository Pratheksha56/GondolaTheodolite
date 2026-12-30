/**
 * Simple placeholder entity for Phase 1 to verify the GameGroup + Renderer pipeline.
 */
class ReticleMarker extends Entity {
  constructor(x, y) {
    super({ x, y, id: "phase1-reticle" });
    this.pulseTime = 0;
  }

  update(dt) {
    this.pulseTime += dt * 2.2;
  }

  render(ctx) {
    const radius = 26 + Math.sin(this.pulseTime) * 4;
    const { COLORS } = GameConfig;

    ctx.strokeStyle = COLORS.PRIMARY;
    ctx.lineWidth = 2;

    // Outer ring
    ctx.beginPath();
    ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Crosshairs
    const gap = 8;
    const len = radius + 12;
    ctx.beginPath();
    ctx.moveTo(this.x - len, this.y);
    ctx.lineTo(this.x - gap, this.y);
    ctx.moveTo(this.x + gap, this.y);
    ctx.lineTo(this.x + len, this.y);
    ctx.moveTo(this.x, this.y - len);
    ctx.lineTo(this.x, this.y - gap);
    ctx.moveTo(this.x, this.y + gap);
    ctx.lineTo(this.x, this.y + len);
    ctx.stroke();

    // Center dot
    ctx.fillStyle = COLORS.ACCENT;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
    ctx.fill();

    // Caption
    ctx.fillStyle = COLORS.TEXT;
    ctx.font = "600 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      "Alpine Environment & Cableway Ready",
      this.x,
      this.y + radius + 34
    );
  }
}

/**
 * Main Game controller.
 * Owns the requestAnimationFrame loop, state transitions, and GameGroup layers.
 */
class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} [hud]
   * @param {HTMLElement} [hud.stateEl]
   * @param {HTMLElement} [hud.fpsEl]
   * @param {HTMLElement} [hud.entitiesEl]
   */
  constructor(canvas, hud = {}) {
    this.renderer = new Renderer(canvas, GameConfig.WIDTH, GameConfig.HEIGHT);
    this.hud = hud;

    this.state = GameConfig.STATES.READY;
    this.level = 1;
    this.rafId = null;
    this.lastTimestamp = 0;
    this.inputController = null;
    this.audio = null;

    // FPS tracking
    this.frameCount = 0;
    this.fpsTimer = 0;
    this.currentFps = 0;

    // Layered GameGroups
    this.groups = {
      background: new GameGroup("background", 0),
      world: new GameGroup("world", 10),
      foreground: new GameGroup("foreground", 20),
      ui: new GameGroup("ui", 30),
    };

    this._onResize = () => this.renderer.resize();
    this._loop = (timestamp) => this._tick(timestamp);

    this.initScene();
    window.addEventListener("resize", this._onResize);
  }

  /**
   * Populate initial scene entities.
   */
  initScene() {
    Object.values(this.groups).forEach((group) => group.clear());
    const cfg = LevelConfigs[this.level] || LevelConfigs[1];
    this.levelConfig = cfg;

    // Phase 3 & 9: Alpine mountain environment and crosswind simulation
    this.windSystem = new WindSystem(this.level);
    if (cfg.windOverride) {
      this.windSystem.baseSpeed = cfg.windOverride.base;
      this.windSystem.gustAmplitude = cfg.windOverride.gust;
      this.windSystem.speed = cfg.windOverride.base;
    }

    this.environment = new AlpineEnvironment(
      GameConfig.WIDTH,
      GameConfig.HEIGHT,
      this.level
    );
    this.groups.background.add(this.environment);

    // Phase 3: Cable towers and catenary suspension cables
    this.cableSystem = new CableSystem();
    this.groups.world.add(this.cableSystem);

    // Phase 10: Moving aerial gondolas patrolling along the cable
    this.gondolas = cfg.gondolas.map(
      (g) => new Gondola({ ...g, cableSystem: this.cableSystem })
    );
    this.gondolas.forEach((g) => this.groups.world.add(g));

    // Phase 4: Cable-mounted theodolite instruments
    this.theodolites = cfg.theodolites.map(
      (t) => new Theodolite({ ...t, cableSystem: this.cableSystem })
    );
    this.activeTheodoliteIndex = 0;
    this.theodolites.forEach((inst) => this.groups.foreground.add(inst));

    // Phase 6–8: Reflective mirrors, blocking obstacles, survey targets, and laser beam
    this.mirrors = cfg.mirrors.map((m) => new ReflectiveMirror(m));
    this.obstacles = cfg.obstacles.map((o) => new Obstacle(o));
    this.targets = cfg.targets.map((t) => new SurveyTarget(t));
    this.lockedConnections = [];

    // Phase 17: Per-level scoring telemetry
    this.levelElapsed = 0;
    this.mirrorSwitches = 0;
    this.calmLocks = 0;

    this.mirrors.forEach((m) => this.groups.world.add(m));
    this.obstacles.forEach((o) => this.groups.world.add(o));
    this.targets.forEach((t) => this.groups.world.add(t));

    this.laserBeam = new LaserBeam({ game: this });
    this.groups.foreground.add(this.laserBeam);

    // Place a subtle reticle marker only if not in tutorial mode
    if (!cfg.tutorial) {
      this.groups.ui.add(
        new ReticleMarker(GameConfig.WIDTH / 2, GameConfig.HEIGHT / 2 - 40)
      );
    }

    this._updateHud();
  }

  /**
   * Return the currently active theodolite instrument.
   * @returns {Theodolite|null}
   */
  getActiveTheodolite() {
    if (!this.theodolites || this.theodolites.length === 0) return null;
    return this.theodolites[this.activeTheodoliteIndex] || this.theodolites[0];
  }

  /**
   * Lock the currently aligned target endpoint as a completed viaduct connection.
   * @returns {boolean} True if a new target was locked.
   */
  lockActiveConnection() {
    if (!this.targets || !this.laserBeam) return false;
    const hitTarget = this.targets.find((t) => t.isHit && !t.isLocked);
    if (!hitTarget) return false;

    const isCalm = this.windSystem ? this.windSystem.isCalmWindow() : true;
    if (isCalm) {
      this.calmLocks += 1;
    }

    hitTarget.lock();
    if (this.audio) {
      this.audio.playTargetLock();
    }
    this.lockedConnections.push({
      targetId: hitTarget.id,
      segments: this.laserBeam.segments.map((s) => ({ ...s })),
    });
    this._updateHud();

    // Mark level completed, calculate score & stars, and trigger Results or Grand Victory
    const { completed, total } = this.getObjectiveProgress();
    if (total > 0 && completed >= total) {
      if (this.audio) {
        this.audio.playLevelComplete();
      }
      const results = this.calculateLevelResults();
      if (typeof this.onLevelComplete === "function") {
        this.onLevelComplete(this.level, results);
      }
      if (
        this.levelConfig &&
        this.levelConfig.isFinalLevel &&
        typeof this.onVictory === "function"
      ) {
        window.setTimeout(() => this.onVictory(results), 900);
      } else if (typeof this.onShowResults === "function") {
        window.setTimeout(() => this.onShowResults(this.level, results), 700);
      }
    }

    return true;
  }

  /**
   * Calculate score (time, switch efficiency, wind management) and 1–3 star rating.
   * @returns {{level: number, score: number, stars: number, timeSec: number, switches: number, calmLocks: number, totalTargets: number}}
   */
  calculateLevelResults() {
    const baseScore = 500;
    const timeBonus = Math.max(0, Math.round(500 - this.levelElapsed * 6));
    const switchPenalty = Math.max(0, (this.mirrorSwitches - 2) * 35);
    const efficiencyBonus = Math.max(0, 300 - switchPenalty);
    const windBonus = this.calmLocks * 200;

    const score = baseScore + timeBonus + efficiencyBonus + windBonus;
    const stars = score >= 1250 ? 3 : score >= 900 ? 2 : 1;

    return {
      level: this.level,
      score,
      stars,
      timeSec: this.levelElapsed,
      switches: this.mirrorSwitches,
      calmLocks: this.calmLocks,
      totalTargets: this.targets ? this.targets.length : 1,
    };
  }

  /**
   * Return the number of locked objectives and total targets.
   * @returns {{completed: number, total: number}}
   */
  getObjectiveProgress() {
    const total = this.targets ? this.targets.length : 0;
    const completed = this.targets
      ? this.targets.filter((t) => t.isLocked).length
      : 0;
    return { completed, total };
  }

  /**
   * Switch active control to the next theodolite (or a specific index).
   * @param {number} [index]
   */
  switchTheodolite(index) {
    if (!this.theodolites || this.theodolites.length === 0) return;
    if (typeof index === "number") {
      this.activeTheodoliteIndex = Math.max(
        0,
        Math.min(this.theodolites.length - 1, index)
      );
    } else {
      this.activeTheodoliteIndex =
        (this.activeTheodoliteIndex + 1) % this.theodolites.length;
    }

    this.theodolites.forEach((inst, i) => {
      inst.isActive = i === this.activeTheodoliteIndex;
    });
  }

  /**
   * Aim the active theodolite at a point in logical canvas coordinates.
   * @param {number} x
   * @param {number} y
   */
  aimActiveTheodoliteAt(x, y) {
    const active = this.getActiveTheodolite();
    if (active) {
      active.aimAt(x, y);
    }
  }

  /**
   * Start or resume the game loop.
   */
  start() {
    if (this.state === GameConfig.STATES.RUNNING) return;

    this.state = GameConfig.STATES.RUNNING;
    this.lastTimestamp = performance.now();
    this._updateHud();
    this.rafId = requestAnimationFrame(this._loop);
  }

  /**
   * Pause the game loop.
   */
  pause() {
    if (this.state !== GameConfig.STATES.RUNNING) return;

    this.state = GameConfig.STATES.PAUSED;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this._updateHud();
  }

  /**
   * Toggle between running and paused states.
   */
  togglePause() {
    if (this.state === GameConfig.STATES.RUNNING) {
      this.pause();
    } else {
      this.start();
    }
  }

  /**
   * Load a level and reset the scene.
   * @param {number} level
   */
  loadLevel(level) {
    this.level = level;
    this.reset();
  }

  /**
   * Apply updated settings from the menu.
   * @param {object} settings
   */
  applySettings(settings) {
    if (typeof settings.showGrid === "boolean") {
      this.renderer.showGrid = settings.showGrid;
      if (this.state !== GameConfig.STATES.RUNNING) {
        this.render();
      }
    }
    if (typeof settings.sensitivity === "number" && this.theodolites) {
      this.theodolites.forEach((inst) => {
        inst.sensitivity = settings.sensitivity;
      });
    }
    if (typeof settings.showGuide === "boolean") {
      this.showGuide = settings.showGuide;
    }
    if (this.audio) {
      this.audio.applySettings(settings);
    }
  }

  /**
   * Reset the scene and restart the loop.
   */
  reset() {
    this.pause();
    this.initScene();
    this.start();
  }

  /**
   * Return the total number of entities across all groups.
   * @returns {number}
   */
  getEntityCount() {
    return Object.values(this.groups).reduce(
      (sum, group) => sum + group.count,
      0
    );
  }

  /**
   * Main frame tick.
   * @param {number} timestamp
   */
  _tick(timestamp) {
    if (this.state !== GameConfig.STATES.RUNNING) return;

    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    const dt = Math.min(Math.max(rawDt, 0), GameConfig.MAX_DELTA_TIME);
    this.lastTimestamp = timestamp;

    this._updateFps(rawDt);
    this.update(dt);
    this.render();

    this.rafId = requestAnimationFrame(this._loop);
  }

  /**
   * Update all GameGroups and continuous player input.
   * @param {number} dt Delta time in seconds.
   */
  update(dt) {
    this.levelElapsed += dt;
    if (this.windSystem) {
      this.windSystem.update(dt);
    }
    if (this.inputController) {
      this.inputController.update(dt);
    }
    if (this.environment) {
      this.environment.update(dt, this.windSystem);
    }
    if (this.cableSystem) {
      this.cableSystem.update(dt, this.windSystem);
    }
    if (this.gondolas) {
      this.gondolas.forEach((g) => g.update(dt, this.windSystem));
    }
    if (this.theodolites) {
      this.theodolites.forEach((inst) => inst.update(dt, this.windSystem));
    }
    if (this.mirrors) {
      this.mirrors.forEach((m) => m.update(dt));
    }
    if (this.targets) {
      this.targets.forEach((t) => t.update(dt));
    }
    if (this.laserBeam) {
      this.laserBeam.update(dt);
    }
    this.groups.ui.update(dt);
    this._updateAngleHud();
  }

  _updateAngleHud() {
    const active = this.getActiveTheodolite();
    if (!active) return;

    if (this.hud.instrumentEl) {
      this.hud.instrumentEl.textContent = active.id;
    }
    if (this.hud.azimuthEl) {
      this.hud.azimuthEl.textContent = `${active.azimuth.toFixed(1).padStart(5, "0")}°`;
    }
    if (this.hud.elevationEl) {
      const sign = active.elevation >= 0 ? "+" : "";
      this.hud.elevationEl.textContent = `${sign}${active.elevation.toFixed(1)}°`;
    }
    if (this.hud.objectivesEl) {
      const { completed, total } = this.getObjectiveProgress();
      this.hud.objectivesEl.textContent = `${completed} / ${total}`;
    }
    if (this.windSystem && this.hud.windEl) {
      this.hud.windEl.textContent = this.windSystem.getTelemetryLabel();
    }
    if (this.windSystem && this.hud.stabilityEl) {
      const stab = this.windSystem.stability;
      const color =
        stab >= 70 ? "#4ade80" : stab >= 45 ? "#fbbf24" : "#fb7185";
      this.hud.stabilityEl.textContent = `${stab}%`;
      this.hud.stabilityEl.style.color = color;

      const bar = document.getElementById("hud-stability-bar");
      if (bar) {
        bar.style.width = `${stab}%`;
        bar.style.backgroundColor = color;
      }
    }
  }

  /**
   * Render all GameGroups and locked viaduct connections via the Renderer.
   */
  render() {
    this.renderer.renderGroups(Object.values(this.groups));

    // Render locked viaduct connection beams persistently in gold
    if (this.lockedConnections && this.lockedConnections.length > 0) {
      const ctx = this.renderer.ctx;
      ctx.save();
      ctx.lineCap = "round";
      for (const conn of this.lockedConnections) {
        for (const seg of conn.segments) {
          ctx.strokeStyle = "rgba(245, 158, 11, 0.35)";
          ctx.lineWidth = 9;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();

          ctx.strokeStyle = "#fcd34d";
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Phase 11–15: Tutorial / survey guide banner (controlled by Settings toggle)
    if (this.levelConfig && this.levelConfig.tutorial && this.showGuide !== false) {
      this._renderTutorialBanner(this.renderer.ctx);
    }
  }

  _renderTutorialBanner(ctx) {
    const { completed, total } = this.getObjectiveProgress();
    const isHit = this.targets && this.targets.some((t) => t.isHit && !t.isLocked);
    const steps = (this.levelConfig && this.levelConfig.tutorialSteps) || {
      default: "Level 1: Move mouse or press Arrow keys to aim TH-01 at BEACON-A",
      aligned: "Target Aligned! Press SPACE (or Enter) to lock the viaduct connection",
      complete: "Viaduct Locked! Level 1 Complete — press Menu to try Level 2",
    };

    let msg = steps.default;
    let accent = "#38bdf8";

    const isCalm = this.windSystem && this.windSystem.isCalmWindow();
    if (completed >= total && total > 0) {
      msg = steps.complete;
      accent = "#fcd34d";
    } else if (isHit) {
      msg = isCalm && this.levelConfig.crosswindChallenge
        ? "CALM WINDOW + ALIGNED! Press SPACE to lock with precision bonus"
        : steps.aligned;
      accent = "#4ade80";
    } else if (this.levelConfig.crosswindChallenge && isCalm) {
      msg = "CALM WINDOW OPEN — Stability high! Align & lock now";
      accent = "#4ade80";
    }

    const bx = GameConfig.WIDTH / 2;
    const by = GameConfig.HEIGHT - 36;
    const bw = 560;
    const bh = 36;

    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx - bw / 2, by - bh / 2, bw, bh, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "600 13.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(msg, bx, by);
    ctx.restore();
  }

  _updateFps(rawDt) {
    this.frameCount += 1;
    this.fpsTimer += rawDt;

    if (this.fpsTimer >= 0.5) {
      this.currentFps = Math.round(this.frameCount / this.fpsTimer);
      this.frameCount = 0;
      this.fpsTimer = 0;
      this._updateHud();
    }
  }

  _updateHud() {
    if (this.hud.levelEl) {
      this.hud.levelEl.textContent = String(this.level);
    }
    if (this.hud.stateEl) {
      this.hud.stateEl.textContent =
        this.state.charAt(0).toUpperCase() + this.state.slice(1);
    }
    if (this.hud.fpsEl) {
      this.hud.fpsEl.textContent = String(this.currentFps);
    }
    if (this.hud.entitiesEl) {
      this.hud.entitiesEl.textContent = String(this.getEntityCount());
    }
  }
}
