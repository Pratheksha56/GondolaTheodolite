/**
 * Phase 5: Centralized player input controller.
 * Supports smooth per-frame keyboard aiming (Arrow keys + A/D fine adjustment),
 * mouse-based aiming, and instrument selection.
 */
class InputController {
  /**
   * @param {object} options
   * @param {HTMLCanvasElement} options.canvas
   * @param {Game} options.game
   * @param {function(): boolean} [options.isBlocked] Returns true when input should be ignored (e.g., menu open).
   */
  constructor({ canvas, game, isBlocked = () => false }) {
    this.canvas = canvas;
    this.game = game;
    this.isBlocked = isBlocked;

    this.keys = new Set();

    // Base angular speeds (degrees per second)
    this.coarseSpeed = 52; // Arrow keys
    this.fineSpeed = 12; // A / D fine horizontal adjustment

    this._onKeyDown = (e) => this._handleKeyDown(e);
    this._onKeyUp = (e) => this._handleKeyUp(e);
    this._onMouseMove = (e) => this._handleMouseMove(e);
    this._onClick = (e) => this._handleClick(e);

    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
    this.canvas.addEventListener("mousemove", this._onMouseMove);
    this.canvas.addEventListener("click", this._onClick);
  }

  _handleKeyDown(event) {
    if (
      [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Tab",
        " ",
      ].includes(event.key) &&
      !this.isBlocked()
    ) {
      event.preventDefault();
    }

    if ((event.key === " " || event.key === "Enter") && !this.isBlocked()) {
      const locked = this.game.lockActiveConnection();
      if (!locked && this.game.audio) {
        this.game.audio.playBlockedError();
      }
    }

    this.keys.add(event.key.toLowerCase());
  }

  _handleKeyUp(event) {
    this.keys.delete(event.key.toLowerCase());
  }

  _toLogicalCoords(event) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = GameConfig.WIDTH / rect.width;
    const scaleY = GameConfig.HEIGHT / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  _handleMouseMove(event) {
    if (this.isBlocked() || this.game.state !== GameConfig.STATES.RUNNING) return;
    const { x, y } = this._toLogicalCoords(event);
    this.game.aimActiveTheodoliteAt(x, y);
  }

  _handleClick(event) {
    if (this.isBlocked() || this.game.state !== GameConfig.STATES.RUNNING) return;
    const { x, y } = this._toLogicalCoords(event);

    // Check if the player clicked a mirror panel or its interactive 45° switch
    if (this.game.mirrors) {
      for (const mirror of this.game.mirrors) {
        if (mirror.containsPoint(x, y)) {
          mirror.rotate45();
          if (this.game.audio) {
            this.game.audio.playMirrorSwitch();
          }
          if (typeof this.game.mirrorSwitches === "number") {
            this.game.mirrorSwitches += 1;
          }
          return;
        }
      }
    }

    // Check if the player clicked directly on a theodolite to select it
    if (this.game.theodolites) {
      for (let i = 0; i < this.game.theodolites.length; i++) {
        const inst = this.game.theodolites[i];
        const dist = Math.hypot(x - inst.pivotX, y - inst.pivotY);
        if (dist <= 48) {
          this.game.switchTheodolite(i);
          return;
        }
      }
    }

    // Otherwise aim the active instrument at the clicked point
    this.game.aimActiveTheodoliteAt(x, y);
  }

  /**
   * Apply continuous keyboard aiming for the current frame.
   * Arrow keys control horizontal & vertical aiming; A and D provide fine horizontal adjustment.
   * @param {number} dt Delta time in seconds.
   */
  update(dt) {
    if (this.isBlocked() || this.game.state !== GameConfig.STATES.RUNNING) return;

    const active = this.game.getActiveTheodolite();
    if (!active) return;

    let dAz = 0;
    let dEl = 0;

    // Coarse horizontal aiming (Arrow Left / Right)
    if (this.keys.has("arrowleft")) dAz += this.coarseSpeed * dt;
    if (this.keys.has("arrowright")) dAz -= this.coarseSpeed * dt;

    // Coarse vertical aiming (Arrow Up / Down)
    if (this.keys.has("arrowup")) dEl += this.coarseSpeed * dt;
    if (this.keys.has("arrowdown")) dEl -= this.coarseSpeed * dt;

    // Fine horizontal adjustments (A / D)
    if (this.keys.has("a")) dAz += this.fineSpeed * dt;
    if (this.keys.has("d")) dAz -= this.fineSpeed * dt;

    if (dAz !== 0 || dEl !== 0) {
      active.adjustAngles(dAz, dEl);
    }
  }
}
