/* FIREWORK-ER — achievements, progress rules, and profile helpers */
(function () {
  'use strict';
  const FW = (window.FW = window.FW || {});

  FW.ACHIEVEMENTS = [
    {
      id: 'first_light', name: 'First Light', tier: 'Bronze', icon: '✦', goal: 15,
      desc: 'Destroy 15 targets — hostile or destructible — across your deployments.',
      stat: 'targets', unit: 'targets',
      unlocks: ['sky_serpent', 'weeping_willow', 'palm_palace']
    },
    {
      id: 'sky_high', name: 'Sky High', tier: 'Silver', icon: '☁', goal: 25,
      desc: 'Launch 25 aerial fireworks in a single deployment.',
      stat: 'maxAerialRun', unit: 'launched',
      unlocks: ['cloudsplitter', 'stratos_salvo']
    },
    {
      id: 'chain_reaction', name: 'Chain Reaction', tier: 'Silver', icon: '⚡', goal: 3,
      desc: 'Destroy 3 hostiles with a single firework blast.',
      stat: 'maxChainKill', unit: 'in one blast',
      unlocks: ['crossette_volley', 'dragons_breath']
    },
    {
      id: 'demolition_royal', name: 'Demolition Royal', tier: 'Silver', icon: '✹', goal: 30,
      desc: 'Demolish 30 crates, barrels, dummies or supply pods.',
      stat: 'propsDestroyed', unit: 'props',
      unlocks: ['bunker_mine', 'comet_trail']
    },
    {
      id: 'pack_rat', name: 'Pack Rat', tier: 'Bronze', icon: '⬢', goal: 20,
      desc: 'Carry 20 items in your Holo-Pack at once.',
      stat: 'inventory', unit: 'items',
      unlocks: ['starfall_mine', 'double_happiness']
    },
    {
      id: 'full_kit', name: 'Full Kit', tier: 'Gold', icon: '▣', goal: 50,
      desc: 'Fill all 50 slots of your Holo-Pack.',
      stat: 'inventory', unit: 'slots',
      unlocks: ['thunder_shell', 'helix_spinner']
    },
    {
      id: 'perfect_wave', name: 'Flawless Parade', tier: 'Gold', icon: '♢', goal: 1,
      desc: 'Clear an entire wave without taking a single point of damage.',
      stat: 'perfectWaves', unit: 'waves',
      unlocks: ['supernova_core', 'royal_bombard']
    },
    {
      id: 'pyro_master', name: 'Pyro Master', tier: 'Gold', icon: '♛', goal: 5,
      desc: 'Reach Wave 5 of the Royal Gala Tour.',
      stat: 'bestWave', unit: 'wave',
      unlocks: ['vortex_wheel', 'phoenix_rake']
    },
    {
      id: 'firestorm', name: 'Firestorm', tier: 'Gold', icon: '✺', goal: 15000,
      desc: 'Score 15,000 points in a single deployment.',
      stat: 'bestScore', unit: 'pts',
      unlocks: ['aurora_shell', 'grand_finale', 'solar_flare']
    },
    {
      id: 'vault_keeper', name: 'Vault Keeper', tier: 'Royal', icon: '♜', goal: 1,
      desc: 'Redeem a sealed clearance code at the Royal Terminal.',
      stat: 'vault', unit: 'code redeemed',
      unlocks: ['jubilee_crown', 'sovereign_salute']
    }
  ];

  FW.ACHIEVEMENT_BY_ID = {};
  for (let i = 0; i < FW.ACHIEVEMENTS.length; i++) FW.ACHIEVEMENT_BY_ID[FW.ACHIEVEMENTS[i].id] = FW.ACHIEVEMENTS[i];

  FW.achProgress = function (a, profile) {
    let v = 0;
    if (a.stat === 'inventory') v = profile.inventory.length;
    else if (a.stat === 'vault') v = profile.archiveUnlocked ? 1 : 0;
    else v = profile.stats[a.stat] || 0;
    return Math.max(0, Math.min(a.goal, v));
  };

  FW.achUnlocked = function (a, profile) {
    return !!(profile.achievements && profile.achievements[a.id]);
  };

  FW.createProfile = function () {
    return {
      version: 1,
      suit: { primary: FW.DEFAULT_SUIT.primary, secondary: FW.DEFAULT_SUIT.secondary, visor: FW.DEFAULT_SUIT.visor, style: FW.DEFAULT_SUIT.style },
      loadout: FW.DEFAULT_LOADOUT.slice(),
      achievements: {},
      archiveUnlocked: false,
      inventory: [],
      stats: {
        targets: 0, propsDestroyed: 0, maxAerialRun: 0, maxChainKill: 0,
        bestScore: 0, bestWave: 0, perfectWaves: 0, totalRuns: 0, totalScore: 0, itemsFound: 0
      },
      settings: { sound: true, shake: true },
      seenIntro: false
    };
  };

  /* Merge a saved profile over a fresh one so new fields always exist. */
  FW.normalizeProfile = function (saved) {
    const base = FW.createProfile();
    if (!saved || typeof saved !== 'object') return base;
    const p = Object.assign(base, saved);
    p.suit = Object.assign({}, base.suit, saved.suit || {});
    p.stats = Object.assign({}, base.stats, saved.stats || {});
    p.settings = Object.assign({}, base.settings, saved.settings || {});
    p.achievements = Object.assign({}, saved.achievements || {});
    if (!Array.isArray(p.inventory)) p.inventory = [];
    p.inventory = p.inventory.filter((id) => !!FW.ITEM_BY_ID[id]).slice(0, FW.PACK_CAPACITY);
    if (!Array.isArray(p.loadout)) p.loadout = FW.DEFAULT_LOADOUT.slice();
    // Keep only genuinely unlocked, known fireworks, at most six.
    p.loadout = p.loadout.filter((id, i, arr) => FW.FW_BY_ID[id] && FW.isUnlocked(FW.FW_BY_ID[id], p) && arr.indexOf(id) === i).slice(0, FW.LOADOUT_SIZE);
    if (!p.loadout.length) p.loadout = ['peony_rocket'];
    // If saved data claims the archive is unlocked, backfill the code achievement.
    if (p.archiveUnlocked && !p.achievements.vault_keeper) p.achievements.vault_keeper = Date.now();
    return p;
  };
})();
