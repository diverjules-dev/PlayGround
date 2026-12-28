/* FIREWORK-ER — combat part 1: particles, explosions, firing and projectiles */
(function () {
  'use strict';
  const FW = window.FW;
  const U = FW.U;
  const TAU = Math.PI * 2;
  const W = FW.WORLD_W, H = FW.WORLD_H, INSET = FW.ARENA_INSET;
  const G = FW.Game;
  G.fxTimers = [];

  /* ================================================================ particles */
  G.emitPart = function (x, y, vx, vy, life, size, color, opts) {
    const p = this.parts[this.pcur];
    this.pcur = (this.pcur + 1) % this.parts.length;
    p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.life = life; p.maxLife = life;
    p.size = size; p.color = color;
    p.drag = opts && opts.drag !== undefined ? opts.drag : 1.6;
    p.gravity = opts && opts.gravity || 0;
    p.twinkle = opts && opts.twinkle || 0;
    p.seed = Math.random() * TAU;
    p.kind = opts && opts.kind || 'spark';
  };

  G.spawnBurst = function (x, y, colors, count, speed, size) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + U.rand(-0.2, 0.2), sp = speed * U.rand(0.35, 1.15);
      this.emitPart(x, y, Math.cos(a) * sp, Math.sin(a) * sp, U.rand(0.28, 0.62), size * U.rand(0.6, 1.2),
        colors[i % colors.length], { drag: 2.1, gravity: 24, twinkle: 0.35 });
    }
    this.shockwaves.push({ x: x, y: y, r: 6, maxR: speed * 0.42, life: 0.28, maxLife: 0.28, width: 4, color: colors[0] });
  };

  G.spawnExplosionFx = function (x, y, radius, colors, style, sizeFactor, delay) {
    if (delay && delay > 0) {
      this.fxTimers.push({ t: delay, x: x, y: y, radius: radius, colors: colors, style: style, sf: sizeFactor });
      return;
    }
    const sf = sizeFactor || U.clamp(radius / 100, 0.65, 2.3);
    const primary = colors[0], secondary = colors[1] || primary, hot = colors[2] || '#ffffff';
    this.flashes.push({ x: x, y: y, life: 0.24, maxLife: 0.24, size: radius * 2.0, color: primary });
    if (this.flashes.length > 26) this.flashes.shift();
    this.shockwaves.push({ x: x, y: y, r: radius * 0.12, maxR: radius * 1.04, life: 0.38, maxLife: 0.38, width: 7 * sf, color: primary });
    if (style === 'ring' || style === 'chrysanthemum' || style === 'storm') {
      this.shockwaves.push({ x: x, y: y, r: radius * 0.04, maxR: radius * 0.8, life: 0.52, maxLife: 0.52, width: 2.6, color: secondary });
    }
    const base = radius * 3.1;
    let n = U.clamp(Math.round(radius * 0.32 + 12), 18, 58);
    const add = (a, sp, life, col, size, extra) => {
      this.emitPart(x + Math.cos(a) * U.rand(1, 5), y + Math.sin(a) * U.rand(1, 5),
        Math.cos(a) * sp, Math.sin(a) * sp, life, size, col, extra);
    };

    if (style === 'ring') {
      n = U.clamp(Math.round(radius * 0.28 + 10), 16, 42);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + U.rand(-0.04, 0.04);
        add(a, base * U.rand(0.86, 1.0), U.rand(0.46, 0.64), i % 3 === 0 ? hot : (i % 2 ? primary : secondary),
          U.rand(2.0, 3.4), { drag: 2.5, gravity: 26, twinkle: 0.25 });
      }
    } else if (style === 'chrysanthemum') {
      n = U.clamp(Math.round(radius * 0.3 + 12), 24, 56);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + U.rand(-0.08, 0.08);
        const outer = i % 2 === 0;
        add(a, base * (outer ? U.rand(0.92, 1.04) : U.rand(0.5, 0.62)), U.rand(0.48, 0.74),
          outer ? (i % 4 === 0 ? hot : primary) : secondary, outer ? U.rand(2.0, 3.2) : U.rand(1.5, 2.4),
          { drag: 2.5, gravity: 34, twinkle: 0.4 });
      }
    } else if (style === 'willow') {
      n = U.clamp(Math.round(radius * 0.22 + 12), 18, 42);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + U.rand(-0.14, 0.14);
        add(a, base * U.rand(0.42, 0.82) * 0.82, U.rand(0.85, 1.35),
          i % 3 === 0 ? hot : (i % 2 ? primary : secondary), U.rand(2.0, 3.2),
          { drag: 1.7, gravity: 185 * sf, twinkle: 0.55 });
      }
    } else if (style === 'palm') {
      const branches = 9;
      n = branches * 4 + 8;
      for (let b = 0; b < branches; b++) {
        const a = (b / branches) * TAU + U.rand(-0.11, 0.11);
        for (let k = 0; k < 4; k++) {
          add(a + U.rand(-0.04, 0.04), base * U.rand(0.62, 0.97), U.rand(0.5, 0.82),
            k % 2 ? primary : (b % 2 ? hot : secondary), U.rand(2.6, 4.4), { drag: 2.4, gravity: 32, twinkle: 0.3 });
        }
      }
    } else if (style === 'crossette') {
      n = 42;
      for (let b = 0; b < 8; b++) {
        const a = (b / 8) * TAU;
        for (let k = 0; k < 4; k++) add(a + (k - 1.5) * 0.09, base * U.rand(0.6, 0.95), U.rand(0.45, 0.7), k % 2 ? primary : secondary, U.rand(2, 3.2), { drag: 2.3, gravity: 26 });
      }
    } else {
      // peony and default
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + U.rand(-0.14, 0.14);
        add(a, base * U.rand(0.5, 1.14), U.rand(0.42, 0.7), i % 3 === 0 ? secondary : (i % 4 === 0 ? hot : primary),
          U.rand(1.8, 3.2), { drag: 2.6, gravity: 28, twinkle: 0.3 });
      }
    }
    // Sparkling glitter / embers.
    const glints = Math.round(n * 0.36);
    for (let i = 0; i < glints; i++) {
      const a = Math.random() * TAU, sp = base * U.rand(0.1, 0.5);
      add(a, sp, U.rand(0.5, 0.95), i % 2 ? secondary : hot, U.rand(1.1, 2.1), { drag: 2.9, gravity: 20, twinkle: 0.85, kind: 'dot' });
    }
  };

  G.updateFx = function (dt) {
    const parts = this.parts;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) { p.life = 0; continue; }
      const d = Math.exp(-p.drag * dt);
      p.vx *= d; p.vy = p.vy * d + p.gravity * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < -80 || p.x > W + 80 || p.y < -80 || p.y > H + 80) p.life = 0;
    }
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.life -= dt;
      s.r += (s.maxR - s.r) * (1 - Math.exp(-11 * dt));
      if (s.life <= 0) this.shockwaves.splice(i, 1);
    }
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      this.flashes[i].life -= dt;
      if (this.flashes[i].life <= 0) this.flashes.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.life -= dt; f.y -= 30 * dt;
      if (f.life <= 0) this.floaters.splice(i, 1);
    }
    if (this.fxTimers.length) {
      for (let i = this.fxTimers.length - 1; i >= 0; i--) {
        const f = this.fxTimers[i]; f.t -= dt;
        if (f.t <= 0) { this.fxTimers.splice(i, 1); this.spawnExplosionFx(f.x, f.y, f.radius, f.colors, f.style, f.sf, 0); }
      }
    }
  };

  G.updateFxOnly = function (dt) {
    this.updateFx(dt);
    this.shake *= Math.exp(-5 * dt); if (this.shake < 0.05) this.shake = 0;
  };

  /* ================================================================ firing */
  G.tryFire = function () {
    const p = this.player; if (!p || p.fireCd > 0) return;
    const slot = p.slot, fw = FW.FW_BY_ID[p.loadout[slot]], st = fw.stats;
    if (p.reloadT[slot] > 0) return;
    if (p.ammo[slot] <= 0) { this.startReload(true); return; }
    p.ammo[slot]--; p.fireCd = st.cd; p.muzzleFlash = 0.085;
    const run = this.run; run.shots++;
    if (fw.aerial) {
      run.aerialLaunched++;
      FW.App.bumpStat('maxAerialRun', run.aerialLaunched, 'max');
    }
    const chain = ++this.chainSeq, m = this.muzzle(p), tgt = this.aimTarget(p);
    switch (fw.behavior) {
      case 'rocket':
        this.fireRocket(p, fw, chain, m, p.aim, {});
        FW.Sound.launch();
        break;
      case 'candle':
        this.fireRocket(p, fw, chain, m, p.aim, { candle: true });
        FW.Sound.launch();
        break;
      case 'fan': {
        const count = Math.max(1, st.count || 5), spread = st.spread || 0.7;
        for (let i = 0; i < count; i++) {
          const off = count > 1 ? (i / (count - 1) - 0.5) * spread : 0;
          this.fireRocket(p, fw, chain, m, p.aim + off, { speedMul: U.rand(0.95, 1.05) });
        }
        FW.Sound.launch();
        break;
      }
      case 'spiral': {
        const count = Math.max(1, st.count || 5);
        for (let i = 0; i < count; i++) {
          const off = (i - (count - 1) / 2) * 0.075;
          this.fireRocket(p, fw, chain, m, p.aim + off, {
            curve: (st.curve || 2.5) * U.rand(0.85, 1.15), dir: i % 2 === 0 ? 1 : -1,
            speedMul: U.rand(0.95, 1.04)
          });
        }
        FW.Sound.launch();
        break;
      }
      case 'fountain':
      case 'sparkler':
        this.fireCone(p, fw, chain, m);
        break;
      case 'bomb':
      case 'mortar':
      case 'ring':
      case 'storm':
        this.fireLob(p, fw, chain, tgt);
        FW.Sound.launch();
        break;
      case 'mine':
        this.dropMine(p, fw, chain);
        FW.Sound.equip();
        break;
      case 'wheel':
        this.placeWheel(p, fw, chain, tgt);
        FW.Sound.launch();
        break;
      default:
        this.fireRocket(p, fw, chain, m, p.aim, {});
        FW.Sound.launch();
    }
    if (p.ammo[slot] <= 0) this.startReload(true);
    this.updateHud(true);
  };

  G.fireRocket = function (p, fw, chain, m, angle, opts) {
    const st = fw.stats;
    const speed = (st.speed || 760) * (opts.speedMul || 1);
    const life = (st.maxDist || 520) / speed;
    this.shots.push({
      kind: 'rocket', fw: fw, x: m.x, y: m.y, px: m.x, py: m.y, angle: angle, speed: speed,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: life, maxLife: life,
      radius: st.radius, dmg: st.dmg, style: st.style, colors: fw.colors, chain: chain,
      curve: opts.curve || 0, curveDir: opts.dir || 0, trailT: 0, hit: 0,
      candle: !!opts.candle, size: opts.candle ? 3.4 : 4.6
    });
  };

  G.fireCone = function (p, fw, chain, m) {
    const st = fw.stats, half = st.cone * 0.5, range = st.range, cols = fw.colors;
    const n = Math.max(3, Math.round((st.burst || 2) * 2.2));
    for (let i = 0; i < n; i++) {
      const a = p.aim + U.rand(-half, half) * 0.95, sp = range * U.rand(1.9, 2.9);
      this.emitPart(m.x, m.y, Math.cos(a) * sp, Math.sin(a) * sp, U.rand(0.16, 0.36),
        U.rand(1.4, 2.8) * (fw.behavior === 'sparkler' ? 0.85 : 1.05), i % 4 === 0 ? '#ffffff' : cols[i % cols.length],
        { drag: 2.3, gravity: fw.behavior === 'fountain' ? -18 : 12 });
    }
    let hitAny = false;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i]; if (e.dead) continue;
      const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
      if (d > range + e.r) continue;
      const tol = half + Math.atan2(e.r, Math.max(24, d));
      if (Math.abs(U.angDiff(Math.atan2(dy, dx), p.aim)) <= tol) {
        this.damageEnemy(e, st.dmg, chain, p.x, p.y); hitAny = true;
      }
    }
    for (let i = 0; i < this.props.length; i++) {
      const pr = this.props[i]; if (pr.dead) continue;
      const dx = pr.x - p.x, dy = pr.y - p.y, d = Math.hypot(dx, dy);
      if (d > range + pr.r) continue;
      const tol = half + Math.atan2(pr.r, Math.max(24, d));
      if (Math.abs(U.angDiff(Math.atan2(dy, dx), p.aim)) <= tol) {
        this.damageProp(pr, st.dmg, chain); hitAny = true;
      }
    }
    if (hitAny) this.noteChain(chain);
    FW.Sound.spark();
  };

  G.fireLob = function (p, fw, chain, tgt) {
    const st = fw.stats;
    let dx = tgt.x - p.x, dy = tgt.y - p.y, len = Math.hypot(dx, dy);
    if (len < 1) { dx = Math.cos(p.aim) * 60; dy = Math.sin(p.aim) * 60; len = 60; }
    const nx = dx / len, ny = dy / len;
    const dist = U.clamp(len, st.minRange || 60, st.maxRange || 520);
    const tx = U.clamp(p.x + nx * dist, INSET + 36, W - INSET - 36);
    const ty = U.clamp(p.y + ny * dist, INSET + 36, H - INSET - 36);
    const dur = Math.max(0.3, st.fuse || 0.65);
    this.shots.push({
      kind: 'lob', fw: fw, sx: p.x + Math.cos(p.aim) * 22, sy: p.y + Math.sin(p.aim) * 22 - 8,
      x: tx, y: ty, tx: tx, ty: ty, t: 0, dur: dur, h: 0, arc: 58 + dist * 0.13,
      radius: st.radius, dmg: st.dmg, style: st.style, colors: fw.colors, chain: chain
    });
  };

  G.dropMine = function (p, fw, chain) {
    const st = fw.stats;
    const pos = this.safePoint(p.x - Math.cos(p.aim) * 8, p.y - Math.sin(p.aim) * 8, 16);
    this.deploy.push({
      kind: 'mine', fw: fw, x: pos.x, y: pos.y, radius: st.radius, dmg: st.dmg,
      trigger: st.trigger || 85, fuse: st.fuse || 4, timer: 0, arm: 0.4, chain: chain, dead: false
    });
  };

  G.placeWheel = function (p, fw, chain, tgt) {
    const st = fw.stats;
    let dx = tgt.x - p.x, dy = tgt.y - p.y, len = Math.hypot(dx, dy);
    if (len < 1) { dx = Math.cos(p.aim); dy = Math.sin(p.aim); len = 1; }
    const dist = Math.min(len, 340);
    const pos = this.safePoint(p.x + (dx / len) * dist, p.y + (dy / len) * dist, 20);
    this.deploy.push({
      kind: 'wheel', fw: fw, x: pos.x, y: pos.y, radius: st.radius, dmg: st.dmg,
      duration: st.duration || 5, timer: 0, tick: st.tick || 0.25, tickT: 0.05,
      spin: Math.random() * TAU, chain: chain, dead: false
    });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      this.emitPart(pos.x + Math.cos(a) * 18, pos.y + Math.sin(a) * 18, Math.cos(a) * 70, Math.sin(a) * 70, 0.3, 2, fw.colors[i % fw.colors.length], { drag: 2.3 });
    }
  };

  /* ================================================================ explosions */
  G.noteChain = function (chain) {
    if (!chain) return;
    const n = this.chainKills[chain] || 0;
    if (n > 1) FW.App.bumpStat('maxChainKill', n, 'max');
  };

  G.scheduleSubs = function (x, y, fw, radius, chain, st) {
    const ringCount = Math.min(st.ringCount || 0, 10), subCount = Math.min(st.subCount || 0, 6);
    const total = Math.min(14, ringCount + subCount);
    if (!total) return;
    const ringR = st.ringRadius || Math.min(200, radius * 0.82);
    const subR = st.subRadius || Math.max(52, radius * 0.55);
    const subDmg = st.subDmg || (st.dmg || 0) * 0.4;
    for (let i = 0; i < total; i++) {
      const useRing = i < ringCount;
      const count = useRing ? ringCount : subCount;
      const idx = useRing ? i : i - ringCount;
      const a = (idx / Math.max(1, count)) * TAU + (useRing ? 0.22 : 0.58) + U.rand(-0.08, 0.08);
      const R = useRing ? ringR : Math.min(250, subR * 1.15 + (st.ringRadius ? 44 : 0));
      const px = U.clamp(x + Math.cos(a) * R, INSET + 46, W - INSET - 46);
      const py = U.clamp(y + Math.sin(a) * R, INSET + 46, H - INSET - 46);
      this.delayed.push({
        t: 0.25 + i * 0.045, x: px, y: py, radius: useRing ? subR : subR * 0.85,
        dmg: subDmg, fw: fw, chain: chain,
        style: useRing ? (st.subStyle || 'ring') : (st.subStyle === 'ring' ? 'peony' : (st.subStyle || 'peony'))
      });
    }
  };

  G.explodeAt = function (x, y, radius, dmg, fw, chain, styleOverride, opts) {
    opts = opts || {};
    const st = fw.stats || {};
    const style = styleOverride || st.style || 'peony';
    const colors = fw.colors || ['#ffd257', '#ff4f9a', '#fff7e8'];
    const sf = U.clamp(radius / 100, 0.65, 2.3);
    this.spawnExplosionFx(x, y, radius, colors, style, sf, 0);
    if (dmg > 0) {
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i]; if (e.dead) continue;
        const d = U.dist(x, y, e.x, e.y), rr = radius + e.r * 0.55;
        if (d <= rr) {
          const fac = U.clamp(1 - 0.45 * (d / rr), 0.55, 1);
          this.damageEnemy(e, dmg * fac, chain, x, y);
        }
      }
      for (let i = 0; i < this.props.length; i++) {
        const pr = this.props[i]; if (pr.dead) continue;
        if (U.dist(x, y, pr.x, pr.y) <= radius + pr.r) this.damageProp(pr, dmg, chain);
      }
      this.noteChain(chain);
    }
    if (!opts.noSub && (st.ringCount || st.subCount)) this.scheduleSubs(x, y, fw, radius, chain, st);
    if (!opts.sub) FW.Sound.boom(U.clamp(radius / 100, 0.6, 2), U.clamp(0.55 + sf * 0.22, 0.5, 1));
    else if (Math.random() < 0.55) FW.Sound.boom(0.8, 0.36);
    const sh = Math.min(13, radius * 0.04 + dmg * 0.008);
    if (sh > 1.5) this.addShake(opts.sub ? sh * 0.42 : sh);
  };

  G.updateDelayed = function (dt) {
    for (let i = this.delayed.length - 1; i >= 0; i--) {
      const d = this.delayed[i]; d.t -= dt;
      if (d.t <= 0) {
        this.delayed.splice(i, 1);
        this.explodeAt(d.x, d.y, d.radius, d.dmg, d.fw, d.chain, d.style, { sub: true, noSub: true });
      }
    }
  };

  G.shotHitsSolid = function (x, y) {
    for (let i = 0; i < FW.BRAZIERS.length; i++) {
      const b = FW.BRAZIERS[i];
      if (U.dist(x, y, b[0], b[1]) < 29) return true;
    }
    for (let i = 0; i < FW.PLANTERS.length; i++) {
      const p = FW.PLANTERS[i];
      const nx = U.clamp(x, p.x, p.x + p.w), ny = U.clamp(y, p.y, p.y + p.h);
      if (U.dist(x, y, nx, ny) < 4) return true;
    }
    return false;
  };

  G.updateShots = function (dt) {
    const shots = this.shots;
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i];
      if (s.kind === 'lob') {
        s.t += dt;
        const k = Math.min(1, s.t / s.dur);
        s.x = U.lerp(s.sx, s.tx, k); s.y = U.lerp(s.sy, s.ty, k);
        s.h = Math.sin(k * Math.PI) * s.arc + k * 18;
        if (k >= 1) {
          shots.splice(i, 1);
          this.explodeAt(s.tx, s.ty, s.radius, s.dmg, s.fw, s.chain, s.style);
        }
        continue;
      }
      const speed = Math.hypot(s.vx, s.vy);
      const steps = Math.max(1, Math.ceil((speed * dt) / 22));
      let hit = false;
      for (let st = 0; st < steps && !hit; st++) {
        s.px = s.x; s.py = s.y;
        if (s.curve) {
          s.angle += s.curveDir * s.curve * (dt / steps);
          s.vx = Math.cos(s.angle) * s.speed; s.vy = Math.sin(s.angle) * s.speed;
        }
        s.x += s.vx * (dt / steps); s.y += s.vy * (dt / steps);
        s.life -= dt / steps;
        let boom = false;
        if (s.x < INSET + 8 || s.x > W - INSET - 8 || s.y < INSET + 8 || s.y > H - INSET - 8 || this.shotHitsSolid(s.x, s.y)) {
          s.x = U.clamp(s.x, INSET + 10, W - INSET - 10); s.y = U.clamp(s.y, INSET + 10, H - INSET - 10); boom = true;
        }
        if (!boom) {
          for (let j = 0; j < this.enemies.length; j++) {
            const e = this.enemies[j]; if (e.dead) continue;
            if (U.dist(s.x, s.y, e.x, e.y) < e.r + (s.candle ? 7 : 9)) { boom = true; break; }
          }
        }
        if (!boom) {
          for (let j = 0; j < this.props.length; j++) {
            const pr = this.props[j]; if (pr.dead) continue;
            if (U.dist(s.x, s.y, pr.x, pr.y) < pr.r * 0.86 + 6) { boom = true; break; }
          }
        }
        if (!boom && s.life <= 0) boom = true;
        if (boom) {
          shots.splice(i, 1); hit = true;
          this.explodeAt(s.x, s.y, s.radius, s.dmg, s.fw, s.chain, s.style);
        }
      }
      if (hit) continue;
      s.trailT -= dt;
      if (s.trailT <= 0) {
        s.trailT = 0.018;
        const cols = s.colors;
        this.emitPart(s.x + U.rand(-2, 2), s.y + U.rand(-2, 2),
          -s.vx * 0.08 + U.rand(-14, 14), -s.vy * 0.08 + U.rand(-14, 14),
          U.rand(0.15, 0.32), s.candle ? 1.3 : U.rand(1.3, 2.2),
          Math.random() < 0.45 ? '#ffffff' : cols[Math.floor(Math.random() * cols.length)], { drag: 2.2 });
      }
    }
  };

  G.updateDeploy = function (dt) {
    const p = this.player;
    for (let i = this.deploy.length - 1; i >= 0; i--) {
      const d = this.deploy[i];
      if (d.kind === 'mine') {
        d.arm -= dt; d.timer += dt;
        let trigger = false;
        if (d.arm <= 0) {
          for (let j = 0; j < this.enemies.length; j++) {
            const e = this.enemies[j];
            if (!e.dead && U.dist(d.x, d.y, e.x, e.y) <= d.trigger + e.r * 0.5) { trigger = true; break; }
          }
        }
        if (trigger || d.timer >= d.fuse) {
          this.deploy.splice(i, 1);
          this.explodeAt(d.x, d.y, d.radius, d.dmg, d.fw, d.chain, d.fw.stats.style);
        }
      } else {
        d.timer += dt; d.spin += dt * 5.4; d.tickT -= dt;
        if (Math.random() < 0.65) {
          const a = d.spin * 1.8 + Math.random() * TAU;
          const rx = Math.cos(a) * d.radius * 0.62, ry = Math.sin(a) * d.radius * 0.62;
          const col = d.fw.colors[Math.floor(Math.random() * d.fw.colors.length)];
          this.emitPart(d.x + rx, d.y + ry, -Math.sin(a) * U.rand(40, 130) - rx * 0.8, Math.cos(a) * U.rand(40, 130) - ry * 0.8,
            U.rand(0.2, 0.45), U.rand(1.3, 2.4), col, { drag: 2.1 });
        }
        if (d.tickT <= 0) {
          d.tickT = d.tick;
          let hit = false;
          for (let j = 0; j < this.enemies.length; j++) {
            const e = this.enemies[j]; if (e.dead) continue;
            if (U.dist(d.x, d.y, e.x, e.y) <= d.radius + e.r * 0.4) { this.damageEnemy(e, d.dmg, d.chain, d.x, d.y); hit = true; }
          }
          for (let j = 0; j < this.props.length; j++) {
            const pr = this.props[j]; if (pr.dead) continue;
            if (U.dist(d.x, d.y, pr.x, pr.y) <= d.radius + pr.r * 0.3) { this.damageProp(pr, d.dmg * 0.8, d.chain); hit = true; }
          }
          if (hit) this.noteChain(d.chain);
          FW.Sound.spark();
          for (let k = 0; k < 3; k++) {
            const a = Math.random() * TAU, r = d.radius * U.rand(0.35, 0.92);
            this.emitPart(d.x + Math.cos(a) * r, d.y + Math.sin(a) * r, -Math.sin(a) * 90, Math.cos(a) * 90,
              U.rand(0.22, 0.42), U.rand(1.4, 2.4), d.fw.colors[k % d.fw.colors.length], { drag: 2.1 });
          }
        }
        if (d.timer >= d.duration) {
          this.deploy.splice(i, 1);
          this.explodeAt(d.x, d.y, d.radius * 0.82, d.dmg * 1.6, d.fw, d.chain, 'ring', { noSub: true });
        }
      }
    }
  };
})();
