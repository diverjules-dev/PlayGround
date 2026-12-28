/* Small studio renders used in the frame list and armory. */
'use strict';
const THUMB_FRAME = {}, THUMB_WEAPON = {}, THUMB_TORSO = {};
function renderStudio(thumb, mesh, palette, body) {
  const c = thumb.getContext('2d'), W = thumb.width, H = thumb.height;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, body ? '#26303f' : '#1c2634'); g.addColorStop(1, '#0e141e');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (body) {
    c.strokeStyle = '#7c98aa55'; c.lineWidth = 2; c.beginPath(); c.ellipse(W / 2, H * 0.9, W * 0.31, H * 0.075, 0, 0, PI * 2); c.stroke();
    c.fillStyle = '#0a0f17'; c.beginPath(); c.ellipse(W / 2, H * 0.9, W * 0.25, H * 0.055, 0, 0, PI * 2); c.fill();
  }
  const eye = body ? [3.7, 3.0, 6.5] : [2.15, 1.15, 3.35], target = body ? [0, 2.15, 0.05] : [0, 0.14, 0.45];
  const cam = makeCamera(eye, target, W, H, body ? 33 : 35);
  const scene = [];
  if (body) addMeshToScene(scene, cam, mesh, { x: 0, y: body === 'step' ? 0.18 : 0, z: 0, yaw: -0.42, scale: body === 'step' ? 0.92 : 1.0, palette });
  else addMeshToScene(scene, cam, mesh, { x: 0, y: 0, z: 0, yaw: -0.55, scale: 1.0, palette });
  renderScene(c, cam, scene);
}
function buildThumbs() {
  for (const f of FRAMES) {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
    renderStudio(cv, buildFrameMesh(f.id), makePalette('#b8c7d8', f.color, f.color), true);
    THUMB_FRAME[f.id] = cv.toDataURL('image/png');
  }
  for (const w of WEAPONS) {
    const cv = document.createElement('canvas'); cv.width = 160; cv.height = 96;
    renderStudio(cv, buildWeaponMesh(w.id), weaponPalette(w.glow), false);
    THUMB_WEAPON[w.id] = cv.toDataURL('image/png');
  }
  const tint = { stock: '#8fb7c9', bastion: '#5be6df', tempest: '#ff9563', sovereign: '#a78bfa', crown: '#f6d575' };
  for (const t of TORSO_MODELS) {
    const cv = document.createElement('canvas'); cv.width = 120; cv.height = 78;
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#26303f'); g.addColorStop(1, '#0e141e');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    let mesh;
    if (t.id === 'stock') {
      mesh = [];
      bevelBox(mesh, 0, 2.52, 0.08, 1.3, 0.92, 0.82, 'paint', 0.24);
      bevelBox(mesh, 0, 3.12, 0, 0.96, 0.24, 0.66, 'dark', 0.26);
      box(mesh, 0, 2.58, 0.52, 0.56, 0.34, 0.1, 'accent');
      box(mesh, 0, 2.76, 0.58, 0.3, 0.06, 0.05, 'glow');
      box(mesh, -0.62, 3.1, 0, 0.26, 0.34, 0.5, 'paintHi', 0, 0, 0.2);
      box(mesh, 0.62, 3.1, 0, 0.26, 0.34, 0.5, 'paintHi', 0, 0, -0.2);
    } else mesh = buildTorsoMesh(t.id);
    const cam = makeCamera([3.1, 3.05, 5.0], [0, 2.62, 0.05], W, H, 36);
    const scene = [];
    addMeshToScene(scene, cam, mesh, { x: 0, y: 0, z: 0, yaw: -0.38, scale: 1.0, palette: makePalette('#b8c7d8', tint[t.id] || '#5be6df', tint[t.id] || '#5be6df') });
    renderScene(c, cam, scene);
    THUMB_TORSO[t.id] = cv.toDataURL('image/png');
  }
}
