/* FIREWORK-ER — live legendary firework display for the Archive */
(function () {
  'use strict';
  const FW = (window.FW = window.FW || {});
  const U = FW.U;
  const TAU = Math.PI * 2;

  function PreviewShow(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.W = 0; this.H = 0; this.dpr = 1;
    this.fw = null;
    this.time = 0;
    this.timer = 0.2;
    this.shells = [];
    this.queue = [];
    this.flashes = [];
    this.parts = [];
    for (let i = 0; i < 560; i++) this.parts.push({ life: 0, x: 0, y: 0, vx: 0, vy: 0, size: 1, color: '#fff', gravity: 40, drag: 1, twinkle: 0, seed: 0, kind: 0 });
    this.pcursor = 0;
  }

  PreviewShow.prototype.setFirework = function (fw) {
    this.fw = fw;
    this.shells.length = 0;
    this.queue.length = 0;
    this.timer = 0.08;
    // Let existing sparks fade naturally, then start the show.
    if (fw) this.launch();
  };

  PreviewShow.prototype.resize = function () {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.round(rect.width * dpr), ch = Math.round(rect.height * dpr);
    if (this.canvas.width !== cw || this.canvas.height !== ch) { this.canvas.width = cw; this.canvas.height = ch; }
    this.W = rect.width; this.H = rect.height; this.dpr = dpr;
    return true;
  };

  PreviewShow.prototype.emit = function (x, y, vx, vy, life, size, color, gravity, drag, twinkle, kind) {
    const p = this.parts[this.pcursor];
    this.pcursor = (this.pcursor + 1) % this.parts.length;
    p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.life = life; p.maxLife = life;
    p.size = size; p.color = color; p.gravity = gravity; p.drag = drag;
    p.twinkle = twinkle || 0; p.seed = Math.random() * TAU; p.kind = kind || 0;
  };

  PreviewShow.prototype.launch = function () {
    if (!this.fw || this.W < 8) return;
    const W = this.W, H = this.H;
    const fw = this.fw;
    const tx = W * U.rand(0.36, 0.64);
    const ty = H * U.rand(0.27, 0.4);
    const sx = W * U.rand(0.42, 0.58);
    this.shells.push({
      sx: sx, sy: H * 0.9, tx: tx, ty: ty, t: 0, dur: U.rand(0.42, 0.58),
      colors: fw.colors, fw: fw, trail: 0, color: fw.colors[0]
    });
  };

  PreviewShow.prototype.mainBurst = function (fw, x, y) {
    const W = this.W, H = this.H, st = fw.stats;
    const base = Math.min(W, H) * 0.33 * (st.radius ? U.clamp(st.radius / 160, 0.85, 1.38) : 1);
    const style = st.style || 'peony';
    const cols = fw.colors;
    const n = 74;
    this.flashes.push({ x: x, y: y, life: 0.26, max: 0.26, size: base * 0.95, color: cols[0] });
    if (this.flashes.length > 8) this.flashes.shift();
    for (let i = 0; i < n; i++) {
      const a = style === 'ring' ? (i / n) * TAU + U.rand(-0.025, 0.025) : (i / n) * TAU + U.rand(-0.08, 0.08);
      let sp;
      if (style === 'ring') sp = base * U.rand(0.93, 1.03) / 1.15;
      else if (style === 'chrysanthemum') sp = base * (i % 2 === 0 ? U.rand(0.88, 1.02) : U.rand(0.46, 0.58)) / 1.15;
      else if (style === 'willow') sp = base * U.rand(0.36, 0.8) / 1.15;
      else if (style === 'palm') sp = base * U.rand(0.48, 1.0) / 1.15;
      else sp = base * U.rand(0.22, 0.95) / 1.15;
      const col = cols[i % cols.length];
      const dull = style === 'willow';
      this.emit(x, y, Math.cos(a) * sp, Math.sin(a) * sp,
        dull ? U.rand(1.5, 2.5) : U.rand(0.85, 1.7),
        style === 'palm' ? U.rand(2.2, 3.2) : U.rand(1.4, 2.4), col,
        dull ? 52 : style === 'palm' ? 36 : 26, dull ? 0.72 : 1.05, 0.5, 0);
    }
    for (let i = 0; i < 34; i++) {
      const a = Math.random() * TAU, sp = base * U.rand(0.08, 0.5);
      this.emit(x, y, Math.cos(a) * sp, Math.sin(a) * sp, U.rand(0.8, 1.6), U.rand(1, 1.9),
        cols[(i + 1) % cols.length], 18, 1.35, 1, 1);
    }
    // Schedule the legendary secondary blooms.
    const secondary = [];
    const ringCount = Math.min(st.ringCount || 0, 8);
    const subCount = Math.min(st.subCount || 0, 6);
    const subStyle = st.subStyle || 'peony';
    const total = ringCount + subCount > 10 ? 10 : ringCount + subCount;
    for (let k = 0; k < total; k++) {
      const useRing = k < ringCount;
      const idx = useRing ? k : k - ringCount;
      const count = useRing ? ringCount : subCount;
      const a = (idx / Math.max(1, count)) * TAU + (useRing ? 0 : 0.35);
      const orbit = useRing ? Math.min(base * 1.25, Math.min(W, H) * 0.36) : Math.min(base * 0.9, Math.min(W, H) * 0.27);
      secondary.push({
        t: 0.22 + k * 0.045,
        x: U.clamp(x + Math.cos(a) * orbit * 0.72, W * 0.1, W * 0.9),
        y: U.clamp(y + Math.sin(a) * orbit * 0.58, H * 0.13, H * 0.66),
        style: useRing ? (st.subStyle || 'ring') : subStyle,
        cols: cols, size: 0.48, delay: 0.22 + k * 0.045
      });
    }
    if (!total) {
      // Basic fireworks still get a satellite pop for a fuller display.
      for (let k = 0; k < 2; k++) {
        const a = k * Math.PI + 0.5, orbit = base * 0.7;
        secondary.push({ t: 0.3 + k * 0.1, x: x + Math.cos(a) * orbit, y: y + Math.sin(a) * orbit * 0.6, style: 'ring', cols: cols, size: 0.42 });
      }
    }
    for (let i = 0; i < secondary.length; i++) this.queue.push({ type: 'burst', t: secondary[i].t, data: secondary[i] });
    this.queue.push({ type: 'crackle', t: 0.5, x: x, y: y });
  };

  PreviewShow.prototype.miniBurst = function (x, y, cols, size, style) {
    const base = Math.min(this.W, this.H) * 0.2 * (0.55 + size * 0.72);
    const n = 26;
    this.flashes.push({ x: x, y: y, life: 0.16, max: 0.16, size: base * 0.82, color: cols[0] });
    for (let i = 0; i < n; i++) {
      const a = style === 'ring' ? (i / n) * TAU : (i / n) * TAU + U.rand(-0.1, 0.1);
      const sp = style === 'ring' ? base * 0.82 : base * U.rand(0.35, 0.95);
      const dull = style === 'willow';
      this.emit(x, y, Math.cos(a) * sp, Math.sin(a) * sp, dull ? U.rand(1.0, 1.7) : U.rand(0.65, 1.25),
        dull ? 2.2 : U.rand(1.2, 2.1), cols[i % cols.length], dull ? 40 : 22, dull ? 0.8 : 1.15, 0.5, 0);
    }
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * TAU, sp = base * U.rand(0.1, 0.45);
      this.emit(x, y, Math.cos(a) * sp, Math.sin(a) * sp, U.rand(0.6, 1.2), U.rand(0.9, 1.6), cols[(i + 1) % cols.length], 16, 1.3, 1, 1);
    }
  };

  PreviewShow.prototype.render = function (dt, t) {
    if (!this.resize()) return;
    const ctx = this.ctx, W = this.W, H = this.H, dpr = this.dpr;
    this.time += dt;
    const fw = this.fw;

    if (fw) {
      this.timer -= dt;
      if (this.timer <= 0) { this.launch(); this.timer = fw.stats.cd ? Math.max(1.0, fw.stats.cd + 0.85) : 1.7; }
      for (let i = this.queue.length - 1; i >= 0; i--) {
        const q = this.queue[i];
        q.t -= dt;
        if (q.t <= 0) {
          this.queue.splice(i, 1);
          if (q.type === 'burst') this.miniBurst(q.data.x, q.data.y, q.data.cols, q.data.size, q.data.style);
          else if (q.type === 'crackle') {
            for (let k = 0; k < 16; k++) {
              const a = Math.random() * TAU, d = Math.random() * 44;
              this.emit(q.x + Math.cos(a) * d * 1.3, q.y + Math.sin(a) * d * 0.8, Math.cos(a) * 16, Math.sin(a) * 16, U.rand(0.3, 0.7), U.rand(1, 2), '#fff3c2', 14, 1.5, 1, 1);
            }
          }
        }
      }
      for (let i = this.shells.length - 1; i >= 0; i--) {
        const s = this.shells[i];
        s.t += dt;
        const k = Math.min(1, s.t / s.dur);
        const ek = U.easeOutCubic(k);
        const x = U.lerp(s.sx, s.tx, ek) + Math.sin(k * Math.PI * 2) * W * 0.018 * (1 - k);
        const y = U.lerp(s.sy, s.ty, Math.pow(ek, 0.86));
        s.cx = x; s.cy = y;
        s.trail -= dt;
        if (s.trail <= 0) {
          s.trail = 0.015;
          this.emit(x + U.rand(-1.5, 1.5), y + U.rand(-1, 1), U.rand(-8, 8), U.rand(12, 40), U.rand(0.22, 0.48), U.rand(0.9, 1.7), Math.random() < 0.5 ? '#ffffff' : s.color, 10, 1.8, 0.5, 1);
        }
        if (k >= 1) {
          this.shells.splice(i, 1);
          this.mainBurst(s.fw, s.tx, s.ty);
          if (FW.Sound && FW.Sound.ready) FW.Sound.boom(1.0, 0.36);
        }
      }
    } else {
      for (let i = 0; i < this.parts.length; i++) this.parts[i].life = 0;
    }

    // Physics.
    for (let i = 0; i < this.parts.length; i++) {
      const p = this.parts[i];
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) { p.life = 0; continue; }
      const d = Math.exp(-p.drag * dt);
      p.vx *= d; p.vy = p.vy * d + p.gravity * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      this.flashes[i].life -= dt;
      if (this.flashes[i].life <= 0) this.flashes.splice(i, 1);
    }

    // Draw.
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#071226'); bg.addColorStop(0.6, '#0d1e40'); bg.addColorStop(1, '#071023');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // Star field.
    ctx.fillStyle = 'rgba(210, 230, 255, 0.55)';
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 197.3) % 1) * W, sy = ((i * 89.7) % 1) * H * 0.7;
      const x = ((i * 73.13 + 11) % 100) / 100 * W, y = ((i * 37.7 + 5) % 100) / 100 * H * 0.74;
      const a = 0.25 + 0.45 * Math.abs(Math.sin(t * (0.6 + (i % 5) * 0.22) + i));
      ctx.fillStyle = 'rgba(214, 232, 255,' + a.toFixed(3) + ')';
      ctx.fillRect(x, y, (i % 4 === 0) ? 2 : 1.2, (i % 4 === 0) ? 2 : 1.2);
    }
    // Stage rosette.
    ctx.save();
    ctx.translate(W / 2, H * 0.5);
    ctx.strokeStyle = 'rgba(255, 210, 87, 0.12)';
    ctx.lineWidth = 1;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath(); ctx.arc(0, 0, Math.min(W, H) * (0.2 + k * 0.11), 0, TAU); ctx.stroke();
    }
    ctx.setLineDash([3, 12]);
    ctx.lineDashOffset = t * 8;
    ctx.strokeStyle = 'rgba(255, 210, 87, 0.2)';
    ctx.beginPath(); ctx.arc(0, 0, Math.min(W, H) * 0.32, 0, TAU); ctx.stroke();
    ctx.restore();
    // floor glow
    const fl = ctx.createLinearGradient(0, H * 0.78, 0, H);
    fl.addColorStop(0, 'rgba(3, 8, 20, 0)'); fl.addColorStop(1, 'rgba(3, 8, 20, 0.72)');
    ctx.fillStyle = fl; ctx.fillRect(0, H * 0.72, W, H * 0.28);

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
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05); ctx.stroke();
        ctx.fillStyle = U.rgba('#ffffff', a * 0.85);
        ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.5, p.size * 0.42), 0, TAU); ctx.fill();
      } else {
        ctx.fillStyle = U.rgba(p.color, a * 0.85);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.6 + 0.6 * k), 0, TAU); ctx.fill();
      }
    }
    for (let i = 0; i < this.shells.length; i++) {
      const s = this.shells[i];
      if (s.cx === undefined) continue;
      ctx.fillStyle = 'rgba(255, 248, 224, 0.96)';
      ctx.beginPath(); ctx.arc(s.cx, s.cy, 2.6, 0, TAU); ctx.fill();
      ctx.strokeStyle = U.rgba(s.colors[0], 0.45); ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s.cx, s.cy); ctx.lineTo(s.cx, s.cy + 18); ctx.stroke();
    }
    for (let i = 0; i < this.flashes.length; i++) {
      const f = this.flashes[i], k = f.life / f.max, r = f.size * (1.5 - k * 0.5);
      const fg = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
      fg.addColorStop(0, 'rgba(255,255,255,' + (0.55 * k).toFixed(3) + ')');
      fg.addColorStop(0.25, U.rgba(f.color, 0.34 * k));
      fg.addColorStop(1, U.rgba(f.color, 0));
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, TAU); ctx.fill();
    }
    ctx.restore();
  };

  FW.PreviewShow = PreviewShow;
})();
