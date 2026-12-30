/**
 * Base class for all drawable/updatable game entities.
 * Extend this class for gondolas, cables, theodolite sights, targets, etc.
 */
class Entity {
  /**
   * @param {object} [options]
   * @param {number} [options.x=0]
   * @param {number} [options.y=0]
   * @param {number} [options.vx=0]
   * @param {number} [options.vy=0]
   * @param {number} [options.width=0]
   * @param {number} [options.height=0]
   * @param {string} [options.id]
   */
  constructor({
    x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    width = 0,
    height = 0,
    id = "",
  } = {}) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.width = width;
    this.height = height;
    this.active = true;
    this.visible = true;
  }

  /**
   * Update entity state for the current frame.
   * @param {number} dt Delta time in seconds.
   */
  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  /**
   * Render entity onto the 2D canvas context.
   * Override in subclasses.
   * @param {CanvasRenderingContext2D} _ctx
   */
  render(_ctx) {
    // Implemented by subclasses
  }
}
