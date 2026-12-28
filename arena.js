/* IRONCLAD 3D arena, hangar scene, input (joystick + L/R hardpoint buttons) and game loop. */
'use strict';
const canvas = $('#stage'), ctx = canvas.getContext('2d'), preview = $('#preview'), pctx = preview.getContext('2d');
const DPR = () => Math.min(devicePixelRatio || 1, 2);
const MECH_SCALE = 26, BOT_SCALE = 20, ARENA_R = 500;
const COVERS = [
  { x: -230, z: -92, w: 100, d: 55, h: 78, accent: '#5be6df' },
  { x: 225, z: -122, w: 70, d: 115, h: 104, accent: '#ffb15c' },
  { x: -25, z: 227, w: 130, d: 55, h: 68, accent: '#5be6df' },
  { x: 360, z: 160, w: 80, d: 80, h: 86, accent: '#ff9563' },
  { x: -380, z: 150, w: 66, d: 96, h: 105, accent: '#a78bfa' },
  { x: 115, z: -330, w: 110, d: 58, h: 72, accent: '#99ed9d' },
  { x: -160, z: -300, w: 72, d: 90, h: 115, accent: '#ff9563' }
];
const BOT_LOADOUTS = [[W_BY_ID.pulse, W_BY_ID.arc], [W_BY_ID.titan, W_BY_ID.pulse], [W_BY_ID.needler, W_BY_ID.photon], [W_BY_ID.breach, W_BY_ID.siege], [W_BY_ID.plasma, W_BY_ID.rail], [W_BY_ID.void, W_BY_ID.nova]];
let stageW = 1, stageH = 1, lastT = 0, netClock = 0, arenaEnv = null, arenaEnvPal = null, shotSphere = null, coverCache = [];
if (!state.mouseFire) state.mouseFire = [false, false];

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
  for (let tries = 0; tries < 24; tries++) {
    const a = i / count * PI * 2 + (state.wave % 2) * 0.45 + tries * 0.37, r = 285 + (i % 2) * 70 + (tries % 3) * 16;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (!inCover(x, z, 42) && Math.hypot(x, z) > 190) return { x, z };
  }
  return { x: 300, z: 0 };
}
function startWave() {
  const p = state.player; p.x = 0; p.y = 0; p.hp = 100;
  state.aim.x = 0; state.aim.y = 1; state.facing = 0; state.aimMode = 'auto';
  state.shots = []; state.enemyShots = []; state.flashes = []; state.fx = []; state.cd = [0, 0]; state.winTimer = 0; state.banner = null;
  state.move.x = 0; state.move.y = 0; state.firing = [false, false]; state.mouseFire = [false, false];
  state.wave = (state.wave || 0) + 1;
  const count = 5, colors = ['#ff7d6b', '#e6b573', '#c891ff', '#ff6f9c', '#ffad5c', '#8fd6ff'];
  state.bots = [];
  for (let i = 0; i < count; i++) {
    const sp = botSpawn(i, count), frame = (i * 3 + state.wave) % FRAMES.length;
    const hp = 58 + state.wave * 4 + Math.random() * 18;
    state.bots.push({ id: i, x: sp.x, y: sp.z, hp, max: hp, frame, weapons: BOT_LOADOUTS[(i + state.wave) % BOT_LOADOUTS.length], color: colors[(i + state.wave) % colors.length], speed: 34 + state.wave * 2 + Math.random() * 10, fire: 700 + Math.random() * 900, yaw: 0, hit: 0 });
  }
  if ($('#joystickKnob')) $('#joystickKnob').style.transform = 'translate(0,0)';
  if ($('#joystick')) $('#joystick').classList.remove('active');
  $$('.fire-btn').forEach(b => b.classList.remove('pressed'));
}
function resetArenaInput() {
  state.keys = {}; state.move.x = 0; state.move.y = 0; state.firing = [false, false]; state.mouseFire = [false, false];
  if ($('#joystickKnob')) $('#joystickKnob').style.transform = 'translate(0,0)';
  if ($('#joystick')) $('#joystick').classList.remove('active');
  $$('.fire-btn').forEach(b => b.classList.remove('pressed'));
}
function deploy() {
  const fresh = [];
  if (!state.deployed) { state.deployed = true; fresh.push(...addAchievementUnlocks('First Contact')); }
  state.mode = 'arena'; resetArenaInput(); startWave(); syncUI();
  toast(fresh.length ? `Deployment confirmed · First Contact unlocked ${fresh[0]}` : 'Deployment confirmed · 3D arena live. Move in and engage!');
}
function connectRoom(code, host = false) {
  if (channel) { try { channel.postMessage({ type: 'bye', id: peerID }); channel.close(); } catch (e) { /* ignore */ } }
  peers = {}; state.room = code;
  try {
    channel = new BroadcastChannel('ironclad-' + code);
    channel.onmessage = e => {
      const m = e.data; if (!m || m.id === peerID) return;
      if (m.type === 'hello') { peers[m.id] = { ...m, seen: Date.now() }; broadcastPeer('state'); }
      else if (m.type === 'state') peers[m.id] = { ...m, seen: Date.now() };
      else if (m.type === 'bye') delete peers[m.id];
    };
    channel.postMessage({ type: 'hello', id: peerID, name: FRAMES[state.frame].name, paint: state.paint, frame: state.frame, x: 0, y: 0, seen: Date.now() });
  } catch (e) { channel = null; }
  state.mode = 'arena'; resetArenaInput(); startWave(); syncUI();
  if (!host) toast('Joined squad room ' + code);
}

/* ---------- combat ---------- */
function nearestBot() {
  const p = state.player; let best = null, bd = 920;
  for (const b of state.bots) { if (b.hp <= 0) continue; const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < bd) { bd = d; best = b; } }
  return best;
}
function makeBurst(x, y, z, color, n = 7, power = 1) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * PI * 2, sp = (35 + Math.random() * 130) * power;
    state.fx.push({ x, y: y + (Math.random() - 0.5) * 20, z, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: 20 + Math.random() * 70, life: 0.35 + Math.random() * 0.35, max: 0.7, color, r: 5 + Math.random() * 7 });
  }
}
function tryShoot(slot) {
  if (state.mode !== 'arena' || state.winTimer > 0) return;
  const wi = state.equipped[slot], w = WEAPONS[wi]; if (!w || state.cd[slot] > 0) return;
  const p = state.player, aim = state.aim, aimLen = Math.hypot(aim.x, aim.y) || 1, dx = aim.x / aimLen, dz = aim.y / aimLen;
  state.cd[slot] = w.rate;
  // Keep the twin-hardpoint lateral offset modest so shots fired at an auto-target still converge inside its hit radius.
  const side = slot === 0 ? -1 : 1, spread = 13 + Math.min(5, w.damage * 0.04), px = -dz * side * spread, pz = dx * side * spread;
  const sx = p.x + dx * 62 + px, sz = p.y + dz * 62 + pz, sy = 62 + (w.mount === 'shoulder' ? 18 : w.mount === 'back' ? 12 : 0);
  const speed = 560 + Math.min(280, w.damage * 1.2);
  state.shots.push({ x: sx, y: sy, z: sz, vx: dx * speed, vz: dz * speed, dmg: w.damage, color: w.glow, r: 5 + Math.min(8, w.damage / 32), life: 2.2, slot });
  state.flashes.push({ x: sx, y: sy, z: sz, color: w.glow, life: 0.13, max: 0.13, size: 14 + Math.min(24, w.damage * 0.16) });
  makeBurst(sx, sy, sz, w.glow, w.damage > 70 ? 5 : 2, 0.45);
}
function hurtPlayer(amount) {
  const p = state.player; p.hp -= amount; state.hurt = 1;
  if (p.hp <= 0) {
    p.hp = 100; p.x = 0; p.y = 0; state.enemyShots = [];
    state.banner = { text: 'FRAME DOWN', sub: 'EMERGENCY REPAIR COMPLETE · REINFORCEMENTS DEPLOYED', until: performance.now() + 1800, color: '#ff7d6b' };
  }
}
function update(dt, now) {
  if (state.mode !== 'arena') return;
  const p = state.player, f = FRAMES[state.frame];
  state.hurt = Math.max(0, state.hurt - dt * 2.2);
  // aim: mouse pointer wins; otherwise auto-target nearest hostile, fallback to movement heading
  let ix = (state.keys.d || state.keys.ArrowRight ? 1 : 0) - (state.keys.a || state.keys.ArrowLeft ? 1 : 0) + state.move.x;
  let iy = (state.keys.w || state.keys.ArrowUp ? 1 : 0) - (state.keys.s || state.keys.ArrowDown ? 1 : 0) + state.move.y;
  const mag = Math.hypot(ix, iy); if (mag > 1) { ix /= mag; iy /= mag; }
  const moving = Math.hypot(ix, iy) > 0.08;
  if (state.aimMode !== 'pointer' && state.winTimer <= 0) {
    const target = nearestBot();
    if (target) { state.aim.x = target.x - p.x; state.aim.y = target.y - p.y; }
    else if (moving) { state.aim.x = ix; state.aim.y = iy; }
  }
  const al = Math.hypot(state.aim.x, state.aim.y) || 1; state.aim.x /= al; state.aim.y /= al;
  const targetYaw = Math.atan2(state.aim.x, state.aim.y);
  const dy = ((targetYaw - state.facing + PI * 3) % (PI * 2)) - PI; state.facing += dy * Math.min(1, dt * 11);
  if (moving) {
    const speed = 118 + f.agility * 1.02;
    p.x += ix * speed * dt; p.y += iy * speed * dt; resolveCircle(p, 24);
  }
  for (let s = 0; s < 2; s++) {
    state.cd[s] = Math.max(0, state.cd[s] - dt * 1000);
    if ((state.firing[s] || state.mouseFire[s]) && state.cd[s] <= 0) tryShoot(s);
  }
  // hostile mechs
  for (const b of state.bots) {
    if (b.hp <= 0) continue;
    b.hit = Math.max(0, b.hit - dt * 4);
    let dx = p.x - b.x, dz = p.y - b.y, d = Math.hypot(dx, dz) || 1;
    const desiredYaw = Math.atan2(dx, dz), bdy = ((desiredYaw - b.yaw + PI * 3) % (PI * 2)) - PI; b.yaw += bdy * Math.min(1, dt * 5);
    if (d > 125) { b.x += dx / d * b.speed * dt; b.y += dz / d * b.speed * dt; const bp = { x: b.x, y: b.y }; resolveCircle(bp, 22); b.x = bp.x; b.y = bp.y; }
    b.fire -= dt * 1000;
    if (b.fire <= 0 && d < 560 && state.winTimer <= 0) {
      b.fire = Math.max(620, 1250 + Math.random() * 800 - state.wave * 55);
      const spread = (Math.random() - 0.5) * 0.08, sp = 255 + state.wave * 12, a = Math.atan2(dx, dz) + spread;
      state.enemyShots.push({ x: b.x + Math.sin(a) * 28, y: 58, z: b.y + Math.cos(a) * 28, vx: Math.sin(a) * sp, vz: Math.cos(a) * sp, dmg: 4 + Math.random() * 3 + state.wave * 0.4, color: b.color, life: 3.2, r: 5 });
      state.flashes.push({ x: b.x + Math.sin(a) * 34, y: 58, z: b.y + Math.cos(a) * 34, color: b.color, life: 0.09, max: 0.09, size: 12 });
    }
  }
  // player shots
  for (const s of state.shots) {
    s.x += s.vx * dt; s.z += s.vz * dt; s.life -= dt;
    if (inCover(s.x, s.z) || Math.hypot(s.x, s.z) > ARENA_R + 40) { s.life = 0; makeBurst(s.x, s.y, s.z, s.color, 3, 0.5); continue; }
    for (const b of state.bots) {
      if (b.hp <= 0) continue;
      if (Math.hypot(s.x - b.x, s.z - b.y) < 31) {
        b.hp -= s.dmg; state.damage += s.dmg; b.hit = 1; s.life = 0;
        state.fx.push({ x: b.x, y: 48, z: b.y, vx: 0, vz: 0, vy: 0, life: 0.16, max: 0.16, color: s.color, r: 34 + Math.min(28, s.dmg * 0.25), flash: true });
        makeBurst(s.x, s.y, s.z, s.color, 6, 1);
        break;
      }
    }
  }
  state.shots = state.shots.filter(s => s.life > 0);
  // hostile shots
  for (const s of state.enemyShots) {
    s.x += s.vx * dt; s.z += s.vz * dt; s.life -= dt;
    if (inCover(s.x, s.z)) { s.life = 0; makeBurst(s.x, s.y, s.z, s.color, 3, 0.5); continue; }
    if (Math.hypot(s.x - p.x, s.z - p.y) < 29) { s.life = 0; hurtPlayer(s.dmg); makeBurst(s.x, s.y, s.z, '#ff8a75', 5, 0.8); }
  }
  state.enemyShots = state.enemyShots.filter(s => s.life > 0);
  // transient particles / muzzle flashes
  for (const f of state.flashes) f.life -= dt;
  state.flashes = state.flashes.filter(f => f.life > 0);
  for (const e of state.fx) { e.x += e.vx * dt; e.z += e.vz * dt; e.y += e.vy * dt; e.vy -= 90 * dt; e.vx *= 0.96; e.vz *= 0.96; e.life -= dt; }
  state.fx = state.fx.filter(e => e.life > 0);
  // wave completion
  const living = state.bots.filter(b => b.hp > 0);
  if (living.length !== state.bots.length) state.bots = living;
  if (!state.bots.length && state.winTimer <= 0) {
    state.wins++; state.credits += 250;
    const fresh = [...addAchievementUnlocks('First Contact')];
    if (state.wins >= 3) fresh.push(...addAchievementUnlocks('Ace Pilot'));
    if (state.damage >= 1000) fresh.push(...addAchievementUnlocks('Heavy Hitter'));
    const uniq = [...new Set(fresh)];
    state.winTimer = 1.7; syncUI();
    state.banner = { text: 'SKIRMISH SECURED', sub: `+250 CREDITS · WAVE ${state.wave} CLEARED`, until: performance.now() + 1700, color: '#99ed9d' };
    toast(uniq.length ? `SKIRMISH WON · +250 CREDITS · UNLOCKED: ${uniq.join(', ')}` : 'SKIRMISH WON · +250 CREDITS');
  }
  if (state.winTimer > 0) {
    state.winTimer -= dt;
    if (state.winTimer <= 0 && state.mode === 'arena') { startWave(); syncUI(); toast('New hostile wave inbound!'); }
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
function getArenaEnv() {
  if (arenaEnv) return arenaEnv;
  arenaEnvPal = makePalette('#2b3c4d', '#5be6df', '#5be6df');
  const m = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * PI * 2, r = 566 + (i % 2) * 16, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 54 + (i % 3) * 17;
    box(m, x, h / 2, z, 30, h, 30, 'paintLo', 0, -a, 0);
    box(m, x, h - 3, z, 36, 6, 36, 'dark', 0, -a, 0);
    box(m, x, h + 5, z, 18, 7, 18, i % 3 === 0 ? 'glow' : 'accent', 0, -a, 0);
    box(m, x * 0.985, h * 0.55, z * 0.985, 8, h * 0.24, 8, 'glow', 0, -a, 0);
  }
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * PI * 2 + 0.22, r = 660, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 135 + (i % 4) * 28;
    box(m, x, h / 2, z, 52, h, 52, 'dark2', 0, -a, 0);
    box(m, x, h - 14, z, 58, 10, 58, 'dark', 0, -a, 0);
    box(m, x * 0.985, h * 0.66, z * 0.985, 22, h * 0.2, 12, 'glow', 0, -a, 0);
    box(m, x * 0.985, h * 0.36, z * 0.985, 12, h * 0.14, 8, 'accentLo', 0, -a, 0);
  }
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * PI * 2, r = 532, x = Math.cos(a) * r, z = Math.sin(a) * r;
    box(m, x, 7, z, 62, 14, 9, 'paintLo', 0, -(a + PI / 2), 0);
    box(m, x, 15, z, 30, 2.5, 4, i % 5 === 0 ? 'glow' : 'accentLo', 0, -(a + PI / 2), 0);
  }
  // far gate silhouette on +Z axis
  for (const s of [-1, 1]) {
    box(m, s * 132, 95, 610, 44, 190, 44, 'paintLo');
    box(m, s * 132, 186, 610, 52, 12, 52, 'glow');
    box(m, s * 132, 115, 588, 18, 52, 6, 'accent');
  }
  box(m, 0, 196, 610, 340, 22, 40, 'dark');
  box(m, 0, 196, 588, 220, 5, 5, 'glow');
  arenaEnv = m; return m;
}
function getShotSphere() {
  if (!shotSphere) { shotSphere = []; sph(shotSphere, 0, 0, 0, 1, 'glow', { slices: 6, rings: 4 }); }
  return shotSphere;
}
function getCover(index) {
  if (coverCache[index]) return coverCache[index];
  const c = COVERS[index], m = [], pal = makePalette('#33485c', c.accent, c.accent);
  box(m, 0, c.h / 2, 0, c.w, c.h, c.d, 'paintLo');
  box(m, 0, c.h + 2, 0, c.w * 0.92, 4, c.d * 0.92, 'dark');
  box(m, 0, c.h + 4.6, 0, c.w * 0.6, 1.4, c.d * 0.6, 'paintHi');
  box(m, 0, c.h * 0.64, c.d / 2 + 0.7, c.w * 0.5, Math.min(13, c.h * 0.15), 1.6, 'accent');
  box(m, 0, c.h * 0.64, -c.d / 2 - 0.7, c.w * 0.5, Math.min(13, c.h * 0.15), 1.6, 'accent');
  box(m, 0, c.h - 4, c.d / 2 + 0.9, c.w * 0.34, 3, 1.4, 'glow');
  box(m, 0, c.h - 4, -c.d / 2 - 0.9, c.w * 0.34, 3, 1.4, 'glow');
  for (const s of [-1, 1]) {
    box(m, s * (c.w / 2 + 0.8), c.h * 0.32, 0, 2, c.h * 0.64, c.d * 0.62, 'dark');
    box(m, s * (c.w / 2 - 5), c.h * 0.2, c.d / 2 + 0.8, 5, c.h * 0.36, 2, 'paint');
  }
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
  addMechToScene(scene, cam, { frame: state.frame, weapons: state.equipped, paint: state.paint, accent: f.color, x: 0, y: 0.49, z: 0, yaw: modelYaw, scale: 1.26 });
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
  addMeshToScene(scene, cam, buildFrameMesh(f.id), { x: 0, y: 0.28, z: 0, yaw: -0.42 + Math.sin(t * 0.0005) * 0.24, scale: 0.96, palette: makePalette(state.paint, f.color, f.color) });
  // preview also shows the mounted hardware
  const eq = state.equipped, tmp = [];
  for (let slot = 0; slot < 2; slot++) {
    const w = WEAPONS[eq[slot]]; if (!w) continue;
    const side = slot === 0 ? -1 : 1, off = frameMountOffset(f, w.mount, side), sc = 0.96 * f.scale, yaw = -0.42 + Math.sin(t * 0.0005) * 0.24, cy = Math.cos(yaw), sy = Math.sin(yaw);
    addMeshToScene(tmp, cam, buildWeaponMesh(w.id), { x: (off[0] * cy + off[2] * sy) * sc, y: 0.28 + off[1] * sc, z: (-off[0] * sy + off[2] * cy) * sc, yaw, scale: sc, palette: weaponPalette(w.glow) });
  }
  scene.push(...tmp); renderScene(pctx, cam, scene);
  pctx.strokeStyle = '#ffffff1c'; pctx.strokeRect(0.5, 0.5, W - 1, H - 1);
  pctx.fillStyle = f.color; pctx.fillRect(0, H - 2, Math.max(24, W * (f.armor / 100) * 0.42), 2);
}
function drawArena(t) {
  const { W, H, d } = sizeCanvas(canvas); stageW = W; stageH = H;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#07101a'); sky.addColorStop(0.46, '#172a39'); sky.addColorStop(1, '#0a1017');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.5, H * 0.28, 10, W * 0.5, H * 0.3, W * 0.62);
  glow.addColorStop(0, '#3e7a9566'); glow.addColorStop(0.55, '#1c3f5533'); glow.addColorStop(1, '#00000000'); ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  const cam = arenaCamera(W, H), p = state.player;
  // arena deck and markings
  drawWorldPoly(ctx, cam, [[-2300, -8, -2300], [2300, -8, -2300], [2300, -8, 2300], [-2300, -8, 2300]], '#0b131c');
  drawWorldPoly(ctx, cam, groundCircle(0, 0, ARENA_R + 34, 0, 48), '#0f1923');
  drawWorldPoly(ctx, cam, groundCircle(0, 0, ARENA_R, 0.5, 48), '#1c2b3a');
  drawWorldPoly(ctx, cam, groundCircle(0, 0, 86, 0.9, 28), '#5be6df10');
  drawRing(ctx, cam, 0, 0, ARENA_R, 3, '#79d9e955', 2.5, 0.9, 64);
  drawRing(ctx, cam, 0, 0, 86, 3, '#5be6df66', 1.6, 0.8, 28);
  for (const r of [170, 275, 380]) drawRing(ctx, cam, 0, 0, r, 1.6, '#8eb3c8', 1, 0.15, 48);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * PI * 2, x0 = Math.cos(a) * 95, z0 = Math.sin(a) * 95, x1 = Math.cos(a) * ARENA_R, z1 = Math.sin(a) * ARENA_R;
    drawWorldLine(ctx, cam, [x0, 1.4, z0], [x1, 1.4, z1], '#8eb3c8', 1, 0.12);
  }
  // aim vector projected on deck
  const ax = p.x + state.aim.x * 118, az = p.y + state.aim.y * 118;
  drawWorldLine(ctx, cam, [p.x, 2.5, p.y], [ax, 2.5, az], '#5be6df', 2.4, 0.55);
  drawRing(ctx, cam, ax, az, 8, 2.5, '#5be6df', 1.5, 0.65, 12);
  // shadows
  drawShadow(ctx, cam, p.x, p.y, 47, 0.46);
  for (const b of state.bots) drawShadow(ctx, cam, b.x, b.y, 34, 0.4);
  for (const o of Object.values(peers)) if (Date.now() - o.seen < 5000) drawShadow(ctx, cam, o.x, o.y, 44, 0.34);
  // 3D scene
  const scene = [];
  addMeshToScene(scene, cam, getArenaEnv(), { x: 0, y: 0, z: 0, yaw: 0, scale: 1, palette: arenaEnvPal });
  COVERS.forEach((c, i) => { const cm = getCover(i); addMeshToScene(scene, cam, cm.mesh, { x: c.x, y: 0, z: c.z, yaw: 0, scale: 1, palette: cm.pal }); });
  for (const [id, o] of Object.entries(peers)) {
    if (Date.now() - o.seen > 5000) { delete peers[id]; continue; }
    addMechToScene(scene, cam, { frame: Number.isInteger(o.frame) ? o.frame : DEFAULT_FRAME, weapons: state.equipped, paint: o.paint || '#a78bfa', accent: '#a78bfa', x: o.x, y: 0, z: o.y, yaw: (o.yaw || 0), scale: MECH_SCALE });
  }
  for (const b of state.bots) {
    if (b.hp <= 0) continue;
    addMechToScene(scene, cam, { frame: b.frame, weapons: b.weapons, paint: b.color, accent: '#ffb15c', x: b.x, y: 0, z: b.y, yaw: b.yaw, scale: BOT_SCALE });
  }
  addMechToScene(scene, cam, { frame: state.frame, weapons: state.equipped, paint: state.paint, accent: FRAMES[state.frame].color, x: p.x, y: 0, z: p.y, yaw: state.facing, scale: MECH_SCALE });
  const sphere = getShotSphere();
  for (const s of state.shots) addMeshToScene(scene, cam, sphere, { x: s.x, y: s.y, z: s.z, yaw: 0, scale: s.r, palette: makePalette(s.color, s.color, s.color) });
  for (const s of state.enemyShots) addMeshToScene(scene, cam, sphere, { x: s.x, y: s.y, z: s.z, yaw: 0, scale: s.r, palette: makePalette(s.color, s.color, s.color) });
  renderScene(ctx, cam, scene);
  // emissive bloom pass
  for (const s of state.shots) drawGlow(ctx, cam, [s.x, s.y, s.z], s.r * 5.2, s.color, 0.85);
  for (const s of state.enemyShots) drawGlow(ctx, cam, [s.x, s.y, s.z], s.r * 5.2, s.color, 0.8);
  for (const f of state.flashes) drawGlow(ctx, cam, [f.x, f.y, f.z], f.size * (f.life / f.max), f.color, 0.95);
  for (const e of state.fx) {
    if (e.flash) { drawGlow(ctx, cam, [e.x, e.y, e.z], e.r * (e.life / e.max), e.color, 0.8); continue; }
    drawGlow(ctx, cam, [e.x, e.y, e.z], e.r * (0.5 + e.life / e.max), e.color, 0.7 * (e.life / e.max));
  }
  for (const b of state.bots) if (b.hit > 0) drawGlow(ctx, cam, [b.x, 52, b.y], 54 * b.hit, '#fff2d5', b.hit * 0.65);
  // health bars & labels
  for (const b of state.bots) {
    if (b.hp <= 0) continue;
    const s = projectPoint(cam, [b.x, 112 * (FRAMES[b.frame].scale || 1) * 0.78, b.y]); if (!s) continue;
    const bw = 50, bx = s.x - bw / 2, by = s.y - 8;
    ctx.fillStyle = '#080d14cc'; ctx.fillRect(bx - 1, by - 1, bw + 2, 7);
    ctx.fillStyle = '#ff7d6b'; ctx.fillRect(bx, by, bw * clamp(b.hp / b.max, 0, 1), 5);
    ctx.fillStyle = '#ffffffcc'; ctx.font = '700 7px Inter, monospace'; ctx.textAlign = 'center'; ctx.fillText(FRAMES[b.frame].name.toUpperCase(), s.x, by - 5); ctx.textAlign = 'left';
  }
  for (const o of Object.values(peers)) if (Date.now() - o.seen < 5000) drawWorldLabel(ctx, cam, [o.x, 116, o.y], `${o.name || 'SQUADMATE'} · ${o.id.slice(0, 4)}`, '#d9f6ff');
  drawArenaHUD(ctx, cam, W, H, t);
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
  ctx.fillStyle = '#ffb38a'; ctx.font = `900 ${compact ? 8 : 10}px Inter, monospace`; ctx.fillText(`HOSTILES  ${String(alive).padStart(2, '0')}`, rx + 11, ry + (compact ? 16 : 18));
  ctx.fillStyle = '#a9c2d4'; ctx.font = `700 ${compact ? 7 : 8}px Inter, monospace`; ctx.fillText(`WAVE ${String(state.wave).padStart(2, '0')}${state.room ? '  ·  SQUAD ' + state.room : '  ·  3D ARENA'}`, rx + 11, ry + (compact ? 30 : 34));
  ctx.restore();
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
    state.move.x = dx / max; state.move.y = -dy / max;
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
