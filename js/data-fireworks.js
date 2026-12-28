/* FIREWORK-ER — firework arsenal (starter + achievement rewards) */
(function () {
  'use strict';
  const FW = (window.FW = window.FW || {});
  const S = { type: 'start' };
  const A = (id) => ({ type: 'achievement', id: id });

  function mk(id, name, rarity, category, behavior, icon, colors, unlock, stats, desc) {
    return {
      id, name, rarity, category, behavior, icon, colors, unlock, stats, desc,
      aerial: ['rocket', 'fan', 'spiral', 'mortar', 'cluster', 'ring', 'storm', 'candle'].indexOf(behavior) >= 0
    };
  }

  FW.FIREWORKS = [
    /* ------------------------------------------------ Starter kit (8) */
    mk('peony_rocket', 'Peony Rocket', 'standard', 'Aerial', 'rocket', '✿',
      ['#ff4f9a', '#ffd15c', '#fff2c4'], S,
      { dmg: 30, radius: 92, cd: 0.42, mag: 6, reload: 1.25, speed: 780, maxDist: 520, burst: 40, style: 'peony' },
      'The parade-ground classic. A tidy pink-and-gold bloom with a reliable punch.'),

    mk('golden_fountain', 'Golden Fountain', 'standard', 'Ground', 'fountain', '♨',
      ['#ffd15c', '#ff9a2e', '#fff2c4'], S,
      { dmg: 9, radius: 60, range: 195, cone: 0.72, cd: 0.075, mag: 36, reload: 1.5, burst: 2 },
      'A cone of roaring gold sparks. Get close, hold the trigger, and let it rain.'),

    mk('roman_candle', 'Roman Candle', 'standard', 'Aerial', 'candle', '┃',
      ['#ff5a3c', '#ffe14a', '#fff4d6'], S,
      { dmg: 13, radius: 40, cd: 0.18, mag: 8, reload: 1.4, speed: 1020, maxDist: 640, burst: 14, style: 'peony' },
      'Rapid-fire comets on a straight line. Precision spark-throwing at its finest.'),

    mk('sergeant_sparkler', 'Sergeant Sparkler', 'standard', 'Close', 'sparkler', '✦',
      ['#fff4b8', '#ffe14a', '#8df7ff'], S,
      { dmg: 7, radius: 46, range: 122, cone: 1.15, cd: 0.045, mag: 70, reload: 1.3, burst: 2 },
      'A blinding close-quarters shower. Short reach, blistering cadence.'),

    mk('cherry_bomb', 'Cherry Bomb', 'standard', 'Ordnance', 'bomb', '●',
      ['#ff335f', '#ffb13c', '#ffe7d1'], S,
      { dmg: 55, radius: 128, cd: 0.62, mag: 3, reload: 1.9, fuse: 0.62, minRange: 96, maxRange: 500, burst: 48, style: 'peony' },
      'A lobbed mortar bomb with a short fuse. Aim for the middle of the mess.'),

    mk('catherine_wheel', 'Catherine Wheel', 'standard', 'Ground', 'wheel', '✺',
      ['#ff9a2e', '#3cf6ff', '#fff2c4'], S,
      { dmg: 13, radius: 148, cd: 1.25, mag: 2, reload: 2.9, duration: 5.5, tick: 0.25, burst: 6 },
      'A spinning ground wheel that shreds anything foolish enough to stand nearby.'),

    mk('crackle_cake', 'Crackle Cake', 'standard', 'Barrage', 'fan', '⁂',
      ['#b06bff', '#ffd15c', '#ff6bcb'], S,
      { dmg: 18, radius: 58, cd: 0.55, mag: 5, reload: 1.8, count: 5, spread: 0.72, speed: 720, maxDist: 470, burst: 18, style: 'peony' },
      'A five-shot fan that turns a doorway into a wall of crackling colour.'),

    mk('whistle_rocket', 'Whistling Rocket', 'standard', 'Aerial', 'rocket', '➤',
      ['#3cf6ff', '#fff7e8', '#6e8cff'], S,
      { dmg: 34, radius: 78, cd: 0.5, mag: 4, reload: 1.55, speed: 1080, maxDist: 700, burst: 32, style: 'ring' },
      'Fast, flat and loud. The whistle arrives a moment before the ring of stars.'),

    /* ------------------------------------------------ First Light (3) */
    mk('sky_serpent', 'Sky Serpent', 'rare', 'Aerial', 'spiral', '∿',
      ['#35f2b3', '#3cf6ff', '#ffe14a'], A('first_light'),
      { dmg: 22, radius: 64, cd: 0.7, mag: 3, reload: 1.9, count: 5, curve: 2.5, speed: 760, maxDist: 520, burst: 18, style: 'peony' },
      'Five weaving rockets that corkscrew around your aim line and bite from every angle.'),

    mk('weeping_willow', 'Weeping Willow', 'rare', 'Aerial', 'mortar', '⋔',
      ['#b6ff45', '#ffd15c', '#fff2c4'], A('first_light'),
      { dmg: 48, radius: 142, cd: 0.9, mag: 2, reload: 2.0, fuse: 0.85, minRange: 130, maxRange: 610, burst: 58, style: 'willow', rings: 1 },
      'A slow golden willow whose drooping embers linger over the blast zone.'),

    mk('palm_palace', 'Palm of the Palace', 'rare', 'Aerial', 'rocket', '✵',
      ['#ffd257', '#ff6a3c', '#fff7e8'], A('first_light'),
      { dmg: 40, radius: 114, cd: 0.58, mag: 4, reload: 1.7, speed: 720, maxDist: 520, burst: 28, style: 'palm' },
      'A thick-armed palm burst in crown gold and coral. Equal parts ceremony and shrapnel.'),

    /* ------------------------------------------------ Sky High (2) */
    mk('cloudsplitter', 'Cloudsplitter', 'epic', 'Aerial', 'mortar', '☁',
      ['#6fd6ff', '#ffffff', '#a68cff'], A('sky_high'),
      { dmg: 75, radius: 186, cd: 1.05, mag: 2, reload: 2.2, fuse: 1.0, minRange: 150, maxRange: 700, burst: 78, style: 'chrysanthemum', subCount: 3, subRadius: 70, subDmg: 30 },
      'A cloud-piercing high-altitude shell that blossoms twice on the way down.'),

    mk('stratos_salvo', 'Stratos Salvo', 'rare', 'Aerial', 'fan', '⁂',
      ['#8de8ff', '#ffe14a', '#ffffff'], A('sky_high'),
      { dmg: 23, radius: 68, cd: 0.72, mag: 4, reload: 2.0, count: 7, spread: 0.96, speed: 830, maxDist: 570, burst: 20, style: 'ring' },
      'Seven high-altitude rockets in a crisp fan. Fill the sky with rings.'),

    /* ------------------------------------------------ Chain Reaction (2) */
    mk('crossette_volley', 'Crossette Volley', 'rare', 'Barrage', 'fan', '╳',
      ['#ff5a3c', '#ffd257', '#3cf6ff'], A('chain_reaction'),
      { dmg: 25, radius: 74, cd: 0.68, mag: 4, reload: 1.9, count: 5, spread: 0.82, speed: 720, maxDist: 470, burst: 14, style: 'crossette' },
      'Each star splits into four crossing comets, stitching the crowd into a net.'),

    mk('dragons_breath', "Dragon's Breath", 'epic', 'Close', 'fountain', '🜂',
      ['#ff3b2f', '#ff9a1f', '#ffe14a'], A('chain_reaction'),
      { dmg: 13, radius: 74, range: 238, cone: 0.92, cd: 0.06, mag: 42, reload: 1.7, burst: 3 },
      'A furnace of long orange sparks. The court gets very warm, very quickly.'),

    /* ------------------------------------------------ Demolition Royal (2) */
    mk('bunker_mine', 'Bunker Buster', 'rare', 'Ordnance', 'mine', '✹',
      ['#ffb13c', '#ff4f3c', '#fff2c4'], A('demolition_royal'),
      { dmg: 110, radius: 202, cd: 0.4, mag: 2, reload: 2.2, fuse: 4.5, trigger: 82, burst: 64, style: 'ring', rings: 2 },
      'Drop an armed charge at your heels. It wakes up when trouble gets close.'),

    mk('comet_trail', 'Comet Trail', 'rare', 'Aerial', 'rocket', '☄',
      ['#3cf6ff', '#ff5fd2', '#fff7e8'], A('demolition_royal'),
      { dmg: 46, radius: 92, cd: 0.46, mag: 3, reload: 1.6, speed: 920, maxDist: 610, burst: 38, style: 'palm' },
      'A streaking comet with a split cyan and magenta tail. Pinpoint, punchy, pretty.'),

    /* ------------------------------------------------ Pack Rat (2) */
    mk('starfall_mine', 'Starfall Mine', 'rare', 'Ordnance', 'mine', '✷',
      ['#ffe14a', '#b06bff', '#ffffff'], A('pack_rat'),
      { dmg: 72, radius: 188, cd: 0.45, mag: 2, reload: 2.3, fuse: 4.0, trigger: 92, burst: 52, style: 'chrysanthemum', subCount: 3, subRadius: 70, subDmg: 22 },
      'A glittering pressure mine that scatters three starfall blooms when disturbed.'),

    mk('double_happiness', 'Double Happiness', 'epic', 'Barrage', 'fan', '囍',
      ['#ff3b4f', '#ffd257', '#fff2c4'], A('pack_rat'),
      { dmg: 26, radius: 72, cd: 0.55, mag: 4, reload: 1.85, count: 8, spread: 1.16, speed: 800, maxDist: 510, burst: 20, style: 'chrysanthemum' },
      'Red-and-gold rockets in two balanced wings. Joy, doubled; cover, deleted.'),

    /* ------------------------------------------------ Full Kit (2) */
    mk('thunder_shell', 'Thunderclap Shell', 'epic', 'Ordnance', 'mortar', '↯',
      ['#ffe14a', '#8f7bff', '#ffffff'], A('full_kit'),
      { dmg: 88, radius: 196, cd: 1.1, mag: 2, reload: 2.3, fuse: 0.95, minRange: 140, maxRange: 680, burst: 64, style: 'ring', rings: 2, subCount: 4, subRadius: 82, subDmg: 25 },
      'A rolling thunderclap of violet and gold. Four follow-up peals shake the walls.'),

    mk('helix_spinner', 'Helix Spinner', 'epic', 'Aerial', 'spiral', '⊛',
      ['#ff5fd2', '#3cf6ff', '#ffe14a'], A('full_kit'),
      { dmg: 28, radius: 72, cd: 0.68, mag: 3, reload: 1.95, count: 6, curve: 3.0, speed: 780, maxDist: 540, burst: 22, style: 'ring' },
      'Six doubled-back rockets trace a double helix in hot pink and cyan.'),

    /* ------------------------------------------------ Flawless Parade (2) */
    mk('supernova_core', 'Supernova Core', 'epic', 'Ordnance', 'ring', '❂',
      ['#fff7e8', '#ffe14a', '#3cf6ff'], A('perfect_wave'),
      { dmg: 60, radius: 132, cd: 1.0, mag: 2, reload: 2.4, fuse: 0.55, minRange: 100, maxRange: 590, burst: 52, style: 'ring', rings: 2, ringCount: 8, ringRadius: 152, subDmg: 30, subRadius: 84, subStyle: 'peony' },
      'A white-hot core that detonates in a perfect crown of eight secondary blooms.'),

    mk('royal_bombard', 'Royal Bombard', 'epic', 'Aerial', 'mortar', '♜',
      ['#ff3b4f', '#ffd257', '#fff7e8'], A('perfect_wave'),
      { dmg: 82, radius: 176, cd: 0.95, mag: 2, reload: 2.15, fuse: 0.9, minRange: 140, maxRange: 660, burst: 64, style: 'palm', subCount: 2, subRadius: 88, subDmg: 32 },
      'Heavy ceremonial ordnance. A broad crimson palm with two honour-guard echoes.'),

    /* ------------------------------------------------ Pyro Master (2) */
    mk('vortex_wheel', 'Grand Vortex', 'epic', 'Ground', 'wheel', '⌾',
      ['#b06bff', '#3cf6ff', '#fff7e8'], A('pyro_master'),
      { dmg: 19, radius: 176, cd: 1.2, mag: 2, reload: 2.9, duration: 6.5, tick: 0.2, burst: 8 },
      'A towering violet pinwheel that drags a howling vortex of sparks around itself.'),

    mk('phoenix_rake', 'Phoenix Rake', 'epic', 'Barrage', 'fan', '❋',
      ['#ff7b2e', '#ff3b2f', '#ffe14a'], A('pyro_master'),
      { dmg: 27, radius: 74, cd: 0.62, mag: 4, reload: 1.95, count: 9, spread: 1.36, speed: 860, maxDist: 540, burst: 22, style: 'palm' },
      'Nine blazing feathers rake across the court in a wide fan of fire.'),

    /* ------------------------------------------------ Firestorm (3) */
    mk('aurora_shell', 'Aurora Shell', 'epic', 'Aerial', 'rocket', '≋',
      ['#35f2b3', '#3cf6ff', '#b06bff'], A('firestorm'),
      { dmg: 60, radius: 152, cd: 0.7, mag: 3, reload: 2.0, speed: 780, maxDist: 600, burst: 66, style: 'willow', rings: 2 },
      'A slow ribbon of green, cyan and violet light that hangs in the air like a curtain.'),

    mk('grand_finale', 'Grand Finale', 'epic', 'Barrage', 'storm', '✺',
      ['#ff5fd2', '#ffe14a', '#3cf6ff'], A('firestorm'),
      { dmg: 112, radius: 228, cd: 1.5, mag: 1, reload: 2.8, fuse: 1.05, minRange: 140, maxRange: 700, burst: 86, style: 'chrysanthemum', rings: 2, subCount: 5, subRadius: 100, subDmg: 36, subStyle: 'ring' },
      'One shell, five follow-up bursts, zero subtlety. The whole sky calls for an encore.'),

    mk('solar_flare', 'Solar Flare', 'epic', 'Ordnance', 'ring', '☼',
      ['#ffe14a', '#ff8a2e', '#fff7e8'], A('firestorm'),
      { dmg: 66, radius: 142, cd: 1.05, mag: 2, reload: 2.4, fuse: 0.55, minRange: 100, maxRange: 600, burst: 54, style: 'ring', rings: 2, ringCount: 10, ringRadius: 164, subDmg: 32, subRadius: 82, subStyle: 'palm' },
      'A ten-pointed flare in white-gold and ember orange. Sunscreen is not included.'),

    /* ------------------------------------------------ Vault Keeper (2) */
    mk('jubilee_crown', 'Jubilee Crown', 'epic', 'Barrage', 'fan', '♛',
      ['#ff48d2', '#ffd257', '#3cf6ff'], A('vault_keeper'),
      { dmg: 29, radius: 76, cd: 0.58, mag: 4, reload: 1.9, count: 10, spread: 1.5, speed: 880, maxDist: 560, burst: 24, style: 'peony' },
      'Ten ruby-and-cyan rockets fit for a jubilee. A full fan of royal confetti.'),

    mk('sovereign_salute', 'Sovereign Salute', 'epic', 'Aerial', 'mortar', '♕',
      ['#b06bff', '#ffd257', '#fff7e8'], A('vault_keeper'),
      { dmg: 90, radius: 190, cd: 0.9, mag: 2, reload: 2.1, fuse: 0.85, minRange: 140, maxRange: 700, burst: 74, style: 'ring', rings: 2, subCount: 3, subRadius: 92, subDmg: 32, subStyle: 'chrysanthemum' },
      'A twenty-one gun salute distilled into a single violet-and-gold mortar shell.')
  ];
})();
