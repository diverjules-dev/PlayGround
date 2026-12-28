/* IRONCLAD 3D arena, hangar scene, input (joystick + L/R hardpoint buttons) and game loop. */
'use strict';
const canvas = $('#stage'), ctx = canvas.getContext('2d'), preview = $('#preview'), pctx = preview.getContext('2d');
const DPR = () => Math.min(devicePixelRatio || 1, 2);
const MECH_SCALE = 26, BOT_SCALE = 20, INF_SCALE = 14.5;
let ARENA_R = 500, COVERS = [];
const BASE_COVERS = [
  { x: -230, z: -92, w: 100, d: 55, h: 78, accent: '#5be6df' },
  { x: 225, z: -122, w: 70, d: 115, h: 104, accent: '#ffb15c' },
  { x: -25, z: 227, w: 130, d: 55, h: 68, accent: '#5be6df' },
  { x: 360, z: 160, w: 80, d: 80, h: 86, accent: '#ff9563' },
  { x: -380, z: 150, w: 66, d: 96, h: 105, accent: '#a78bfa' },
  { x: 115, z: -330, w: 110, d: 58, h: 72, accent: '#99ed9d' },
  { x: -160, z: -300, w: 72, d: 90, h: 115, accent: '#ff9563' },
  { x: 60, z: 332, w: 96, d: 62, h: 88, accent: '#ff6f9c' },
  { x: -330, z: -180, w: 62, d: 120, h: 124, accent: '#a78bfa' },
  { x: 390, z: -80, w: 64, d: 84, h: 136, accent: '#5be6df' },
  { x: -270, z: 320, w: 130, d: 52, h: 66, accent: '#99ed9d' },
  { x: 250, z: 300, w: 104, d: 56, h: 80, accent: '#ffb15c' },
  { x: -40, z: -380, w: 84, d: 70, h: 98, accent: '#f6d575' },
  { x: 155, z: 125, w: 68, d: 68, h: 84, accent: '#72a8ff' },
  { x: -160, z: 95, w: 54, d: 96, h: 108, accent: '#ff9563' }
];
const BOT_LOADOUTS = [[W_BY_ID.pulse, W_BY_ID.arc], [W_BY_ID.titan, W_BY_ID.pulse], [W_BY_ID.needler, W_BY_ID.photon], [W_BY_ID.breach, W_BY_ID.siege], [W_BY_ID.plasma, W_BY_ID.rail], [W_BY_ID.void, W_BY_ID.nova]];
let stageW = 1, stageH = 1, lastT = 0, netClock = 0, arenaEnv = null, arenaEnvPal = null, shotSphere = null, coverCache = [];
let areaKey = null, chipClock = 0;
const ARENA_BEACONS = [];
if (!state.mouseFire) state.mouseFire = [false, false, false, false];

/* ---------- deterministic deployment area generation ---------- */
function seededRng(seed) {
  let a = (seed || 1) >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function generateCovers(area) {
  const rnd = seededRng((area && area.seed) || 101), out = [];
  const R = (area && area.radius) || 540, target = (area && area.coverCount) || 18;
  const accents = [area.accent, area.glow, area.ring, '#ffb15c'].filter(Boolean);
  let tries = 0;
  while (out.length < target && tries < target * 80) {
    tries++;
    const ang = rnd() * PI * 2, rad = 165 + rnd() * Math.max(100, R - 330);
    const x = Math.cos(ang) * rad, z = Math.sin(ang) * rad;
    const w = 56 + Math.floor(rnd() * 78), d = 50 + Math.floor(rnd() * 78), h = 58 + Math.floor(rnd() * 78);
    if (Math.hypot(x, z) < 150 + Math.max(w, d) * 0.55) continue;
    let ok = true;
    for (const c of out) if (Math.abs(x - c.x) < (w + c.w) * 0.5 + 42 && Math.abs(z - c.z) < (d + c.d) * 0.5 + 42) { ok = false; break; }
    if (!ok) continue;
    out.push({ x: +x.toFixed(1), z: +z.toFixed(1), w, d, h, accent: accents[out.length % accents.length], style: out.length % 4 });
  }
  return out;
}
function ensureArea() {
  const idx = validArea(state.area) ? state.area : Math.max(0, ((state.sector || 1) - 1) % AREA_COUNT);
  const area = AREAS[idx] || AREAS[0];
  const key = String(idx) + ':' + area.id;
  if (key === areaKey) return area;
  areaKey = key;
  ARENA_R = area.radius || 540;
  COVERS = generateCovers(area);
  coverCache = [];
  arenaEnv = null;
  arenaEnvPal = null;
  ARENA_BEACONS.length = 0;
  return area;
}

function sizeCanvas(c) {
  const r = c.getBoundingClientRect(), d = DPR(), W = Math.max(1, r.width), H = Math.max(1, r.height);
  const pw = Math.max(1, Math.round(W * d)), ph = Math.max(1, Math.round(H * d));
  if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
  return { w: pw, h: ph, d, W, H };
}
function resizeCanvases() { const a = sizeCanvas(canvas); stageW = a.W; stageH = a.H; sizeCanvas(preview); }
window.addEventListener('resize', resizeCanvases);

/* ---------- arena setup / collision ---------- */
function resolveCircle(p, r) {
  for (let pass = 0; pass < 2; pass++) {
    for (const c of COVERS) {
      const nx = clamp(p.x, c.x - c.w / 2, c.x + c.w / 2), nz = clamp(p.y, c.z - c.d / 2, c.z + c.d / 2);
      let dx = p.x - nx, dz = p.y - nz, d = Math.hypot(dx, dz);
      if (d < r) {
        if (d < 0.001) { dx = p.x - c.x; dz = p.y - c.z; d = Math.hypot(dx, dz) || 1; }
        p.x = nx + dx / d * r; p.y = nz + dz / d * r;
      }
    }
    const rad = Math.hypot(p.x, p.y);
    if (rad > ARENA_R - r) { p.x *= (ARENA_R - r) / rad; p.y *= (ARENA_R - r) / rad; }
  }
}
function inCover(x, z, pad = 2) {
  for (const c of COVERS) if (Math.abs(x - c.x) < c.w / 2 + pad && Math.abs(z - c.z) < c.d / 2 + pad) return true;
  return false;
}
function botSpawn(i, count) {
  for (let tries = 0; tries < 32; tries++) {
    const a = i / count * PI * 2 + (state.wave % 2) * 0.45 + tries * 0.37;
    const r = Math.min(ARENA_R - 120, (ARENA_R * 0.56) + (i % 2) * 64 + (tries % 3) * 16);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (!inCover(x, z, 42) && Math.hypot(x, z) > 190) return { x, z };
  }
  return { x: Math.min(300, ARENA_R * 0.55), z: 0 };
}
function startWave(next = true) {
  ensureArea();
  const p = state.player; p.x = 0; p.y = 0; p.hp = 100;
  state.aim.x = 0; state.aim.y = 1; state.facing = 0; state.aimMode = 'auto';
  state.shots = []; state.enemyShots = []; state.flashes = []; state.fx = []; state.slashes = [];
  state.cd = [0, 0, 0, 0]; state.winTimer = 0; state.banner = null;
  state.boosting = false; state.boostHeld = false;
  // keep held movement/fire input alive across wave transitions; resetArenaInput clears it on deploy/restart
  state.walkPhase = 0; state.walkBlend = 0; state.recoil = [0, 0, 0, 0];
  state.enemyPilots = [];
  Object.assign(state.pilot, { active: false, hp: 0, max: 70, gun: validGunIndex(state.pilotGun) ? state.pilotGun : 0, cd: 0, respawn: 0, downed: false, hit: 0, walkPhase: 0, walkBlend: 0 });
  const res = refreshStats(); res.fuel = res.maxFuel; res.energy = res.maxEnergy;
  if (next) state.wave = Math.max(1, (state.wave || 0) + 1);
  else state.wave = Math.max(1, state.wave || 1);
  const tier = Math.max(0, (state.sector || 1) - 1);
  const bossWave = state.wave >= SECTOR_WAVES;
  const colors = ['#ff7d6b', '#e6b573', '#c891ff', '#ff6f9c', '#ffad5c', '#8fd6ff'];
  const makeBot = (id, sp, frame, extra = {}) => {
    const hp = 58 + state.wave * 4 + tier * 14 + Math.random() * 18;
    return { id, x: sp.x, y: sp.z, hp, max: hp, frame, weapons: BOT_LOADOUTS[(id + state.wave) % BOT_LOADOUTS.length],
      color: colors[(id + state.wave) % colors.length], speed: 34 + state.wave * 2 + tier * 4 + Math.random() * 10,
      fire: 700 + Math.random() * 900, yaw: 0, hit: 0, boss: false, scale: 1,
      torso: TORSO_MODELS[(id + state.wave) % (TORSO_MODELS.length - 1)].id,
      walkPhase: Math.random() * PI * 2, walkBlend: 0, ...extra };
  };
  const area = currentArea();
  state.bots = [];
  if (bossWave) {
    const bossHp = 560 + tier * 170;
    const bsp = botSpawn(0, 1);
    state.bots.push({ id: 0, x: bsp.x, y: bsp.z, hp: bossHp, max: bossHp, frame: FRAMES.length - 1,
      weapons: [W_BY_ID.omega, W_BY_ID.verdict], color: area.accent || '#f6d575', speed: 28 + tier * 4, fire: 1100, yaw: 0, hit: 0,
      boss: true, scale: 1.42, torso: 'crown', walkPhase: 0, walkBlend: 0 });
    for (let i = 0; i < 2; i++) state.bots.push(makeBot(i + 1, botSpawn(i + 1, 3), (i + state.wave) % (FRAMES.length - 1), { fire: 900 + i * 420 }));
    state.banner = { text: 'TITAN INBOUND', sub: `${area.code} ${area.name.toUpperCase()} · ${area.titan.toUpperCase()} · SECTOR ${pad2(state.sector)} WAVE ${SECTOR_WAVES}/${SECTOR_WAVES}`, until: performance.now() + 2200, color: '#f6d575' };
  } else {
    const count = Math.min(6, 3 + Math.ceil(state.wave / 2));
    for (let i = 0; i < count; i++) state.bots.push(makeBot(i, botSpawn(i, count), (i * 3 + state.wave) % (FRAMES.length - 1)));
  }
}
function resetArenaInput() {
  state.keys = {}; state.move.x = 0; state.move.y = 0;
  state.firing = [false, false, false, false]; state.mouseFire = [false, false, false, false];
  state.walkBlend = 0; state.recoil = [0, 0, 0, 0]; state.boostHeld = false; state.boosting = false;
  if ($('#joystickKnob')) $('#joystickKnob').style.transform = 'translate(0,0)';
  if ($('#joystick')) $('#joystick').classList.remove('active');
  if ($('#boostBtn')) $('#boostBtn').classList.remove('active');
  $$('.fire-btn').forEach(b => b.classList.remove('pressed'));
}
function deploy() {
  ensureArea();
  const fresh = [], firstDeploy = !state.deployed;
  if (firstDeploy) { state.deployed = true; fresh.push(...addAchievementUnlocks('First Contact')); }
  const entering = state.mode !== 'arena' || state.victory;
  hideVictory(); state.victory = false;
  if (entering) state.wave = 0;
  state.mode = 'arena'; resetArenaInput(); startWave(entering); syncUI();
  const area = currentArea();
  const caps = firstDeploy ? torsoNamesFor('First Contact') : [];
  if (firstDeploy) {
    const bits = [];
    if (fresh.length) bits.push(`${fresh[0]}${fresh.length > 1 ? ' +' + (fresh.length - 1) + ' more' : ''}`);
    if (caps.length) bits.push(`${caps[0]} torso`);
    toast(`Deployment confirmed · First Contact unlocked ${bits.length ? bits.join(' · ') : 'achievement rewards'}`);
  } else toast(entering ? `Deployment confirmed · Sector ${pad2(state.sector)} · ${area.name} · wave 1 inbound.` : `Wave ${state.wave}/${SECTOR_WAVES} restarted.`);
}
function connectRoom(code, host = false) {
  if (channel) { try { channel.postMessage({ type: 'bye', id: peerID }); channel.close(); } catch (e) { /* ignore */ } }
  peers = {}; state.room = code; state.isHost = !!host;
  const syncHostArea = m => {
    if (host || !m || !m.area) return;
    const ai = AREAS.findIndex(a => a.id === m.area);
    if (ai >= 0 && ai !== state.area) { state.area = ai; ensureArea(); syncUI(); }
  };
  try {
    channel = new BroadcastChannel('ironclad-' + code);
    channel.onmessage = e => {
      const m = e.data; if (!m || m.id === peerID) return;
      if (m.type === 'hello') { peers[m.id] = { ...m, seen: Date.now(), phase: 0, walkBlend: 0 }; syncHostArea(m); broadcastPeer('state'); }
      else if (m.type === 'state') {
        const prev = peers[m.id], moved = prev ? Math.hypot(m.x - prev.x, m.y - prev.y) : 0;
        const phase = prev ? (prev.phase || 0) + moved * 0.045 : 0;
        const blend = clamp((prev ? (prev.walkBlend || 0) : 0) + (moved > 0.22 ? 0.65 : -0.65), 0, 1);
        peers[m.id] = { ...m, seen: Date.now(), phase, walkBlend: blend };
        if (m.host) syncHostArea(m);
      }
      else if (m.type === 'bye') delete peers[m.id];
    };
    channel.postMessage(peerSnapshot('hello'));
  } catch (e) { channel = null; }
  hideVictory(); state.victory = false; state.wave = 0;
  state.mode = 'arena'; resetArenaInput(); startWave(true); syncUI();
  if (!host) toast('Joined squad room ' + code);
}

/* ---------- combat ---------- */
function nearestBot() {
  const p = state.player; let best = null, bd = 920;
  for (const b of state.bots) { if (b.hp <= 0) continue; const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < bd) { bd = d; best = b; } }
  for (const ep of state.enemyPilots) { if (ep.hp <= 0) continue; const d = Math.hypot(ep.x - p.x, ep.y - p.y); if (d < bd) { bd = d; best = ep; } }
  return best;
}
function hostileTargets() { return state.enemyPilots.length ? state.bots.concat(state.enemyPilots) : state.bots; }
function pilotGunDef() {
  const idx = state.pilot && Number.isInteger(state.pilot.gun) ? state.pilot.gun : state.pilotGun;
  return INFANTRY_GUNS[idx] || INFANTRY_GUNS[validGunIndex(state.pilotGun) ? state.pilotGun : 0] || INFANTRY_GUNS[0];
}
function makeBurst(x, y, z, color, n = 7, power = 1) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * PI * 2, sp = (35 + Math.random() * 130) * power;
    state.fx.push({ x, y: y + (Math.random() - 0.5) * 20, z, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: 20 + Math.random() * 70, life: 0.35 + Math.random() * 0.35, max: 0.7, color, r: 5 + Math.random() * 7 });
  }
}
function spawnShot(w, slot, angleOffset, opts = {}) {
  const p = state.player, aim = state.aim, al = Math.hypot(aim.x, aim.y) || 1, ax = aim.x / al, az = aim.y / al;
  const ca = Math.cos(angleOffset), sa = Math.sin(angleOffset);
  const dx = ax * ca - az * sa, dz = ax * sa + az * ca;
  const extra = slot >= 2;
  const side = slot === 0 || slot === 2 ? -1 : 1, spread = 13 + Math.min(5, w.damage * 0.04) + (extra ? 9 : 0);
  const fwd = extra ? 52 : 62;
  const sx = p.x + ax * fwd - az * side * spread, sz = p.y + az * fwd + ax * side * spread;
  const sy = 62 + (w.mount === 'shoulder' ? 18 : w.mount === 'back' ? 12 : 0) + (extra ? 5 : 0);
  const speed = opts.speed || (560 + Math.min(280, w.damage * 1.2)), life = opts.life || 2.2;
  const behavior = w.behavior || 'bolt';
  state.shots.push({ x: sx, y: sy, z: sz, vx: dx * speed, vz: dz * speed, dmg: opts.dmg ?? w.damage, color: w.glow,
    r: opts.r || (5 + Math.min(8, w.damage / 32)), life, maxLife: life, slot, behavior,
    pierceLeft: behavior === 'pierce' ? 2 : 0, hitIds: [], splash: behavior === 'splash' ? w.damage : 0, detonated: false });
}
function spawnPilotShot(gun, angleOffset, opts = {}) {
  const p = state.player, aim = state.aim, al = Math.hypot(aim.x, aim.y) || 1, ax = aim.x / al, az = aim.y / al;
  const ca = Math.cos(angleOffset), sa = Math.sin(angleOffset);
  const dx = ax * ca - az * sa, dz = ax * sa + az * ca;
  const speed = opts.speed || gun.speed || 620, life = opts.life || gun.life || 1.4;
  const behavior = opts.behavior || gun.behavior || 'bolt';
  state.shots.push({ x: p.x + dx * 15, y: 19, z: p.y + dz * 15, vx: dx * speed, vz: dz * speed, dmg: opts.dmg ?? gun.damage, color: gun.color,
    r: opts.r || 3.5, life, maxLife: life, slot: 0, behavior, pilot: true,
    pierceLeft: behavior === 'pierce' ? 2 : 0, hitIds: [], splash: behavior === 'splash' ? gun.damage : 0, detonated: false });
}
function tryShootPilot() {
  if (state.mode !== 'arena' || state.victory || state.winTimer > 0) return;
  const pl = state.pilot; if (!pl.active || pl.downed) return;
  const gun = pilotGunDef(); if ((pl.cd || 0) > 0) return;
  pl.cd = gun.rate; state.recoil[0] = 1;
  const p = state.player, aim = state.aim, al = Math.hypot(aim.x, aim.y) || 1, dx = aim.x / al, dz = aim.y / al;
  const sx = p.x + dx * 16 - dz * 5, sz = p.y + dz * 16 + dx * 5;
  if (gun.behavior === 'spread') {
    for (let i = 0; i < 4; i++) spawnPilotShot(gun, (i - 1.5) * 0.11 + (Math.random() - 0.5) * 0.03, { dmg: gun.damage * 0.55 });
  } else spawnPilotShot(gun, 0, {});
  state.flashes.push({ x: sx, y: 19, z: sz, color: gun.color, life: 0.1, max: 0.1, size: 9 + Math.min(12, gun.damage * 0.35) });
  makeBurst(sx, 19, sz, gun.color, 3, 0.4);
}
function damageBot(b, amount, color) {
  if (b.hp <= 0) return;
  b.hp -= amount; state.damage += amount; b.hit = 1;
  const py = b.isPilot ? 18 : 48, pr = b.isPilot ? 18 + Math.min(14, amount * 0.22) : 34 + Math.min(28, amount * 0.25);
  state.fx.push({ x: b.x, y: py, z: b.y, vx: 0, vz: 0, vy: 0, life: 0.16, max: 0.16, color, r: pr, flash: true });
}
function detonateShot(s) {
  if (s.splash <= 0 || s.detonated) return;
  s.detonated = true;
  const radius = 88 + Math.min(70, s.splash * 0.42);
  state.fx.push({ x: s.x, y: s.y, z: s.z, vx: 0, vz: 0, vy: 0, life: 0.24, max: 0.24, color: s.color, r: radius, flash: true });
  makeBurst(s.x, s.y, s.z, s.color, 10, 1.05);
  for (const other of hostileTargets()) {
    if (other.hp <= 0 || s.hitIds.includes(other.id)) continue;
    const d = Math.hypot(other.x - s.x, other.y - s.z);
    if (d <= radius) damageBot(other, s.splash * 0.5 * (1 - 0.35 * d / radius), s.color);
  }
}
function tryShoot(slot) {
  if (state.mode !== 'arena' || state.victory || state.winTimer > 0) return;
  if (state.pilot && state.pilot.active) { if (slot === 0) tryShootPilot(); return; }
  if (slot < 0 || slot >= maxSlots()) return;
  const wi = state.equipped[slot], w = WEAPONS[wi]; if (!w) return;
  if ((Number.isFinite(state.cd[slot]) ? state.cd[slot] : 0) > 0) return;
  // energy / exotic / nuclear weapons draw from the battery core
  const energyKind = w.kind === 'ENERGY' || w.kind === 'EXOTIC' || w.kind === 'NUCLEAR';
  const res = state.resources || refreshStats();
  const cost = energyKind ? Math.max(2, Math.round(w.damage * 0.06)) : 0;
  if (cost > 0 && res.energy < cost) return;
  if (cost > 0) res.energy = Math.max(0, res.energy - cost);
  state.cd[slot] = w.rate; state.recoil[slot] = 1;
  const p = state.player, aim = state.aim, aimLen = Math.hypot(aim.x, aim.y) || 1, dx = aim.x / aimLen, dz = aim.y / aimLen;
  const behavior = w.behavior || 'bolt';
  const extra = slot >= 2;
  const side = slot === 0 || slot === 2 ? -1 : 1, lateral = 13 + Math.min(5, w.damage * 0.04) + (extra ? 9 : 0);
  const fwd = extra ? 52 : 62;
  const sx = p.x + dx * fwd - dz * side * lateral, sz = p.y + dz * fwd + dx * side * lateral;
  const sy = 62 + (w.mount === 'shoulder' ? 18 : w.mount === 'back' ? 12 : 0) + (extra ? 5 : 0);
  if (behavior === 'melee') {
    const range = 128 + Math.min(52, w.damage * 0.22), arc = Math.min(1.15, 0.72 + w.damage * 0.004), yaw = Math.atan2(dx, dz);
    let hits = 0;
    for (const b of hostileTargets()) {
      if (b.hp <= 0) continue;
      const bx = b.x - p.x, bz = b.y - p.y, d = Math.hypot(bx, bz), reach = range + (b.boss ? 34 : 0) + (b.isPilot ? -12 : 0);
      if (d > reach) continue;
      const dot = d < 1 ? 1 : (bx * dx + bz * dz) / d;
      if (dot < Math.cos(arc)) continue;
      damageBot(b, w.damage, w.glow); hits++;
    }
    state.slashes.push({ x: p.x, z: p.y, yaw, range, arc, color: w.glow, life: 0.26, max: 0.26 });
    state.flashes.push({ x: p.x + dx * 58, y: sy, z: p.y + dz * 58, color: w.glow, life: 0.16, max: 0.16, size: 26 + Math.min(20, w.damage * 0.12) });
    if (hits) makeBurst(p.x + dx * 80, sy, p.y + dz * 80, w.glow, 6, 0.9);
    return;
  }
  if (behavior === 'spread') {
    for (let i = 0; i < 5; i++) spawnShot(w, slot, (i - 2) * 0.085 + (Math.random() - 0.5) * 0.02, { dmg: w.damage * 0.5, speed: 680, life: 0.62, r: 4 + Math.min(5, w.damage * 0.035) });
    state.flashes.push({ x: sx, y: sy, z: sz, color: w.glow, life: 0.13, max: 0.13, size: 22 + Math.min(26, w.damage * 0.18) });
    makeBurst(sx, sy, sz, w.glow, 6, 0.7);
    return;
  }
  spawnShot(w, slot, 0, {});
  state.flashes.push({ x: sx, y: sy, z: sz, color: w.glow, life: 0.13, max: 0.13, size: 14 + Math.min(24, w.damage * 0.16) });
  makeBurst(sx, sy, sz, w.glow, w.damage > 70 ? 5 : 2, 0.45);
}
function ejectPlayer() {
  const p = state.player, pl = state.pilot;
  if (pl.active) return;
  const gunIdx = validGunIndex(state.pilotGun) ? state.pilotGun : 0;
  const gun = INFANTRY_GUNS[gunIdx];
  Object.assign(pl, { active: true, downed: false, respawn: 0, gun: gunIdx, max: 70, hp: 70, cd: 0, hit: 0, walkPhase: 0, walkBlend: 0 });
  p.hp = 0;
  state.cd = [0, 0, 0, 0]; state.firing = [false, false, false, false]; state.mouseFire = [false, false, false, false];
  state.recoil = [0, 0, 0, 0];
  if (state.resources) { state.resources.fuel = state.resources.maxFuel; state.resources.energy = state.resources.maxEnergy; }
  makeBurst(p.x, 46, p.y, '#ffb36b', 16, 1.15);
  state.flashes.push({ x: p.x, y: 44, z: p.y, color: '#ffb36b', life: 0.35, max: 0.35, size: 66 });
  state.banner = { text: 'MECH DESTROYED', sub: `PILOT EJECTED · ${gun.name.toUpperCase()} · ${pl.max} HP`, until: performance.now() + 1700, color: '#ffb36b' };
}
function hurtPlayer(amount) {
  const pl = state.pilot;
  if (pl.active) {
    if (pl.downed) return;
    pl.hp -= amount; pl.hit = 1; state.hurt = 1;
    if (pl.hp <= 0) {
      pl.hp = 0; pl.downed = true; pl.respawn = 1.6;
      state.enemyShots = [];
      state.banner = { text: 'PILOT DOWN', sub: 'EMERGENCY REBOOT IN PROGRESS', until: performance.now() + 1500, color: '#ff7d6b' };
    }
    return;
  }
  const p = state.player; p.hp -= amount; state.hurt = 1;
  if (p.hp <= 0) ejectPlayer();
}
function update(dt, now) {
  if (state.mode !== 'arena' || state.victory) return;
  ensureArea();
  const p = state.player, f = FRAMES[state.frame], pl = state.pilot, res = refreshStats();
  state.hurt = Math.max(0, state.hurt - dt * 2.2);
  if (pl.hit) pl.hit = Math.max(0, pl.hit - dt * 3);
  // downed pilot -> emergency frame rebuild
  if (pl.active && pl.downed) {
    pl.respawn = Math.max(0, (pl.respawn || 0) - dt);
    if (pl.respawn <= 0) {
      pl.active = false; pl.downed = false; pl.hp = pl.max || 70; pl.cd = 0; pl.hit = 0;
      p.hp = 100; p.x = 0; p.y = 0;
      state.enemyShots = []; state.shots = [];
      state.cd = [0, 0, 0, 0]; state.recoil = [0, 0, 0, 0];
      res.fuel = res.maxFuel; res.energy = res.maxEnergy;
      state.banner = { text: 'FRAME REBUILT', sub: 'EMERGENCY FABRICATION COMPLETE · BACK IN THE FIGHT', until: performance.now() + 1500, color: '#99ed9d' };
    }
  }
  const pilotActive = !!(pl.active && !pl.downed);
  // aim: mouse pointer wins; otherwise auto-target nearest hostile, fallback to movement heading
  // world +X projects to screen-left in the arena camera, so screen-left keys map to +X
  let ix = (state.keys.a || state.keys.ArrowLeft ? 1 : 0) - (state.keys.d || state.keys.ArrowRight ? 1 : 0) + state.move.x;
  let iy = (state.keys.w || state.keys.ArrowUp ? 1 : 0) - (state.keys.s || state.keys.ArrowDown ? 1 : 0) + state.move.y;
  const mag = Math.hypot(ix, iy); if (mag > 1) { ix /= mag; iy /= mag; }
  if (pl.active && pl.downed) { ix = 0; iy = 0; }
  const moving = Math.hypot(ix, iy) > 0.08;
  if (state.aimMode !== 'pointer' && state.winTimer <= 0) {
    const target = nearestBot();
    if (target) { state.aim.x = target.x - p.x; state.aim.y = target.y - p.y; }
    else if (moving) { state.aim.x = ix; state.aim.y = iy; }
  }
  const al = Math.hypot(state.aim.x, state.aim.y) || 1; state.aim.x /= al; state.aim.y /= al;
  const targetYaw = Math.atan2(state.aim.x, state.aim.y);
  const dy = ((targetYaw - state.facing + PI * 3) % (PI * 2)) - PI; state.facing += dy * Math.min(1, dt * 11);
  let speed = pilotActive ? (136 + f.agility * 0.44) : (118 + f.agility * 1.02);
  // booster fuel / battery energy
  state.boosting = false;
  if (!pl.active) {
    if (state.boostHeld && moving && res.fuel > 0.5) {
      state.boosting = true;
      speed *= res.boost || 1.45;
      res.fuel = Math.max(0, res.fuel - dt * (res.boostDrain || 1) * 21);
      if (Math.random() < dt * 26) {
        state.fx.push({ x: p.x - state.aim.x * 28 + (Math.random() - 0.5) * 16, y: 40 + Math.random() * 14, z: p.y - state.aim.y * 28 + (Math.random() - 0.5) * 16,
          vx: -state.aim.x * 70 + (Math.random() - 0.5) * 40, vz: -state.aim.y * 70 + (Math.random() - 0.5) * 40, vy: 14, life: 0.3, max: 0.3,
          color: res.fuel > res.maxFuel * 0.22 ? '#ffb36b' : '#ff6a4d', r: 8 + Math.random() * 5, flash: Math.random() < 0.25 });
      }
    } else res.fuel = Math.min(res.maxFuel, res.fuel + dt * (res.fuelRegen || 12));
  } else res.fuel = Math.min(res.maxFuel, res.fuel + dt * (res.fuelRegen || 12));
  res.energy = Math.min(res.maxEnergy, res.energy + dt * (res.energyRegen || 16));
  if (moving) {
    p.x += ix * speed * dt; p.y += iy * speed * dt; resolveCircle(p, pilotActive ? 12 : 24);
    if (pilotActive) {
      pl.walkPhase = (pl.walkPhase || 0) + speed * dt * 0.062;
      pl.walkBlend = Math.min(1, (pl.walkBlend || 0) + dt * 10);
      state.walkBlend = Math.max(0, state.walkBlend - dt * 8);
    } else {
      state.walkPhase += speed * dt * 0.043;
      state.walkBlend = Math.min(1, state.walkBlend + dt * 9);
    }
  } else {
    state.walkBlend = Math.max(0, state.walkBlend - dt * 8);
    pl.walkBlend = Math.max(0, (pl.walkBlend || 0) - dt * 8);
  }
  for (let s = 0; s < MAX_SLOTS; s++) {
    state.cd[s] = Math.max(0, (Number.isFinite(state.cd[s]) ? state.cd[s] : 0) - dt * 1000);
    state.recoil[s] = Math.max(0, (Number.isFinite(state.recoil[s]) ? state.recoil[s] : 0) - dt * 5.2);
  }
  if (pl.active) {
    pl.cd = Math.max(0, (Number.isFinite(pl.cd) ? pl.cd : 0) - dt * 1000);
    if (pilotActive && (state.firing[0] || state.mouseFire[0]) && pl.cd <= 0) tryShootPilot();
  } else {
    for (let s = 0; s < MAX_SLOTS; s++) {
      if ((state.firing[s] || state.mouseFire[s]) && (Number.isFinite(state.cd[s]) ? state.cd[s] : 0) <= 0) tryShoot(s);
    }
  }
  // hostile mechs
  const tier = Math.max(0, (state.sector || 1) - 1);
  for (const b of state.bots) {
    if (b.hp <= 0) continue;
    b.hit = Math.max(0, b.hit - dt * 4);
    let dx = p.x - b.x, dz = p.y - b.y, d = Math.hypot(dx, dz) || 1;
    const desiredYaw = Math.atan2(dx, dz), bdy = ((desiredYaw - b.yaw + PI * 3) % (PI * 2)) - PI; b.yaw += bdy * Math.min(1, dt * 5);
    const keepAway = b.boss ? 185 : 125, px0 = b.x, pz0 = b.y;
    if (d > keepAway) { b.x += dx / d * b.speed * dt; b.y += dz / d * b.speed * dt; const bp = { x: b.x, y: b.y }; resolveCircle(bp, b.boss ? 36 : 22); b.x = bp.x; b.y = bp.y; }
    const bmoved = Math.hypot(b.x - px0, b.y - pz0);
    if (bmoved > 0.001) { b.walkPhase = (b.walkPhase || 0) + bmoved * 0.09; b.walkBlend = Math.min(1, (b.walkBlend || 0) + dt * 7); }
    else b.walkBlend = Math.max(0, (b.walkBlend || 0) - dt * 6);
    b.fire -= dt * 1000;
    if (b.fire <= 0 && d < (b.boss ? 700 : 560) && state.winTimer <= 0) {
      const aimA = Math.atan2(dx, dz);
      if (b.boss) {
        b.fire = Math.max(560, 1050 + Math.random() * 320 - tier * 60);
        const sp = 245 + tier * 14;
        for (const off of [-0.19, 0, 0.19]) {
          const a = aimA + off, ox = b.x + Math.sin(a) * 46, oz = b.y + Math.cos(a) * 46;
          state.enemyShots.push({ x: ox, y: 66, z: oz, vx: Math.sin(a) * sp, vz: Math.cos(a) * sp, dmg: 4.5 + Math.random() * 2.5 + tier * 0.7, color: b.color, life: 3.4, r: 7 });
        }
        state.flashes.push({ x: b.x + Math.sin(aimA) * 50, y: 66, z: b.y + Math.cos(aimA) * 50, color: b.color, life: 0.12, max: 0.12, size: 20 });
      } else {
        b.fire = Math.max(560, 1250 + Math.random() * 800 - state.wave * 55 - tier * 85);
        const spread = (Math.random() - 0.5) * 0.08, sp = 255 + state.wave * 12 + tier * 10, a = aimA + spread;
        state.enemyShots.push({ x: b.x + Math.sin(a) * 28, y: 58, z: b.y + Math.cos(a) * 28, vx: Math.sin(a) * sp, vz: Math.cos(a) * sp, dmg: 4 + Math.random() * 3 + state.wave * 0.4 + tier * 0.6, color: b.color, life: 3.2, r: 5 });
        state.flashes.push({ x: b.x + Math.sin(a) * 34, y: 58, z: b.y + Math.cos(a) * 34, color: b.color, life: 0.09, max: 0.09, size: 12 });
      }
    }
  }
  // ejected hostile pilots
  for (const ep of state.enemyPilots) {
    if (ep.hp <= 0) continue;
    ep.hit = Math.max(0, ep.hit - dt * 4);
    const dx = p.x - ep.x, dz = p.y - ep.y, d = Math.hypot(dx, dz) || 1;
    const desiredYaw = Math.atan2(dx, dz), edy = ((desiredYaw - ep.yaw + PI * 3) % (PI * 2)) - PI; ep.yaw += edy * Math.min(1, dt * 6);
    const keepAway = 94, ex0 = ep.x, ez0 = ep.y;
    if (d > keepAway) {
      ep.x += dx / d * ep.speed * dt; ep.y += dz / d * ep.speed * dt;
      const epc = { x: ep.x, y: ep.y }; resolveCircle(epc, 10); ep.x = epc.x; ep.y = epc.y;
    }
    const emoved = Math.hypot(ep.x - ex0, ep.y - ez0);
    if (emoved > 0.001) { ep.walkPhase = (ep.walkPhase || 0) + emoved * 0.16; ep.walkBlend = Math.min(1, (ep.walkBlend || 0) + dt * 8); }
    else ep.walkBlend = Math.max(0, (ep.walkBlend || 0) - dt * 7);
    ep.fire -= dt * 1000;
    if (ep.fire <= 0 && d < 470 && state.winTimer <= 0 && !(pl.active && pl.downed)) {
      const gun = INFANTRY_GUNS[INF_BY_ID[ep.gun]] || INFANTRY_GUNS[0];
      const shotsN = gun.behavior === 'spread' ? 3 : 1;
      ep.fire = Math.max(520, 1150 + Math.random() * 700 - tier * 65);
      const aimA = Math.atan2(dx, dz);
      const sp = Math.min(330, Math.max(165, (gun.speed || 560) * 0.42));
      for (let k = 0; k < shotsN; k++) {
        const a = aimA + (k - (shotsN - 1) / 2) * 0.09 + (Math.random() - 0.5) * 0.05;
        state.enemyShots.push({ x: ep.x + Math.sin(a) * 12, y: 18, z: ep.y + Math.cos(a) * 12, vx: Math.sin(a) * sp, vz: Math.cos(a) * sp,
          dmg: 2.4 + tier * 0.45 + gun.damage * 0.05, color: gun.color, life: 2.3, r: 4 });
      }
      state.flashes.push({ x: ep.x + Math.sin(aimA) * 14, y: 18, z: ep.y + Math.cos(aimA) * 14, color: gun.color, life: 0.09, max: 0.09, size: 8 });
    }
  }
  // player shots
  for (const s of state.shots) {
    s.x += s.vx * dt; s.z += s.vz * dt; s.life -= dt;
    if (inCover(s.x, s.z) || Math.hypot(s.x, s.z) > ARENA_R + 40) {
      s.life = 0; detonateShot(s);
      if (!s.detonated) makeBurst(s.x, s.y, s.z, s.color, 3, 0.5);
      continue;
    }
    for (const b of hostileTargets()) {
      if (b.hp <= 0 || s.hitIds.includes(b.id)) continue;
      const hitR = b.isPilot ? 15 + Math.max(0, s.r - 4) : 31 + (b.boss ? 18 : 0) + Math.max(0, s.r - 5);
      if (Math.hypot(s.x - b.x, s.z - b.y) < hitR) {
        damageBot(b, s.dmg, s.color);
        makeBurst(s.x, s.y, s.z, s.color, b.isPilot ? 3 : 6, b.isPilot ? 0.6 : 1);
        s.hitIds.push(b.id);
        if (s.behavior === 'pierce' && s.pierceLeft > 0) { s.pierceLeft--; continue; }
        if (s.behavior === 'splash') detonateShot(s);
        s.life = 0;
        break;
      }
    }
    if (s.life <= 0) detonateShot(s);
  }
  state.shots = state.shots.filter(s => s.life > 0);
  // hostile shots
  const hurtR = pilotActive ? 12 : ((pl.active && pl.downed) ? 9 : 29);
  for (const s of state.enemyShots) {
    s.x += s.vx * dt; s.z += s.vz * dt; s.life -= dt;
    if (inCover(s.x, s.z)) { s.life = 0; makeBurst(s.x, s.y, s.z, s.color, 3, 0.5); continue; }
    if (Math.hypot(s.x - p.x, s.z - p.y) < hurtR + Math.max(0, s.r - 5)) { s.life = 0; hurtPlayer(s.dmg); makeBurst(s.x, s.y, s.z, '#ff8a75', 5, 0.8); }
  }
  state.enemyShots = state.enemyShots.filter(s => s.life > 0);
  // transient particles / muzzle flashes
  for (const f of state.flashes) f.life -= dt;
  state.flashes = state.flashes.filter(f => f.life > 0);
  for (const e of state.fx) { e.x += e.vx * dt; e.z += e.vz * dt; e.y += e.vy * dt; e.vy -= 90 * dt; e.vx *= 0.96; e.vz *= 0.96; e.life -= dt; }
  state.fx = state.fx.filter(e => e.life > 0);
  for (const sl of state.slashes) sl.life -= dt;
  state.slashes = state.slashes.filter(sl => sl.life > 0);
  // destroyed mechs eject their pilots (player ejection handled in hurtPlayer)
  const deadBots = state.bots.filter(b => b.hp <= 0);
  if (deadBots.length) {
    for (const b of deadBots) {
      if (state.enemyPilots.length >= 16) break;
      const gun = INFANTRY_GUNS[(Math.abs(b.id | 0) + state.wave + (state.sector || 1)) % INFANTRY_GUNS.length];
      const php = 14 + Math.min(18, tier * 2) + (b.boss ? 26 : 0);
      state.pilotSeq = (state.pilotSeq || 0) + 1;
      state.enemyPilots.push({ id: 1000 + state.pilotSeq, isPilot: true, x: b.x, y: b.y, hp: php, max: php, gun: gun.id, color: b.color || '#ffb15c',
        speed: 46 + tier * 4 + (b.boss ? 12 : 0), fire: 650 + Math.random() * 550, yaw: b.yaw || 0, hit: 0,
        walkPhase: Math.random() * PI * 2, walkBlend: 0, bossPilot: !!b.boss });
      makeBurst(b.x, 32, b.y, '#ffb36b', 8, 0.85);
    }
    state.bots = state.bots.filter(b => b.hp > 0);
  }
  const alivePilots = state.enemyPilots.filter(ep => ep.hp > 0);
  if (alivePilots.length !== state.enemyPilots.length) state.enemyPilots = alivePilots;
  // wave completion (all mechs AND ejected pilots defeated)
  if (!state.bots.length && !state.enemyPilots.length && state.winTimer <= 0 && !state.victory) {
    const bossCleared = state.wave >= SECTOR_WAVES, clearedSector = state.sector;
    const prevAch = { deployed: state.deployed, wins: state.wins, damage: state.damage, sectorsCleared: state.sectorsCleared };
    state.wins++; state.credits += 250;
    const fresh = [...addAchievementUnlocks('First Contact')];
    if (state.wins >= 3) fresh.push(...addAchievementUnlocks('Ace Pilot'));
    if (state.damage >= 1000) fresh.push(...addAchievementUnlocks('Heavy Hitter'));
    if (bossCleared) {
      state.sectorsCleared++; state.credits += 1000; state.sector++;
      // sectors cycle endlessly through the twelve deployment areas
      state.area = (state.sector - 1) % AREA_COUNT;
      ensureArea();
      fresh.push(...addAchievementUnlocks('Sector Champion'));
    }
    const newCaps = TORSO_MODELS.filter(t => t.achievement && hasAchievement(t.achievement, state) && !hasAchievement(t.achievement, prevAch)).map(t => t.name + ' torso');
    if (bossCleared) {
      const unlocked = [...new Set([...fresh, ...newCaps])];
      state.shots = []; state.enemyShots = []; state.slashes = [];
      resetArenaInput(); state.victory = true; syncUI();
      showVictory(clearedSector, unlocked);
      toast(`SECTOR ${pad2(clearedSector)} SECURED · +1,000 CREDITS${unlocked.length ? ' · UNLOCKED: ' + unlocked.join(', ') : ''}`);
    } else {
      const uniq = [...new Set([...fresh, ...newCaps])];
      state.winTimer = 1.7; syncUI();
      state.banner = { text: 'WAVE SECURED', sub: `+250 CREDITS · WAVE ${state.wave}/${SECTOR_WAVES} CLEARED`, until: performance.now() + 1700, color: '#99ed9d' };
      toast(uniq.length ? `WAVE CLEARED · +250 CREDITS · UNLOCKED: ${uniq.join(', ')}` : `WAVE CLEARED · +250 CREDITS · ${SECTOR_WAVES - state.wave} TO TITAN`);
    }
  }
  if (state.winTimer > 0) {
    state.winTimer -= dt;
    if (state.winTimer <= 0 && state.mode === 'arena' && !state.victory) {
      startWave(true); syncUI();
      toast(state.wave >= SECTOR_WAVES ? `TITAN COMMAND FRAME INBOUND · SECTOR ${pad2(state.sector)} · FINAL WAVE` : `Wave ${state.wave}/${SECTOR_WAVES} inbound!`);
    }
  }
  netClock += dt;
  if (channel && netClock > 0.14) { netClock = 0; broadcastPeer('state'); }
}

/* ---------- camera and world dressing ---------- */
function arenaCamera(W, H) {
  const p = state.player;
  return makeCamera([p.x, 335, p.y - 420], [p.x, 24, p.y + 110], W, H, 52);
}
function drawRing(ctx, cam, cx, cz, r, y, color, width, alpha = 1, seg = 40) {
  for (let i = 0; i < seg; i++) {
    const a0 = i / seg * PI * 2, a1 = (i + 1) / seg * PI * 2;
    drawWorldLine(ctx, cam, [cx + Math.cos(a0) * r, y, cz + Math.sin(a0) * r], [cx + Math.cos(a1) * r, y, cz + Math.sin(a1) * r], color, width, alpha);
  }
}
const _areaStarCache = new Map();
function getAreaStars(area) {
  if (!area) return [];
  if (_areaStarCache.has(area.id)) return _areaStarCache.get(area.id);
  const rnd = seededRng((area.seed || 1) * 7 + 13), stars = [];
  const count = Math.round(110 * (area.stars || 0));
  for (let i = 0; i < count; i++) {
    stars.push({ x: rnd(), y: rnd() * 0.42, r: 0.5 + rnd() * 1.5, a: 0.22 + rnd() * 0.68, tw: rnd() * PI * 2 });
  }
  _areaStarCache.set(area.id, stars);
  return stars;
}
function getArenaEnv() {
  if (arenaEnv) return arenaEnv;
  const area = ensureArea(), R = ARENA_R || 540;
  arenaEnvPal = makePalette(area.envPaint || '#2f4052', area.accent || '#5be6df', area.glow || '#5be6df');
  const beaconA = area.accent || '#5be6df', beaconB = area.glow || '#ffb15c', beaconC = area.ring || beaconA;
  const prevSeg = SEG_SCALE; SEG_SCALE = 0.55; // far arena dressing uses a lighter LOD
  const m = [];
  // inner perimeter shield pylons with hanging beacons
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * PI * 2, r = R + 54 + (i % 2) * 16, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 64 + (i % 3) * 17;
    bevelBox(m, x, 8, z, 42, 16, 42, 'dark2', 0.2);
    bevelBox(m, x, h / 2 + 10, z, 30, h, 30, 'paintLo', 0.16, { ry: -a });
    bevelBox(m, x, h + 8, z, 36, 6, 36, 'dark', 0.22);
    bevelBox(m, x, h + 13, z, 18, 8, 18, i % 3 === 0 ? 'glow' : 'accent', 0.24);
    box(m, x * 0.982, h * 0.6, z * 0.982, 8, h * 0.42, 8, 'glow', 0, -a, 0);
    box(m, x * 0.982, h * 0.32, z * 0.982, 12, 4, 4, 'accentHi', 0, -a, 0);
    tor(m, x, h + 19, z, 11, 1.5, 'glow', { seg: 14, tube: 4 });
    ARENA_BEACONS.push({ x, y: h + 22, z, r: 17, color: i % 3 === 0 ? beaconA : beaconB });
  }
  // outer skyline: stepped hab-blocks and comms towers
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * PI * 2 + 0.11, r = R * 1.28 + (i % 3) * 64, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 138 + (i % 5) * 32;
    bevelBox(m, x, h * 0.32, z, 56, h * 0.64, 56, 'dark2', 0.1, { ry: -a });
    bevelBox(m, x, h * 0.82, z, 34, h * 0.36, 34, 'paintLo', 0.14, { ry: -a });
    box(m, x * 0.987, h * 0.66, z * 0.987, 20, h * 0.2, 12, 'glow', 0, -a, 0);
    box(m, x * 0.987, h * 0.36, z * 0.987, 12, h * 0.14, 8, 'accentLo', 0, -a, 0);
    if (i % 2 === 0) {
      cyl(m, x, h + 12, z, 1.6, 22, 'metal', { seg: 7 });
      sph(m, x, h + 24, z, 3.2, i % 4 === 0 ? 'warm' : 'glow');
    } else {
      bevelBox(m, x, h + 5, z, 44, 10, 44, 'dark', 0.2, { ry: -a });
      box(m, x, h + 11, z, 26, 4, 6, 'accent', 0, -a, 0);
      ARENA_BEACONS.push({ x, y: h + 13, z, r: 20, color: beaconB });
    }
  }
  // distant megastructure silhouettes around the horizon
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * PI * 2 + 0.27, r = R * 1.56 + (i % 4) * 55, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 190 + (i % 6) * 46;
    box(m, x, h / 2, z, 84 + (i % 3) * 24, h, 72, 'dark2', 0, -a, 0);
    box(m, x * 0.99, h * 0.72, z * 0.99, 40, h * 0.34, 14, 'paintLo', 0, -a, 0);
    for (let k = 0; k < 3; k++) box(m, x * 0.992, h * (0.3 + k * 0.17), z * 0.992, 26 - k * 4, 5, 8, k === 1 ? 'glow' : 'accentLo', 0, -a, 0);
  }
  // arena rim low barriers with tall marker posts (always just outside the playable radius)
  const rimR = R + 26;
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * PI * 2, x = Math.cos(a) * rimR, z = Math.sin(a) * rimR;
    box(m, x, 7, z, 62, 14, 9, 'paintLo', 0, -(a + PI / 2), 0);
    box(m, x, 15, z, 30, 2.5, 4, i % 5 === 0 ? 'glow' : 'accentLo', 0, -(a + PI / 2), 0);
    if (i % 5 === 0) {
      bevelBox(m, x, 16, z, 15, 27, 15, 'dark', 0.22);
      sph(m, x, 33, z, 3.4, 'glow');
      box(m, x, 24, z, 4.5, 8, 4.5, 'glowLo');
      ARENA_BEACONS.push({ x, y: 35, z, r: 14, color: beaconA });
    }
  }
  // armored containment wall outside the rim
  for (let i = 0; i < 24; i++) {
    if (i === 0 || i === 6 || i === 12 || i === 18) continue; // keep gate lanes open
    const a = i / 24 * PI * 2 + 0.05, r = R + 238, x = Math.cos(a) * r, z = Math.sin(a) * r;
    bevelBox(m, x, 24, z, 150, 48, 26, 'dark2', 0.06, { ry: -(a + PI / 2) });
    box(m, x, 50, z, 106, 4, 18, 'paintLo', 0, -(a + PI / 2), 0);
    box(m, x, 36, z, 60, 4, 6, i % 3 === 0 ? 'glowLo' : 'accentLo', 0, -(a + PI / 2), 0);
  }
  // four gates: forward, left, right and rear
  const gateR = R + 112;
  const gate = (gx, gz, rot, colorRole) => {
    const c = Math.cos(rot), sn = Math.sin(rot);
    for (const sd of [-1, 1]) {
      const px = gx + sd * 132 * c, pz = gz - sd * 132 * sn;
      bevelBox(m, px, 94, pz, 44, 188, 44, 'paintLo', 0.12, { ry: rot });
      bevelBox(m, px, 186, pz, 54, 14, 54, 'dark', 0.2, { ry: rot });
      box(m, px, 14, pz, 52, 10, 52, 'dark2', 0, rot, 0);
      box(m, px, 116, pz, 50, 12, 50, colorRole || 'accent', 0, rot, 0);
      box(m, px, 196, pz, 30, 8, 30, 'glow', 0, rot, 0);
      ARENA_BEACONS.push({ x: px, y: 204, z: pz, r: 16, color: beaconC });
    }
    box(m, gx, 197, gz, 326, 22, 42, 'dark', 0, rot, 0);
    box(m, gx, 197, gz, 224, 5, 5, 'glow', 0, rot, 0);
    for (const sd of [-1, 1]) bevelBox(m, gx + sd * 86 * c, 207, gz - sd * 86 * sn, 26, 12, 22, 'paintHi', 0.22, { ry: rot });
  };
  gate(0, gateR, 0, 'accent');
  gate(0, -gateR, 0, 'accent');
  gate(gateR, 0, PI / 2, 'accent');
  gate(-gateR, 0, PI / 2, 'accent');
  // outer debris / antenna masts
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * PI * 2 + 0.4, r = R + 140 + (i % 2) * 26, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 26 + (i % 4) * 11;
    cyl(m, x, h / 2, z, 5, h, 'dark2', { seg: 7 });
    box(m, x, h, z, 30, 4, 8, 'paintLo', 0, -a, 0.25);
    box(m, x, h + 3, z, 16, 3, 5, i % 2 ? 'accentLo' : 'glowLo', 0, -a, 0.25);
  }
  // signature biome / sector landmarks just beyond the rim, one style per area family
  const style = area.style || 0;
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * PI * 2 + 0.33, rr = R + 108 + (i % 3) * 34, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    if (style === 0) { // furnace stacks and vent rings
      const h = 64 + (i % 3) * 22;
      cyl(m, x, h / 2, z, 13, h, 'paintLo', { seg: 10 });
      tor(m, x, h * 0.72, z, 14, 2.4, 'accent', { seg: 14, tube: 5 });
      cyl(m, x, h + 4, z, 9, 8, 'dark', { seg: 10 });
      sph(m, x, h + 12, z, 7 + (i % 2) * 2, 'glow');
      ARENA_BEACONS.push({ x, y: h + 12, z, r: 26, color: beaconB });
    } else if (style === 1) { // ice spires
      const h = 78 + (i % 4) * 26;
      bevelBox(m, x, h * 0.45, z, 26 + (i % 2) * 10, h * 0.9, 26 + (i % 2) * 8, 'paintLo', 0.3, { ry: -a });
      bevelBox(m, x + 12, h * 0.62, z + 8, 12, h * 0.72, 12, 'paint', 0.34, { ry: -a, rz: 0.12 });
      box(m, x, h * 0.88, z, 14, 5, 14, 'glow', 0, -a, 0);
      ARENA_BEACONS.push({ x, y: h * 0.94, z, r: 18, color: beaconC });
    } else if (style === 2) { // sandstone monoliths
      const h = 86 + (i % 4) * 28;
      bevelBox(m, x, h * 0.42, z + 10, 44 + (i % 3) * 12, h * 0.58, 30, 'paintLo', 0.18, { ry: -a, rz: (i % 2 ? 0.06 : -0.05) });
      bevelBox(m, x + 8, h * 0.88, z + 10, 58 + (i % 3) * 10, h * 0.32, 36, 'paint', 0.22, { ry: -a, rz: 0.1 });
      box(m, x, h * 0.6, z + 27, 20, 3, 3, 'glowLo', 0, -a, 0);
      ARENA_BEACONS.push({ x, y: h * 0.78, z, r: 16, color: beaconB });
    } else if (style === 3) { // orbital docking rings and masts
      const h = 58 + (i % 3) * 24;
      cyl(m, x, h / 2, z, 5, h, 'dark2', { seg: 8 });
      tor(m, x, h + 8, z, 26 + (i % 2) * 10, 2.4, i % 3 === 0 ? 'glow' : 'accent', { seg: 20, tube: 5, rx: i % 2 ? 0.4 : PI / 2 });
      box(m, x, h, z, 24, 4, 8, 'paintHi', 0, -a, 0.2);
      ARENA_BEACONS.push({ x, y: h + 12, z, r: 24, color: beaconC });
    } else if (style === 4) { // reactor coolant domes
      const h = 34 + (i % 3) * 16;
      cyl(m, x, 8, z, 26 + (i % 2) * 8, 16, 'dark2', { seg: 16 });
      sph(m, x, h * 0.5 + 10, z, 22 + (i % 2) * 7, 'paintLo', { slices: 14, rings: 8 });
      tor(m, x, h * 0.5 + 10, z, 23 + (i % 2) * 7, 2.2, 'glow', { seg: 20, tube: 5, rx: PI / 2 });
      box(m, x, h * 0.5 + 22, z, 8, 6, 8, 'glow');
      ARENA_BEACONS.push({ x, y: h * 0.5 + 14, z, r: 34, color: beaconB });
    } else { // citadel gothic spires
      const h = 92 + (i % 4) * 30;
      bevelBox(m, x, h * 0.38, z, 34, h * 0.76, 34, 'paintLo', 0.16, { ry: -a });
      bevelBox(m, x, h * 0.86, z, 18, h * 0.34, 18, 'paint', 0.3, { ry: -a });
      box(m, x, h * 0.66, z, 22, 4, 22, 'accent', 0, -a, 0);
      sph(m, x, h * 1.06, z, 4.5, 'glow');
      ARENA_BEACONS.push({ x, y: h * 1.08, z, r: 20, color: beaconC });
    }
  }
  SEG_SCALE = prevSeg;
  arenaEnv = m;
  return m;
}
function getShotSphere() {
  if (!shotSphere) { shotSphere = []; sph(shotSphere, 0, 0, 0, 1, 'glow', { slices: 6, rings: 4 }); }
  return shotSphere;
}
function getCover(index) {
  if (coverCache[index]) return coverCache[index];
  const area = ensureArea();
  const c = COVERS[index], m = [], pal = makePalette(area.coverPaint || '#33485c', c.accent, area.ring || '#c7e9f4'), style = Number.isInteger(c.style) ? c.style : index % 4;
  const h = c.h, w = c.w, d = c.d, prevSeg = SEG_SCALE; SEG_SCALE = 0.55;
  // chamfered armored block on a heavy plinth
  bevelBox(m, 0, 2.4, 0, w + 12, 4.8, d + 12, 'dark2', 0.16);
  bevelBox(m, 0, h * 0.5 + 3, 0, w, h, d, 'paintLo', 0.14);
  bevelBox(m, 0, h + 3.2, 0, w * 0.9, 4, d * 0.9, 'dark', 0.2);
  bevelBox(m, 0, h + 5.4, 0, w * 0.62, 2.4, d * 0.62, 'paintHi', 0.24);
  // accent belt on all four faces + glowing status strips
  const bandH = Math.max(6, Math.min(11, h * 0.12)), bandY = h * 0.63;
  box(m, 0, bandY, d / 2 + 0.8, w * 0.78, bandH, 1.6, 'accent');
  box(m, 0, bandY, -d / 2 - 0.8, w * 0.78, bandH, 1.6, 'accent');
  box(m, w / 2 + 0.8, bandY, 0, 1.6, bandH, d * 0.7, 'accent');
  box(m, -w / 2 - 0.8, bandY, 0, 1.6, bandH, d * 0.7, 'accent');
  box(m, 0, bandY + bandH + 2.2, d / 2 + 1.05, w * 0.46, 2.2, 1.8, 'glow');
  box(m, 0, bandY + bandH + 2.2, -d / 2 - 1.05, w * 0.46, 2.2, 1.8, 'glow');
  // corner buttresses and vents
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    bevelBox(m, sx * (w / 2 - 4.5), h * 0.43 + 3, sz * (d / 2 - 4.5), 10, h * 0.78, 10, 'dark', 0.24);
    box(m, sx * (w / 2 - 4.5), h * 0.82, sz * (d / 2 - 4.5), 5, 3, 5, 'glow');
  }
  for (const sx of [-1, 1]) {
    bevelBox(m, sx * (w / 2 + 1.8), h * 0.32 + 3, 0, 5, h * 0.56, d * 0.66, 'dark', 0.22);
    box(m, sx * (w / 2 + 4.3), h * 0.5, 0, 1.2, h * 0.28, d * 0.35, 'paintHi');
  }
  for (let i = 0; i < 3; i++) {
    box(m, (i - 1) * Math.min(14, w * 0.18), h * 0.28 + 3, d / 2 + 0.9, Math.min(9, w * 0.13), h * 0.2, 1.4, 'dark2');
    box(m, (i - 1) * Math.min(14, w * 0.18), h * 0.28 + 3, -d / 2 - 0.9, Math.min(9, w * 0.13), h * 0.2, 1.4, 'dark2');
  }
  // top hardware varies by cover so the skyline stays varied
  if (style === 0) {
    cyl(m, w * 0.18, h + 12, -d * 0.12, 1.8, 14, 'metal', { seg: 8 });
    sph(m, w * 0.18, h + 19.5, -d * 0.12, 2.7, 'glow');
    tor(m, -w * 0.16, h + 9, d * 0.08, Math.min(w, d) * 0.15, 1.2, 'accent', { rx: PI / 2, seg: 14, tube: 4 });
    box(m, 0, h + 7.4, 0, w * 0.34, 1.6, d * 0.4, 'accentLo');
  } else if (style === 1) {
    cyl(m, 0, h + 10, 0, Math.min(w, d) * 0.2, 3, 'dark', { seg: 14 });
    tor(m, 0, h + 12, 0, Math.min(w, d) * 0.23, 1.5, 'glow', { rx: PI / 2, seg: 18, tube: 4 });
    bevelBox(m, w * 0.2, h + 8, 0, 8, 4, d * 0.42, 'paintHi', 0.22);
    bevelBox(m, -w * 0.2, h + 8, 0, 8, 4, d * 0.42, 'paintHi', 0.22);
  } else if (style === 2) {
    bevelBox(m, 0, h + 9.5, 0, w * 0.38, 6, d * 0.44, 'paint', 0.2, { rz: 0 });
    for (const sx of [-1, 1]) {
      cyl(m, sx * w * 0.12, h + 16, 0, 1.1, 10, 'metal', { seg: 7 });
      sph(m, sx * w * 0.12, h + 21.5, 0, 2.2, 'glow');
    }
    box(m, 0, h + 12.6, 0, w * 0.22, 1.4, d * 0.3, 'accent');
  } else {
    bevelBox(m, 0, h + 8.2, 0, w * 0.44, 3.6, d * 0.44, 'dark', 0.22);
    for (const sx of [-1, 1]) {
      cyl(m, sx * w * 0.16, h + 11.5, 0, 2.4, 4.6, 'accent', { seg: 10 });
      cyl(m, sx * w * 0.16, h + 11.5, 0, 1.1, 5.4, 'glow', { seg: 8 });
    }
    tor(m, 0, h + 10.2, 0, Math.min(w, d) * 0.2, 1.0, 'accentLo', { rx: PI / 2, seg: 14, tube: 4 });
  }
  SEG_SCALE = prevSeg;
  // bake the cover's world position so the static render fast path can reuse its geometry
  for (const f of m) f.v = f.v.map(p => [p[0] + c.x, p[1], p[2] + c.z]);
  coverCache[index] = { mesh: m, pal };
  return coverCache[index];
}
function drawWorldLabel(ctx, cam, p, text, color = '#e7eff8') {
  const s = projectPoint(cam, p); if (!s) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.font = '800 9px Inter, monospace'; ctx.fillStyle = color;
  ctx.shadowColor = '#000'; ctx.shadowBlur = 4; ctx.fillText(text, s.x, s.y); ctx.restore();
}

/* ---------- hangar, preview, arena render ---------- */
function drawHangar(t) {
  const { W, H, d } = sizeCanvas(canvas); stageW = W; stageH = H;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#131d2a'); bg.addColorStop(0.5, '#1c2938'); bg.addColorStop(1, '#0a1018');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const f = FRAMES[state.frame];
  const halo = ctx.createRadialGradient(W * 0.52, H * 0.46, 10, W * 0.52, H * 0.46, W * 0.42);
  halo.addColorStop(0, f.color + '22'); halo.addColorStop(1, '#00000000'); ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);
  const a = 0.28 + Math.sin(t * 0.00024) * 0.55;
  // Pull the camera back on narrow/portrait canvases so the whole frame stays in view.
  const zoomOut = clamp(1.22 / (W / H), 1, 1.6), dist = 9.4 * zoomOut;
  const cam = makeCamera([Math.sin(a) * dist, 3.95 * zoomOut, Math.cos(a) * dist], [0, 2.3, 0], W, H, 39);
  // floor plane + grid
  drawWorldPoly(ctx, cam, [[-11, 0, -10], [11, 0, -10], [11, 0, 11], [-11, 0, 11]], '#0d1621', 0.94);
  for (let i = -8; i <= 8; i++) {
    drawWorldLine(ctx, cam, [i * 1.15, 0.02, -8], [i * 1.15, 0.02, 10], '#79a2bd', 1, 0.16);
    drawWorldLine(ctx, cam, [-10, 0.02, i * 1.15], [10, 0.02, i * 1.15], '#79a2bd', 1, 0.16);
  }
  const scene = [], env = [], ped = [];
  // hangar bay structure
  box(env, 0, 3.0, -4.6, 13, 6, 0.6, 'paintLo');
  box(env, 0, 3.7, -4.15, 5.4, 2.6, 0.3, 'dark');
  box(env, 0, 3.7, -4.0, 4.7, 1.9, 0.1, 'accentLo');
  for (const s of [-1, 1]) {
    box(env, s * 5.9, 2.7, -2.4, 0.55, 5.4, 4.4, 'paintLo');
    box(env, s * 5.56, 2.7, -1.2, 0.1, 4.1, 2.3, 'dark');
    box(env, s * 5.48, 3.38, -1.2, 0.1, 0.12, 2.0, 'glow');
    box(env, s * 4.8, 4.95, -2.2, 1.9, 0.3, 1.0, 'dark');
    box(env, s * 4.8, 4.76, -1.68, 1.3, 0.08, 0.08, 'glow');
    box(env, s * 4.35, 0.5, -0.9, 1.1, 1.0, 1.1, 'paint');
    box(env, s * 4.35, 1.03, -0.9, 1.16, 0.08, 1.16, 'accentLo');
  }
  box(env, 0, 5.35, -2.2, 12.0, 0.34, 0.9, 'dark');
  box(env, 0, 5.14, -2.2, 10.6, 0.08, 0.2, 'glow');
  for (let i = -2; i <= 2; i++) box(env, i * 2.2, 5.08, -2.2, 0.12, 0.1, 1.2, 'paint');
  // pedestal
  cyl(ped, 0, 0.2, 0, 3.5, 0.4, 'dark', { rx: PI / 2, seg: 28 });
  cyl(ped, 0, 0.44, 0, 2.95, 0.09, 'paintLo', { rx: PI / 2, seg: 28 });
  tor(ped, 0, 0.52, 0, 2.8, 0.05, 'glow', { seg: 34, tube: 5 });
  tor(ped, 0, 0.52, 0, 2.05, 0.022, 'accent', { seg: 28, tube: 4 });
  for (let i = 0; i < 8; i++) { const an = i / 8 * PI * 2; box(ped, Math.cos(an) * 2.92, 0.55, Math.sin(an) * 2.92, 0.5, 0.14, 0.78, i % 2 ? 'accent' : 'dark', 0, -an, 0); }
  const pal = makePalette('#2a3b4e', f.color, f.color);
  addMeshToScene(scene, cam, env, { x: 0, y: 0, z: 0, yaw: 0, scale: 1, palette: pal });
  addMeshToScene(scene, cam, ped, { x: 0, y: 0, z: 0, yaw: 0, scale: 1, palette: pal });
  const modelYaw = -0.12 + Math.sin(t * 0.00035) * 0.45;
  addMechToScene(scene, cam, { frame: state.frame, weapons: state.equipped, torso: torsoIdOf(state.torso), paint: state.paint, accent: f.color, x: 0, y: 0.49, z: 0, yaw: modelYaw, scale: 1.26 });
  renderScene(ctx, cam, scene);
  drawGlow(ctx, cam, [0, 2.7, 0.2], 2.6, f.color, 0.11);
}
function drawPreview(t) {
  const { W, H, d } = sizeCanvas(preview);
  pctx.setTransform(d, 0, 0, d, 0, 0); pctx.clearRect(0, 0, W, H);
  const f = FRAMES[state.frame];
  const g = pctx.createRadialGradient(W * 0.5, H * 0.45, 4, W * 0.5, H * 0.5, W * 0.65);
  g.addColorStop(0, '#3a4d60'); g.addColorStop(0.6, '#202b38'); g.addColorStop(1, '#151c26');
  pctx.fillStyle = g; pctx.fillRect(0, 0, W, H);
  pctx.strokeStyle = f.color + '44'; pctx.lineWidth = 1.5; pctx.beginPath(); pctx.ellipse(W / 2, H * 0.88, W * 0.32, H * 0.07, 0, 0, PI * 2); pctx.stroke();
  const cam = makeCamera([3.9, 2.75, 6.0], [0, 2.08, 0.1], W, H, 35);
  const scene = [];
  addMechToScene(scene, cam, { frame: state.frame, weapons: state.equipped, torso: torsoIdOf(state.torso), paint: state.paint, accent: f.color, x: 0, y: 0.28, z: 0, yaw: -0.42 + Math.sin(t * 0.0005) * 0.24, scale: 0.96 });
  renderScene(pctx, cam, scene);
  pctx.strokeStyle = '#ffffff1c'; pctx.strokeRect(0.5, 0.5, W - 1, H - 1);
  pctx.fillStyle = f.color; pctx.fillRect(0, H - 2, Math.max(24, W * (f.armor / 100) * 0.42), 2);
}
function drawArena(t) {
  ensureArea();
  const area = currentArea();
  const { W, H, d } = sizeCanvas(canvas); stageW = W; stageH = H;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  const skyCols = area.sky || ['#07101a', '#172a39', '#0a1017'];
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, skyCols[0]); sky.addColorStop(0.44, skyCols[1]); sky.addColorStop(0.8, skyCols[2]); sky.addColorStop(1, skyCols[0]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // deterministic starfield per area
  for (const st of getAreaStars(area)) {
    ctx.globalAlpha = st.a * (0.72 + 0.28 * Math.sin(t * 0.0014 + st.tw));
    ctx.fillStyle = '#eef7ff'; ctx.beginPath(); ctx.arc(st.x * W, st.y * H, st.r, 0, PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // sun / moon / planet / ringed archon
  const cel = area.celestial;
  if (cel) {
    const cx = W * 0.71, cy = H * (0.17 + (area.style === 2 ? 0.05 : 0)), cR = Math.max(18, Math.min(W, H) * (cel.type === 'planet' ? 0.085 : cel.type === 'ring' ? 0.07 : cel.type === 'moon' ? 0.055 : 0.05));
    const halo = ctx.createRadialGradient(cx, cy, cR * 0.2, cx, cy, cR * 3.4);
    halo.addColorStop(0, cel.color + 'cc'); halo.addColorStop(0.35, cel.color + '38'); halo.addColorStop(1, cel.color + '00');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, cR * 3.4, 0, PI * 2); ctx.fill();
    const body = ctx.createRadialGradient(cx - cR * 0.3, cy - cR * 0.32, cR * 0.12, cx, cy, cR);
    body.addColorStop(0, '#ffffff'); body.addColorStop(0.38, cel.color); body.addColorStop(1, cel.color + '66');
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, cR, 0, PI * 2); ctx.fill();
    if (cel.type === 'ring' || cel.type === 'planet') {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.3); ctx.strokeStyle = cel.color + 'aa'; ctx.lineWidth = Math.max(2, cR * 0.13);
      ctx.beginPath(); ctx.ellipse(0, 0, cR * 1.9, cR * 0.52, 0, 0, PI * 2); ctx.stroke();
      if (cel.type === 'planet') { ctx.strokeStyle = '#08112055'; ctx.lineWidth = cR * 0.11; for (let b = -1; b <= 1; b++) { ctx.beginPath(); ctx.ellipse(0, b * cR * 0.34, cR * 0.92, cR * 0.1, 0, 0, PI * 2); ctx.stroke(); } }
      ctx.restore();
    }
  }
  // atmospheric horizon bloom in the area's signature colour
  const glowC = area.glow || '#5be6df';
  const glow = ctx.createRadialGradient(W * 0.5, H * 0.26, 10, W * 0.5, H * 0.3, W * 0.64);
  glow.addColorStop(0, glowC + '55'); glow.addColorStop(0.55, glowC + '1f'); glow.addColorStop(1, glowC + '00');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  const cam = arenaCamera(W, H), p = state.player, pl = state.pilot, pilotMode = !!(pl && pl.active);
  const deckA = (area.deck && area.deck[0]) || '#0b131c', deckB = (area.deck && area.deck[1]) || '#1c2b3a';
  const ringC = area.ring || '#79d9e9', accentC = area.accent || '#5be6df';
  // arena deck and markings
  drawWorldPoly(ctx, cam, [[-2300, -8, -2300], [2300, -8, -2300], [2300, -8, 2300], [-2300, -8, 2300]], deckA);
  drawWorldPoly(ctx, cam, groundCircle(0, 0, ARENA_R + 34, 0, 48), area.fog || deckB, 0.85);
  drawWorldPoly(ctx, cam, groundCircle(0, 0, ARENA_R, 0.5, 48), deckB);
  drawWorldPoly(ctx, cam, groundCircle(0, 0, 86, 0.9, 28), accentC, 0.1);
  drawRing(ctx, cam, 0, 0, ARENA_R, 3, ringC, 2.5, 0.9, 64);
  drawRing(ctx, cam, 0, 0, 86, 3, accentC, 1.6, 0.8, 28);
  for (const r of [0.31, 0.5, 0.7]) drawRing(ctx, cam, 0, 0, ARENA_R * r, 1.6, ringC, 1, 0.15, 48);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * PI * 2, x0 = Math.cos(a) * 95, z0 = Math.sin(a) * 95, x1 = Math.cos(a) * ARENA_R, z1 = Math.sin(a) * ARENA_R;
    drawWorldLine(ctx, cam, [x0, 1.4, z0], [x1, 1.4, z1], ringC, 1, 0.12);
    const am = a + PI / 12, mx = Math.cos(am) * ARENA_R * 0.8, mz = Math.sin(am) * ARENA_R * 0.8;
    drawRing(ctx, cam, mx, mz, 12, 1.2, ringC, 1, 0.35, 10);
  }
  // outer grid, cardinal lanes and cover hazard pads
  drawRing(ctx, cam, 0, 0, ARENA_R * 0.8, 1.1, ringC, 1.2, 0.4, 56);
  drawRing(ctx, cam, 0, 0, 54, 1.5, accentC, 2, 0.7, 24);
  const laneL = ARENA_R * 0.86;
  for (let i = -3; i <= 3; i++) {
    if (!i) continue;
    const off = i * ARENA_R * 0.086;
    drawWorldLine(ctx, cam, [off, 1.0, -laneL], [off, 1.0, laneL], ringC, 1, 0.045);
    drawWorldLine(ctx, cam, [-laneL, 1.0, off], [laneL, 1.0, off], ringC, 1, 0.045);
  }
  // lane chevrons and spawn pad
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    for (let k = 0; k < 3; k++) {
      const r = 128 + k * 30, cx = dx * r, cz = dz * r, tx = -dz, tz = dx, s = 9;
      drawWorldLine(ctx, cam, [cx - dx * s + tx * s, 1.3, cz - dz * s + tz * s], [cx, 1.3, cz], accentC, 2, 0.65);
      drawWorldLine(ctx, cam, [cx - dx * s - tx * s, 1.3, cz - dz * s - tz * s], [cx, 1.3, cz], accentC, 2, 0.65);
    }
  }
  drawWorldPoly(ctx, cam, [[-5, 0.9, -5], [5, 0.9, -5], [5, 0.9, 5], [-5, 0.9, 5]], accentC, 0.14);
  for (const c of COVERS) {
    const pad = 9, x0 = c.x - c.w / 2 - pad, x1 = c.x + c.w / 2 + pad, z0 = c.z - c.d / 2 - pad, z1 = c.z + c.d / 2 + pad;
    drawWorldPoly(ctx, cam, [[x0, 0.85, z0], [x1, 0.85, z0], [x1, 0.85, z1], [x0, 0.85, z1]], c.accent, 0.075);
    const pts = [[x0, 1.25, z0], [x1, 1.25, z0], [x1, 1.25, z1], [x0, 1.25, z1]];
    for (let i = 0; i < 4; i++) drawWorldLine(ctx, cam, pts[i], pts[(i + 1) % 4], c.accent, 1.2, 0.26);
  }
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * PI * 2 + PI / 8, lx = Math.cos(a) * ARENA_R * 0.84, lz = Math.sin(a) * ARENA_R * 0.84;
    drawWorldLabel(ctx, cam, [lx, 7, lz], `GRID ${i + 1}`, ringC);
  }
  drawWorldLabel(ctx, cam, [0, 2.4, 168], `${area.code} · ${area.name.toUpperCase()}`, ringC);
  // aim vector projected on deck
  const ax = p.x + state.aim.x * 118, az = p.y + state.aim.y * 118;
  drawWorldLine(ctx, cam, [p.x, 2.5, p.y], [ax, 2.5, az], '#5be6df', 2.4, 0.55);
  drawRing(ctx, cam, ax, az, 8, 2.5, '#5be6df', 1.5, 0.65, 12);
  // shadows
  for (const c of COVERS) drawShadow(ctx, cam, c.x, c.z, Math.max(c.w, c.d) * 0.56, 0.3);
  drawShadow(ctx, cam, p.x, p.y, pilotMode ? 16 : 47, pilotMode ? 0.28 : 0.46);
  for (const b of state.bots) drawShadow(ctx, cam, b.x, b.y, 34 * (b.scale || 1), 0.42);
  for (const ep of state.enemyPilots) if (ep.hp > 0) drawShadow(ctx, cam, ep.x, ep.y, 15, 0.28);
  for (const o of Object.values(peers)) if (Date.now() - o.seen < 5000) drawShadow(ctx, cam, o.x, o.y, o.ejected ? 15 : 44, o.ejected ? 0.26 : 0.34);
  // 3D scene
  const scene = [];
  addMeshToScene(scene, cam, getArenaEnv(), { x: 0, y: 0, z: 0, yaw: 0, scale: 1, palette: arenaEnvPal });
  COVERS.forEach((c, i) => { const cm = getCover(i); addMeshToScene(scene, cam, cm.mesh, { palette: cm.pal }); });
  for (const [id, o] of Object.entries(peers)) {
    if (Date.now() - o.seen > 5000) { delete peers[id]; continue; }
    if (o.ejected) {
      addInfantryToScene(scene, cam, { x: o.x, y: 0, z: o.y, yaw: o.yaw || 0, scale: INF_SCALE, paint: o.paint || '#a78bfa', gun: o.pilotGun || 'lancer' });
      continue;
    }
    const peerWeapons = Array.isArray(o.weapons) ? o.weapons.filter(validWeapon) : state.equipped;
    addMechToScene(scene, cam, { frame: Number.isInteger(o.frame) ? o.frame : DEFAULT_FRAME, weapons: peerWeapons, torso: torsoIdOf(o.torso), paint: o.paint || '#a78bfa', accent: '#a78bfa', x: o.x, y: 0, z: o.y, yaw: (o.yaw || 0), scale: MECH_SCALE, walk: o.phase || 0, walkAmp: o.walkBlend || 0, lod: true, attachments: o.attachments });
  }
  for (const b of state.bots) {
    if (b.hp <= 0) continue;
    addMechToScene(scene, cam, { frame: b.frame, weapons: b.weapons, torso: b.torso, paint: b.color, accent: b.boss ? '#f6d575' : (area.accent || '#ffb15c'), x: b.x, y: 0, z: b.y, yaw: b.yaw, scale: BOT_SCALE * (b.scale || 1), walk: b.walkPhase || 0, walkAmp: b.walkBlend || 0, lod: !b.boss, attachments: null });
  }
  for (const ep of state.enemyPilots) {
    if (ep.hp <= 0) continue;
    const gun = INFANTRY_GUNS[INF_BY_ID[ep.gun]] || INFANTRY_GUNS[0];
    const bob = Math.abs(Math.sin(ep.walkPhase || 0)) * 1.4 * (ep.walkBlend || 0);
    addInfantryToScene(scene, cam, { x: ep.x, y: bob, z: ep.y, yaw: ep.yaw, scale: INF_SCALE, paint: ep.color, accent: gun.color, gun: gun.id, rx: -0.1 * clamp((ep.walkPhase || 0) % 1, 0, 1) * (ep.walkBlend || 0), rz: ep.hit ? Math.sin(ep.hit * 18) * 0.14 * ep.hit : 0 });
  }
  if (pilotMode) {
    const pg = pilotGunDef();
    const bob = Math.abs(Math.sin(pl.walkPhase || 0)) * 1.6 * (pl.walkBlend || 0);
    addInfantryToScene(scene, cam, { x: p.x, y: pl.downed ? 2 : bob, z: p.y, yaw: state.facing, scale: INF_SCALE, paint: state.paint, accent: pg.color, gun: pg.id, rz: pl.downed ? 1.32 : (pl.hit ? Math.sin(t * 0.04) * 0.1 * pl.hit : 0) });
  } else {
    addMechToScene(scene, cam, { frame: state.frame, weapons: state.equipped, torso: torsoIdOf(state.torso), paint: state.paint, accent: FRAMES[state.frame].color, x: p.x, y: 0, z: p.y, yaw: state.facing, scale: MECH_SCALE, walk: state.walkPhase || 0, walkAmp: state.walkBlend || 0, recoil: state.recoil, attachments: state.attachments });
  }
  const sphere = getShotSphere();
  for (const s of state.shots) addMeshToScene(scene, cam, sphere, { x: s.x, y: s.y, z: s.z, yaw: 0, scale: s.r, palette: makePalette(s.color, s.color, s.color) });
  for (const s of state.enemyShots) addMeshToScene(scene, cam, sphere, { x: s.x, y: s.y, z: s.z, yaw: 0, scale: s.r, palette: makePalette(s.color, s.color, s.color) });
  renderScene(ctx, cam, scene);
  // perimeter beacons and drifting dust motes
  for (let i = 0; i < ARENA_BEACONS.length; i++) {
    const b = ARENA_BEACONS[i], pulse = 0.5 + 0.35 * Math.sin(t * 0.0026 + i * 1.7);
    drawGlow(ctx, cam, [b.x, b.y, b.z], b.r, b.color, 0.34 * pulse);
  }
  for (let i = 0; i < 10; i++) {
    const ph = t * 0.00035 + i * 1.9, rad = 130 + (i % 5) * 76, ang = i * 0.9 + ph * 0.22;
    const mx = Math.cos(ang) * rad, mz = Math.sin(ang * 1.13) * rad * 0.86 + 40, my = 18 + ((i * 37) % 84) + Math.sin(ph * 2.4) * 8;
    drawGlow(ctx, cam, [mx, my, mz], 5 + (i % 3) * 2, i % 2 ? (area.glow || '#ffb15c') : accentC, 0.16 + 0.1 * Math.sin(ph * 3));
  }
  // emissive bloom pass
  for (const s of state.shots) drawGlow(ctx, cam, [s.x, s.y, s.z], s.r * 5.2, s.color, 0.85);
  for (const s of state.enemyShots) drawGlow(ctx, cam, [s.x, s.y, s.z], s.r * 5.2, s.color, 0.8);
  for (const f of state.flashes) drawGlow(ctx, cam, [f.x, f.y, f.z], f.size * (f.life / f.max), f.color, 0.95);
  for (const e of state.fx) {
    if (e.flash) { drawGlow(ctx, cam, [e.x, e.y, e.z], e.r * (e.life / e.max), e.color, 0.8); continue; }
    drawGlow(ctx, cam, [e.x, e.y, e.z], e.r * (0.5 + e.life / e.max), e.color, 0.7 * (e.life / e.max));
  }
  for (const b of state.bots) if (b.boss) drawGlow(ctx, cam, [b.x, 78, b.y], 118, b.color || '#f6d575', 0.14);
  for (const b of state.bots) if (b.hit > 0) drawGlow(ctx, cam, [b.x, 52 * (b.scale || 1), b.y], 54 * (b.scale || 1) * b.hit, '#fff2d5', b.hit * 0.65);
  for (const ep of state.enemyPilots) {
    if (ep.hit > 0) drawGlow(ctx, cam, [ep.x, 18, ep.y], 22 * ep.hit, '#fff2d5', ep.hit * 0.65);
    const gun = INFANTRY_GUNS[INF_BY_ID[ep.gun]] || INFANTRY_GUNS[0];
    drawGlow(ctx, cam, [ep.x, 18, ep.y], 12, gun.color, 0.16);
  }
  if (pilotMode) {
    const pg = pilotGunDef();
    drawGlow(ctx, cam, [p.x, 17, p.y], 16, pg.color, pl.downed ? 0.1 : 0.26);
  }
  // melee slash arcs
  for (const sl of state.slashes) {
    const k = clamp(sl.life / sl.max, 0, 1), steps = 14;
    for (let layer = 0; layer < 2; layer++) {
      const r = sl.range * (layer ? 0.98 : 0.72) * (1.04 - 0.1 * (1 - k));
      let prev = null;
      for (let i = 0; i <= steps; i++) {
        const a = sl.yaw + (i / steps * 2 - 1) * sl.arc;
        const pt = [sl.x + Math.sin(a) * r, 46 + layer * 16 + 12 * k, sl.z + Math.cos(a) * r];
        if (prev) {
          const edge = Math.sin(i / steps * Math.PI);
          drawWorldLine(ctx, cam, prev, pt, sl.color, layer ? 2.4 : 5, (0.25 + 0.75 * k) * (0.3 + 0.7 * edge) * (layer ? 0.6 : 1));
        }
        prev = pt;
      }
    }
  }
  // health bars & labels
  for (const b of state.bots) {
    if (b.hp <= 0) continue;
    const sc = b.scale || 1;
    const s = projectPoint(cam, [b.x, 112 * (FRAMES[b.frame].scale || 1) * 0.78 * sc, b.y]); if (!s) continue;
    const bw = b.boss ? 96 : 50, bx = s.x - bw / 2, by = s.y - 8;
    ctx.fillStyle = '#080d14cc'; ctx.fillRect(bx - 1, by - 1, bw + 2, b.boss ? 9 : 7);
    ctx.fillStyle = b.boss ? '#f6d575' : '#ff7d6b'; ctx.fillRect(bx, by, bw * clamp(b.hp / b.max, 0, 1), b.boss ? 7 : 5);
    ctx.fillStyle = b.boss ? '#ffe7a3' : '#ffffffcc'; ctx.font = `700 ${b.boss ? 8 : 7}px Inter, monospace`; ctx.textAlign = 'center';
    ctx.fillText(b.boss ? `TITAN // ${area.titan.toUpperCase()} · SECTOR ${pad2(state.sector)}` : FRAMES[b.frame].name.toUpperCase(), s.x, by - 5); ctx.textAlign = 'left';
  }
  for (const ep of state.enemyPilots) {
    if (ep.hp <= 0) continue;
    const gun = INFANTRY_GUNS[INF_BY_ID[ep.gun]] || INFANTRY_GUNS[0];
    const s = projectPoint(cam, [ep.x, 35, ep.y]); if (!s) continue;
    const bw = ep.bossPilot ? 54 : 40, bx = s.x - bw / 2, by = s.y - 6;
    ctx.fillStyle = '#080d14cc'; ctx.fillRect(bx - 1, by - 1, bw + 2, 7);
    ctx.fillStyle = gun.color; ctx.fillRect(bx, by, bw * clamp(ep.hp / ep.max, 0, 1), 4);
    ctx.fillStyle = ep.bossPilot ? '#ffe7a3' : '#ffd9bd'; ctx.font = '700 6.5px Inter, monospace'; ctx.textAlign = 'center';
    ctx.fillText(`${ep.bossPilot ? 'ACE PILOT' : 'EJECTED PILOT'} · ${gun.name.toUpperCase()}`, s.x, by - 4); ctx.textAlign = 'left';
  }
  for (const o of Object.values(peers)) if (Date.now() - o.seen < 5000) {
    drawWorldLabel(ctx, cam, [o.x, o.ejected ? 38 : 116, o.y], `${o.name || 'SQUADMATE'} · ${o.id.slice(0, 4)}${o.ejected ? ' · ON FOOT' : ''}`, o.ejected ? '#ffd9bd' : '#d9f6ff');
  }
  drawArenaHUD(ctx, cam, W, H, t, area);
}
function roundRectPath(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function drawArenaHUD(ctx, cam, W, H, t) {
  const p = state.player, f = FRAMES[state.frame], compact = W < 560;
  // low-health warning vignette
  if (p.hp < 40 || state.hurt > 0.05) {
    const a = clamp((1 - p.hp / 100) * 0.42 + state.hurt * 0.28, 0, 0.55);
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, Math.max(W, H) * 0.62);
    g.addColorStop(0, '#ff2a2a00'); g.addColorStop(1, `rgba(255,55,45,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  // left integrity panel
  const pw = compact ? 150 : 216, ph = compact ? 40 : 46, x = compact ? 10 : 16, y = compact ? 10 : 14;
  ctx.save(); ctx.fillStyle = '#0b121cd6'; ctx.strokeStyle = '#b6d8ec2b'; ctx.lineWidth = 1; roundRectPath(ctx, x, y, pw, ph, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#a9c2d4'; ctx.font = `800 ${compact ? 7 : 8}px Inter, monospace`;
  ctx.fillText((compact ? 'INTEGRITY // ' : 'FRAME INTEGRITY  //  ') + f.name.toUpperCase(), x + 11, y + (compact ? 14 : 16));
  ctx.textAlign = 'right'; ctx.fillStyle = p.hp > 35 ? '#eaf6ff' : '#ff9a8d'; ctx.font = `900 ${compact ? 12 : 14}px Inter, monospace`;
  ctx.fillText(Math.ceil(Math.max(0, p.hp)) + '%', x + pw - 11, y + (compact ? 15 : 17)); ctx.textAlign = 'left';
  const bx = x + 11, by = y + (compact ? 24 : 27), bw = pw - 22, bh = compact ? 5 : 6;
  ctx.fillStyle = '#243341'; roundRectPath(ctx, bx, by, bw, bh, 3); ctx.fill();
  ctx.fillStyle = p.hp > 35 ? '#5be6df' : '#ff7d6b'; roundRectPath(ctx, bx, by, Math.max(2, bw * clamp(p.hp / 100, 0, 1)), bh, 3); ctx.fill();
  ctx.restore();
  // right hostile / squad panel
  const alive = state.bots.length, rw = compact ? 126 : 166, rx = W - rw - x, ry = y;
  ctx.save(); ctx.fillStyle = '#0b121cd6'; ctx.strokeStyle = '#b6d8ec2b'; roundRectPath(ctx, rx, ry, rw, ph, 8); ctx.fill(); ctx.stroke();
  const boss = state.bots.find(b => b.boss && b.hp > 0);
  ctx.fillStyle = '#ffb38a'; ctx.font = `900 ${compact ? 8 : 10}px Inter, monospace`; ctx.fillText(`HOSTILES  ${String(alive).padStart(2, '0')}`, rx + 11, ry + (compact ? 16 : 18));
  const waveText = `WAVE ${pad2(Math.min(Math.max(1, state.wave), SECTOR_WAVES))}/${pad2(SECTOR_WAVES)}`;
  const subline = state.room ? `${waveText} · ${compact ? '' : 'SQUAD '}${state.room}` : `${waveText}${boss ? ' · TITAN' : ''}`;
  ctx.fillStyle = '#a9c2d4'; ctx.font = `700 ${compact ? 7 : 8}px Inter, monospace`; ctx.fillText(subline, rx + 11, ry + (compact ? 30 : 34));
  ctx.restore();
  // titan boss integrity bar
  if (boss) {
    const bw = Math.min(W - 96, 300), bx = (W - bw) / 2, by = compact ? 72 : 80;
    ctx.save(); ctx.fillStyle = '#0b121cd9'; ctx.strokeStyle = '#f6d57566'; ctx.lineWidth = 1;
    roundRectPath(ctx, bx - 9, by - 16, bw + 18, 35, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f6d575'; ctx.font = '900 8px Inter, monospace'; ctx.textAlign = 'center';
    ctx.fillText(`TITAN COMMAND FRAME · SECTOR ${pad2(state.sector)}`, W / 2, by - 4);
    ctx.fillStyle = '#2a2118'; roundRectPath(ctx, bx, by + 3, bw, 7, 3); ctx.fill();
    const grd = ctx.createLinearGradient(bx, 0, bx + bw, 0); grd.addColorStop(0, '#ff8a5c'); grd.addColorStop(1, '#f6d575');
    ctx.fillStyle = grd; roundRectPath(ctx, bx, by + 3, Math.max(3, bw * clamp(boss.hp / boss.max, 0, 1)), 7, 3); ctx.fill();
    ctx.restore();
  }
  // win / defeat banner
  if (state.banner && performance.now() < state.banner.until) {
    const b = state.banner, left = b.until - performance.now(), alpha = clamp(left / 280, 0, 1);
    const bw = Math.min(W - 28, 390), bh = 72, bx = (W - bw) / 2, by = H * 0.42 - bh / 2;
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.fillStyle = '#0b131deb'; roundRectPath(ctx, bx, by, bw, bh, 10); ctx.fill();
    ctx.strokeStyle = (b.color || '#5be6df') + 'aa'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = b.color || '#eaf6ff'; ctx.font = '900 22px Inter, Impact, sans-serif'; ctx.fillText(b.text, W / 2, by + 33);
    ctx.fillStyle = '#a9c2d4'; ctx.font = '800 8px Inter, monospace'; ctx.fillText(b.sub, W / 2, by + 54);
    ctx.restore();
  }
  // desktop hint line, only when there's room between the controls
  if (!compact) {
    ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = '#c0d5e48c'; ctx.font = '700 8px Inter, monospace';
    ctx.fillText('WASD / JOYSTICK  MOVE   ·   MOUSE  AIM   ·   LMB / Q  LEFT HARDPOINT   ·   RMB / E  RIGHT HARDPOINT', W / 2, H - 14);
    ctx.restore();
  }
}

/* ---------- input ---------- */
function getPointerGroundAim(e) {
  const r = canvas.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
  const { W, H } = sizeCanvas(canvas), cam = arenaCamera(W, H);
  const nx = (sx - W / 2) / cam.focal, ny = (H / 2 - sy) / cam.focal;
  const dx = cam.fwd[0] + cam.right[0] * nx + cam.up[0] * ny;
  const dy = cam.fwd[1] + cam.right[1] * nx + cam.up[1] * ny;
  const dz = cam.fwd[2] + cam.right[2] * nx + cam.up[2] * ny;
  if (dy >= -0.001) return false;
  const tHit = -cam.eye[1] / dy, ix = cam.eye[0] + dx * tHit, iz = cam.eye[2] + dz * tHit;
  const ax = ix - state.player.x, az = iz - state.player.y, l = Math.hypot(ax, az); if (l < 1) return false;
  state.aim.x = ax / l; state.aim.y = az / l; state.aimMode = 'pointer'; return true;
}
function setupInput() {
  // virtual joystick
  const joy = $('#joystick'), knob = $('#joystickKnob'); let joyId = null;
  const moveJoy = e => {
    const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, max = r.width * 0.285;
    let dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy);
    if (d > max) { dx *= max / d; dy *= max / d; d = max; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    // arena camera's screen-right is world -X; keep vertical (up = +Z)
    state.move.x = -dx / max; state.move.y = -dy / max;
    joy.classList.toggle('active', d > 2);
  };
  const endJoy = e => {
    if (joyId === null || (e && e.pointerId !== undefined && e.pointerId !== joyId)) return;
    joyId = null; state.move.x = 0; state.move.y = 0; knob.style.transform = 'translate(0,0)'; joy.classList.remove('active');
  };
  joy.addEventListener('pointerdown', e => { e.preventDefault(); joyId = e.pointerId; try { joy.setPointerCapture(joyId); } catch (err) { /* ignore */ } moveJoy(e); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === joyId) { e.preventDefault(); moveJoy(e); } });
  joy.addEventListener('pointerup', endJoy); joy.addEventListener('pointercancel', endJoy); joy.addEventListener('lostpointercapture', endJoy);

  // left / right hardpoint attack buttons
  $$('.fire-btn').forEach(btn => {
    const slot = Number(btn.dataset.slot), press = e => {
      e.preventDefault(); if (btn.disabled) return;
      try { btn.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      state.firing[slot] = true; btn.classList.add('pressed'); tryShoot(slot);
    };
    const release = () => { state.firing[slot] = false; btn.classList.remove('pressed'); };
    btn.addEventListener('pointerdown', press); btn.addEventListener('pointerup', release); btn.addEventListener('pointercancel', release); btn.addEventListener('lostpointercapture', release);
    btn.addEventListener('contextmenu', e => e.preventDefault());
  });

  // mouse / touch on the 3D view aims; LMB = left hardpoint, RMB = right hardpoint
  canvas.addEventListener('pointermove', e => { if (state.mode === 'arena') getPointerGroundAim(e); });
  canvas.addEventListener('pointerdown', e => {
    if (state.mode !== 'arena') return; e.preventDefault();
    getPointerGroundAim(e);
    if (e.pointerType === 'mouse') {
      if (e.button === 0) { state.mouseFire[0] = true; tryShoot(0); }
      else if (e.button === 2) { state.mouseFire[1] = true; tryShoot(1); }
    } else { state.mouseFire[0] = true; tryShoot(0); }
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  const endCanvas = () => { state.mouseFire = [false, false]; };
  canvas.addEventListener('pointerup', endCanvas); canvas.addEventListener('pointercancel', endCanvas); canvas.addEventListener('contextmenu', e => e.preventDefault());

  // keyboard
  const normKey = e => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
  window.addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    const k = normKey(e); state.keys[k] = true;
    if (state.mode !== 'arena' || e.repeat) return;
    if (k === 'q') { state.firing[0] = true; tryShoot(0); }
    if (k === 'e') { state.firing[1] = true; tryShoot(1); }
    if (k === ' ') { state.mouseFire[0] = true; tryShoot(0); }
  });
  window.addEventListener('keyup', e => {
    const k = normKey(e); state.keys[k] = false;
    if (k === 'q') state.firing[0] = false;
    if (k === 'e') state.firing[1] = false;
    if (k === ' ') state.mouseFire[0] = false;
  });
  window.addEventListener('blur', () => resetArenaInput());
  window.addEventListener('beforeunload', () => { if (channel) { try { channel.postMessage({ type: 'bye', id: peerID }); } catch (e) { /* ignore */ } } });
}
function updateCooldownUI() {
  for (const btn of $$('.fire-btn')) {
    const slot = Number(btn.dataset.slot), w = WEAPONS[state.equipped[slot]];
    if (!w) { btn.style.setProperty('--cool', '0%'); continue; }
    btn.style.setProperty('--cool', Math.round((1 - clamp(state.cd[slot] / w.rate, 0, 1)) * 100) + '%');
  }
}

/* ---------- main loop + boot ---------- */
function frameLoop(t) {
  const dt = Math.min(0.05, Math.max(0.001, (t - (lastT || t)) / 1000)); lastT = t;
  if (state.mode === 'arena') { update(dt, t); drawArena(t); updateCooldownUI(); }
  else drawHangar(t);
  drawPreview(t);
  requestAnimationFrame(frameLoop);
}
bindCoreUI();
loadSave();
buildThumbs();
setupInput();
resizeCanvases();
syncUI();
requestAnimationFrame(frameLoop);
