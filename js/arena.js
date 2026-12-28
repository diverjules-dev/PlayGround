/* FIREWORK-ER — pre-rendered Royal Gala arena + cached glow helpers */
(function () {
  'use strict';
  const FW = (window.FW = window.FW || {});
  const U = FW.U;
  const TAU = Math.PI * 2;
  const W = 2200, H = 1500;
  FW.WORLD_W = W; FW.WORLD_H = H;
  FW.ARENA_INSET = 78;

  FW.BRAZIERS = [
    [360, 360], [1840, 360], [360, 1140], [1840, 1140],
    [1100, 262], [1100, 1238], [556, 750], [1644, 750]
  ];
  FW.PLANTERS = [
    { x: 632, y: 424, w: 176, h: 92, cx: 720, cy: 470 },
    { x: 1392, y: 424, w: 176, h: 92, cx: 1480, cy: 470 },
    { x: 632, y: 984, w: 176, h: 92, cx: 720, cy: 1030 },
    { x: 1392, y: 984, w: 176, h: 92, cx: 1480, cy: 1030 }
  ];

  const glowCache = {};
  FW.glow = function (color) {
    if (glowCache[color]) return glowCache[color];
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    grad.addColorStop(0, 'rgba(255,255,255,0.98)');
    grad.addColorStop(0.16, U.rgba(color, 0.92));
    grad.addColorStop(0.46, U.rgba(color, 0.32));
    grad.addColorStop(1, U.rgba(color, 0));
    g.fillStyle = grad;
    g.fillRect(0, 0, 96, 96);
    glowCache[color] = c;
    return c;
  };

  function drawStar(c, cx, cy, outer, inner, points, rot) {
    c.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = rot + (i * Math.PI) / points;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath();
  }

  FW.buildArena = function () {
    const S = 1.5;
    const cvs = document.createElement('canvas');
    cvs.width = Math.round(W * S); cvs.height = Math.round(H * S);
    const c = cvs.getContext('2d');
    c.scale(S, S);
    const rr = U.rr;
    const cx = W / 2, cy = H / 2;

    /* ------------------------------------------------ stone courtyard */
    const base = c.createLinearGradient(0, 0, W, H);
    base.addColorStop(0, '#0c2338');
    base.addColorStop(0.5, '#081a2c');
    base.addColorStop(1, '#050f1f');
    c.fillStyle = base;
    c.fillRect(0, 0, W, H);

    // Flagstone grid.
    const T = 100;
    for (let gy = 0; gy < H / T; gy++) {
      for (let gx = 0; gx < W / T; gx++) {
        const even = (gx + gy) % 2 === 0;
        c.fillStyle = even ? 'rgba(160, 220, 235, 0.035)' : 'rgba(0, 0, 0, 0.085)';
        c.fillRect(gx * T, gy * T, T, T);
        if ((gx * 7 + gy * 13) % 11 === 0) {
          c.fillStyle = 'rgba(255, 220, 160, 0.026)';
          c.fillRect(gx * T + 8, gy * T + 8, T - 16, T - 16);
        }
      }
    }
    c.strokeStyle = 'rgba(140, 205, 225, 0.06)';
    c.lineWidth = 1;
    for (let x = 0; x <= W; x += T) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (let y = 0; y <= H; y += T) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }

    // Subtle colour pools on the stone.
    const pools = [
      [430, 480, 420, 'rgba(255, 140, 70, 0.09)'], [1770, 480, 420, 'rgba(60, 180, 255, 0.08)'],
      [430, 1040, 420, 'rgba(170, 90, 255, 0.08)'], [1770, 1040, 420, 'rgba(255, 80, 160, 0.07)']
    ];
    for (let i = 0; i < pools.length; i++) {
      const g = c.createRadialGradient(pools[i][0], pools[i][1], 10, pools[i][0], pools[i][1], pools[i][2]);
      g.addColorStop(0, pools[i][3]); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    }

    /* ------------------------------------------------ grand carpets to the plaza */
    const corners = [[70, 70, 1], [W - 70, 70, -1], [W - 70, H - 70, -1], [70, H - 70, 1]];
    for (let i = 0; i < 4; i++) {
      const cxn = corners[i][0], cyn = corners[i][1], sxn = corners[i][2], syn = corners[i][3];
      const dx = cx - cxn, dy = cy - cyn;
      const len = Math.sqrt(dx * dx + dy * dy) - 470;
      if (len <= 0) continue;
      const ang = Math.atan2(dy, dx);
      c.save();
      c.translate(cxn, cyn); c.rotate(ang);
      c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(26, -62, len, 128);
      const cg = c.createLinearGradient(0, 0, len, 0);
      cg.addColorStop(0, 'rgba(28, 52, 112, 0.76)'); cg.addColorStop(1, 'rgba(28, 58, 120, 0.44)');
      c.fillStyle = cg; c.fillRect(40, -52, len, 104);
      c.strokeStyle = 'rgba(255, 210, 120, 0.42)'; c.lineWidth = 3;
      c.strokeRect(42, -50, len - 4, 100);
      c.strokeStyle = 'rgba(255, 210, 120, 0.18)'; c.lineWidth = 1.4;
      c.strokeRect(54, -38, len - 28, 76);
      // diamond motif along the runner
      c.fillStyle = 'rgba(255, 210, 120, 0.16)';
      for (let d = 110; d < len; d += 120) {
        c.save(); c.translate(d, 0); c.rotate(Math.PI / 4); c.fillRect(-13, -13, 26, 26); c.restore();
      }
      c.restore();
    }

    /* ------------------------------------------------ central plaza */
    let pg = c.createRadialGradient(cx, cy, 30, cx, cy, 472);
    pg.addColorStop(0, 'rgba(26, 54, 104, 0.72)');
    pg.addColorStop(0.62, 'rgba(15, 38, 76, 0.64)');
    pg.addColorStop(0.9, 'rgba(10, 28, 60, 0.54)');
    pg.addColorStop(1, 'rgba(8, 22, 48, 0.22)');
    c.fillStyle = pg; c.beginPath(); c.arc(cx, cy, 470, 0, TAU); c.fill();

    // Outer rings.
    c.strokeStyle = 'rgba(255, 206, 108, 0.55)'; c.lineWidth = 12;
    c.beginPath(); c.arc(cx, cy, 464, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(8, 16, 34, 0.7)'; c.lineWidth = 3;
    c.beginPath(); c.arc(cx, cy, 474, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(60, 246, 255, 0.26)'; c.lineWidth = 2;
    c.beginPath(); c.arc(cx, cy, 440, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255, 206, 108, 0.3)'; c.lineWidth = 2;
    c.beginPath(); c.arc(cx, cy, 392, 0, TAU); c.stroke();
    c.save(); c.setLineDash([5, 17]); c.strokeStyle = 'rgba(255, 206, 108, 0.42)'; c.lineWidth = 3;
    c.beginPath(); c.arc(cx, cy, 416, 0, TAU); c.stroke(); c.restore();

    // Radial rays + tick ring.
    c.save(); c.translate(cx, cy);
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU;
      c.strokeStyle = i % 4 === 0 ? 'rgba(255, 210, 120, 0.2)' : 'rgba(120, 210, 255, 0.09)';
      c.lineWidth = i % 4 === 0 ? 2.4 : 1;
      c.beginPath();
      c.moveTo(Math.cos(a) * 198, Math.sin(a) * 198);
      c.lineTo(Math.cos(a) * (i % 4 === 0 ? 384 : 330), Math.sin(a) * (i % 4 === 0 ? 384 : 330));
      c.stroke();
    }
    // Tick ring around 360.
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * TAU;
      c.strokeStyle = 'rgba(255, 206, 108, 0.3)'; c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(Math.cos(a) * 358, Math.sin(a) * 358);
      c.lineTo(Math.cos(a) * 368, Math.sin(a) * 368);
      c.stroke();
    }
    // Compass star.
    for (let k = 0; k < 2; k++) {
      c.save(); c.rotate(k * Math.PI / 4);
      drawStar(c, 0, 0, k === 0 ? 330 : 260, k === 0 ? 58 : 44, 4, -Math.PI / 2);
      c.fillStyle = k === 0 ? 'rgba(255, 206, 108, 0.075)' : 'rgba(60, 190, 255, 0.06)';
      c.fill();
      c.strokeStyle = k === 0 ? 'rgba(255, 206, 108, 0.22)' : 'rgba(60, 190, 255, 0.18)';
      c.lineWidth = 2; c.stroke();
      c.restore();
    }
    // Firework emblem in the middle: layered petals.
    const petals = [
      { n: 24, r1: 48, r2: 190, col: 'rgba(255, 206, 108, 0.17)', w: 5 },
      { n: 24, r1: 44, r2: 150, col: 'rgba(255, 79, 154, 0.16)', w: 4 },
      { n: 16, r1: 38, r2: 105, col: 'rgba(60, 246, 255, 0.2)', w: 5 }
    ];
    for (let p = 0; p < petals.length; p++) {
      const pt = petals[p];
      c.strokeStyle = pt.col; c.lineWidth = pt.w; c.lineCap = 'round';
      for (let i = 0; i < pt.n; i++) {
        const a = (i / pt.n) * TAU + p * 0.13;
        c.beginPath();
        c.moveTo(Math.cos(a) * pt.r1, Math.sin(a) * pt.r1);
        c.lineTo(Math.cos(a) * pt.r2, Math.sin(a) * pt.r2);
        c.stroke();
        c.fillStyle = pt.col;
        c.beginPath(); c.arc(Math.cos(a) * pt.r2, Math.sin(a) * pt.r2, 4.2, 0, TAU); c.fill();
      }
    }
    // Inner golden medallion.
    const mg = c.createRadialGradient(-24, -28, 6, 0, 0, 108);
    mg.addColorStop(0, 'rgba(255, 225, 150, 0.34)'); mg.addColorStop(0.55, 'rgba(140, 90, 40, 0.28)'); mg.addColorStop(1, 'rgba(20, 30, 60, 0.5)');
    c.fillStyle = mg; c.beginPath(); c.arc(0, 0, 102, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255, 210, 120, 0.72)'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 102, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(8, 14, 32, 0.7)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 110, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255, 210, 120, 0.4)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 86, 0, TAU); c.stroke();
    // Crown-star crest.
    c.save(); c.rotate(-Math.PI / 2);
    c.beginPath();
    c.moveTo(-52, 24); c.lineTo(-58, -18); c.lineTo(-30, 2); c.lineTo(-18, -40);
    c.lineTo(0, -8); c.lineTo(18, -40); c.lineTo(30, 2); c.lineTo(58, -18); c.lineTo(52, 24); c.closePath();
    c.fillStyle = 'rgba(255, 210, 120, 0.72)'; c.fill();
    c.strokeStyle = 'rgba(70, 40, 8, 0.7)'; c.lineWidth = 3; c.stroke();
    c.fillStyle = 'rgba(255, 79, 154, 0.85)';
    for (let j = -1; j <= 1; j++) { c.beginPath(); c.arc(j * 26, 12, 6, 0, TAU); c.fill(); }
    c.restore();
    c.fillStyle = 'rgba(60, 246, 255, 0.8)';
    c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.75)';
    c.beginPath(); c.arc(-2, -2, 4, 0, TAU); c.fill();
    c.restore();

    // Lower plaza boundary halo.
    c.strokeStyle = 'rgba(0, 0, 0, 0.35)'; c.lineWidth = 18;
    c.beginPath(); c.arc(cx, cy, 480, 0, TAU); c.stroke();

    /* ------------------------------------------------ corner ornaments */
    const cornerDeco = [[200, 200], [W - 200, 200], [W - 200, H - 200], [200, H - 200]];
    for (let i = 0; i < 4; i++) {
      const [dx, dy] = cornerDeco[i];
      c.save(); c.translate(dx, dy);
      c.strokeStyle = 'rgba(255, 210, 120, 0.24)'; c.lineWidth = 4;
      c.beginPath(); c.arc(0, 0, 96, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(60, 246, 255, 0.16)'; c.lineWidth = 2;
      c.beginPath(); c.arc(0, 0, 76, 0, TAU); c.stroke();
      drawStar(c, 0, 0, 48, 18, 8, i * Math.PI / 4);
      c.fillStyle = 'rgba(255, 210, 120, 0.13)'; c.fill();
      c.strokeStyle = 'rgba(255, 210, 120, 0.28)'; c.lineWidth = 2; c.stroke();
      c.restore();
    }

    /* ------------------------------------------------ planters (obstacles) */
    for (let i = 0; i < FW.PLANTERS.length; i++) {
      const p = FW.PLANTERS[i];
      c.save();
      c.fillStyle = 'rgba(0, 0, 0, 0.4)';
      rr(c, p.x + 8, p.y + 14, p.w, p.h, 28); c.fill();
      // stone rim
      const rim = c.createLinearGradient(p.x, p.y, p.x + p.w, p.y + p.h);
      rim.addColorStop(0, '#33517a'); rim.addColorStop(0.5, '#1a2f52'); rim.addColorStop(1, '#0e1d37');
      rr(c, p.x - 9, p.y - 9, p.w + 18, p.h + 18, 30); c.fillStyle = rim; c.fill();
      c.strokeStyle = 'rgba(255, 210, 120, 0.62)'; c.lineWidth = 3; c.stroke();
      // soil
      rr(c, p.x + 2, p.y + 2, p.w - 4, p.h - 4, 21); c.fillStyle = '#101c27'; c.fill();
      // clipped hedge
      c.save();
      rr(c, p.x + 2, p.y + 2, p.w - 4, p.h - 4, 21); c.clip();
      for (let k = 0; k < 16; k++) {
        const hx = p.x + 18 + (k % 8) * 20 + (Math.floor(k / 8) % 2) * 9;
        const hy = p.y + 23 + Math.floor(k / 8) * 42;
        const hg = c.createRadialGradient(hx - 5, hy - 7, 2, hx, hy, 24);
        hg.addColorStop(0, '#1c6a56'); hg.addColorStop(0.55, '#0f463e'); hg.addColorStop(1, '#082a2b');
        c.fillStyle = hg; c.beginPath(); c.arc(hx, hy, 22, 0, TAU); c.fill();
      }
      // little glowing flowers
      const cols = ['#ff5fa8', '#ffd257', '#3cf6ff', '#b48cff'];
      for (let f = 0; f < 9; f++) {
        const fx = p.x + 24 + ((f * 47) % (p.w - 48));
        const fy = p.y + 18 + ((f * 31) % (p.h - 36));
        c.fillStyle = U.rgba(cols[f % cols.length], 0.85);
        c.beginPath(); c.arc(fx, fy, 3.2, 0, TAU); c.fill();
      }
      c.restore();
      // corner studs
      c.fillStyle = 'rgba(255, 218, 130, 0.9)';
      for (let s = 0; s < 2; s++) {
        c.beginPath(); c.arc(s === 0 ? p.x - 2 : p.x + p.w + 2, p.y + p.h / 2, 4.2, 0, TAU); c.fill();
      }
      c.restore();
    }

    /* ------------------------------------------------ braziers (obstacles) */
    for (let i = 0; i < FW.BRAZIERS.length; i++) {
      const bx = FW.BRAZIERS[i][0], by = FW.BRAZIERS[i][1];
      c.save();
      c.fillStyle = 'rgba(0, 0, 0, 0.42)'; c.beginPath(); c.ellipse(bx + 4, by + 12, 42, 22, 0, 0, TAU); c.fill();
      // stone plinth
      const pl = c.createLinearGradient(bx - 36, by - 28, bx + 36, by + 36);
      pl.addColorStop(0, '#37527b'); pl.addColorStop(1, '#0e1d38');
      c.beginPath(); c.arc(bx, by, 39, 0, TAU); c.fillStyle = pl; c.fill();
      c.strokeStyle = 'rgba(255, 210, 120, 0.58)'; c.lineWidth = 3; c.stroke();
      // bronze bowl
      const bw = c.createRadialGradient(bx - 10, by - 12, 3, bx, by, 31);
      bw.addColorStop(0, '#ffe394'); bw.addColorStop(0.42, '#c4872e'); bw.addColorStop(1, '#4d2c12');
      c.beginPath(); c.arc(bx, by, 29, 0, TAU); c.fillStyle = bw; c.fill();
      c.strokeStyle = 'rgba(50, 26, 6, 0.8)'; c.lineWidth = 2.4; c.stroke();
      // glowing coals
      c.beginPath(); c.arc(bx, by, 21, 0, TAU); c.fillStyle = '#2a0d08'; c.fill();
      for (let k = 0; k < 6; k++) {
        const a = k * 1.3 + i, d = 5 + (k % 3) * 4;
        c.fillStyle = k % 2 ? '#ffb23c' : '#ff5a2a';
        c.beginPath(); c.arc(bx + Math.cos(a) * d, by + Math.sin(a) * d, 4.6 - (k % 2), 0, TAU); c.fill();
      }
      c.fillStyle = 'rgba(255, 244, 190, 0.95)';
      c.beginPath(); c.arc(bx, by, 5.2, 0, TAU); c.fill();
      c.restore();
    }

    /* ------------------------------------------------ perimeter wall + banners */
    const wall = 70;
    const wg = c.createLinearGradient(0, 0, 0, wall);
    wg.addColorStop(0, '#0a1730'); wg.addColorStop(1, '#13274a');
    c.fillStyle = wg;
    c.fillRect(0, 0, W, wall); c.fillRect(0, H - wall, W, wall);
    c.fillRect(0, 0, wall, H); c.fillRect(W - wall, 0, wall, H);
    c.fillStyle = '#071124';
    c.fillRect(0, 0, W, 10); c.fillRect(0, H - 10, W, 10); c.fillRect(0, 0, 10, H); c.fillRect(W - 10, 0, 10, H);
    // inner gold trim
    c.strokeStyle = 'rgba(255, 210, 120, 0.55)'; c.lineWidth = 4;
    c.strokeRect(wall - 8, wall - 8, W - (wall - 8) * 2, H - (wall - 8) * 2);
    c.strokeStyle = 'rgba(60, 246, 255, 0.16)'; c.lineWidth = 2;
    c.strokeRect(wall - 20, wall - 20, W - (wall - 20) * 2, H - (wall - 20) * 2);

    // Wall pilasters and banners.
    const star = (sx, sy, r, col) => { drawStar(c, sx, sy, r, r * 0.42, 8, -Math.PI / 2); c.fillStyle = col; c.fill(); };
    for (let x = 220; x < W - 150; x += 220) {
      for (let side = 0; side < 2; side++) {
        const y = side === 0 ? 35 : H - 35;
        const bg = c.createLinearGradient(0, y - 26, 0, y + 26);
        bg.addColorStop(0, '#274470'); bg.addColorStop(1, '#0c1a36');
        rr(c, x - 23, y - 28, 46, 56, 7); c.fillStyle = bg; c.fill();
        c.strokeStyle = 'rgba(255, 210, 120, 0.5)'; c.lineWidth = 2; c.stroke();
        star(x, y, 11, 'rgba(255, 210, 120, 0.8)');
      }
    }
    for (let y = 230; y < H - 180; y += 220) {
      for (let side = 0; side < 2; side++) {
        const x = side === 0 ? 35 : W - 35;
        rr(c, x - 28, y - 23, 56, 46, 7);
        const bg = c.createLinearGradient(x - 26, 0, x + 26, 0);
        bg.addColorStop(0, '#274470'); bg.addColorStop(1, '#0c1a36');
        c.fillStyle = bg; c.fill();
        c.strokeStyle = 'rgba(255, 210, 120, 0.5)'; c.lineWidth = 2; c.stroke();
        star(x, y, 11, 'rgba(255, 210, 120, 0.8)');
      }
    }
    // Banners hanging just inside the wall.
    function banner(bx, by, w, h, flip, colA, colB) {
      c.save(); c.translate(bx, by);
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(-w / 2 + 3, 4, w, h);
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, colA); g.addColorStop(1, colB);
      c.beginPath();
      c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0); c.lineTo(w / 2, h - 20);
      c.lineTo(0, h); c.lineTo(-w / 2, h - 20); c.closePath();
      c.fillStyle = g; c.fill();
      c.strokeStyle = 'rgba(255, 210, 120, 0.72)'; c.lineWidth = 3; c.stroke();
      c.strokeStyle = 'rgba(255, 210, 120, 0.35)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(-w / 2 + 10, 12); c.lineTo(w / 2 - 10, 12); c.stroke();
      star(0, h * 0.42, 20, 'rgba(255, 215, 110, 0.9)');
      c.fillStyle = 'rgba(60, 246, 255, 0.5)';
      c.beginPath(); c.arc(0, h * 0.42, 4, 0, TAU); c.fill();
      c.restore();
    }
    const bn = [[550, 76], [1650, 76], [550, H - 76], [1650, H - 76], [76, 490], [W - 76, 490], [76, 1010], [W - 76, 1010]];
    for (let i = 0; i < bn.length; i++) {
      const vert = i >= 4;
      if (!vert) banner(bn[i][0], bn[i][1], 66, 132, false, '#203a80', '#101d47');
      else {
        c.save(); c.translate(bn[i][0], bn[i][1]); c.rotate(Math.PI / 2);
        banner(0, 0, 62, 124, true, '#5a1f52', '#2b1238');
        c.restore();
      }
    }

    // Heavy inner shadow around the edge of the courtyard.
    const edge = c.createLinearGradient(0, wall, 0, wall + 120);
    edge.addColorStop(0, 'rgba(1, 4, 12, 0.55)'); edge.addColorStop(1, 'rgba(1, 4, 12, 0)');
    c.fillStyle = edge; c.fillRect(wall, wall, W - wall * 2, 120);
    const edge2 = c.createLinearGradient(0, H - wall - 120, 0, H - wall);
    edge2.addColorStop(0, 'rgba(1, 4, 12, 0)'); edge2.addColorStop(1, 'rgba(1, 4, 12, 0.55)');
    c.fillStyle = edge2; c.fillRect(wall, H - wall - 120, W - wall * 2, 120);
    const edge3 = c.createLinearGradient(wall, 0, wall + 120, 0);
    edge3.addColorStop(0, 'rgba(1, 4, 12, 0.5)'); edge3.addColorStop(1, 'rgba(1, 4, 12, 0)');
    c.fillStyle = edge3; c.fillRect(wall, wall, 120, H - wall * 2);
    const edge4 = c.createLinearGradient(W - wall - 120, 0, W - wall, 0);
    edge4.addColorStop(0, 'rgba(1, 4, 12, 0)'); edge4.addColorStop(1, 'rgba(1, 4, 12, 0.5)');
    c.fillStyle = edge4; c.fillRect(W - wall - 120, wall, 120, H - wall * 2);

    // Soft film-grain-ish dust specks.
    for (let i = 0; i < 420; i++) {
      const x = 80 + Math.random() * (W - 160), y = 80 + Math.random() * (H - 160);
      c.fillStyle = 'rgba(255,255,255,' + (0.012 + Math.random() * 0.026).toFixed(3) + ')';
      c.fillRect(x, y, 1.5 + Math.random() * 1.5, 1.5 + Math.random() * 1.5);
    }
    return cvs;
  };
})();
