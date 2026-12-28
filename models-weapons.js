/* 27 uniquely shaped weapon meshes. Each model is built around a forward-facing hardpoint (origin at the mount). */
'use strict';
const WEAPON_BUILDERS = {
  cryo(m) {
    box(m, 0, 0, 0.12, 0.36, 0.32, 0.66, 'dark'); box(m, 0, -0.32, -0.14, 0.2, 0.36, 0.28, 'black');
    for (const s of [-1, 1]) {
      cyl(m, s * 0.22, 0.1, -0.16, 0.13, 0.82, 'paintHi'); sph(m, s * 0.22, 0.1, -0.58, 0.13, 'accentLo'); sph(m, s * 0.22, 0.1, 0.25, 0.13, 'accentLo');
      box(m, s * 0.3, 0.1, 0.05, 0.08, 0.3, 0.12, 'metal');
    }
    cyl(m, 0, 0.05, 0.86, 0.17, 0.62, 'metal', { taper: 0.72 }); tor(m, 0, 0.05, 1.2, 0.21, 0.045, 'glow', { rx: PI / 2, seg: 12, tube: 5 });
    for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; box(m, Math.cos(a) * 0.25, 0.05 + Math.sin(a) * 0.25, 1.1, 0.07, 0.07, 0.42, 'glow', 0, 0, a); }
    box(m, 0, 0.29, 0.0, 0.22, 0.12, 0.55, 'accent');
  },
  needler(m) {
    box(m, 0, 0, 0.02, 0.42, 0.42, 0.7, 'dark'); box(m, 0, -0.34, -0.16, 0.22, 0.38, 0.3, 'black');
    cyl(m, 0, 0, 0.06, 0.25, 0.5, 'metal', { seg: 10 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, x = Math.cos(a) * 0.19, y = Math.sin(a) * 0.19; cyl(m, x, y, 0.58, 0.05, 1.15, 'metalHi', { seg: 6 }); cyl(m, x, y, 1.19, 0.065, 0.1, 'accentLo', { seg: 6 }); }
    tor(m, 0, 0, 1.14, 0.22, 0.045, 'metal', { rx: PI / 2, seg: 12, tube: 5 });
    box(m, 0, 0.34, -0.06, 0.4, 0.24, 0.52, 'accentLo'); box(m, 0, 0.5, -0.05, 0.18, 0.1, 0.32, 'glow');
    box(m, -0.3, 0.0, 0.0, 0.14, 0.3, 0.44, 'paint');
  },
  pulse(m) {
    box(m, 0, 0, 0.12, 0.3, 0.32, 0.82, 'dark'); box(m, 0, 0.19, 0.14, 0.22, 0.14, 0.98, 'paintHi');
    box(m, 0, -0.32, -0.15, 0.2, 0.38, 0.28, 'black'); box(m, 0, 0.02, -0.46, 0.24, 0.26, 0.46, 'dark2');
    cyl(m, 0, 0.05, 0.96, 0.08, 0.9, 'metal'); box(m, -0.16, 0.06, 0.16, 0.06, 0.14, 0.5, 'glow');
    for (const s of [-1, 1]) box(m, s * 0.13, 0.06, 1.28, 0.06, 0.12, 0.5, 'paintHi');
    box(m, 0, 0.33, 0.06, 0.14, 0.14, 0.36, 'dark'); box(m, 0, 0.34, 0.26, 0.1, 0.08, 0.04, 'glow');
    tor(m, 0, 0.05, 1.02, 0.12, 0.035, 'accent', { rx: PI / 2, seg: 10, tube: 4 });
  },
  arc(m) {
    box(m, 0, 0, 0.16, 0.88, 0.58, 1.04, 'dark'); box(m, 0, 0.34, 0.1, 0.54, 0.09, 0.74, 'paintLo');
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      cyl(m, sx * 0.22, sy * 0.14, 0.62, 0.14, 0.92, 'metal'); sph(m, sx * 0.22, sy * 0.14, 1.13, 0.115, 'glow', { sz: 1.25 });
      tor(m, sx * 0.22, sy * 0.14, 1.0, 0.145, 0.028, 'accent', { rx: PI / 2, seg: 8, tube: 4 });
    }
    for (const sx of [-1, 1]) { box(m, sx * 0.5, 0.04, -0.12, 0.08, 0.5, 0.55, 'accentLo'); box(m, sx * 0.2, -0.05, -0.42, 0.25, 0.24, 0.18, 'black'); box(m, sx * 0.2, -0.05, -0.52, 0.15, 0.15, 0.04, 'warm'); }
    box(m, 0, 0.05, 0.72, 0.2, 0.18, 0.14, 'accent');
  },
  photon(m) {
    box(m, 0, 0, -0.02, 0.46, 0.28, 0.6, 'dark'); box(m, 0, -0.26, 0.0, 0.24, 0.36, 0.28, 'black');
    box(m, 0, 0.16, 0.12, 0.3, 0.08, 0.5, 'accent');
    for (const s of [-1, 1]) {
      blade(m, s * 0.15, 0.05, 0.86, 1.3, 0.12, 0.34, 'glow'); blade(m, s * 0.15, 0.05, 0.36, 0.5, 0.1, 0.18, 'glowHi');
      box(m, s * 0.15, 0.05, 0.22, 0.16, 0.18, 0.12, 'accentLo');
    }
    tor(m, 0, 0.02, 0.16, 0.26, 0.035, 'accent', { rx: PI / 2, seg: 10, tube: 4 });
  },
  sunflare(m) {
    box(m, 0, 0, 0.05, 0.44, 0.46, 0.9, 'dark'); box(m, 0, -0.3, -0.16, 0.22, 0.38, 0.28, 'black');
    sph(m, 0, 0.02, -0.46, 0.24, 'accentLo', { sz: 0.8 });
    cyl(m, 0, 0.04, 0.9, 0.19, 1.1, 'metal', { taper: 0.68 }); cyl(m, 0, 0.04, 0.95, 0.08, 1.5, 'glow', { seg: 10 });
    const rr = [0.34, 0.28, 0.22];
    for (let i = 0; i < 3; i++) tor(m, 0, 0.04, 0.55 + i * 0.25, rr[i], 0.045, i === 1 ? 'glow' : 'accent', { rx: PI / 2, seg: 14, tube: 5 });
    for (const s of [-1, 1]) box(m, s * 0.3, 0.0, 0.32, 0.09, 0.36, 0.5, 'paintHi');
    sph(m, 0, 0.31, 0.16, 0.16, 'glow', { sy: 0.65 });
  },
  breach(m) {
    box(m, 0, 0, 0.02, 0.64, 0.36, 0.86, 'dark'); box(m, 0, 0.2, 0.05, 0.5, 0.12, 0.66, 'paintHi');
    box(m, 0, -0.32, -0.14, 0.22, 0.38, 0.28, 'black'); box(m, 0, 0.02, -0.46, 0.32, 0.3, 0.46, 'dark2');
    for (const s of [-1, 1]) { cyl(m, s * 0.16, 0.06, 0.86, 0.12, 1.04, 'metal'); cyl(m, s * 0.16, 0.06, 1.38, 0.14, 0.12, 'accentLo'); }
    box(m, 0, -0.19, 0.52, 0.58, 0.22, 0.4, 'accent');
    for (let i = 0; i < 3; i++) cyl(m, 0.39, -0.04 + (i - 1) * 0.07, 0.12 + (i % 2) * 0.12, 0.038, 0.24, 'warm', { rx: PI / 2 });
    box(m, 0, 0.09, 1.34, 0.62, 0.14, 0.12, 'metalHi');
  },
  titan(m) {
    box(m, 0, 0, 0.02, 0.5, 0.5, 0.9, 'dark'); box(m, 0, -0.34, -0.22, 0.22, 0.4, 0.3, 'black');
    box(m, 0, 0.04, -0.46, 0.34, 0.36, 0.62, 'paint'); box(m, 0, -0.28, -0.46, 0.12, 0.26, 0.52, 'accentLo');
    cyl(m, 0, 0.04, 0.44, 0.28, 0.68, 'paintLo'); cyl(m, 0, 0.04, 1.36, 0.17, 1.8, 'metal', { seg: 10 });
    tor(m, 0, 0.04, 0.62, 0.28, 0.07, 'accent', { rx: PI / 2, seg: 12, tube: 5 });
    box(m, 0, 0.04, 2.2, 0.54, 0.38, 0.32, 'dark'); for (const s of [-1, 1]) sph(m, s * 0.29, 0.04, 2.2, 0.08, 'glow');
    box(m, 0, 0.42, 0.12, 0.2, 0.18, 0.58, 'dark'); sph(m, 0, 0.43, 0.42, 0.09, 'glow', { sz: 0.5 });
    for (const s of [-1, 1]) box(m, s * 0.29, -0.02, 1.22, 0.07, 0.22, 0.34, 'metal');
  },
  plasma(m) {
    cyl(m, 0, 0, 0.55, 0.07, 2.5, 'dark', { seg: 8 }); box(m, 0, -0.25, -0.28, 0.16, 0.34, 0.22, 'black');
    sph(m, 0, 0, -0.72, 0.2, 'accentLo');
    for (let i = 0; i < 3; i++) tor(m, 0, 0, 0.15 + i * 0.55, 0.13, 0.035, 'accent', { rx: PI / 2, seg: 8, tube: 4 });
    sph(m, 0, 0, 1.8, 0.17, 'glow');
    box(m, 0, 0.42, 1.82, 0.08, 0.92, 0.16, 'glow'); box(m, 0, 0.92, 1.66, 0.08, 0.44, 0.14, 'glowHi', 0, 0, 0.38);
    tor(m, 0, 0.06, 1.82, 0.33, 0.055, 'glow', { rx: PI / 2, seg: 14, tube: 5 });
    blade(m, 0, -0.28, 1.3, 0.7, 0.2, 0.1, 'accentLo', { rz: PI });
  },
  siege(m) {
    box(m, 0, 0, 0.1, 0.86, 0.32, 0.92, 'dark'); box(m, 0, -0.24, 0.05, 0.5, 0.2, 0.5, 'paintLo');
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      cyl(m, sx * 0.22, sy * 0.13 + 0.05, 0.5, 0.125, 0.92, 'metal'); sph(m, sx * 0.22, sy * 0.13 + 0.05, 1.0, 0.11, 'accent', { sz: 1.3 });
      tor(m, sx * 0.22, sy * 0.13 + 0.05, 0.9, 0.135, 0.03, 'glow', { rx: PI / 2, seg: 8, tube: 4 });
    }
    for (const s of [-1, 1]) { box(m, s * 0.5, 0.05, -0.08, 0.08, 0.46, 0.56, 'paint'); box(m, s * 0.28, -0.06, -0.42, 0.24, 0.24, 0.18, 'black'); box(m, s * 0.28, -0.06, -0.52, 0.14, 0.14, 0.04, 'warm'); }
    box(m, 0, 0.28, 0.08, 0.56, 0.1, 0.62, 'metal');
  },
  nova(m) {
    box(m, 0, -0.08, -0.02, 0.64, 0.24, 0.78, 'dark'); box(m, 0, -0.26, -0.02, 0.4, 0.14, 0.54, 'paintLo');
    sph(m, 0, 0.17, 0.0, 0.28, 'accentLo', { sz: 0.7 });
    cyl(m, 0, 0.28, 0.52, 0.3, 0.98, 'metal', { rx: -0.32, seg: 10 }); cyl(m, 0, 0.46, 1.0, 0.25, 0.25, 'dark', { rx: -0.32, seg: 10 });
    tor(m, 0, 0.47, 0.99, 0.29, 0.055, 'accent', { rx: PI / 2 - 0.32, seg: 14, tube: 5 });
    tor(m, 0, 0.36, 0.52, 0.31, 0.04, 'glow', { rx: PI / 2 - 0.32, seg: 14, tube: 4 });
    for (let i = 0; i < 3; i++) { cyl(m, -0.43, 0.04, -0.24 + i * 0.23, 0.065, 0.3, 'paintHi', { rx: PI / 2 }); sph(m, -0.43, 0.2, -0.24 + i * 0.23, 0.06, 'warm'); }
  },
  ion(m) {
    cyl(m, 0, 0, 0.55, 0.06, 2.3, 'dark', { seg: 8 }); box(m, 0, -0.25, -0.22, 0.16, 0.34, 0.22, 'black');
    sph(m, 0, 0, 1.6, 0.18, 'accent');
    tor(m, 0, 0, 1.6, 0.42, 0.062, 'glow', { seg: 16, tube: 6 }); tor(m, 0, 0, 1.62, 0.28, 0.035, 'glowHi', { seg: 14, tube: 4 });
    blade(m, 0.62, 0, 1.76, 0.9, 0.18, 0.1, 'glow', { ry: 1.05 }); blade(m, -0.3, 0, 1.9, 0.52, 0.14, 0.08, 'accent', { ry: -0.35 });
    box(m, 0, 0.24, 0.0, 0.1, 0.12, 0.46, 'accentLo'); tor(m, 0, 0, -0.55, 0.14, 0.035, 'accent', { rx: PI / 2, seg: 8, tube: 4 });
  },
  rail(m) {
    box(m, 0, 0, 0.0, 0.5, 0.46, 0.8, 'dark'); box(m, 0, -0.34, -0.28, 0.22, 0.4, 0.28, 'black'); box(m, 0, 0.04, -0.48, 0.34, 0.38, 0.7, 'paint');
    for (const s of [-1, 1]) box(m, s * 0.13, 0.04, 1.2, 0.08, 0.14, 2.3, 'metalHi');
    box(m, 0, 0.04, 1.15, 0.06, 0.08, 2.1, 'glow');
    for (let i = 0; i < 5; i++) tor(m, 0, 0.04, 0.45 + i * 0.4, 0.23, 0.045, i % 2 ? 'glow' : 'accent', { rx: PI / 2, seg: 12, tube: 5 });
    for (const s of [-1, 1]) { sph(m, s * 0.2, 0.26, -0.2, 0.14, 'accentLo'); box(m, s * 0.13, 0.04, 2.38, 0.14, 0.24, 0.3, 'paint'); }
    box(m, 0, 0.32, 0.2, 0.14, 0.12, 0.42, 'dark'); sph(m, 0, 0.32, 0.43, 0.06, 'glow');
  },
  void(m) {
    box(m, 0, 0, 0.05, 0.38, 0.34, 1.0, 'dark'); box(m, 0, -0.3, -0.18, 0.2, 0.36, 0.26, 'black');
    cyl(m, 0, 0.04, -0.44, 0.29, 0.48, 'accentLo', { ry: PI / 2, seg: 12 }); tor(m, 0.3, 0.04, -0.44, 0.27, 0.04, 'metal', { ry: PI / 2, seg: 12, tube: 4 }); tor(m, -0.3, 0.04, -0.44, 0.27, 0.04, 'metal', { ry: PI / 2, seg: 12, tube: 4 });
    box(m, 0, 0.04, 1.0, 0.14, 0.14, 1.6, 'metalHi'); blade(m, 0, 0.04, 1.86, 1.3, 0.26, 0.26, 'metalHi'); sph(m, 0, 0.04, 2.36, 0.1, 'glow');
    for (const s of [-1, 1]) { blade(m, s * 0.22, 0.04, 1.02, 0.78, 0.15, 0.08, 'glow', { ry: s * 0.52 }); box(m, s * 0.24, 0.04, 0.15, 0.07, 0.3, 0.54, 'paint'); }
    box(m, 0, 0.34, 0.2, 0.14, 0.12, 0.4, 'dark'); sph(m, 0, 0.34, 0.42, 0.06, 'glow');
  },
  quake(m) {
    box(m, 0, 0, 0.0, 0.78, 0.7, 1.0, 'dark'); box(m, 0, 0.0, -0.62, 0.66, 0.56, 0.38, 'paint'); box(m, 0, -0.35, -0.25, 0.24, 0.34, 0.28, 'black');
    cyl(m, 0, 0, 0.95, 0.3, 0.86, 'metal', { seg: 10, taper: 1.05 }); tor(m, 0, 0, 0.65, 0.38, 0.06, 'accent', { rx: PI / 2, seg: 14, tube: 5 });
    box(m, 0, 0, 1.55, 0.96, 0.9, 0.34, 'paintLo'); box(m, 0, 0, 1.74, 0.7, 0.64, 0.08, 'metalHi');
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) box(m, sx * 0.36, sy * 0.32, 1.76, 0.16, 0.16, 0.12, 'accent');
    for (const s of [-1, 1]) { box(m, s * 0.4, -0.14, 0.7, 0.12, 0.14, 1.22, 'metalHi'); box(m, s * 0.25, 0.4, 0.2, 0.18, 0.2, 0.5, 'dark'); }
    box(m, 0, 0.38, 0.65, 0.36, 0.08, 0.2, 'glow');
  },
  atomic(m) {
    sph(m, 0, 0.04, 0.08, 0.42, 'metal', { slices: 10, rings: 6 }); sph(m, 0, 0.04, 0.08, 0.3, 'accentLo', { slices: 8, rings: 5 });
    tor(m, 0, 0.04, 0.08, 0.49, 0.075, 'accent', { rx: PI / 2, seg: 16, tube: 6 }); tor(m, 0, 0.04, 0.08, 0.36, 0.04, 'glow', { seg: 14, tube: 5 });
    sph(m, 0.36, 0.04, 0.02, 0.12, 'glow'); sph(m, -0.36, 0.04, 0.02, 0.12, 'glow');
    cyl(m, 0, 0.04, 1.12, 0.15, 1.12, 'metal', { seg: 10, taper: 0.82 }); sph(m, 0, 0.04, 1.72, 0.12, 'glow');
    for (const s of [-1, 1]) { cyl(m, s * 0.35, 0.04, 0.95, 0.1, 0.95, 'metal', { seg: 8 }); sph(m, s * 0.35, 0.04, 1.46, 0.085, 'glow'); box(m, s * 0.44, 0.02, 0.34, 0.12, 0.32, 0.3, 'accentLo'); }
    for (let i = 0; i < 3; i++) box(m, 0, 0.48 + i * 0.01, -0.12 - i * 0.13, 0.44, 0.16, 0.07, 'metal');
    box(m, 0, -0.38, -0.2, 0.22, 0.34, 0.28, 'black');
  },
  eclipse(m) {
    box(m, 0, 0, 0.05, 0.44, 0.42, 1.0, 'dark'); box(m, 0, 0.04, -0.46, 0.32, 0.34, 0.6, 'paint'); box(m, 0, -0.34, -0.22, 0.2, 0.36, 0.26, 'black');
    cyl(m, 0, 0.04, 1.18, 0.16, 1.9, 'metal', { seg: 10 }); box(m, 0, 0.04, 2.15, 0.24, 0.24, 0.24, 'dark');
    tor(m, 0, 0.04, 0.55, 0.55, 0.09, 'accentLo', { rx: PI / 2, seg: 18, tube: 6 }); tor(m, 0, 0.04, 0.55, 0.4, 0.05, 'glow', { rx: PI / 2, seg: 16, tube: 5 });
    for (const s of [-1, 1]) { box(m, s * 0.45, 0.04, 0.65, 0.1, 0.28, 0.62, 'accent'); box(m, s * 0.47, 0.04, 1.0, 0.07, 0.12, 0.48, 'glow'); }
    sph(m, 0, 0.04, 2.26, 0.11, 'glow'); sph(m, 0, 0.36, 0.16, 0.11, 'glow', { sy: 0.7 });
  },
  gamma(m) {
    box(m, 0, 0, -0.3, 0.2, 0.24, 0.7, 'dark'); box(m, 0, -0.27, -0.32, 0.16, 0.34, 0.22, 'black');
    box(m, 0, 0.04, 0.35, 1.0, 0.16, 0.2, 'accent'); sph(m, 0, 0.04, 0.4, 0.17, 'glow');
    blade(m, 0, 0.14, 1.5, 2.2, 0.36, 0.13, 'glow'); blade(m, 0, 0.14, 1.36, 1.45, 0.14, 0.2, 'glowHi'); box(m, 0, 0.14, 0.85, 0.16, 0.18, 1.05, 'metalHi');
    for (const s of [-1, 1]) { box(m, s * 0.52, 0.04, 0.35, 0.12, 0.2, 0.34, 'accentLo', 0, s * 0.35); sph(m, s * 0.44, 0.14, 0.35, 0.08, 'glow'); }
    sph(m, 0, 0, -0.68, 0.17, 'accentLo'); tor(m, 0, 0.04, 0.36, 0.33, 0.035, 'glowHi', { rx: PI / 2, seg: 12, tube: 4 });
  },
  fission(m) {
    box(m, 0, 0, -0.22, 0.96, 0.42, 0.56, 'dark'); box(m, 0, -0.3, -0.15, 0.24, 0.34, 0.28, 'black');
    for (const s of [-1, 1]) {
      sph(m, s * 0.3, 0.12, 0.0, 0.3, 'glow', { slices: 10, rings: 6 }); tor(m, s * 0.3, 0.12, 0.0, 0.33, 0.04, 'accent', { rx: PI / 2, seg: 14, tube: 5 });
      for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.5; box(m, s * 0.3 + Math.cos(a) * 0.34, 0.12 + Math.sin(a) * 0.34, 0.0, 0.07, 0.07, 0.52, 'metal', 0, 0, 0); }
      cyl(m, s * 0.3, 0.12, 0.83, 0.085, 1.15, 'metal', { seg: 8, taper: 0.8 }); sph(m, s * 0.3, 0.12, 1.43, 0.075, 'glow');
      box(m, s * 0.5, 0.24, -0.28, 0.08, 0.3, 0.46, 'accentLo');
    }
    cyl(m, 0, 0.12, 0.56, 0.08, 0.72, 'glow', { seg: 8 });
    for (let i = 0; i < 3; i++) box(m, 0, 0.38, -0.36 + i * 0.16, 0.46, 0.12, 0.08, 'metal');
  },
  singularity(m) {
    box(m, 0, -0.36, -0.22, 0.8, 0.24, 0.56, 'dark'); box(m, 0, -0.56, -0.2, 0.22, 0.22, 0.28, 'black');
    sph(m, 0, 0.0, 0.04, 0.36, 'black', { slices: 10, rings: 6 }); sph(m, 0, 0.0, 0.04, 0.19, 'accentLo', { slices: 8, rings: 5 });
    tor(m, 0, 0, 0.04, 0.64, 0.06, 'glow', { seg: 18, tube: 6 }); tor(m, 0, 0, 0.04, 0.68, 0.035, 'accent', { rx: 1.0, rz: 0.45, seg: 18, tube: 5 }); tor(m, 0, 0, 0.04, 0.56, 0.04, 'accentLo', { rx: -0.6, rz: 0.85, seg: 18, tube: 5 });
    for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; sph(m, Math.cos(a) * 0.64, Math.sin(a) * 0.2, 0.04 + Math.sin(a) * 0.6, 0.085, 'glow'); }
    for (const s of [-1, 1]) box(m, s * 0.5, 0.02, 0.14, 0.15, 0.18, 0.86, 'paint'); cyl(m, 0, -0.05, 0.9, 0.075, 0.9, 'glow', { seg: 8, taper: 0.6 });
  },
  nebula(m) {
    box(m, 0, 0, 0.05, 0.44, 0.44, 0.86, 'dark'); box(m, 0, -0.31, -0.16, 0.22, 0.36, 0.28, 'black'); sph(m, 0, 0.02, -0.42, 0.25, 'accentLo', { sz: 0.85 });
    cyl(m, 0, 0.02, 0.68, 0.15, 1.0, 'metal', { seg: 10, taper: 0.72 }); tor(m, 0, 0.02, 0.42, 0.36, 0.05, 'glow', { rx: PI / 2, seg: 14, tube: 5 });
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * PI * 2 + PI / 2, cx = Math.cos(a) * 0.38, cy = Math.sin(a) * 0.38;
      box(m, cx, cy, 1.02, 0.22, 0.14, 1.22, i === 0 ? 'glowHi' : 'accent', 0, 0, 0); sph(m, cx, cy, 1.66, 0.11, 'glow');
      box(m, cx * 1.22, cy * 1.22, 0.68, 0.12, 0.12, 0.36, 'metal', 0, 0, a);
    }
    sph(m, 0, 0.02, 1.36, 0.11, 'glowHi'); box(m, 0, 0.34, 0.1, 0.2, 0.14, 0.5, 'accent');
  },
  helios(m) {
    box(m, 0, -0.16, -0.05, 0.84, 0.28, 0.76, 'dark'); box(m, 0, -0.42, -0.1, 0.22, 0.32, 0.28, 'black');
    cyl(m, 0, 0.14, 0.05, 0.1, 0.72, 'metal', { rx: PI / 2, seg: 8 }); sph(m, 0, 0.64, 0.16, 0.33, 'glow', { slices: 10, rings: 6, sz: 0.45 });
    for (let i = 0; i < 3; i++) tor(m, 0, 0.64, 0.34 + i * 0.14, 0.52 - i * 0.08, 0.055 - i * 0.01, i === 1 ? 'glowHi' : 'accent', { rx: PI / 2, seg: 18, tube: 5 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; box(m, Math.cos(a) * 0.52, 0.64 + Math.sin(a) * 0.52, 0.28, 0.34, 0.055, 0.07, i % 2 ? 'accent' : 'glow', 0, 0, a); }
    for (const s of [-1, 1]) { box(m, s * 0.38, 0.16, -0.02, 0.12, 0.62, 0.52, 'paint', 0, 0, -s * 0.32); sph(m, s * 0.32, -0.08, -0.32, 0.16, 'accentLo'); }
  },
  antimatter(m) {
    box(m, 0, 0, 0.02, 0.58, 0.38, 0.72, 'dark'); box(m, 0, -0.32, -0.18, 0.22, 0.38, 0.28, 'black'); sph(m, 0, 0.02, -0.5, 0.24, 'accentLo', { sz: 0.8 });
    for (const s of [-1, 1]) {
      cyl(m, s * 0.18, 0.06, 1.02, 0.14, 1.9, 'metal', { seg: 10, taper: 0.84 });
      for (let i = 0; i < 4; i++) tor(m, s * 0.18, 0.06, 0.32 + i * 0.5, 0.16, 0.032, i === 1 || i === 3 ? 'glow' : 'accent', { rx: PI / 2, seg: 10, tube: 4 });
      box(m, s * 0.4, 0.06, 0.3, 0.08, 0.3, 0.56, 'paint'); sph(m, s * 0.3, 0.06, 0.2, 0.08, 'glow');
    }
    blade(m, 0, 0.06, 2.18, 1.14, 0.16, 0.2, 'glowHi'); tor(m, 0, 0.06, 1.82, 0.27, 0.045, 'accent', { rx: PI / 2, seg: 12, tube: 5 });
    box(m, 0, 0.36, 0.05, 0.18, 0.14, 0.5, 'dark'); sph(m, 0, 0.36, 0.31, 0.07, 'glow');
  },
  chrono(m) {
    box(m, 0, -0.26, -0.18, 0.16, 0.34, 0.24, 'black'); cyl(m, 0, 0.04, 0.38, 0.075, 2.05, 'dark', { seg: 8 });
    tor(m, 0, 0.2, 1.16, 0.5, 0.07, 'accent', { rx: PI / 2, seg: 20, tube: 6 }); tor(m, 0, 0.2, 1.18, 0.36, 0.04, 'glow', { rx: PI / 2, seg: 18, tube: 5 });
    sph(m, 0, 0.2, 1.2, 0.18, 'metal');
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; box(m, Math.cos(a) * 0.59, 0.2 + Math.sin(a) * 0.59, 1.16, 0.14, 0.15, 0.18, 'accentLo', 0, 0, a); }
    box(m, 0.27, 0.64, 1.36, 0.16, 0.92, 0.1, 'glow', 0, 0, 0.36); box(m, -0.2, -0.14, 1.34, 0.14, 0.62, 0.1, 'glowHi', 0, 0, -0.72);
    blade(m, 0, 0.2, 2.0, 1.1, 0.24, 0.18, 'glow'); blade(m, 0, 0.2, 0.28, 0.7, 0.2, 0.11, 'accent', { rz: PI });
    sph(m, 0.25, 0.96, 1.36, 0.09, 'glowHi'); sph(m, -0.48, -0.32, 1.34, 0.08, 'glowHi');
  },
  verdict(m) {
    box(m, 0, 0, 0.05, 1.0, 0.62, 1.1, 'paintLo'); box(m, 0, 0.38, 0.12, 0.94, 0.16, 1.0, 'paintHi'); box(m, 0, -0.4, -0.14, 0.24, 0.36, 0.3, 'black');
    sph(m, 0, 0.58, 0.35, 0.16, 'glow', { sy: 0.8 });
    for (const s of [-1, 1]) {
      cyl(m, s * 0.27, 0.08, 0.75, 0.23, 0.8, 'dark', { seg: 10 }); cyl(m, s * 0.27, 0.08, 1.55, 0.17, 2.4, 'metal', { seg: 10 });
      box(m, s * 0.27, 0.08, 2.74, 0.46, 0.42, 0.36, 'dark'); cyl(m, s * 0.27, 0.08, 2.96, 0.1, 0.07, 'glow', { seg: 10 });
      tor(m, s * 0.27, 0.08, 1.1, 0.21, 0.05, 'accent', { rx: PI / 2, seg: 12, tube: 5 });
      cyl(m, s * 0.34, -0.23, 1.15, 0.1, 1.55, 'metalHi', { seg: 8 }); box(m, s * 0.55, 0.06, 0.02, 0.08, 0.42, 1.05, 'accentLo');
    }
    cyl(m, -0.58, 0.18, 0.08, 0.24, 0.5, 'accentLo', { rx: PI / 2, seg: 10 });
    for (let i = 0; i < 4; i++) box(m, -0.58, 0.05 + i * 0.1, -0.15 + i * 0.1, 0.3, 0.08, 0.08, 'metal');
  },
  starforge(m) {
    box(m, 0, 0.0, -0.12, 0.66, 0.5, 0.72, 'dark'); box(m, 0, -0.34, -0.12, 0.22, 0.34, 0.28, 'black');
    sph(m, 0, 0.06, 0.36, 0.3, 'glow', { slices: 10, rings: 6, sz: 0.66 }); tor(m, 0, 0.06, 0.38, 0.64, 0.045, 'glowHi', { rx: PI / 2, seg: 20, tube: 5 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; box(m, Math.cos(a) * 0.6, 0.06 + Math.sin(a) * 0.6, 0.38, 0.64, 0.085, 0.11, i % 2 ? 'glowHi' : 'accent', 0, 0, a); }
    for (const s of [-1, 1]) {
      blade(m, s * 0.25, 0.04, 1.45, 1.58, 0.14, 0.15, 'glowHi'); sph(m, s * 0.25, 0.04, 2.26, 0.09, 'glow');
      sph(m, s * 0.32, 0.24, -0.36, 0.15, 'accentLo'); box(m, s * 0.4, 0.04, 0.42, 0.12, 0.3, 0.66, 'paint');
    }
    tor(m, 0, 0.06, 1.25, 0.32, 0.045, 'accent', { rx: PI / 2, seg: 14, tube: 5 }); sph(m, 0, 0.06, 1.08, 0.14, 'glow');
  },
  omega(m) {
    box(m, 0, -0.4, -0.16, 0.78, 0.3, 0.62, 'dark'); box(m, 0, -0.6, -0.14, 0.24, 0.26, 0.3, 'black');
    sph(m, 0, 0.0, 0.0, 0.4, 'black', { slices: 10, rings: 6 }); sph(m, 0, 0.0, 0.06, 0.23, 'glow', { slices: 8, rings: 5 });
    tor(m, 0, 0, 0.0, 0.68, 0.065, 'accent', { rx: PI / 2, seg: 20, tube: 6 }); tor(m, 0, 0, 0.0, 0.86, 0.045, 'glow', { rx: 1.02, rz: 0.5, seg: 20, tube: 5 });
    for (const s of [-1, 1]) {
      box(m, s * 1.0, 0.66, -0.06, 1.5, 0.15, 0.34, 'glowHi', 0, 0, s * 0.66);
      box(m, s * 1.06, 0.2, -0.1, 1.86, 0.15, 0.38, 'accent', 0, 0, s * 0.3);
      box(m, s * 0.98, -0.24, -0.06, 1.5, 0.15, 0.34, 'glow', 0, 0, -s * 0.14);
      sph(m, s * 1.54, 1.12, -0.06, 0.11, 'glow'); sph(m, s * 1.86, 0.47, -0.1, 0.1, 'glowHi'); sph(m, s * 1.7, -0.34, -0.06, 0.1, 'glow');
      blade(m, s * 0.45, 0.14, 0.98, 1.65, 0.2, 0.16, 'glowHi'); sph(m, s * 0.45, 0.14, 1.82, 0.09, 'glow');
      box(m, s * 0.52, 0.02, -0.16, 0.14, 0.42, 0.72, 'paint');
    }
    for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + 0.4; sph(m, Math.cos(a) * 0.95, Math.sin(a) * 0.22 + 0.1, 0.05 + Math.sin(a) * 0.86, 0.085, 'glow'); }
    tor(m, 0, 0, 1.0, 0.36, 0.045, 'accent', { rx: PI / 2, seg: 16, tube: 5 });
  }
};
const _weaponMeshCache = {};
function buildWeaponMesh(id, lod = false) {
  const key = id + (lod ? '|lod' : '');
  if (_weaponMeshCache[key]) return _weaponMeshCache[key];
  const prev = SEG_SCALE; if (lod) SEG_SCALE = 0.55;
  const m = [];
  try { (WEAPON_BUILDERS[id] || WEAPON_BUILDERS.pulse)(m); } finally { SEG_SCALE = prev; }
  _weaponMeshCache[key] = m; return m;
}
const _wpCache = new Map();
function weaponPalette(glow) {
  if (!_wpCache.has(glow)) _wpCache.set(glow, makePalette('#3c4a5d', glow, glow));
  return _wpCache.get(glow);
}
function addMechToScene(scene, cam, o) {
  const frame = typeof o.frame === 'number' ? FRAMES[o.frame] : o.frame;
  const sc = (o.scale || 1) * frame.scale, paint = o.paint || frame.color, accent = o.accent || frame.color;
  const pal = makePalette(paint, accent, accent);
  const yaw = o.yaw || 0, cy = Math.cos(yaw), sy = Math.sin(yaw);
  const baseX = o.x || 0, baseY = o.y || 0, baseZ = o.z || 0;
  const parts = buildFrameParts(frame.id, !!o.lod), rig = parts.rig;
  const amp = clamp(o.walkAmp === undefined ? (o.moving ? 1 : 0) : o.walkAmp, 0, 1.4);
  const phase = o.walk || 0;
  const stride = Math.sin(phase) * 0.42 * amp;
  const bob = Math.abs(Math.sin(phase)) * 0.075 * amp;
  const upperRx = 0.028 * amp * Math.sin(phase * 2);
  const upperRz = 0.035 * amp * Math.sin(phase);
  const upperRy = 0.055 * amp * Math.sin(phase);
  const pivot = [0, rig.hipY || 1.4, 0];
  const y = baseY + bob * sc;
  const recL = clamp(o.recoil && o.recoil[0] ? o.recoil[0] : 0, 0, 1.5);
  const recR = clamp(o.recoil && o.recoil[1] ? o.recoil[1] : 0, 0, 1.5);
  addMeshToScene(scene, cam, parts.left, { x: baseX, y, z: baseZ, yaw, scale: sc, palette: pal, rx: -stride, pivot });
  addMeshToScene(scene, cam, parts.right, { x: baseX, y, z: baseZ, yaw, scale: sc, palette: pal, rx: stride, pivot });
  const upperPose = {
    x: baseX, y, z: baseZ, yaw, scale: sc, palette: pal,
    rx: upperRx - (recL + recR) * 0.022,
    ry: upperRy + (recL - recR) * 0.055,
    rz: upperRz + (recR - recL) * 0.03,
    pivot
  };
  addMeshToScene(scene, cam, parts.upper, upperPose);
  const torsoMesh = fittedTorsoMesh(frame, o.torso);
  if (torsoMesh) addMeshToScene(scene, cam, torsoMesh, upperPose);
  const eq = o.weapons || [];
  for (let slot = 0; slot < 2; slot++) {
    const wi = eq[slot]; if (wi === undefined || wi === null) continue;
    const w = WEAPONS[wi]; if (!w) continue;
    const side = slot === 0 ? 1 : -1; // model +X faces screen-left from behind: slot 0 = LEFT hardpoint
    const off = frameMountOffset(frame, w.mount, side);
    const q = rotXYZ([off[0], off[1] - pivot[1], off[2]], upperRx, upperRy, upperRz);
    const lx0 = q[0], ly0 = pivot[1] + q[1], lz0 = q[2];
    const rec = slot === 0 ? recL : recR;
    const melee = w.behavior === 'melee';
    // melee blades lunge forward and sweep inward across the front arc; guns kick backward
    const lz = lz0 + (melee ? 0.16 * rec : -0.17 * rec), ly = ly0 + (melee ? 0.05 * rec : 0.04 * rec);
    const lx = lx0 + (melee ? (slot === 0 ? -0.12 : 0.12) * rec : 0);
    const wx = baseX + (lx * cy + lz * sy) * sc;
    const wy = y + ly * sc;
    const wz = baseZ + (-lx * sy + lz * cy) * sc;
    addMeshToScene(scene, cam, buildWeaponMesh(w.id, !!o.lod), {
      x: wx, y: wy, z: wz, yaw, scale: sc, palette: weaponPalette(w.glow),
      rx: -0.14 * rec,
      ry: melee ? (slot === 0 ? -1 : 1) * 0.95 * rec : 0,
      rz: 0
    });
  }
}
function mechMuzzleWorld(o, slot) {
  const frame = typeof o.frame === 'number' ? FRAMES[o.frame] : o.frame;
  const sc = (o.scale || 1) * frame.scale, wi = (o.weapons || [])[slot], w = WEAPONS[wi];
  const side = slot === 0 ? 1 : -1, off = w ? frameMountOffset(frame, w.mount, side) : [side * frame.mount.armX, frame.mount.armY, frame.mount.armZ];
  const cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), fwd = w ? (w.mount === 'shoulder' ? 1.9 : w.mount === 'back' ? 1.3 : 2.2) : 1.8;
  const lx = off[0], ly = off[1] + (w && w.mount === 'shoulder' ? 0.25 : 0.06), lz = off[2] + fwd;
  return [o.x + (lx * cy + lz * sy) * sc, (o.y || 0) + ly * sc, o.z + (-lx * sy + lz * cy) * sc];
}
