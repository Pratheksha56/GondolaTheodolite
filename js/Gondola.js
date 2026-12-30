/**
 * Phase 10: Moving Aerial Gondola Entity.
 * Travels along the CableSystem curve, sways with crosswind,
 * and blocks laser beams for dynamic route planning.
 */
class Gondola extends Entity {
  /**
   * @param {object} options
   * @param {string} [options.id="G-01"]
   * @param {CableSystem} options.cableSystem
   * @param {number} [options.startT=0.35] Initial parameter on cable (0..1)
   * @param {number} [options.speed=0.055] Travel speed along cable (t per second)
   * @param {number} [options.direction=1] Initial direction (+1 right, -1 left)
   * @param {string} [options.cabinColor="#e11d48"]
   */
  constructor({
    id = "G-01",
    cableSystem,
    startT = 0.35,
    speed = 0.055,
    direction = 1,
    cabinColor = "#e11d48",
  }) {
    const pos = cableSystem.getPointAt(startT);
    super({ x: pos.x, y: pos.y, width: 48, height: 34, id });

    this.cableSystem = cableSystem;
    this.t = startT;
    this.speed = speed;
    this.direction = direction;
    this.minT = 0.08;
    this.maxT = 0.92;
    this.cabinColor = cabinColor;

    this.hangerDrop = 28;
    this.cabinX = pos.x;
    this.cabinY = pos.y + this.hangerDrop;
    this.swayAngle = 0;
    this.swayTime = Math.random() * Math.PI * 2;
    this.isHit = false;
  }

  /**
   * Returns axis-aligned bounding box of the gondola cabin for laser collision.
   * @returns {{x: number, y: number, width: number, height: number}}
   */
  getHitBox() {
    return {
      x: this.cabinX - this.width / 2,
      y: this.cabinY,
      width: this.width,
      height: this.height,
    };
  }

  update(dt, wind = null) {
    this.t += this.speed * this.direction * dt;

    if (this.t >= this.maxT) {
      this.t = this.maxT;
      this.direction = -1;
    } else if (this.t <= this.minT) {
      this.t = this.minT;
      this.direction = 1;
    }

    const pos = this.cableSystem.getPointAt(this.t);
    this.x = pos.x;
    this.y = pos.y;

    const windSpeed = wind ? wind.speed : 2.5;
    this.swayTime += dt * (1.8 + windSpeed * 0.08);
    this.swayAngle = Math.sin(this.swayTime) * (0.04 + windSpeed * 0.008);

    this.cabinX = pos.x + Math.sin(this.swayAngle) * this.hangerDrop;
    this.cabinY = pos.y + Math.cos(this.swayAngle) * this.hangerDrop;
  }

  render(ctx) {
    const cx = this.cabinX;
    const cy = this.cabinY;

    // 1. Cable clamp & dual pulley wheels
    ctx.fillStyle = "#475569";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.4;
    for (const off of [-8, 8]) {
      ctx.beginPath();
      ctx.arc(this.x + off, this.y - 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 2. Suspension hanger arm
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y + 1);
    ctx.lineTo(cx, cy + 2);
    ctx.stroke();

    // 3. Gondola cabin body
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-this.swayAngle * 0.5);

    const w = this.width;
    const h = this.height;

    // Cabin base shell
    ctx.fillStyle = this.isHit ? "#9f1239" : this.cabinColor;
    ctx.strokeStyle = this.isHit ? "#fda4af" : "#0f172a";
    ctx.lineWidth = this.isHit ? 2.5 : 1.6;
    ctx.beginPath();
    ctx.roundRect(-w / 2, 0, w, h, 8);
    ctx.fill();
    ctx.stroke();

    // Metallic roof strip
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 4, -2, w - 8, 5, 3);
    ctx.fill();

    // Panoramic windows
    ctx.fillStyle = "rgba(186, 230, 253, 0.85)";
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 5, 7, 16, 13, 2);
    ctx.roundRect(w / 2 - 21, 7, 16, 13, 2);
    ctx.fill();

    // Center door divider
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.lineTo(0, h - 2);
    ctx.stroke();

    // Subtle ID label
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 8.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(this.id, 0, h - 4);

    ctx.restore();
  }
}
