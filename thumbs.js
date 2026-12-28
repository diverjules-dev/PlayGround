/* Small studio renders used in the frame list and armory. */
'use strict';
const THUMB_FRAME = {}, THUMB_WEAPON = {};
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
}
