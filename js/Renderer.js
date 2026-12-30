/**
 * Manages the HTML5 Canvas element, high-DPI scaling, background drawing,
 * and layered rendering of GameGroup instances.
 */
class Renderer {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {number} logicalWidth
   * @param {number} logicalHeight
   */
  constructor(canvas, logicalWidth = GameConfig.WIDTH, logicalHeight = GameConfig.HEIGHT) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;
    this.dpr = 1;
    this.showGrid = true;

    this.resize();
  }

  /**
   * Configure canvas resolution for crisp rendering on HiDPI/Retina displays
   * while keeping a consistent logical coordinate system.
   */
  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.logicalWidth * this.dpr);
    this.canvas.height = Math.round(this.logicalHeight * this.dpr);

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  /**
   * Clear canvas and draw the base backdrop and reference grid.
   */
  clear() {
    const { ctx, logicalWidth: w, logicalHeight: h } = this;
    const { COLORS } = GameConfig;

    // Sky/backdrop gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, COLORS.BACKGROUND_TOP);
    grad.addColorStop(1, COLORS.BACKGROUND_BOTTOM);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle reference grid
    if (this.showGrid) {
      const gridSize = 64;
      ctx.strokeStyle = COLORS.GRID;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = gridSize; x < w; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = gridSize; y < h; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
    }

    // Horizon reference line
    const horizonY = h * 0.72;
    ctx.strokeStyle = COLORS.HORIZON;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(w, horizonY);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  /**
   * Render a sorted list of GameGroup layers.
   * @param {GameGroup[]} groups
   */
  renderGroups(groups) {
    this.clear();

    const sorted = [...groups].sort((a, b) => a.zIndex - b.zIndex);
    for (let i = 0; i < sorted.length; i++) {
      sorted[i].render(this.ctx);
    }
  }
}
