/* FIREWORK-ER — shared constants, suit palette and presets */
(function () {
  'use strict';
  const FW = (window.FW = window.FW || {});

  FW.SECRET_CODE = 'hescruluf';
  FW.PACK_CAPACITY = 50;
  FW.LOADOUT_SIZE = 6;
  FW.TOTAL_WAVES = 10;

  FW.SUIT_PRIMARY = [
    { id: 'coral', name: 'Flare Coral', hex: '#ff5a3c' },
    { id: 'tangerine', name: 'Tangerine Pop', hex: '#ff9a1f' },
    { id: 'lemon', name: 'Lemon Volt', hex: '#ffe04a' },
    { id: 'lime', name: 'Acid Lime', hex: '#9dff3c' },
    { id: 'mint', name: 'Gala Mint', hex: '#2ff2b1' },
    { id: 'cyan', name: 'Electric Cyan', hex: '#25e2ff' },
    { id: 'cobalt', name: 'Royal Cobalt', hex: '#3d7bff' },
    { id: 'violet', name: 'Ultra Violet', hex: '#9a6bff' },
    { id: 'magenta', name: 'Hot Magenta', hex: '#ff48d2' },
    { id: 'rose', name: 'Candy Rose', hex: '#ff7fa6' },
    { id: 'ivory', name: 'Ceremonial Ivory', hex: '#f7f0dd' }
  ];

  FW.SUIT_SECONDARY = [
    { id: 'gold', name: 'Crown Gold', hex: '#ffd257' },
    { id: 'white', name: 'Porcelain White', hex: '#fff7e8' },
    { id: 'navy', name: 'Midnight Navy', hex: '#1c2c58' },
    { id: 'ink', name: 'Powder Ink', hex: '#2c3350' },
    { id: 'cyan', name: 'Signal Cyan', hex: '#2ee6ff' },
    { id: 'pink', name: 'Flare Pink', hex: '#ff69c9' },
    { id: 'lime', name: 'Neon Lime', hex: '#b8ff45' },
    { id: 'orange', name: 'Rocket Orange', hex: '#ff7b2e' }
  ];

  FW.SUIT_VISOR = [
    { id: 'cyan', name: 'Ion Cyan', hex: '#3cf6ff' },
    { id: 'gold', name: 'Solar Gold', hex: '#ffe35a' },
    { id: 'magenta', name: 'Laser Magenta', hex: '#ff4bd0' },
    { id: 'lime', name: 'Toxic Lime', hex: '#adff4a' },
    { id: 'orange', name: 'Ember Orange', hex: '#ff8a3c' },
    { id: 'violet', name: 'Dream Violet', hex: '#b48cff' }
  ];

  FW.SUIT_STYLES = [
    { id: 'bicorne', name: 'Royal Bicorne', desc: 'A gold-edged ceremonial bicorne with a signal plume.' },
    { id: 'beret', name: 'Gala Beret', desc: 'A tilted parade beret with a crowned fuse badge.' },
    { id: 'helm', name: 'Siege Helm', desc: 'A crested shock-helmet built for the front line.' },
    { id: 'crown', name: 'Crown Guard', desc: 'A jewelled parade crown worn over the visor rig.' }
  ];

  FW.SUIT_PRESETS = [
    { name: 'Flare Coral', primary: 'coral', secondary: 'gold', visor: 'cyan', style: 'bicorne' },
    { name: 'Acid Parade', primary: 'lime', secondary: 'ink', visor: 'magenta', style: 'beret' },
    { name: 'Ultra Cobalt', primary: 'cobalt', secondary: 'white', visor: 'gold', style: 'helm' },
    { name: 'Bubblegum', primary: 'magenta', secondary: 'cyan', visor: 'lime', style: 'crown' },
    { name: 'Solar Royale', primary: 'lemon', secondary: 'navy', visor: 'orange', style: 'bicorne' },
    { name: 'Arctic Pop', primary: 'cyan', secondary: 'pink', visor: 'violet', style: 'beret' }
  ];

  FW.DEFAULT_SUIT = { primary: 'coral', secondary: 'gold', visor: 'cyan', style: 'bicorne' };

  FW.findSuit = function (list, id) {
    for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  };

  FW.resolveSuit = function (suit) {
    const s = suit || FW.DEFAULT_SUIT;
    const p = FW.findSuit(FW.SUIT_PRIMARY, s.primary);
    const sec = FW.findSuit(FW.SUIT_SECONDARY, s.secondary);
    const v = FW.findSuit(FW.SUIT_VISOR, s.visor);
    const st = FW.findSuit(FW.SUIT_STYLES, s.style);
    return {
      primary: p.hex, primaryName: p.name, primaryId: p.id,
      secondary: sec.hex, secondaryName: sec.name, secondaryId: sec.id,
      visor: v.hex, visorName: v.name, visorId: v.id,
      style: st.id, styleName: st.name
    };
  };

  FW.suitLabel = function (suit) {
    const r = FW.resolveSuit(suit);
    return r.primaryName + ' / ' + r.styleName;
  };
})();
