/**
 * Phase 3: Alpine Mountain Environment & Cableway System.
 * Provides layered sky, sun glow, drifting clouds, mountain ridges, cliffs,
 * valleys, atmospheric depth haze, subtle snow/mist particles, cable towers,
 * and catenary suspension cables.
 */

const ALPINE_THEMES = {
  1: {
    name: "Valley Crossing",
    skyTop: "#1e3a5f",
    skyMid: "#3b6e9c",
    skyBottom: "#9bc4de",
    sunColor: "rgba(255, 244, 214, 0.92)",
    sunGlow: "rgba(255, 224, 150, 0.28)",
    sunX: 0.76,
    sunY: 0.22,
    ridgeFar: "#6c8ea8",
    ridgeMid: "#4d6d87",
    ridgeNear: "#2c465e",
    cliffLight: "#53697a",
    cliffDark: "#243442",
    snowColor: "#e6f0f8",
    snowShadow: "#b9cfe0",
    valleyColor: "#1d3542",
    treeColor: "#132933",
    hazeColor: "rgba(182, 212, 232, 0.24)",
    mistParticles: 28,
  },
  2: {
    name: "Alpine Ridge",
    skyTop: "#273759",
    skyMid: "#6b5b7b",
    skyBottom: "#e8b48c",
    sunColor: "rgba(255, 235, 196, 0.95)",
    sunGlow: "rgba(255, 180, 120, 0.3)",
    sunX: 0.24,
    sunY: 0.28,
    ridgeFar: "#7d7791",
    ridgeMid: "#5b556e",
    ridgeNear: "#37374d",
    cliffLight: "#6f6068",
    cliffDark: "#2d2a38",
    snowColor: "#f7e9e0",
    snowShadow: "#c9b6b8",
    valleyColor: "#262836",
    treeColor: "#1a1f2b",
    hazeColor: "rgba(235, 195, 165, 0.22)",
    mistParticles: 24,
  },
  3: {
    name: "Misty Gorge",
    skyTop: "#1f2e38",
    skyMid: "#3e5563",
    skyBottom: "#8fa6b0",
    sunColor: "rgba(226, 240, 245, 0.8)",
    sunGlow: "rgba(176, 204, 214, 0.22)",
    sunX: 0.52,
    sunY: 0.18,
    ridgeFar: "#647a85",
    ridgeMid: "#475c66",
    ridgeNear: "#283840",
    cliffLight: "#4c5c63",
    cliffDark: "#1d282e",
    snowColor: "#d9e4e8",
    snowShadow: "#a1b3ba",
    valleyColor: "#1b272c",
    treeColor: "#121d21",
    hazeColor: "rgba(170, 195, 204, 0.36)",
    mistParticles: 48,
  },
  4: {
    name: "High Peak Observatory",
    skyTop: "#0f1c36",
    skyMid: "#1f3c66",
    skyBottom: "#5c85ab",
    sunColor: "rgba(240, 248, 255, 0.9)",
    sunGlow: "rgba(140, 195, 255, 0.26)",
    sunX: 0.72,
    sunY: 0.16,
    ridgeFar: "#466282",
    ridgeMid: "#2e4663",
    ridgeNear: "#1b2d42",
    cliffLight: "#41546b",
    cliffDark: "#162130",
    snowColor: "#e8f2fc",
    snowShadow: "#9ab5d1",
    valleyColor: "#112030",
    treeColor: "#0b1621",
    hazeColor: "rgba(130, 175, 215, 0.2)",
    mistParticles: 40,
  },
  5: {
    name: "Final Mountain Network",
    skyTop: "#13142e",
    skyMid: "#3b2c59",
    skyBottom: "#c47d64",
    sunColor: "rgba(255, 224, 178, 0.95)",
    sunGlow: "rgba(255, 160, 100, 0.34)",
    sunX: 0.5,
    sunY: 0.26,
    ridgeFar: "#564b73",
    ridgeMid: "#383457",
    ridgeNear: "#20223b",
    cliffLight: "#594b5e",
    cliffDark: "#1c1a29",
    snowColor: "#f2e8e4",
    snowShadow: "#a89bb0",
    valleyColor: "#141626",
    treeColor: "#0c0e1a",
    hazeColor: "rgba(215, 165, 150, 0.24)",
    mistParticles: 46,
  },
};

class AlpineEnvironment extends Entity {
  /**
   * @param {number} width Logical canvas width.
   * @param {number} height Logical canvas height.
   * @param {number} [level=1] Active level ID (1–4) for theme selection.
   */
  constructor(width = GameConfig.WIDTH, height = GameConfig.HEIGHT, level = 1) {
    super({ x: 0, y: 0, width, height, id: "alpine-environment" });
    this.setLevel(level);
    this.clouds = this._createClouds();
    this.particles = this._createParticles();
    this.time = 0;
  }

  setLevel(level) {
    this.level = level;
    this.theme = ALPINE_THEMES[level] || ALPINE_THEMES[1];
    this.particles = this._createParticles();
  }

  _createClouds() {
    const specs = [
      { x: 140, y: 110, scale: 1.0, speed: 9, alpha: 0.55 },
      { x: 480, y: 80, scale: 1.25, speed: 6, alpha: 0.48 },
      { x: 860, y: 135, scale: 0.9, speed: 12, alpha: 0.6 },
      { x: 1120, y: 92, scale: 1.15, speed: 7, alpha: 0.45 },
      { x: 310, y: 185, scale: 0.75, speed: 14, alpha: 0.35 },
      { x: 960, y: 205, scale: 0.85, speed: 10, alpha: 0.32 },
    ];
    return specs.map((s) => ({ ...s }));
  }

  _createParticles() {
    const count = (this.theme && this.theme.mistParticles) || 28;
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1 + Math.random() * 2.2,
        vx: 8 + Math.random() * 14,
        vy: 6 + Math.random() * 12,
        alpha: 0.15 + Math.random() * 0.35,
      });
    }
    return list;
  }

  update(dt, wind = null) {
    this.time += dt;
    const windBoost = wind ? wind.signedSpeed * 1.6 : 0;

    // Drift clouds gently with wind direction & speed
    for (const cloud of this.clouds) {
      cloud.x += (cloud.speed + windBoost * 0.45) * dt;
      if (cloud.x - 160 * cloud.scale > this.width) {
        cloud.x = -160 * cloud.scale;
      } else if (cloud.x + 160 * cloud.scale < 0) {
        cloud.x = this.width + 160 * cloud.scale;
      }
    }

    // Drift atmospheric snow/mist particles with crosswind
    for (const p of this.particles) {
      p.x += (p.vx + windBoost * 2.1) * dt;
      p.y += p.vy * dt;
      if (p.x > this.width + 10) p.x = -10;
      else if (p.x < -10) p.x = this.width + 10;
      if (p.y > this.height + 10) p.y = -10;
    }
  }

  render(ctx) {
    const { width: w, height: h, theme } = this;

    // 1. Sky gradient
    this._drawSky(ctx, w, h, theme);

    // 2. Sun & atmospheric bloom
    this._drawSun(ctx, w, h, theme);

    // 3. Drifting clouds
    for (const cloud of this.clouds) {
      this._drawCloud(ctx, cloud);
    }

    // 4. Far mountain range + atmospheric haze
    this._drawRidge(
      ctx,
      [
        [0, 420],
        [130, 320],
        [240, 365],
        [390, 255],
        [520, 330],
        [670, 240],
        [820, 315],
        [980, 220],
        [1130, 295],
        [1280, 255],
      ],
      theme.ridgeFar,
      theme.snowColor,
      theme.snowShadow,
      305,
      h
    );
    this._drawHazeBand(ctx, w, h, 310, 460, theme.hazeColor);

    // 5. Mid mountain ridges & valley basin
    this._drawRidge(
      ctx,
      [
        [0, 470],
        [160, 360],
        [320, 445],
        [490, 375],
        [640, 490],
        [800, 385],
        [950, 340],
        [1100, 415],
        [1280, 365],
      ],
      theme.ridgeMid,
      theme.snowColor,
      theme.snowShadow,
      380,
      h
    );
    this._drawHazeBand(ctx, w, h, 420, 560, theme.hazeColor);

    // 6. Left & right cliff promontories framing the valley
    this._drawCliffs(ctx, w, h, theme);

    // 7. Foreground valley floor & pine treeline
    this._drawValley(ctx, w, h, theme);

    // 8. Subtle drifting snow / mist particles
    this._drawParticles(ctx);
  }

  _drawSky(ctx, w, h, theme) {
    const grad = ctx.createLinearGradient(0, 0, 0, h * 0.78);
    grad.addColorStop(0, theme.skyTop);
    grad.addColorStop(0.55, theme.skyMid);
    grad.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  _drawSun(ctx, w, h, theme) {
    const sx = w * theme.sunX;
    const sy = h * theme.sunY;

    // Outer atmospheric glow
    const glow = ctx.createRadialGradient(sx, sy, 12, sx, sy, 220);
    glow.addColorStop(0, theme.sunGlow);
    glow.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, sy, 220, 0, Math.PI * 2);
    ctx.fill();

    // Sun disc
    ctx.fillStyle = theme.sunColor;
    ctx.beginPath();
    ctx.arc(sx, sy, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawCloud(ctx, cloud) {
    ctx.save();
    ctx.translate(cloud.x, cloud.y);
    ctx.scale(cloud.scale, cloud.scale);
    ctx.fillStyle = `rgba(241, 248, 255, ${cloud.alpha})`;

    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.arc(28, -8, 34, 0, Math.PI * 2);
    ctx.arc(62, -2, 26, 0, Math.PI * 2);
    ctx.arc(84, 8, 18, 0, Math.PI * 2);
    ctx.arc(-26, 10, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawRidge(ctx, points, baseColor, snowColor, snowShadow, snowLineY, h) {
    // Base mountain silhouette
    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.moveTo(points[0][0], h);
    for (let i = 0; i < points.length; i++) {
      ctx.lineTo(points[i][0], points[i][1]);
    }
    ctx.lineTo(points[points.length - 1][0], h);
    ctx.closePath();
    ctx.fill();

    // Snowcaps on peaks above snowLineY
    for (let i = 1; i < points.length - 1; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const next = points[i + 1];

      const isPeak = curr[1] < prev[1] && curr[1] < next[1] && curr[1] < snowLineY;
      if (!isPeak) continue;

      const leftT = 0.42;
      const rightT = 0.46;
      const lx = curr[0] + (prev[0] - curr[0]) * leftT;
      const ly = curr[1] + (prev[1] - curr[1]) * leftT;
      const rx = curr[0] + (next[0] - curr[0]) * rightT;
      const ry = curr[1] + (next[1] - curr[1]) * rightT;

      // Sunlit side of snowcap
      ctx.fillStyle = snowColor;
      ctx.beginPath();
      ctx.moveTo(curr[0], curr[1]);
      ctx.lineTo(rx, ry);
      ctx.lineTo(curr[0] + (rx - curr[0]) * 0.35, curr[1] + (ry - curr[1]) * 0.72);
      ctx.lineTo(curr[0], curr[1] + (ly - curr[1]) * 0.55);
      ctx.closePath();
      ctx.fill();

      // Shaded side of snowcap
      ctx.fillStyle = snowShadow;
      ctx.beginPath();
      ctx.moveTo(curr[0], curr[1]);
      ctx.lineTo(lx, ly);
      ctx.lineTo(curr[0], curr[1] + (ly - curr[1]) * 0.55);
      ctx.closePath();
      ctx.fill();
    }
  }

  _drawCliffs(ctx, w, h, theme) {
    // Left cliff mass
    ctx.fillStyle = theme.cliffDark;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, 440);
    ctx.lineTo(95, 455);
    ctx.lineTo(175, 490);
    ctx.lineTo(255, 530);
    ctx.lineTo(310, 620);
    ctx.lineTo(340, h);
    ctx.closePath();
    ctx.fill();

    // Left cliff sunlit facet
    ctx.fillStyle = theme.cliffLight;
    ctx.beginPath();
    ctx.moveTo(95, 455);
    ctx.lineTo(175, 490);
    ctx.lineTo(205, 560);
    ctx.lineTo(140, 600);
    ctx.lineTo(65, 540);
    ctx.closePath();
    ctx.fill();

    // Right cliff mass
    ctx.fillStyle = theme.cliffDark;
    ctx.beginPath();
    ctx.moveTo(w, h);
    ctx.lineTo(w, 405);
    ctx.lineTo(1165, 420);
    ctx.lineTo(1070, 465);
    ctx.lineTo(990, 520);
    ctx.lineTo(935, 635);
    ctx.lineTo(900, h);
    ctx.closePath();
    ctx.fill();

    // Right cliff sunlit facet
    ctx.fillStyle = theme.cliffLight;
    ctx.beginPath();
    ctx.moveTo(1165, 420);
    ctx.lineTo(1070, 465);
    ctx.lineTo(1025, 535);
    ctx.lineTo(1110, 575);
    ctx.lineTo(1210, 500);
    ctx.closePath();
    ctx.fill();
  }

  _drawValley(ctx, w, h, theme) {
    // Deep valley basin
    ctx.fillStyle = theme.valleyColor;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, 610);
    ctx.quadraticCurveTo(w * 0.25, 645, w * 0.5, 630);
    ctx.quadraticCurveTo(w * 0.78, 612, w, 585);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Pine treeline along the valley edge
    ctx.fillStyle = theme.treeColor;
    for (let x = 18; x < w; x += 28) {
      const groundY = 618 + Math.sin(x * 0.008) * 14;
      const treeH = 22 + ((x * 17) % 18);
      ctx.beginPath();
      ctx.moveTo(x, groundY - treeH);
      ctx.lineTo(x - 10, groundY + 12);
      ctx.lineTo(x + 10, groundY + 12);
      ctx.closePath();
      ctx.fill();
    }
  }

  _drawHazeBand(ctx, w, _h, yTop, yBottom, color) {
    const grad = ctx.createLinearGradient(0, yTop, 0, yBottom);
    grad.addColorStop(0, "rgba(255, 255, 255, 0)");
    grad.addColorStop(0.5, color);
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, yTop, w, yBottom - yTop);
  }

  _drawParticles(ctx) {
    for (const p of this.particles) {
      ctx.fillStyle = `rgba(241, 248, 255, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * Steel lattice cable towers and sagging suspension cables spanning the valley.
 */
class CableSystem extends Entity {
  constructor() {
    super({ id: "cable-system" });

    // Tower anchor coordinates matching the left and right cliff tops
    this.towers = [
      { x: 155, baseY: 492, height: 150, topWidth: 16, baseWidth: 34 },
      { x: 1110, baseY: 448, height: 162, topWidth: 18, baseWidth: 38 },
    ];

    this.baseCableSag = 92;
    this.cableSag = 92;
    this.pulleyAngle = 0;
  }

  /**
   * Compute a point along the main suspension cable using a quadratic curve.
   * @param {number} t Progress from 0 (left tower) to 1 (right tower).
   * @returns {{x: number, y: number}}
   */
  getPointAt(t) {
    const left = this.towers[0];
    const right = this.towers[1];

    const x0 = left.x;
    const y0 = left.baseY - left.height + 16;
    const x2 = right.x;
    const y2 = right.baseY - right.height + 16;

    const cx = (x0 + x2) * 0.5;
    const cy = (y0 + y2) * 0.5 + this.cableSag;

    const inv = 1 - t;
    return {
      x: inv * inv * x0 + 2 * inv * t * cx + t * t * x2,
      y: inv * inv * y0 + 2 * inv * t * cy + t * t * y2,
    };
  }

  update(dt, wind = null) {
    this.pulleyAngle += dt * 1.4;
    if (wind) {
      this.cableSag = this.baseCableSag + wind.swayOffset * 0.9;
    }
  }

  render(ctx) {
    const left = this.towers[0];
    const right = this.towers[1];

    // Draw anchor cables leading off-screen behind towers
    ctx.strokeStyle = "rgba(30, 41, 59, 0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, left.baseY - left.height + 42);
    ctx.lineTo(left.x, left.baseY - left.height + 16);
    ctx.moveTo(right.x, right.baseY - right.height + 16);
    ctx.lineTo(GameConfig.WIDTH, right.baseY - right.height + 36);
    ctx.stroke();

    // Draw main catenary suspension cable
    const x0 = left.x;
    const y0 = left.baseY - left.height + 16;
    const x2 = right.x;
    const y2 = right.baseY - right.height + 16;
    const cx = (x0 + x2) * 0.5;
    const cy = (y0 + y2) * 0.5 + this.cableSag;

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.stroke();

    // Highlight sheen on top edge of suspension cable
    ctx.strokeStyle = "rgba(226, 232, 240, 0.4)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, y0 - 1);
    ctx.quadraticCurveTo(cx, cy - 1, x2, y2 - 1);
    ctx.stroke();

    // Secondary haul line slightly below main cable
    ctx.strokeStyle = "rgba(51, 65, 85, 0.78)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x0, y0 + 14);
    ctx.quadraticCurveTo(cx, cy + 16, x2, y2 + 14);
    ctx.stroke();

    // Draw both lattice towers
    for (const tower of this.towers) {
      this._drawTower(ctx, tower);
    }
  }

  _drawTower(ctx, tower) {
    const { x, baseY, height, topWidth, baseWidth } = tower;
    const topY = baseY - height;

    // Concrete foundation pier
    ctx.fillStyle = "#475569";
    ctx.fillRect(x - baseWidth * 0.62, baseY - 6, baseWidth * 1.24, 18);

    // Outer steel legs
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - baseWidth / 2, baseY);
    ctx.lineTo(x - topWidth / 2, topY);
    ctx.moveTo(x + baseWidth / 2, baseY);
    ctx.lineTo(x + topWidth / 2, topY);
    ctx.stroke();

    // Cross-bracing lattice
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1.8;
    const segments = 5;
    for (let i = 0; i < segments; i++) {
      const t1 = i / segments;
      const t2 = (i + 1) / segments;
      const y1 = baseY - height * t1;
      const y2 = baseY - height * t2;
      const w1 = (baseWidth + (topWidth - baseWidth) * t1) / 2;
      const w2 = (baseWidth + (topWidth - baseWidth) * t2) / 2;

      ctx.beginPath();
      ctx.moveTo(x - w1, y1);
      ctx.lineTo(x + w1, y1);
      ctx.moveTo(x - w1, y1);
      ctx.lineTo(x + w2, y2);
      ctx.moveTo(x + w1, y1);
      ctx.lineTo(x - w2, y2);
      ctx.stroke();
    }

    // Top cross-arm beam
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - topWidth * 1.6, topY + 14);
    ctx.lineTo(x + topWidth * 1.6, topY + 14);
    ctx.stroke();

    // Animated pulley sheaves on cross-arm ends
    const pulleyOffsets = [-topWidth * 1.1, topWidth * 1.1];
    for (const off of pulleyOffsets) {
      const px = x + off;
      const py = topY + 16;

      ctx.fillStyle = "#94a3b8";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotating spoke indicator
      ctx.beginPath();
      ctx.moveTo(
        px + Math.cos(this.pulleyAngle) * 4,
        py + Math.sin(this.pulleyAngle) * 4
      );
      ctx.lineTo(
        px - Math.cos(this.pulleyAngle) * 4,
        py - Math.sin(this.pulleyAngle) * 4
      );
      ctx.stroke();
    }

    // Beacon light at tower apex
    const pulse = 0.55 + Math.sin(this.pulleyAngle * 2) * 0.45;
    ctx.fillStyle = `rgba(245, 158, 11, ${pulse})`;
    ctx.beginPath();
    ctx.arc(x, topY - 4, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
