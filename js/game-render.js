/* FIREWORK-ER — canvas renderer for the Royal Gala arena */
(function () {
  'use strict';
  const FW = window.FW;
  const U = FW.U;
  const TAU = Math.PI * 2;
  const W = FW.WORLD_W, H = FW.WORLD_H, INSET = FW.ARENA_INSET;

  /* Quantised rgba cache keeps per-particle string churn low. */
  const rgbaCache = {};
  function C(hex, a) {
    let arr = rgbaCache[hex];
    if (!arr) { arr = rgbaCache[hex] = []; }
    const q = Math.max(0, Math.min(20, Math.round(a * 20))) / 20;
    let s = arr[q];
    if (!s) s = arr[q] = U.rgba(hex, q);
    return s;
  }

  function star(c, cx, cy, outer, inner, pts, rot) {
    c.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = rot + (i * Math.PI) / pts;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath();
  }

  function shadow(c, x, y, rx, ry) {
    c.fillStyle = 'rgba(1, 4, 12, 0.42)';
    c.beginPath(); c.ellipse(x, y + 12, rx, ry, 0, 0, TAU); c.fill();
  }

  function hpBar(c, x, y, w, ratio, color) {
    ratio = U.clamp(ratio, 0, 1);
    c.fillStyle = 'rgba(4, 8, 18, 0.78)';
    c.fillRect(x - w / 2 - 1, y - 1, w + 2, 6);
    c.fillStyle = color || (ratio > 0.5 ? '#8dff7a' : ratio > 0.25 ? '#ffd257' : '#ff5a5a');
    c.fillRect(x - w / 2, y, w * ratio, 4);
  }

  /* ================================================================ props */
  function drawProps(c, G, t) {
    const props = G.props;
    for (let i = 0; i < props.length; i++) {
      const pr = props[i]; if (pr.dead) continue;
      const bob = Math.sin(t * 2 + pr.seed) * 1.5;
      const sh = pr.shakeT > 0 ? Math.sin(t * 60) * 3 * (pr.shakeT / 0.2) : 0;
      const x = pr.x + sh, y = pr.y + bob;
      shadow(c, pr.x, pr.y, pr.r * 1.05, pr.r * 0.42);
      c.save();
      c.translate(x, y);
      if (pr.type === 'crate') {
        c.fillStyle = '#6b3f1d';
        U.rr(c, -24, -24, 48, 48, 7); c.fill();
        c.fillStyle = '#d58a3f';
        U.rr(c, -21, -21, 42, 42, 5); c.fill();
        c.strokeStyle = '#7e4a20'; c.lineWidth = 4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-18, -18); c.lineTo(18, 18); c.moveTo(18, -18); c.lineTo(-18, 18); c.stroke();
        c.strokeStyle = 'rgba(255, 210, 120, 0.85)'; c.lineWidth = 3;
        c.strokeRect(-19, -19, 38, 38);
        c.fillStyle = '#ffe7a6';
        for (let k = 0; k < 4; k++) {
          c.beginPath(); c.arc(k < 2 ? -17 : 17, k % 2 ? -17 : 17, 3, 0, TAU); c.fill();
        }
        star(c, 0, 0, 9, 4, 4, Math.PI / 4); c.fillStyle = 'rgba(255, 224, 140, 0.9)'; c.fill();
      } else if (pr.type === 'barrel') {
        c.fillStyle = '#5a1512';
        c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fill();
        c.fillStyle = '#e04a3e';
        c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.fill();
        c.strokeStyle = '#ffb23c'; c.lineWidth = 4;
        c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.stroke();
        c.fillStyle = '#2a0f0c';
        c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill();
        c.fillStyle = '#ffe14a';
        star(c, 0, 0, 7, 2.6, 6, t * 1.4); c.fill();
        const fl = 0.7 + Math.sin(t * 18 + pr.seed) * 0.3;
        c.fillStyle = C('#ffe14a', 0.8 * fl);
        c.beginPath(); c.arc(0, -22, 4 + fl * 2, 0, TAU); c.fill();
      } else if (pr.type === 'dummy') {
        c.rotate(Math.sin(t * 5 + pr.seed) * 0.06);
        c.fillStyle = '#5b4425';
        c.fillRect(-4, 8, 8, 20);
        c.fillStyle = '#3a2a14';
        c.beginPath(); c.ellipse(0, 26, 16, 6, 0, 0, TAU); c.fill();
        c.fillStyle = '#d6c090';
        c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.fill();
        c.fillStyle = '#f2e4bd';
        c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill();
        c.strokeStyle = '#e0464e'; c.lineWidth = 3.4;
        c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.stroke();
        c.fillStyle = '#e0464e';
        c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill();
        c.fillStyle = '#ffe08a';
        c.beginPath(); c.arc(-6, -4, 2, 0, TAU); c.fill();
      } else {
        // supply pod
        const pulse = 0.55 + 0.45 * Math.sin(t * 4 + pr.seed);
        c.strokeStyle = C('#3cf6ff', 0.35 + pulse * 0.35); c.lineWidth = 2;
        c.beginPath(); c.arc(0, 0, 31 + pulse * 3, 0, TAU); c.stroke();
        c.fillStyle = '#0c3244';
        U.rr(c, -22, -22, 44, 44, 12); c.fill();
        c.strokeStyle = '#3cf6ff'; c.lineWidth = 3; c.stroke();
        c.fillStyle = '#1b6a86';
        U.rr(c, -16, -16, 32, 32, 8); c.fill();
        c.fillStyle = C('#b8f8ff', 0.7 + pulse * 0.3);
        c.fillRect(-4, -11, 8, 22); c.fillRect(-11, -4, 22, 8);
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(0, 0, 3.4, 0, TAU); c.fill();
      }
      if (pr.flash > 0) {
        c.fillStyle = C('#ffffff', Math.min(0.75, pr.flash * 5.5));
        c.beginPath(); c.arc(0, 0, pr.r + 4, 0, TAU); c.fill();
      }
      c.restore();
      if (pr.hp < pr.maxHp) hpBar(c, pr.x, pr.y - pr.r - 14, 46, pr.hp / pr.maxHp, '#ffb24a');
    }
  }

  /* ================================================================ pickups */
  function drawPickups(c, G, t) {
    const list = G.pickups;
    for (let i = 0; i < list.length; i++) {
      const pk = list[i];
      const b = Math.sin(pk.phase) * 3;
      const rar = FW.ITEM_RARITY[pk.item.rarity];
      const fade = pk.life < 4 ? (0.4 + 0.6 * Math.abs(Math.sin(pk.life * 7))) : 1;
      c.save();
      c.globalAlpha = fade;
      c.fillStyle = 'rgba(1, 6, 14, 0.4)';
      c.beginPath(); c.ellipse(pk.x, pk.y + 12, 15, 6, 0, 0, TAU); c.fill();
      const cy = pk.y - 14 - pk.z + b;
      // holo beam
      c.fillStyle = C(rar.color, 0.13);
      c.beginPath();
      c.moveTo(pk.x - 7, cy + 8); c.lineTo(pk.x + 7, cy + 8);
      c.lineTo(pk.x + 15, pk.y + 8); c.lineTo(pk.x - 15, pk.y + 8); c.closePath(); c.fill();
      // rotating holo plate
      const rot = t * 1.6 + pk.phase;
      c.save();
      c.translate(pk.x, cy);
      c.rotate(Math.sin(rot) * 0.35);
      c.scale(0.82 + Math.abs(Math.cos(rot)) * 0.2, 1);
      c.fillStyle = C(rar.color, 0.2);
      star(c, 0, 0, 20, 16, 4, Math.PI / 4); c.fill();
      c.fillStyle = 'rgba(6, 16, 34, 0.9)';
      star(c, 0, 0, 15, 11.5, 4, Math.PI / 4); c.fill();
      c.strokeStyle = rar.color; c.lineWidth = 2;
      star(c, 0, 0, 19, 15, 4, Math.PI / 4); c.stroke();
      c.restore();
      // glyph
      c.fillStyle = rar.color;
      c.font = '700 16px Outfit, sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(pk.item.glyph, pk.x, cy + 1);
      // rarity pips
      c.fillStyle = C('#ffffff', 0.75);
      c.beginPath(); c.arc(pk.x + 13, cy - 13, 2.2, 0, TAU); c.fill();
      c.restore();
    }
  }

  /* ================================================================ deploy */
  function drawDeploy(c, G, t) {
    for (let i = 0; i < G.deploy.length; i++) {
      const d = G.deploy[i];
      if (d.kind === 'mine') {
        const armed = d.arm <= 0;
        const blink = armed ? 0.45 + 0.55 * Math.abs(Math.sin(t * 8 + d.x)) : 0.3;
        c.strokeStyle = C(armed ? '#ff5a4a' : '#ffd257', armed ? 0.28 : 0.16);
        c.lineWidth = 2;
        c.setLineDash([9, 8]);
        c.beginPath(); c.arc(d.x, d.y, d.trigger, 0, TAU); c.stroke();
        c.setLineDash([]);
        c.fillStyle = 'rgba(4, 8, 18, 0.6)';
        c.beginPath(); c.ellipse(d.x, d.y + 6, 22, 10, 0, 0, TAU); c.fill();
        c.fillStyle = '#2a2f45';
        c.beginPath(); c.arc(d.x, d.y, 17, 0, TAU); c.fill();
        c.strokeStyle = d.fw.colors[0]; c.lineWidth = 3;
        c.beginPath(); c.arc(d.x, d.y, 17, 0, TAU); c.stroke();
        c.fillStyle = C(armed ? '#ff5a4a' : '#ffd257', blink);
        c.beginPath(); c.arc(d.x, d.y, 6, 0, TAU); c.fill();
        c.fillStyle = '#fff';
        c.beginPath(); c.arc(d.x, d.y, 2.2, 0, TAU); c.fill();
      } else {
        const fade = d.timer > d.duration - 0.5 ? Math.max(0, (d.duration - d.timer) / 0.5) : 1;
        c.save();
        c.globalAlpha = fade;
        c.strokeStyle = C(d.fw.colors[0], 0.22); c.lineWidth = 2;
        c.setLineDash([5, 9]);
        c.beginPath(); c.arc(d.x, d.y, d.radius, 0, TAU); c.stroke();
        c.setLineDash([]);
        c.translate(d.x, d.y);
        c.rotate(d.spin);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * TAU;
          const col = d.fw.colors[k % d.fw.colors.length];
          c.strokeStyle = col; c.lineWidth = 2.6; c.lineCap = 'round';
          c.beginPath(); c.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
          c.lineTo(Math.cos(a) * d.radius * 0.62, Math.sin(a) * d.radius * 0.62); c.stroke();
          c.fillStyle = C('#ffffff', 0.9);
          c.beginPath(); c.arc(Math.cos(a) * d.radius * 0.62, Math.sin(a) * d.radius * 0.62, 3, 0, TAU); c.fill();
        }
        c.fillStyle = '#141a2e';
        c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fill();
        c.strokeStyle = d.fw.colors[1] || d.fw.colors[0]; c.lineWidth = 3;
        c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.stroke();
        c.fillStyle = C(d.fw.colors[0], 0.9);
        c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill();
        c.restore();
      }
    }
  }

  /* ================================================================ shots */
  function drawShots(c, G, t) {
    for (let i = 0; i < G.shots.length; i++) {
      const s = G.shots[i];
      if (s.kind === 'lob') {
        const k = Math.min(1, s.t / s.dur);
        // Trajectory preview
        c.fillStyle = C(s.colors[0], 0.35);
        for (let j = 0; j <= 8; j++) {
          const kk = Math.min(1, k + (1 - k) * (j / 8));
          const px = U.lerp(s.sx, s.tx, kk), py = U.lerp(s.sy, s.ty, kk) - Math.sin(kk * Math.PI) * s.arc * 0.5;
          c.beginPath(); c.arc(px, py, j === 0 ? 2.6 : 1.6, 0, TAU); c.fill();
        }
        // Landing marker
        c.strokeStyle = C(s.colors[0], 0.5 + 0.3 * Math.sin(t * 14));
        c.lineWidth = 2;
        c.beginPath(); c.arc(s.tx, s.ty, 18 + 4 * Math.sin(t * 8), 0, TAU); c.stroke();
        c.beginPath(); c.moveTo(s.tx - 26, s.ty); c.lineTo(s.tx - 10, s.ty);
        c.moveTo(s.tx + 10, s.ty); c.lineTo(s.tx + 26, s.ty);
        c.moveTo(s.tx, s.ty - 26); c.lineTo(s.tx, s.ty - 10);
        c.moveTo(s.tx, s.ty + 10); c.lineTo(s.tx, s.ty + 26); c.stroke();
        // Shell in flight
        const bx = s.x, by = s.y - s.h;
        c.fillStyle = 'rgba(1, 4, 10, 0.35)';
        c.beginPath(); c.ellipse(s.x, s.y, 9, 4, 0, 0, TAU); c.fill();
        const g = c.createLinearGradient(bx, by - 12, bx, by + 12);
        g.addColorStop(0, s.colors[0]); g.addColorStop(1, '#1b1c2c');
        c.fillStyle = g;
        c.beginPath(); c.ellipse(bx, by, 8, 12, 0, 0, TAU); c.fill();
        c.strokeStyle = s.colors[1] || '#ffd257'; c.lineWidth = 2;
        c.beginPath(); c.arc(bx, by, 8, 0, TAU); c.stroke();
        c.fillStyle = '#fff7cf';
        const fl = 0.7 + 0.3 * Math.sin(t * 30 + i);
        c.beginPath(); c.arc(bx + Math.sin(t * 12) * 2, by - 14, 4 + fl * 2.5, 0, TAU); c.fill();
      } else {
        const sp = Math.hypot(s.vx, s.vy) || 1;
        const tx = s.x - (s.vx / sp) * (s.candle ? 26 : 34), ty = s.y - (s.vy / sp) * (s.candle ? 26 : 34);
        const grad = c.createLinearGradient(tx, ty, s.x, s.y);
        grad.addColorStop(0, C(s.colors[0], 0));
        grad.addColorStop(0.6, C(s.colors[1] || s.colors[0], 0.55));
        grad.addColorStop(1, '#ffffff');
        c.strokeStyle = grad; c.lineWidth = s.size * 1.3; c.lineCap = 'round';
        c.beginPath(); c.moveTo(tx, ty); c.lineTo(s.x, s.y); c.stroke();
        const gl = FW.glow(s.colors[0]);
        const gs = s.candle ? 22 : 28;
        c.drawImage(gl, s.x - gs, s.y - gs, gs * 2, gs * 2);
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(s.x, s.y, s.size * 1.15, 0, TAU); c.fill();
        c.strokeStyle = C(s.colors[1] || s.colors[0], 0.9); c.lineWidth = 1.6;
        c.beginPath(); c.arc(s.x, s.y, s.size * 1.9, 0, TAU); c.stroke();
      }
    }
  }

  /* ================================================================ enemies */
  function drawEnemy(c, e, t) {
    if (e.dead) return;
    const def = e.def, r = e.r;
    const spawnK = e.spawnT > 0 ? 1 - e.spawnT / 0.45 : 1;
    const pulse = 0.5 + 0.5 * Math.sin(t * 4 + e.seed);
    const bob = def.ranged || def.boss ? 0 : Math.sin(t * 6 + e.seed) * 2.2;

    if (e.spawnT > 0) {
      c.save();
      c.translate(e.x, e.y);
      c.strokeStyle = C(def.color, 0.8 * (1 - spawnK) + 0.2);
      c.lineWidth = 3;
      c.setLineDash([8, 7]);
      c.rotate(t * 3);
      c.beginPath(); c.arc(0, 0, r * (1.9 - spawnK * 0.8), 0, TAU); c.stroke();
      c.setLineDash([]);
      c.restore();
    }

    shadow(c, e.x, e.y, r * (0.95 + 0.1 * spawnK), r * 0.38);

    c.save();
    c.translate(e.x, e.y + bob);
    if (spawnK < 1) { c.globalAlpha = spawnK; c.scale(0.5 + spawnK * 0.5, 0.5 + spawnK * 0.5); }

    if (e.type === 'imp') {
      const gl = FW.glow('#ff5fd2');
      c.drawImage(gl, -r * 1.7, -r * 1.7, r * 3.4, r * 3.4);
      c.fillStyle = '#2c1657';
      c.beginPath(); c.arc(0, 0, r + 2, 0, TAU); c.fill();
      c.fillStyle = '#7b3cff';
      c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
      c.fillStyle = '#a874ff';
      c.beginPath(); c.arc(-5, -5, r * 0.55, 0, TAU); c.fill();
      // horns
      c.fillStyle = '#ff5fd2';
      c.beginPath(); c.moveTo(-12, -14); c.lineTo(-17, -27); c.lineTo(-5, -18); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(12, -14); c.lineTo(17, -27); c.lineTo(5, -18); c.closePath(); c.fill();
      // eyes
      c.fillStyle = '#ffe9ff';
      c.beginPath(); c.ellipse(-6, 1, 4.4, 5.4, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(6, 1, 4.4, 5.4, 0, 0, TAU); c.fill();
      c.fillStyle = '#2a0f3e';
      c.beginPath(); c.arc(-6, 2, 2.2, 0, TAU); c.fill();
      c.beginPath(); c.arc(6, 2, 2.2, 0, TAU); c.fill();
      // fuse spark on head
      c.fillStyle = '#ffe14a';
      c.beginPath(); c.arc(0, -r - 4, 2.6 + pulse * 1.6, 0, TAU); c.fill();
    } else if (e.type === 'runner') {
      c.rotate(e.angle);
      const gl = FW.glow('#ff7b2e');
      c.drawImage(gl, -r * 2, -r * 2, r * 4, r * 4);
      // flame tail
      c.fillStyle = C('#ffd15c', 0.9);
      c.beginPath(); c.moveTo(-r - 2, -7); c.quadraticCurveTo(-r - 22 - pulsing(t, e), 0, -r - 2, 7); c.closePath(); c.fill();
      c.fillStyle = C('#ff5a3c', 0.95);
      c.beginPath(); c.moveTo(-r + 1, -10); c.quadraticCurveTo(-r - 30, 0, -r + 1, 10); c.closePath(); c.fill();
      c.fillStyle = '#3a1a0e';
      c.beginPath(); c.moveTo(r + 5, 0); c.lineTo(-r + 3, -r * 0.94); c.lineTo(-r + 3, r * 0.94); c.closePath(); c.fill();
      c.fillStyle = '#ff5a3c';
      c.beginPath(); c.moveTo(r + 1, 0); c.lineTo(-r + 5, -r * 0.74); c.lineTo(-r + 5, r * 0.74); c.closePath(); c.fill();
      c.fillStyle = '#ffe14a';
      c.beginPath(); c.moveTo(r - 2, 0); c.lineTo(-r + 6, -r * 0.36); c.lineTo(-r + 6, r * 0.36); c.closePath(); c.fill();
      c.fillStyle = '#fff8d8';
      c.beginPath(); c.arc(2, -4, 2.4, 0, TAU); c.fill();
      c.beginPath(); c.arc(2, 4, 2.4, 0, TAU); c.fill();
    } else if (e.type === 'turret') {
      const gl = FW.glow('#ffb03c');
      c.drawImage(gl, -r * 2.1, -r * 2.1, r * 4.2, r * 4.2);
      // tripod base
      c.fillStyle = '#3a2a22';
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * TAU + Math.PI / 2;
        c.beginPath(); c.arc(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82, r * 0.42, 0, TAU); c.fill();
      }
      c.fillStyle = '#1b1f33';
      c.beginPath(); c.arc(0, 0, r * 1.02, 0, TAU); c.fill();
      c.strokeStyle = '#ffb03c'; c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, r * 0.94, 0, TAU); c.stroke();
      // rotating mount
      c.rotate(e.angle);
      c.fillStyle = '#2b3450';
      U.rr(c, -4, -9, r + 16, 18, 6); c.fill();
      c.fillStyle = '#ff9a2e';
      U.rr(c, r - 4, -7, 14, 14, 4); c.fill();
      c.fillStyle = '#fff1c4';
      U.rr(c, r + 5, -4, 8, 8, 3); c.fill();
      // core
      c.fillStyle = C('#ffe14a', 0.6 + pulse * 0.4);
      c.beginPath(); c.arc(0, 0, 9 + pulse * 2.4, 0, TAU); c.fill();
      c.fillStyle = '#fff';
      c.beginPath(); c.arc(-1, -1, 4, 0, TAU); c.fill();
      if (e.fireT < 0.45) {
        c.strokeStyle = C('#ffd257', 0.9); c.lineWidth = 2;
        c.beginPath(); c.arc(0, 0, r + 8 - e.fireT * 18, 0, TAU); c.stroke();
      }
    } else if (e.type === 'brute') {
      const gl = FW.glow('#b06bff');
      c.drawImage(gl, -r * 1.9, -r * 1.9, r * 3.8, r * 3.8);
      const stomp = e.slamT > 0 ? Math.sin(t * 40) * 2.5 : 0;
      c.translate(stomp, 0);
      c.fillStyle = '#24123f';
      c.beginPath(); c.arc(0, 4, r + 4, 0, TAU); c.fill();
      c.fillStyle = '#5a2bb0';
      c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
      // armour plates
      c.fillStyle = '#7d45d8';
      U.rr(c, -r * 0.72, -r * 0.8, r * 1.44, r * 0.78, 10); c.fill();
      c.strokeStyle = 'rgba(255, 210, 120, 0.55)'; c.lineWidth = 2.4; c.stroke();
      // shoulders
      c.fillStyle = '#391a6d';
      c.beginPath(); c.arc(-r * 0.86, -r * 0.28, r * 0.4, 0, TAU); c.fill();
      c.beginPath(); c.arc(r * 0.86, -r * 0.28, r * 0.4, 0, TAU); c.fill();
      // shoulder embers
      c.fillStyle = C('#ff6a7a', 0.8 + pulse * 0.2);
      c.beginPath(); c.arc(-r * 0.86, -r * 0.34, 5 + pulse * 2, 0, TAU); c.fill();
      c.beginPath(); c.arc(r * 0.86, -r * 0.34, 5 + pulse * 2, 0, TAU); c.fill();
      // face / visor
      c.fillStyle = '#ffd0d8';
      c.beginPath(); c.ellipse(-9, 2, 6, 4.4, 0.1, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(9, 2, 6, 4.4, -0.1, 0, TAU); c.fill();
      c.fillStyle = '#ff3b4f';
      c.beginPath(); c.arc(-9, 3, 2.6, 0, TAU); c.fill();
      c.beginPath(); c.arc(9, 3, 2.6, 0, TAU); c.fill();
      // chest cracks
      c.strokeStyle = C('#ff6a7a', 0.75); c.lineWidth = 2;
      c.beginPath(); c.moveTo(-8, 13); c.lineTo(-2, 19); c.lineTo(4, 14); c.lineTo(9, 20); c.stroke();
      if (e.slamT > 0) {
        c.strokeStyle = C('#ff5a5a', 0.35 + pulse * 0.35); c.lineWidth = 4;
        c.beginPath(); c.arc(0, 0, 172, 0, TAU); c.stroke();
      }
    } else if (e.type === 'colossus') {
      const gl = FW.glow('#ff5a3c');
      c.drawImage(gl, -r * 1.9, -r * 1.9, r * 3.8, r * 3.8);
      const phase2 = e.hp < e.maxHp * 0.5;
      const stomp = Math.sin(t * 5) * 3;
      // outer rotating armour ring
      c.save();
      c.rotate(t * 0.5);
      for (let k = 0; k < 8; k++) {
        c.rotate(TAU / 8);
        c.fillStyle = k % 2 ? '#5d1f24' : '#7a2a2d';
        U.rr(c, r * 0.72, -12, r * 0.4, 24, 8); c.fill();
        c.fillStyle = '#ffd257';
        c.beginPath(); c.arc(r * 1.1, 0, 5, 0, TAU); c.fill();
      }
      c.restore();
      // legs / base
      c.fillStyle = '#2a1420';
      c.beginPath(); c.ellipse(0, r * 0.62 + stomp, r * 0.74, r * 0.38, 0, 0, TAU); c.fill();
      c.fillStyle = '#4d1b22';
      c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
      c.strokeStyle = '#ffd257'; c.lineWidth = 5;
      c.beginPath(); c.arc(0, 0, r - 3, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(255, 210, 87, 0.3)'; c.lineWidth = 2;
      c.beginPath(); c.arc(0, 0, r - 14, 0, TAU); c.stroke();
      // furnace core
      const core = 0.65 + 0.35 * Math.sin(t * 6);
      c.fillStyle = '#1c0a12';
      c.beginPath(); c.arc(0, 0, r * 0.58, 0, TAU); c.fill();
      const cg = c.createRadialGradient(-8, -10, 2, 0, 0, r * 0.56);
      cg.addColorStop(0, '#fff8d6'); cg.addColorStop(0.35, phase2 ? '#ff6a3c' : '#ffb03c'); cg.addColorStop(1, '#7a1a1a');
      c.fillStyle = cg;
      c.beginPath(); c.arc(0, 0, r * 0.52 * (0.9 + core * 0.08), 0, TAU); c.fill();
      star(c, 0, 0, r * 0.4, r * 0.16, 6, t * (phase2 ? 1.6 : 0.8)); c.fillStyle = C('#fff7d8', 0.5 + core * 0.4); c.fill();
      c.fillStyle = '#fff';
      c.beginPath(); c.arc(0, 0, r * 0.12, 0, TAU); c.fill();
      // crown cannons / crest
      for (let k = -1; k <= 1; k++) {
        c.fillStyle = '#ffd257';
        c.beginPath(); c.arc(k * 26, -r * 0.82, 10, 0, TAU); c.fill();
        c.fillStyle = phase2 ? '#ff5a3c' : '#ffe9a8';
        c.beginPath(); c.arc(k * 26, -r * 0.82, 5, 0, TAU); c.fill();
      }
      // glowing eyes on rim
      c.fillStyle = '#fff2b0';
      c.beginPath(); c.ellipse(-22, r * 0.22, 7, 4, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(22, r * 0.22, 7, 4, 0, 0, TAU); c.fill();
      // telegraph ring before barrage
      if (e.fireT < 0.3) {
        c.strokeStyle = C('#ff5a3c', 0.45 + 0.35 * Math.sin(t * 20)); c.lineWidth = 4;
        c.beginPath(); c.arc(0, 0, r + 16, 0, TAU); c.stroke();
      }
    }

    if (e.flash > 0) {
      c.fillStyle = C('#ffffff', Math.min(0.72, e.flash * 6));
      c.beginPath(); c.arc(0, 0, r + 3, 0, TAU); c.fill();
    }
    c.restore();

    if (e.hp < e.maxHp && !def.boss) {
      const bw = Math.max(34, r * 1.9);
      hpBar(c, e.x, e.y - r - 15, bw, e.hp / e.maxHp, def.accent || '#ff7a7a');
    }
  }

  function pulsing(t, e) { return Math.sin(t * 22 + e.seed) * 5; }

  /* ================================================================ player */
  function drawPlayer(c, G, t) {
    const p = G.player; if (!p) return;
    const pal = p.pal || FW.resolveSuit(FW.App && FW.App.profile ? FW.App.profile.suit : null);
    const alive = p.alive;
    const bob = Math.sin(p.walk) * 1.6;
    // Holo-Pack ground glow
    const gl = FW.glow('#3cf6ff');
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.5 + 0.16 * Math.sin(t * 4);
    c.drawImage(gl, p.x - 58, p.y - 58, 116, 116);
    c.restore();

    // Dash cooldown ring
    if (p.dashCd > 0.02) {
      const ratio = 1 - p.dashCd / 1.35;
      c.strokeStyle = 'rgba(6, 18, 38, 0.55)'; c.lineWidth = 4;
      c.beginPath(); c.arc(p.x, p.y, p.r + 15, 0, TAU); c.stroke();
      c.strokeStyle = C('#3cf6ff', 0.85); c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.arc(p.x, p.y, p.r + 15, -Math.PI / 2, -Math.PI / 2 + TAU * ratio); c.stroke();
    }
    // Aim guide
    if (alive) {
      const gx = p.x + Math.cos(p.aim) * 46, gy = p.y + Math.sin(p.aim) * 46;
      const lg = c.createLinearGradient(gx, gy, gx + Math.cos(p.aim) * 190, gy + Math.sin(p.aim) * 190);
      lg.addColorStop(0, C(pal.visor, 0.38)); lg.addColorStop(1, C(pal.visor, 0));
      c.strokeStyle = lg; c.lineWidth = 2.4; c.setLineDash([7, 9]);
      c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(p.aim) * 190, gy + Math.sin(p.aim) * 190); c.stroke();
      c.setLineDash([]);
    }
    shadow(c, p.x, p.y, 25, 11);
    c.save();
    c.translate(p.x, p.y + (alive ? bob : 6));
    c.rotate(p.aim);
    if (!alive) c.globalAlpha = 0.35;
    else if (p.iframes > 0 && p.hurtFlash <= 0) c.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(t * 34));

    // Holo-Pack on the back
    const packPulse = 0.7 + 0.3 * Math.sin(t * 5);
    c.fillStyle = 'rgba(8, 34, 54, 0.92)';
    U.rr(c, -34, -17, 19, 34, 7); c.fill();
    c.strokeStyle = C('#3cf6ff', 0.75 + packPulse * 0.25); c.lineWidth = 2.6; c.stroke();
    c.fillStyle = C('#3cf6ff', 0.55 + packPulse * 0.3);
    U.rr(c, -29, -11, 9, 22, 3); c.fill();
    star(c, -24.5, 0, 6, 2.6, 4, Math.PI / 4); c.fillStyle = '#e6fdff'; c.fill();

    // legs
    const step = Math.sin(p.walk) * 7;
    c.fillStyle = FW.U.shade(pal.primary, -0.5);
    U.rr(c, -12, -18 + step * 0.4, 22, 10, 5); c.fill();
    U.rr(c, -12, 8 - step * 0.4, 22, 10, 5); c.fill();
    c.fillStyle = pal.secondary;
    U.rr(c, 5, -18 + step * 0.4, 7, 10, 3); c.fill();
    U.rr(c, 5, 8 - step * 0.4, 7, 10, 3); c.fill();

    // torso cape / coat
    c.fillStyle = FW.U.shade(pal.primary, -0.35);
    c.beginPath(); c.ellipse(-15, 0, 17, 23, 0, 0, TAU); c.fill();
    c.fillStyle = pal.primary;
    c.beginPath(); c.ellipse(-2, 0, 20, 21, 0, 0, TAU); c.fill();
    c.strokeStyle = C(pal.secondary, 0.8); c.lineWidth = 3;
    c.beginPath(); c.ellipse(-2, 0, 17, 18, 0, 0, TAU); c.stroke();
    // chest trim star
    star(c, 0, 0, 8, 3.4, 4, 0); c.fillStyle = pal.secondary; c.fill();

    // shoulders / epaulettes
    c.fillStyle = pal.secondary;
    U.rr(c, -9, -25, 17, 11, 5); c.fill();
    U.rr(c, -9, 14, 17, 11, 5); c.fill();
    c.fillStyle = FW.U.shade(pal.secondary, -0.3);
    c.beginPath(); c.arc(-1, -21, 3, 0, TAU); c.fill();
    c.beginPath(); c.arc(-1, 21, 3, 0, TAU); c.fill();

    // head
    c.fillStyle = FW.U.shade(pal.primary, -0.28);
    c.beginPath(); c.arc(4, 0, 12.5, 0, TAU); c.fill();
    c.strokeStyle = pal.secondary; c.lineWidth = 2.2;
    c.beginPath(); c.arc(4, 0, 12.5, 0, TAU); c.stroke();

    // headgear by style
    if (pal.style === 'bicorne') {
      c.fillStyle = FW.U.shade(pal.secondary, -0.15);
      c.beginPath();
      c.moveTo(-4, -22); c.quadraticCurveTo(8, -12, 20, 0); c.quadraticCurveTo(8, 12, -4, 22);
      c.quadraticCurveTo(0, 0, -4, -22); c.closePath(); c.fill();
      c.strokeStyle = pal.secondary; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = pal.visor;
      c.beginPath(); c.arc(2, -15, 3.6, 0, TAU); c.fill();
    } else if (pal.style === 'beret') {
      c.fillStyle = FW.U.shade(pal.primary, -0.55);
      c.beginPath(); c.ellipse(1, -4, 15, 13, -0.25, 0, TAU); c.fill();
      c.fillStyle = pal.secondary;
      c.beginPath(); c.arc(-4, -12, 3.4, 0, TAU); c.fill();
    } else if (pal.style === 'helm') {
      c.fillStyle = FW.U.shade(pal.primary, -0.15);
      c.beginPath(); c.arc(4, 0, 14.5, Math.PI * 0.5, Math.PI * 1.5); c.fill();
      c.fillStyle = pal.secondary;
      U.rr(c, -2, -3.5, 8, 7, 2); c.fill();
      c.fillStyle = pal.visor;
      c.beginPath(); c.arc(6, -12, 3, 0, TAU); c.fill();
      c.beginPath(); c.arc(6, 12, 3, 0, TAU); c.fill();
    } else {
      // crown
      c.fillStyle = pal.secondary;
      c.beginPath();
      c.moveTo(-10, -12); c.lineTo(-13, -25); c.lineTo(-5, -18); c.lineTo(-2, -27); c.lineTo(4, -18);
      c.lineTo(10, -25); c.lineTo(11, -12); c.closePath(); c.fill();
      c.strokeStyle = FW.U.shade(pal.secondary, -0.4); c.lineWidth = 1.6; c.stroke();
      c.fillStyle = pal.visor;
      c.beginPath(); c.arc(-2, -22, 2.2, 0, TAU); c.fill();
      c.beginPath(); c.arc(4, -23, 2.2, 0, TAU); c.fill();
    }

    // visor
    c.fillStyle = '#0a1626';
    U.rr(c, 9, -7.5, 8, 15, 4); c.fill();
    c.fillStyle = pal.visor;
    U.rr(c, 11.5, -5.5, 5, 11, 2.4); c.fill();
    c.fillStyle = C('#ffffff', 0.8);
    U.rr(c, 12.5, -4, 2, 5, 1); c.fill();

    // arms + launcher
    c.fillStyle = pal.primary;
    c.beginPath(); c.arc(10, -13, 6, 0, TAU); c.fill();
    c.beginPath(); c.arc(10, 13, 6, 0, TAU); c.fill();
    c.fillStyle = '#1b243d';
    U.rr(c, 12, -6.5, 36, 13, 4); c.fill();
    c.strokeStyle = 'rgba(255, 255, 255, 0.2)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(16, -3); c.lineTo(42, -3); c.stroke();
    const activeFw = FW.FW_BY_ID[p.loadout[p.slot]];
    const fcol = activeFw ? activeFw.colors[0] : '#ffd257';
    c.fillStyle = fcol;
    U.rr(c, 20, -4.5, 20, 4, 2); c.fill();
    c.fillStyle = '#0e1528';
    U.rr(c, 43, -8.5, 12, 17, 4); c.fill();
    c.strokeStyle = pal.secondary; c.lineWidth = 2;
    c.beginPath(); c.arc(48, 0, 8, 0, TAU); c.stroke();
    c.fillStyle = C(fcol, 0.9);
    c.beginPath(); c.arc(50, 0, 3.4, 0, TAU); c.fill();

    // muzzle flash
    if (p.muzzleFlash > 0) {
      const k = p.muzzleFlash / 0.085;
      c.save();
      c.translate(56, 0);
      c.globalCompositeOperation = 'lighter';
      c.drawImage(FW.glow(fcol), -34 * k, -34 * k, 68 * k, 68 * k);
      star(c, 0, 0, 26 * k, 8 * k, 6, p.walk); c.fillStyle = C('#fff7d6', 0.95); c.fill();
      c.restore();
    }
    c.restore();
  }

  /* ================================================================ particles & fx */
  function drawFx(c, G, t) {
    // Flashes (additive glow sprites).
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < G.flashes.length; i++) {
      const f = G.flashes[i], k = U.clamp(f.life / f.maxLife, 0, 1);
      const r = f.size * (0.42 + (1 - k) * 0.4);
      c.globalAlpha = Math.min(1, k * 1.5) * 0.92;
      c.drawImage(FW.glow(f.color), f.x - r, f.y - r, r * 2, r * 2);
    }
    c.globalAlpha = 1;

    // Shockwave rings.
    for (let i = 0; i < G.shockwaves.length; i++) {
      const s = G.shockwaves[i], k = U.clamp(s.life / s.maxLife, 0, 1);
      c.strokeStyle = C(s.color, k * 0.8);
      c.lineWidth = Math.max(0.6, s.width * k);
      c.beginPath(); c.arc(s.x, s.y, Math.max(1, s.r), 0, TAU); c.stroke();
    }

    // Particles.
    const parts = G.parts;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (p.life <= 0) continue;
      const k = p.life / p.maxLife;
      let a = Math.min(1, k * 1.7);
      if (p.twinkle) a *= 0.55 + 0.45 * Math.sin(t * 26 + p.seed);
      if (a <= 0.03) continue;
      if (p.kind === 'dot') {
        c.fillStyle = C(p.color, a * 0.9);
        c.beginPath(); c.arc(p.x, p.y, p.size, 0, TAU); c.fill();
      } else {
        const k2 = 0.45 + 0.55 * k;
        c.strokeStyle = C(p.color, a);
        c.lineWidth = p.size * k2;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
        c.stroke();
        if (p.size > 2.1) {
          c.fillStyle = C('#ffffff', a * 0.8);
          c.beginPath(); c.arc(p.x, p.y, p.size * 0.34, 0, TAU); c.fill();
        }
      }
    }
    c.restore();
  }

  function drawEnemyShots(c, G, t) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < G.enemyShots.length; i++) {
      const s = G.enemyShots[i];
      const gl = FW.glow(s.color);
      const r = s.r * (3.4 + 0.5 * Math.sin(t * 18 + i));
      c.globalAlpha = 0.85;
      c.drawImage(gl, s.x - r, s.y - r, r * 2, r * 2);
      c.globalAlpha = 1;
      c.fillStyle = '#fff7da';
      c.beginPath(); c.arc(s.x, s.y, s.r * 0.52, 0, TAU); c.fill();
      c.strokeStyle = s.color; c.lineWidth = 2;
      c.beginPath(); c.arc(s.x, s.y, s.r * 0.92, 0, TAU); c.stroke();
    }
    c.restore();
  }

  function drawFloaters(c, G) {
    c.save();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < G.floaters.length; i++) {
      const f = G.floaters[i];
      const k = U.clamp(f.life / f.maxLife, 0, 1);
      c.globalAlpha = Math.min(1, k * 2.2);
      c.font = '700 ' + f.size + 'px Outfit, sans-serif';
      c.lineWidth = 4;
      c.strokeStyle = 'rgba(2, 6, 16, 0.85)';
      c.strokeText(f.text, f.x, f.y);
      c.fillStyle = f.color;
      c.fillText(f.text, f.x, f.y);
    }
    c.restore();
  }

  /* ================================================================ screen-space */
  function drawCrosshair(ctx, G) {
    const p = G.player, v = G.view;
    if (!p || G.touchMode || !p.alive || G.mode !== 'run' || G.paused) return;
    const x = G.mouse.sx, y = G.mouse.sy;
    const fw = FW.FW_BY_ID[p.loadout[p.slot]];
    const col = fw ? fw.colors[0] : '#ffd257';
    const t = G.animT;
    ctx.save();
    ctx.translate(x, y);
    const spread = G.mouse.down ? 1.16 : 1;
    ctx.strokeStyle = 'rgba(3, 8, 18, 0.72)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 15 * spread, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#fff6df'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 0, 15 * spread, 0, TAU); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + t * 0.6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 20 * spread, Math.sin(a) * 20 * spread);
      ctx.lineTo(Math.cos(a) * 27 * spread, Math.sin(a) * 27 * spread);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, TAU); ctx.fill();
    // Reload arc
    const rt = p.reloadT[p.slot];
    if (rt > 0) {
      const total = Math.max(0.35, fw.stats.reload);
      const ratio = U.clamp(1 - rt / total, 0, 1);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 33, 0, TAU); ctx.stroke();
      ctx.strokeStyle = '#3cf6ff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 33, -Math.PI / 2, -Math.PI / 2 + ratio * TAU); ctx.stroke();
    }
    ctx.restore();
  }

  function drawMinimap(ctx, G) {
    const v = G.view, p = G.player;
    if (!p || G.touchMode) return;
    const w = 164, h = Math.round(w * H / W), pad = 14;
    const x = v.w - w - pad, y = v.h - h - pad;
    ctx.save();
    ctx.fillStyle = 'rgba(4, 11, 24, 0.68)';
    U.rr(ctx, x - 5, y - 5, w + 10, h + 10, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 210, 120, 0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = 'rgba(20, 42, 78, 0.55)';
    U.rr(ctx, x, y, w, h, 5); ctx.fill();
    const sx = w / W, sy = h / H;
    // Planters & braziers
    ctx.fillStyle = 'rgba(70, 150, 130, 0.55)';
    for (let i = 0; i < FW.PLANTERS.length; i++) {
      const pl = FW.PLANTERS[i];
      ctx.fillRect(x + pl.x * sx, y + pl.y * sy, pl.w * sx, pl.h * sy);
    }
    ctx.fillStyle = 'rgba(255, 180, 80, 0.65)';
    for (let i = 0; i < FW.BRAZIERS.length; i++) {
      const b = FW.BRAZIERS[i];
      ctx.beginPath(); ctx.arc(x + b[0] * sx, y + b[1] * sy, 2, 0, TAU); ctx.fill();
    }
    // Props
    ctx.fillStyle = 'rgba(240, 180, 90, 0.75)';
    for (let i = 0; i < G.props.length; i++) {
      const pr = G.props[i]; if (pr.dead) continue;
      ctx.fillRect(x + pr.x * sx - 1.5, y + pr.y * sy - 1.5, 3, 3);
    }
    // Pickups
    ctx.fillStyle = '#3cf6ff';
    for (let i = 0; i < G.pickups.length; i++) {
      const pk = G.pickups[i];
      ctx.beginPath(); ctx.arc(x + pk.x * sx, y + pk.y * sy, 1.5, 0, TAU); ctx.fill();
    }
    // Enemies
    for (let i = 0; i < G.enemies.length; i++) {
      const e = G.enemies[i]; if (e.dead) continue;
      ctx.fillStyle = e.def.boss ? '#ffd257' : '#ff5a5a';
      const r = e.def.boss ? 4 : 2.2;
      ctx.beginPath(); ctx.arc(x + e.x * sx, y + e.y * sy, r, 0, TAU); ctx.fill();
    }
    // Player arrow
    const px = x + p.x * sx, py = y + p.y * sy;
    ctx.save();
    ctx.translate(px, py); ctx.rotate(p.aim);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -4); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function drawScreenFx(ctx, G, t) {
    const v = G.view, p = G.player;
    if (!p) return;
    const ratio = U.clamp(p.hp / p.maxHp, 0, 1);
    const danger = Math.max(p.hurtFlash / 0.36, ratio < 0.3 ? 0.35 + 0.25 * Math.sin(t * 6) : 0);
    if (danger > 0.02) {
      const g = ctx.createRadialGradient(v.w / 2, v.h / 2, Math.min(v.w, v.h) * 0.32, v.w / 2, v.h / 2, Math.max(v.w, v.h) * 0.72);
      g.addColorStop(0, 'rgba(255, 40, 60, 0)');
      g.addColorStop(1, 'rgba(255, 40, 60, ' + (danger * 0.5).toFixed(3) + ')');
      ctx.fillStyle = g; ctx.fillRect(0, 0, v.w, v.h);
    }
    // Subtle firework-lit vignette to tie UI to scene.
    const vg = ctx.createRadialGradient(v.w / 2, v.h / 2, Math.min(v.w, v.h) * 0.5, v.w / 2, v.h / 2, Math.max(v.w, v.h) * 0.78);
    vg.addColorStop(0, 'rgba(0, 0, 0, 0)'); vg.addColorStop(1, 'rgba(1, 4, 12, 0.42)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, v.w, v.h);
  }

  function render(ctx, G, dt) {
    if (!ctx || !G.arena) return;
    const v = G.view;
    const t = G.animT;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#030814';
    ctx.fillRect(0, 0, v.w * v.dpr, v.h * v.dpr);
    ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);

    const z = v.zoom || 1;
    const sh = G.shake || 0;
    const shx = sh > 0.05 ? (Math.random() * 2 - 1) * sh : 0;
    const shy = sh > 0.05 ? (Math.random() * 2 - 1) * sh : 0;

    ctx.save();
    ctx.translate(v.w / 2 + shx, v.h / 2 + shy);
    ctx.scale(z, z);
    ctx.translate(-G.camX, -G.camY);

    // Arena floor.
    ctx.drawImage(G.arena, 0, 0, W, H);

    // Bramier firelight & floor shimmer (lightweight, additive).
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < FW.BRAZIERS.length; i++) {
      const b = FW.BRAZIERS[i];
      const fl = 0.9 + 0.12 * Math.sin(t * 7 + i * 1.7);
      const r = 92 * fl;
      ctx.globalAlpha = 0.5;
      ctx.drawImage(FW.glow(i % 2 ? '#ffb03c' : '#ff8a3c'), b[0] - r, b[1] - r, r * 2, r * 2);
      // flame
      const fh = 26 + Math.sin(t * 12 + i * 2.1) * 7;
      const fx = b[0] + Math.sin(t * 8 + i) * 3;
      const fg = ctx.createLinearGradient(fx, b[1] - fh, fx, b[1] + 4);
      fg.addColorStop(0, 'rgba(255, 240, 170, 0)');
      fg.addColorStop(0.35, 'rgba(255, 214, 100, 0.9)');
      fg.addColorStop(0.75, 'rgba(255, 130, 50, 0.85)');
      fg.addColorStop(1, 'rgba(255, 70, 30, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(fx - 11, b[1] + 2);
      ctx.quadraticCurveTo(fx - 9, b[1] - fh * 0.5, fx, b[1] - fh);
      ctx.quadraticCurveTo(fx + 9, b[1] - fh * 0.5, fx + 11, b[1] + 2);
      ctx.closePath(); ctx.fill();
    }
    // Boss floor glow
    if (G.boss && !G.boss.dead) {
      const br = 170 + Math.sin(t * 4) * 12;
      ctx.globalAlpha = 0.45;
      ctx.drawImage(FW.glow('#ff3b4f'), G.boss.x - br, G.boss.y - br, br * 2, br * 2);
    }
    ctx.restore();

    drawDeploy(ctx, G, t);
    drawPickups(ctx, G, t);
    drawProps(ctx, G, t);
    drawShots(ctx, G, t);

    // Enemies (sorted by y for a touch of depth).
    const list = G.enemies;
    for (let i = 0; i < list.length; i++) drawEnemy(ctx, list[i], t);

    if (G.player) drawPlayer(ctx, G, t);

    drawEnemyShots(ctx, G, t);
    drawFx(ctx, G, t);
    drawFloaters(ctx, G);

    // Cull marker: player offscreen arrow for boss wave is unnecessary with minimap.

    ctx.restore();

    drawScreenFx(ctx, G, t);
    drawMinimap(ctx, G);
    drawCrosshair(ctx, G);
  }

  FW.GameRender = { render: render };
})();
