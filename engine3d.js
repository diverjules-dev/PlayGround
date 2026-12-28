/* IRONCLAD 3D toolkit: tiny software renderer on Canvas 2D (no external dependencies). */
'use strict';
const PI = Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vMul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const vNorm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
function rotXYZ(v, rx = 0, ry = 0, rz = 0) {
  let [x, y, z] = v;
  if (rz) { const c = Math.cos(rz), s = Math.sin(rz); [x, y] = [x * c - y * s, x * s + y * c]; }
  if (rx) { const c = Math.cos(rx), s = Math.sin(rx); [y, z] = [y * c - z * s, y * s + z * c]; }
  if (ry) { const c = Math.cos(ry), s = Math.sin(ry); [x, z] = [x * c + z * s, -x * s + z * c]; }
  return [x, y, z];
}

/* ---------- geometry primitives (model space: X right, Y up, Z forward) ---------- */
function box(m, x, y, z, w, h, d, mat, rx = 0, ry = 0, rz = 0) {
  const hx = w / 2, hy = h / 2, hz = d / 2;
  const C = [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz], [-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]];
  const P = C.map(p => { const q = rotXYZ(p, rx, ry, rz); return [q[0] + x, q[1] + y, q[2] + z]; });
  const N = fn => rotXYZ(fn, rx, ry, rz);
  const F = [
    [[4, 5, 6, 7], N([0, 0, 1])], [[1, 0, 3, 2], N([0, 0, -1])],
    [[5, 1, 2, 6], N([1, 0, 0])], [[0, 4, 7, 3], N([-1, 0, 0])],
    [[7, 6, 2, 3], N([0, 1, 0])], [[0, 1, 5, 4], N([0, -1, 0])]
  ];
  for (const [idx, n] of F) m.push({ v: idx.map(i => P[i]), n, m: mat });
}
function cyl(m, x, y, z, r, len, mat, o = {}) {
  const seg = o.seg || 8, taper = o.taper === undefined ? 1 : o.taper, rx = o.rx || 0, ry = o.ry || 0, rz = o.rz || 0;
  const z0 = -len / 2, z1 = len / 2, r0 = r, r1 = r * taper;
  const tf = p => { const q = rotXYZ(p, rx, ry, rz); return [q[0] + x, q[1] + y, q[2] + z]; };
  const tn = n => rotXYZ(n, rx, ry, rz);
  const ring = (rad, zz) => { const a = []; for (let i = 0; i < seg; i++) { const t = i / seg * PI * 2; a.push([Math.cos(t) * rad, Math.sin(t) * rad, zz]); } return a; };
  if (o.cap !== false) {
    const a0 = ring(r1, z1).map(tf), a1 = ring(r0, z0).map(tf).reverse();
    m.push({ v: a0, n: tn([0, 0, 1]), m: mat }); m.push({ v: a1, n: tn([0, 0, -1]), m: mat });
  }
  const b0 = ring(r0, z0), b1 = ring(r1, z1);
  for (let i = 0; i < seg; i++) {
    const j = (i + 1) % seg, t = (i + 0.5) / seg * PI * 2;
    m.push({ v: [tf(b0[i]), tf(b0[j]), tf(b1[j]), tf(b1[i])], n: tn([Math.cos(t), Math.sin(t), 0]), m: mat });
  }
}
function sph(m, x, y, z, r, mat, o = {}) {
  const sl = o.slices || 8, rg = o.rings || 5, sx = o.sx || 1, sy = o.sy || 1, sz = o.sz || 1;
  const pt = (la, lo) => [x + Math.cos(la) * Math.cos(lo) * r * sx, y + Math.sin(la) * r * sy, z + Math.cos(la) * Math.sin(lo) * r * sz];
  const nm = (la, lo) => vNorm([Math.cos(la) * Math.cos(lo) / sx, Math.sin(la) / sy, Math.cos(la) * Math.sin(lo) / sz]);
  for (let i = 0; i < rg; i++) {
    const la0 = -PI / 2 + PI * i / rg, la1 = -PI / 2 + PI * (i + 1) / rg;
    for (let j = 0; j < sl; j++) {
      const lo0 = PI * 2 * j / sl, lo1 = PI * 2 * (j + 1) / sl;
      if (i === 0) m.push({ v: [pt(la0, (lo0 + lo1) / 2), pt(la1, lo1), pt(la1, lo0)], n: nm(la1, (lo0 + lo1) / 2), m: mat });
      else if (i === rg - 1) m.push({ v: [pt(la0, lo0), pt(la0, lo1), pt(la1, (lo0 + lo1) / 2)], n: nm(la0, (lo0 + lo1) / 2), m: mat });
      else m.push({ v: [pt(la0, lo0), pt(la0, lo1), pt(la1, lo1), pt(la1, lo0)], n: nm((la0 + la1) / 2, (lo0 + lo1) / 2), m: mat });
    }
  }
}
function tor(m, x, y, z, R, r, mat, o = {}) {
  const seg = o.seg || 12, tube = o.tube || 6, rx = o.rx || 0, ry = o.ry || 0, rz = o.rz || 0;
  const tf = p => { const q = rotXYZ(p, rx, ry, rz); return [q[0] + x, q[1] + y, q[2] + z]; };
  const tn = n => rotXYZ(n, rx, ry, rz);
  const P = [], N = [];
  for (let i = 0; i < seg; i++) {
    const a = i / seg * PI * 2, Prow = [], Nrow = [];
    for (let j = 0; j < tube; j++) {
      const b = j / tube * PI * 2, cr = R + r * Math.cos(b);
      Prow.push(tf([cr * Math.cos(a), r * Math.sin(b), cr * Math.sin(a)]));
      Nrow.push(tn([Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)]));
    }
    P.push(Prow); N.push(Nrow);
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < tube; j++) {
    const i2 = (i + 1) % seg, j2 = (j + 1) % tube;
    m.push({ v: [P[i][j], P[i2][j], P[i2][j2], P[i][j2]], n: N[i][j], m: mat });
  }
}
function blade(m, x, y, z, len, w, h, mat, o = {}) {
  const rx = o.rx || 0, ry = o.ry || 0, rz = o.rz || 0, l2 = len / 2, sh = len * 0.22;
  const tf = p => { const q = rotXYZ(p, rx, ry, rz); return [q[0] + x, q[1] + y, q[2] + z]; };
  const ring = zz => [[w / 2, 0, zz], [0, h / 2, zz], [-w / 2, 0, zz], [0, -h / 2, zz]].map(tf);
  const a = ring(-l2), b = ring(sh), tip = tf([0, 0, l2]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    m.push({ v: [a[i], a[j], b[j], b[i]], n: vNorm(vCross(vSub(a[j], a[i]), vSub(b[i], a[i]))), m: mat, double: true });
    m.push({ v: [b[i], b[j], tip], n: vNorm(vCross(vSub(b[j], b[i]), vSub(tip, b[i]))), m: mat, double: true });
  }
  m.push({ v: [a[0], a[1], a[2], a[3]], n: [0, 0, -1], m: mat, double: true });
}
function meshTransform(src, o = {}) {
  const sx = o.sx === undefined ? 1 : o.sx, sy = o.sy === undefined ? 1 : o.sy, sz = o.sz === undefined ? 1 : o.sz;
  const rx = o.rx || 0, ry = o.ry || 0, rz = o.rz || 0, tx = o.x || 0, ty = o.y || 0, tz = o.z || 0;
  return src.map(f => ({
    v: f.v.map(p => { const q = rotXYZ([p[0] * sx, p[1] * sy, p[2] * sz], rx, ry, rz); return [q[0] + tx, q[1] + ty, q[2] + tz]; }),
    n: vNorm(rotXYZ(f.n, rx, ry, rz)), m: f.m, double: f.double
  }));
}
function gridRepeat(fn, n, cb) { for (let i = 0; i < n; i++) cb(i, i - (n - 1) / 2); }

/* ---------- palette / lighting ---------- */
const _hexCache = new Map();
function hexRgb(h) {
  if (_hexCache.has(h)) return _hexCache.get(h);
  let s = String(h || '#8a98aa').replace('#', '');
  if (s.length === 3) s = s.split('').map(c => c + c).join('');
  const v = [parseInt(s.slice(0, 2), 16) || 0, parseInt(s.slice(2, 4), 16) || 0, parseInt(s.slice(4, 6), 16) || 0];
  _hexCache.set(h, v); return v;
}
const mixRgb = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mulRgb = (a, f) => [a[0] * f, a[1] * f, a[2] * f];
const rgbStr = (c, f = 1, a = 1) => `rgba(${clamp(Math.round(c[0] * f), 0, 255)},${clamp(Math.round(c[1] * f), 0, 255)},${clamp(Math.round(c[2] * f), 0, 255)},${a})`;
const _palCache = new Map();
function makePalette(paint, accent, glow) {
  const key = paint + '|' + accent + '|' + glow;
  if (_palCache.has(key)) return _palCache.get(key);
  const p = hexRgb(paint), a = hexRgb(accent), g = hexRgb(glow || accent), W = [255, 255, 255];
  const pal = {
    paint: p, paintHi: mixRgb(p, W, 0.26), paintLo: mulRgb(p, 0.56),
    accent: a, accentHi: mixRgb(a, W, 0.3), accentLo: mulRgb(a, 0.55),
    metal: [152, 167, 184], metalHi: [205, 216, 228], dark: [46, 58, 74], dark2: [27, 35, 47],
    black: [13, 17, 24], glass: [22, 54, 68], glow: g, glowHi: mixRgb(g, W, 0.45), glowLo: mulRgb(g, 0.55),
    warm: [255, 175, 92], red: [255, 102, 92], blue: [92, 148, 255], white: [228, 238, 248], steelBlue: [72, 102, 132]
  };
  _palCache.set(key, pal); return pal;
}
const EMISSIVE = new Set(['glow', 'glowHi', 'glowLo', 'warm', 'red']);
function resolveMat(pal, role) {
  if (role && role[0] === '#') return { rgb: hexRgb(role), em: false };
  return { rgb: pal[role] || pal.metal, em: EMISSIVE.has(role) };
}
const LIGHT_DIR = vNorm([-0.48, 0.82, 0.3]);

/* ---------- cameras, projection and scene rendering ---------- */
function makeCamera(eye, target, W, H, fov = 52) {
  const fwd = vNorm(vSub(target, eye)), right = vNorm(vCross(fwd, [0, 1, 0])), up = vCross(right, fwd);
  return { eye, target, fwd, right, up, W, H, focal: (H / 2) / Math.tan(fov * PI / 360), fov };
}
function toCam(cam, p) {
  const d = vSub(p, cam.eye);
  return [vDot(d, cam.right), vDot(d, cam.up), vDot(d, cam.fwd)];
}
function projectPoint(cam, p) {
  const c = toCam(cam, p); if (c[2] <= 1) return null;
  return { x: cam.W / 2 + c[0] * cam.focal / c[2], y: cam.H / 2 - c[1] * cam.focal / c[2], z: c[2], s: cam.focal / c[2] };
}
function clipProject(cam, pts) {
  const near = 2, cp = pts.map(p => toCam(cam, p)), out = [];
  for (let i = 0; i < cp.length; i++) {
    const A = cp[i], B = cp[(i + 1) % cp.length], ai = A[2] >= near, bi = B[2] >= near;
    if (ai) out.push(A);
    if (ai !== bi) { const t = (near - A[2]) / (B[2] - A[2]); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, near]); }
  }
  if (out.length < 3) return null;
  return out.map(p => [cam.W / 2 + p[0] * cam.focal / p[2], cam.H / 2 - p[1] * cam.focal / p[2]]);
}
function addMeshToScene(scene, cam, mesh, o) {
  const x = o.x || 0, y = o.y || 0, z = o.z || 0, yaw = o.yaw || 0, sc = o.scale || 1;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), pal = o.palette;
  const ex = cam.eye[0], ey = cam.eye[1], ez = cam.eye[2];
  for (const f of mesh) {
    const nx0 = f.n[0], ny0 = f.n[1], nz0 = f.n[2];
    const nx = nx0 * cy + nz0 * sy, ny = ny0, nz = -nx0 * sy + nz0 * cy;
    let cx = 0, cyy = 0, cz = 0, vx = null;
    for (let i = 0; i < f.v.length; i++) {
      const p = f.v[i], X = x + (p[0] * cy + p[2] * sy) * sc, Y = y + p[1] * sc, Z = z + (-p[0] * sy + p[2] * cy) * sc;
      vx = vx || []; vx.push([X, Y, Z]); cx += X; cyy += Y; cz += Z;
    }
    const n = f.v.length; cx /= n; cyy /= n; cz /= n;
    let view = vNorm([ex - cx, ey - cyy, ez - cz]);
    let facing = nx * view[0] + ny * view[1] + nz * view[2];
    if (!f.double && facing <= 0.001) continue;
    const mat = resolveMat(pal, f.m);
    let diff = nx * LIGHT_DIR[0] + ny * LIGHT_DIR[1] + nz * LIGHT_DIR[2];
    if (f.double) diff = Math.abs(diff);
    const shade = mat.em ? 1.06 : clamp(0.37 + 0.52 * Math.max(0, diff) + Math.abs(facing) * 0.2, 0.26, 1.08);
    const depth = (cx - ex) * cam.fwd[0] + (cyy - ey) * cam.fwd[1] + (cz - ez) * cam.fwd[2];
    scene.push({ pts: vx, color: rgbStr(mat.rgb, shade), depth, em: mat.em });
  }
}
function renderScene(ctx, cam, scene) {
  scene.sort((a, b) => b.depth - a.depth);
  for (const item of scene) {
    const p = clipProject(cam, item.pts); if (!p) continue;
    ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
    ctx.closePath(); ctx.fillStyle = item.color; ctx.fill();
    ctx.strokeStyle = item.color; ctx.lineWidth = 0.7; ctx.stroke();
  }
}
function drawWorldPoly(ctx, cam, pts, fill, alpha = 1) {
  const p = clipProject(cam, pts); if (!p) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
}
function drawWorldLine(ctx, cam, a, b, color, width = 1, alpha = 1) {
  let A = toCam(cam, a), B = toCam(cam, b), near = 2;
  if (A[2] < near && B[2] < near) return;
  if (A[2] < near) { const t = (near - A[2]) / (B[2] - A[2]); A = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, near]; }
  if (B[2] < near) { const t = (near - B[2]) / (A[2] - B[2]); B = [B[0] + (A[0] - B[0]) * t, B[1] + (A[1] - B[1]) * t, near]; }
  const ax = cam.W / 2 + A[0] * cam.focal / A[2], ay = cam.H / 2 - A[1] * cam.focal / A[2];
  const bx = cam.W / 2 + B[0] * cam.focal / B[2], by = cam.H / 2 - B[1] * cam.focal / B[2];
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.restore();
}
function groundCircle(cx, cz, r, y = 0, seg = 32) {
  const a = []; for (let i = 0; i < seg; i++) { const t = i / seg * PI * 2; a.push([cx + Math.cos(t) * r, y, cz + Math.sin(t) * r]); } return a;
}
function drawShadow(ctx, cam, x, z, r, alpha = 0.4) {
  drawWorldPoly(ctx, cam, groundCircle(x, z, r, 0.5, 20), '#03060a', alpha);
}
function drawGlow(ctx, cam, p, worldRadius, color, alpha = 0.8) {
  const s = projectPoint(cam, p); if (!s) return;
  const r = Math.max(2, worldRadius * s.s);
  const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
  const c = Array.isArray(color) ? color : hexRgb(color);
  g.addColorStop(0, rgbStr(c, 1.2, alpha)); g.addColorStop(0.35, rgbStr(c, 1, alpha * 0.55)); g.addColorStop(1, rgbStr(c, 1, 0));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, PI * 2); ctx.fill(); ctx.restore();
}
