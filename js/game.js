/* FIREWORK-ER — core game state, lifecycle, waves, player and HUD */
(function () {
  'use strict';
  const FW = window.FW;
  const U = FW.U;
  const TAU = Math.PI * 2;
  const W = FW.WORLD_W, H = FW.WORLD_H, INSET = FW.ARENA_INSET;
  const partCount = 1500;

  const ENEMY_DEFS = {
    imp: { name: 'Spark Imp', hp: 52, speed: 92, r: 19, dmg: 8, score: 40, drop: 0.26, color: '#9a5cff', accent: '#ff5fd2' },
    runner: { name: 'Fuse Runner', hp: 34, speed: 174, r: 15, dmg: 7, score: 55, drop: 0.24, color: '#ff5a3c', accent: '#ffe14a' },
    turret: { name: 'Flare Turret', hp: 104, speed: 0, r: 26, dmg: 11, score: 95, drop: 0.34, color: '#ff9a1f', accent: '#3cf6ff', ranged: true, fireEvery: 2.1, shotSpeed: 330 },
    brute: { name: 'Cinder Brute', hp: 220, speed: 64, r: 33, dmg: 17, score: 170, drop: 0.4, color: '#7b3cff', accent: '#ff4f6a' },
    colossus: { name: 'Siege Colossus', hp: 2500, speed: 56, r: 66, dmg: 22, score: 2600, drop: 1, color: '#ff3b4f', accent: '#ffd257', boss: true }
  };

  const PROP_DEFS = {
    crate: { name: 'Supply Crate', hp: 62, r: 27, drop: 1, score: 25, color: '#f0a34a', accent: '#ffd257' },
    barrel: { name: 'Powder Barrel', hp: 46, r: 24, drop: 1, score: 25, color: '#ff5a4a', accent: '#ffe14a' },
    dummy: { name: 'Training Dummy', hp: 78, r: 22, drop: 0.6, score: 20, color: '#e2b66b', accent: '#ff6a7a' },
    pod: { name: 'Supply Pod', hp: 42, r: 27, drop: 2, score: 35, color: '#3cf6ff', accent: '#ffffff' }
  };

  const WAVE_DEFS = [
    { imp: 6, runner: 0, turret: 0, brute: 0, props: 4, banner: 'Light up the Gala grounds.' },
    { imp: 7, runner: 4, turret: 0, brute: 0, props: 4, banner: 'Fuse Runners incoming — keep moving.' },
    { imp: 8, runner: 4, turret: 2, brute: 0, props: 5, banner: 'Flare Turrets are locking on.' },
    { imp: 8, runner: 5, turret: 2, brute: 1, props: 5, banner: 'A Cinder Brute joins the party.' },
    { imp: 9, runner: 6, turret: 3, brute: 2, props: 5, banner: 'Halfway there. Turn up the heat.' },
    { imp: 10, runner: 7, turret: 3, brute: 2, props: 5, banner: 'The Gala Guard is out in force.' },
    { imp: 11, runner: 7, turret: 4, brute: 3, props: 6, banner: 'Things are getting loud.' },
    { imp: 12, runner: 8, turret: 4, brute: 3, props: 6, banner: 'No pressure, Marine.' },
    { imp: 13, runner: 9, turret: 5, brute: 4, props: 6, banner: 'One last surge before the Colossus.' },
    { imp: 5, runner: 0, turret: 2, brute: 0, boss: 1, props: 6, banner: 'Destroy the Siege Colossus.' }
  ];

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function $(id) { return document.getElementById(id); }

  const parts = [];
  for (let i = 0; i < partCount; i++) parts.push({ life: 0, x: 0, y: 0, vx: 0, vy: 0, size: 1, color: '#fff', drag: 1.6, gravity: 0, twinkle: 0, seed: 0, kind: 'spark' });

  const G = {
    canvas: null, ctx: null, arena: null, sky: null,
    mode: 'sky', paused: false, last: 0, animT: 0, shake: 0,
    view: { w: 0, h: 0, dpr: 1, zoom: 1 },
    camX: 1100, camY: 750,
    player: null, run: null, boss: null, spawnQueue: [], chainSeq: 0, chainKills: {},
    enemies: [], props: [], pickups: [], shots: [], enemyShots: [], deploy: [], delayed: [],
    parts: parts, pcur: 0, shockwaves: [], flashes: [], floaters: [], minimapPings: [],
    keys: {}, mouse: { sx: 0, sy: 0, worldX: 1200, worldY: 700, down: false },
    touchMode: false, touch: { mx: 0, my: 0, ax: 0, ay: 0, aimMag: 0, moveActive: false, aimActive: false, usingAim: false },
    ENEMY_DEFS: ENEMY_DEFS, PROP_DEFS: PROP_DEFS, WAVE_DEFS: WAVE_DEFS
  };
  FW.Game = G;

  /* ================================================================ collision */
  G.solidAt = function (x, y, r, withProps) {
    if (x < INSET + r || x > W - INSET - r || y < INSET + r || y > H - INSET - r) return true;
    for (let i = 0; i < FW.BRAZIERS.length; i++) {
      const b = FW.BRAZIERS[i];
      if (U.dist(x, y, b[0], b[1]) < r + 33) return true;
    }
    for (let i = 0; i < FW.PLANTERS.length; i++) {
      const p = FW.PLANTERS[i];
      const nx = U.clamp(x, p.x, p.x + p.w), ny = U.clamp(y, p.y, p.y + p.h);
      if (U.dist(x, y, nx, ny) < r) return true;
    }
    if (withProps) {
      for (let i = 0; i < this.props.length; i++) {
        const pr = this.props[i];
        if (!pr.dead && U.dist(x, y, pr.x, pr.y) < r + pr.r * 0.74) return true;
      }
    }
    return false;
  };

  G.moveEnt = function (ent, mx, my, r, withProps) {
    if (mx) { const nx = ent.x + mx; if (!this.solidAt(nx, ent.y, r, withProps)) ent.x = nx; }
    if (my) { const ny = ent.y + my; if (!this.solidAt(ent.x, ny, r, withProps)) ent.y = ny; }
  };

  G.safePoint = function (x, y, r) {
    x = U.clamp(x, INSET + r + 8, W - INSET - r - 8);
    y = U.clamp(y, INSET + r + 8, H - INSET - r - 8);
    if (!this.solidAt(x, y, r, false)) return { x: x, y: y };
    for (let ring = 1; ring <= 8; ring++) {
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * TAU, d = ring * 34;
        const nx = U.clamp(x + Math.cos(ang) * d, INSET + r + 8, W - INSET - r - 8);
        const ny = U.clamp(y + Math.sin(ang) * d, INSET + r + 8, H - INSET - r - 8);
        if (!this.solidAt(nx, ny, r, false)) return { x: nx, y: ny };
      }
    }
    return { x: U.clamp(x, INSET + r + 8, W - INSET - r - 8), y: U.clamp(y, INSET + r + 8, H - INSET - r - 8) };
  };

  G.randomFreeSpot = function (minPlayerDist, r) {
    const p = this.player;
    for (let t = 0; t < 80; t++) {
      const x = U.rand(INSET + 100 + r, W - INSET - 100 - r);
      const y = U.rand(INSET + 100 + r, H - INSET - 100 - r);
      if (p && U.dist(x, y, p.x, p.y) < minPlayerDist) continue;
      if (this.solidAt(x, y, r + 10, false)) continue;
      let bad = false;
      for (let i = 0; i < this.props.length; i++) { const pr = this.props[i]; if (!pr.dead && U.dist(x, y, pr.x, pr.y) < r + pr.r + 52) { bad = true; break; } }
      if (!bad) return { x: x, y: y };
    }
    return null;
  };

  G.randomEdgeSpawn = function (minDist) {
    const p = this.player;
    for (let t = 0; t < 40; t++) {
      const side = Math.floor(Math.random() * 4);
      let x, y;
      if (side === 0) { x = INSET + 72; y = U.rand(INSET + 80, H - INSET - 80); }
      else if (side === 1) { x = W - INSET - 72; y = U.rand(INSET + 80, H - INSET - 80); }
      else if (side === 2) { x = U.rand(INSET + 80, W - INSET - 80); y = INSET + 72; }
      else { x = U.rand(INSET + 80, W - INSET - 80); y = H - INSET - 72; }
      if (p && U.dist(x, y, p.x, p.y) < minDist) continue;
      if (this.solidAt(x, y, 30, false)) continue;
      return this.safePoint(x, y, 28);
    }
    return this.safePoint(INSET + 90, INSET + 90, 28);
  };

  /* ================================================================ helpers */
  G.muzzle = function (p) {
    const a = p.aim;
    return { x: p.x + Math.cos(a) * 42 - Math.sin(a) * 15, y: p.y + Math.sin(a) * 42 + Math.cos(a) * 15 };
  };
  G.addShake = function (n) {
    if (FW.App && FW.App.profile && FW.App.profile.settings && FW.App.profile.settings.shake === false) return;
    this.shake = Math.min(18, Math.max(this.shake, n));
  };
  G.comboMult = function () {
    const run = this.run; if (!run) return 1;
    return 1 + Math.min(3, Math.floor(run.combo / 5) * 0.25);
  };
  G.addFloater = function (x, y, text, color, size) {
    this.floaters.push({ x: x, y: y, text: text, color: color || '#fff3d6', size: size || 15, life: 1.05, maxLife: 1.05 });
    if (this.floaters.length > 46) this.floaters.shift();
  };
  G.gainScore = function (base, x, y, quiet) {
    const run = this.run; if (!run) return 0;
    const pts = Math.round(base * this.comboMult());
    run.score += pts;
    FW.App.bumpStat('bestScore', run.score, 'max');
    if (!quiet && x !== undefined) this.addFloater(x, y - 12, '+' + pts, this.comboMult() >= 1.5 ? '#ffe08a' : '#fff3d6', 15 + Math.min(7, this.comboMult() * 2));
    return pts;
  };

  G.showBanner = function (kicker, title, sub, cls, duration) {
    const el = $('wave-banner'); if (!el) return;
    $('wave-banner-kicker').textContent = kicker || '';
    $('wave-banner-title').textContent = title || '';
    $('wave-banner-sub').textContent = sub || '';
    el.className = 'wave-banner ' + (cls || '');
    el.hidden = false;
    void el.offsetWidth;
    clearTimeout(this._bannerTimer);
    this._bannerTimer = setTimeout(function () { el.hidden = true; }, duration || 1900);
  };

  /* ================================================================ lifecycle */
  G.init = function (canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.arena = FW.buildArena();
    this.sky = new FW.SkyShow();
    this.mode = 'sky';
    this.resize();
    this.setupInput();
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      this.touchMode = true; document.body.classList.add('touch-mode');
    }
    this.last = performance.now();
    const self = this;
    this._frame = function (now) { self.loop(now); };
    requestAnimationFrame(this._frame);
  };

  G.resize = function () {
    const w = window.innerWidth, h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, w > 2200 ? 1.5 : 2);
    const v = this.view;
    if (v.w === w && v.h === h && v.dpr === dpr) return;
    v.w = w; v.h = h; v.dpr = dpr;
    this.canvas.width = Math.max(2, Math.round(w * dpr));
    this.canvas.height = Math.max(2, Math.round(h * dpr));
    v.zoom = Math.max(w / 1460, h / 960, 0.6);
  };

  G.loop = function (now) {
    requestAnimationFrame(this._frame);
    const dt = Math.min(0.045, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    this.resize();
    const ctx = this.ctx;
    if (this.mode === 'sky') {
      this.sky.update(dt);
      this.sky.render(ctx, this.view.w, this.view.h);
      return;
    }
    if (this.mode === 'run') {
      if (!this.paused) this.update(dt);
    } else if (this.mode === 'over') {
      this.updateFxOnly(dt);
    }
    FW.GameRender.render(ctx, this, dt);
  };

  G.setPaused = function (v) {
    this.paused = !!v;
    if (v) { this.keys = {}; this.mouse.down = false; this.clearTouch(); }
  };

  G.pauseWithModal = function () {
    if (this.mode !== 'run' || !this.run || this.run.over) return;
    this.setPaused(true);
    FW.App.openModal('modal-pause');
    const el = $('pause-pack-count'); if (el) el.textContent = FW.App.profile.inventory.length + ' / ' + FW.PACK_CAPACITY;
  };

  G.resume = function () {
    if (this.mode !== 'run') return;
    this.setPaused(false);
    this.last = performance.now();
  };

  G.exitToMenu = function () {
    this.mode = 'sky'; this.paused = false;
    this.run = null; this.boss = null; this.keys = {}; this.mouse.down = false;
    this.clearTouch();
    const el = $('wave-banner'); if (el) el.hidden = true;
    clearTimeout(this._bannerTimer);
  };

  G.startRun = function () {
    const prof = FW.App.profile;
    this.mode = 'run'; this.paused = false; this.animT = 0; this.shake = 0;
    this.chainSeq = 0; this.chainKills = {}; this.boss = null;
    this.enemies.length = 0; this.props.length = 0; this.pickups.length = 0; this.shots.length = 0;
    this.enemyShots.length = 0; this.deploy.length = 0; this.delayed.length = 0; this.floaters.length = 0;
    this.shockwaves.length = 0; this.flashes.length = 0; this.spawnQueue = []; this.minimapPings.length = 0;
    for (let i = 0; i < this.parts.length; i++) this.parts[i].life = 0;
    const loadout = prof.loadout.slice(0, FW.LOADOUT_SIZE);
    if (!loadout.length) loadout.push('peony_rocket');
    const ammo = [], reloadT = [];
    for (let i = 0; i < loadout.length; i++) { const fw = FW.FW_BY_ID[loadout[i]]; ammo.push(fw.stats.mag); reloadT.push(0); }
    const p = {
      x: 1100, y: 770, r: 21, hp: 100, maxHp: 100, speed: 268, aim: 0, walk: 0,
      loadout: loadout, ammo: ammo, reloadT: reloadT, slot: 0, fireCd: 0,
      dashCd: 0, dashT: 0, dashDx: 0, dashDy: 0, iframes: 0, hurtFlash: 0, alive: true,
      muzzleFlash: 0, pal: FW.resolveSuit(prof.suit)
    };
    this.player = p;
    this.run = {
      active: true, over: false, victory: false, score: 0, kills: 0, propsKilled: 0,
      combo: 0, comboT: 0, wave: 0, waveTime: 0, waveState: 'intro', waveTimer: 0,
      waveDamaged: false, aerialLaunched: 0, time: 0, shots: 0, items: 0, damageTaken: 0,
      fullWarnT: 0, lastBonus: 0, bossWarned: false
    };
    this.view.zoom = Math.max(this.view.w / 1460, this.view.h / 960, 0.6);
    this.camX = p.x; this.camY = p.y - 20;
    this.mouse.sx = this.view.w * 0.68; this.mouse.sy = this.view.h * 0.42; this.mouse.down = false;
    this.touch.mx = this.touch.my = this.touch.ax = this.touch.ay = 0;
    this.touch.aimMag = 0; this.touch.moveActive = false; this.touch.aimActive = false;
    this.touch.usingAim = this.touchMode;
    this.keys = {};
    this.refreshAim();
    this.buildHudLoadout();
    this._hud = {};
    const hint = $('hud-hint'); if (hint) hint.classList.remove('fade');
    const mp = $('hud-maxpack'); if (mp) mp.hidden = prof.inventory.length < FW.PACK_CAPACITY;
    this.updateHud(true);
    FW.Sound.unlock();
    this.startWave(1);
    this.updateCamera(0.016, true);
    this.refreshAim();
  };

  /* ================================================================ waves */
  G.spawnWaveProps = function (count, wave) {
    const types = ['crate', 'barrel', 'dummy', 'pod'];
    for (let i = 0; i < count; i++) {
      let type;
      if (i === 0 && count >= 4) type = 'pod';
      else {
        const r = Math.random();
        type = r < 0.36 ? 'crate' : r < 0.64 ? 'barrel' : r < 0.85 ? 'dummy' : 'pod';
      }
      const def = PROP_DEFS[type];
      const pos = this.randomFreeSpot(320, def.r + 6);
      if (!pos) continue;
      const hp = Math.round(def.hp * (1 + 0.055 * (wave - 1)));
      this.props.push({ type: type, def: def, x: pos.x, y: pos.y, r: def.r, hp: hp, maxHp: hp, flash: 0, dead: false, seed: Math.random() * TAU, shakeT: 0 });
    }
  };

  G.startWave = function (n) {
    const def = WAVE_DEFS[n - 1], run = this.run;
    run.wave = n; run.waveState = 'intro'; run.waveTimer = n === 1 ? 1.6 : 1.45;
    run.waveTime = 0; run.waveDamaged = false; run.lastBonus = 0; run.bossWarned = false;
    this.boss = null; this.spawnQueue = [];
    this.enemies.length = 0; this.props.length = 0; this.deploy.length = 0;
    this.enemyShots.length = 0; this.delayed.length = 0;
    this.spawnWaveProps(def.props, n);
    const regular = [];
    const types = ['imp', 'runner', 'turret', 'brute'];
    for (let k = 0; k < types.length; k++) for (let i = 0; i < (def[types[k]] || 0); i++) regular.push(types[k]);
    shuffle(regular);
    if (def.boss) this.spawnQueue.push({ type: 'colossus', boss: true, at: 0.35 });
    for (let i = 0; i < regular.length; i++) {
      const at = i < 6 ? 0.45 + i * 0.24 : 1.9 + (i - 6) * 0.8;
      this.spawnQueue.push({ type: regular[i], at: at });
    }
    this.spawnQueue.sort(function (a, b) { return a.at - b.at; });
    const cls = def.boss ? 'danger' : ['', 'cyan', 'pink'][(n - 1) % 3];
    const kicker = def.boss ? 'FINAL WAVE · ROYAL GALA TOUR' : 'ROYAL GALA TOUR · WAVE ' + n + ' OF ' + FW.TOTAL_WAVES;
    this.showBanner(kicker, 'WAVE ' + n, def.banner, cls, 1950);
    FW.Sound.wave();
    FW.App.bumpStat('bestWave', n, 'max');
    this.updateHud(true);
  };

  G.spawnQueued = function (q) {
    if (q.boss) {
      const bx = 1100, by = this.player.y > 740 ? 320 : 1180;
      this.spawnEnemy('colossus', bx, by);
      this.addShake(11);
      FW.Sound.boom(1.6, 0.85);
      this.showBanner('WAVE 10 · FINAL BOSS', 'SIEGE COLOSSUS', 'A walking fortress of fireworks blocks the Gala. Bring it down.', 'danger', 2200);
      return;
    }
    const pos = this.randomEdgeSpawn(430);
    this.spawnEnemy(q.type, pos.x, pos.y);
  };

  G.spawnEnemy = function (type, x, y, opts) {
    const def = ENEMY_DEFS[type];
    const wave = this.run ? this.run.wave : 1;
    const hpScale = def.boss ? 1 + (wave - 1) * 0.035 : 1 + (wave - 1) * 0.105;
    const dmgScale = 1 + (wave - 1) * 0.045;
    const hp = Math.round(def.hp * hpScale);
    const sp = this.safePoint(x, y, def.r + 4);
    const e = {
      type: type, def: def, x: sp.x, y: sp.y, r: def.r, hp: hp, maxHp: hp,
      dmg: def.dmg * dmgScale, speed: def.speed, angle: 0, anim: Math.random() * 10, seed: Math.random() * TAU,
      flash: 0, touchCd: 0, fireT: def.ranged ? U.rand(1.2, 2.2) : (def.boss ? 2.0 : 0), summonT: 5.5,
      pattern: 0, dead: false, spawnT: 0.45, hitT: 0, wx: 0, wy: 0, strafe: Math.random() < 0.5 ? 1 : -1,
      opts: opts || {}
    };
    this.enemies.push(e);
    if (def.boss) this.boss = e;
    const cols = [def.color, def.accent, '#ffffff'];
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * TAU, d = def.r * U.rand(1.4, 2.6);
      this.emitPart(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, -Math.cos(a) * 140, -Math.sin(a) * 140, U.rand(0.25, 0.5), U.rand(1.6, 3), cols[i % 3], { drag: 2.4 });
    }
    this.shockwaves.push({ x: e.x, y: e.y, r: def.r * 0.4, maxR: def.r * 2.6, life: 0.35, maxLife: 0.35, width: 4, color: def.color });
    return e;
  };

  G.waveClear = function () {
    const run = this.run, p = this.player, n = run.wave;
    if (!run || run.waveState !== 'active') return;
    const bonus = 150 * n; run.lastBonus = bonus; run.score += bonus;
    FW.App.bumpStat('bestScore', run.score, 'max');
    this.addFloater(p.x, p.y - 48, '+' + bonus + ' WAVE BONUS', '#ffe08a', 21);
    if (!run.waveDamaged) FW.App.bumpStat('perfectWaves', 1, 'add');
    if (p.hp < p.maxHp) {
      p.hp = Math.min(p.maxHp, p.hp + 12);
      for (let i = 0; i < 16; i++) {
        const a = Math.random() * TAU, d = U.rand(8, 36);
        this.emitPart(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, Math.cos(a) * 30, Math.sin(a) * 30 - 40, U.rand(0.4, 0.8), U.rand(1.6, 2.6), i % 2 ? '#b8ff8a' : '#3cf6ff', { drag: 1.6, gravity: -30 });
      }
    }
    this.enemyShots.length = 0;
    if (n >= FW.TOTAL_WAVES) {
      run.waveState = 'victory'; run.waveTimer = 2.3;
      this.showBanner('ROYAL GALA TOUR', 'GALA COMPLETE', 'The sky belongs to the Royal Pyrotechnic Marines.', '', 2300);
      FW.Sound.victory(); this.addShake(8);
      const spots = [[520, 480], [1680, 500], [760, 980], [1500, 1010], [1100, 620]];
      const pal = [['#ffd257', '#ff48d2', '#3cf6ff'], ['#ff5a3c', '#ffe14a', '#ffffff'], ['#35f2b3', '#3cf6ff', '#b06bff'], ['#ff4f9a', '#ffd257', '#fff2c4'], ['#fff7e8', '#ffd257', '#3cf6ff']];
      for (let i = 0; i < spots.length; i++) this.spawnExplosionFx(spots[i][0], spots[i][1], 150 + i * 16, pal[i], ['chrysanthemum', 'ring', 'willow', 'palm', 'ring'][i], 1.5, 0.14 * i);
    } else {
      run.waveState = 'cleared'; run.waveTimer = 2.9;
      this.showBanner('WAVE ' + n + ' CLEARED', '+' + bonus + ' BONUS', run.waveDamaged ? 'Catch your breath, Marine.' : 'Flawless! Not a scratch on the suit.', 'cyan', 2150);
      FW.Sound.waveClear();
    }
    this.updateHud(true);
  };

  G.damagePlayer = function (amount, sx, sy) {
    const p = this.player, run = this.run;
    if (!p || !run || !run.active || run.over || this.mode !== 'run' || this.paused) return;
    if (p.iframes > 0 || p.dashT > 0) return;
    const dmg = Math.max(1, Math.round(amount));
    p.hp = Math.max(0, p.hp - dmg); p.iframes = 0.45; p.hurtFlash = 0.36;
    run.waveDamaged = true; run.damageTaken += dmg; run.combo = 0; run.comboT = 0;
    this.addShake(7 + dmg * 0.3); FW.Sound.hurt();
    if (sx !== undefined) {
      const dx = p.x - sx, dy = p.y - sy, d = Math.sqrt(dx * dx + dy * dy) || 1;
      this.moveEnt(p, (dx / d) * 15, (dy / d) * 15, p.r, true);
    }
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * TAU, sp = U.rand(40, 190);
      this.emitPart(p.x, p.y, Math.cos(a) * sp, Math.sin(a) * sp, U.rand(0.2, 0.45), U.rand(1.6, 2.8), i % 3 === 0 ? '#ffffff' : i % 2 ? '#ff5a5a' : '#ff9a3c', { drag: 2.2 });
    }
    this.addFloater(p.x, p.y - 34, '-' + dmg, '#ff8b93', 18);
    this.updateHud(true);
    if (p.hp <= 0) {
      p.alive = false;
      this.spawnExplosionFx(p.x, p.y, 130, ['#ff5a3c', '#ffd257', '#3cf6ff'], 'peony', 1.4, 0);
      this.addShake(16); FW.Sound.boom(1.7, 1);
      this.endRun(false);
    }
  };

  G.endRun = function (victory) {
    const run = this.run; if (!run || run.over) return;
    run.over = true; run.victory = !!victory; run.active = false;
    run.waveState = victory ? 'victory' : 'defeat';
    this.mode = 'over'; this.paused = false; this.keys = {}; this.mouse.down = false; this.clearTouch();
    const el = $('wave-banner'); if (el) el.hidden = true;
    const summary = {
      victory: !!victory, score: run.score, wave: run.wave, kills: run.kills, props: run.propsKilled,
      time: run.time, items: run.items, shots: run.shots, damageTaken: run.damageTaken,
      aerialLaunched: run.aerialLaunched, bestChain: 0
    };
    FW.App.recordRunEnd(summary);
    if (victory) FW.Sound.victory(); else FW.Sound.gameover();
    this.updateHud(true);
    FW.App.showEnd(summary);
  };

  /* ================================================================ player */
  G.startReload = function (auto) {
    const p = this.player; if (!p) return;
    const i = p.slot, fw = FW.FW_BY_ID[p.loadout[i]];
    if (p.reloadT[i] > 0 || p.ammo[i] >= fw.stats.mag) return;
    p.reloadT[i] = Math.max(0.35, fw.stats.reload);
    FW.Sound.reload();
  };

  G.selectSlot = function (i, sound) {
    const p = this.player; if (!p || i < 0 || i >= p.loadout.length || i === p.slot) return;
    if (p.reloadT[p.slot] > 0) p.reloadT[p.slot] = 0;
    p.slot = i; p.fireCd = Math.max(p.fireCd, 0.14);
    if (sound) FW.Sound.equip();
    this.updateHud(true);
  };

  G.cycleSlot = function (dir) {
    const p = this.player; if (!p || p.loadout.length < 2) return;
    const n = p.loadout.length;
    this.selectSlot(((p.slot + dir) % n + n) % n, true);
  };

  G.tryDash = function () {
    const p = this.player;
    if (!p || !this.run || !this.run.active || this.run.over || this.paused) return;
    if (p.dashCd > 0 || p.dashT > 0) return;
    const inp = this.getInputVector();
    let dx = inp.x, dy = inp.y;
    if (Math.hypot(dx, dy) < 0.2) { dx = Math.cos(p.aim); dy = Math.sin(p.aim); }
    const m = Math.hypot(dx, dy) || 1;
    p.dashDx = dx / m; p.dashDy = dy / m; p.dashT = 0.17; p.dashCd = 1.35;
    p.iframes = Math.max(p.iframes, 0.32);
    FW.Sound.dash(); this.addShake(2.5);
    for (let i = 0; i < 10; i++) {
      const a = Math.atan2(-p.dashDy, -p.dashDx) + U.rand(-0.6, 0.6), sp = U.rand(50, 180);
      this.emitPart(p.x, p.y, Math.cos(a) * sp, Math.sin(a) * sp, U.rand(0.2, 0.45), U.rand(1.4, 2.6), i % 2 ? '#3cf6ff' : '#ffffff', { drag: 2.4 });
    }
  };

  G.getInputVector = function () {
    const k = this.keys; let x = 0, y = 0;
    if (k.KeyA || k.ArrowLeft) x -= 1;
    if (k.KeyD || k.ArrowRight) x += 1;
    if (k.KeyW || k.ArrowUp) y -= 1;
    if (k.KeyS || k.ArrowDown) y += 1;
    if (this.touch.moveActive) { x += this.touch.mx; y += this.touch.my; }
    const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; }
    return { x: x, y: y, mag: Math.min(1, m) };
  };

  G.refreshAim = function () {
    const v = this.view, z = v.zoom || 1;
    this.mouse.worldX = (this.mouse.sx - v.w / 2) / z + this.camX;
    this.mouse.worldY = (this.mouse.sy - v.h / 2) / z + this.camY;
  };

  G.aimTarget = function (p) {
    if (this.touchMode && this.touch.usingAim) {
      return { x: p.x + Math.cos(p.aim) * 360, y: p.y + Math.sin(p.aim) * 360 };
    }
    return { x: this.mouse.worldX, y: this.mouse.worldY };
  };

  G.updateCamera = function (dt, snap) {
    const v = this.view, p = this.player; if (!p) return;
    const z = Math.max(v.w / 1460, v.h / 960, 0.6);
    v.zoom = z;
    const vw = v.w / z, vh = v.h / z;
    let tx = p.x + Math.cos(p.aim) * 46, ty = p.y + Math.sin(p.aim) * 46 - 16;
    if (vw >= W) tx = W / 2; else tx = U.clamp(tx, vw / 2, W - vw / 2);
    if (vh >= H) ty = H / 2; else ty = U.clamp(ty, vh / 2, H - vh / 2);
    const k = snap ? 1 : 1 - Math.exp(-5.5 * dt);
    this.camX += (tx - this.camX) * k; this.camY += (ty - this.camY) * k;
    this.shake *= Math.exp(-6.5 * dt);
    if (this.shake < 0.05) this.shake = 0;
  };

  G.updatePlayer = function (dt) {
    const p = this.player, run = this.run;
    p.iframes = Math.max(0, p.iframes - dt);
    p.hurtFlash = Math.max(0, p.hurtFlash - dt);
    p.muzzleFlash = Math.max(0, p.muzzleFlash - dt);
    p.fireCd = Math.max(0, p.fireCd - dt);
    p.dashCd = Math.max(0, p.dashCd - dt);
    for (let i = 0; i < p.loadout.length; i++) {
      if (p.reloadT[i] > 0) {
        p.reloadT[i] -= dt;
        if (p.reloadT[i] <= 0) {
          p.reloadT[i] = 0;
          const fw = FW.FW_BY_ID[p.loadout[i]];
          p.ammo[i] = fw.stats.mag;
          if (i === p.slot) FW.Sound.reload();
        }
      }
    }
    const inp = this.getInputVector();
    if (p.dashT > 0) {
      p.dashT -= dt;
      const sp = 900;
      this.moveEnt(p, p.dashDx * sp * dt, p.dashDy * sp * dt, p.r, true);
      if (Math.random() < 0.85) this.emitPart(p.x + U.rand(-8, 8), p.y + U.rand(-8, 8), -p.dashDx * 60 + U.rand(-20, 20), -p.dashDy * 60 + U.rand(-20, 20), U.rand(0.18, 0.34), U.rand(1.4, 2.4), Math.random() < 0.5 ? '#3cf6ff' : '#ffffff', { drag: 2.2 });
    } else if (inp.mag > 0.05) {
      const sp = p.speed;
      this.moveEnt(p, inp.x * sp * dt, inp.y * sp * dt, p.r, true);
      p.walk += dt * 10 * Math.min(1, inp.mag);
    }
    const tgt = this.aimTarget(p);
    if (this.touchMode && this.touch.aimActive && this.touch.aimMag > 0.22) {
      p.aim = Math.atan2(this.touch.ay, this.touch.ax);
    } else {
      p.aim = Math.atan2(tgt.y - p.y, tgt.x - p.x);
    }
    let wantFire = this.mouse.down;
    if (this.touchMode && this.touch.aimActive && this.touch.aimMag > 0.25) wantFire = true;
    if (wantFire && p.alive) this.tryFire();
  };

  G.update = function (dt) {
    const run = this.run, p = this.player;
    if (!run || !p || run.over) return;
    this.animT += dt; run.time += dt;
    if (run.comboT > 0) { run.comboT -= dt; if (run.comboT <= 0) { run.combo = 0; run.comboT = 0; } }
    if (run.fullWarnT > 0) run.fullWarnT -= dt;
    if (run.waveState === 'intro') {
      run.waveTimer -= dt;
      if (run.waveTimer <= 0) { run.waveState = 'active'; run.waveTime = 0; }
    } else if (run.waveState === 'cleared' || run.waveState === 'victory') {
      run.waveTimer -= dt;
      if (run.waveTimer <= 0) {
        if (run.wave >= FW.TOTAL_WAVES) this.endRun(true);
        else this.startWave(run.wave + 1);
        if (run.over) return;
      }
    } else if (run.waveState === 'active') {
      run.waveTime += dt;
      while (this.spawnQueue.length && this.spawnQueue[0].at <= run.waveTime) {
        this.spawnQueued(this.spawnQueue.shift());
      }
    }
    this.updatePlayer(dt);
    this.updateShots(dt);
    this.updateDelayed(dt);
    this.updateDeploy(dt);
    this.updateEnemies(dt);
    this.updateEnemyShots(dt);
    this.updatePickups(dt);
    if (this.run.over) return;
    if (run.waveState === 'active' && this.spawnQueue.length === 0 && this.enemies.length === 0) this.waveClear();
    this.updateCamera(dt, false);
    this.refreshAim();
    this.updateFx(dt);
    this.updateHud(false);
  };

  /* ================================================================ HUD */
  G.buildHudLoadout = function () {
    const wrap = $('hud-loadout'); if (!wrap) return;
    wrap.innerHTML = ''; this._slotEls = [];
    const p = this.player;
    for (let i = 0; i < FW.LOADOUT_SIZE; i++) {
      if (i < p.loadout.length) {
        const fw = FW.FW_BY_ID[p.loadout[i]];
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'hud-fw'; btn.dataset.slot = i;
        btn.style.setProperty('--c1', fw.colors[0]); btn.style.setProperty('--c2', fw.colors[1] || fw.colors[0]);
        btn.title = fw.name;
        btn.innerHTML = '<span class="hf-key">' + (i + 1) + '</span><span class="hf-icon">' + fw.icon + '</span>' +
          '<span class="hf-copy"><span class="hf-name">' + fw.name + '</span><span class="hf-ammo"></span></span>' +
          '<span class="hf-reload"><i></i></span>';
        btn.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          G.selectSlot(i, true);
        });
        wrap.appendChild(btn);
        this._slotEls.push({ root: btn, ammo: btn.querySelector('.hf-ammo'), fill: btn.querySelector('.hf-reload i'), fw: fw });
      } else {
        const d = document.createElement('div');
        d.className = 'hud-fw empty-slot'; d.title = 'Equip more fireworks in the Armory';
        d.textContent = '+'; wrap.appendChild(d); this._slotEls.push(null);
      }
    }
  };

  G.updateHud = function (force) {
    const run = this.run, p = this.player; if (!run || !p) return;
    const h = this._hud || (this._hud = {});
    const set = function (key, val, fn) { if (force || h[key] !== val) { h[key] = val; fn(val); } };
    set('score', run.score, function (v) { $('hud-score').textContent = v.toLocaleString('en-US'); });
    set('wave', run.wave, function (v) { $('hud-wave').textContent = v; });
    const mult = this.comboMult();
    const comboStr = '×' + mult.toFixed(2).replace(/0$/, '') + '|' + (mult > 1 ? '1' : '0');
    set('combo', comboStr, function (v) {
      const a = v.split('|'), el = $('hud-combo');
      el.textContent = a[0]; el.classList.toggle('hot', a[1] === '1');
    });
    const hp = Math.ceil(p.hp);
    set('hp', hp, function (v) {
      $('hud-hp-text').textContent = v;
      const ratio = v / p.maxHp, fill = $('hud-hp-fill');
      fill.style.width = Math.max(0, Math.min(100, ratio * 100)) + '%';
      fill.className = ratio < 0.3 ? 'low' : ratio < 0.6 ? 'mid' : '';
      $('hud-hp-text').style.color = ratio < 0.3 ? '#ff7b83' : ratio < 0.6 ? '#ffd257' : '#9dffb0';
    });
    // Objective line.
    let obj;
    const alive = this.enemies.length;
    if (run.waveState === 'intro') obj = 'WAVE ' + run.wave + ' INCOMING — GET READY';
    else if (run.waveState === 'cleared') obj = 'WAVE ' + run.wave + ' CLEARED · +' + run.lastBonus + ' BONUS';
    else if (run.waveState === 'victory' || run.waveState === 'defeat') obj = run.waveState === 'victory' ? 'GALA COMPLETE' : 'DEPLOYMENT FAILED';
    else if (this.boss && !this.boss.dead) obj = 'DESTROY THE SIEGE COLOSSUS' + (alive + this.spawnQueue.length > 1 ? ' · ' + (alive + this.spawnQueue.length - 1) + ' ESCORTS' : '');
    else {
      const rem = alive + this.spawnQueue.length;
      obj = 'ELIMINATE ' + rem + ' HOSTILE' + (rem === 1 ? '' : 'S') + ' · WAVE ' + run.wave + ' / ' + FW.TOTAL_WAVES;
    }
    set('obj', obj, function (v) { $('hud-objective').textContent = v; });
    // Boss bar.
    const boss = this.boss && !this.boss.dead ? this.boss : null;
    set('bossVis', !!boss, function (v) { $('hud-boss').hidden = !v; });
    if (boss) {
      const pct = Math.max(0, Math.round((boss.hp / boss.maxHp) * 100));
      set('bossPct', pct, function (v) {
        $('hud-boss-val').textContent = v + '%';
        $('hud-boss-fill').style.width = v + '%';
      });
    }
    // Holo-Pack.
    if (FW.App && FW.App.profile) {
      const inv = FW.App.profile.inventory.length;
      set('pack', inv, function (v) {
        $('hud-pack-count').textContent = v + ' / ' + FW.PACK_CAPACITY;
        $('hud-pack').classList.toggle('full', v >= FW.PACK_CAPACITY);
        $('hud-maxpack').hidden = v < FW.PACK_CAPACITY;
      });
    }
    // Dash meter.
    set('dash', Math.round(Math.max(0, 1 - p.dashCd / 1.35) * 100), function (v) {
      $('dash-fill').style.width = v + '%';
      $('dash-chip').classList.toggle('ready', v >= 100);
    });
    // Loadout slots.
    if (this._slotEls) {
      for (let i = 0; i < this._slotEls.length; i++) {
        const el = this._slotEls[i]; if (!el) continue;
        const ammo = p.ammo[i], fw = el.fw;
        set('ammo' + i, ammo + '/' + fw.stats.mag, function (v) { el.ammo.textContent = v; });
        set('slot' + i, p.slot === i, function (v) { el.root.classList.toggle('active', v); });
        const rel = p.reloadT[i] > 0;
        set('rel' + i, rel, function (v) { el.root.classList.toggle('reloading', v); });
        set('empty' + i, ammo === 0, function (v) { el.root.classList.toggle('empty', v); });
        if (rel) {
          const pct = Math.round(Math.max(0, Math.min(1, 1 - p.reloadT[i] / Math.max(0.35, fw.stats.reload))) * 100);
          set('relp' + i, pct, function (v) { el.fill.style.width = v + '%'; });
        }
      }
    }
  };

  /* ================================================================ input */
  G.keyDown = function (code, e) {
    if (this.mode !== 'run' || this.paused || !this.run || this.run.over) return false;
    this.keys[code] = true;
    if (code === 'Space') { if (e && !e.repeat) this.tryDash(); if (e) e.preventDefault(); }
    else if (code === 'KeyR') this.startReload(false);
    else if (code === 'KeyQ') this.cycleSlot(-1);
    else if (code === 'KeyE') this.cycleSlot(1);
    else if (/^Digit[1-6]$/.test(code)) this.selectSlot(parseInt(code.slice(5), 10) - 1, true);
    if (e && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(code) >= 0) e.preventDefault();
    return true;
  };

  G.keyUp = function (code) { this.keys[code] = false; };

  G.clearTouch = function () {
    const t = this.touch;
    t.mx = 0; t.my = 0; t.ax = 0; t.ay = 0; t.aimMag = 0; t.moveActive = false; t.aimActive = false;
    if (this._resetSticks) this._resetSticks();
  };

  G.setupInput = function () {
    const self = this, cvs = this.canvas;
    const setMouse = function (e) {
      self.mouse.sx = e.clientX; self.mouse.sy = e.clientY;
    };
    cvs.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        setMouse(e);
        if (self.touchMode) { self.touch.usingAim = false; }
      }
    });
    cvs.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        if (e.button !== 0) return;
        setMouse(e); self.mouse.down = true; FW.Sound.unlock(); e.preventDefault();
      } else {
        if (!self.touchMode) { self.touchMode = true; document.body.classList.add('touch-mode'); if (self.touch) self.touch.usingAim = true; }
      }
    });
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse' && self.mouse.down) setMouse(e);
    });
    window.addEventListener('pointerup', function (e) {
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') self.mouse.down = false;
    });
    window.addEventListener('pointercancel', function () { self.mouse.down = false; });
    cvs.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    window.addEventListener('blur', function () {
      self.keys = {}; self.mouse.down = false; self.clearTouch();
    });

    // Touch sticks.
    const resets = [];
    function bindStick(el, which) {
      if (!el) return;
      const base = el.querySelector('.stick-base'), knob = el.querySelector('.stick-knob');
      let pid = null, cx = 0, cy = 0, maxR = 44;
      function apply(e) {
        if (pid !== e.pointerId) return;
        let dx = e.clientX - cx, dy = e.clientY - cy;
        const len = Math.hypot(dx, dy);
        if (len > maxR) { dx = (dx / len) * maxR; dy = (dy / len) * maxR; }
        knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        const nx = dx / maxR, ny = dy / maxR, mag = Math.min(1, len / maxR);
        if (which === 'move') { self.touch.mx = nx; self.touch.my = ny; self.touch.moveActive = true; }
        else { self.touch.ax = nx; self.touch.ay = ny; self.touch.aimMag = mag; self.touch.aimActive = true; self.touch.usingAim = true; }
      }
      function reset() {
        pid = null; knob.style.transform = '';
        if (which === 'move') { self.touch.mx = 0; self.touch.my = 0; self.touch.moveActive = false; }
        else { self.touch.ax = 0; self.touch.ay = 0; self.touch.aimMag = 0; self.touch.aimActive = false; }
      }
      resets.push(reset);
      el.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        pid = e.pointerId;
        try { el.setPointerCapture(pid); } catch (err) {}
        const br = (base || el).getBoundingClientRect();
        cx = br.left + br.width / 2; cy = br.top + br.height / 2; maxR = Math.max(24, br.width * 0.36);
        if (which === 'aim') {
          self.touch.usingAim = true;
          if (!self.touchMode) { self.touchMode = true; document.body.classList.add('touch-mode'); }
        }
        FW.Sound.unlock();
        apply(e);
      });
      el.addEventListener('pointermove', apply);
      el.addEventListener('pointerup', reset);
      el.addEventListener('pointercancel', reset);
      el.addEventListener('lostpointercapture', reset);
    }
    this._resetSticks = function () { for (let i = 0; i < resets.length; i++) resets[i](); };
    bindStick($('stick-move'), 'move');
    bindStick($('stick-aim'), 'aim');
    const dash = $('touch-dash');
    if (dash) dash.addEventListener('pointerdown', function (e) { e.preventDefault(); self.tryDash(); });
    const swap = $('touch-swap');
    if (swap) swap.addEventListener('pointerdown', function (e) { e.preventDefault(); self.cycleSlot(1); });
    const reload = $('touch-reload');
    if (reload) reload.addEventListener('pointerdown', function (e) { e.preventDefault(); self.startReload(false); });
  };
})();
