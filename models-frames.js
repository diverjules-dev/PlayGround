/* Eight bespoke chassis meshes. Every frame has a completely different silhouette and hardware. */
'use strict';
const FRAME_BUILDERS = {
  wraith(m) {
    // needle-thin digitigrade legs, swept stealth fins, single visor slit
    for (const s of [-1, 1]) {
      box(m, s * 0.42, 1.38, -0.05, 0.3, 0.72, 0.34, 'paintLo', 0.22, 0, s * 0.08);
      box(m, s * 0.48, 0.72, 0.16, 0.24, 0.92, 0.28, 'dark', -0.26, 0, 0);
      box(m, s * 0.48, 0.1, 0.35, 0.3, 0.18, 0.9, 'paint', 0.02, 0, 0);
      box(m, s * 0.6, 1.02, -0.03, 0.2, 0.24, 0.44, 'accent', 0.22, 0, 0);
      box(m, s * 0.86, 2.9, -0.4, 0.16, 0.95, 0.42, 'accent', -0.62, -s * 0.18, -s * 0.38);
      box(m, s * 1.0, 2.62, -0.12, 0.24, 0.52, 0.48, 'paintHi', 0, 0, s * 0.18);
      box(m, s * 1.12, 2.1, 0.14, 0.2, 0.92, 0.24, 'dark', 0.1, 0, s * 0.04);
      box(m, s * 1.16, 1.58, 0.36, 0.22, 0.52, 0.24, 'paintLo', 0.35, 0, 0);
    }
    box(m, 0, 1.76, 0, 0.95, 0.3, 0.54, 'dark');
    box(m, 0, 2.18, 0, 0.82, 0.6, 0.56, 'paintLo', 0.08);
    box(m, 0, 2.64, 0.06, 1.18, 0.72, 0.68, 'paint', 0.1);
    box(m, 0, 2.7, 0.42, 0.62, 0.5, 0.14, 'paintHi', 0.1);
    box(m, 0, 3.13, 0.28, 0.5, 0.34, 0.56, 'metal', 0.12);
    box(m, 0, 3.16, 0.58, 0.38, 0.09, 0.07, 'glow');
    box(m, 0, 2.5, -0.55, 0.7, 0.72, 0.4, 'dark');
    for (const s of [-1, 1]) box(m, s * 0.4, 2.86, -0.68, 0.12, 0.82, 0.3, 'accentLo', -0.42, 0, -s * 0.2);
    box(m, 0, 2.99, 0.05, 0.12, 0.12, 0.9, 'accentLo', 0.15);
  },
  mantis(m) {
    // four reverse-jointed insect limbs, tail abdomen, twin wing blades, scythe forearms
    for (const s of [-1, 1]) {
      box(m, s * 0.48, 1.62, -0.06, 0.28, 0.56, 0.34, 'paintLo', -0.55, 0, s * 0.26);
      box(m, s * 0.72, 1.08, 0.22, 0.26, 1.0, 0.3, 'dark', -0.68, 0, -s * 0.2);
      box(m, s * 0.5, 0.5, 0.48, 0.22, 0.86, 0.26, 'paint', 0.48, 0, s * 0.06);
      box(m, s * 0.48, 0.08, 0.72, 0.26, 0.16, 0.7, 'accent', 0, 0, 0);
      box(m, s * 0.6, 0.85, -0.62, 0.18, 0.9, 0.22, 'dark2', 0.85, 0, s * 0.15);
      box(m, s * 0.86, 1.5, -0.32, 0.26, 0.42, 0.4, 'accent', 0, 0, s * 0.2);
      box(m, s * 1.0, 1.35, 0.36, 0.2, 0.24, 0.78, 'paintHi', 0.15, s * 0.25, 0);
      box(m, s * 0.95, 2.68, -0.52, 0.14, 1.22, 0.56, 'accent', -0.42, -s * 0.32, -s * 0.28);
      box(m, s * 0.96, 2.9, 0.32, 0.16, 0.68, 0.96, 'paintHi', 0.72, -s * 0.25, 0);
      box(m, s * 1.14, 2.42, 0.12, 0.22, 0.9, 0.26, 'paint', 0.28, 0, 0);
    }
    box(m, 0, 1.9, -0.28, 0.72, 0.4, 0.95, 'dark', -0.55);
    box(m, 0, 1.62, -0.88, 0.56, 0.42, 0.72, 'paintLo', -0.75);
    box(m, 0, 1.28, -1.32, 0.34, 0.3, 0.62, 'accent', -0.9);
    box(m, 0, 2.36, 0.06, 1.0, 0.86, 0.64, 'paint', 0.24);
    box(m, 0, 2.56, 0.42, 0.52, 0.5, 0.14, 'accent', 0.2);
    box(m, 0, 3.0, 0.3, 0.42, 0.4, 0.55, 'metal', 0.3);
    box(m, 0, 3.05, 0.59, 0.3, 0.1, 0.03, 'glow');
    for (const s of [-1, 1]) {
      box(m, s * 0.2, 3.42, 0.12, 0.06, 0.66, 0.06, 'metal', 0.3, 0, s * 0.22);
      box(m, s * 0.28, 3.76, 0.02, 0.08, 0.08, 0.08, 'glow');
    }
  },
  nomad(m) {
    // lanky recon walker with a rotating radar dish and whip antenna
    for (const s of [-1, 1]) {
      box(m, s * 0.42, 1.25, 0.0, 0.3, 0.86, 0.36, 'paintLo', 0.06, 0, s * 0.04);
      box(m, s * 0.46, 0.62, 0.12, 0.26, 0.9, 0.3, 'paint', -0.12);
      box(m, s * 0.5, 0.64, 0.34, 0.14, 0.46, 0.14, 'accent', -0.12);
      box(m, s * 0.48, 0.12, 0.28, 0.34, 0.2, 0.94, 'dark');
      box(m, s * 0.56, 1.14, 0.2, 0.16, 0.2, 0.14, 'glow');
      box(m, s * 0.88, 2.82, 0.02, 0.38, 0.34, 0.58, 'paintLo', 0, 0, s * 0.15);
      box(m, s * 1.04, 2.28, 0.14, 0.24, 0.82, 0.3, 'dark', 0.25);
      box(m, s * 1.08, 1.74, 0.4, 0.22, 0.46, 0.24, 'paint', 0.35);
    }
    box(m, 0, 1.76, 0, 0.9, 0.26, 0.58, 'dark');
    box(m, 0, 2.1, 0, 0.7, 0.48, 0.5, 'paintLo');
    box(m, 0, 2.58, 0.02, 1.24, 0.86, 0.76, 'paint');
    box(m, 0, 2.64, 0.45, 0.84, 0.52, 0.14, 'paintHi');
    box(m, 0, 3.13, 0.18, 0.54, 0.4, 0.58, 'metal');
    box(m, 0, 3.14, 0.49, 0.42, 0.12, 0.04, 'glow');
    box(m, 0, 2.62, -0.55, 0.86, 0.9, 0.46, 'dark');
    box(m, 0, 3.03, -0.7, 0.58, 0.22, 0.34, 'accent');
    cyl(m, 0.3, 3.72, -0.66, 0.34, 0.1, 'metal', { rx: 1.05 });
    cyl(m, 0.3, 3.62, -0.58, 0.26, 0.12, 'accentLo', { rx: 1.05 });
    cyl(m, 0.3, 3.58, -0.56, 0.04, 0.36, 'glow', { rx: 1.05 });
    cyl(m, -0.35, 3.9, -0.55, 0.035, 1.5, 'metal');
    sph(m, -0.35, 4.66, -0.55, 0.08, 'glow');
    box(m, 0.34, 2.93, -0.36, 0.3, 0.5, 0.12, 'accentLo', -0.3);
  },
  ravager(m) {
    // hunched pit-fighter: huge fists, spiked back, tiny armored head
    for (const s of [-1, 1]) {
      box(m, s * 0.5, 1.12, -0.08, 0.46, 0.86, 0.56, 'paintLo', 0.22, 0, s * 0.1);
      box(m, s * 0.58, 0.46, 0.12, 0.42, 0.64, 0.5, 'paint', -0.14);
      box(m, s * 0.6, 0.14, 0.24, 0.56, 0.26, 0.95, 'dark');
      box(m, s * 0.58, 0.74, 0.42, 0.5, 0.2, 0.22, 'accent');
    }
    box(m, 0, 1.58, 0, 1.24, 0.42, 0.76, 'dark');
    box(m, 0, 2.28, 0.16, 1.5, 1.02, 1.08, 'paint', 0.18);
    box(m, 0, 2.45, 0.72, 1.02, 0.64, 0.2, 'paintHi', 0.18);
    box(m, 0, 2.92, 0.42, 0.5, 0.34, 0.5, 'metal', 0.25);
    box(m, 0, 2.95, 0.7, 0.34, 0.1, 0.04, 'glow');
    for (const s of [-1, 1]) {
      box(m, s * 1.06, 2.9, 0.12, 0.74, 0.62, 0.9, 'paintHi', 0, 0, s * 0.12);
      box(m, s * 1.28, 3.34, -0.02, 0.2, 0.56, 0.62, 'accent', 0, 0, s * 0.35);
      box(m, s * 1.34, 2.28, 0.28, 0.52, 0.92, 0.58, 'paint', 0.32, 0, -s * 0.2);
      box(m, s * 1.46, 1.58, 0.64, 0.68, 0.64, 0.66, 'dark', 0.18, 0, 0);
      box(m, s * 1.62, 1.62, 0.86, 0.24, 0.48, 0.24, 'metal');
      box(m, s * 0.56, 2.8, -0.68, 0.26, 0.92, 0.32, 'accent', -0.42, 0, -s * 0.35);
    }
    box(m, 0, 2.62, -0.52, 1.1, 0.86, 0.46, 'dark');
  },
  vanguard(m) {
    // balanced humanoid assault frame, layered chest plate and shoulder guards
    for (const s of [-1, 1]) {
      box(m, s * 0.46, 1.16, 0, 0.42, 0.86, 0.52, 'paintLo', 0.05, 0, s * 0.04);
      box(m, s * 0.5, 0.52, 0.04, 0.42, 0.78, 0.5, 'paint');
      box(m, s * 0.5, 0.16, 0.14, 0.5, 0.28, 0.9, 'dark');
      box(m, s * 0.5, 0.18, 0.52, 0.46, 0.24, 0.18, 'accent');
      box(m, s * 0.5, 0.82, 0.3, 0.3, 0.22, 0.14, 'accentLo');
      box(m, s * 0.98, 2.82, 0.02, 0.56, 0.54, 0.76, 'paintHi', 0, 0, s * 0.14);
      box(m, s * 1.18, 2.24, 0.08, 0.32, 0.86, 0.42, 'dark', 0.18);
      box(m, s * 1.24, 1.64, 0.28, 0.36, 0.56, 0.4, 'paint', 0.24);
      box(m, s * 1.34, 2.98, 0.03, 0.16, 0.2, 0.6, 'accent');
    }
    box(m, 0, 1.62, 0, 1.18, 0.36, 0.72, 'dark');
    box(m, 0, 2.0, 0, 0.88, 0.46, 0.58, 'paintLo');
    box(m, 0, 2.48, 0, 1.72, 0.94, 0.94, 'paint');
    box(m, 0, 2.52, 0.5, 1.12, 0.68, 0.16, 'paintHi');
    box(m, 0, 2.5, 0.6, 0.38, 0.3, 0.06, 'accent');
    box(m, 0, 2.82, 0.52, 0.2, 0.08, 0.05, 'glow');
    box(m, 0, 3.22, 0.1, 0.62, 0.48, 0.62, 'metal');
    box(m, 0, 3.25, 0.43, 0.48, 0.13, 0.04, 'glow');
    box(m, 0, 3.32, -0.24, 0.7, 0.4, 0.4, 'dark');
    box(m, 0, 2.46, -0.54, 0.98, 0.82, 0.34, 'dark');
    box(m, 0, 2.6, -0.74, 0.65, 0.5, 0.12, 'accentLo');
    for (const s of [-1, 1]) box(m, s * 0.44, 2.18, -0.64, 0.2, 0.36, 0.3, 'metal');
  },
  aegis(m) {
    // defensive carrier: two massive tower shields, halo ring, armored skirt
    for (const s of [-1, 1]) {
      box(m, s * 0.58, 1.05, 0, 0.5, 0.86, 0.6, 'paintLo');
      box(m, s * 0.6, 0.48, 0.05, 0.54, 0.64, 0.58, 'paint');
      box(m, s * 0.6, 0.18, 0.14, 0.64, 0.34, 0.92, 'dark');
      box(m, s * 0.72, 1.56, 0.1, 0.4, 0.82, 0.16, 'paintHi', 0.12, 0, s * 0.35);
      // towershield slabs
      box(m, s * 1.7, 2.46, 0.16, 0.22, 1.9, 1.36, 'paint');
      box(m, s * 1.83, 2.52, 0.16, 0.14, 1.46, 1.02, 'accent');
      box(m, s * 1.91, 2.52, 0.16, 0.06, 0.56, 0.56, 'paintHi');
      sph(m, s * 1.96, 2.52, 0.16, 0.12, 'glow', { sz: 0.4, sy: 1 });
      for (const d of [-1, 1]) box(m, s * 1.72, 3.34, 0.16 + d * 0.52, 0.3, 0.22, 0.3, 'accentLo');
      box(m, s * 1.46, 2.4, -0.14, 0.44, 0.86, 0.44, 'dark');
    }
    for (const s of [-1, 1]) {
      box(m, s * 0.36, 1.66, 0.54, 0.5, 0.86, 0.16, 'paint', -0.18, 0, s * 0.14);
      box(m, s * 1.0, 1.72, 0.34, 0.34, 0.74, 0.36, 'paintLo', 0.15, 0, s * 0.32);
    }
    box(m, 0, 1.7, 0, 1.2, 0.42, 0.78, 'dark');
    box(m, 0, 2.38, 0, 1.74, 1.08, 1.04, 'paint');
    box(m, 0, 2.28, 0.24, 1.1, 1.18, 0.86, 'paintHi');
    box(m, 0, 2.4, 0.71, 0.76, 0.62, 0.12, 'accent');
    sph(m, 0, 2.42, 0.78, 0.16, 'glow', { sz: 0.35 });
    box(m, 0, 3.16, 0.14, 0.6, 0.44, 0.62, 'metal');
    box(m, 0, 3.19, 0.47, 0.46, 0.12, 0.04, 'glow');
    box(m, 0, 3.5, 0.02, 0.16, 0.4, 0.74, 'accent');
    tor(m, 0, 2.6, -0.68, 1.03, 0.1, 'accent', { rx: PI / 2, seg: 20, tube: 6 });
    tor(m, 0, 2.6, -0.7, 0.68, 0.05, 'glow', { rx: PI / 2, seg: 16, tube: 5 });
  },
  bulwark(m) {
    // fortress frame: oversized pauldrons, layered siege armor, twin exhaust stacks
    for (const s of [-1, 1]) {
      box(m, s * 0.62, 0.98, 0, 0.58, 0.78, 0.74, 'paintLo', 0.04);
      box(m, s * 0.68, 0.42, 0.06, 0.64, 0.64, 0.68, 'paint');
      box(m, s * 0.68, 0.15, 0.16, 0.8, 0.3, 1.08, 'dark');
      for (const d of [-1, 1]) box(m, s * 0.68, 0.15, 0.16 + d * 0.34, 0.74, 0.2, 0.26, 'accentLo');
      box(m, s * 0.9, 1.5, 0.38, 0.3, 0.72, 0.26, 'paintHi', 0.06);
      // turret-like pauldrons
      box(m, s * 1.64, 3.14, 0.02, 0.92, 0.82, 1.1, 'paint');
      box(m, s * 1.64, 3.42, 0.02, 0.98, 0.26, 1.16, 'paintHi');
      box(m, s * 1.72, 3.58, 0.26, 0.54, 0.16, 0.48, 'accent');
      box(m, s * 1.56, 2.64, 0.36, 0.64, 0.2, 0.42, 'accentLo');
      box(m, s * 1.62, 2.18, 0.18, 0.46, 0.86, 0.56, 'paintLo');
      box(m, s * 1.66, 1.56, 0.46, 0.5, 0.54, 0.5, 'dark');
      for (let i = 0; i < 3; i++) box(m, s * 1.96 - i * 0.02, 2.78 - i * 0.28, 0.56, 0.08, 0.14, 0.22, 'metal');
    }
    box(m, 0, 1.58, 0, 1.62, 0.44, 0.92, 'dark');
    box(m, 0, 2.2, 0, 2.16, 1.04, 1.14, 'paint');
    box(m, 0, 2.92, 0.02, 2.34, 0.42, 1.22, 'paintHi');
    box(m, 0, 2.36, 0.6, 1.36, 0.78, 0.2, 'paintHi');
    box(m, 0, 2.46, 0.72, 0.76, 0.42, 0.08, 'accent');
    box(m, 0, 2.46, 0.78, 0.22, 0.24, 0.04, 'glow');
    box(m, 0, 3.2, 0.16, 0.62, 0.44, 0.64, 'metal');
    box(m, 0, 3.22, 0.5, 0.44, 0.11, 0.04, 'glow');
    box(m, 0, 2.22, -0.66, 1.46, 0.92, 0.42, 'dark');
    for (const s of [-1, 1]) {
      cyl(m, s * 0.6, 3.52, -0.62, 0.16, 1.2, 'dark2');
      cyl(m, s * 0.6, 4.14, -0.62, 0.2, 0.14, 'metal');
      box(m, s * 0.6, 3.78, -0.62, 0.28, 0.08, 0.28, 'accentLo');
      box(m, s * 0.6, 4.22, -0.62, 0.1, 0.05, 0.1, 'glow');
    }
  },
  colossus(m) {
    // towering siege titan: cathedral torso, reactor heart, four-toed feet, crown of cannons
    for (const s of [-1, 1]) {
      box(m, s * 0.72, 1.05, 0, 0.7, 0.82, 0.86, 'paintLo', 0.04);
      box(m, s * 0.8, 0.48, 0.06, 0.76, 0.64, 0.82, 'paint');
      box(m, s * 0.8, 0.17, 0.18, 0.94, 0.34, 1.24, 'dark');
      for (let i = 0; i < 4; i++) box(m, s * 0.8 + (i - 1.5) * 0.22, 0.14, 0.64 + (i % 2) * 0.14, 0.18, 0.24, 0.42, 'metal');
      box(m, s * 1.06, 1.28, 0.48, 0.36, 0.86, 0.22, 'paintHi', 0.05);
      box(m, s * 1.1, 0.92, 0.62, 0.24, 0.26, 0.1, 'accent');
      // skyline shoulder bastions
      box(m, s * 1.98, 3.28, 0.0, 1.04, 1.0, 1.24, 'paint');
      box(m, s * 1.98, 3.72, 0.0, 1.12, 0.3, 1.32, 'paintHi');
      box(m, s * 2.46, 3.28, 0.0, 0.18, 0.72, 1.0, 'accent');
      box(m, s * 1.98, 3.98, 0.08, 0.56, 0.32, 0.72, 'metal');
      box(m, s * 1.98, 4.02, 0.46, 0.34, 0.16, 0.1, 'accentLo');
      box(m, s * 1.94, 2.3, 0.26, 0.66, 1.02, 0.72, 'paintLo', 0.08);
      box(m, s * 2.08, 1.64, 0.5, 0.6, 0.62, 0.62, 'dark');
      for (let i = 0; i < 3; i++) box(m, s * 2.58, 3.1 - i * 0.26, 0.1, 0.12, 0.16, 0.3, i === 1 ? 'glow' : 'metal');
    }
    box(m, 0, 1.58, 0, 2.0, 0.52, 1.08, 'dark');
    box(m, 0, 2.02, 0, 1.56, 0.62, 0.9, 'paintLo');
    box(m, 0, 2.72, 0, 2.68, 1.28, 1.3, 'paint');
    box(m, 0, 3.36, 0, 2.86, 0.36, 1.4, 'paintHi');
    box(m, 0, 2.78, 0.72, 1.44, 1.02, 0.2, 'paintHi');
    box(m, 0, 2.92, 0.85, 0.66, 0.66, 0.1, 'dark2');
    sph(m, 0, 2.9, 0.93, 0.24, 'glow', { sz: 0.36 });
    tor(m, 0, 2.9, 0.9, 0.38, 0.07, 'accent', { rx: PI / 2, seg: 14, tube: 5 });
    box(m, 0, 3.78, 0.12, 0.74, 0.44, 0.72, 'metal');
    box(m, 0, 3.8, 0.5, 0.56, 0.12, 0.04, 'glow');
    box(m, 0, 4.12, 0.08, 0.3, 0.26, 0.52, 'accent');
    box(m, 0, 2.6, -0.78, 1.9, 1.32, 0.6, 'dark');
    for (const s of [-1, 1]) {
      cyl(m, s * 0.55, 3.5, -0.8, 0.25, 1.5, 'dark2');
      cyl(m, s * 0.55, 4.28, -0.8, 0.3, 0.16, 'metal');
      box(m, s * 0.55, 3.2, -0.98, 0.36, 0.12, 0.16, 'accentLo');
      box(m, s * 0.55, 4.38, -0.8, 0.16, 0.06, 0.16, 'glow');
    }
    for (let i = -1; i <= 1; i++) box(m, i * 0.5, 3.02, -1.16, 0.22, 1.0, 0.28, i === 0 ? 'accent' : 'paintLo', 0.12);
  }
};
const _frameMeshCache = {};
function buildFrameMesh(id) {
  if (_frameMeshCache[id]) return _frameMeshCache[id];
  const m = []; (FRAME_BUILDERS[id] || FRAME_BUILDERS.vanguard)(m);
  _frameMeshCache[id] = m; return m;
}
function frameMountOffset(frame, mount, side) {
  const M = frame.mount;
  if (mount === 'shoulder') return [side * M.shX, M.shY, M.shZ];
  if (mount === 'back') return [side * M.backX, M.backY, M.backZ];
  if (mount === 'blade') return [side * (M.armX + 0.08), M.armY, M.armZ + 0.05];
  return [side * M.armX, M.armY, M.armZ];
}
