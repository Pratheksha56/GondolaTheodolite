/**
 * Reusable container for managing, updating, and rendering a group of entities.
 * Supports layered organization (e.g., background, world, foreground, ui).
 */
class GameGroup {
  /**
   * @param {string} name Identifier for this group/layer.
   * @param {number} [zIndex=0] Draw order (lower renders first).
   */
  constructor(name, zIndex = 0) {
    this.name = name;
    this.zIndex = zIndex;
    this.entities = [];
    this.active = true;
    this.visible = true;
  }

  /**
   * Add an entity to this group.
   * @param {Entity} entity
   * @returns {Entity} The added entity.
   */
  add(entity) {
    this.entities.push(entity);
    return entity;
  }

  /**
   * Remove a specific entity from this group.
   * @param {Entity} entity
   */
  remove(entity) {
    const index = this.entities.indexOf(entity);
    if (index !== -1) {
      this.entities.splice(index, 1);
    }
  }

  /**
   * Remove all entities from this group.
   */
  clear() {
    this.entities.length = 0;
  }

  /**
   * Number of entities currently in this group.
   * @returns {number}
   */
  get count() {
    return this.entities.length;
  }

  /**
   * Update all active entities in this group.
   * @param {number} dt Delta time in seconds.
   */
  update(dt) {
    if (!this.active) return;

    for (let i = 0; i < this.entities.length; i++) {
      const entity = this.entities[i];
      if (entity.active) {
        entity.update(dt);
      }
    }

    // Prune inactive entities marked for removal
    this.entities = this.entities.filter((entity) => entity.active);
  }

  /**
   * Render all visible entities in this group.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    if (!this.visible) return;

    for (let i = 0; i < this.entities.length; i++) {
      const entity = this.entities[i];
      if (entity.visible) {
        ctx.save();
        entity.render(ctx);
        ctx.restore();
      }
    }
  }
}
