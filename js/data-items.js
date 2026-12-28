/* FIREWORK-ER — collectible Holo-Pack items */
(function () {
  'use strict';
  const FW = (window.FW = window.FW || {});

  function it(id, name, rarity, glyph, color, value, desc) {
    return { id, name, rarity, glyph, color, value, desc };
  }

  FW.ITEMS = [
    /* Common — 14 */
    it('brass_button', 'Brass Tunic Button', 'common', '●', '#d9b36c', 12, 'Polished by a thousand inspections. Still missing its tunic.'),
    it('parade_glove', 'White Parade Glove', 'common', '✋', '#f2ead8', 15, 'Left hand only. The right one is holding a lit fuse somewhere.'),
    it('tangled_fuse', 'Tangled Fuse', 'common', '∿', '#c9a37c', 10, 'Every quartermaster says it is faster this way. It is not.'),
    it('spent_casing', 'Spent Rocket Casing', 'common', '▭', '#8fa8c4', 8, 'A slim cardboard tube that smells faintly of bonfire night.'),
    it('paper_wad', 'Coloured Paper Wad', 'common', '✧', '#ff8fbf', 6, 'Bright pink packing paper, rescued from the bottom of a mortar tube.'),
    it('chalk_mark', 'Chalk Range Marker', 'common', '╱', '#e8e2cc', 7, 'Used to draw the firing line. Now it is just a nice stick of chalk.'),
    it('royal_stamp', 'Royal Postage Stamp', 'common', '✉', '#e9a16f', 18, 'One crown, two rockets, and a very serious pigeon.'),
    it('mess_tin', 'Dented Mess Tin', 'common', '◒', '#aab7c8', 14, 'Contains one fork and the faint memory of treacle pudding.'),
    it('wool_bobble', 'Bearskin Bobble', 'common', '●', '#d8344a', 11, 'A red pompom that fell off a ceremonial hat during the changing of the guard.'),
    it('sparkler_stub', 'Sparkler Stub', 'common', '✳', '#cfd6df', 9, 'Barely a finger long, but it still has one good fizz left in it.'),
    it('fuse_clip', 'Brass Fuse Clip', 'common', '⌘', '#e0b25c', 16, 'Clips a fuse to a launcher. Also clips fingers if you are careless.'),
    it('regimental_coin', 'Regimental Coin', 'common', '◉', '#d8b25f', 22, 'Heads: the Crown. Tails: also the Crown. The Corps is not big on ambiguity.'),
    it('cracked_lens', 'Cracked Visor Lens', 'common', '◈', '#86e5f2', 13, 'A spare visor pane with a spectacular starburst crack.'),
    it('tea_token', 'Gala Tea Token', 'common', '☕', '#e2bc7a', 12, 'Redeemable for one cup of tea and a biscuit of unclear origin.'),

    /* Rare — 12 */
    it('epaulette', 'Gilded Epaulette', 'rare', '❖', '#ffd257', 60, 'Heavy gold shoulder fringe, issued only to those who look excellent under fireworks.'),
    it('holo_cell', 'Holo-Pack Power Cell', 'rare', '⬢', '#3cf6ff', 75, 'A humming cyan cell that keeps the Holo-Pack projecting at full capacity.'),
    it('whistle', 'Bosun\'s Whistle', 'rare', '♪', '#cfd8e6', 55, 'One shrill note means parade. Two means retreat. Three means someone lit the wrong thing.'),
    it('compass', 'Pyro Range Compass', 'rare', '✜', '#ffb54d', 65, 'Its needle does not point north. It points toward whatever is about to explode.'),
    it('royal_seal', 'Wax Royal Seal', 'rare', '✹', '#e54b5f', 70, 'An unbroken crimson seal stamped with the firework crest. Do not ask what it sealed.'),
    it('colouring_flare', 'Colouring Flare Tube', 'rare', '✎', '#ff6ad5', 58, 'Leaves a bright neon streak on anything it touches. Mostly used on paperwork.'),
    it('medal_minor', 'Medal of Minor Merit', 'rare', '✪', '#ffd257', 80, 'Awarded for distinguished service in the vicinity of the snack table.'),
    it('signal_flag', 'Signal Flag Pair', 'rare', '⚑', '#ff5a5a', 62, 'Two little flags that mean "look over there" and "no, not there".'),
    it('brass_shell', 'Engraved Brass Shell', 'rare', '✷', '#e7b85a', 68, 'A mortar shell casing engraved with the entire royal family tree. It is very small writing.'),
    it('silver_fuse', 'Silver Quick-Fuse', 'rare', '⌁', '#d7e3f2', 72, 'Burns three times faster than regulation. The regulations are still catching up.'),
    it('clockwork_spark', 'Clockwork Spark', 'rare', '⚙', '#c8a36a', 85, 'A tiny brass gear that turns by itself whenever a firework goes off nearby.'),
    it('porcelain_rocket', 'Porcelain Mini Rocket', 'rare', '➤', '#8fe7ff', 78, 'A palm-sized decorative rocket. Painted, glazed, and surprisingly pointy.'),

    /* Epic — 9 */
    it('crown_jewel', 'Crown Jewel Replica', 'epic', '♛', '#ff5fd2', 180, 'A dazzling fake ruby from the royal treasury gift shop. Allegedly a fake.'),
    it('crimson_cape', 'Crimson Cape Clasp', 'epic', '✚', '#ff4055', 200, 'The clasp of a ceremonial cape worn by the first firework colonel.'),
    it('star_compass', 'Star-Chart Compass', 'epic', '✵', '#b48cff', 210, 'Opens to reveal a sky map that shows fireworks before they are launched.'),
    it('holo_core', 'Holo-Pack Lattice Core', 'epic', '❂', '#3cf6ff', 230, 'The luminous heart of an experimental Holo-Pack. It stores light like other packs store socks.'),
    it('dragon_scale', 'Golden Dragon Scale', 'epic', '◘', '#ffc84a', 220, 'Shed during a Lunar New Year display. Still warm to the touch.'),
    it('firebird_feather', 'Firebird Feather', 'epic', '❋', '#ff8a3c', 240, 'A curling feather of orange flame that never quite burns out.'),
    it('midnight_rose', 'Midnight Rose', 'epic', '✿', '#8a7dff', 195, 'A glass rose with a tiny galaxy caught in its centre.'),
    it('thunder_marble', 'Bottled Thunder Marble', 'epic', '◍', '#ffe35a', 205, 'Shake gently and it rumbles. Shake firmly and the Archive sends you a bill.'),
    it('royal_blueprint', 'Lost Firework Blueprint', 'epic', '▤', '#5aa8ff', 250, 'Plans for a shell that was never built. The margins are full of very excited notes.'),

    /* Royal — 5 */
    it('sovereign_medal', 'Sovereign\'s Sun Medal', 'royal', '☀', '#ffd257', 520, 'The highest honour a pyrotechnic marine can carry. It glows when the bearer is brave or near a good bakery.'),
    it('hescruluf_sigil', 'Hescruluf Sigil', 'royal', '♚', '#ff48d2', 600, 'A royal cipher in gold and magenta. The vault itself seems to hum when you hold it.'),
    it('orb_of_embers', 'Orb of First Embers', 'royal', '◉', '#ff7a2e', 640, 'A glass sphere holding the very first spark ever struck at a Royal Gala.'),
    it('gala_invite', 'Golden Gala Invitation', 'royal', '✉', '#ffe08a', 580, 'An invitation to the Thousandth Gala, signed by Hescruluf. The date line is blank.'),
    it('phoenix_egg', 'Miniature Phoenix Egg', 'royal', '◓', '#ff5a3c', 700, 'Warm, speckled with gold, and absolutely not a fire hazard. Probably.')
  ];

  FW.ITEM_BY_ID = {};
  for (let i = 0; i < FW.ITEMS.length; i++) FW.ITEM_BY_ID[FW.ITEMS[i].id] = FW.ITEMS[i];

  FW.ITEM_RARITY = {
    common: { name: 'Common', color: '#b9c7dc', weight: 54 },
    rare: { name: 'Rare', color: '#54b6ff', weight: 29 },
    epic: { name: 'Epic', color: '#c98aff', weight: 13 },
    royal: { name: 'Royal', color: '#ffd257', weight: 4 }
  };

  FW.ITEMS_BY_RARITY = { common: [], rare: [], epic: [], royal: [] };
  for (let i = 0; i < FW.ITEMS.length; i++) FW.ITEMS_BY_RARITY[FW.ITEMS[i].rarity].push(FW.ITEMS[i]);

  /* Weighted random item. royalBoost (0..1) shifts the odds toward rarer finds. */
  FW.rollItem = function (royalBoost) {
    const boost = royalBoost || 0;
    const table = ['common', 'rare', 'epic', 'royal'];
    const weights = [54, 29, 13, 4];
    weights[0] *= Math.max(0.25, 1 - boost * 0.55);
    weights[3] *= 1 + boost * 2.8;
    weights[2] *= 1 + boost * 0.9;
    let total = 0;
    for (let i = 0; i < weights.length; i++) total += weights[i];
    let r = Math.random() * total;
    let rarity = 'common';
    for (let i = 0; i < table.length; i++) {
      r -= weights[i];
      if (r <= 0) { rarity = table[i]; break; }
    }
    const pool = FW.ITEMS_BY_RARITY[rarity];
    return pool[Math.floor(Math.random() * pool.length)];
  };
})();
