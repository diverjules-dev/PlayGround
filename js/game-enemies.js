/* FIREWORK-ER — combat part 2: enemies, boss, enemy fire, drops and pickups */
(function () {
  'use strict';
  const FW = window.FW;
  const U = FW.U;
  const TAU = Math.PI * 2;
  const W = FW.WORLD_W, H = FW.WORLD_H, INSET = FW.ARENA_INSET;
  const G = FW.Game;

  const BARREL_FW = {
    id: 'powder_barrel', name: 'Powder Barrel', colors: ['#ff5a4a', '#ffe14a', '#fff7e8'],
    stats: { style: 'peony', dmg: 0, radius: 120 }
  };
  const BOSS_FW = {
    id: 'colossus', name: 'Siege Colossus', colors: ['#ff3b4f', '#ffd257', '#fff7e8'],
    stats: { style: 'chrysanthemum' }
  };

  /* ================================================================ damage */
  G.recordKill = function (chain, x, y) {
    const run = this.run; if (!run || !chain) return;
    const n = (this.chainKills[chain] || 0) + 1;
    this.chainKills[chain] = n;
    if (n > 1) {
      FW.App.bumpStat('maxChainKill', n, 'max');
      if (n === 3) this.addFloater(x, y - 30, 'TRIPLE BLAST!', '#ffe08a', 17);
      else if (n === 4) this.addFloater(x, y - 30, 'QUAD BLAST!', '#ffb0e6', 18);
      else if (n >= 5) this.addFloater(x, y - 30, n + '× CHAIN!', '#8df8ff', 19);
    }
  };

  G.damageEnemy = function (e, dmg, chain, sx, sy) {
    if (!e || e.dead || e.spawnT > 0) return;
    const d = Math.max(1, dmg);
    e.hp -= d; e.flash = 0.11; e.hitT = 0.12;
    if (e.hp <= 0) {
      this.killEnemy(e, chain, sx, sy);
      return;
    }
    if (sx !== undefined && !e.def.boss) {
      const dx = e.x - sx, dy = e.y - sy, len = Math.hypot(dx, dy) || 1;
      const kb = Math.min(10, 2 + d * 0.05);
      this.moveEnt(e, (dx / len) * kb, (dy / len) * kb, e.r, false);
    }
    if (e.def.boss) FW.App.bumpStat('bestScore', this.run ? this.run.score : 0, 'max');
  };

  G.killEnemy = function (e, chain, sx, sy) {
    if (e.dead) return;
    e.dead = true;
    const run = this.run, def = e.def;
    run.kills++;
    run.combo++; run.comboT = 2.7;
    this.recordKill(chain, e.x, e.y);
    FW.App.bumpStat('targets', 1, 'add');
    this.gainScore(def.score, e.x, e.y);

    if (def.boss) {
      this.explodeAt(e.x, e.y, 210, 0, BOSS_FW, null, 'chrysanthemum', { noSub: true });
      this.spawnExplosionFx(e.x, e.y, 170, ['#ffd257', '#ff3b4f', '#fff7e8'], 'willow', 1.7, 0);
      this.spawnExplosionFx(e.x + 130, e.y - 80, 140, ['#3cf6ff', '#ffd257', '#ffffff'], 'ring', 1.4, 0.16);
      this.spawnExplosionFx(e.x - 140, e.y + 70, 150, ['#ff48d2', '#ffe14a', '#ffffff'], 'chrysanthemum', 1.5, 0.32);
      this.addShake(18);
      FW.Sound.boom(2.2, 1);
      this.showBanner('ROYAL GALA TOUR', 'COLOSSUS DOWN', 'The Siege Colossus is scrap and sparks.', 'cyan', 2100);
      run.combo += 4; run.comboT = 3.2;
      this.dropItems(e.x, e.y, 5, 0.85);
      if (this.boss === e) this.boss = null;
      return;
    }

    // Colourful death burst matching the enemy palette.
    this.spawnExplosionFx(e.x, e.y, Math.min(74, 34 + e.r * 0.9), [def.color, def.accent, '#ffffff'], def.r > 28 ? 'palm' : 'peony', 0.95, 0);
    if (Math.random() < (def.drop || 0)) {
      const boost = Math.min(0.9, 0.12 + run.wave * 0.05);
      this.dropItems(e.x, e.y, 1, boost);
    }
  };

  G.damageProp = function (pr, dmg) {
    if (!pr || pr.dead) return;
    pr.hp -= Math.max(1, dmg);
    pr.flash = 0.12; pr.shakeT = 0.2;
    if (pr.hp <= 0) this.killProp(pr);
  };

  G.killProp = function (pr) {
    if (pr.dead) return;
    pr.dead = true;
    const run = this.run;
    run.propsKilled++;
    run.combo++; run.comboT = 2.7;
    FW.App.bumpStat('targets', 1, 'add');
    FW.App.bumpStat('propsDestroyed', 1, 'add');
    this.gainScore(pr.def.score, pr.x, pr.y);
    if (pr.type === 'barrel') {
      this.spawnExplosionFx(pr.x, pr.y, 132, ['#ff5a4a', '#ffe14a', '#fff7e8'], 'peony', 1.25, 0);
      this.explodeAt(pr.x, pr.y, 128, 62, BARREL_FW, null, 'peony', { noSub: true });
      this.addShake(8);
    } else {
      this.spawnBurst(pr.x, pr.y, [pr.def.color, pr.def.accent, '#ffffff'], 16, 190, 2.4);
      FW.Sound.crackle();
    }
    // Loot.
    const count = pr.def.drop >= 2 ? 2 : (pr.def.drop >= 1 ? 1 : (Math.random() < pr.def.drop ? 1 : 0));
    if (count > 0) this.dropItems(pr.x, pr.y, count, 0.1 + run.wave * 0.04);
  };

  /* ================================================================ pickups */
  G.dropItems = function (x, y, count, boost) {
    for (let i = 0; i < count; i++) {
      const item = FW.rollItem(boost || 0);
      const a = Math.random() * TAU, sp = U.rand(45, 150);
      this.pickups.push({
        item: item, x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        z: 8 + Math.random() * 26, vz: U.rand(80, 170), life: 26, maxLife: 26,
        phase: Math.random() * TAU, delay: i * 0.06, got: false, magnet: false
      });
    }
  };

  G.spawnPickupAt = function (x, y, item) {
    const a = Math.random() * TAU, sp = U.rand(30, 100);
    this.pickups.push({
      item: item, x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      z: 10, vz: 130, life: 26, maxLife: 26, phase: Math.random() * TAU, delay: 0, got: false, magnet: false
    });
  };

  G.updatePickups = function (dt) {
    const p = this.player, run = this.run, packs = FW.App.profile.inventory;
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.life -= dt;
      if (pk.life <= 0) { this.pickups.splice(i, 1); continue; }
      pk.phase += dt * 3.2;
      if (pk.z > 0 || pk.vz > 0) {
        pk.vz -= 420 * dt; pk.z += pk.vz * dt;
        if (pk.z <= 0) { pk.z = 0; pk.vz = pk.vz < -40 ? -pk.vz * 0.38 : 0; }
      }
      const drag = Math.exp(-3.4 * dt);
      pk.x += pk.vx * dt; pk.y += pk.vy * dt;
      pk.vx *= drag; pk.vy *= drag;
      pk.x = U.clamp(pk.x, INSET + 26, W - INSET - 26);
      pk.y = U.clamp(pk.y, INSET + 26, H - INSET - 26);

      const dx = p.x - pk.x, dy = p.y - pk.y, dist = Math.hypot(dx, dy);
      const canPull = pk.life < pk.maxLife - 0.25;
      if (canPull && dist < 178) {
        pk.magnet = true;
        const pull = (1 - dist / 210) * 1100 + 160;
        pk.vx += (dx / (dist || 1)) * pull * dt * 2.2;
        pk.vy += (dy / (dist || 1)) * pull * dt * 2.2;
      }
      if (dist < 40 && canPull) {
        if (packs.length >= FW.PACK_CAPACITY) {
          if (run.fullWarnT <= 0) {
            run.fullWarnT = 2.2;
            FW.App.toast('Holo-Pack is full (' + FW.PACK_CAPACITY + ' / ' + FW.PACK_CAPACITY + '). Open it with B to scrap items.', 'warn');
            FW.Sound.deny();
            const mp = document.getElementById('hud-maxpack'); if (mp) mp.hidden = false;
          }
          // Nudge the pickup away so it does not jam under the player.
          pk.vx -= (dx / (dist || 1)) * 220; pk.vy -= (dy / (dist || 1)) * 220;
          continue;
        }
        const ok = FW.App.addItem(pk.item.id);
        if (!ok) continue;
        this.pickups.splice(i, 1);
        run.items++;
        const rc = FW.ITEM_RARITY[pk.item.rarity].color;
        this.addFloater(pk.x, pk.y - 24, pk.item.name, rc, pk.item.rarity === 'royal' ? 18 : 15);
        this.gainScore(Math.round(pk.item.value * 0.6), pk.x, pk.y - 14, true);
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * TAU, sp = U.rand(50, 150);
          this.emitPart(pk.x, pk.y, Math.cos(a) * sp, Math.sin(a) * sp - 30, U.rand(0.25, 0.5), U.rand(1.4, 2.4), rc, { drag: 2.4, twinkle: 0.4 });
        }
        if (pk.item.rarity === 'royal' || pk.item.rarity === 'epic') FW.Sound.rarePickup(); else FW.Sound.pickup();
        if (pk.item.rarity === 'royal') this.addShake(2.5);
        this.updateHud(true);
      }
    }
    if (run.fullWarnT <= 0) {
      const mp = document.getElementById('hud-maxpack');
      if (mp && packs.length < FW.PACK_CAPACITY) mp.hidden = true;
    }
  };

  /* ================================================================ enemy fire */
  G.enemyShoot = function (e, angle, speed, dmg, radius, color, kind, life) {
    this.enemyShots.push({
      x: e.x + Math.cos(angle) * (e.r * 0.6), y: e.y + Math.sin(angle) * (e.r * 0.6),
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      r: radius || 7, dmg: dmg, life: life || 3.6, maxLife: life || 3.6,
      color: color || '#ff8a3c', kind: kind || 'orb', t: 0
    });
  };

  G.updateEnemyShots = function (dt) {
    const p = this.player, shots = this.enemyShots;
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i];
      s.t += dt; s.life -= dt;
      if (s.life <= 0) { shots.splice(i, 1); continue; }
      const steps = Math.max(1, Math.ceil((Math.hypot(s.vx, s.vy) * dt) / 16));
      let dead = false;
      for (let k = 0; k < steps && !dead; k++) {
        s.x += s.vx * (dt / steps); s.y += s.vy * (dt / steps);
        if (s.x < INSET + 6 || s.x > W - INSET - 6 || s.y < INSET + 6 || s.y > H - INSET - 6) { dead = true; break; }
        if (this.solidAt(s.x, s.y, 4, false)) { dead = true; break; }
        if (p.alive && U.dist(s.x, s.y, p.x, p.y) < p.r * 0.86 + s.r) {
          this.damagePlayer(s.dmg, s.x, s.y);
          dead = true;
          break;
        }
      }
      if (dead) {
        for (let k = 0; k < 5; k++) {
          const a = Math.random() * TAU, sp = U.rand(30, 120);
          this.emitPart(s.x, s.y, Math.cos(a) * sp, Math.sin(a) * sp, U.rand(0.15, 0.3), U.rand(1.2, 2.2), s.color, { drag: 2.6 });
        }
        shots.splice(i, 1);
        continue;
      }
      if (Math.random() < 0.7) {
        this.emitPart(s.x + U.rand(-2, 2), s.y + U.rand(-2, 2), -s.vx * 0.05 + U.rand(-12, 12), -s.vy * 0.05 + U.rand(-12, 12),
          U.rand(0.14, 0.3), U.rand(1.2, 2.0), s.color, { drag: 2.4, twinkle: 0.2 });
      }
    }
  };

  /* ================================================================ enemy update */
  G.updateEnemies = function (dt) {
    const p = this.player, run = this.run, list = this.enemies;
    for (let i = list.length - 1; i >= 0; i--) {
      const e = list[i];
      if (e.dead) { list.splice(i, 1); continue; }
      const def = e.def;
      e.anim += dt;
      e.flash = Math.max(0, e.flash - dt);
      e.hitT = Math.max(0, e.hitT - dt);
      e.touchCd = Math.max(0, e.touchCd - dt);
      if (e.spawnT > 0) {
        e.spawnT -= dt;
        if (e.spawnT <= 0 && def.boss) { this.addShake(6); }
        continue;
      }
      const dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy) || 1;
      const nx = dx / dist, ny = dy / dist;
      e.angle = Math.atan2(dy, dx);

      if (def.ranged) {
        // Flare Turret: holds its ground and fires spiralling bolts.
        e.fireT -= dt;
        if (e.fireT <= 0 && dist < 780) {
          e.fireT = def.fireEvery * U.rand(0.86, 1.16);
          const volley = run.wave >= 6 ? 3 : 1;
          for (let k = 0; k < volley; k++) {
            const off = (k - (volley - 1) / 2) * 0.15;
            this.enemyShoot(e, e.angle + off, def.shotSpeed, e.dmg * 0.86, 7, '#ffb03c', 'orb', 3.4);
          }
          this.addFloater(e.x, e.y - e.r - 8, '!', '#ffb03c', 15);
        }
      } else if (def.boss) {
        const phase2 = e.hp < e.maxHp * 0.5;
        const spMul = phase2 ? 1.32 : 1;
        this.moveEnt(e, nx * e.speed * spMul * dt * 0.72, ny * e.speed * spMul * dt * 0.72, e.r, false);
        e.fireT -= dt;
        if (e.fireT <= 0) {
          e.fireT = phase2 ? 1.45 : 2.05;
          e.pattern = (e.pattern + 1) % 3;
          if (e.pattern === 0) {
            // Aimed heavy volley.
            for (let k = -1; k <= 1; k++) this.enemyShoot(e, e.angle + k * 0.16, 430, e.dmg * 0.8, 11, '#ffd257', 'heavy', 3.2);
          } else if (e.pattern === 1) {
            // Radial firework ring.
            const n = phase2 ? 22 : 16, base = Math.random() * TAU;
            for (let k = 0; k < n; k++) this.enemyShoot(e, base + (k / n) * TAU, 300, e.dmg * 0.65, 9, k % 2 ? '#ff5a4a' : '#ffb03c', 'orb', 3.4);
            this.addShake(4);
          } else {
            // Sweeping spiral.
            const n = 10, base = e.anim * 1.8;
            for (let k = 0; k < n; k++) this.enemyShoot(e, base + (k / n) * TAU, 340, e.dmg * 0.6, 8, '#ff8a3c', 'orb', 3.0);
          }
          FW.Sound.boom(0.7, 0.35);
          this.shockwaves.push({ x: e.x, y: e.y, r: e.r, maxR: e.r * 2.1, life: 0.36, maxLife: 0.36, width: 4, color: '#ffb03c' });
        }
        e.summonT -= dt;
        if (e.summonT <= 0) {
          e.summonT = phase2 ? 5.4 : 7.2;
          let live = 0;
          for (let k = 0; k < list.length; k++) if (!list[k].dead && list[k].type === 'imp') live++;
          if (live < 7) {
            for (let k = 0; k < 2; k++) {
              const a = e.anim + k * Math.PI;
              const sx = U.clamp(e.x + Math.cos(a) * 135, INSET + 90, W - INSET - 90);
              const sy = U.clamp(e.y + Math.sin(a) * 135, INSET + 90, H - INSET - 90);
              this.spawnEnemy('imp', sx, sy);
            }
            this.addFloater(e.x, e.y - e.r - 16, 'REINFORCEMENTS', '#ffb0b0', 15);
          }
        }
      } else if (e.type === 'brute') {
        e.fireT -= dt;
        if (e.slamT > 0) {
          e.slamT -= dt;
          e.windup = true;
          if (e.slamT <= 0) {
            e.windup = false;
            this.shockwaves.push({ x: e.x, y: e.y, r: 26, maxR: 172, life: 0.4, maxLife: 0.4, width: 9, color: '#b06bff' });
            this.addShake(4.5);
            FW.Sound.boom(0.9, 0.45);
            if (dist < 174 && p.alive) this.damagePlayer(e.dmg, e.x, e.y);
            for (let k = 0; k < 18; k++) {
              const a = (k / 18) * TAU, sp = U.rand(180, 300);
              this.emitPart(e.x, e.y, Math.cos(a) * sp, Math.sin(a) * sp, U.rand(0.25, 0.5), U.rand(1.8, 3), k % 2 ? '#b06bff' : '#ff6a7a', { drag: 2.4 });
            }
          }
        } else {
          this.moveEnt(e, nx * e.speed * dt, ny * e.speed * dt, e.r, false);
          if (dist < 168 && e.fireT <= 0) { e.slamT = 0.62; e.fireT = 3.4; }
        }
      } else {
        // Imp / Runner: chase with a lively wobble.
        let mx = nx, my = ny;
        if (e.type === 'runner') {
          const side = Math.sin(e.anim * 5.2 + e.seed) * 0.75 * e.strafe;
          mx = nx - ny * side; my = ny + nx * side;
          const m = Math.hypot(mx, my) || 1; mx /= m; my /= m;
        } else {
          const side = Math.sin(e.anim * 2.6 + e.seed) * 0.3 * e.strafe;
          mx = nx - ny * side; my = ny + nx * side;
        }
        this.moveEnt(e, mx * e.speed * dt, my * e.speed * dt, e.r, false);
      }

      // Soft separation so crowds fan out instead of stacking.
      for (let j = i - 1; j >= 0; j--) {
        const o = list[j]; if (o.dead || o.spawnT > 0) continue;
        const ox = e.x - o.x, oy = e.y - o.y, od = Math.hypot(ox, oy) || 1;
        const minD = (e.r + o.r) * 0.86;
        if (od < minD) {
          const push = (minD - od) * 0.5;
          const px = (ox / od) * push, py = (oy / od) * push;
          if (!def.boss) this.moveEnt(e, px, py, e.r, false);
          if (!o.def.boss) this.moveEnt(o, -px, -py, o.r, false);
        }
      }

      // Contact damage.
      if (e.touchCd <= 0 && dist < e.r + p.r * 0.86) {
        this.damagePlayer(e.dmg * (def.boss ? 1 : 0.85), e.x, e.y);
        e.touchCd = def.boss ? 0.9 : 0.72;
      }
    }
  };
})();
