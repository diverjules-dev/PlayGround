/* FIREWORK-ER — shared math helpers and animated Gala-night backdrop */
(function () {
  'use strict';
  const FW = (window.FW = window.FW || {});
  const TAU = Math.PI * 2;

  /* ---------------------------------------------------------------- utils */
  const colorCache = {};
  const U = {
    TAU: TAU,
    clamp: function (v, a, b) { return v < a ? a : v > b ? b : v; },
    lerp: function (a, b, t) { return a + (b - a) * t; },
    rand: function (a, b) { return a + Math.random() * (b - a); },
    randInt: function (a, b) { return Math.floor(a + Math.random() * (b - a + 1)); },
    pick: function (arr) { return arr[Math.floor(Math.random() * arr.length)]; },
    dist: function (x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1; return Math.sqrt(dx * dx + dy * dy); },
    angDiff: function (a, b) { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; },
    easeOut: function (t) { return 1 - (1 - t) * (1 - t); },
    easeOutCubic: function (t) { const u = 1 - t; return 1 - u * u * u; },
    hexToRgb: function (hex) {
      if (colorCache[hex]) return colorCache[hex];
      let h = String(hex || '#ffffff').replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      const n = parseInt(h, 16);
      const out = { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
      out.str = out.r + ',' + out.g + ',' + out.b;
      colorCache[hex] = out;
      return out;
    },
    rgba: function (hex, a) {
      const c = U.hexToRgb(hex);
      return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a + ')';
    },
    mix: function (hexA, hexB, t) {
      const a = U.hexToRgb(hexA), b = U.hexToRgb(hexB);
      const r = Math.round(a.r + (b.r - a.r) * t);
      const g = Math.round(a.g + (b.g - a.g) * t);
      const bl = Math.round(a.b + (b.b - a.b) * t);
      return 'rgb(' + r + ',' + g + ',' + bl + ')';
    },
    shade: function (hex, amt) {
      const c = U.hexToRgb(hex);
      const target = amt < 0 ? 0 : 255;
      const k = Math.abs(amt);
      const r = Math.round(c.r + (target - c.r) * k);
      const g = Math.round(c.g + (target - c.g) * k);
      const b = Math.round(c.b + (target - c.b) * k);
      return 'rgb(' + r + ',' + g + ',' + b + ')';
    },
    rr: function (ctx, x, y, w, h, r) {
      const rad = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      ctx.lineTo(x + rad, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
      ctx.closePath();
    }
  };
  FW.U = U;

  /* ------------------------------------------------------- Sky-show scene */
  const PALETTES = [
    ['#ffd257', '#ff8a3c', '#fff3c4'],
    ['#ff4f9a', '#ffd257', '#fff3ff'],
    ['#3cf6ff', '#8f7bff', '#ffffff'],
    ['#b8ff45', '#ffd257', '#ffffff'],
    ['#b06bff', '#ff4f9a', '#3cf6ff'],
    ['#ff5a3c', '#ffe14a', '#ffffff']
  ];

  function SkyShow() {
    this.W = 0; this.H = 0; this.horizon = 0;
    this.stars = [];
    this.glints = [];
    this.shells = [];
    this.queue = [];
    this.flashes = [];
    this.parts = [];
    for (let i = 0; i < 760; i++) this.parts.push({ life: 0, x: 0, y: 0, vx: 0, vy: 0, size: 1, color: '#fff', gravity: 40, drag: 0.8, twinkle: 0, seed: 0, kind: 0 });
    this.pcursor = 0;
    this.timer = 0.05;
    this.time = 0;
    this.primed = false;
  }

  SkyShow.prototype.resize = function (W, H) {
    if (W === this.W && H === this.H) return;
    this.W = W; this.H = H;
    this.horizon = Math.round(H * 0.8);
    this.stars = [];
    const count = Math.round(Math.min(170, (W * H) / 7500));
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random() * W, y: Math.random() * this.horizon * 0.88,
        r: U.rand(0.5, 1.7), base: U.rand(0.22, 0.86), phase: Math.random() * TAU, speed: U.rand(0.5, 1.8),
        c: Math.random() < 0.18 ? '#bfe6ff' : Math.random() < 0.12 ? '#ffe3b0' : '#ffffff'
      });
    }
    this.glints = [];
    for (let i = 0; i < 26; i++) {
      this.glints.push({
        x: Math.random() * W, y: this.horizon + U.rand(6, H - this.horizon - 10),
        w: U.rand(20, 120), phase: Math.random() * TAU, speed: U.rand(0.4, 1.1),
        c: U.pick(['#ffd257', '#3cf6ff', '#ff4f9a', '#b06bff']), a: U.rand(0.04, 0.13)
      });
    }
  };

  SkyShow.prototype.emit = function (x, y, vx, vy, life, size, color, gravity, drag, twinkle, kind) {
    const p = this.parts[this.pcursor];
    this.pcursor = (this.pcursor + 1) % this.parts.length;
    p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.life = life; p.maxLife = life;
    p.size = size; p.color = color; p.gravity = gravity; p.drag = drag; p.twinkle = twinkle || 0;
    p.seed = Math.random() * TAU; p.kind = kind || 0;
  };

  SkyShow.prototype.launch = function (opts) {
    if (this.shells.length > 10) return;
    const W = this.W, H = this.H;
    const o = opts || {};
    const tx = o.tx !== undefined ? o.tx : W * U.rand(0.08, 0.92);
    const ty = o.ty !== undefined ? o.ty : H * U.rand(0.12, 0.42);
    const sx = o.sx !== undefined ? o.sx : tx + U.rand(-W * 0.05, W * 0.05);
    const shell = {
      sx: sx, sy: this.horizon - 12, tx: tx, ty: ty, t: 0, dur: U.rand(0.62, 0.95),
      colors: o.colors || U.pick(PALETTES), size: o.size || U.rand(0.7, 1.25),
      count: o.count || U.rint ? 0 : 0, style: o.style || U.pick(['peony', 'peony', 'ring', 'willow', 'chrysanthemum', 'palm']),
      sway: U.rand(-1, 1) * W * 0.025, trail: 0, flash: o.flash
    };
    shell.count = Math.round((46 + shell.size * 20));
    this.shells.push(shell);
  };

  SkyShow.prototype.burst = function (x, y, colors, size, style, count) {
    const H = this.H, W = this.W;
    const base = Math.max(W, H) * 0.115 * (0.72 + size * 0.42);
    const n = count || Math.round(50 + size * 20);
    const gravityScale = H / 820;
    this.flashes.push({ x: x, y: y, life: 0.24, max: 0.24, size: base * 0.95, color: colors[0] });
    if (this.flashes.length > 8) this.flashes.shift();
    for (let i = 0; i < n; i++) {
      const a = style === 'ring' ? (i / n) * TAU + U.rand(-0.02, 0.02) : (i / n) * TAU + U.rand(-0.09, 0.09);
      let sp;
      if (style === 'ring') sp = base * U.rand(0.93, 1.03);
      else if (style === 'chrysanthemum') sp = base * (i % 2 === 0 ? U.rand(0.88, 1.0) : U.rand(0.46, 0.58));
      else if (style === 'willow') sp = base * U.rand(0.36, 0.78);
      else if (style === 'palm') sp = base * U.rand(0.5, 1.0);
      else sp = base * U.rand(0.24, 0.95);
      const col = colors[i % colors.length];
      const isWillow = style === 'willow';
      const life = style === 'willow' ? U.rand(1.8, 2.9) : style === 'palm' ? U.rand(1.3, 2.1) : U.rand(1.0, 1.9);
      this.emit(x, y, Math.cos(a) * sp, Math.sin(a) * sp, life, style === 'palm' ? U.rand(2.4, 3.4) : U.rand(1.5, 2.6), col,
        (isWillow ? 62 : style === 'palm' ? 44 : 36) * gravityScale, isWillow ? 0.72 : 1.05, 0.55, 0);
    }
    const glit = Math.round(n * 0.6);
    for (let i = 0; i < glit; i++) {
      const a = Math.random() * TAU, sp = base * U.rand(0.08, 0.55);
      this.emit(x + Math.cos(a) * sp * 0.25, y + Math.sin(a) * sp * 0.25, Math.cos(a) * sp, Math.sin(a) * sp,
        U.rand(0.8, 1.8), U.rand(1.0, 2.0), colors[(i + 1) % colors.length], 22 * gravityScale, 1.4, 1, 1);
    }
    if (style === 'crossette' || Math.random() < 0.22) {
      // A few delayed satellite pops for extra life in the sky.
      for (let k = 0; k < 3; k++) {
        const a = Math.random() * TAU, d = base * 0.55;
        this.queue.push({ t: 0.28 + k * 0.1, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, colors: colors, size: size * 0.45, style: k % 2 ? 'ring' : 'peony', silent: true });
      }
    }
  };

  SkyShow.prototype.launchRandom = function () {
    this.launch({});
  };

  SkyShow.prototype.update = function (dt) {
    this.time += dt;
    const W = this.W, H = this.H;
    if (!W || !H) return;
    if (!this.primed) {
      this.primed = true;
      this.launch({ tx: W * 0.66, ty: H * 0.29, colors: PALETTES[0], size: 1.1, style: 'chrysanthemum' });
      this.queue.push({ t: 0.35, launch: { tx: W * 0.34, ty: H * 0.24, colors: PALETTES[1], size: 0.95, style: 'ring' } });
    }
    this.timer -= dt;
    if (this.timer <= 0) {
      this.launchRandom();
      if (Math.random() < 0.28) {
        this.queue.push({ t: U.rand(0.16, 0.28), launch: { colors: U.pick(PALETTES), size: U.rand(0.6, 1.0), style: U.pick(['ring', 'peony', 'palm']) } });
      }
      this.timer = U.rand(0.62, 1.12);
    }
    for (let i = this.queue.length - 1; i >= 0; i--) {
      const q = this.queue[i];
      q.t -= dt;
      if (q.t <= 0) {
        this.queue.splice(i, 1);
        if (q.launch) this.launch(q.launch);
        else this.burst(q.x, q.y, q.colors, q.size, q.style, q.silent ? 26 : undefined);
      }
    }
    for (let i = this.shells.length - 1; i >= 0; i--) {
      const s = this.shells[i];
      s.t += dt;
      const k = Math.min(1, s.t / s.dur);
      const ek = U.easeOutCubic(k);
      const x = U.lerp(s.sx, s.tx, ek) + Math.sin(k * Math.PI * 2.2) * s.sway * (1 - k);
      const y = U.lerp(s.sy, s.ty, Math.pow(ek, 0.86));
      s.trail -= dt;
      if (s.trail <= 0) {
        s.trail = 0.016;
        this.emit(x + U.rand(-2, 2), y + U.rand(-2, 2), U.rand(-10, 10), U.rand(15, 50), U.rand(0.25, 0.55), U.rand(1.0, 2.0), Math.random() < 0.45 ? '#ffffff' : s.colors[0], 12, 1.8, 0.5, 1);
      }
      s.cx = x; s.cy = y;
      if (k >= 1) {
        this.shells.splice(i, 1);
        this.burst(s.tx, s.ty, s.colors, s.size, s.style, s.count);
        if (FW.Sound && FW.Sound.ready && Math.random() < 0.6) FW.Sound.ambientBoom();
      }
    }
    for (let i = 0; i < this.parts.length; i++) {
      const p = this.parts[i];
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) { p.life = 0; continue; }
      const d = Math.exp(-p.drag * dt);
      p.vx *= d; p.vy = p.vy * d + p.gravity * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y > this.horizon + 30) p.life = 0;
    }
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      this.flashes[i].life -= dt;
      if (this.flashes[i].life <= 0) this.flashes.splice(i, 1);
    }
  };

  SkyShow.prototype._drawSkyline = function (ctx, t) {
    const W = this.W, H = this.H, by = this.horizon + 2;
    const s = U.clamp(W / 1280, 0.52, 1.25);
    const cx = W * 0.55;
    const silhouette = '#060d20';
    const silhouette2 = '#0a1731';
    ctx.save();

    // Distant low skyline to the left and right.
    ctx.fillStyle = '#081127';
    const far = [0.04, 0.11, 0.19, 0.27, 0.35, 0.72, 0.8, 0.88, 0.96];
    for (let i = 0; i < far.length; i++) {
      const fx = W * far[i] + Math.sin(i * 7.3) * 22 * s;
      const w = (34 + (i * 23) % 44) * s, h = (40 + (i * 37) % 70) * s;
      ctx.fillRect(fx - w / 2, by - h, w, h + 4);
      if (i % 2 === 0) {
        ctx.beginPath(); ctx.ellipse(fx, by - h, w * 0.36, h * 0.32, 0, Math.PI, TAU); ctx.fill();
        ctx.fillRect(fx - 1.5 * s, by - h - h * 0.42, 3 * s, h * 0.14);
      }
      ctx.fillStyle = 'rgba(255,207,112,0.5)';
      for (let k = 0; k < 3; k++) ctx.fillRect(fx - w * 0.22 + k * w * 0.22, by - h * 0.62, 2.2 * s, 3.5 * s);
      ctx.fillStyle = '#081127';
    }

    // Palace terrace and wings.
    ctx.fillStyle = silhouette;
    U.rr(ctx, cx - 320 * s, by - 28 * s, 640 * s, 32 * s, 4 * s); ctx.fill();
    U.rr(ctx, cx - 265 * s, by - 84 * s, 168 * s, 60 * s, 4 * s); ctx.fill();
    U.rr(ctx, cx + 97 * s, by - 94 * s, 172 * s, 70 * s, 4 * s); ctx.fill();
    // Left and right wings' small domes.
    ctx.beginPath(); ctx.ellipse(cx - 181 * s, by - 84 * s, 38 * s, 34 * s, 0, Math.PI, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 183 * s, by - 94 * s, 42 * s, 38 * s, 0, Math.PI, TAU); ctx.fill();
    ctx.fillRect(cx - 185 * s, by - 100 * s, 8 * s, 20 * s);
    ctx.fillRect(cx + 179 * s, by - 110 * s, 8 * s, 20 * s);

    // Central palace block + pediment + grand dome.
    U.rr(ctx, cx - 102 * s, by - 136 * s, 204 * s, 112 * s, 3 * s); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 112 * s, by - 134 * s); ctx.lineTo(cx + 112 * s, by - 134 * s); ctx.lineTo(cx, by - 178 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = silhouette2;
    ctx.beginPath(); ctx.ellipse(cx, by - 136 * s, 82 * s, 76 * s, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = silhouette;
    U.rr(ctx, cx - 66 * s, by - 148 * s, 132 * s, 18 * s, 3 * s); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, by - 146 * s, 74 * s, 68 * s, 0, Math.PI, TAU); ctx.fill();
    // Dome ribs.
    ctx.strokeStyle = 'rgba(255,210,120,0.22)'; ctx.lineWidth = Math.max(1, 1.2 * s);
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(cx, by - 146 * s, Math.abs(i) * 20 * s + 4 * s, 68 * s, 0, Math.PI, TAU);
      ctx.stroke();
    }
    // Finial + royal pennant.
    ctx.strokeStyle = silhouette; ctx.lineWidth = 3.2 * s; ctx.beginPath();
    ctx.moveTo(cx, by - 212 * s); ctx.lineTo(cx, by - 244 * s); ctx.stroke();
    ctx.fillStyle = '#ffd257'; ctx.beginPath(); ctx.arc(cx, by - 226 * s, 3.6 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ff4f9a';
    ctx.beginPath(); ctx.moveTo(cx + 1.5 * s, by - 242 * s); ctx.quadraticCurveTo(cx + 22 * s, by - 238 * s, cx + 15 * s, by - 229 * s); ctx.quadraticCurveTo(cx + 9 * s, by - 234 * s, cx + 1.5 * s, by - 232 * s); ctx.closePath(); ctx.fill();

    // Side domes.
    ctx.fillStyle = silhouette2;
    ctx.beginPath(); ctx.ellipse(cx - 181 * s, by - 84 * s, 39 * s, 35 * s, 0, Math.PI, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 183 * s, by - 94 * s, 43 * s, 39 * s, 0, Math.PI, TAU); ctx.fill();
    ctx.strokeStyle = silhouette; ctx.lineWidth = 2.2 * s;
    ctx.beginPath(); ctx.moveTo(cx - 181 * s, by - 120 * s); ctx.lineTo(cx - 181 * s, by - 138 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 183 * s, by - 134 * s); ctx.lineTo(cx + 183 * s, by - 152 * s); ctx.stroke();

    // Corner towers with onion caps and lanterns.
    const towers = [cx - 292 * s, cx + 292 * s];
    for (let k = 0; k < 2; k++) {
      const tx = towers[k];
      ctx.fillStyle = silhouette;
      U.rr(ctx, tx - 17 * s, by - 154 * s, 34 * s, 130 * s, 3 * s); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tx - 21 * s, by - 152 * s);
      ctx.quadraticCurveTo(tx - 22 * s, by - 180 * s, tx, by - 196 * s);
      ctx.quadraticCurveTo(tx + 22 * s, by - 180 * s, tx + 21 * s, by - 152 * s);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(tx - 1.4 * s, by - 208 * s, 2.8 * s, 14 * s);
      ctx.fillStyle = 'rgba(255,210,120,0.85)';
      ctx.beginPath(); ctx.arc(tx, by - 170 * s, 5.2 * s, 0, TAU); ctx.fill();
      ctx.fillStyle = '#050b17';
      for (let j = 0; j < 3; j++) ctx.fillRect(tx - 2.2 * s, by - 148 * s + j * 26 * s, 4.4 * s, 8 * s);
      ctx.fillStyle = silhouette;
    }

    // Warm lit windows.
    const win = 'rgba(255,205,108,0.88)';
    ctx.fillStyle = win;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 5; col++) {
        const wx = cx - 68 * s + col * 34 * s, wy = by - 124 * s + row * 27 * s;
        U.rr(ctx, wx - 4 * s, wy, 8 * s, 14 * s, 4 * s); ctx.fill();
      }
    }
    for (let col = 0; col < 5; col++) {
      for (let row = 0; row < 2; row++) {
        const wx = cx - 246 * s + col * 29 * s, wy = by - 72 * s + row * 24 * s;
        ctx.fillRect(wx, wy, 7 * s, 10 * s);
      }
    }
    for (let col = 0; col < 5; col++) {
      for (let row = 0; row < 2; row++) {
        const wx = cx + 118 * s + col * 29 * s, wy = by - 82 * s + row * 25 * s;
        ctx.fillRect(wx, wy, 7 * s, 10 * s);
      }
    }
    // Grand doorway arch with inner glow.
    const gx = cx, gy = by - 28 * s;
    const grd = ctx.createLinearGradient(0, gy - 46 * s, 0, gy);
    grd.addColorStop(0, 'rgba(255,214,120,0.95)'); grd.addColorStop(1, 'rgba(255,140,80,0.55)');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.moveTo(gx - 17 * s, gy); ctx.lineTo(gx - 17 * s, gy - 28 * s);
    ctx.quadraticCurveTo(gx, gy - 58 * s, gx + 17 * s, gy - 28 * s);
    ctx.lineTo(gx + 17 * s, gy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = silhouette;
    ctx.fillRect(gx - 1.4 * s, gy - 44 * s, 2.8 * s, 44 * s);
    // Pediment emblem.
    ctx.fillStyle = 'rgba(255,210,120,0.8)';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU - Math.PI / 2, r = i % 2 ? 3.5 * s : 9 * s;
      const px = cx + Math.cos(a) * r, py = by - 150 * s + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();

    // Terrace front steps / balustrade highlights.
    ctx.strokeStyle = 'rgba(255,210,120,0.3)'; ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); ctx.moveTo(cx - 320 * s, by - 22 * s); ctx.lineTo(cx + 320 * s, by - 22 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 320 * s, by - 10 * s); ctx.lineTo(cx + 320 * s, by - 10 * s); ctx.stroke();
    ctx.restore();
  };

  SkyShow.prototype.render = function (ctx, W, H) {
    this.resize(W, H);
    const horizon = this.horizon;
    const t = this.time;
    ctx.save();

    // Sky gradient.
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#030816');
    sky.addColorStop(0.3, '#07132d');
    sky.addColorStop(0.56, '#101f46');
    sky.addColorStop(0.72, '#242552');
    sky.addColorStop(0.8, '#3b2344');
    sky.addColorStop(0.86, '#0a1530');
    sky.addColorStop(1, '#040916');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Stars.
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const a = s.base * (0.62 + 0.38 * Math.sin(t * s.speed + s.phase));
      ctx.fillStyle = U.rgba(s.c, Math.max(0.05, a));
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
    }

    // Moon with soft halo.
    const mx = W * 0.79, my = H * 0.17, mr = U.clamp(Math.min(W, H) * 0.055, 26, 52);
    const halo = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 5.4);
    halo.addColorStop(0, 'rgba(255,232,178,0.22)'); halo.addColorStop(0.4, 'rgba(255,220,170,0.08)'); halo.addColorStop(1, 'rgba(255,220,170,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, mr * 5.4, 0, TAU); ctx.fill();
    const moon = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
    moon.addColorStop(0, '#fff8e3'); moon.addColorStop(0.7, '#f5dfae'); moon.addColorStop(1, '#d7b77e');
    ctx.fillStyle = moon; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(120,95,70,0.14)';
    ctx.beginPath(); ctx.arc(mx - mr * 0.28, my - mr * 0.12, mr * 0.22, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + mr * 0.25, my + mr * 0.28, mr * 0.15, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + mr * 0.32, my - mr * 0.3, mr * 0.1, 0, TAU); ctx.fill();

    // Soft cloud bands above the horizon.
    for (let i = 0; i < 5; i++) {
      const cw = W * (0.22 + i * 0.05), ch = 18 + i * 4;
      const cxx = W * (0.12 + i * 0.21) + Math.sin(t * 0.03 + i) * 30;
      const cy = horizon - H * (0.09 + (i % 2) * 0.085);
      const cg = ctx.createRadialGradient(cxx, cy, 0, cxx, cy, cw);
      cg.addColorStop(0, 'rgba(70,86,140,0.13)'); cg.addColorStop(0.55, 'rgba(48,62,112,0.06)'); cg.addColorStop(1, 'rgba(40,50,100,0)');
      ctx.fillStyle = cg;
      ctx.save(); ctx.translate(cxx, cy); ctx.scale(1, ch / cw); ctx.beginPath(); ctx.arc(0, 0, cw, 0, TAU); ctx.fill(); ctx.restore();
    }

    // Firework light haze over the horizon.
    const haze = ctx.createLinearGradient(0, horizon - H * 0.2, 0, horizon + H * 0.05);
    haze.addColorStop(0, 'rgba(255,140,100,0)'); haze.addColorStop(0.8, 'rgba(255,150,110,0.06)'); haze.addColorStop(1, 'rgba(255,160,120,0)');
    ctx.fillStyle = haze; ctx.fillRect(0, horizon - H * 0.2, W, H * 0.25);

    // Fireworks (behind palace skyline but above sky).
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.parts.length; i++) {
      const p = this.parts[i];
      if (p.life <= 0) continue;
      const k = p.life / p.maxLife;
      let a = Math.min(1, k * 1.55);
      if (p.twinkle) a *= 0.55 + 0.45 * Math.sin(t * 22 + p.seed);
      if (a <= 0.02) continue;
      if (p.kind === 0) {
        ctx.strokeStyle = U.rgba(p.color, a);
        ctx.lineWidth = p.size * (0.45 + 0.55 * k);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.052, p.y - p.vy * 0.052);
        ctx.stroke();
        ctx.fillStyle = U.rgba('#ffffff', a * 0.85);
        ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.5, p.size * 0.42), 0, TAU); ctx.fill();
      } else {
        const r = p.size * (0.6 + 0.6 * k);
        ctx.fillStyle = U.rgba(p.color, a * 0.85);
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
      }
    }
    // Rising shells.
    for (let i = 0; i < this.shells.length; i++) {
      const s = this.shells[i];
      if (s.cx === undefined) continue;
      ctx.fillStyle = 'rgba(255,244,210,0.95)';
      ctx.beginPath(); ctx.arc(s.cx, s.cy, 2.6, 0, TAU); ctx.fill();
      ctx.strokeStyle = U.rgba(s.colors[0], 0.4); ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s.cx, s.cy); ctx.lineTo(s.cx, s.cy + 22); ctx.stroke();
    }
    // Burst flashes.
    for (let i = 0; i < this.flashes.length; i++) {
      const f = this.flashes[i], k = f.life / f.max, r = f.size * (1.5 - k * 0.5);
      const fg = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
      fg.addColorStop(0, U.rgba('#ffffff', 0.5 * k));
      fg.addColorStop(0.25, U.rgba(f.color, 0.32 * k));
      fg.addColorStop(1, U.rgba(f.color, 0));
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, TAU); ctx.fill();
    }
    ctx.restore();

    // Palace skyline.
    this._drawSkyline(ctx, t);

    // Ground gradient + shimmering reflections.
    const ground = ctx.createLinearGradient(0, horizon, 0, H);
    ground.addColorStop(0, 'rgba(10, 22, 48, 0.78)');
    ground.addColorStop(0.25, '#071329');
    ground.addColorStop(1, '#030814');
    ctx.fillStyle = ground; ctx.fillRect(0, horizon, W, H - horizon);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.glints.length; i++) {
      const g = this.glints[i];
      const a = g.a * (0.55 + 0.45 * Math.sin(t * g.speed + g.phase));
      const grd = ctx.createLinearGradient(g.x - g.w / 2, 0, g.x + g.w / 2, 0);
      grd.addColorStop(0, U.rgba(g.c, 0)); grd.addColorStop(0.5, U.rgba(g.c, Math.max(0, a))); grd.addColorStop(1, U.rgba(g.c, 0));
      ctx.fillStyle = grd; ctx.fillRect(g.x - g.w / 2, g.y, g.w, 2);
    }
    ctx.restore();

    // Soft ground vignette.
    const gv = ctx.createLinearGradient(0, horizon, 0, H);
    gv.addColorStop(0, 'rgba(3,8,20,0)'); gv.addColorStop(1, 'rgba(3,8,20,0.55)');
    ctx.fillStyle = gv; ctx.fillRect(0, horizon, W, H - horizon);
    ctx.restore();
  };

  FW.SkyShow = SkyShow;
  // Back-compat helper for random integer used above.
  U.rint = function (a, b) { return U.randInt(a, b); };
})();
