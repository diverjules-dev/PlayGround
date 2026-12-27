(() => {
  'use strict';

  const canvas = document.getElementById('world');
  const ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(id);

  let W = 0, H = 0, DPR = 1, playing = false, dead = false;
  let last = 0, toastTimer = 0, gameTime = 0, day = 0, lastGather = -1;
  let seed = 731;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const player = {
    x: 0, y: 0, vx: 0, vy: 0, faceX: 0, faceY: -1,
    hp: 100, stamina: 100, jump: 0, attack: 0, invuln: 0,
    walk: 0, weapon: 'hands', kills: 0
  };
  const bag = { wood: 0, scrap: 0, herbs: 0 };
  let zombies = [], items = [], particles = [];
  const keys = {}, joy = { x: 0, y: 0, active: false };

  const recipes = [
    { id: 'spear', name: 'Trail Spear', symbol: '↗', cost: { wood: 2, scrap: 1 }, desc: 'A reach advantage. Strike from a step away.' },
    { id: 'torch', name: 'Resin Torch', symbol: '♨', cost: { wood: 1, scrap: 1 }, desc: 'Keeps the dark at bay. Easier to see danger.' },
    { id: 'medkit', name: 'Field Dressing', symbol: '✚', cost: { herbs: 2 }, desc: 'Restore 40 vitality. A little more time.' }
  ];

  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.floor(W * DPR); canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  addEventListener('resize', resize); resize();

  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7 + 12.9898) * 43758.5453;
    return n - Math.floor(n);
  }
  function trailX(y) { return 20 * Math.sin(y * .00115) + 12 * Math.sin(y * .0034); }
  function worldToScreen(x, y) { return [W * .5 + x - player.x, H * .57 + y - player.y]; }

  function toast(msg) {
    const el = $('toast'); if (!el) return;
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
  }

  function updateHud() {
    $('health-value').textContent = Math.ceil(player.hp);
    $('health-fill').style.width = player.hp + '%';
    $('stamina-value').textContent = Math.ceil(player.stamina);
    $('stamina-fill').style.width = player.stamina + '%';
    $('wood-count').textContent = bag.wood;
    $('scrap-count').textContent = bag.scrap;
    $('herb-count').textContent = bag.herbs;
    $('weapon-name').textContent = player.weapon.toUpperCase();
    $('weapon-symbol').textContent = player.weapon === 'spear' ? '↗' : player.weapon === 'torch' ? '♨' : '╱';
    $('attack-label').textContent = player.weapon === 'torch' ? 'BURN' : player.weapon === 'spear' ? 'THRUST' : 'STRIKE';
    $('attack-icon').textContent = player.weapon === 'torch' ? '♨' : player.weapon === 'spear' ? '↗' : '✕';
    const p = Math.max(0, Math.min(100, (-player.y / 2100) * 100));
    $('route-progress').style.width = p + '%';
    $('objective-fill').style.width = p + '%';
    $('distance-label').textContent = (Math.max(0, (2100 + player.y) / 1000)).toFixed(1) + ' km to shelter';
    $('objective-text').textContent = player.y < -2100 ? 'Shelter found — keep going' : 'Follow the old trail north';
  }

  function drawGround() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#55604a'); g.addColorStop(.42, '#394a38'); g.addColorStop(1, '#26392e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    ctx.save(); ctx.beginPath();
    for (let i = -14; i <= 14; i++) {
      const wy = player.y + i * 105, sx = worldToScreen(trailX(wy), wy)[0];
      i === -14 ? ctx.moveTo(sx - 75, worldToScreen(0, wy)[1]) : ctx.lineTo(sx - 75, worldToScreen(0, wy)[1]);
    }
    for (let i = 14; i >= -14; i--) {
      const wy = player.y + i * 105, sx = worldToScreen(trailX(wy), wy)[0];
      ctx.lineTo(sx + 75, worldToScreen(0, wy)[1]);
    }
    ctx.closePath(); ctx.fillStyle = '#827958'; ctx.fill(); ctx.restore();

    const x0 = Math.floor((player.x - W) / 100), x1 = Math.ceil((player.x + W) / 100);
    const y0 = Math.floor((player.y - H) / 100), y1 = Math.ceil((player.y + H) / 100);
    for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
      const h = hash(gx, gy), wx = gx * 100 + h * 100, wy = gy * 100 + hash(gx + 4, gy - 3) * 100;
      const [sx, sy] = worldToScreen(wx, wy);
      if (sx < -12 || sx > W + 12 || sy < -12 || sy > H + 12 || Math.abs(wx - trailX(wy)) < 95) continue;
      ctx.fillStyle = h > .5 ? '#b8bd8050' : '#182c2250'; ctx.beginPath();
      ctx.ellipse(sx, sy, 1 + h * 2.7, 1 + h * 1.4, h * 3.14, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawTree(x, y, variant = 0) {
    const [sx, sy] = worldToScreen(x, y);
    if (sx < -90 || sx > W + 90 || sy < -120 || sy > H + 120) return;
    const scale = .63 + Math.max(0, Math.min(1, sy / H)) * .55;
    ctx.save(); ctx.translate(sx, sy); ctx.scale(scale, scale);
    ctx.fillStyle = '#10191055'; ctx.beginPath(); ctx.ellipse(4, 17, 29, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#392f23'; ctx.fillRect(-5, -6, 10, 26);
    const colors = variant % 3 === 0 ? ['#334b37','#3c5a40','#587148'] : variant % 3 === 1 ? ['#384633','#4a593b','#69774e'] : ['#2d493c','#395b49','#537356'];
    for (let i = 2; i >= 0; i--) { ctx.fillStyle = colors[i]; ctx.beginPath(); ctx.ellipse((i - 1) * 7, -16 - i * 15, 23 - i * 2, 27 - i * 4, (i - 1) * .16, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }

  function drawWorldObjects() {
    const trees = [];
    for (let gy = Math.floor((player.y - H - 100) / 190); gy <= (player.y + H + 100) / 190; gy++)
      for (let gx = Math.floor((player.x - W - 100) / 190); gx <= (player.x + W + 100) / 190; gx++) {
        const h = hash(gx, gy);
        if (h > .36) {
          const x = gx * 190 + hash(gx + 5, gy) * 190, y = gy * 190 + hash(gx, gy + 9) * 190;
          if (Math.abs(x - trailX(y)) >= 135) trees.push({ x, y, h });
        }
      }
    trees.sort((a, b) => a.y - b.y); for (const t of trees) drawTree(t.x, t.y, Math.floor(t.h * 10));

    for (const it of items) {
      const [sx, sy] = worldToScreen(it.x, it.y);
      if (sx < -30 || sx > W + 30 || sy < -30 || sy > H + 30) continue;
      ctx.save(); ctx.translate(sx, sy); ctx.shadowColor = '#dbd68b'; ctx.shadowBlur = 10;
      ctx.fillStyle = it.type === 'wood' ? '#d1b176' : it.type === 'scrap' ? '#b2c4b8' : '#d3d696';
      ctx.beginPath(); ctx.arc(0, 0, 4 + Math.sin(gameTime * 4 + it.x), 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }

    const sy0 = -1550, sx0 = trailX(sy0) + 120, [sx, sy] = worldToScreen(sx0, sy0);
    if (sx > -200 && sx < W + 200 && sy > -150 && sy < H + 150) {
      ctx.save(); ctx.translate(sx, sy); ctx.fillStyle = '#171d17'; ctx.fillRect(-34, -20, 68, 31);
      ctx.fillStyle = '#5e4d39'; ctx.beginPath(); ctx.moveTo(-43, -19); ctx.lineTo(0, -51); ctx.lineTo(44, -19); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#cf8e54'; ctx.fillRect(-6, -11, 12, 22); ctx.restore();
    }
  }

  function drawPerson(x, y, isZombie, faceX = 0, faceY = 1, anim = 0) {
    const [sx, sy] = worldToScreen(x, y);
    if (sx < -60 || sx > W + 60 || sy < -70 || sy > H + 70) return;
    const scale = .7 + Math.max(0, Math.min(1, sy / H)) * .5;
    ctx.save(); ctx.translate(sx, sy); ctx.scale(scale, scale);
    ctx.fillStyle = '#10130f77'; ctx.beginPath(); ctx.ellipse(0, 8, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(0, Math.sin(anim * 10) * 1.4); ctx.rotate(Math.atan2(faceX, -faceY));
    if (isZombie) {
      ctx.fillStyle = '#526452'; ctx.beginPath(); ctx.ellipse(0, -5, 9, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8c9a7b'; ctx.beginPath(); ctx.arc(0, -17, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d3b88a'; ctx.fillRect(-4, -18, 2, 2); ctx.fillRect(2, -18, 2, 2);
    } else {
      ctx.strokeStyle = '#292d25'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-4, 1); ctx.lineTo(-7, 9); ctx.moveTo(4, 1); ctx.lineTo(7, 9); ctx.stroke();
      ctx.fillStyle = player.weapon === 'torch' ? '#87926d' : '#75634b'; ctx.beginPath(); ctx.ellipse(0, -4, 8, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d5bc93'; ctx.beginPath(); ctx.arc(0, -17, 6.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#302b26'; ctx.fillRect(-2, -18, 1.3, 1.3); ctx.fillRect(2, -18, 1.3, 1.3);
      if (player.weapon === 'spear') { ctx.strokeStyle = '#bba982'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(7,-7); ctx.lineTo(15+player.attack*25,-27-player.attack*8); ctx.stroke(); }
      if (player.weapon === 'torch') { ctx.strokeStyle = '#805f37'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(8,-7); ctx.lineTo(17,-20); ctx.stroke(); ctx.fillStyle='#efa84e'; ctx.beginPath(); ctx.arc(17,-23,5,0,7); ctx.fill(); }
    }
    ctx.restore();
  }

  function drawZombies() {
    for (const z of zombies) {
      const d = Math.hypot(z.x - player.x, z.y - player.y);
      ctx.save(); ctx.globalAlpha = Math.max(.35, 1 - d / 750); drawPerson(z.x, z.y, true, z.xDir, z.yDir, z.anim); ctx.restore();
      if (d < 470) {
        const [sx, sy] = worldToScreen(z.x, z.y); ctx.fillStyle = '#101610aa'; ctx.fillRect(sx - 13, sy - 29, 26, 3);
        ctx.fillStyle = '#bd8766'; ctx.fillRect(sx - 13, sy - 29, 26 * z.hp / 2, 3);
      }
    }
  }

  function drawPlayer() {
    if (player.invuln > 0 && Math.floor(gameTime * 14) % 2 === 0) return;
    drawPerson(player.x, player.y, false, player.faceX, player.faceY, player.walk);
  }

  function drawAtmosphere() {
    const night = Math.min(.46, Math.max(0, (-player.y / 4500) * .46));
    const c = ctx.createRadialGradient(W*.5,H*.56,50,W*.5,H*.5,Math.max(W,H)*.8);
    c.addColorStop(0, `rgba(12,21,20,${night*.05})`); c.addColorStop(1, `rgba(6,12,17,${.17+night})`);
    ctx.fillStyle = c; ctx.fillRect(0, 0, W, H);
    if (player.weapon === 'torch') {
      const [sx, sy] = worldToScreen(player.x, player.y), l = ctx.createRadialGradient(sx,sy,7,sx,sy,190);
      l.addColorStop(0,'#efa95a24'); l.addColorStop(1,'#e0a15100'); ctx.fillStyle=l; ctx.fillRect(sx-200,sy-200,400,400);
    }
  }

  function initWorld() {
    zombies = []; items = [];
    for (let i = 0; i < 36; i++) {
      const y = 250 - i * 145, side = hash(i,8) > .5 ? 1 : -1;
      zombies.push({ x: trailX(y)+side*(180+hash(i,5)*360), y, hp: 2, anim: rand()*8, xDir:0, yDir:1, attackWait:rand()*2, roam:rand()*5 });
    }
    for (let i = 0; i < 55; i++) {
      const y = 180-i*100, type = i%5===0?'scrap':i%3===0?'herbs':'wood', side=hash(i,31)>.5?1:-1;
      items.push({ x:trailX(y)+side*(85+hash(i,12)*150), y, type });
    }
  }

  function doAttack() {
    if (!playing || dead || player.attack > 0) return;
    if (player.stamina < 9) { toast('TOO TIRED TO STRIKE'); return; }
    player.stamina -= 9; player.attack = .24;
    const reach = player.weapon === 'spear' ? 104 : player.weapon === 'torch' ? 65 : 52;
    let hit = false;
    for (const z of zombies) {
      const dx = z.x-player.x, dy=z.y-player.y, d=Math.hypot(dx,dy);
      const dot=(dx*player.faceX+dy*player.faceY)/(d||1);
      if (d < reach && dot > .12) {
        z.hp -= 1; z.x += player.faceX*32; z.y += player.faceY*32; hit = true;
        for (let i=0;i<5;i++) particles.push({x:z.x+(rand()-.5)*16,y:z.y+(rand()-.5)*16,vx:(rand()-.5)*70,vy:(rand()-.5)*70,t:.35,color:'#a98969'});
        if (z.hp <= 0) { player.kills++; bag.scrap++; toast('WANDERER DOWN · +1 SCRAP'); }
      }
    }
    zombies = zombies.filter(z => z.hp > 0);
    if (!hit && player.weapon === 'torch') toast('THE FLAME KEEPS THEM BACK');
  }

  function jump() {
    if (!playing || dead || player.jump > 0 || player.stamina < 13) return;
    player.stamina -= 13; player.jump = .48;
  }

  function gather() {
    if (!playing || dead || gameTime-lastGather < .55) return;
    lastGather = gameTime; let best=null, bd=72;
    for (const it of items) { const d=Math.hypot(it.x-player.x,it.y-player.y); if(d<bd){bd=d;best=it;} }
    if (best) {
      bag[best.type]++; items.splice(items.indexOf(best),1);
      toast('+1 '+({wood:'DRY WOOD',scrap:'SALVAGED SCRAP',herbs:'WILD HERBS'}[best.type])); updateHud();
    } else toast('NOTHING TO GATHER HERE');
  }

  function spawnZombie() {
    if (zombies.length > 10) return;
    const a=rand()*Math.PI*2,d=450+rand()*180;
    zombies.push({x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d,hp:2,anim:rand()*8,xDir:0,yDir:1,attackWait:1,roam:rand()*4});
  }

  function update(dt) {
    if (!playing || dead) return;
    gameTime += dt;
    const mx=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0)+joy.x;
    const my=(keys.arrowdown||keys.s?1:0)-(keys.arrowup||keys.w?1:0)+joy.y;
    const len=Math.hypot(mx,my);
    if(len>.1){
      const nx=mx/Math.max(1,len),ny=my/Math.max(1,len);
      player.faceX=nx; player.faceY=ny; player.vx=nx*160; player.vy=ny*160;
      player.x+=player.vx*dt; player.y+=player.vy*dt; player.walk+=dt*8;
      player.stamina=Math.max(0,player.stamina-dt*1.1);
    } else player.stamina=Math.min(100,player.stamina+dt*10);

    player.attack=Math.max(0,player.attack-dt); player.jump=Math.max(0,player.jump-dt); player.invuln=Math.max(0,player.invuln-dt);
    for (const z of zombies) {
      z.anim+=dt*2; z.attackWait-=dt;
      const dx=player.x-z.x,dy=player.y-z.y,d=Math.hypot(dx,dy);
      if(d<410){z.xDir=dx/(d||1);z.yDir=dy/(d||1);if(d>27){z.x+=z.xDir*(d<180?42:25)*dt;z.y+=z.yDir*(d<180?42:25)*dt;}}
      else { z.roam-=dt; if(z.roam<0){z.roam=2+rand()*4;z.xDir=rand()-.5;z.yDir=rand()-.5;} z.x+=z.xDir*11*dt;z.y+=z.yDir*11*dt; }
      if(d<29&&z.attackWait<=0&&player.invuln<=0){
        player.hp=Math.max(0,player.hp-12); player.invuln=.8; z.attackWait=1.1;
        toast('YOU WERE GRABBED · KEEP MOVING');
        if(player.hp<=0){dead=true;$('run-distance').textContent=Math.round(Math.abs(player.y));$('game-over').classList.add('show');}
      }
    }
    for (const p of particles) { p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt; }
    particles=particles.filter(p=>p.t>0);
    if(gameTime>day+9){day=gameTime;spawnZombie();}
    updateHud();
  }

  function render() {
    ctx.setTransform(DPR,0,0,DPR,0,0);
    drawGround(); drawWorldObjects(); drawZombies();
    for (const p of particles) { const [x,y]=worldToScreen(p.x,p.y);ctx.globalAlpha=Math.max(0,p.t/.35);ctx.fillStyle=p.color;ctx.fillRect(x,y,3,3); }
    ctx.globalAlpha=1; drawPlayer(); drawAtmosphere();
  }

  function loop(t) {
    const dt=Math.min(.04,(t-last)/1000||0);last=t;update(dt);render();requestAnimationFrame(loop);
  }

  function renderRecipes() {
    const list=$('recipe-list'); list.innerHTML='';
    for(const r of recipes){
      const el=document.createElement('button'); el.className='recipe';
      let cost=Object.entries(r.cost).map(([k,v])=>`${v} ${k}`).join(' · ');
      el.innerHTML=`<span class="recipe-symbol">${r.symbol}</span><div><b>${r.name}</b><small>${r.desc}</small><em>${cost}</em></div><span class="recipe-craft">CRAFT</span>`;
      el.onclick=()=>craft(r); list.appendChild(el);
    }
  }
  function craft(r) {
    for(const [k,v] of Object.entries(r.cost)) if(bag[k]<v){toast('NOT ENOUGH '+k.toUpperCase());return;}
    for(const [k,v] of Object.entries(r.cost)) bag[k]-=v;
    if(r.id==='medkit'){player.hp=Math.min(100,player.hp+40);toast('DRESSING APPLIED · +40 VITALITY');}
    else {player.weapon=r.id;toast(r.name.toUpperCase()+' EQUIPPED');}
    updateHud();renderRecipes();
  }

  function openCraft() { $('craft-backdrop').classList.add('show'); renderRecipes(); }
  function closeCraft() { $('craft-backdrop').classList.remove('show'); }

  addEventListener('keydown',e=>{
    const k=e.key.toLowerCase(); keys[k]=true;
    if(k===' '||k==='spacebar') {e.preventDefault();jump();}
    if(k==='j'||k==='enter'||k==='e') {e.prevent();doAttack();}
    if(k==='f'||k==='g') gather();
    if(k==='c') openCraft();
    if(k==='escape') closeCraft();
  });
  addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
  canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')doAttack();});

  const joyEl=$('joystick'),knob=$('joy-knob');
  function moveJoy(e){
    const r=joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    let dx=e.clientX-cx,dy=e.clientY-cy,d=Math.hypot(dx,dy),m=38;
    if(d>m){dx=dx/d*m;dy=dy/d*m;} knob.style.transform=`translate(${dx}px,${dy}px)`;
    joy.x=dx/m;joy.y=dy/m;joy.active=true;
  }
  joyEl.addEventListener('pointerdown',e=>{joyEl.setPointerCapture(e.pointerId);moveJoy(e);});
  joyEl.addEventListener('pointermove',e=>{if(joy.active)moveJoy(e);});
  joyEl.addEventListener('pointerup',()=>{joy.active=false;joy.x=0;joy.y=0;knob.style.transform='translate(0,0)';});
  joyEl.addEventListener('pointercancel',()=>{joy.active=false;joy.x=0;joy.y=0;knob.style.transform='translate(0,0)';});

  $('jump-btn').addEventListener('pointerdown',e=>{e.preventDefault();jump();});
  $('attack-btn').addEventListener('pointerdown',e=>{e.preventDefault();doAttack();});
  $('gather-btn').addEventListener('pointerdown',e=>{e.preventDefault();gather();});
  $('craft-open').addEventListener('click',openCraft); $('craft-close').addEventListener('click',closeCraft);
  $('craft-backdrop').addEventListener('pointerdown',e=>{if(e.target===e.currentTarget)closeCraft();});
  $('start-btn').addEventListener('click',()=>{$('intro').classList.add('hide');playing=true;last=performance.now();toast('THE TRAIL IS OPEN');});
  $('retry-btn').addEventListener('click',()=>location.reload());

  let muted=false; $('sound-btn').addEventListener('click',()=>{muted=!muted;$('sound-btn').textContent=muted?'×':'♫';toast(muted?'SOUND MUTED':'SOUND ON');});

  initWorld(); updateHud(); requestAnimationFrame(loop);
})();
