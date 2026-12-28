/* IRONCLAD core: save data, hangar UI, unlock flow and room codes. */
'use strict';
const COLORS = ['#5be6df', '#ff765f', '#f4be59', '#a78bfa', '#7edc91', '#72a8ff', '#ff6f9c', '#d7dde7'];
const SAVE_KEY = 'ironclad-save', SAVE_VERSION = 3, SECTOR_WAVES = 5;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const pad2 = n => String(n).padStart(2, '0');

function defaultState() {
  return {
    v: SAVE_VERSION, frame: DEFAULT_FRAME, paint: COLORS[0], unlocked: [W_BY_ID.pulse, W_BY_ID.arc], equipped: [W_BY_ID.pulse, W_BY_ID.arc],
    wins: 0, damage: 0, deployed: false, credits: 1250, mode: 'hangar', room: null,
    sector: 1, sectorsCleared: 0, victory: false, torso: 0,
    player: { x: 0, y: 0, hp: 100 }, bots: [], shots: [], enemyShots: [], flashes: [], fx: [], slashes: [],
    keys: {}, firing: [false, false], cd: [0, 0], move: { x: 0, y: 0 }, aim: { x: 0, y: 1 }, aimMode: 'auto', facing: 0,
    walkPhase: 0, walkBlend: 0, recoil: [0, 0],
    banner: null, winTimer: 0, hurt: 0, wave: 0
  };
}
let state = defaultState();
const validWeapon = i => Number.isInteger(i) && i >= 0 && i < WEAPONS.length;
const ACHIEVEMENT_RULES = {
  'First Contact': s => !!s.deployed,
  'Heavy Hitter': s => (s.damage || 0) >= 1000,
  'Ace Pilot': s => (s.wins || 0) >= 3,
  'Sector Champion': s => (s.sectorsCleared || 0) >= 1
};
function hasAchievement(name, s = state) { const fn = ACHIEVEMENT_RULES[name]; return fn ? !!fn(s) : false; }
function torsoUnlocked(i, s = state) { const t = TORSO_MODELS[i]; return !!t && (!t.achievement || hasAchievement(t.achievement, s)); }
function torsoNamesFor(name) { return TORSO_MODELS.filter(t => t.achievement === name).map(t => t.name); }

function loadSave() {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { s = null; }
  if (!s) return;
  const next = defaultState();
  const applyNumbers = src => {
    for (const k of ['wins', 'damage', 'credits', 'sectorsCleared']) if (typeof src[k] === 'number' && isFinite(src[k])) next[k] = Math.max(0, src[k]);
    if (typeof src.deployed === 'boolean') next.deployed = src.deployed;
    if (Number.isInteger(src.sector) && src.sector >= 1) next.sector = src.sector;
  };
  if (s.v === SAVE_VERSION) {
    if (Number.isInteger(s.frame) && FRAMES[s.frame]) next.frame = s.frame;
    if (typeof s.paint === 'string' && /^#[0-9a-fA-F]{6}$/.test(s.paint)) next.paint = s.paint;
    if (Array.isArray(s.unlocked)) next.unlocked = s.unlocked.filter(validWeapon);
    if (Array.isArray(s.equipped)) next.equipped = s.equipped.filter(validWeapon);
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
  }
  const starters = [W_BY_ID.pulse, W_BY_ID.arc];
  next.unlocked = [...new Set([...starters, ...next.unlocked.filter(validWeapon)])].sort((a, b) => a - b);
  next.equipped = [...new Set(next.equipped.filter(i => next.unlocked.includes(i)))].slice(0, 2);
  if (!next.equipped.length) next.equipped = [...starters];
  state = next;
}
function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      v: SAVE_VERSION, frame: state.frame, paint: state.paint, unlocked: state.unlocked, equipped: state.equipped,
      wins: state.wins, damage: state.damage, credits: state.credits, deployed: state.deployed,
      sector: state.sector, sectorsCleared: state.sectorsCleared, torso: state.torso
    }));
  } catch (e) { /* storage can be unavailable in private mode */ }
}
function toast(text) {
  const el = $('#toast'); if (!el) return; el.textContent = text; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 3000);
}

function drawFrames() {
  const list = $('#moduleList'); list.innerHTML = '';
  FRAMES.forEach((f, i) => {
    const el = document.createElement('div'); el.className = 'module' + (i === state.frame ? ' selected' : '');
    el.innerHTML = `<div class="module-icon"><img src="${THUMB_FRAME[f.id] || ''}" alt="${f.name} 3D model"></div><div><h3>${String(i + 1).padStart(2, '0')} · ${f.name} <span style="color:${f.color};font-weight:600">/ ${f.cls}</span></h3><p>${f.desc} · ${f.armor} armor / ${f.agility} agility</p></div><span class="mini-tag">${f.mark}</span>`;
    el.title = `${f.name}: ${f.mass} · tier ${i + 1} of ${FRAMES.length} (lightest to heaviest)`;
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
  WEAPONS.forEach((w, i) => {
    const unlocked = state.unlocked.includes(i), slot = state.equipped.indexOf(i);
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.weapon = w.id;
    b.className = `weapon-pill ${slot >= 0 ? 'active' : ''} ${unlocked ? '' : 'locked'} ${w.secret ? 'secret' : ''} ${w.superb ? 'superb' : ''}`;
    b.title = unlocked ? `${w.name} · ${BEHAVIOR_LABEL[w.behavior] || 'BOLT'} (${BEHAVIOR_HINT[w.behavior] || 'single shot'}) · ${w.kind} · ${w.damage} damage · ${w.rate} ms cycle · mounts on ${w.mount} hardpoint. Click to mount/unmount.` :
      `Locked ${w.superb ? 'SUPERB' : w.secret ? 'SECRET' : ''} weapon · ${w.secret ? 'Redeem a classified code in Pilot Record.' : 'Unlock: ' + w.achievement}`;
    b.innerHTML = `<img class="weapon-thumb" src="${THUMB_WEAPON[w.id] || ''}" alt=""><span class="wl"><span class="wn">${slot >= 0 ? (slot === 0 ? 'L' : 'R') + ' · ' : ''}${w.name}${slot >= 0 ? ' ✓' : ''}</span><span class="wm">${weaponMeta(w, unlocked)}</span></span>`;
    b.onclick = () => {
      if (!unlocked) { toast(w.secret ? `${w.superb ? 'SUPERB' : 'CLASSIFIED'} ordnance · enter the redeem code in Pilot Record.` : `Locked · unlock by completing: ${w.achievement}`); return; }
      if (slot >= 0) {
        if (state.equipped.length === 1) { toast('Keep at least one hardpoint armed.'); return; }
        state.equipped = state.equipped.filter(n => n !== i);
      } else if (state.equipped.length < 2) state.equipped.push(i);
      else { state.equipped[1] = i; toast(`${w.name} mounted on the RIGHT hardpoint.`); }
      syncUI();
    };
    arms.append(b);
  });
  const eq = $('#equipped');
  eq.innerHTML = state.equipped.map((wi, slot) => {
    const w = WEAPONS[wi]; if (!w) return '';
    return `<span class="weapon-pill active ${w.superb ? 'superb' : ''}"><img class="weapon-thumb" src="${THUMB_WEAPON[w.id] || ''}" alt=""><span class="wl"><span class="wn">${slot === 0 ? 'L' : 'R'} · ${w.name}</span><span class="wm">${w.kind} · <b>${w.damage} DMG</b> · ${BEHAVIOR_LABEL[w.behavior] || 'BOLT'}</span></span></span>`;
  }).join('') + (state.equipped.length < 2 ? '<span class="weapon-pill" style="opacity:.55"><span class="wl"><span class="wn">R · EMPTY HARDPOINT</span><span class="wm">Mount a second weapon from the armory</span></span></span>' : '');
  $('#weaponCount').textContent = `${state.equipped.length} / 2 MOUNTED`;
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
function updateFireButtons() {
  $$('.fire-btn').forEach(btn => {
    const slot = Number(btn.dataset.slot), wi = state.equipped[slot], w = WEAPONS[wi];
    btn.disabled = !w;
    btn.querySelector('.fire-weapon').textContent = w ? w.name.toUpperCase() : 'NO WEAPON';
    btn.querySelector('.fire-sub').textContent = `${slot === 0 ? 'LEFT' : 'RIGHT'} HARDPOINT${w ? ' · ' + (BEHAVIOR_LABEL[w.behavior] || w.kind) : ''}`;
    btn.setAttribute('aria-label', w ? `Fire ${slot === 0 ? 'left' : 'right'} weapon: ${w.name}` : `${slot === 0 ? 'Left' : 'Right'} hardpoint empty`);
  });
}
function syncUI() {
  const f = FRAMES[state.frame], arena = state.mode === 'arena';
  drawFrames(); drawPaint(); drawWeapons(); drawTorsos();
  $('#stageName').textContent = `${f.cls} // ${f.name.toUpperCase()}`;
  $('#stageSub').textContent = arena ? '3D ARENA · LIVE COMBAT SIMULATION' : '3D FRAME PREVIEW · HANGAR 04';
  $('#frameName').textContent = f.mark;
  $('#stageMass').textContent = f.mass;
  $('#armorVal').textContent = f.armor; $('#agilityVal').textContent = f.agility;
  $('#armorBar').style.width = f.armor + '%'; $('#agilityBar').style.width = f.agility + '%';
  $('#credits').textContent = state.credits.toLocaleString();
  $('#stateBadge').textContent = arena ? `● SECTOR ${pad2(state.sector)} · LIVE` : '● SYSTEMS NOMINAL';
  $('#modeChip').textContent = arena ? `⚔ SECTOR ${pad2(state.sector)} · WAVE ${pad2(Math.max(1, state.wave))}/${pad2(SECTOR_WAVES)}` : '◈ ASSEMBLY MODE';
  $('#pageKicker').textContent = arena ? `DEPLOYMENT / SECTOR ${pad2(state.sector)} · 3D FRONTIER GRID` : 'WORKSHOP / 3D LOADOUT';
  $('#pageTitle').textContent = arena ? 'Hold the line.' : 'Build your machine.';
  $('#pageDesc').textContent = arena ? 'Joystick or WASD to move · L / R buttons or Q / E to fire each hardpoint · mouse aims. Clear 5 waves and defeat the Titan boss.' :
    'Every chassis is a bespoke 3D model. Mount two weapons on independent L / R hardpoints.';
  $('#deployBtn').textContent = arena ? '↻  RESTART WAVE' : `▶  DEPLOY TO SECTOR ${pad2(state.sector)}`;
  $('#aceAch').classList.toggle('locked', state.wins < 3);
  $('#strikerAch').classList.toggle('locked', state.damage < 1000);
  $('#sectorAch').classList.toggle('locked', state.sectorsCleared < 1);
  $('#stageCoords').textContent = state.room ? `SQUAD / ${state.room}` : `DESIGNATION / ${f.mark}`;
  $('#app').classList.toggle('arena-mode', arena);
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
    frame: state.frame, weapons: [...state.equipped], torso: torsoIdOf(state.torso), yaw: state.facing, seen: Date.now()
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
}
