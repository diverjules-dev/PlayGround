/* FIREWORK-ER — vector illustration of the royal marine (menu card + Suit Lab) */
(function () {
  'use strict';
  const FW = (window.FW = window.FW || {});
  const U = FW.U;
  const TAU = Math.PI * 2;
  const HOLO = '#3cf6ff';

  function starPath(ctx, cx, cy, outer, inner, points, rot) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (rot || -Math.PI / 2) + (i * Math.PI) / points;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function limb(ctx, pts, width, color, outline) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = width + 8;
      ctx.beginPath();
      ctx.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.stroke();
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.stroke();
  }

  function drawHero(ctx, w, h, pal, style, t) {
    const P = pal.primary, S = pal.secondary, V = pal.visor;
    const ink = '#071022';
    const darkEdge = 'rgba(5, 11, 26, 0.62)';
    const bob = Math.sin(t * 1.9) * 2.4;
    const breathe = 1 + Math.sin(t * 1.9 + 0.6) * 0.008;

    // Aura + rotating sigil behind the operative.
    const cx = w * 0.5, cy = h * 0.47;
    const rad = Math.max(w, h) * 0.58;
    const aura = ctx.createRadialGradient(cx, cy, rad * 0.05, cx, cy, rad);
    aura.addColorStop(0, U.rgba(P, 0.3));
    aura.addColorStop(0.42, U.rgba(V, 0.1));
    aura.addColorStop(1, U.rgba(P, 0));
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    const ringR = Math.min(w, h) * 0.37;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(255, 210, 87, 0.2)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 9]);
    ctx.lineDashOffset = -t * 7;
    ctx.beginPath(); ctx.arc(0, 0, ringR, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = U.rgba(V, 0.14);
    ctx.beginPath(); ctx.arc(0, 0, ringR * 0.86, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 210, 87, 0.24)';
    for (let i = 0; i < 8; i++) {
      const a = -t * 0.22 + i * TAU / 8;
      starPath(ctx, Math.cos(a) * ringR, Math.sin(a) * ringR, 3.6, 1.5, 4, a);
      ctx.fill();
    }
    ctx.restore();

    const s = Math.min(w / 382, h / 462);
    const ox = (w - 360 * s) / 2;
    const oy = (h - 440 * s) / 2 + Math.sin(t * 1.9) * 1.2;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(s, s);

    // Ground shadow.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath(); ctx.ellipse(180, 415, 114, 19, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = U.rgba(V, 0.1);
    ctx.beginPath(); ctx.ellipse(180, 417, 148, 25, 0, 0, TAU); ctx.fill();

    /* ---------------- legs (stay planted) ---------------- */
    const legGrad = ctx.createLinearGradient(0, 290, 0, 402);
    legGrad.addColorStop(0, U.shade(P, -0.1));
    legGrad.addColorStop(1, U.shade(P, -0.36));
    // left
    U.rr(ctx, 126, 286, 50, 112, 21); ctx.fillStyle = legGrad; ctx.fill(); ctx.strokeStyle = darkEdge; ctx.lineWidth = 3; ctx.stroke();
    // right
    U.rr(ctx, 184, 286, 50, 112, 21); ctx.fillStyle = legGrad; ctx.fill(); ctx.stroke();
    // inner shading
    ctx.fillStyle = 'rgba(5, 11, 26, 0.16)';
    U.rr(ctx, 163, 302, 8, 78, 4); ctx.fill();
    U.rr(ctx, 189, 302, 8, 78, 4); ctx.fill();
    // knee pads
    for (let k = 0; k < 2; k++) {
      const kx = k === 0 ? 130 : 188;
      const kg = ctx.createLinearGradient(0, 338, 0, 370);
      kg.addColorStop(0, U.shade(S, 0.28)); kg.addColorStop(1, U.shade(S, -0.12));
      U.rr(ctx, kx, 338, 42, 28, 12); ctx.fillStyle = kg; ctx.fill();
      ctx.strokeStyle = darkEdge; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.fillStyle = U.rgba(V, 0.85);
      U.rr(ctx, kx + 15, 348, 12, 5, 2.5); ctx.fill();
    }
    // boots
    for (let k = 0; k < 2; k++) {
      const bx = k === 0 ? 112 : 182;
      const bg = ctx.createLinearGradient(0, 378, 0, 418);
      bg.addColorStop(0, '#16294e'); bg.addColorStop(1, '#071023');
      U.rr(ctx, bx, 378, 66, 36, 15); ctx.fillStyle = bg; ctx.fill();
      ctx.strokeStyle = 'rgba(2, 6, 16, 0.8)'; ctx.lineWidth = 3; ctx.stroke();
      // gold toe cap
      ctx.save();
      U.rr(ctx, bx, 378, 66, 36, 15); ctx.clip();
      ctx.fillStyle = U.shade(S, -0.05);
      ctx.fillRect(k === 0 ? bx : bx + 44, 398, 22, 18);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(bx + 8, 382, 26, 5);
      ctx.restore();
      // sole
      U.rr(ctx, bx + 2, 407, 62, 8, 4); ctx.fillStyle = 'rgba(3, 7, 16, 0.85)'; ctx.fill();
    }

    /* ---------------- holo-pack (drawn behind torso) ---------------- */
    ctx.save();
    const holoPulse = 0.08 + 0.05 * Math.sin(t * 2.6);
    const hGrad = ctx.createRadialGradient(292, 246, 4, 292, 246, 120);
    hGrad.addColorStop(0, U.rgba(HOLO, 0.32 + holoPulse));
    hGrad.addColorStop(1, U.rgba(HOLO, 0));
    ctx.fillStyle = hGrad; ctx.fillRect(200, 130, 190, 250);
    // pack body peeking over the right shoulder
    U.rr(ctx, 252, 172, 78, 164, 22);
    const pg = ctx.createLinearGradient(250, 168, 330, 338);
    pg.addColorStop(0, U.rgba(HOLO, 0.42)); pg.addColorStop(0.55, U.rgba(HOLO, 0.16)); pg.addColorStop(1, U.rgba('#3c8cff', 0.2));
    ctx.fillStyle = pg; ctx.fill();
    ctx.strokeStyle = U.rgba(HOLO, 0.86); ctx.lineWidth = 2.6; ctx.stroke();
    // scanlines
    ctx.save();
    U.rr(ctx, 252, 172, 78, 164, 22); ctx.clip();
    ctx.strokeStyle = U.rgba(HOLO, 0.26); ctx.lineWidth = 1;
    for (let y = 180; y < 338; y += 9) {
      ctx.beginPath(); ctx.moveTo(250, y + ((t * 12) % 9)); ctx.lineTo(334, y + ((t * 12) % 9)); ctx.stroke();
    }
    ctx.fillStyle = U.rgba(HOLO, 0.15);
    ctx.fillRect(250, 168 + ((t * 34) % 172), 84, 14);
    ctx.restore();
    // pack glyph
    ctx.strokeStyle = U.rgba(HOLO, 0.85); ctx.lineWidth = 2.4;
    U.rr(ctx, 280, 244, 28, 30, 8); ctx.stroke();
    ctx.beginPath(); ctx.arc(294, 235, 8, Math.PI, TAU); ctx.stroke();
    ctx.fillStyle = U.rgba('#ffffff', 0.65);
    U.rr(ctx, 287, 256, 14, 4, 2); ctx.fill();
    // antenna
    ctx.strokeStyle = U.rgba(HOLO, 0.8); ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(312, 176); ctx.lineTo(322, 142); ctx.stroke();
    ctx.fillStyle = U.rgba(HOLO, 0.65 + 0.35 * Math.sin(t * 5));
    ctx.beginPath(); ctx.arc(322, 140, 5, 0, TAU); ctx.fill();
    ctx.restore();

    /* ---------------- upper body (gently bobbing) ---------------- */
    ctx.save();
    ctx.translate(0, bob);

    // Launcher (held in the right hand, drawn in front of pack / behind arm).
    ctx.save();
    ctx.translate(262, 226);
    ctx.rotate(0.16);
    const tg = ctx.createLinearGradient(-19, 0, 19, 0);
    tg.addColorStop(0, '#1c396a'); tg.addColorStop(0.45, '#0e2146'); tg.addColorStop(1, '#071226');
    U.rr(ctx, -17, -168, 34, 280, 11); ctx.fillStyle = tg; ctx.fill();
    ctx.strokeStyle = 'rgba(3, 8, 20, 0.85)'; ctx.lineWidth = 3; ctx.stroke();
    // armour stripe
    ctx.fillStyle = U.shade(P, -0.05);
    U.rr(ctx, -17, -82, 34, 42, 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    U.rr(ctx, -13, -164, 6, 268, 3); ctx.fill();
    // gold bands
    for (let k = 0; k < 3; k++) {
      const by = -116 + k * 92;
      const bandG = ctx.createLinearGradient(-18, 0, 18, 0);
      bandG.addColorStop(0, '#ffe58d'); bandG.addColorStop(0.5, '#ffc84a'); bandG.addColorStop(1, '#b87a1d');
      U.rr(ctx, -19, by, 38, 13, 5); ctx.fillStyle = bandG; ctx.fill();
      ctx.strokeStyle = 'rgba(60, 35, 5, 0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
    }
    // muzzle collar
    U.rr(ctx, -21, -176, 42, 20, 8); ctx.fillStyle = U.shade(S, -0.08); ctx.fill();
    ctx.strokeStyle = 'rgba(4, 9, 20, 0.82)'; ctx.lineWidth = 3; ctx.stroke();
    // glowing shell / fuse star at the muzzle
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const orb = ctx.createRadialGradient(0, -193, 1, 0, -193, 36);
    orb.addColorStop(0, 'rgba(255,255,255,0.98)');
    orb.addColorStop(0.24, U.rgba(P, 0.9));
    orb.addColorStop(0.52, U.rgba(S, 0.42));
    orb.addColorStop(1, U.rgba(P, 0));
    ctx.fillStyle = orb; ctx.beginPath(); ctx.arc(0, -193, 36, 0, TAU); ctx.fill();
    ctx.restore();
    starPath(ctx, 0, -193, 17, 6.5, 8, t * 0.45 - Math.PI / 2);
    ctx.fillStyle = '#fff4c9'; ctx.fill();
    ctx.strokeStyle = U.rgba(P, 0.9); ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, -193, 4.2, 0, TAU); ctx.fill();
    ctx.restore();

    // Arms.
    const armOutline = 'rgba(5, 11, 26, 0.55)';
    // left arm: shoulder -> elbow -> fist on hip
    limb(ctx, [112, 208, 74, 258, 108, 297], 32, U.shade(P, -0.08), armOutline);
    limb(ctx, [79, 268, 98, 288], 27, S, armOutline);
    ctx.fillStyle = S; ctx.strokeStyle = armOutline; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(75, 258, 16, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = U.shade(S, 0.28); ctx.beginPath(); ctx.arc(71, 254, 5.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#0c1a36'; ctx.beginPath(); ctx.arc(111, 300, 16, 0, TAU); ctx.fill(); ctx.stroke();
    // right arm: shoulder -> elbow -> grip
    limb(ctx, [248, 208, 291, 247, 270, 280], 32, U.shade(P, -0.1), armOutline);
    limb(ctx, [288, 251, 273, 274], 27, S, armOutline);
    ctx.fillStyle = S; ctx.strokeStyle = armOutline; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(292, 247, 16, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = U.shade(S, 0.28); ctx.beginPath(); ctx.arc(288, 243, 5.5, 0, TAU); ctx.fill();

    ctx.save();
    ctx.scale(breathe, 1 - (breathe - 1) * 0.5);

    // Torso.
    ctx.beginPath();
    ctx.moveTo(96, 212);
    ctx.quadraticCurveTo(102, 184, 136, 180);
    ctx.lineTo(224, 180);
    ctx.quadraticCurveTo(258, 184, 264, 212);
    ctx.quadraticCurveTo(272, 248, 242, 298);
    ctx.lineTo(118, 298);
    ctx.quadraticCurveTo(88, 248, 96, 212);
    ctx.closePath();
    const tg2 = ctx.createLinearGradient(95, 180, 250, 304);
    tg2.addColorStop(0, U.mix(P, '#ffffff', 0.34));
    tg2.addColorStop(0.38, P);
    tg2.addColorStop(1, U.shade(P, -0.34));
    ctx.fillStyle = tg2; ctx.fill();
    ctx.strokeStyle = darkEdge; ctx.lineWidth = 3.2; ctx.stroke();

    // Chest panel shading + harness straps.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(96, 212); ctx.quadraticCurveTo(102, 184, 136, 180); ctx.lineTo(224, 180);
    ctx.quadraticCurveTo(258, 184, 264, 212); ctx.quadraticCurveTo(272, 248, 242, 298);
    ctx.lineTo(118, 298); ctx.quadraticCurveTo(88, 248, 96, 212); ctx.closePath();
    ctx.clip();
    ctx.strokeStyle = 'rgba(6, 13, 30, 0.34)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(130, 182); ctx.lineTo(166, 282); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(230, 182); ctx.lineTo(194, 282); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 235, 180, 0.28)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(133, 183); ctx.lineTo(169, 282); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(227, 183); ctx.lineTo(191, 282); ctx.stroke();
    // highlight sweep across the upper chest
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath(); ctx.ellipse(144, 214, 34, 52, 0.38, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(4, 10, 24, 0.2)';
    ctx.fillRect(214, 186, 60, 114);
    ctx.restore();

    // Chest crest.
    ctx.fillStyle = '#08142d';
    ctx.beginPath(); ctx.arc(180, 236, 28, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#ffd257'; ctx.lineWidth = 4.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(180, 236, 22.5, 0, TAU); ctx.stroke();
    starPath(ctx, 180, 236, 17, 6.2, 8, t * 0.22 - Math.PI / 2);
    const eg = ctx.createLinearGradient(164, 220, 196, 252);
    eg.addColorStop(0, U.mix(P, '#ffffff', 0.45)); eg.addColorStop(1, P);
    ctx.fillStyle = eg; ctx.fill();
    ctx.fillStyle = V; ctx.beginPath(); ctx.arc(180, 236, 4.4, 0, TAU); ctx.fill();

    // Belt + buckle.
    U.rr(ctx, 116, 280, 128, 23, 10);
    const beltG = ctx.createLinearGradient(0, 280, 0, 303);
    beltG.addColorStop(0, '#1b3260'); beltG.addColorStop(1, '#081226');
    ctx.fillStyle = beltG; ctx.fill(); ctx.strokeStyle = 'rgba(3, 8, 20, 0.8)'; ctx.lineWidth = 2.6; ctx.stroke();
    U.rr(ctx, 165, 278, 30, 26, 7); ctx.fillStyle = '#ffd257'; ctx.fill();
    ctx.strokeStyle = 'rgba(72, 42, 6, 0.65)'; ctx.lineWidth = 2; ctx.stroke();
    starPath(ctx, 180, 291, 8, 3.4, 5, -Math.PI / 2); ctx.fillStyle = '#1b2440'; ctx.fill();

    // Shoulder epaulettes (bright trim, gold fringe).
    for (let k = 0; k < 2; k++) {
      ctx.save();
      const sx = k === 0 ? 112 : 248;
      ctx.translate(sx, 196);
      ctx.rotate(k === 0 ? -0.2 : 0.2);
      const x0 = k === 0 ? -42 : -18;
      const epG = ctx.createLinearGradient(0, -16, 0, 16);
      epG.addColorStop(0, U.shade(S, 0.34)); epG.addColorStop(0.55, S); epG.addColorStop(1, U.shade(S, -0.28));
      U.rr(ctx, x0, -15, 60, 30, 14); ctx.fillStyle = epG; ctx.fill();
      ctx.strokeStyle = 'rgba(5, 11, 26, 0.62)'; ctx.lineWidth = 2.6; ctx.stroke();
      // fringe
      ctx.strokeStyle = U.shade(S, -0.25); ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      const fx = k === 0 ? -45 : 39;
      for (let f = 0; f < 4; f++) {
        const fy = -10 + f * 7;
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx - (k === 0 ? 6 : -6), fy + 2.5); ctx.stroke();
      }
      // button
      ctx.fillStyle = '#ffd257'; ctx.beginPath(); ctx.arc(k === 0 ? -24 : 24, 0, 4, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(80, 46, 5, 0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
    }

    ctx.restore(); // breathe

    // Grip hand on the launcher (in front of tube).
    ctx.fillStyle = '#0c1a36'; ctx.strokeStyle = armOutline; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(270, 283, 16.5, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = U.shade(S, 0.05);
    U.rr(ctx, 259, 273, 23, 7, 3.5); ctx.fill();

    /* ---------------- neck + helmet ---------------- */
    U.rr(ctx, 154, 162, 52, 34, 12); ctx.fillStyle = '#0a1730'; ctx.fill();
    ctx.strokeStyle = 'rgba(3, 8, 20, 0.8)'; ctx.lineWidth = 2.5; ctx.stroke();

    // Helmet base.
    const hg = ctx.createRadialGradient(164, 106, 8, 184, 140, 78);
    hg.addColorStop(0, U.mix(P, '#ffffff', 0.36)); hg.addColorStop(0.5, P); hg.addColorStop(1, U.shade(P, -0.36));
    ctx.beginPath(); ctx.ellipse(180, 134, 55, 58, 0, 0, TAU); ctx.fillStyle = hg; ctx.fill();
    ctx.strokeStyle = darkEdge; ctx.lineWidth = 3.2; ctx.stroke();
    // ear modules
    for (let k = 0; k < 2; k++) {
      const ex = k === 0 ? 125 : 235;
      ctx.fillStyle = S; ctx.beginPath(); ctx.arc(ex, 142, 16, 0, TAU); ctx.fill();
      ctx.strokeStyle = darkEdge; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.fillStyle = U.shade(S, -0.3); ctx.beginPath(); ctx.arc(ex, 142, 8.5, 0, TAU); ctx.fill();
      ctx.fillStyle = U.rgba(V, 0.85); ctx.beginPath(); ctx.arc(ex, 142, 3.2, 0, TAU); ctx.fill();
    }
    // jaw guard
    const jg = ctx.createLinearGradient(0, 146, 0, 190);
    jg.addColorStop(0, U.mix(P, '#071022', 0.25)); jg.addColorStop(1, U.mix(P, '#071022', 0.55));
    U.rr(ctx, 144, 148, 72, 42, 18); ctx.fillStyle = jg; ctx.fill();
    ctx.strokeStyle = darkEdge; ctx.lineWidth = 2.8; ctx.stroke();
    ctx.fillStyle = '#071022'; U.rr(ctx, 167, 168, 26, 6, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; U.rr(ctx, 168, 159, 24, 3, 1.5); ctx.fill();

    // Visor glow + glass.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const vglow = ctx.createRadialGradient(180, 133, 8, 180, 133, 82);
    vglow.addColorStop(0, U.rgba(V, 0.28)); vglow.addColorStop(1, U.rgba(V, 0));
    ctx.fillStyle = vglow; ctx.beginPath(); ctx.ellipse(180, 133, 82, 46, 0, 0, TAU); ctx.fill();
    ctx.restore();
    const vg = ctx.createLinearGradient(0, 118, 0, 148);
    vg.addColorStop(0, U.mix(V, '#ffffff', 0.55)); vg.addColorStop(0.45, V); vg.addColorStop(1, U.shade(V, -0.3));
    U.rr(ctx, 127, 117, 106, 32, 16); ctx.fillStyle = vg; ctx.fill();
    ctx.strokeStyle = '#061020'; ctx.lineWidth = 4; ctx.stroke();
    // visor highlight + travelling glint
    ctx.save();
    U.rr(ctx, 130, 120, 100, 26, 13); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    U.rr(ctx, 140, 122, 50, 5, 2.5); ctx.fill();
    const gl = ((t * 0.32) % 1.25) - 0.1;
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(128 + gl * 110, 116); ctx.lineTo(146 + gl * 110, 116); ctx.lineTo(132 + gl * 110, 150); ctx.lineTo(114 + gl * 110, 150); ctx.closePath(); ctx.fill();
    ctx.restore();

    /* ---------------- headgear styles ---------------- */
    if (style === 'bicorne') {
      // plume
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#ff4f9a'; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(258, 80); ctx.quadraticCurveTo(304, 62, 294, 16); ctx.stroke();
      ctx.strokeStyle = U.shade(P, 0.15); ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(262, 78); ctx.quadraticCurveTo(300, 58, 288, 20); ctx.stroke();
      // hat body
      ctx.beginPath();
      ctx.moveTo(66, 100);
      ctx.quadraticCurveTo(122, 62, 180, 63);
      ctx.quadraticCurveTo(238, 62, 294, 100);
      ctx.quadraticCurveTo(270, 116, 238, 116);
      ctx.lineTo(238, 128);
      ctx.quadraticCurveTo(180, 140, 122, 128);
      ctx.lineTo(122, 116);
      ctx.quadraticCurveTo(90, 116, 66, 100);
      ctx.closePath();
      const hbg = ctx.createLinearGradient(0, 62, 0, 138);
      hbg.addColorStop(0, '#243c72'); hbg.addColorStop(0.55, '#12234a'); hbg.addColorStop(1, '#081329');
      ctx.fillStyle = hbg; ctx.fill();
      ctx.strokeStyle = 'rgba(3, 8, 20, 0.82)'; ctx.lineWidth = 3.2; ctx.stroke();
      // gold piping
      ctx.strokeStyle = '#ffd257'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(78, 99); ctx.quadraticCurveTo(124, 71, 180, 71); ctx.quadraticCurveTo(236, 71, 282, 99); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 210, 87, 0.55)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(124, 128); ctx.quadraticCurveTo(180, 139, 236, 128); ctx.stroke();
      // braid dots
      ctx.fillStyle = '#ffe38a';
      for (let k = 0; k < 7; k++) {
        const bx = 128 + k * 17.3, by = 123 + Math.sin((k / 6) * Math.PI) * 7.5;
        ctx.beginPath(); ctx.arc(bx, by, 2.4, 0, TAU); ctx.fill();
      }
      // cockade
      ctx.fillStyle = P; ctx.beginPath(); ctx.arc(180, 94, 16, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#ffd257'; ctx.lineWidth = 3; ctx.stroke();
      starPath(ctx, 180, 94, 10, 4, 8, -Math.PI / 2 + t * 0.15); ctx.fillStyle = '#fff2b8'; ctx.fill();
    } else if (style === 'beret') {
      ctx.strokeStyle = '#10203f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(204, 62); ctx.lineTo(210, 52); ctx.stroke();
      ctx.save();
      ctx.translate(190, 83); ctx.rotate(-0.17);
      const bg = ctx.createLinearGradient(0, -28, 0, 26);
      bg.addColorStop(0, U.shade(S, 0.34)); bg.addColorStop(0.5, S); bg.addColorStop(1, U.shade(S, -0.3));
      U.rr(ctx, -64, -27, 126, 50, 24); ctx.fillStyle = bg; ctx.fill();
      ctx.strokeStyle = 'rgba(4, 9, 22, 0.82)'; ctx.lineWidth = 3; ctx.stroke();
      U.rr(ctx, -54, 8, 108, 14, 7); ctx.fillStyle = 'rgba(4, 9, 22, 0.35)'; ctx.fill();
      // badge
      ctx.fillStyle = '#08142d'; ctx.beginPath(); ctx.arc(-25, 1, 16, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#ffd257'; ctx.lineWidth = 3; ctx.stroke();
      starPath(ctx, -25, 1, 10, 4.2, 8, -Math.PI / 2 + t * 0.1); ctx.fillStyle = P; ctx.fill();
      ctx.restore();
      // brow band
      ctx.strokeStyle = U.shade(S, -0.1); ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(180, 108, 53, 14, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    } else if (style === 'helm') {
      // crested fin
      ctx.beginPath();
      ctx.moveTo(180, 52); ctx.quadraticCurveTo(208, 72, 200, 108); ctx.lineTo(160, 108); ctx.quadraticCurveTo(152, 72, 180, 52); ctx.closePath();
      const fg = ctx.createLinearGradient(0, 50, 0, 110);
      fg.addColorStop(0, U.shade(S, 0.34)); fg.addColorStop(1, U.shade(S, -0.16));
      ctx.fillStyle = fg; ctx.fill();
      ctx.strokeStyle = 'rgba(4, 9, 22, 0.82)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = '#ffd257'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(180, 58); ctx.lineTo(180, 106); ctx.stroke();
      // brow band
      U.rr(ctx, 118, 99, 124, 22, 11);
      ctx.fillStyle = U.shade(S, -0.05); ctx.fill();
      ctx.strokeStyle = 'rgba(4, 9, 22, 0.82)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#08142d';
      ctx.beginPath(); ctx.arc(180, 110, 9, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffd257'; ctx.beginPath(); ctx.arc(180, 110, 4, 0, TAU); ctx.fill();
      for (let k = 0; k < 4; k++) {
        ctx.fillStyle = '#ffe38a';
        ctx.beginPath(); ctx.arc(136 + k * 29.3, 106, 2.8, 0, TAU); ctx.fill();
      }
    } else if (style === 'crown') {
      // velvet cap
      ctx.fillStyle = '#4a1030';
      ctx.beginPath(); ctx.ellipse(180, 86, 48, 34, 0, Math.PI, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(4, 9, 22, 0.82)'; ctx.lineWidth = 3; ctx.stroke();
      // crown points
      ctx.beginPath();
      ctx.moveTo(126, 108); ctx.lineTo(122, 62); ctx.lineTo(145, 80);
      ctx.lineTo(158, 46); ctx.lineTo(171, 76);
      ctx.lineTo(180, 36); ctx.lineTo(189, 76);
      ctx.lineTo(202, 46); ctx.lineTo(215, 80);
      ctx.lineTo(238, 62); ctx.lineTo(234, 108);
      ctx.closePath();
      const cg = ctx.createLinearGradient(0, 38, 0, 112);
      cg.addColorStop(0, '#fff2ad'); cg.addColorStop(0.5, '#ffd257'); cg.addColorStop(1, '#d9901c');
      ctx.fillStyle = cg; ctx.fill();
      ctx.strokeStyle = 'rgba(70, 40, 5, 0.8)'; ctx.lineWidth = 3; ctx.stroke();
      // jewels
      const jewels = [[126, 92, '#ff4f6a'], [155, 88, P], [180, 88, V], [205, 88, P], [234, 92, '#3cf6ff']];
      for (let k = 0; k < jewels.length; k++) {
        ctx.fillStyle = jewels[k][2]; ctx.beginPath(); ctx.arc(jewels[k][0], jewels[k][1], 5.5, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(60, 35, 5, 0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.beginPath(); ctx.arc(jewels[k][0] - 1.6, jewels[k][1] - 1.8, 1.6, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = '#fff2ad';
      for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc([122, 158, 180, 202, 238][k], [60, 44, 34, 44, 60][k], 4, 0, TAU); ctx.fill(); }
      // band
      U.rr(ctx, 124, 100, 112, 12, 5); ctx.fillStyle = 'rgba(120, 70, 10, 0.55)'; ctx.fill();
    }

    ctx.restore(); // upper-body bob

    /* ---------------- muzzle sparkles (world-space in logical frame) ---------------- */
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const mzx = 262 + Math.sin(0.16) * 193, mzy = 226 - Math.cos(0.16) * 193 + bob;
    const sparkCols = ['#ffffff', '#ffd257', P, V, S];
    for (let i = 0; i < 11; i++) {
      const a = t * (0.8 + (i % 3) * 0.25) + i * 1.7;
      const d = 15 + ((i * 13) % 26) + Math.sin(t * 2.4 + i) * 5;
      const sx = mzx + Math.cos(a) * d * 0.85, sy = mzy + Math.sin(a) * d;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 3.2 + i * 1.3));
      if (sx > 345 || sy < 4) continue;
      ctx.fillStyle = U.rgba(sparkCols[i % sparkCols.length], tw * 0.85);
      if (i % 2 === 0) {
        starPath(ctx, sx, sy, 3.6 + (i % 3), 1.1, 4, a * 0.6);
        ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(sx, sy, 1.7 + (i % 3) * 0.5, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();

    ctx.restore();
  }

  const HeroPreview = {
    draw: function (canvas, profile, t) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 8 || rect.height < 8) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.round(rect.width * dpr), ch = Math.round(rect.height * dpr);
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);
      const pal = FW.resolveSuit(profile.suit);
      drawHero(ctx, rect.width, rect.height, pal, pal.style, t);
    }
  };

  FW.drawHero = drawHero;
  FW.HeroPreview = HeroPreview;
  FW.starPath = starPath;
})();
