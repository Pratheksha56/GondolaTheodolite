/**
 * Phase 4: Cable-mounted Theodolite Instrument System.
 * Draws the trolley mount, tribrach/gimbal yoke, graduated circles,
 * rotating optical telescope, sight line, instrument ID, and angle readouts.
 */
class Theodolite extends Entity {
  /**
   * @param {object} options
   * @param {string} options.id Instrument ID (e.g., "TH-01").
   * @param {CableSystem} options.cableSystem Reference cable system for mounting.
   * @param {number} options.cableT Position along cable curve (0..1).
   * @param {boolean} [options.isActive=false] Whether currently controlled.
   */
  constructor({ id, cableSystem, cableT = 0.25, isActive = false }) {
    const mountPos = cableSystem.getPointAt(cableT);
    super({ x: mountPos.x, y: mountPos.y, id });

    this.cableSystem = cableSystem;
    this.cableT = cableT;
    this.isActive = isActive;

    // Aim angles in degrees
    this.azimuth = cableT < 0.5 ? 0 : 180; // Horizontal bearing (0° = right, 180° = left)
    this.elevation = 6; // Vertical pitch (-75°..+75°)

    // Rendered telescope pivot offset below the cable trolley
    this.mountDrop = 46;
    this.pivotX = mountPos.x;
    this.pivotY = mountPos.y + this.mountDrop;
    this.swayTime = Math.random() * Math.PI * 2;
    this.sensitivity = 1.0;

    // Sight line length for visual aiming
    this.sightLength = 260;
  }

  /**
   * Aim the theodolite toward a target point in logical canvas coordinates.
   * @param {number} targetX
   * @param {number} targetY
   */
  aimAt(targetX, targetY) {
    const dx = targetX - this.pivotX;
    const dy = this.pivotY - targetY; // Invert Y so upward is positive elevation
    const dist = Math.hypot(dx, dy);
    if (dist < 4) return;

    // Horizontal azimuth (0° right, 90° down/out, 180° left, normalized 0..360)
    const rawAz = (Math.atan2(-dy, dx) * 180) / Math.PI;
    // Actually compute signed elevation relative to horizontal
    const elevRad = Math.atan2(dy, Math.abs(dx));
    const elevDeg = (elevRad * 180) / Math.PI;

    // Store azimuth as full 360° bearing around horizontal
    let azDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (azDeg < 0) azDeg += 360;

    this.azimuth = azDeg;
    this.elevation = Math.max(-75, Math.min(75, elevDeg));
    this.aimAngleRad = Math.atan2(targetY - this.pivotY, targetX - this.pivotX);
  }

  /**
   * Adjust horizontal (azimuth) and vertical (elevation) angles directly.
   * @param {number} dAz Delta azimuth in degrees.
   * @param {number} dEl Delta elevation in degrees.
   */
  adjustAngles(dAz, dEl) {
    this.azimuth = (this.azimuth + dAz * this.sensitivity + 360) % 360;
    this.elevation = Math.max(
      -75,
      Math.min(75, this.elevation + dEl * this.sensitivity)
    );
    this.aimAngleRad = (-this.azimuth * Math.PI) / 180;
  }

  /**
   * Current world-space angle of the telescope barrel in radians.
   * @returns {number}
   */
  getAimRadians() {
    if (typeof this.aimAngleRad === "number") {
      return this.aimAngleRad;
    }
    return (-this.elevation * Math.PI) / 180 * (this.azimuth > 90 && this.azimuth < 270 ? -1 : 1);
  }

  update(dt, wind = null) {
    const pos = this.cableSystem.getPointAt(this.cableT);
    this.x = pos.x;
    this.y = pos.y;

    // Wind-induced pendulum sway of the suspended mount
    const windSpeed = wind ? wind.speed : 2.5;
    const windDir = wind ? wind.direction : 1;
    this.swayTime += dt * (1.1 + windSpeed * 0.08);
    const swayAmp = 1.6 + windSpeed * 0.42;
    const swayX = Math.sin(this.swayTime) * swayAmp + windDir * windSpeed * 0.16;
    const swayY = Math.abs(Math.sin(this.swayTime * 0.7)) * (windSpeed * 0.08);

    this.pivotX = pos.x + swayX;
    this.pivotY = pos.y + this.mountDrop + swayY;
  }

  render(ctx) {
    const cableX = this.x;
    const cableY = this.y;
    const px = this.pivotX;
    const py = this.pivotY;
    const aimRad = this.getAimRadians();

    // 1. Sight line (drawn behind telescope barrel)
    this._drawSightLine(ctx, px, py, aimRad);

    // 2. Cable-mounted trolley carriage & hanger rod
    this._drawMount(ctx, cableX, cableY, px, py);

    // 3. Graduated horizontal & vertical circles + yoke
    this._drawYokeAndDials(ctx, px, py);

    // 4. Rotating optical telescope barrel
    this._drawTelescope(ctx, px, py, aimRad);

    // 5. Instrument ID & live sight angle readout
    this._drawReadout(ctx, px, py);
  }

  _drawSightLine(ctx, px, py, aimRad) {
    const endX = px + Math.cos(aimRad) * this.sightLength;
    const endY = py + Math.sin(aimRad) * this.sightLength;

    ctx.save();
    ctx.strokeStyle = this.isActive
      ? "rgba(56, 189, 248, 0.72)"
      : "rgba(148, 163, 184, 0.35)";
    ctx.lineWidth = this.isActive ? 1.5 : 1;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(px + Math.cos(aimRad) * 28, py + Math.sin(aimRad) * 28);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small sight-tip reticle if active
    if (this.isActive) {
      ctx.strokeStyle = "rgba(245, 158, 11, 0.85)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(endX, endY, 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawMount(ctx, cableX, cableY, px, py) {
    // Dual trolley rollers gripping the suspension cable
    ctx.fillStyle = "#64748b";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.5;
    for (const off of [-10, 10]) {
      ctx.beginPath();
      ctx.arc(cableX + off, cableY - 2, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Carriage bridge plate
    ctx.fillStyle = "#334155";
    ctx.fillRect(cableX - 16, cableY + 2, 32, 7);

    // Suspension hanger arm down to theodolite tribrach
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cableX, cableY + 9);
    ctx.lineTo(px, py - 18);
    ctx.stroke();

    // Tribrach leveling base plate
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = this.isActive ? "#38bdf8" : "#64748b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(px - 18, py + 12, 36, 7, 3);
    ctx.fill();
    ctx.stroke();

    // Brass leveling screws under tribrach
    ctx.fillStyle = "#d97706";
    for (const off of [-12, 0, 12]) {
      ctx.fillRect(px + off - 2, py + 19, 4, 4);
    }

    // Small spirit bubble level indicator
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(px - 4, py + 14, 8, 2.5);
  }

  _drawYokeAndDials(ctx, px, py) {
    // Vertical U-yoke standards supporting the telescope axle
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px - 13, py + 12);
    ctx.lineTo(px - 13, py - 2);
    ctx.moveTo(px + 13, py + 12);
    ctx.lineTo(px + 13, py - 2);
    ctx.stroke();

    // Graduated vertical circle dial
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(px, py, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Degree tick marks around the dial
    ctx.strokeStyle = "rgba(148, 163, 184, 0.7)";
    ctx.lineWidth = 1;
    for (let deg = 0; deg < 360; deg += 30) {
      const r = (deg * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(px + Math.cos(r) * 10, py + Math.sin(r) * 10);
      ctx.lineTo(px + Math.cos(r) * 13.5, py + Math.sin(r) * 13.5);
      ctx.stroke();
    }
  }

  _drawTelescope(ctx, px, py, aimRad) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(aimRad);

    // Rear eyepiece housing
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-26, -5, 10, 10);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(-28, -3.5, 3, 7);

    // Main optical tube body
    ctx.fillStyle = this.isActive ? "#e2e8f0" : "#cbd5e1";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-17, -7, 38, 14, 2);
    ctx.fill();
    ctx.stroke();

    // Accent stripe & focusing knob
    ctx.fillStyle = this.isActive ? "#0ea5e9" : "#64748b";
    ctx.fillRect(-4, -7, 6, 14);
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.arc(4, -9, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Flared objective lens hood
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(21, -8.5, 9, 17);

    // Objective glass element with blue optical glint
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(29, -6.5, 2.5, 13);

    // Center trunnion pivot bolt
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _drawReadout(ctx, px, py) {
    const labelX = px;
    const labelY = py + 36;
    const boxW = 114;
    const boxH = 44;

    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
    ctx.strokeStyle = this.isActive
      ? "rgba(56, 189, 248, 0.75)"
      : "rgba(148, 163, 184, 0.35)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(labelX - boxW / 2, labelY, boxW, boxH, 6);
    ctx.fill();
    ctx.stroke();

    // Instrument ID header
    ctx.fillStyle = this.isActive ? "#38bdf8" : "#94a3b8";
    ctx.font = "700 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      `${this.id}${this.isActive ? " • ACTIVE" : ""}`,
      labelX,
      labelY + 14
    );

    // Sight angles (Azimuth & Elevation)
    const azText = `${this.azimuth.toFixed(1).padStart(5, "0")}°`;
    const elSign = this.elevation >= 0 ? "+" : "";
    const elText = `${elSign}${this.elevation.toFixed(1)}°`;
    ctx.fillStyle = "#f1f5f9";
    ctx.font = "600 10.5px ui-monospace, SFMono-Regular, monospace";
    ctx.fillText(`AZ ${azText}  EL ${elText}`, labelX, labelY + 32);

    ctx.restore();
  }
}
