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

    // Phase 3: Alpine mountain environment (sky, clouds, ridges, cliffs, valley, haze)
    this.environment = new AlpineEnvironment(
      GameConfig.WIDTH,
      GameConfig.HEIGHT,
      this.level
    );
    this.groups.background.add(this.environment);

    // Phase 3: Cable towers and catenary suspension cables
    this.cableSystem = new CableSystem();
    this.groups.world.add(this.cableSystem);

    // Place a centered reticle marker to verify aim alignment over the cableway
    this.groups.ui.add(
      new ReticleMarker(GameConfig.WIDTH / 2, GameConfig.HEIGHT / 2 - 40)
    );

    this._updateHud();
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
   * Update all GameGroups.
   * @param {number} dt Delta time in seconds.
   */
  update(dt) {
    Object.values(this.groups).forEach((group) => group.update(dt));
  }

  /**
   * Render all GameGroups via the Renderer.
   */
  render() {
    this.renderer.renderGroups(Object.values(this.groups));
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
