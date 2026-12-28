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
    cyl(m, -0.35, 3.9, -0.55, 0.035, 1.5, 'metal', { rx: PI / 2 });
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
/* Extra hand-built greebles that give every chassis a denser, more detailed silhouette. */
const FRAME_DETAILS = {
  wraith(m) {
    for (const s of [-1, 1]) {
      sph(m, s * 0.13, 3.16, 0.61, 0.035, 'glow');
      box(m, s * 0.5, 0.66, 0.3, 0.18, 0.34, 0.2, 'metal', -0.2);
      sph(m, s * 0.52, 0.64, 0.42, 0.055, 'glow');
      cyl(m, s * 0.48, 0.34, 0.16, 0.04, 0.5, 'metal', { rx: PI / 2 });
      box(m, s * 0.62, 1.02, -0.16, 0.12, 0.36, 0.24, 'accentLo', 0.2);
      box(m, s * 1.02, 2.62, 0.16, 0.08, 0.32, 0.2, 'glow');
      blade(m, s * 0.44, 3.34, -0.56, 0.72, 0.12, 0.06, 'paintHi', { rx: 0.55, rz: s * 0.24 });
    }
    cyl(m, 0.26, 3.55, -0.42, 0.022, 0.95, 'metal', { rx: PI / 2 });
    sph(m, 0.26, 4.04, -0.42, 0.045, 'glow');
    bevelBox(m, 0, 2.03, -0.02, 0.72, 0.34, 0.5, 'dark', 0.24);
    for (let i = 0; i < 3; i++) box(m, i * 0.14 - 0.14, 2.46, -0.78, 0.08, 0.32, 0.06, 'glowLo', 0.2);
  },
  mantis(m) {
    for (const s of [-1, 1]) {
      sph(m, s * 0.13, 3.07, 0.63, 0.04, 'glow');
      sph(m, s * 0.72, 1.1, 0.24, 0.13, 'accentLo', { sz: 0.8 });
      sph(m, s * 0.5, 0.52, 0.5, 0.09, 'metal');
      cyl(m, s * 0.9, 2.32, -0.28, 0.045, 0.7, 'metal', { rx: PI / 2 });
      blade(m, s * 0.2, 3.1, 0.56, 0.46, 0.08, 0.06, 'paintHi', { rz: s * 0.5, rx: 0.5 });
      box(m, s * 0.95, 2.72, -0.62, 0.1, 0.36, 0.26, 'glowLo', 0.2);
      tor(m, s * 0.48, 0.14, 0.72, 0.16, 0.04, 'accent', { seg: 10, tube: 4 });
    }
    box(m, 0, 1.28, -1.64, 0.22, 0.18, 0.2, 'metal');
    sph(m, 0, 1.28, -1.76, 0.09, 'glow');
    for (let i = 0; i < 3; i++) box(m, 0, 1.42 - i * 0.1, -1.02 - i * 0.18, 0.4 - i * 0.06, 0.06, 0.1, 'dark2', -0.75);
  },
  nomad(m) {
    for (const s of [-1, 1]) {
      cyl(m, s * 0.46, 0.48, 0.26, 0.045, 0.58, 'metal', { rx: PI / 2 });
      sph(m, s * 0.46, 0.96, 0.32, 0.06, 'glow');
      bevelBox(m, s * 0.5, 0.68, 0.3, 0.34, 0.24, 0.24, 'accent', 0.24);
      box(m, s * 0.56, 2.94, 0.24, 0.18, 0.14, 0.28, 'dark', 0, 0, s * 0.2);
      sph(m, s * 0.62, 2.96, 0.38, 0.055, 'warm');
      bevelBox(m, s * 0.5, 2.16, -0.42, 0.24, 0.44, 0.26, 'dark', 0.25);
      box(m, s * 0.5, 2.2, -0.56, 0.12, 0.1, 0.05, 'glow');
      box(m, s * 0.5, 1.46, 0.24, 0.1, 0.24, 0.12, 'metal');
    }
    bevelBox(m, 0, 3.2, 0.02, 0.72, 0.12, 0.56, 'dark', 0.24);
    for (let i = -1; i <= 1; i++) box(m, i * 0.2, 3.24, 0.42, 0.12, 0.06, 0.05, 'glow');
    box(m, 0.35, 3.28, 0.2, 0.14, 0.2, 0.1, 'metal', 0, 0, 0.25);
    box(m, 0, 2.48, -0.86, 0.54, 0.18, 0.2, 'accentLo');
    cyl(m, 0.3, 3.78, -0.66, 0.05, 0.5, 'metal', { rx: 1.05 });
    sph(m, 0.3, 4.06, -0.54, 0.055, 'glow');
  },
  ravager(m) {
    for (const s of [-1, 1]) {
      blade(m, s * 1.62, 1.62, 1.02, 0.52, 0.18, 0.14, 'metal', { rx: 0.1, rz: s * 0.1 });
      sph(m, s * 1.72, 1.76, 0.76, 0.1, 'accentLo');
      cyl(m, s * 0.36, 3.16, -0.74, 0.085, 0.56, 'dark2', { rx: PI / 2 });
      sph(m, s * 0.36, 3.45, -0.74, 0.06, 'glow');
      tor(m, s * 0.36, 3.28, -0.74, 0.1, 0.03, 'accent', {});
      bevelBox(m, s * 0.58, 0.78, 0.42, 0.36, 0.26, 0.2, 'accent', 0.24, { rx: -0.14 });
      box(m, s * 0.3, 2.5, 0.68, 0.2, 0.08, 0.06, 'dark2');
      sph(m, s * 1.46, 2.5, 0.42, 0.07, 'glow');
      box(m, s * 0.7, 2.92, -0.86, 0.2, 0.62, 0.26, 'dark2', -0.3);
    }
    box(m, 0, 3.02, 0.74, 0.26, 0.08, 0.05, 'glow');
    for (let i = -1; i <= 1; i++) box(m, i * 0.2, 3.35, 0.48, 0.1, 0.12, 0.1, i === 0 ? 'glow' : 'metal');
    sph(m, 0, 2.96, -0.86, 0.16, 'metal');
  },
  vanguard(m) {
    for (const s of [-1, 1]) {
      bevelBox(m, s * 0.5, 0.86, 0.33, 0.38, 0.26, 0.24, 'accent', 0.26);
      cyl(m, s * 0.5, 0.36, -0.14, 0.045, 0.54, 'metal', { rx: PI / 2 });
      sph(m, s * 1.16, 3.02, 0.34, 0.06, 'glow');
      box(m, s * 1.3, 2.7, -0.06, 0.2, 0.12, 0.46, 'accentLo');
      box(m, s * 0.44, 2.36, 0.6, 0.2, 0.08, 0.06, 'dark2');
      for (let i = -1; i <= 1; i++) box(m, s * 0.44, 2.36 + i * 0.1, 0.63, 0.14, 0.04, 0.04, 'glowLo');
      cyl(m, s * 0.3, 2.5, -0.74, 0.11, 0.34, 'dark2');
      sph(m, s * 0.3, 2.5, -0.94, 0.075, 'glow');
      box(m, s * 0.58, 1.26, 0.4, 0.24, 0.3, 0.14, 'paintHi');
    }
    cyl(m, 0.22, 3.62, -0.18, 0.02, 0.55, 'metal', { rx: PI / 2 });
    sph(m, 0.22, 3.92, -0.18, 0.045, 'glow');
    bevelBox(m, 0, 2.88, 0.57, 0.72, 0.16, 0.1, 'dark', 0.22);
    box(m, 0, 3.02, -0.32, 0.34, 0.16, 0.36, 'accentLo');
  },
  aegis(m) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) sph(m, s * 1.67, 1.78 + i * 0.48, 0.86, 0.055, 'glow');
      sph(m, s * 1.97, 2.52, 0.16, 0.14, 'glow', { sz: 0.35 });
      cyl(m, s * 1.7, 3.48, 0.16, 0.07, 1.2, 'metal', { ry: PI / 2, seg: 10 });
      sph(m, s * 1.06, 3.28, 0.34, 0.06, 'warm');
      bevelBox(m, s * 0.62, 1.2, 0.36, 0.42, 0.4, 0.2, 'accent', 0.25);
      box(m, s * 0.6, 0.46, 0.36, 0.3, 0.16, 0.1, 'glowLo');
      for (let i = 0; i < 3; i++) box(m, s * 0.36, 1.54 + i * 0.2, 0.62, 0.26, 0.05, 0.04, 'accentLo');
    }
    tor(m, 0, 2.6, -0.74, 0.82, 0.04, 'glow', { rx: PI / 2, seg: 24, tube: 4 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; sph(m, Math.cos(a) * 0.82, 2.6 + Math.sin(a) * 0.82, -0.74, 0.05, 'glow'); }
    bevelBox(m, 0, 3.42, 0.06, 0.7, 0.18, 0.5, 'dark', 0.24);
    for (let i = -2; i <= 2; i++) box(m, i * 0.14, 2.3, 0.76, 0.06, 0.5, 0.05, 'accentLo');
  },
  bulwark(m) {
    for (const s of [-1, 1]) {
      sph(m, s * 1.72, 3.72, 0.38, 0.07, 'glow');
      tor(m, s * 0.6, 4.14, -0.62, 0.2, 0.05, 'accent', { seg: 14, tube: 4 });
      bevelBox(m, s * 0.68, 0.68, 0.42, 0.52, 0.3, 0.24, 'paintHi', 0.25);
      cyl(m, s * 0.68, 0.4, -0.1, 0.055, 0.6, 'metal', { rx: PI / 2 });
      box(m, s * 1.62, 3.9, -0.2, 0.6, 0.12, 0.5, 'accentLo');
      for (let i = 0; i < 3; i++) box(m, s * 1.5, 2.72 - i * 0.22, 0.62, 0.08, 0.1, 0.12, 'glowLo');
      sph(m, s * 1.28, 2.94, 0.38, 0.07, 'warm');
      box(m, s * 0.86, 2.32, 0.56, 0.2, 0.48, 0.14, 'paintLo');
    }
    cyl(m, 0.5, 4.02, -0.3, 0.16, 0.14, 'metal', { rx: 0.7 });
    cyl(m, 0.5, 4.3, -0.44, 0.03, 0.72, 'metal', { rx: PI / 2 });
    sph(m, 0.5, 4.68, -0.44, 0.06, 'glow');
    for (let i = -2; i <= 2; i++) bevelBox(m, i * 0.28, 2.92, 0.68, 0.2, 0.2, 0.12, 'dark2', 0.25);
    box(m, 0, 2.32, -0.92, 0.7, 0.46, 0.2, 'dark2');
    tor(m, 0, 2.32, -1.04, 0.24, 0.05, 'glowLo', { rx: PI / 2, seg: 14, tube: 4 });
  },
  colossus(m) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) box(m, s * (1.6 + i * 0.2), 3.86, 0.4, 0.1, 0.26, 0.22, i === 1 ? 'glow' : 'metal');
      bevelBox(m, s * 0.8, 0.86, 0.44, 0.54, 0.3, 0.26, 'accent', 0.24);
      cyl(m, s * 0.8, 0.66, 0.08, 0.07, 0.62, 'metal', { rx: PI / 2 });
      bevelBox(m, s * 1.84, 2.42, 0.5, 0.36, 0.72, 0.22, 'accentLo', 0.25);
      sph(m, s * 1.98, 4.22, 0.44, 0.09, 'glow');
      capsule(m, s * 1.2, 3.86, -0.58, 0.11, 0.62, 'metal', { rx: 0.5, rz: s * 0.25 });
      for (let i = 0; i < 2; i++) box(m, s * 0.72, 2.08 + i * 0.28, 0.76, 0.16, 0.14, 0.08, 'dark2');
    }
    for (let i = -2; i <= 2; i++) {
      box(m, i * 0.36, 3.02, -1.12, 0.16, 0.62, 0.08, i === 0 ? 'glowHi' : 'glow', 0.12);
      sph(m, i * 0.36, 3.4, -1.08, 0.045, 'white');
    }
    for (let i = -1; i <= 1; i++) box(m, i * 0.42, 2.32, 0.84, 0.22, 0.08, 0.06, 'glowLo');
    bevelBox(m, 0, 2.34, 0.78, 0.9, 0.26, 0.12, 'dark2', 0.22);
    cyl(m, 0, 4.24, 0.06, 0.08, 0.3, 'metal', { rx: PI / 2 });
  }
};

const _framePartsCache = {};
function buildFrameParts(id, lod = false) {
  const key = id + (lod ? '|lod' : '');
  if (_framePartsCache[key]) return _framePartsCache[key];
  const frame = FRAMES[F_BY_ID[id]] || FRAMES[DEFAULT_FRAME] || FRAMES[0];
  const rig = frame.rig || { hipY: 1.4, armSplit: 0.9, torsoScale: 1 };
  const mesh = buildFrameMesh(id, lod);
  const groups = new Map();
  for (const f of mesh) {
    const g = f.g === undefined ? (f.g = ++PRIM_SEQ) : f.g;
    let gr = groups.get(g);
    if (!gr) { gr = { faces: [], x: 0, y: 0, z: 0, n: 0 }; groups.set(g, gr); }
    gr.faces.push(f);
    for (const p of f.v) { gr.x += p[0]; gr.y += p[1]; gr.z += p[2]; gr.n++; }
  }
  const parts = { left: [], right: [], upper: [], rig };
  for (const gr of groups.values()) {
    const cx = gr.x / gr.n, cy = gr.y / gr.n;
    if (cy < rig.hipY && Math.abs(cx) > 0.06) (cx > 0 ? parts.left : parts.right).push(...gr.faces);
    else parts.upper.push(...gr.faces);
  }
  _framePartsCache[key] = parts;
  return parts;
}
const _frameMeshCache = {};
function buildFrameMesh(id, lod = false) {
  const key = id + (lod ? '|lod' : '');
  if (_frameMeshCache[key]) return _frameMeshCache[key];
  const prevScale = SEG_SCALE; if (lod) SEG_SCALE = 0.56;
  const m = [];
  try {
    (FRAME_BUILDERS[id] || FRAME_BUILDERS.vanguard)(m);
    const det = FRAME_DETAILS[id]; if (det) det(m);
  } finally { SEG_SCALE = prevScale; }
  _frameMeshCache[key] = m; return m;
}
function frameMountOffset(frame, mount, side) {
  const M = frame.mount;
  if (mount === 'shoulder') return [side * M.shX, M.shY, M.shZ];
  if (mount === 'back') return [side * M.backX, M.backY, M.backZ];
  if (mount === 'blade') return [side * (M.armX + 0.08), M.armY, M.armZ + 0.05];
  return [side * M.armX, M.armY, M.armZ];
}
/* ---------- achievement-capped torso models (overlay armor for any frame) ---------- */
const TORSO_BUILDERS = {
  bastion(m) {
    bevelBox(m, 0, 2.55, 0.52, 1.38, 0.86, 0.32, 'paintHi', 0.2);
    box(m, 0, 2.58, 0.7, 0.72, 0.36, 0.08, 'accent');
    box(m, 0, 2.74, 0.74, 0.34, 0.08, 0.05, 'glow');
    bevelBox(m, 0, 2.1, 0.6, 0.54, 0.16, 0.2, 'dark2', 0.24);
    bevelBox(m, 0, 3.22, 0.06, 1.16, 0.2, 0.94, 'paintLo', 0.28);
    tor(m, 0, 3.34, 0.06, 0.52, 0.07, 'metal', { seg: 18, tube: 5 });
    for (const s of [-1, 1]) {
      bevelBox(m, s * 0.56, 2.34, 0.58, 0.2, 0.5, 0.24, 'dark', 0.25);
      for (let i = 0; i < 3; i++) box(m, s * 0.56, 2.2 + i * 0.14, 0.7, 0.12, 0.06, 0.04, 'glow');
      sph(m, s * 0.62, 3.18, 0.36, 0.07, 'glow');
      cyl(m, s * 0.3, 2.05, 0.7, 0.05, 0.34, 'metal', { rx: PI / 2 });
      blade(m, s * 0.78, 3.2, 0.12, 0.5, 0.16, 0.08, 'accentLo', { rx: 0.5, rz: s * 0.3 });
      box(m, s * 0.42, 2.86, 0.72, 0.06, 0.26, 0.04, 'white');
    }
  },
  tempest(m) {
    tor(m, 0, 2.55, 0.62, 0.48, 0.1, 'accent', { rx: PI / 2, seg: 20, tube: 6 });
    tor(m, 0, 2.55, 0.66, 0.31, 0.055, 'glow', { rx: PI / 2, seg: 18, tube: 5 });
    sph(m, 0, 2.55, 0.68, 0.22, 'glow', { sz: 0.55 });
    bevelBox(m, 0, 3.16, 0.04, 0.86, 0.22, 0.7, 'dark', 0.28);
    box(m, 0, 3.28, 0.28, 0.5, 0.08, 0.32, 'glow');
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) bevelBox(m, s * (0.36 + i * 0.14), 2.55, 0.52, 0.14, 0.82 - i * 0.12, 0.24, i % 2 ? 'paintHi' : 'paintLo', 0.25, { rz: s * -0.16 });
      capsule(m, s * 0.58, 2.14, 0.2, 0.1, 0.72, 'metal', { rx: 0.35, rz: s * 0.3 });
      cyl(m, s * 0.52, 3.02, -0.1, 0.13, 0.78, 'metal', { rx: PI / 2, seg: 10 });
      sph(m, s * 0.52, 3.5, -0.1, 0.07, 'glow');
      tor(m, s * 0.52, 3.15, -0.1, 0.135, 0.035, 'accent', {});
      sph(m, s * 0.3, 2.92, 0.42, 0.045, 'glow');
    }
  },
  sovereign(m) {
    bevelBox(m, 0, 2.5, 0.5, 1.2, 0.9, 0.3, 'paintHi', 0.22);
    bevelBox(m, 0, 3.14, 0.02, 1.26, 0.3, 0.86, 'paintLo', 0.25);
    tor(m, 0, 3.58, -0.3, 0.62, 0.065, 'glow', { rx: PI / 2, seg: 22, tube: 5 });
    tor(m, 0, 3.58, -0.3, 0.46, 0.035, 'accent', { rx: PI / 2, seg: 18, tube: 4 });
    sph(m, 0, 2.52, 0.68, 0.14, 'glow', { sz: 0.5 });
    box(m, 0, 2.72, 0.66, 0.52, 0.1, 0.08, 'white');
    for (const s of [-1, 1]) {
      box(m, s * 0.28, 2.58, 0.67, 0.26, 0.58, 0.08, 'accent', 0, 0, s * 0.3);
      box(m, s * 0.28, 2.6, 0.72, 0.1, 0.34, 0.04, 'glow');
      blade(m, s * 0.88, 3.28, -0.18, 1.05, 0.24, 0.1, 'paintHi', { rx: 0.85, rz: s * 0.75 });
      blade(m, s * 0.82, 3.14, -0.08, 0.82, 0.18, 0.08, 'accent', { rx: 0.7, rz: s * 0.62 });
      cyl(m, s * 0.5, 3.42, 0.08, 0.055, 0.55, 'metal', { rx: PI / 2 });
      sph(m, s * 0.5, 3.72, 0.08, 0.07, 'glow');
      sph(m, s * 0.72, 2.28, 0.36, 0.09, 'glow', { sz: 0.6 });
      box(m, s * 0.48, 2.12, -0.42, 0.16, 0.36, 0.2, 'accentLo');
    }
  },
  crown(m) {
    bevelBox(m, 0, 2.62, 0.5, 1.46, 0.98, 0.38, 'paintHi', 0.18);
    bevelBox(m, 0, 3.2, 0.06, 1.5, 0.3, 0.98, 'paint', 0.22);
    box(m, 0, 2.58, 0.72, 0.66, 0.48, 0.1, 'dark2');
    tor(m, 0, 2.58, 0.79, 0.32, 0.07, 'accent', { rx: PI / 2, seg: 20, tube: 6 });
    tor(m, 0, 2.58, 0.82, 0.2, 0.045, 'glowHi', { rx: PI / 2, seg: 16, tube: 5 });
    sph(m, 0, 2.58, 0.84, 0.15, 'glow', { sz: 0.5 });
    box(m, 0, 3.62, -0.08, 0.42, 0.34, 0.5, 'metal');
    box(m, 0, 3.66, 0.2, 0.3, 0.12, 0.06, 'glow');
    for (let i = -2; i <= 2; i++) box(m, i * 0.24, 2.12, -0.5, 0.1, 0.54, 0.18, i % 2 ? 'dark' : 'accentLo');
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) box(m, s * (0.4 + i * 0.13), 3.06 + i * 0.08, 0.36, 0.1, 0.5 - i * 0.08, 0.16, i === 1 ? 'glow' : 'accent', 0, 0, s * -0.22);
      cyl(m, s * 0.54, 3.86, -0.42, 0.13, 1.25, 'metal', { rx: PI / 2, seg: 12 });
      cyl(m, s * 0.54, 4.5, -0.42, 0.18, 0.26, 'dark', {});
      tor(m, s * 0.54, 4.5, -0.42, 0.19, 0.05, 'accent', { seg: 14, tube: 5 });
      sph(m, s * 0.54, 4.66, -0.42, 0.08, 'glow');
      blade(m, s * 0.8, 3.46, -0.36, 0.95, 0.18, 0.1, 'accentLo', { rx: 0.55, rz: s * 0.5 });
      capsule(m, s * 0.34, 2.12, 0.64, 0.07, 0.72, 'metal', { rx: 0.3, rz: s * 0.45 });
      sph(m, s * 0.64, 3.34, 0.46, 0.06, 'glow');
    }
  }
};
const _torsoMeshCache = {}, _fittedTorsoCache = {};
function buildTorsoMesh(id) {
  if (!id || id === 'stock') return [];
  if (_torsoMeshCache[id]) return _torsoMeshCache[id];
  const m = [];
  if (TORSO_BUILDERS[id]) TORSO_BUILDERS[id](m);
  _torsoMeshCache[id] = m;
  return m;
}
function torsoIdOf(torso) {
  if (typeof torso === 'number') return (TORSO_MODELS[torso] || TORSO_MODELS[0]).id;
  if (typeof torso === 'string') return TORSO_MODELS[T_BY_ID[torso]] ? torso : 'stock';
  return 'stock';
}
function fittedTorsoMesh(frame, torso) {
  const id = torsoIdOf(torso);
  if (id === 'stock') return null;
  const key = frame.id + '|' + id;
  if (_fittedTorsoCache[key]) return _fittedTorsoCache[key];
  const raw = buildTorsoMesh(id);
  if (!raw.length) return null;
  const rig = frame.rig || { hipY: 1.4, torsoScale: 1 };
  const s = Math.sqrt(rig.torsoScale || 1);
  const py = 2.45 + ((rig.hipY || 1.42) - 1.42) * 0.35;
  const out = raw.map(f => ({ ...f, v: f.v.map(p => [p[0] * s, py + (p[1] - py) * s, p[2] * s]) }));
  _fittedTorsoCache[key] = out;
  return out;
}
