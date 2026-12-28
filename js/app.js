/* FIREWORK-ER — application shell: persistence, menus, armory, suit lab, archive, rewards */
(function () {
  'use strict';
  const FW = window.FW;
  const STORAGE_KEY = 'firework-er.profile.v1';
  const $ = function (id) { return document.getElementById(id); };
  const esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  const fmtTime = function (sec) {
    sec = Math.max(0, Math.round(sec || 0));
    const m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  };

  let saveTimer = null;
  function saveNow() {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(FW.App.profile)); } catch (err) { /* private mode / quota */ }
  }
  function saveSoon() {
    if (saveTimer) return;
    saveTimer = setTimeout(function () { saveTimer = null; saveNow(); }, 360);
  }
  function loadProfile() {
    let parsed = null;
    try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) parsed = JSON.parse(raw); } catch (err) { parsed = null; }
    return FW.normalizeProfile(parsed);
  }

  /* ================================================================ achievement banner queue */
  let achQueue = [];
  let achCurrent = null;
  let achTimer = null;
  function queueAchievement(a) {
    achQueue.push(a);
    if (!achCurrent) showNextAchievement();
  }
  function rewardNames(a) {
    return (a.unlocks || []).map(function (id) { const fw = FW.FW_BY_ID[id]; return fw ? fw.name : null; }).filter(Boolean);
  }
  function showNextAchievement() {
    if (achCurrent || !achQueue.length) return;
    const a = achQueue.shift();
    achCurrent = a;
    const banner = $('achievement-banner');
    if (!banner) { achCurrent = null; return; }
    const names = rewardNames(a);
    $('ach-banner-icon').textContent = a.icon;
    $('ach-banner-name').textContent = a.name;
    $('ach-banner-reward').textContent = names.length ? 'Unlocks ' + names.join(' · ') : 'Honour recorded in the Royal ledger';
    banner.hidden = false;
    banner.classList.remove('out');
    void banner.offsetWidth;
    FW.Sound.achievement();
    clearTimeout(achTimer);
    achTimer = setTimeout(dismissAchievement, 4300);
  }
  function dismissAchievement() {
    if (!achCurrent) return;
    const banner = $('achievement-banner');
    clearTimeout(achTimer);
    achCurrent = null;
    if (!banner) { showNextAchievement(); return; }
    banner.classList.add('out');
    setTimeout(function () {
      banner.hidden = true;
      banner.classList.remove('out');
      if (!achCurrent) showNextAchievement();
    }, 280);
  }

  /* ================================================================ App core */
  const App = FW.App = {
    profile: null,
    runHonours: [],
    _checking: false,
    _armorySel: 'peony_rocket',
    _armoryFilter: 'all',
    _archiveSel: null,
    _archiveShow: null,
    _packOpen: false,
    _packOpenedPaused: false,
    _packSel: -1,

    persist: saveNow,

    toast: function (message, cls) {
      const stack = $('toast-stack'); if (!stack) return;
      const el = document.createElement('div');
      el.className = 'toast' + (cls ? ' ' + cls : '');
      const ic = document.createElement('span');
      ic.className = 'toast-ic';
      ic.textContent = cls === 'warn' ? '!' : cls === 'gold' ? '✦' : cls === 'good' ? '✓' : '◆';
      const tx = document.createElement('span');
      tx.textContent = message;
      el.appendChild(ic); el.appendChild(tx);
      stack.appendChild(el);
      while (stack.children.length > 4) stack.removeChild(stack.firstChild);
      setTimeout(function () {
        el.classList.add('out');
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 280);
      }, 2900);
    },

    openModal: function (id) {
      const modals = document.querySelectorAll('.modal');
      for (let i = 0; i < modals.length; i++) modals[i].hidden = modals[i].id !== id;
      const target = $(id); if (target) target.hidden = false;
    },
    closeModal: function (id) {
      const target = $(id); if (target) target.hidden = true;
    },

    bumpStat: function (key, value, mode) {
      const p = this.profile; if (!p || !p.stats) return;
      const cur = Number(p.stats[key]) || 0;
      let next;
      if (mode === 'add') next = cur + value;
      else if (mode === 'max') next = Math.max(cur, value);
      else next = value;
      if (next !== cur) {
        p.stats[key] = next;
        saveSoon();
      }
      this.checkAchievements();
    },

    addItem: function (id) {
      const item = FW.ITEM_BY_ID[id]; if (!item) return false;
      const p = this.profile;
      if (!p || p.inventory.length >= FW.PACK_CAPACITY) return false;
      p.inventory.push(id);
      p.stats.itemsFound = (p.stats.itemsFound || 0) + 1;
      saveSoon();
      this.checkAchievements();
      if (this._packOpen) this.renderPack();
      return true;
    },

    scrapItemAt: function (index) {
      const p = this.profile; if (!p || index < 0 || index >= p.inventory.length) return null;
      const id = p.inventory[index];
      p.inventory.splice(index, 1);
      if (this._packSel >= p.inventory.length) this._packSel = p.inventory.length - 1;
      saveNow();
      if (this._packOpen) this.renderPack();
      if (FW.Game && FW.Game.mode === 'run' && FW.Game.run && !FW.Game.run.over) FW.Game.updateHud(true);
      refreshMenu();
      return FW.ITEM_BY_ID[id] || null;
    },

    checkAchievements: function () {
      if (this._checking || !this.profile) return [];
      this._checking = true;
      const p = this.profile, newly = [];
      for (let i = 0; i < FW.ACHIEVEMENTS.length; i++) {
        const a = FW.ACHIEVEMENTS[i];
        if (!FW.achUnlocked(a, p) && FW.achProgress(a, p) >= a.goal) {
          p.achievements[a.id] = Date.now();
          newly.push(a);
        }
      }
      this._checking = false;
      if (newly.length) {
        saveNow();
        const inRun = document.body.dataset.screen === 'game';
        for (let i = 0; i < newly.length; i++) {
          if (inRun) this.runHonours.push(newly[i]);
          queueAchievement(newly[i]);
        }
        this.refreshAll();
      }
      return newly;
    },

    recordRunEnd: function (summary) {
      const p = this.profile; if (!p) return;
      if (summary) {
        p.stats.totalRuns = (p.stats.totalRuns || 0) + 1;
        p.stats.totalScore = (p.stats.totalScore || 0) + (summary.score || 0);
        p.stats.bestScore = Math.max(p.stats.bestScore || 0, summary.score || 0);
        p.stats.bestWave = Math.max(p.stats.bestWave || 0, summary.wave || 0);
      }
      saveNow();
      this.checkAchievements();
    },

    showEnd: function (summary) {
      const s = summary || {};
      const victory = !!s.victory;
      const card = $('end-card'); if (!card) return;
      const honours = [];
      const seen = {};
      for (let i = 0; i < this.runHonours.length; i++) {
        const a = this.runHonours[i];
        if (!a || seen[a.id]) continue;
        seen[a.id] = true; honours.push(a);
      }
      const honourHtml = honours.map(function (a) {
        return '<span class="end-honour">' + esc(a.icon) + ' ' + esc(a.name) + '</span>';
      }).join('');
      card.className = 'modal-card end-card ' + (victory ? 'victory' : 'defeat');
      card.innerHTML =
        '<div class="end-emblem">' + (victory ? '♛' : '✹') + '</div>' +
        '<div class="kicker">' + (victory ? 'ROYAL GALA TOUR · COMPLETE' : 'ROYAL GALA TOUR · DEPLOYMENT FAILED') + '</div>' +
        '<h2 class="modal-title" id="end-title">' + (victory ? 'GALA <span>COMPLETE</span>' : 'SUIT <span>OFFLINE</span>') + '</h2>' +
        '<p class="end-sub">' + (victory
          ? 'The Siege Colossus is scrap, the sky is yours, and the whole court saw it. A flawless tour, Marine.'
          : 'The Gala Guard held the courtyard tonight. Your Holo-Pack is intact — regroup at base and light them up again.') + '</p>' +
        '<div class="end-grid">' +
          '<div class="end-stat"><span>SCORE</span><b>' + Number(s.score || 0).toLocaleString('en-US') + '</b></div>' +
          '<div class="end-stat"><span>WAVE</span><b>' + (s.wave || 0) + ' / ' + FW.TOTAL_WAVES + '</b></div>' +
          '<div class="end-stat"><span>HOSTILES</span><b>' + (s.kills || 0) + '</b></div>' +
          '<div class="end-stat"><span>PROPS</span><b>' + (s.props || 0) + '</b></div>' +
          '<div class="end-stat"><span>ITEMS</span><b>' + (s.items || 0) + '</b></div>' +
          '<div class="end-stat"><span>AERIAL SHOTS</span><b>' + (s.aerialLaunched || 0) + '</b></div>' +
          '<div class="end-stat"><span>TIME</span><b>' + fmtTime(s.time) + '</b></div>' +
          '<div class="end-stat"><span>DAMAGE TAKEN</span><b>' + (s.damageTaken || 0) + '</b></div>' +
        '</div>' +
        '<div class="end-rewards">' + honourHtml + '</div>' +
        '<div class="end-actions">' +
          '<button type="button" class="btn btn-primary" id="end-again">' + (victory ? 'TOUR AGAIN' : 'REDEPLOY') + '</button>' +
          '<button type="button" class="btn btn-outline" id="end-base">RETURN TO BASE</button>' +
        '</div>';
      this.openModal('modal-end');
      const again = $('end-again'); if (again) again.addEventListener('click', function () { startDeploy(); });
      const base = $('end-base'); if (base) base.addEventListener('click', function () { exitToBase(); });
    },

    refreshAll: function () {
      refreshHeader();
      refreshMenu();
      const screen = document.body.dataset.screen;
      if (screen === 'armory') renderArmory();
      else if (screen === 'suit') renderSuit();
      else if (screen === 'achievements') renderAchievements();
      else if (screen === 'archive') renderArchive();
    },

    renderPack: function () { renderPack(); },
    renderArmory: function () { renderArmory(); },
    renderSuit: function () { renderSuit(); },
    renderAchievements: function () { renderAchievements(); },
    renderArchive: function () { renderArchive(); }
  };

  /* ================================================================ header + menu */
  function refreshHeader() {
    const p = App.profile; if (!p) return;
    const soundBtn = $('sound-toggle');
    if (soundBtn) {
      soundBtn.classList.toggle('muted', !p.settings.sound);
      soundBtn.setAttribute('aria-pressed', p.settings.sound ? 'true' : 'false');
    }
    const tag = $('nav-archive-tag');
    if (tag) {
      tag.textContent = p.archiveUnlocked ? 'OPEN' : 'SEALED';
      tag.classList.toggle('open', !!p.archiveUnlocked);
    }
  }

  function refreshMenu() {
    const p = App.profile; if (!p) return;
    const res = FW.resolveSuit(p.suit);
    const unlocked = FW.FIREWORKS.filter(function (fw) { return FW.isUnlocked(fw, p); }).length;
    const total = FW.FIREWORKS.length;
    const done = FW.ACHIEVEMENTS.filter(function (a) { return FW.achUnlocked(a, p); }).length;
    const set = function (id, text) { const el = $(id); if (el) el.textContent = text; };
    set('menu-armory-count', unlocked + ' / ' + total + ' fireworks');
    set('stat-best-score', Number(p.stats.bestScore || 0).toLocaleString('en-US'));
    set('stat-best-wave', String(p.stats.bestWave || 0));
    set('stat-pack', p.inventory.length + ' / ' + FW.PACK_CAPACITY);
    set('stat-achievements', done + ' / ' + FW.ACHIEVEMENTS.length);
    set('menu-suit-name', res.primaryName.toUpperCase());
    const lo = $('menu-loadout');
    if (lo) {
      let html = '';
      for (let i = 0; i < p.loadout.length; i++) {
        const fw = FW.FW_BY_ID[p.loadout[i]]; if (!fw) continue;
        const c1 = fw.colors[0], c2 = fw.colors[1] || c1;
        html += '<span class="mini-fw" title="' + esc(fw.name) + '" style="background:linear-gradient(135deg,' + c1 + ',' + c2 + ')">' + esc(fw.icon) + '</span>';
      }
      lo.innerHTML = html || '<span class="mini-fw" style="background:linear-gradient(135deg,#ff5a3c,#ffd257)">✿</span>';
    }
  }

  /* ================================================================ navigation */
  function navigate(name) {
    if (name !== 'game') {
      const screens = document.querySelectorAll('.screen');
      for (let i = 0; i < screens.length; i++) screens[i].classList.toggle('active', screens[i].id === 'screen-' + name);
      document.body.dataset.screen = name;
      const gui = $('game-ui'); if (gui) gui.hidden = true;
    }
    const navs = document.querySelectorAll('#main-nav .nav-btn');
    for (let i = 0; i < navs.length; i++) navs[i].classList.toggle('is-active', navs[i].dataset.nav === name);
    if (name === 'menu') refreshMenu();
    else if (name === 'armory') renderArmory();
    else if (name === 'suit') renderSuit();
    else if (name === 'achievements') renderAchievements();
    else if (name === 'archive') renderArchive();
    const sc = $('screen-' + name); if (sc) sc.scrollTop = 0;
  }

  function startDeploy() {
    if (!App.profile) return;
    FW.Sound.unlock();
    const modals = document.querySelectorAll('.modal');
    for (let i = 0; i < modals.length; i++) modals[i].hidden = true;
    App._packOpen = false;
    saveNow();
    App.runHonours = [];
    const p = App.profile;
    if (!p.loadout.length) p.loadout = ['peony_rocket'];
    const screens = document.querySelectorAll('.screen');
    for (let i = 0; i < screens.length; i++) screens[i].classList.remove('active');
    document.body.dataset.screen = 'game';
    const gui = $('game-ui'); if (gui) gui.hidden = false;
    FW.Game.last = performance.now();
    FW.Game.startRun();
    FW.Game.last = performance.now();
  }

  function exitToBase() {
    const modals = document.querySelectorAll('.modal');
    for (let i = 0; i < modals.length; i++) modals[i].hidden = true;
    App._packOpen = false;
    App.runHonours = [];
    FW.Game.exitToMenu();
    const gui = $('game-ui'); if (gui) gui.hidden = true;
    saveNow();
    navigate('menu');
  }

  /* ================================================================ modals: code */
  function openCodeModal() {
    FW.Sound.unlock();
    App.openModal('modal-code');
    const main = $('code-main'), success = $('code-success');
    if (main) main.hidden = false;
    if (success) success.hidden = true;
    const fb = $('code-feedback'); if (fb) { fb.textContent = ''; fb.className = 'code-feedback'; }
    const input = $('code-input'); if (input) input.value = '';
    const card = document.querySelector('.code-card'); if (card) card.classList.remove('shake');
    setTimeout(function () { if (input) input.focus(); }, 60);
    FW.Sound.click();
  }

  function shakeCodeCard() {
    const card = document.querySelector('.code-card'); if (!card) return;
    card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
  }

  function buildCodeRewards() {
    const wrap = $('code-rewards'); if (!wrap) return;
    const ids = [];
    FW.LEGENDARY.forEach(function (fw) { if (ids.indexOf(fw.id) < 0) ids.push(fw.id); });
    const vault = FW.ACHIEVEMENT_BY_ID.vault_keeper;
    if (vault) vault.unlocks.forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
    wrap.innerHTML = ids.map(function (id) {
      const fw = FW.FW_BY_ID[id]; if (!fw) return '';
      const c1 = fw.colors[0], c2 = fw.colors[1] || c1;
      return '<span class="code-reward-chip"><i style="background:linear-gradient(135deg,' + c1 + ',' + c2 + ')">' + esc(fw.icon) + '</i>' + esc(fw.name) + '</span>';
    }).join('');
  }

  function redeemCode() {
    const p = App.profile;
    p.archiveUnlocked = true;
    buildCodeRewards();
    const main = $('code-main'), success = $('code-success');
    if (main) main.hidden = true;
    if (success) success.hidden = false;
    const fb = $('code-feedback'); if (fb) { fb.textContent = ''; fb.className = 'code-feedback'; }
    FW.Sound.codeSuccess();
    App.checkAchievements();
    refreshHeader();
    refreshMenu();
    if (document.body.dataset.screen === 'archive') renderArchive();
    saveNow();
    const enter = $('code-enter-archive'); if (enter) setTimeout(function () { enter.focus(); }, 80);
  }

  /* ================================================================ armory */
  function filterFireworks(list) {
    const p = App.profile, f = App._armoryFilter;
    return list.filter(function (fw) {
      const unlocked = FW.isUnlocked(fw, p);
      if (f === 'unlocked') return unlocked;
      if (f === 'locked') return !unlocked;
      if (f === 'aerial') return !!fw.aerial;
      if (f === 'ground') return !fw.aerial;
      if (f === 'legendary') return fw.rarity === 'legendary' || !!fw.legendary;
      return true;
    });
  }

  function unlockSource(fw, p) {
    if (fw.unlock.type === 'start') return 'Standard issue — ready from the first deployment.';
    if (fw.unlock.type === 'achievement') {
      const a = FW.ACHIEVEMENT_BY_ID[fw.unlock.id];
      return a ? '<b>' + esc(a.name) + '</b> — ' + esc(a.desc) : 'Unlocked by honour.';
    }
    return 'Sealed in the Hescruluf Archive. Redeem the clearance code at the Royal Terminal.';
  }

  function lockedLine(fw, p) {
    if (fw.unlock.type === 'achievement') {
      const a = FW.ACHIEVEMENT_BY_ID[fw.unlock.id]; if (!a) return '';
      const prog = FW.achProgress(a, p);
      const pct = Math.round((prog / a.goal) * 100);
      return '<div class="fw-lockline"><span>' + esc(a.name) + '</span><span class="mini-bar"><i style="width:' + pct + '%"></i></span><span>' + prog + '/' + a.goal + '</span></div>';
    }
    return '<div class="fw-lockline"><span>Redeem the Archive clearance code</span></div>';
  }

  function renderArmoryLoadout() {
    const bar = $('armory-loadout'); if (!bar) return;
    const p = App.profile;
    let html = '';
    for (let i = 0; i < FW.LOADOUT_SIZE; i++) {
      const id = p.loadout[i];
      if (id) {
        const fw = FW.FW_BY_ID[id]; if (!fw) continue;
        const c1 = fw.colors[0], c2 = fw.colors[1] || c1;
        html += '<button type="button" class="lo-slot filled" data-slot-index="' + i + '" title="Click to unequip ' + esc(fw.name) + '">' +
          '<span class="lo-icon" style="--c1:' + c1 + ';--c2:' + c2 + '">' + esc(fw.icon) + '</span>' +
          '<span class="lo-copy"><b>' + esc(fw.name) + '</b><small>' + esc(fw.category) + '</small></span>' +
          '<span class="lo-key">' + (i + 1) + '</span></button>';
      } else {
        html += '<div class="lo-slot empty" data-slot-index="' + i + '">EMPTY SLOT</div>';
      }
    }
    bar.innerHTML = html;
  }

  function renderArmoryDetail() {
    const wrap = $('armory-detail'); if (!wrap) return;
    const p = App.profile;
    const fw = FW.FW_BY_ID[App._armorySel] || FW.FIREWORKS[0];
    if (!fw) { wrap.innerHTML = ''; return; }
    const rarity = FW.RARITY[fw.rarity] || FW.RARITY.standard;
    const unlocked = FW.isUnlocked(fw, p);
    const equipped = p.loadout.indexOf(fw.id) >= 0;
    const ratings = FW.fwRatings(fw);
    const st = fw.stats || {};
    const c1 = fw.colors[0], c2 = fw.colors[1] || c1;
    const bar = function (label, val) {
      return '<div class="dstat"><span>' + label + '</span><div class="bar"><i style="width:' + val + '%"></i></div><em>' + val + '</em></div>';
    };
    const blastLabel = st.radius != null ? 'BLAST' : 'RANGE';
    const blastVal = st.radius != null ? Math.round(st.radius) : Math.round(st.range || 0);
    const unlockBox = unlocked
      ? '<div class="detail-unlock"><span>✦</span><div><b>Unlocked.</b> ' + (fw.rarity === 'legendary' ? 'Royal clearance verified — this relic is in your Armory.' : 'Ready for your active loadout.') + '</div></div>'
      : '<div class="detail-unlock locked"><span>🔒</span><div><b>Locked.</b> ' + unlockSource(fw, p) + '</div></div>';
    wrap.innerHTML =
      '<div class="detail-top">' +
        '<span class="detail-icon" style="--c1:' + c1 + ';--c2:' + c2 + '">' + esc(fw.icon) + '</span>' +
        '<div><h3 class="detail-name">' + esc(fw.name) + '</h3>' +
        '<div class="detail-tags">' +
          '<span class="pill rarity-' + fw.rarity + '">' + rarity.name + '</span>' +
          '<span class="pill">' + esc(FW.BEHAVIOR_LABEL[fw.behavior] || fw.category) + '</span>' +
          (equipped ? '<span class="pill equipped">EQUIPPED</span>' : '') +
        '</div></div>' +
      '</div>' +
      '<p class="detail-desc">' + esc(fw.desc) + '</p>' +
      (fw.lore ? '<p class="detail-legend">' + esc(fw.lore) + '</p>' : '') +
      '<div class="detail-stats">' +
        bar('POWER', ratings.power) + bar('BLAST', ratings.blast) + bar('CADENCE', ratings.cadence) + bar('RELOAD', ratings.reload) +
      '</div>' +
      '<div class="detail-meta">' +
        '<div><span>MAGAZINE</span><b>' + (st.mag || 1) + '</b></div>' +
        '<div><span>RELOAD</span><b>' + (st.reload || 0) + 's</b></div>' +
        '<div><span>' + blastLabel + '</span><b>' + blastVal + '</b></div>' +
      '</div>' +
      unlockBox +
      '<button type="button" class="btn detail-equip ' + (unlocked ? (equipped ? 'btn-ghost' : 'btn-primary') : 'btn-ghost') + '" id="detail-equip"' + (unlocked ? '' : ' disabled') + '>' +
        (unlocked ? (equipped ? 'REMOVE FROM LOADOUT' : 'EQUIP FIREWORK') : 'LOCKED') +
      '</button>' +
      '<div class="detail-legend">' + (fw.aerial ? 'Aerial firework' : 'Ground / close-range firework') + ' · Royal Armory collection</div>';
  }

  function renderArmory() {
    const p = App.profile; if (!p) return;
    const all = FW.FIREWORKS;
    const unlockedCount = all.filter(function (fw) { return FW.isUnlocked(fw, p); }).length;
    const set = function (id, text) { const el = $(id); if (el) el.textContent = text; };
    set('armory-unlocked', unlockedCount + ' / ' + all.length);
    renderArmoryLoadout();

    const filters = document.querySelectorAll('#armory-filters .filter-btn');
    for (let i = 0; i < filters.length; i++) filters[i].classList.toggle('active', filters[i].dataset.filter === App._armoryFilter);

    const list = filterFireworks(all);
    set('armory-count', list.length + (list.length === 1 ? ' item' : ' items'));
    const grid = $('armory-grid');
    if (!grid) return;
    if (!list.length) {
      grid.innerHTML = '<div class="armory-empty">No fireworks match this filter yet. Keep playing, earn honours, or check the Archive.</div>';
    } else {
      grid.innerHTML = list.map(function (fw) {
        const rarity = FW.RARITY[fw.rarity] || FW.RARITY.standard;
        const unlocked = FW.isUnlocked(fw, p);
        const equipped = p.loadout.indexOf(fw.id) >= 0;
        const c1 = fw.colors[0], c2 = fw.colors[1] || c1;
        const st = fw.stats || {};
        const cls = 'fw-card' + (unlocked ? '' : ' locked') + (equipped ? ' is-equipped' : '') + (App._armorySel === fw.id ? ' selected' : '');
        return '<div class="' + cls + '" data-id="' + fw.id + '" role="button" tabindex="0" style="--rar:' + rarity.color + '">' +
          '<div class="fw-head">' +
            '<span class="fw-icon" style="--c1:' + c1 + ';--c2:' + c2 + '">' + esc(fw.icon) + '</span>' +
            '<span class="fw-title"><span class="fw-name">' + esc(fw.name) + '</span>' +
            '<span class="fw-meta">' + rarity.name + ' · ' + esc(FW.BEHAVIOR_LABEL[fw.behavior] || fw.category) + '</span></span>' +
          '</div>' +
          '<p class="fw-desc">' + esc(fw.desc) + '</p>' +
          (unlocked ? '' : lockedLine(fw, p)) +
          '<div class="fw-foot">' +
            '<div class="fw-tags"><span class="fw-tag">' + (fw.aerial ? 'AERIAL' : 'GROUND') + '</span>' +
            '<span class="fw-tag">' + (st.mag || 1) + ' SHOTS</span><span class="fw-tag">DMG ' + Math.round(st.dmg || 0) + '</span></div>' +
            '<button type="button" class="fw-btn' + (unlocked ? (equipped ? ' on' : '') : ' lock') + '" data-equip="' + fw.id + '"' + (unlocked ? '' : ' disabled') + '>' +
              (unlocked ? (equipped ? 'EQUIPPED' : 'EQUIP') : 'LOCKED') +
            '</button>' +
          '</div>' +
        '</div>';
      }).join('');
    }
    renderArmoryDetail();
  }

  function selectArmory(id) {
    if (!FW.FW_BY_ID[id]) return;
    App._armorySel = id;
    const cards = document.querySelectorAll('#armory-grid .fw-card');
    for (let i = 0; i < cards.length; i++) cards[i].classList.toggle('selected', cards[i].dataset.id === id);
    renderArmoryDetail();
    FW.Sound.click();
  }

  function toggleEquip(id) {
    const p = App.profile, fw = FW.FW_BY_ID[id]; if (!fw) return;
    if (!FW.isUnlocked(fw, p)) { FW.Sound.deny(); App.toast(fw.name + ' is still locked.', 'warn'); return; }
    const idx = p.loadout.indexOf(id);
    if (idx >= 0) {
      if (p.loadout.length <= 1) {
        FW.Sound.deny();
        App.toast('Keep at least one firework in your loadout.', 'warn');
        return;
      }
      p.loadout.splice(idx, 1);
      saveNow();
      FW.Sound.equip();
      App.toast(fw.name + ' removed from loadout.');
    } else {
      if (p.loadout.length >= FW.LOADOUT_SIZE) {
        FW.Sound.deny();
        App.toast('Loadout is full (6 / 6). Remove a firework first.', 'warn');
        return;
      }
      p.loadout.push(id);
      saveNow();
      FW.Sound.equip();
      App.toast(fw.name + ' equipped in slot ' + p.loadout.length + '.', 'good');
    }
    refreshMenu();
    if (document.body.dataset.screen === 'armory') renderArmory();
    if (document.body.dataset.screen === 'archive') renderArchive();
    if (App._packOpen) renderPack();
  }

  /* ================================================================ suit lab */
  function suitQuote(style) {
    if (style === 'beret') return '“Wear the beret. Own the after-party.”';
    if (style === 'helm') return '“Built for the front line. Polished for the parade.”';
    if (style === 'crown') return '“Heavy is the head that still finds time to sparkle.”';
    return '“Dazzle them before you detonate them.”';
  }

  function renderSuit() {
    const p = App.profile; if (!p) return;
    const res = FW.resolveSuit(p.suit);
    const set = function (id, text) { const el = $(id); if (el) el.textContent = text; };
    set('suit-current-name', res.primaryName);
    set('suit-current-style', res.styleName);
    set('suit-primary-name', res.primaryName);
    set('suit-secondary-name', res.secondaryName);
    set('suit-visor-name', res.visorName);
    set('suit-style-name', res.styleName);
    const q = $('suit-quote'); if (q) q.textContent = suitQuote(res.style);

    const buildSwatches = function (elId, list, key, selectedId) {
      const el = $(elId); if (!el) return;
      el.innerHTML = list.map(function (c) {
        return '<button type="button" class="swatch' + (c.id === selectedId ? ' selected' : '') + '" data-val="' + c.id + '" title="' + esc(c.name) + '" aria-label="' + esc(c.name) + '" style="--sw:' + c.hex + '"></button>';
      }).join('');
      const btns = el.querySelectorAll('.swatch');
      for (let i = 0; i < btns.length; i++) {
        btns[i].addEventListener('click', function () {
          if (p.suit[key] === this.dataset.val) return;
          p.suit[key] = this.dataset.val;
          saveNow(); FW.Sound.click(); renderSuit(); refreshMenu();
        });
      }
    };
    buildSwatches('swatch-primary', FW.SUIT_PRIMARY, 'primary', p.suit.primary);
    buildSwatches('swatch-secondary', FW.SUIT_SECONDARY, 'secondary', p.suit.secondary);
    buildSwatches('swatch-visor', FW.SUIT_VISOR, 'visor', p.suit.visor);

    const stylesEl = $('suit-styles');
    if (stylesEl) {
      stylesEl.innerHTML = FW.SUIT_STYLES.map(function (st) {
        return '<button type="button" class="style-btn' + (st.id === p.suit.style ? ' selected' : '') + '" data-style="' + st.id + '"><b>' + esc(st.name) + '</b><small>' + esc(st.desc) + '</small></button>';
      }).join('');
      const btns = stylesEl.querySelectorAll('.style-btn');
      for (let i = 0; i < btns.length; i++) {
        btns[i].addEventListener('click', function () {
          if (p.suit.style === this.dataset.style) return;
          p.suit.style = this.dataset.style;
          saveNow(); FW.Sound.click(); renderSuit(); refreshMenu();
        });
      }
    }

    const presetsEl = $('suit-presets');
    if (presetsEl) {
      presetsEl.innerHTML = FW.SUIT_PRESETS.map(function (pr, i) {
        const c1 = FW.findSuit(FW.SUIT_PRIMARY, pr.primary).hex;
        const c2 = FW.findSuit(FW.SUIT_SECONDARY, pr.secondary).hex;
        const c3 = FW.findSuit(FW.SUIT_VISOR, pr.visor).hex;
        const on = pr.primary === p.suit.primary && pr.secondary === p.suit.secondary && pr.visor === p.suit.visor && pr.style === p.suit.style;
        return '<button type="button" class="preset-btn' + (on ? ' selected' : '') + '" data-preset="' + i + '">' +
          '<span class="preset-dots"><i style="background:' + c1 + '"></i><i style="background:' + c2 + '"></i><i style="background:' + c3 + '"></i></span>' +
          esc(pr.name) + '</button>';
      }).join('');
      const btns = presetsEl.querySelectorAll('.preset-btn');
      for (let i = 0; i < btns.length; i++) {
        btns[i].addEventListener('click', function () {
          const pr = FW.SUIT_PRESETS[parseInt(this.dataset.preset, 10)];
          if (!pr) return;
          p.suit = { primary: pr.primary, secondary: pr.secondary, visor: pr.visor, style: pr.style };
          saveNow(); FW.Sound.equip(); renderSuit(); refreshMenu();
        });
      }
    }
  }

  /* ================================================================ achievements */
  function renderAchievements() {
    const p = App.profile; if (!p) return;
    const total = FW.ACHIEVEMENTS.length;
    const done = FW.ACHIEVEMENTS.filter(function (a) { return FW.achUnlocked(a, p); }).length;
    const set = function (id, text) { const el = $(id); if (el) el.textContent = text; };
    set('ach-count', done + ' / ' + total);
    const achFwIds = [];
    FW.ACHIEVEMENTS.forEach(function (a) { (a.unlocks || []).forEach(function (id) { if (achFwIds.indexOf(id) < 0) achFwIds.push(id); }); });
    const lockedCount = achFwIds.filter(function (id) { return !FW.isUnlocked(FW.FW_BY_ID[id], p); }).length;
    set('ach-locked-fw', lockedCount > 0 ? lockedCount + ' fireworks behind honours' : 'All honour fireworks unlocked');
    const grid = $('achievement-grid'); if (!grid) return;
    grid.innerHTML = FW.ACHIEVEMENTS.map(function (a) {
      const isDone = FW.achUnlocked(a, p);
      const prog = FW.achProgress(a, p);
      const pct = Math.min(100, Math.round((prog / a.goal) * 100));
      const rewards = (a.unlocks || []).map(function (id) {
        const fw = FW.FW_BY_ID[id]; if (!fw) return '';
        const c1 = fw.colors[0], c2 = fw.colors[1] || c1;
        return '<span class="ach-reward"><i style="--c1:' + c1 + ';--c2:' + c2 + '">' + esc(fw.icon) + '</i>' + esc(fw.name) + '</span>';
      }).join('');
      return '<div class="ach-card' + (isDone ? ' done' : '') + '">' +
        '<div class="ach-icon">' + esc(a.icon) + '</div>' +
        '<div class="ach-body">' +
          '<div class="ach-title-row"><h3 class="ach-name">' + esc(a.name) + '</h3><span class="ach-tier ' + esc(a.tier) + '">' + esc(a.tier) + '</span></div>' +
          '<p class="ach-desc">' + esc(a.desc) + '</p>' +
          '<div class="ach-prog-row"><div class="ach-bar"><i style="width:' + pct + '%"></i></div>' +
            '<span class="ach-prog-text">' + (isDone ? 'EARNED' : prog + ' / ' + a.goal + ' ' + esc(a.unit)) + '</span></div>' +
          '<div class="ach-rewards"><span class="ach-rewards-label">REWARDS</span>' + rewards + '</div>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  /* ================================================================ archive */
  function getArchiveShow() {
    if (!App._archiveShow) {
      const cvs = $('archive-preview-canvas');
      if (cvs && FW.PreviewShow) App._archiveShow = new FW.PreviewShow(cvs);
    }
    return App._archiveShow;
  }

  function renderArchiveInfo() {
    const p = App.profile; if (!p) return;
    const fw = FW.LEGENDARY_BY_ID[App._archiveSel] || FW.LEGENDARY[0];
    if (!fw) return;
    const info = $('archive-info'); const show = getArchiveShow();
    const stageName = $('archive-stage-name'), element = $('archive-element');
    if (stageName) stageName.textContent = fw.name.toUpperCase();
    if (element) element.textContent = fw.element.toUpperCase();
    if (show && show.fw !== fw) show.setFirework(fw);
    if (!info) return;
    const ratings = FW.fwRatings(fw);
    const st = fw.stats || {};
    const equipped = p.loadout.indexOf(fw.id);
    const inLoadout = equipped >= 0;
    const stat = function (label, val) { return '<div><span>' + label + '</span><b>' + val + '</b></div>'; };
    info.innerHTML =
      '<div class="kicker">LEGENDARY FIREWORK · ' + esc(fw.element.toUpperCase()) + '</div>' +
      '<h3>' + esc(fw.name) + '</h3>' +
      '<div class="archive-seal">' + esc(fw.seal) + '</div>' +
      '<p class="archive-desc">' + esc(fw.desc) + '</p>' +
      '<p class="archive-lore">' + esc(fw.lore) + '</p>' +
      '<div class="archive-stats">' +
        stat('POWER', ratings.power) + stat('BLAST', ratings.blast) + stat('CADENCE', ratings.cadence) + stat('RELOAD', ratings.reload) +
      '</div>' +
      '<div class="archive-owned">' + (inLoadout ? 'IN YOUR ARMORY · EQUIPPED IN SLOT ' + (equipped + 1) : 'IN YOUR ARMORY · READY TO EQUIP') + '</div>' +
      '<button type="button" class="btn ' + (inLoadout ? 'btn-ghost' : 'btn-primary') + '" data-archive-equip="' + fw.id + '">' +
        (inLoadout ? 'REMOVE FROM LOADOUT' : 'EQUIP TO LOADOUT') + '</button>';
  }

  function renderArchive() {
    const p = App.profile; if (!p) return;
    const open = !!p.archiveUnlocked;
    const sealed = $('archive-sealed'), openEl = $('archive-open');
    if (sealed) sealed.hidden = open;
    if (openEl) openEl.hidden = !open;
    const badge = document.querySelector('.archive-badge');
    if (badge) badge.classList.toggle('open', open);
    const status = $('archive-status'), sub = $('archive-status-sub');
    if (status) status.textContent = open ? 'OPEN' : 'SEALED';
    if (sub) sub.textContent = open ? 'Six legends unsealed' : 'Redeem a code to enter';
    if (!open) return;
    if (!App._archiveSel || !FW.LEGENDARY_BY_ID[App._archiveSel]) App._archiveSel = FW.LEGENDARY[0].id;
    const shelf = $('archive-shelf');
    if (shelf) {
      shelf.innerHTML = FW.LEGENDARY.map(function (fw) {
        const c1 = fw.colors[0], c2 = fw.colors[1] || c1;
        return '<button type="button" class="relic-card' + (fw.id === App._archiveSel ? ' selected' : '') + '" data-relic="' + fw.id + '" style="--c1:' + c1 + ';--c2:' + c2 + '">' +
          '<span class="relic-icon">' + esc(fw.icon) + '</span>' +
          '<span class="relic-copy"><b>' + esc(fw.name) + '</b><small>' + esc(fw.element) + '</small></span></button>';
      }).join('');
    }
    renderArchiveInfo();
  }

  /* ================================================================ Holo-Pack */
  function renderPack() {
    const p = App.profile; if (!p) return;
    const inv = p.inventory;
    const count = inv.length;
    const set = function (id, text) { const el = $(id); if (el) el.textContent = text; };
    set('pack-count', String(count));
    set('pause-pack-count', count + ' / ' + FW.PACK_CAPACITY);
    const fill = $('pack-fill'); if (fill) fill.style.width = ((count / FW.PACK_CAPACITY) * 100).toFixed(2) + '%';
    const foot = $('pack-foot-note');
    if (foot) foot.textContent = count >= FW.PACK_CAPACITY ? 'HOLO-PACK FULL · scrap an item below to free a slot' : '50 projected slots · every recovered item takes one slot';
    if (App._packSel < 0 && count > 0) App._packSel = 0;
    if (App._packSel >= count) App._packSel = count - 1;
    const grid = $('pack-grid');
    if (grid) {
      let html = '';
      for (let i = 0; i < FW.PACK_CAPACITY; i++) {
        if (i < count) {
          const item = FW.ITEM_BY_ID[inv[i]];
          if (!item) continue;
          const rar = FW.ITEM_RARITY[item.rarity] || FW.ITEM_RARITY.common;
          html += '<button type="button" class="pack-slot filled' + (i === App._packSel ? ' selected' : '') + '" data-index="' + i + '" title="' + esc(item.name) + '" style="--ic:' + item.color + ';--rc:' + rar.color + '">' +
            '<span class="ps-num">' + (i + 1) + '</span><span class="ps-glyph">' + esc(item.glyph) + '</span><span class="ps-rarity"></span></button>';
        } else {
          html += '<div class="pack-slot empty"><span class="ps-num">' + (i + 1) + '</span></div>';
        }
      }
      grid.innerHTML = html;
    }
    const detail = $('pack-detail');
    if (detail) {
      if (!count) {
        detail.innerHTML = '<div class="pd-empty"><b>EMPTY CARGO</b>Shoot crates, powder barrels, training dummies and supply pods to recover holographic trinkets. Every item takes one of your 50 projected slots.</div>';
      } else {
        const item = FW.ITEM_BY_ID[inv[App._packSel]];
        const rar = FW.ITEM_RARITY[item.rarity] || FW.ITEM_RARITY.common;
        detail.innerHTML =
          '<div class="pd-glyph" style="--ic:' + item.color + '">' + esc(item.glyph) + '</div>' +
          '<div class="pd-rarity" style="--rc:' + rar.color + '">' + rar.name.toUpperCase() + ' · COLLECTIBLE</div>' +
          '<div class="pd-name">' + esc(item.name) + '</div>' +
          '<p class="pd-desc">' + esc(item.desc) + '</p>' +
          '<div class="pd-meta"><span>SLOT <b>#' + (App._packSel + 1) + '</b></span><span>SCRAP VALUE <b>' + item.value + '</b></span></div>' +
          '<button type="button" class="btn btn-outline btn-sm pd-scrap" id="pack-scrap">SCRAP ITEM</button>';
      }
    }
  }

  function openPack(fromPause) {
    if (!App.profile) return;
    const game = FW.Game;
    const wasPaused = fromPause || (game && game.mode === 'run' && game.paused);
    App._packOpen = true;
    App._packOpenedPaused = !!wasPaused;
    if (game && game.mode === 'run' && !game.run.over && !game.paused) game.setPaused(true);
    FW.Sound.unlock();
    App.openModal('modal-pack');
    renderPack();
    FW.Sound.click();
  }

  function closePackModal() {
    const m = $('modal-pack'); if (m) m.hidden = true;
    const wasOpen = App._packOpen;
    App._packOpen = false;
    if (!wasOpen) return;
    const game = FW.Game;
    if (game && game.mode === 'run' && game.run && !game.run.over && game.paused) {
      if (App._packOpenedPaused) {
        const el = $('pause-pack-count'); if (el) el.textContent = App.profile.inventory.length + ' / ' + FW.PACK_CAPACITY;
        App.openModal('modal-pause');
      } else {
        game.resume();
      }
    }
    FW.Sound.click();
  }

  /* ================================================================ boot */
  function bindEvents() {
    // Static nav: top bar, brand, menu links.
    const navEls = document.querySelectorAll('[data-nav]');
    for (let i = 0; i < navEls.length; i++) {
      navEls[i].addEventListener('click', function (e) {
        e.preventDefault();
        const game = FW.Game;
        if (document.body.dataset.screen === 'game' && game && game.mode === 'run' && !game.run.over) return;
        FW.Sound.unlock(); FW.Sound.click();
        navigate(this.dataset.nav);
      });
    }

    // Deploy.
    const deploy = $('btn-deploy'); if (deploy) deploy.addEventListener('click', function () { FW.Sound.click(); startDeploy(); });

    // Sound toggle.
    const soundBtn = $('sound-toggle');
    if (soundBtn) soundBtn.addEventListener('click', function () {
      const p = App.profile; p.settings.sound = !p.settings.sound;
      FW.Sound.unlock(); FW.Sound.setEnabled(p.settings.sound);
      refreshHeader(); saveNow();
      if (p.settings.sound) FW.Sound.click();
      App.toast(p.settings.sound ? 'Sound on' : 'Sound muted', p.settings.sound ? 'good' : 'warn');
    });

    // Redeem entry points.
    const openCode = function () { openCodeModal(); };
    ['nav-redeem', 'menu-redeem', 'archive-redeem-btn'].forEach(function (id) {
      const el = $(id); if (el) el.addEventListener('click', openCode);
    });
    const codeForm = $('code-form');
    if (codeForm) codeForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = $('code-input'), fb = $('code-feedback');
      const raw = input ? input.value.trim() : '';
      if (!raw) {
        if (fb) { fb.textContent = 'Enter a clearance code to continue.'; fb.className = 'code-feedback err'; }
        shakeCodeCard(); FW.Sound.deny(); return;
      }
      if (raw.toLowerCase() === FW.SECRET_CODE) {
        redeemCode();
      } else {
        if (fb) { fb.textContent = 'Clearance denied — that code is not on the Royal ledger. Check it and try again.'; fb.className = 'code-feedback err'; }
        shakeCodeCard(); FW.Sound.codeFail();
        if (input) { input.focus(); input.select(); }
      }
    });
    const codeInput = $('code-input');
    if (codeInput) codeInput.addEventListener('input', function () {
      const fb = $('code-feedback'); if (fb && fb.classList.contains('err')) { fb.textContent = ''; fb.className = 'code-feedback'; }
    });
    const enterArchive = $('code-enter-archive');
    if (enterArchive) enterArchive.addEventListener('click', function () {
      App.closeModal('modal-code');
      navigate('archive');
      FW.Sound.click();
    });

    // Generic close buttons and backdrop dismissal for non-pause modals.
    const closers = document.querySelectorAll('[data-close]');
    for (let i = 0; i < closers.length; i++) {
      closers[i].addEventListener('click', function () {
        const id = this.dataset.close;
        if (id === 'modal-pack') closePackModal();
        else App.closeModal(id);
        FW.Sound.click();
      });
    }
    const modals = document.querySelectorAll('.modal');
    for (let i = 0; i < modals.length; i++) {
      modals[i].addEventListener('mousedown', function (e) {
        if (e.target !== this) return;
        if (this.id === 'modal-pack') closePackModal();
        else if (this.id === 'modal-code') App.closeModal('modal-code');
      });
    }
    const achClose = $('ach-banner-close');
    if (achClose) achClose.addEventListener('click', dismissAchievement);

    // Armory filters.
    const filters = document.querySelectorAll('#armory-filters .filter-btn');
    for (let i = 0; i < filters.length; i++) {
      filters[i].addEventListener('click', function () {
        App._armoryFilter = this.dataset.filter || 'all';
        FW.Sound.click();
        renderArmory();
      });
    }
    // Armory grid + detail + loadout interactions.
    const grid = $('armory-grid');
    if (grid) {
      grid.addEventListener('click', function (e) {
        const card = e.target.closest('.fw-card'); if (!card) return;
        const id = card.dataset.id;
        const btn = e.target.closest('.fw-btn');
        if (btn && !btn.disabled) { toggleEquip(id); return; }
        selectArmory(id);
      });
      grid.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const card = e.target.closest('.fw-card'); if (!card || e.target.closest('.fw-btn')) return;
        e.preventDefault(); selectArmory(card.dataset.id);
      });
    }
    const detail = $('armory-detail');
    if (detail) detail.addEventListener('click', function (e) {
      const btn = e.target.closest('#detail-equip');
      if (btn && !btn.disabled) toggleEquip(App._armorySel);
    });
    const lo = $('armory-loadout');
    if (lo) lo.addEventListener('click', function (e) {
      const slot = e.target.closest('.lo-slot.filled'); if (!slot) return;
      const idx = parseInt(slot.dataset.slotIndex, 10);
      const id = App.profile.loadout[idx]; if (id) toggleEquip(id);
    });

    // Suit lab action buttons.
    const suitRandom = $('suit-random');
    if (suitRandom) suitRandom.addEventListener('click', function () {
      const p = App.profile;
      const pr = FW.U.pick(FW.SUIT_PRESETS);
      p.suit = { primary: pr.primary, secondary: pr.secondary, visor: pr.visor, style: pr.style };
      saveNow(); FW.Sound.equip(); renderSuit(); refreshMenu();
      App.toast('Random suit: ' + pr.name, 'good');
    });
    const suitReset = $('suit-reset');
    if (suitReset) suitReset.addEventListener('click', function () {
      App.profile.suit = { primary: FW.DEFAULT_SUIT.primary, secondary: FW.DEFAULT_SUIT.secondary, visor: FW.DEFAULT_SUIT.visor, style: FW.DEFAULT_SUIT.style };
      saveNow(); FW.Sound.equip(); renderSuit(); refreshMenu();
      App.toast('Suit reset to Flare Coral.', 'good');
    });

    // Archive shelf + info actions.
    const shelf = $('archive-shelf');
    if (shelf) shelf.addEventListener('click', function (e) {
      const card = e.target.closest('[data-relic]'); if (!card) return;
      const id = card.dataset.relic;
      if (!FW.LEGENDARY_BY_ID[id] || id === App._archiveSel) return;
      App._archiveSel = id;
      FW.Sound.click();
      renderArchive();
    });
    const archInfo = $('archive-info');
    if (archInfo) archInfo.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-archive-equip]'); if (!btn) return;
      toggleEquip(btn.dataset.archiveEquip);
    });

    // Holo-Pack interactions.
    const packGrid = $('pack-grid');
    if (packGrid) packGrid.addEventListener('click', function (e) {
      const slot = e.target.closest('.pack-slot.filled'); if (!slot) return;
      const idx = parseInt(slot.dataset.index, 10);
      if (isNaN(idx)) return;
      App._packSel = idx;
      FW.Sound.click();
      renderPack();
    });
    const packDetail = $('pack-detail');
    if (packDetail) packDetail.addEventListener('click', function (e) {
      const btn = e.target.closest('#pack-scrap'); if (!btn) return;
      const got = App.scrapItemAt(App._packSel);
      if (got) {
        FW.Sound.pickup();
        App.toast('Scrapped ' + got.name + '. Slot freed.', 'good');
        renderPack();
      }
    });
    const hudPack = $('hud-pack'); if (hudPack) hudPack.addEventListener('click', function () { openPack(false); });
    const hudPause = $('hud-pause'); if (hudPause) hudPause.addEventListener('click', function () {
      if (FW.Game.mode === 'run') { FW.Sound.click(); FW.Game.pauseWithModal(); }
    });

    // Pause modal actions.
    const pauseResume = $('pause-resume');
    if (pauseResume) pauseResume.addEventListener('click', function () { resumeGame(); });
    const pausePack = $('pause-pack');
    if (pausePack) pausePack.addEventListener('click', function () { openPack(true); });
    const pauseRestart = $('pause-restart');
    if (pauseRestart) pauseRestart.addEventListener('click', function () { FW.Sound.click(); startDeploy(); });
    const pauseQuit = $('pause-quit');
    if (pauseQuit) pauseQuit.addEventListener('click', function () { exitToBase(); });

    // Keyboard.
    window.addEventListener('keydown', function (e) {
      const tag = (e.target && e.target.tagName ? e.target.tagName : '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || !!(e.target && e.target.isContentEditable);
      const codeModal = $('modal-code'), codeOpen = codeModal && !codeModal.hidden;
      if (e.code === 'Escape') {
        if (codeOpen) { App.closeModal('modal-code'); return; }
        const pack = $('modal-pack');
        if (pack && !pack.hidden) { e.preventDefault(); closePackModal(); return; }
        const pause = $('modal-pause');
        if (pause && !pause.hidden) { e.preventDefault(); resumeGame(); return; }
        if (document.body.dataset.screen === 'game' && FW.Game.mode === 'run' && FW.Game.run && !FW.Game.run.over) {
          e.preventDefault();
          FW.Game.pauseWithModal();
          FW.Sound.click();
        }
        return;
      }
      if (typing || codeOpen) return;
      const pack = $('modal-pack'), pause = $('modal-pause');
      if (e.code === 'KeyB') {
        if (pack && !pack.hidden) { e.preventDefault(); closePackModal(); return; }
        if (document.body.dataset.screen === 'game' && FW.Game.mode === 'run' && FW.Game.run && !FW.Game.run.over) {
          e.preventDefault();
          openPack(!!(pause && !pause.hidden));
          return;
        }
      }
      if (document.body.dataset.screen === 'game' && FW.Game.mode === 'run' && FW.Game.run && !FW.Game.run.over && !FW.Game.paused) {
        FW.Game.keyDown(e.code, e);
      }
    });
    window.addEventListener('keyup', function (e) {
      if (FW.Game && FW.Game.mode === 'run') FW.Game.keyUp(e.code);
    });

    // Unlock Web Audio on first gesture and flush saves when leaving.
    window.addEventListener('pointerdown', function () { FW.Sound.unlock(); }, { once: true });
    window.addEventListener('pagehide', saveNow);
    document.addEventListener('visibilitychange', function () { if (document.hidden) saveNow(); });
  }

  function resumeGame() {
    App.closeModal('modal-pause');
    FW.Game.resume();
    FW.Sound.click();
  }

  /* ================================================================ UI animation loop */
  let lastUi = 0;
  function uiLoop(now) {
    requestAnimationFrame(uiLoop);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastUi) / 1000 || 0.016));
    lastUi = now;
    const t = now / 1000;
    const screen = document.body.dataset.screen;
    if (screen === 'menu') {
      const cvs = $('hero-canvas');
      if (cvs && FW.HeroPreview && App.profile) FW.HeroPreview.draw(cvs, App.profile, t);
    } else if (screen === 'suit') {
      const cvs = $('suit-canvas');
      if (cvs && FW.HeroPreview && App.profile) FW.HeroPreview.draw(cvs, App.profile, t);
    } else if (screen === 'archive') {
      const openEl = $('archive-open');
      if (openEl && !openEl.hidden && App._archiveShow) App._archiveShow.render(dt, t);
    }
  }

  function init() {
    App.profile = loadProfile();
    const p = App.profile;
    FW.Sound.setEnabled(p.settings.sound !== false);
    refreshHeader();
    bindEvents();
    // Start game engine (sky show backdrop + canvas input).
    const canvas = $('game-canvas');
    if (canvas && FW.Game && FW.Game.init) FW.Game.init(canvas);
    navigate('menu');
    requestAnimationFrame(uiLoop);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
