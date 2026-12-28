/* FIREWORK-ER — legendary archive fireworks and shared firework helpers */
(function () {
  'use strict';
  const FW = (window.FW = window.FW || {});
  const C = { type: 'code' };

  function legend(id, name, element, icon, colors, stats, desc, lore, seal) {
    return {
      id, name, rarity: 'legendary', category: 'Legend', behavior: stats.behavior, icon, colors,
      unlock: C, stats, desc, lore, element, seal, aerial: true, legendary: true
    };
  }

  FW.LEGENDARY = [
    legend('hescrulufs_crown', "Hescruluf's Crown", 'Sovereign Fire', '♛',
      ['#ffd257', '#ff48d2', '#3cf6ff'],
      { behavior: 'storm', dmg: 135, radius: 250, cd: 1.35, mag: 2, reload: 2.5, fuse: 1.0, minRange: 140, maxRange: 740, burst: 104, style: 'chrysanthemum', rings: 3, ringCount: 8, ringRadius: 185, subCount: 8, subRadius: 106, subDmg: 42, subStyle: 'ring' },
      'The sealed crown jewel of the Corps. One shell writes a kingdom across the night sky.',
      'Forged by the founder of the Royal Pyrotechnic Marines, Hescruluf, for the first Gala of a Thousand Fires. Every colour in the royal standard burns inside a single casing — and every shell is said to land exactly where courage is needed.',
      'Crown Jewel · First Edition'),

    legend('emerald_eclipse', 'Emerald Eclipse', 'Verdant Cosmos', '☾',
      ['#35f2b3', '#0fd18a', '#ffd257'],
      { behavior: 'ring', dmg: 80, radius: 160, cd: 1.1, mag: 2, reload: 2.5, fuse: 0.52, minRange: 100, maxRange: 640, burst: 62, style: 'ring', rings: 3, ringCount: 12, ringRadius: 188, subDmg: 42, subRadius: 88, subStyle: 'ring' },
      'A dark-green ring of twelve jade stars that eclipses everything inside its orbit.',
      'The court astronomers charted this shell as a comet, until it stopped in mid-heaven and swallowed the moon. What fell back to earth was pure green light. Only one shelling remains, kept under glass in the Archive.',
      'Celestial Phenomenon · 1842'),

    legend('astral_menagerie', 'Astral Menagerie', 'Wild Constellations', '❋',
      ['#3cf6ff', '#ff5fd2', '#ffd257', '#b06bff'],
      { behavior: 'spiral', dmg: 38, radius: 90, cd: 0.68, mag: 4, reload: 2.1, count: 8, curve: 2.8, speed: 830, maxDist: 610, burst: 30, style: 'peony' },
      'Eight corkscrewing comets in four colours, each one chasing the tail of the last.',
      'The old pyrotechnicians swore the rockets were alive: serpents, phoenixes, stags and whales woven from star-stuff. Watch the sky long enough and you will pick out the shapes. Look away and they have already moved.',
      'Living Sky · Lost Menagerie'),

    legend('royal_apotheosis', 'Royal Apotheosis', 'Crimson Ascendant', '♜',
      ['#ff3b4f', '#ffd257', '#fff7e8'],
      { behavior: 'mortar', dmg: 105, radius: 218, cd: 1.15, mag: 2, reload: 2.4, fuse: 1.0, minRange: 140, maxRange: 760, burst: 92, style: 'palm', rings: 2, subCount: 6, subRadius: 102, subDmg: 38, subStyle: 'willow' },
      'A crimson-and-gold palm whose six trailing echoes crown the original explosion.',
      'Reserved for the coronation of a monarch. The shell is loaded with six lesser crowns, each timed to bloom a heartbeat after the first — a procession of light, ascending. It has never been fired in anger. Until tonight.',
      'Coronation Grade · Absolute'),

    legend('timekeepers_bloom', 'Timekeeper\'s Bloom', 'Chronal Garden', '⌾',
      ['#36f1d0', '#b06bff', '#ffd257'],
      { behavior: 'ring', dmg: 72, radius: 152, cd: 1.05, mag: 2, reload: 2.4, fuse: 0.55, minRange: 100, maxRange: 640, burst: 62, style: 'chrysanthemum', rings: 3, ringCount: 10, ringRadius: 176, subDmg: 36, subRadius: 86, subStyle: 'willow' },
      'A teal-and-violet flower that opens in ten petals, each petal a second long.',
      'The Royal Horologist built this shell to trap one perfect moment inside a bloom. The moment was never specified. Those who watch it closely report seeing their own happiest Gala replaying in every falling spark.',
      'Horological Marvel · Singular'),

    legend('the_last_firework', 'The Last Firework', 'Final Light', '✺',
      ['#fff7e8', '#ffd257', '#ff5a3c', '#3cf6ff'],
      { behavior: 'storm', dmg: 170, radius: 286, cd: 1.7, mag: 1, reload: 2.9, fuse: 1.1, minRange: 140, maxRange: 780, burst: 122, style: 'willow', rings: 3, ringCount: 10, ringRadius: 220, subCount: 10, subRadius: 116, subDmg: 50, subStyle: 'ring' },
      'A white-gold supernova with ten orbiting echoes. The Archive\'s final entry — and its brightest.',
      'Only three were ever made. Two were fired at the ends of ages. The last waits in the Archive for the night when everything else has failed. It does not merely explode; for one breath it makes the whole world forget it was ever dark.',
      'Final Entry · The Last Light')
  ];

  // Keep the six legends inside the main firework list.
  for (let i = 0; i < FW.LEGENDARY.length; i++) FW.FIREWORKS.push(FW.LEGENDARY[i]);

  FW.FW_BY_ID = {};
  for (let i = 0; i < FW.FIREWORKS.length; i++) FW.FW_BY_ID[FW.FIREWORKS[i].id] = FW.FIREWORKS[i];

  FW.LEGENDARY_BY_ID = {};
  for (let i = 0; i < FW.LEGENDARY.length; i++) FW.LEGENDARY_BY_ID[FW.LEGENDARY[i].id] = FW.LEGENDARY[i];

  FW.RARITY = {
    standard: { name: 'Standard', color: '#b9c7dc', glow: '#9fb3d1' },
    rare: { name: 'Rare', color: '#54b6ff', glow: '#54b6ff' },
    epic: { name: 'Epic', color: '#c98aff', glow: '#b06bff' },
    legendary: { name: 'Legendary', color: '#ffd257', glow: '#ffd257' }
  };

  FW.DEFAULT_LOADOUT = [
    'peony_rocket', 'golden_fountain', 'roman_candle', 'cherry_bomb', 'catherine_wheel', 'crackle_cake'
  ];

  FW.isUnlocked = function (fw, profile) {
    if (!fw) return false;
    if (fw.unlock.type === 'start') return true;
    if (fw.unlock.type === 'achievement') return !!(profile && profile.achievements && profile.achievements[fw.unlock.id]);
    if (fw.unlock.type === 'code') return !!(profile && profile.archiveUnlocked);
    return false;
  };

  FW.fwRatings = function (fw) {
    const s = fw.stats;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const mult = s.count ? Math.min(s.count, 6) * 0.55 : 1;
    const rawPower = s.dmg * mult;
    const power = clamp(Math.round(Math.sqrt(rawPower) * 9.2), 12, 100);
    const blastR = s.radius || 60;
    const blast = clamp(Math.round(Math.sqrt(blastR) * 7.3), 15, 100);
    const cadence = clamp(Math.round(8 + 58 / (s.cd + 0.09) + (s.count ? 5 : 0)), 15, 100);
    const reload = clamp(Math.round(104 - (s.reload || 2) * 23 + Math.log2(s.mag || 1) * 5), 15, 100);
    return { power, blast, cadence, reload };
  };

  FW.BEHAVIOR_LABEL = {
    rocket: 'Rocket Shell', candle: 'Rapid Comet', fountain: 'Spark Fountain', sparkler: 'Close Sparkler',
    fan: 'Rocket Fan', bomb: 'Lobbed Bomb', mortar: 'Lobbed Mortar', wheel: 'Ground Wheel',
    mine: 'Proximity Mine', cluster: 'Cluster Shell', ring: 'Ring Burst', spiral: 'Curving Rockets', storm: 'Grand Barrage'
  };
})();
