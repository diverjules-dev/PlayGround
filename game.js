/* IRONCLAD core: save data, hangar UI, unlock flow and room codes. */
'use strict';
const COLORS = ['#5be6df', '#ff765f', '#f4be59', '#a78bfa', '#7edc91', '#72a8ff', '#ff6f9c', '#d7dde7'];
const SAVE_KEY = 'ironclad-save', SAVE_VERSION = 3, SECTOR_WAVES = 5;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const pad2 = n => String(n).padStart(2, '0');

function defaultState() {
  return {
    v: SAVE_VERSION, catalog: CATALOG_VERSION, frame: DEFAULT_FRAME, paint: COLORS[0],
    unlocked: [W_BY_ID.pulse, W_BY_ID.arc], equipped: [W_BY_ID.pulse, W_BY_ID.arc],
    wins: 0, damage: 0, deployed: false, credits: 1250, mode: 'hangar', room: null, isHost: false,
    sector: 1, sectorsCleared: 0, victory: false, torso: 0, area: 0,
    attachments: { ...DEFAULT_ATTACH }, ownedAttachments: [...STARTER_ATTACH], pilotGun: 0,
    player: { x: 0, y: 0, hp: 100 }, bots: [], enemyPilots: [], shots: [], enemyShots: [], flashes: [], fx: [], slashes: [],
    keys: {}, firing: [false, false, false, false], mouseFire: [false, false, false, false], cd: [0, 0, 0, 0], move: { x: 0, y: 0 }, aim: { x: 0, y: 1 }, aimMode: 'auto', facing: 0,
    walkPhase: 0, walkBlend: 0, recoil: [0, 0, 0, 0], boosting: false, boostHeld: false,
    pilot: { active: false, hp: 0, max: 70, gun: 0, cd: 0, respawn: 0, downed: false, hit: 0, walkPhase: 0, walkBlend: 0 },
    resources: { fuel: 100, energy: 140, maxFuel: 100, maxEnergy: 140, fuelRegen: 12, energyRegen: 16, boost: 1.45, boostDrain: 1 },
    banner: null, winTimer: 0, hurt: 0, wave: 0
  };
}
let state = defaultState();
const validWeapon = i => Number.isInteger(i) && i >= 0 && i < WEAPONS.length;
const validArea = i => Number.isInteger(i) && i >= 0 && i < AREAS.length;
const ACHIEVEMENT_RULES = {
  'First Contact': s => !!s.deployed,
  'Heavy Hitter': s => (s.damage || 0) >= 1000,
  'Ace Pilot': s => (s.wins || 0) >= 3,
  'Sector Champion': s => (s.sectorsCleared || 0) >= 1
};
function hasAchievement(name, s = state) { const fn = ACHIEVEMENT_RULES[name]; return fn ? !!fn(s) : false; }
function torsoUnlocked(i, s = state) { const t = TORSO_MODELS[i]; return !!t && (!t.achievement || hasAchievement(t.achievement, s)); }
function torsoNamesFor(name) { return TORSO_MODELS.filter(t => t.name !== 'Stock Torso' && t.achievement === name).map(t => t.name); }

/* ---------- equipment helpers ---------- */
function currentArea() {
  const idx = validArea(state.area) ? state.area : Math.max(0, ((state.sector || 1) - 1) % AREA_COUNT);
  return AREAS[idx] || AREAS[0];
}
function attachmentFor(cat, s = state) {
  const map = (s && s.attachments) || DEFAULT_ATTACH;
  const a = ATTACH_BY_ID[map[cat]];
  return a && a.cat === cat ? a : ATTACH_BY_ID[DEFAULT_ATTACH[cat]];
}
function maxSlotsFor(s = state) {
  const limb = attachmentFor('limb', s);
  return Math.min(MAX_SLOTS, 2 + Math.max(0, limb.slots || 0));
}
function maxSlots() { return maxSlotsFor(state); }
function refreshStats(s = state) {
  const boost = attachmentFor('booster', s), fuel = attachmentFor('fuel', s), batt = attachmentFor('battery', s);
  if (!s.resources) s.resources = {};
  const r = s.resources;
  const prevMaxFuel = typeof r.maxFuel === 'number' ? r.maxFuel : 0;
  const prevMaxEnergy = typeof r.maxEnergy === 'number' ? r.maxEnergy : 0;
  r.maxFuel = Math.max(1, fuel.maxFuel || 100);
  r.maxEnergy = Math.max(1, batt.cap || 140);
  r.energyRegen = batt.regen || 16;
  r.fuelRegen = 12;
  r.boost = boost.boost || 1;
  r.boostDrain = boost.drain || 1;
  const clampNum = (v, lo, hi) => Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : lo));
  if (!Number.isFinite(r.fuel) || prevMaxFuel <= 0) r.fuel = r.maxFuel;
  else if (r.maxFuel !== prevMaxFuel) r.fuel = Math.min(r.maxFuel, r.fuel + Math.max(0, r.maxFuel - prevMaxFuel));
  r.fuel = clampNum(r.fuel, 0, r.maxFuel);
  if (!Number.isFinite(r.energy) || prevMaxEnergy <= 0) r.energy = r.maxEnergy;
  else if (r.maxEnergy !== prevMaxEnergy) r.energy = Math.min(r.maxEnergy, r.energy + Math.max(0, r.maxEnergy - prevMaxEnergy));
  r.energy = clampNum(r.energy, 0, r.maxEnergy);
  return r;
}

function loadSave() {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { s = null; }
  if (!s || typeof s !== 'object') return;
  const next = defaultState();
  const applyNumbers = src => {
    for (const k of ['wins', 'damage', 'credits', 'sectorsCleared']) if (typeof src[k] === 'number' && isFinite(src[k])) next[k] = Math.max(0, src[k]);
    if (typeof src.deployed === 'boolean') next.deployed = src.deployed;
    if (Number.isInteger(src.sector) && src.sector >= 1) next.sector = src.sector;
  };
  const legacyV3 = s.v === SAVE_VERSION && (s.catalog === undefined || s.catalog < CATALOG_VERSION);
  if (s.v === SAVE_VERSION && !legacyV3) {
    if (Number.isInteger(s.frame) && FRAMES[s.frame]) next.frame = s.frame;
    if (typeof s.paint === 'string' && /^#[0-9a-fA-F]{6}$/.test(s.paint)) next.paint = s.paint;
    if (Array.isArray(s.unlocked)) next.unlocked = s.unlocked.filter(validWeapon);
    if (Array.isArray(s.equipped)) next.equipped = s.equipped.filter(validWeapon);
    applyNumbers(s);
    if (Number.isInteger(s.torso) && TORSO_MODELS[s.torso] && torsoUnlocked(s.torso, next)) next.torso = s.torso;
    if (Number.isInteger(s.area) && AREAS[s.area]) next.area = s.area;
  } else if (legacyV3) {
    // v3 saves from before the expanded catalogue stored the original 8 frames / 27 weapons by index.
    const frameId = V3_FRAME_IDS[s.frame];
    if (frameId !== undefined && F_BY_ID[frameId] !== undefined) next.frame = F_BY_ID[frameId];
    const remap = arr => (Array.isArray(arr) ? arr : []).map(i => V3_WEAPON_IDS[i]).filter(id => id !== undefined).map(id => W_BY_ID[id]).filter(validWeapon);
    next.unlocked = remap(s.unlocked);
    next.equipped = remap(s.equipped).slice(0, 2);
    if (typeof s.paint === 'string' && /^#[0-9a-fA-F]{6}$/.test(s.paint)) next.paint = s.paint;
    applyNumbers(s);
    if (Number.isInteger(s.torso) && TORSO_MODELS[s.torso] && torsoUnlocked(s.torso, next)) next.torso = s.torso;
  } else {
    // v1/v2 saves stored indexes from the old unsorted catalogue: map old ids -> new sorted indexes.
    const oldFrame = OLD_FRAME_IDS[s.frame]; if (oldFrame && F_BY_ID[oldFrame] !== undefined) next.frame = F_BY_ID[oldFrame];
    const remap = arr => (Array.isArray(arr) ? arr : []).map(i => OLD_WEAPON_IDS[i]).filter(id => id !== undefined).map(id => W_BY_ID[id]).filter(validWeapon);
    next.unlocked = remap(s.unlocked); next.equipped = remap(s.equipped).slice(0, 2);
    if (typeof s.paint === 'string' && /^#[0-9a-fA-F]{6}$/.test(s.paint)) next.paint = s.paint;
    applyNumbers(s);
    if (Number.isInteger(s.torso) && TORSO_MODELS[s.torso] && torsoUnlocked(s.torso, next)) next.torso = s.torso;
    if (Number.isInteger(s.area) && AREAS[s.area]) next.area = s.area;
  }
  // Attachments, pilot sidearm and area selection (present on new saves, defaults otherwise).
  const owned = new Set(STARTER_ATTACH);
  if (Array.isArray(s.ownedAttachments)) for (const id of s.ownedAttachments) if (ATTACH_BY_ID[id]) owned.add(id);
  next.ownedAttachments = [...owned];
  next.attachments = { ...DEFAULT_ATTACH };
  if (s.attachments && typeof s.attachments === 'object') {
    for (const cat of Object.keys(DEFAULT_ATTACH)) {
      const a = ATTACH_BY_ID[s.attachments[cat]];
      if (a && a.cat === cat && next.ownedAttachments.includes(a.id)) next.attachments[cat] = a.id;
    }
  }
  if (Number.isInteger(s.pilotGun) && INFANTRY_GUNS[s.pilotGun]) next.pilotGun = s.pilotGun;
  if (Number.isInteger(s.area) && AREAS[s.area]) next.area = s.area;
  else if (legacyV3 || s.v !== SAVE_VERSION) next.area = Math.max(0, (next.sector - 1) % AREA_COUNT);
  refreshStats(next);
  const slotCap = maxSlotsFor(next);
  const starters = [W_BY_ID.pulse, W_BY_ID.arc];
  next.unlocked = [...new Set([...starters, ...next.unlocked.filter(validWeapon)])].sort((a, b) => a - b);
  next.equipped = [...new Set(next.equipped.filter(i => next.unlocked.includes(i)))].slice(0, slotCap);
  if (!next.equipped.length) next.equipped = [...starters];
  state = next;
}
function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      v: SAVE_VERSION, catalog: CATALOG_VERSION, frame: state.frame, paint: state.paint,
      unlocked: state.unlocked, equipped: state.equipped, wins: state.wins, damage: state.damage,
      credits: state.credits, deployed: state.deployed, sector: state.sector, sectorsCleared: state.sectorsCleared,
      torso: state.torso, area: state.area, attachments: { ...state.attachments }, ownedAttachments: [...state.ownedAttachments],
      pilotGun: state.pilotGun, savedAt: Date.now()
    }));
    return true;
  } catch (e) { /* storage can be unavailable in private mode */ return false; }
}
let autosaveClock = 0;
function autosaveTick(dt) {
  autosaveClock += dt;
  if (autosaveClock >= 1.25) { autosaveClock = 0; persist(); }
}
function flushSave() { persist(); }
function toast(text) {
  const el = $('#toast'); if (!el) return; el.textContent = text; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 3000);
}

function slotPrefix(slot) { return slot === 0 ? 'L' : slot === 1 ? 'R' : slot === 2 ? 'E1' : 'E2'; }
function attachmentTag(cat) { return ATTACHMENT_CATS.find(c => c.id === cat); }

function drawFrames() {
  const list = $('#moduleList'); list.innerHTML = '';
  FRAMES.forEach((f, i) => {
    const el = document.createElement('div'); el.className = 'module' + (i === state.frame ? ' selected' : '');
    el.dataset.frame = f.id;
    el.innerHTML = `<div class="module-icon"><img src="${THUMB_FRAME[f.id] || ''}" alt="${f.name} 3D model"></div><div><h3>${String(i + 1).padStart(2, '0')} · ${f.name} <span style="color:${f.color};font-weight:600">/ ${f.cls}</span></h3><p>${f.desc} · ${f.armor} armor / ${f.agility} agility · ${f.body}</p></div><span class="mini-tag">${f.mark}</span>`;
    el.title = `${f.name}: ${f.mass} · ${f.body} body plan · tier ${i + 1} of ${FRAMES.length} (lightest to heaviest)`;
    el.onclick = () => { state.frame = i; syncUI(); }; list.append(el);
  });
}
function drawPaint() {
  const root = $('#swatches');
  root.innerHTML = COLORS.map(c => `<button class="swatch ${state.paint.toLowerCase() === c ? 'selected' : ''}" data-color="${c}" style="background:${c}" aria-label="Paint ${c}"></button>`).join('') +
    `<input class="custom-color" type="color" value="${state.paint}" aria-label="Choose custom paint">`;
  $$('.swatch').forEach(b => b.onclick = () => { state.paint = b.dataset.color; syncUI(); });
  $('.custom-color').oninput = e => { state.paint = e.target.value; syncUI(); };
}
function weaponMeta(w, unlocked) {
  const tag = w.superb ? 'SUPERB' : w.secret ? 'SECRET' : w.starter ? 'STARTER' : (w.achievement || 'LOCKED');
  const mode = BEHAVIOR_LABEL[w.behavior] || 'BOLT';
  return `${unlocked ? '' : '🔒 '}${w.kind} · <b>${w.damage} DMG</b> · ${mode} · ${tag}`;
}
function drawWeapons() {
  const arms = $('#armory'); arms.innerHTML = '';
  const cap = maxSlots();
  WEAPONS.forEach((w, i) => {
    const unlocked = state.unlocked.includes(i), slot = state.equipped.indexOf(i);
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.weapon = w.id;
    b.className = `weapon-pill ${slot >= 0 ? 'active' : ''} ${unlocked ? '' : 'locked'} ${w.secret ? 'secret' : ''} ${w.superb ? 'superb' : ''}`;
    b.title = unlocked ? `${w.name} · ${BEHAVIOR_LABEL[w.behavior] || 'BOLT'} (${BEHAVIOR_HINT[w.behavior] || 'single shot'}) · ${w.kind} · ${w.damage} damage · ${w.rate} ms cycle · mounts on ${w.mount} hardpoint. Click to mount/unmount.` :
      `Locked ${w.superb ? 'SUPERB' : w.secret ? 'SECRET' : ''} weapon · ${w.secret ? 'Redeem a classified code in Pilot Record.' : 'Unlock: ' + w.achievement}`;
    b.innerHTML = `<img class="weapon-thumb" src="${THUMB_WEAPON[w.id] || ''}" alt=""><span class="wl"><span class="wn">${slot >= 0 ? slotPrefix(slot) + ' · ' : ''}${w.name}${slot >= 0 ? ' ✓' : ''}</span><span class="wm">${weaponMeta(w, unlocked)}</span></span>`;
    b.onclick = () => {
      if (!unlocked) { toast(w.secret ? `${w.superb ? 'SUPERB' : 'CLASSIFIED'} ordnance · enter the redeem code in Pilot Record.` : `Locked · unlock by completing: ${w.achievement}`); return; }
      if (slot >= 0) {
        if (state.equipped.length === 1) { toast('Keep at least one hardpoint armed.'); return; }
        state.equipped = state.equipped.filter(n => n !== i);
      } else if (state.equipped.length < cap) state.equipped.push(i);
      else {
        state.equipped[cap - 1] = i;
        toast(`${w.name} mounted on the ${SLOT_LABEL[cap - 1] || 'EXTRA'} hardpoint.`);
      }
      syncUI();
    };
    arms.append(b);
  });
  const eq = $('#equipped');
  const chips = state.equipped.map((wi, slot) => {
    const w = WEAPONS[wi]; if (!w) return '';
    return `<span class="weapon-pill active ${w.superb ? 'superb' : ''}"><img class="weapon-thumb" src="${THUMB_WEAPON[w.id] || ''}" alt=""><span class="wl"><span class="wn">${slotPrefix(slot)} · ${w.name}</span><span class="wm">${w.kind} · <b>${w.damage} DMG</b> · ${BEHAVIOR_LABEL[w.behavior] || 'BOLT'}</span></span></span>`;
  });
  for (let s = state.equipped.length; s < Math.min(cap, 2); s++) chips.push(`<span class="weapon-pill" style="opacity:.55"><span class="wl"><span class="wn">${slotPrefix(s)} · EMPTY HARDPOINT</span><span class="wm">Mount a second weapon from the armory</span></span></span>`);
  eq.innerHTML = chips.join('');
  $('#weaponCount').textContent = `${state.equipped.length} / ${cap} MOUNTED`;
}
function drawTorsos() {
  const root = $('#torsoList'); if (!root) return;
  root.innerHTML = '';
  TORSO_MODELS.forEach((t, i) => {
    const unlocked = torsoUnlocked(i), selected = state.torso === i;
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.torso = t.id;
    b.className = `torso-pill ${selected ? 'selected' : ''} ${unlocked ? '' : 'locked'} ${t.id === 'crown' ? 'crown' : ''}`;
    b.title = unlocked ? `${t.name} (${t.mark}) · ${t.desc} · cap tier ${t.cap}. Click to equip on any chassis.` :
      `Locked torso model · Unlock by completing: ${t.achievement}`;
    b.innerHTML = `<span class="torso-thumb"><img src="${THUMB_TORSO[t.id] || ''}" alt="${t.name} 3D torso"></span><span class="torso-meta"><b>${unlocked ? '' : '🔒 '}${t.name}</b><small>${unlocked ? t.desc : 'UNLOCK: ' + t.achievement}</small></span><span class="torso-cap">CAP ${t.cap} · ${t.mark}</span>`;
    b.onclick = () => {
      if (!unlocked) { toast(`Locked torso model · complete ${t.achievement} to unlock ${t.name}.`); return; }
      state.torso = i; syncUI(); toast(`${t.name} equipped across all chassis.`);
    };
    root.append(b);
  });
}
function equipAttachment(id) {
  const a = ATTACH_BY_ID[id]; if (!a) return false;
  const wasOwned = state.ownedAttachments.includes(id);
  if (!wasOwned) {
    if (state.credits < (a.cost || 0)) { toast(`${a.name} costs ${a.cost} credits · ${a.cost - state.credits} more required.`); return false; }
    state.credits -= a.cost;
    state.ownedAttachments.push(id);
    toast(`${a.name} purchased · −${a.cost} credits`);
  }
  state.attachments[a.cat] = id;
  refreshStats();
  const cap = maxSlots();
  if (state.equipped.length > cap) state.equipped = state.equipped.slice(0, cap);
  if (!state.equipped.length) state.equipped = [W_BY_ID.pulse, W_BY_ID.arc];
  syncUI();
  // Clear any unarmed extra slots so the UI reflects the trimmed loadout.
  if (wasOwned) toast(`${a.name} equipped in the ${attachmentTag(a.cat).name.toLowerCase()} bay.`);
  return true;
}
function drawAttachments() {
  const root = $('#attachList'); if (!root) return;
  root.innerHTML = '';
  const maxFuel = attachmentFor('fuel').maxFuel, maxEnergy = attachmentFor('battery').cap;
  const boost = attachmentFor('booster');
  const summary = document.createElement('div');
  summary.className = 'attach-summary';
  summary.innerHTML = `<span>BOOST ×${boost.boost.toFixed(2)}</span><span>FUEL ${Math.round(maxFuel)}</span><span>CORE ${Math.round(maxEnergy)}</span><span>HARDPOINTS ${state.equipped.length}/${maxSlots()}</span>`;
  root.append(summary);
  for (const cat of ATTACHMENT_CATS) {
    const wrap = document.createElement('div'); wrap.className = 'attach-cat'; wrap.dataset.cat = cat.id;
    const head = document.createElement('div'); head.className = 'attach-head';
    head.innerHTML = `<b>${cat.name}</b><small>${cat.hint}</small>`;
    wrap.append(head);
    const opts = document.createElement('div'); opts.className = 'attach-options';
    ATTACHMENTS.filter(a => a.cat === cat.id).forEach(a => {
      const owned = state.ownedAttachments.includes(a.id), equipped = state.attachments[cat.id] === a.id;
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.attach = a.id; b.dataset.cat = cat.id;
      b.className = `attach-pill ${equipped ? 'selected' : ''} ${owned ? '' : 'locked'}`;
      b.title = `${a.name} (${a.mark}) · ${a.desc}`;
      b.innerHTML = `<span class="attach-name">${equipped ? '● ' : owned ? '○ ' : '🔒 '}${a.name}</span><span class="attach-meta">${a.mark} · ${a.desc}</span><span class="attach-state">${equipped ? 'EQUIPPED' : owned ? 'OWNED · EQUIP' : `${a.cost} CR`}</span>`;
      b.onclick = () => equipAttachment(a.id);
      opts.append(b);
    });
    wrap.append(opts); root.append(wrap);
  }
}
function selectPilotGun(i) {
  if (!Number.isInteger(i) || !INFANTRY_GUNS[i]) return;
  state.pilotGun = i; syncUI();
  const g = INFANTRY_GUNS[i];
  toast(`Ejection sidearm set · ${g.name} (${g.damage} DMG, ${g.kind})`);
}
function drawPilotGuns() {
  const root = $('#pilotGunList'); if (!root) return;
  root.innerHTML = '';
  INFANTRY_GUNS.forEach((g, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.gun = g.id; b.dataset.index = i;
    b.className = `pilot-gun-pill ${state.pilotGun === i ? 'selected' : ''}`;
    b.style.setProperty('--gun', g.color);
    b.title = `${g.name} · ${g.kind} · ${g.damage} damage · ${g.rate} ms cycle · ${BEHAVIOR_LABEL[g.behavior] || 'BOLT'} · carried by your ejected pilot`;
    b.innerHTML = `<span class="gun-dot"></span><span class="gun-meta"><b>${g.name}</b><small>${g.kind} · ${g.damage} DMG · ${BEHAVIOR_LABEL[g.behavior] || 'BOLT'}</small></span>`;
    b.onclick = () => selectPilotGun(i);
    root.append(b);
  });
}
function selectArea(i) {
  if (!validArea(i)) return;
  state.area = i; syncUI();
  const a = AREAS[i];
  toast(`Deployment area set · ${a.name} (${a.code}) · Titan: ${a.titan}`);
}
function drawAreas() {
  const root = $('#areaList'); if (!root) return;
  root.innerHTML = '';
  AREAS.forEach((a, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.area = a.id; b.dataset.index = i;
    b.className = `area-pill ${state.area === i ? 'selected' : ''}`;
    b.style.setProperty('--area', a.accent);
    b.style.setProperty('--area-glow', a.glow);
    b.title = `${a.name} (${a.code}) · ${a.cls} · ${a.desc} · Titan: ${a.titan}`;
    b.innerHTML = `<span class="area-code">${a.code}</span><span class="area-meta"><b>${a.name}</b><small>${a.cls} · TITAN: ${a.titan}</small></span>${state.area === i ? '<span class="area-now">NEXT</span>' : ''}`;
    b.onclick = () => selectArea(i);
    root.append(b);
  });
}
function updateFireButtons() {
  const pilot = !!(state.pilot && state.pilot.active);
  const pilotGun = pilot ? (INFANTRY_GUNS[state.pilot.gun] || INFANTRY_GUNS[state.pilotGun] || INFANTRY_GUNS[0]) : null;
  $$('.fire-btn').forEach(btn => {
    const slot = Number(btn.dataset.slot), wi = state.equipped[slot], w = WEAPONS[wi];
    const active = pilot ? (slot === 0 ? pilotGun : null) : w;
    if (slot >= 2) btn.hidden = !w || slot >= maxSlots() || pilot;
    else btn.hidden = false;
    btn.disabled = !active;
    btn.querySelector('.fire-slot').textContent = pilot && slot === 0 ? 'PILOT' : (slot >= 2 ? slotPrefix(slot) : slot === 0 ? 'L' : 'R');
    btn.querySelector('.fire-weapon').textContent = active ? active.name.toUpperCase() : (slot >= 2 ? 'NO WEAPON' : 'NO WEAPON');
    btn.querySelector('.fire-sub').textContent = pilot ? (slot === 0 ? `PILOT WEAPON · ${pilotGun.kind}` : 'EJECTED · ON FOOT') : `${SLOT_LABEL[slot] || 'EXTRA'} HARDPOINT${w ? ' · ' + (BEHAVIOR_LABEL[w.behavior] || w.kind) : ''}`;
    btn.setAttribute('aria-label', active ? `Fire ${slot === 0 ? 'left' : slot === 1 ? 'right' : 'extra'} weapon: ${active.name}` : `${slotPrefix(slot)} hardpoint empty`);
  });
}
function syncUI() {
  if (typeof ensureArea === 'function') ensureArea();
  const f = FRAMES[state.frame], arena = state.mode === 'arena', area = currentArea();
  refreshStats();
  drawFrames(); drawPaint(); drawWeapons(); drawTorsos(); drawAttachments(); drawAreas(); drawPilotGuns();
  $('#stageName').textContent = `${f.cls} // ${f.name.toUpperCase()}`;
  $('#stageSub').textContent = arena ? `3D ARENA · ${area.code} ${area.name.toUpperCase()}` : '3D FRAME PREVIEW · HANGAR 04';
  $('#frameName').textContent = f.mark;
  $('#stageMass').textContent = f.mass;
  $('#armorVal').textContent = f.armor; $('#agilityVal').textContent = f.agility;
  $('#armorBar').style.width = f.armor + '%'; $('#agilityBar').style.width = f.agility + '%';
  $('#credits').textContent = state.credits.toLocaleString();
  $('#stateBadge').textContent = arena ? `● SECTOR ${pad2(state.sector)} · ${area.name.toUpperCase()} · LIVE` : '● SYSTEMS NOMINAL';
  $('#modeChip').textContent = arena ? `⚔ SECTOR ${pad2(state.sector)} · WAVE ${pad2(Math.max(1, state.wave))}/${pad2(SECTOR_WAVES)}` : '◈ ASSEMBLY MODE';
  $('#pageKicker').textContent = arena ? `DEPLOYMENT / SECTOR ${pad2(state.sector)} · ${area.code} ${area.name.toUpperCase()}` : 'WORKSHOP / 3D LOADOUT';
  $('#pageTitle').textContent = arena ? 'Hold the line.' : 'Build your machine.';
  $('#pageDesc').textContent = arena ? 'Joystick or WASD to move · L / R buttons or Q / E to fire each hardpoint · Shift boosts with fuel · clear 5 waves and defeat the Titan boss.' :
    `Every chassis has a bespoke 3D model and body plan (biped, tripod, quad). Fit boosters, fuel, batteries and extra weapon limbs · pilot ejects on foot when a frame falls.`;
  $('#deployBtn').textContent = arena ? '↻  RESTART WAVE' : `▶  DEPLOY TO SECTOR ${pad2(state.sector)} · ${area.name.toUpperCase()}`;
  $('#aceAch').classList.toggle('locked', state.wins < 3);
  $('#strikerAch').classList.toggle('locked', state.damage < 1000);
  $('#sectorAch').classList.toggle('locked', state.sectorsCleared < 1);
  $('#stageCoords').textContent = state.room ? `SQUAD / ${state.room}` : `DESIGNATION / ${f.mark}`;
  $('#app').classList.toggle('arena-mode', arena);
  if ($('#areaChip')) $('#areaChip').textContent = `${area.code} · ${area.name.toUpperCase()}`;
  if ($('#sectorChip')) $('#sectorChip').textContent = `SECTOR ${pad2(state.sector)} · ${area.cls}`;
  $$('.nav button').forEach(b => b.classList.toggle('active', b.dataset.tab === (arena ? 'arena' : 'hangar')));
  updateFireButtons();
  persist(); resizeCanvases();
}
function addAchievementUnlocks(name) {
  const fresh = [];
  WEAPONS.forEach((w, i) => { if (w.achievement === name && !state.unlocked.includes(i)) { state.unlocked.push(i); fresh.push(w.name); } });
  if (fresh.length) state.unlocked.sort((a, b) => a - b);
  return fresh;
}
function unlockAchievement(name) {
  const fresh = addAchievementUnlocks(name), caps = torsoNamesFor(name);
  if (fresh.length || caps.length) {
    syncUI();
    const bits = [];
    if (fresh.length) bits.push(`${fresh.slice(0, 2).join(', ')}${fresh.length > 2 ? ' +' + (fresh.length - 2) + ' more' : ''}`);
    if (caps.length) bits.push(caps.map(n => n + ' torso').join(', '));
    toast(`${name} achieved · ${bits.join(' · ')} unlocked`);
  }
  return fresh;
}

/* ---------- sector victory ---------- */
function showVictory(cleared, unlocked = []) {
  $('#victoryTitle').textContent = `Sector ${pad2(cleared)} secured.`;
  $('#victoryDesc').innerHTML = 'The Titan command frame has been destroyed. Recovered salvage and requisition bonus: <b>+1,000 credits</b>.' +
    (unlocked.length ? ` New ordnance unlocked: <b>${unlocked.join(', ')}</b>.` : '');
  $('#victorySector').textContent = pad2(cleared);
  $('#victoryWins').textContent = state.wins;
  $('#victoryDamage').textContent = Math.round(state.damage).toLocaleString();
  $('#victoryCredits').textContent = state.credits.toLocaleString();
  $('#nextSectorBtn').textContent = `DEPLOY SECTOR ${pad2(state.sector)} →`;
  $('#victoryModal').classList.add('open');
}
function hideVictory() { $('#victoryModal').classList.remove('open'); }

/* ---------- room presence (same-origin tabs/windows only) ---------- */
let channel = null, peers = {}, peerID = Math.random().toString(36).slice(2, 9);
function code6() { return Math.random().toString(36).slice(2, 8).toUpperCase(); }
function peerSnapshot(type) {
  return {
    type, id: peerID, name: FRAMES[state.frame].name, paint: state.paint, x: state.player.x, y: state.player.y,
    frame: state.frame, weapons: [...state.equipped], torso: torsoIdOf(state.torso), yaw: state.facing, seen: Date.now(),
    area: currentArea().id, sector: state.sector, attachments: { ...state.attachments }, host: !!state.isHost,
    ejected: !!(state.pilot && state.pilot.active), pilotGun: INFANTRY_GUNS[(state.pilot && state.pilot.active) ? state.pilot.gun : state.pilotGun]?.id || 'lancer'
  };
}
function broadcastPeer(type) {
  if (!channel) return;
  try { channel.postMessage(peerSnapshot(type)); } catch (e) { /* channel closed */ }
}
function createRoom() {
  const code = code6();
  try { localStorage.setItem('ironclad-room-' + code, Date.now().toString()); } catch (e) { /* ignore */ }
  connectRoom(code, true);
  $('#modalTitle').textContent = 'Your room is ready.';
  $('#modalDesc').textContent = 'Share this room code with a friend. Open the game in another tab on this browser and enter the code to join the same live arena.';
  $('#roomCode').textContent = code; $('#joinInput').style.display = 'none';
  $('#closeModal').textContent = 'ENTER ARENA';
  $('#copyJoin').textContent = 'COPY ROOM CODE';
  $('#copyJoin').onclick = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(() => toast('Room code copied: ' + code)).catch(() => toast('Room code: ' + code));
    } else toast('Room code: ' + code);
  };
  $('#roomModal').classList.add('open');
}
function openJoin() {
  $('#modalTitle').textContent = 'Join a squad room.';
  $('#modalDesc').textContent = 'Enter the 6-character room code shared by the room host. This build connects same-origin tabs/windows.';
  $('#roomCode').textContent = 'SQUAD LINK'; $('#joinInput').style.display = 'block'; $('#joinInput').value = '';
  $('#closeModal').textContent = 'CANCEL';
  $('#copyJoin').textContent = 'JOIN ROOM';
  $('#copyJoin').onclick = () => {
    const v = $('#joinInput').value.trim().toUpperCase();
    if (v.length !== 6) { toast('Enter a 6-character room code.'); return; }
    let exists = false; try { exists = !!localStorage.getItem('ironclad-room-' + v); } catch (e) { /* ignore */ }
    if (!exists) { toast('Room not found in this browser session. Create a room in another tab first.'); return; }
    connectRoom(v); $('#roomModal').classList.remove('open');
  };
  $('#joinInput').onkeydown = e => { if (e.key === 'Enter') $('#copyJoin').click(); };
  $('#roomModal').classList.add('open');
  setTimeout(() => { try { $('#joinInput').focus(); } catch (e) { /* ignore */ } }, 40);
}
function bindCoreUI() {
  $('#deployBtn').onclick = () => deploy();
  $('#multiplayerBtn').onclick = () => createRoom();
  $('#nextSectorBtn').onclick = () => {
    hideVictory(); state.victory = false; state.wave = 0; state.mode = 'arena';
    resetArenaInput(); startWave(true); syncUI(); toast(`Sector ${pad2(state.sector)} deployment live.`);
  };
  $('#victoryHangarBtn').onclick = () => {
    hideVictory(); state.victory = false; state.mode = 'hangar'; state.wave = 0; resetArenaInput(); syncUI();
    toast(`Sector ${pad2(Math.max(1, state.sector - 1))} secured · next deployment: Sector ${pad2(state.sector)}.`);
  };
  $$('.nav button').forEach(b => b.onclick = () => {
    if (b.dataset.tab === 'multiplayer') { openJoin(); return; }
    if (b.dataset.tab === 'arena') { deploy(); return; }
    state.mode = 'hangar'; state.room = state.room || null; resetArenaInput(); syncUI();
  });
  $('#redeemBtn').onclick = () => {
    const code = $('#redeemInput').value.trim().toLowerCase();
    if (code === 'hesccruluf' || code === 'hesccruluf') { /* unreachable alias kept out */ }
    if (code === 'hescruluf') {
      state.unlocked = WEAPONS.map((_, i) => i);
      state.equipped = [W_BY_ID.starforge, W_BY_ID.omega];
      state.credits += 5000; syncUI();
      toast(`ARSENAL OVERRIDE ACCEPTED · ${WEAPONS.length} WEAPONS UNLOCKED · SUPERB ARSENAL READY`);
      $('#redeemInput').value = '';
    } else if (code) toast('CODE NOT RECOGNIZED');
    else toast('Enter a redeem code first');
  };
  $('#closeModal').onclick = () => $('#roomModal').classList.remove('open');
  $('#roomModal').onclick = e => { if (e.target.id === 'roomModal') $('#roomModal').classList.remove('open'); };
  $('#redeemInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#redeemBtn').click(); } });
  window.addEventListener('pagehide', () => persist());
  window.addEventListener('beforeunload', () => persist());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') persist(); });
}
