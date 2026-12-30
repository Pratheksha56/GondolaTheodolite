/**
 * Phase 6: Laser Beam & Ray-Tracing System.
 * Includes reflective mirrors, survey targets, blocking obstacles,
 * straight-line ray casting with mirror reflections, and alignment feedback.
 */

class SurveyTarget extends Entity {
  /**
   * @param {object} options
   * @param {number} options.x
   * @param {number} options.y
   * @param {number} [options.radius=20]
   * @param {string} [options.label="TARGET"]
   */
  constructor({ x, y, radius = 20, label = "TARGET" }) {
    super({ x, y, id: `target-${label}` });
    this.radius = radius;
    this.label = label;
    this.isHit = false;
    this.isLocked = false;
    this.pulse = 0;
  }

  /**
   * Lock this target endpoint as a completed viaduct connection.
   */
  lock() {
    this.isLocked = true;
    this.isHit = true;
  }

  update(dt) {
    this.pulse += dt * (this.isHit || this.isLocked ? 6.0 : 2.0);
  }

  render(ctx) {
    const { x, y, radius } = this;
    const active = this.isHit || this.isLocked;

    // Expanding glow ring when aligned or locked
    if (active) {
      const glowR = radius + 8 + Math.sin(this.pulse) * (this.isLocked ? 3 : 5);
      ctx.strokeStyle = this.isLocked
        ? "rgba(245, 158, 11, 0.85)"
        : "rgba(34, 197, 94, 0.7)";
      ctx.lineWidth = this.isLocked ? 3.5 : 3;
      ctx.beginPath();
      ctx.arc(x, y, glowR, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Concentric target rings
    ctx.fillStyle = this.isLocked
      ? "#451a03"
      : active
        ? "#14532d"
        : "#1e293b";
    ctx.strokeStyle = this.isLocked
      ? "#f59e0b"
      : active
        ? "#22c55e"
        : "#f59e0b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = this.isLocked
      ? "#fcd34d"
      : active
        ? "#4ade80"
        : "#f8fafc";
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.56, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = this.isLocked
      ? "#d97706"
      : active
        ? "#22c55e"
        : "#ef4444";
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Label
    ctx.fillStyle = this.isLocked
      ? "#fcd34d"
      : active
        ? "#4ade80"
        : "#f1f5f9";
    ctx.font = "700 10.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    const statusText = this.isLocked
      ? `${this.label} • LOCKED`
      : this.isHit
        ? `${this.label} • PRESS SPACE`
        : this.label;
    ctx.fillText(statusText, x, y + radius + 16);
  }
}

class ReflectiveMirror extends Entity {
  /**
   * @param {object} options
   * @param {number} options.x Center X
   * @param {number} options.y Center Y
   * @param {number} [options.length=84]
   * @param {number} [options.angleDeg=45] Mirror surface angle in degrees
   * @param {string} [options.label="M-01"]
   */
  constructor({ x, y, length = 84, angleDeg = 45, label = "M-01" }) {
    super({ x, y, id: `mirror-${label}` });
    this.label = label;
    this.length = length;
    this.angleDeg = angleDeg;
    this.targetAngleDeg = angleDeg;
    this.isHit = false;
    this.isHovered = false;
    this.switchOffset = { x: 0, y: 52 };
    this.switchRadius = 15;
  }

  /**
   * Rotate mirror by 45 degrees (smoothly animated in update).
   */
  rotate45() {
    this.targetAngleDeg = (this.targetAngleDeg + 45) % 360;
  }

  /**
   * Check whether a logical point hits the mirror panel or its interactive switch.
   * @param {number} px
   * @param {number} py
   * @returns {boolean}
   */
  containsPoint(px, py) {
    const swX = this.x + this.switchOffset.x;
    const swY = this.y + this.switchOffset.y;
    if (Math.hypot(px - swX, py - swY) <= this.switchRadius + 6) {
      return true;
    }
    return Math.hypot(px - this.x, py - this.y) <= this.length * 0.52;
  }

  getEndpoints() {
    const rad = (this.angleDeg * Math.PI) / 180;
    const half = this.length * 0.5;
    return {
      x1: this.x - Math.cos(rad) * half,
      y1: this.y - Math.sin(rad) * half,
      x2: this.x + Math.cos(rad) * half,
      y2: this.y + Math.sin(rad) * half,
    };
  }

  getNormal() {
    const rad = (this.angleDeg * Math.PI) / 180;
    return { x: -Math.sin(rad), y: Math.cos(rad) };
  }

  update(dt) {
    // Smoothly interpolate toward targetAngleDeg
    let diff = this.targetAngleDeg - this.angleDeg;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;

    if (Math.abs(diff) < 0.25) {
      this.angleDeg = ((this.targetAngleDeg % 360) + 360) % 360;
    } else {
      this.angleDeg =
        ((this.angleDeg + diff * Math.min(1, dt * 12)) % 360 + 360) % 360;
    }
  }

  render(ctx) {
    const { x1, y1, x2, y2 } = this.getEndpoints();
    const normal = this.getNormal();

    // Subtle mounting bracket halo
    ctx.strokeStyle = this.isHit
      ? "rgba(125, 211, 252, 0.35)"
      : "rgba(148, 163, 184, 0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.length * 0.54, 0, Math.PI * 2);
    ctx.stroke();

    // Metallic backing frame
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Reflective glass face
    ctx.strokeStyle = this.isHit ? "#7dd3fc" : "#e2e8f0";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Normal vector tick (visual cue for true angle of incidence)
    ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x + normal.x * 20, this.y + normal.y * 20);
    ctx.stroke();
    ctx.setLineDash([]);

    // Center pivot pin
    ctx.fillStyle = this.isHit ? "#38bdf8" : "#f59e0b";
    ctx.beginPath();
    ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
    ctx.fill();

    // Interactive 45-degree rotation switch below the mirror
    const swX = this.x + this.switchOffset.x;
    const swY = this.y + this.switchOffset.y;
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    ctx.strokeStyle = this.isHit ? "#38bdf8" : "rgba(148, 163, 184, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(swX, swY, this.switchRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "700 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("↻45°", swX, swY + 0.5);

    // Orientation badge
    const displayDeg = `${Math.round(this.targetAngleDeg)
      .toString()
      .padStart(3, "0")}°`;
    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    ctx.beginPath();
    ctx.roundRect(this.x - 44, swY + 19, 88, 18, 5);
    ctx.fill();

    ctx.fillStyle = this.isHit ? "#7dd3fc" : "#cbd5e1";
    ctx.font = "600 10px ui-monospace, SFMono-Regular, monospace";
    ctx.fillText(`${this.label} • ${displayDeg}`, this.x, swY + 28);
    ctx.textBaseline = "alphabetic";
  }
}

class Obstacle extends Entity {
  /**
   * @param {object} options
   * @param {number} options.x Center X
   * @param {number} options.y Center Y
   * @param {number} [options.radius=28]
   */
  constructor({ x, y, radius = 28 }) {
    super({ x, y, id: `obstacle-${Math.round(x)}-${Math.round(y)}` });
    this.radius = radius;
    this.isHit = false;
  }

  render(ctx) {
    const { x, y, radius } = this;

    ctx.fillStyle = this.isHit ? "#451a1a" : "#334155";
    ctx.strokeStyle = this.isHit ? "#f43f5e" : "#1e293b";
    ctx.lineWidth = 2.5;

    // Faceted alpine rock silhouette
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const r = radius * (i % 2 === 0 ? 1.0 : 0.84);
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle warning dot when blocked
    if (this.isHit) {
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

class LaserBeam extends Entity {
  /**
   * @param {object} options
   * @param {Game} options.game Reference to main game for active theodolite and scene objects.
   */
  constructor({ game }) {
    super({ id: "laser-beam" });
    this.game = game;
    this.maxBounces = 6;
    this.maxDistance = 1600;
    this.segments = [];
    this.hitStatus = "none"; // "none" | "target" | "obstacle"
    this.lastImpact = null;
  }

  update(_dt) {
    const theodolite = this.game.getActiveTheodolite();
    const mirrors = this.game.mirrors || [];
    const targets = this.game.targets || [];
    const obstacles = this.game.obstacles || [];
    const gondolas = this.game.gondolas || [];

    // Reset hit flags
    mirrors.forEach((m) => (m.isHit = false));
    targets.forEach((t) => (t.isHit = false));
    obstacles.forEach((o) => (o.isHit = false));
    gondolas.forEach((g) => (g.isHit = false));

    this.segments = [];
    this.hitStatus = "none";
    this.lastImpact = null;

    if (!theodolite) return;

    const aimRad = theodolite.getAimRadians();
    let ox = theodolite.pivotX + Math.cos(aimRad) * 31;
    let oy = theodolite.pivotY + Math.sin(aimRad) * 31;
    let dx = Math.cos(aimRad);
    let dy = Math.sin(aimRad);

    for (let bounce = 0; bounce < this.maxBounces; bounce++) {
      let closestT = this.maxDistance;
      let hitType = "bounds";
      let hitObj = null;
      let hitX = ox + dx * this.maxDistance;
      let hitY = oy + dy * this.maxDistance;

      // 1. Check reflective mirrors (line segment intersection)
      for (const mirror of mirrors) {
        const ep = mirror.getEndpoints();
        const t = this._raySegmentIntersect(ox, oy, dx, dy, ep.x1, ep.y1, ep.x2, ep.y2);
        if (t !== null && t > 1.5 && t < closestT) {
          closestT = t;
          hitType = "mirror";
          hitObj = mirror;
          hitX = ox + dx * t;
          hitY = oy + dy * t;
        }
      }

      // 2. Check survey targets (circle intersection)
      for (const target of targets) {
        const t = this._rayCircleIntersect(ox, oy, dx, dy, target.x, target.y, target.radius);
        if (t !== null && t > 1.5 && t < closestT) {
          closestT = t;
          hitType = "target";
          hitObj = target;
          hitX = ox + dx * t;
          hitY = oy + dy * t;
        }
      }

      // 3. Check blocking obstacles (circle intersection)
      for (const obs of obstacles) {
        const t = this._rayCircleIntersect(ox, oy, dx, dy, obs.x, obs.y, obs.radius * 0.92);
        if (t !== null && t > 1.5 && t < closestT) {
          closestT = t;
          hitType = "obstacle";
          hitObj = obs;
          hitX = ox + dx * t;
          hitY = oy + dy * t;
        }
      }

      // 4. Check moving aerial gondolas (axis-aligned bounding box intersection)
      for (const gondola of gondolas) {
        const box = gondola.getHitBox();
        const t = this._rayRectIntersect(ox, oy, dx, dy, box.x, box.y, box.width, box.height);
        if (t !== null && t > 1.5 && t < closestT) {
          closestT = t;
          hitType = "obstacle";
          hitObj = gondola;
          hitX = ox + dx * t;
          hitY = oy + dy * t;
        }
      }

      this.segments.push({ x1: ox, y1: oy, x2: hitX, y2: hitY });

      if (hitType === "mirror" && hitObj) {
        hitObj.isHit = true;
        const n = hitObj.getNormal();
        const dot = dx * n.x + dy * n.y;
        dx = dx - 2 * dot * n.x;
        dy = dy - 2 * dot * n.y;
        ox = hitX + dx * 1.2;
        oy = hitY + dy * 1.2;
      } else if (hitType === "target" && hitObj) {
        hitObj.isHit = true;
        this.hitStatus = "target";
        this.lastImpact = { x: hitX, y: hitY };
        break;
      } else if (hitType === "obstacle" && hitObj) {
        hitObj.isHit = true;
        this.hitStatus = "obstacle";
        this.lastImpact = { x: hitX, y: hitY };
        break;
      } else {
        break;
      }
    }
  }

  render(ctx) {
    if (this.segments.length === 0) return;

    const palette =
      this.hitStatus === "target"
        ? { glow: "rgba(34, 197, 94, 0.35)", core: "#4ade80" }
        : this.hitStatus === "obstacle"
          ? { glow: "rgba(244, 63, 94, 0.38)", core: "#fb7185" }
          : { glow: "rgba(56, 189, 248, 0.3)", core: "#7dd3fc" };

    ctx.save();
    ctx.lineCap = "round";

    for (const seg of this.segments) {
      // Soft outer laser glow
      ctx.strokeStyle = palette.glow;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      // Bright inner core
      ctx.strokeStyle = palette.core;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
    }

    // Impact spark visual feedback
    if (this.lastImpact) {
      ctx.fillStyle = palette.core;
      ctx.beginPath();
      ctx.arc(this.lastImpact.x, this.lastImpact.y, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(this.lastImpact.x, this.lastImpact.y, 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  _raySegmentIntersect(ox, oy, dx, dy, x1, y1, x2, y2) {
    const sx = x2 - x1;
    const sy = y2 - y1;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-6) return null;

    const qpx = x1 - ox;
    const qpy = y1 - oy;
    const t = (qpx * sy - qpy * sx) / denom;
    const u = (qpx * dy - qpy * dx) / denom;

    if (t >= 0 && u >= 0 && u <= 1) {
      return t;
    }
    return null;
  }

  _rayCircleIntersect(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;

    const sqrtDisc = Math.sqrt(disc);
    const t1 = (-b - sqrtDisc) * 0.5;
    if (t1 >= 0) return t1;
    const t2 = (-b + sqrtDisc) * 0.5;
    return t2 >= 0 ? t2 : null;
  }

  _rayRectIntersect(ox, oy, dx, dy, rx, ry, rw, rh) {
    let tmin = -Infinity;
    let tmax = Infinity;

    if (Math.abs(dx) > 1e-6) {
      const tx1 = (rx - ox) / dx;
      const tx2 = (rx + rw - ox) / dx;
      tmin = Math.max(tmin, Math.min(tx1, tx2));
      tmax = Math.min(tmax, Math.max(tx1, tx2));
    } else if (ox < rx || ox > rx + rw) {
      return null;
    }

    if (Math.abs(dy) > 1e-6) {
      const ty1 = (ry - oy) / dy;
      const ty2 = (ry + rh - oy) / dy;
      tmin = Math.max(tmin, Math.min(ty1, ty2));
      tmax = Math.min(tmax, Math.max(ty1, ty2));
    } else if (oy < ry || oy > ry + rh) {
      return null;
    }

    if (tmax >= Math.max(0, tmin)) {
      return tmin >= 0 ? tmin : tmax;
    }
    return null;
  }
}
