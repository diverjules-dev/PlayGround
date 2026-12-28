/* IRONCLAD catalogue: frames and weapons are ordered from least to most powerful. */
'use strict';
const CATALOG_VERSION = 2;
const FRAMES = [
  { id: 'wraith', name: 'Wraith', mark: 'WR-02', cls: 'STEALTH', desc: 'Low-profile stealth chassis', armor: 48, agility: 94, mass: '5.1 T', scale: 0.98, color: '#b6a2ff',
    mount: { armX: 1.18, armY: 2.55, armZ: 0.15, shX: 0.86, shY: 3.14, shZ: 0.0, backX: 0.48, backY: 3.02, backZ: -0.38 } , rig: { hipY: 1.68, armSplit: 0.78, torsoScale: 0.74 } },
  { id: 'kestrel', name: 'Kestrel', mark: 'KS-11', cls: 'INTERCEPTOR', desc: 'Swept-wing sprint interceptor', armor: 54, agility: 91, mass: '5.8 T', scale: 0.95, color: '#7fe7d4',
    mount: { armX: 1.14, armY: 2.42, armZ: 0.16, shX: 0.78, shY: 2.98, shZ: 0.0, backX: 0.44, backY: 2.98, backZ: -0.38 } , rig: { hipY: 1.7, armSplit: 0.8, torsoScale: 0.76 } },
  { id: 'mantis', name: 'Mantis', mark: 'MN-7X', cls: 'STRIKER', desc: 'High-mobility striker frame', armor: 59, agility: 88, mass: '6.6 T', scale: 0.98, color: '#99ed9d',
    mount: { armX: 1.28, armY: 2.46, armZ: 0.18, shX: 0.78, shY: 3.04, shZ: 0.0, backX: 0.5, backY: 3.06, backZ: -0.36 } , rig: { hipY: 1.74, armSplit: 0.84, torsoScale: 0.72 } },
  { id: 'jackal', name: 'Jackal', mark: 'JK-18', cls: 'RAIDER', desc: 'Asymmetric hit-and-run raider', armor: 62, agility: 84, mass: '6.9 T', scale: 0.99, color: '#ffb26e',
    mount: { armX: 1.34, armY: 2.36, armZ: 0.22, shX: 0.98, shY: 3.06, shZ: -0.02, backX: 0.52, backY: 3.0, backZ: -0.42 } , rig: { hipY: 1.62, armSplit: 0.96, torsoScale: 0.88 } },
  { id: 'nomad', name: 'Nomad', mark: 'ND-33', cls: 'SCOUT', desc: 'Frontier modular scout', armor: 66, agility: 77, mass: '7.2 T', scale: 0.93, color: '#e4bc82',
    mount: { armX: 1.12, armY: 2.42, armZ: 0.15, shX: 0.68, shY: 3.04, shZ: 0.0, backX: 0.44, backY: 2.96, backZ: -0.36 } , rig: { hipY: 1.5, armSplit: 0.74, torsoScale: 0.78 } },
  { id: 'oracle', name: 'Oracle', mark: 'OR-77', cls: 'RECON', desc: 'Halo-ring recon walker', armor: 69, agility: 80, mass: '7.8 T', scale: 0.97, color: '#8fd0ff',
    mount: { armX: 1.2, armY: 2.4, armZ: 0.16, shX: 0.88, shY: 3.12, shZ: 0.0, backX: 0.48, backY: 3.0, backZ: -0.36 } , rig: { hipY: 1.68, armSplit: 0.86, torsoScale: 0.82 } },
  { id: 'ravager', name: 'Ravager', mark: 'RV-04', cls: 'BRAWLER', desc: 'Close-quarters brawler', armor: 73, agility: 72, mass: '9.0 T', scale: 1.03, color: '#ff7088',
    mount: { armX: 1.55, armY: 2.38, armZ: 0.25, shX: 1.05, shY: 3.14, shZ: 0.0, backX: 0.55, backY: 3.16, backZ: -0.44 } , rig: { hipY: 1.5, armSplit: 1.0, torsoScale: 0.93 } },
  { id: 'vanguard', name: 'Vanguard', mark: 'MK-III', cls: 'ASSAULT', desc: 'Balanced assault chassis', armor: 78, agility: 64, mass: '8.4 T', scale: 1.0, color: '#5be6df',
    mount: { armX: 1.35, armY: 2.42, armZ: 0.15, shX: 0.8, shY: 3.04, shZ: 0.0, backX: 0.5, backY: 2.95, backZ: -0.42 } , rig: { hipY: 1.42, armSplit: 0.9, torsoScale: 1.0 } },
  { id: 'paladin', name: 'Paladin', mark: 'PL-06', cls: 'SENTINEL', desc: 'Crested line-holder sentinel', armor: 83, agility: 58, mass: '9.6 T', scale: 1.03, color: '#9be8b0',
    mount: { armX: 1.58, armY: 2.32, armZ: 0.22, shX: 1.08, shY: 3.18, shZ: 0.0, backX: 0.6, backY: 3.1, backZ: -0.46 } , rig: { hipY: 1.46, armSplit: 1.06, torsoScale: 1.06 } },
  { id: 'aegis', name: 'Aegis', mark: 'AG-12', cls: 'AEGIS', desc: 'Reactive defense carrier', armor: 89, agility: 51, mass: '10.3 T', scale: 1.02, color: '#83b8ff',
    mount: { armX: 1.55, armY: 2.25, armZ: 0.2, shX: 1.02, shY: 3.18, shZ: -0.05, backX: 0.58, backY: 3.1, backZ: -0.48 } , rig: { hipY: 1.4, armSplit: 1.05, torsoScale: 1.08 } },
  { id: 'warden', name: 'Warden', mark: 'WD-44', cls: 'BASTION', desc: 'Quad-legged shield platform', armor: 92, agility: 43, mass: '11.5 T', scale: 1.05, color: '#ffc46b',
    mount: { armX: 1.68, armY: 2.24, armZ: 0.24, shX: 1.16, shY: 3.2, shZ: 0.0, backX: 0.62, backY: 3.14, backZ: -0.48 } , rig: { hipY: 1.38, armSplit: 1.16, torsoScale: 1.2 } },
  { id: 'bulwark', name: 'Bulwark', mark: 'BR-09', cls: 'HEAVY', desc: 'Fortress-class heavy frame', armor: 96, agility: 35, mass: '13.2 T', scale: 1.06, color: '#ff9563',
    mount: { armX: 1.75, armY: 2.2, armZ: 0.22, shX: 1.2, shY: 3.3, shZ: 0.0, backX: 0.68, backY: 3.22, backZ: -0.5 } , rig: { hipY: 1.32, armSplit: 1.2, torsoScale: 1.3 } },
  { id: 'mammoth', name: 'Mammoth', mark: 'MM-99', cls: 'SIEGE', desc: 'Tusked siege howdah walker', armor: 98, agility: 28, mass: '16.4 T', scale: 1.09, color: '#ff8f7a',
    mount: { armX: 1.94, armY: 2.36, armZ: 0.24, shX: 1.34, shY: 3.36, shZ: 0.0, backX: 0.74, backY: 3.28, backZ: -0.52 } , rig: { hipY: 1.34, armSplit: 1.3, torsoScale: 1.46 } },
  { id: 'colossus', name: 'Colossus', mark: 'CL-01', cls: 'TITAN', desc: 'Siege platform / titan scale', armor: 100, agility: 22, mass: '19.8 T', scale: 1.11, color: '#f6d575',
    mount: { armX: 2.0, armY: 2.42, armZ: 0.2, shX: 1.38, shY: 3.46, shZ: 0.0, backX: 0.8, backY: 3.36, backZ: -0.55 }, rig: { hipY: 1.42, armSplit: 1.32, torsoScale: 1.58 } },
];

/* Achievement-capped torso models: capstone armor overlays that fit any chassis. */
const TORSO_MODELS = [
  { id: 'stock', name: 'Stock Torso', mark: 'T-00', desc: 'Factory chassis plating', achievement: null, cap: 0 },
  { id: 'bastion', name: 'Bastion Cuirass', mark: 'T-01', desc: 'Reinforced collar and vented chestplate', achievement: 'First Contact', cap: 1 },
  { id: 'tempest', name: 'Tempest Reactor Cowl', mark: 'T-02', desc: 'Exposed reactor heart and intake ribs', achievement: 'Heavy Hitter', cap: 2 },
  { id: 'sovereign', name: 'Sovereign Wing Cowl', mark: 'T-03', desc: 'High sensor halo and bladed wing pauldrons', achievement: 'Ace Pilot', cap: 3 },
  { id: 'crown', name: 'Titan Crown Aegis', mark: 'T-04', desc: 'Capstone crown array with twin siege cannons', achievement: 'Sector Champion', cap: 4 }
];
const T_BY_ID = Object.fromEntries(TORSO_MODELS.map((t, i) => [t.id, i]));

/* Body plans: bipedal, tripod and quadrupedal locomotion rigs. */
const BODY_LABEL = { biped: 'BIPEDAL', tripod: 'TRIPOD', quad: 'QUADRUPEDAL' };
const FRAME_LEGS = {
  wraith: 'biped', kestrel: 'biped', mantis: 'quad', jackal: 'biped', nomad: 'biped',
  oracle: 'tripod', ravager: 'biped', vanguard: 'biped', paladin: 'biped', aegis: 'biped',
  warden: 'quad', bulwark: 'biped', mammoth: 'quad', colossus: 'quad'
};
FRAMES.forEach(f => { f.legs = FRAME_LEGS[f.id] || 'biped'; f.body = BODY_LABEL[f.legs] || 'BIPEDAL'; });

/* Four attachment bays: booster, fuel, battery and extra weapon limbs. */
const ATTACHMENT_CATS = [
  { id: 'booster', name: 'BOOSTER', hint: 'Dash drive thrust multiplier' },
  { id: 'fuel', name: 'FUEL', hint: 'Boost fuel reservoir' },
  { id: 'battery', name: 'BATTERY', hint: 'Energy weapon core capacity' },
  { id: 'limb', name: 'EXTRA LIMB', hint: 'Additional weapon hardpoints' }
];
const ATTACHMENTS = [
  { id: 'booster_ion', cat: 'booster', name: 'Ion Booster', mark: 'B-01', boost: 1.45, drain: 1.0, cost: 0, starter: true, desc: 'Factory vector pack · ×1.45 boost speed' },
  { id: 'booster_vector', cat: 'booster', name: 'Vector Thruster', mark: 'B-02', boost: 1.72, drain: 1.15, cost: 700, desc: 'Twin-nozzle thruster · ×1.72 boost speed' },
  { id: 'booster_overdrive', cat: 'booster', name: 'Overdrive Torch', mark: 'B-03', boost: 2.05, drain: 1.35, cost: 1600, desc: 'Afterburner manifold · ×2.05 boost speed' },
  { id: 'fuel_cell', cat: 'fuel', name: 'Compact Fuel Cell', mark: 'F-01', maxFuel: 100, cost: 0, starter: true, desc: '100 boost fuel capacity' },
  { id: 'fuel_tank', cat: 'fuel', name: 'Extended Fuel Tank', mark: 'F-02', maxFuel: 165, cost: 600, desc: '165 boost fuel capacity' },
  { id: 'fuel_hyper', cat: 'fuel', name: 'Hypergolic Reservoir', mark: 'F-03', maxFuel: 245, cost: 1400, desc: '245 boost fuel capacity' },
  { id: 'batt_cell', cat: 'battery', name: 'Standard Battery', mark: 'E-01', cap: 140, regen: 16, cost: 0, starter: true, desc: '140 energy cells · 16/s recharge' },
  { id: 'batt_dual', cat: 'battery', name: 'Dual-Cell Battery', mark: 'E-02', cap: 220, regen: 22, cost: 650, desc: '220 energy cells · 22/s recharge' },
  { id: 'batt_fusion', cat: 'battery', name: 'Fusion Capacitor', mark: 'E-03', cap: 350, regen: 32, cost: 1500, desc: '350 energy cells · 32/s recharge' },
  { id: 'limb_standard', cat: 'limb', name: 'Standard Rig', mark: 'L-00', slots: 0, cost: 0, starter: true, desc: 'Factory twin L / R hardpoints' },
  { id: 'limb_servo', cat: 'limb', name: 'Servo Weapon Arm', mark: 'L-01', slots: 1, cost: 750, desc: 'Adds 1 extra articulated hardpoint limb' },
  { id: 'limb_shoulder', cat: 'limb', name: 'Shoulder Weapon Arm', mark: 'L-02', slots: 1, cost: 900, desc: 'Adds 1 overhead shoulder hardpoint limb' },
  { id: 'limb_quad', cat: 'limb', name: 'Quad Limb Rack', mark: 'L-03', slots: 2, cost: 1900, desc: 'Adds 2 extra hardpoint limbs · 4 total' }
];
const ATTACH_BY_ID = Object.fromEntries(ATTACHMENTS.map(a => [a.id, a]));
const STARTER_ATTACH = ATTACHMENTS.filter(a => a.starter).map(a => a.id);
const DEFAULT_ATTACH = { booster: 'booster_ion', fuel: 'fuel_cell', battery: 'batt_cell', limb: 'limb_standard' };
const MAX_SLOTS = 4;
const SLOT_LABEL = ['LEFT', 'RIGHT', 'EXTRA 1', 'EXTRA 2'];
const SLOT_KEY = ['Q', 'E', 'R', 'F'];

/* Ejected pilots carry one of these compact infantry weapons on foot. */
const INFANTRY_GUNS = [
  { id: 'lancer', name: 'Lancer Sidearm', kind: 'KINETIC', damage: 11, rate: 310, color: '#8fe8ff', behavior: 'bolt', speed: 640, life: 1.3 },
  { id: 'scatter', name: 'Scatter SMG', kind: 'KINETIC', damage: 7, rate: 120, color: '#ffd36b', behavior: 'bolt', speed: 560, life: 1.05 },
  { id: 'longbow', name: 'Longbow Rifle', kind: 'KINETIC', damage: 24, rate: 680, color: '#ffb36b', behavior: 'pierce', speed: 760, life: 1.8 },
  { id: 'jackhammer', name: 'Jackhammer Shotgun', kind: 'KINETIC', damage: 10, rate: 820, color: '#ff9f6a', behavior: 'spread', speed: 590, life: 0.7 },
  { id: 'arcpistol', name: 'Arc Pistol', kind: 'ENERGY', damage: 19, rate: 460, color: '#8ceaff', behavior: 'splash', speed: 520, life: 1.4 },
  { id: 'railcarbine', name: 'Rail Carbine', kind: 'KINETIC', damage: 31, rate: 760, color: '#7be8ff', behavior: 'pierce', speed: 880, life: 2.0 },
  { id: 'plasmacaster', name: 'Plasma Caster', kind: 'ENERGY', damage: 26, rate: 560, color: '#ff8bd8', behavior: 'splash', speed: 540, life: 1.5 },
  { id: 'novasidearm', name: 'Nova Sidearm', kind: 'EXPLOSIVE', damage: 38, rate: 900, color: '#ffd07a', behavior: 'splash', speed: 500, life: 1.6 }
];
const INF_BY_ID = Object.fromEntries(INFANTRY_GUNS.map((g, i) => [g.id, i]));

/* Sorted by damage, weakest -> strongest. The last nine are classified "superb" secret weapons. */
const WEAPONS = [
  { id: 'cryo', name: 'Cryo Projector', kind: 'ENERGY', damage: 11, rate: 180, achievement: 'First Contact', mount: 'arm', behavior: 'spread', glow: '#8ceaff' },
  { id: 'needler', name: 'Storm Needler', kind: 'KINETIC', damage: 12, rate: 120, achievement: 'Heavy Hitter', mount: 'arm', behavior: 'bolt', glow: '#ffd36b' },
  { id: 'spark', name: 'Spark Repeater', kind: 'KINETIC', damage: 13, rate: 95, achievement: 'First Contact', mount: 'arm', behavior: 'bolt', glow: '#ffe08a' },
  { id: 'pulse', name: 'Pulse Carbine', kind: 'KINETIC', damage: 15, rate: 260, starter: true, mount: 'arm', behavior: 'bolt', glow: '#5be6df' },
  { id: 'ember', name: 'Ember Caster', kind: 'ENERGY', damage: 19, rate: 300, achievement: 'First Contact', mount: 'arm', behavior: 'spread', glow: '#ff9d5c' },
  { id: 'coil', name: 'Coil Carbine', kind: 'KINETIC', damage: 23, rate: 220, achievement: 'Heavy Hitter', mount: 'arm', behavior: 'bolt', glow: '#ffd36b' },
  { id: 'arc', name: 'Arc Missiles', kind: 'EXPLOSIVE', damage: 27, rate: 780, starter: true, mount: 'shoulder', behavior: 'splash', glow: '#ffb35c' },
  { id: 'photon', name: 'Photon Daggers', kind: 'ENERGY', damage: 28, rate: 250, achievement: 'First Contact', mount: 'blade', behavior: 'melee', glow: '#8ff7ff' },
  { id: 'frost', name: 'Frost Lance', kind: 'ENERGY', damage: 31, rate: 520, achievement: 'Heavy Hitter', mount: 'arm', behavior: 'pierce', glow: '#9fe9ff' },
  { id: 'sunflare', name: 'Sunflare Beam', kind: 'ENERGY', damage: 33, rate: 440, achievement: 'Heavy Hitter', mount: 'arm', behavior: 'pierce', glow: '#ffd36b' },
  { id: 'breach', name: 'Breach Shotgun', kind: 'KINETIC', damage: 35, rate: 500, achievement: 'First Contact', mount: 'arm', behavior: 'spread', glow: '#ff9f6a' },
  { id: 'talon', name: 'Twin Talon', kind: 'KINETIC', damage: 36, rate: 420, achievement: 'First Contact', mount: 'shoulder', behavior: 'spread', glow: '#ffd0a0' },
  { id: 'titan', name: 'Titan Cannon', kind: 'KINETIC', damage: 38, rate: 900, achievement: 'First Contact', mount: 'arm', behavior: 'bolt', glow: '#ffcf8a' },
  { id: 'storm', name: 'Storm Cleaver', kind: 'ENERGY', damage: 41, rate: 580, achievement: 'Heavy Hitter', mount: 'blade', behavior: 'melee', glow: '#8cf0ff' },
  { id: 'plasma', name: 'Plasma Glaive', kind: 'ENERGY', damage: 44, rate: 650, achievement: 'Heavy Hitter', mount: 'blade', behavior: 'melee', glow: '#ff9a5b' },
  { id: 'siege', name: 'Siege Rocket', kind: 'EXPLOSIVE', damage: 46, rate: 880, achievement: 'Ace Pilot', mount: 'shoulder', behavior: 'splash', glow: '#ffb455' },
  { id: 'magma', name: 'Magma Fist', kind: 'EXPLOSIVE', damage: 47, rate: 640, achievement: 'Heavy Hitter', mount: 'shoulder', behavior: 'splash', glow: '#ff8d4f' },
  { id: 'nova', name: 'Nova Mortar', kind: 'EXPLOSIVE', damage: 48, rate: 1050, achievement: 'Ace Pilot', mount: 'shoulder', behavior: 'splash', glow: '#ffd07a' },
  { id: 'prism', name: 'Prism Array', kind: 'ENERGY', damage: 50, rate: 760, achievement: 'Ace Pilot', mount: 'shoulder', behavior: 'pierce', glow: '#b6f3ff' },
  { id: 'ion', name: 'Ion Scythe', kind: 'ENERGY', damage: 52, rate: 700, achievement: 'Heavy Hitter', mount: 'blade', behavior: 'melee', glow: '#7fffd2' },
  { id: 'rail', name: 'Rail Lance', kind: 'KINETIC', damage: 54, rate: 1200, achievement: 'Ace Pilot', mount: 'arm', behavior: 'pierce', glow: '#7be8ff' },
  { id: 'venom', name: 'Venom Fang', kind: 'KINETIC', damage: 57, rate: 480, achievement: 'Ace Pilot', mount: 'arm', behavior: 'spread', glow: '#b7ff7a' },
  { id: 'void', name: 'Void Harpoon', kind: 'EXOTIC', damage: 61, rate: 980, achievement: 'Ace Pilot', mount: 'arm', behavior: 'pierce', glow: '#bf94ff' },
  { id: 'quake', name: 'Quake Driver', kind: 'KINETIC', damage: 64, rate: 1350, achievement: 'Ace Pilot', mount: 'arm', behavior: 'splash', glow: '#ffb15c' },
  { id: 'grav', name: 'Graviton Hammer', kind: 'KINETIC', damage: 67, rate: 980, achievement: 'Ace Pilot', mount: 'blade', behavior: 'melee', glow: '#d0b6ff' },
  { id: 'atomic', name: 'Atomic Blaster', kind: 'NUCLEAR', damage: 72, rate: 1150, secret: true, mount: 'arm', behavior: 'splash', glow: '#b7ff5c' },
  { id: 'maelstrom', name: 'Maelstrom Pod', kind: 'EXPLOSIVE', damage: 74, rate: 1120, achievement: 'Ace Pilot', mount: 'shoulder', behavior: 'splash', glow: '#ffb067' },
  { id: 'eclipse', name: 'Eclipse Cannon', kind: 'EXOTIC', damage: 77, rate: 1250, achievement: 'Ace Pilot', mount: 'arm', behavior: 'pierce', glow: '#c79bff' },
  { id: 'solaris', name: 'Solaris Edge', kind: 'ENERGY', damage: 82, rate: 620, achievement: 'Ace Pilot', mount: 'blade', behavior: 'melee', glow: '#ffe07a' },
  { id: 'gamma', name: 'Gamma Ray Sword', kind: 'EXOTIC', damage: 88, rate: 650, secret: true, mount: 'blade', behavior: 'melee', glow: '#b8ff5a' },
  { id: 'fission', name: 'Fission Scourge', kind: 'NUCLEAR', damage: 91, rate: 1400, achievement: 'Heavy Hitter', mount: 'shoulder', behavior: 'splash', glow: '#d8ff6b' },
  { id: 'dread', name: 'Dreadnought Gun', kind: 'KINETIC', damage: 94, rate: 1250, achievement: 'Sector Champion', mount: 'arm', behavior: 'bolt', glow: '#ffb38a' },
  { id: 'singularity', name: 'Singularity Core', kind: 'EXOTIC', damage: 99, rate: 1600, achievement: 'Sector Champion', mount: 'back', behavior: 'splash', glow: '#c69bff' },
  { id: 'nebula', name: 'Nebula Ripper', kind: 'EXOTIC', damage: 108, rate: 560, secret: true, superb: true, mount: 'arm', behavior: 'spread', glow: '#ff8bd8' },
  { id: 'stormcaller', name: 'Stormcaller Array', kind: 'EXOTIC', damage: 112, rate: 900, secret: true, mount: 'shoulder', behavior: 'spread', glow: '#9fe8ff' },
  { id: 'helios', name: 'Helios Reckoning', kind: 'ENERGY', damage: 118, rate: 780, secret: true, superb: true, mount: 'shoulder', behavior: 'splash', glow: '#ffc85a' },
  { id: 'antimatter', name: 'Antimatter Javelin', kind: 'NUCLEAR', damage: 130, rate: 950, secret: true, superb: true, mount: 'arm', behavior: 'pierce', glow: '#b8f6ff' },
  { id: 'chrono', name: 'Chrono Reaper', kind: 'EXOTIC', damage: 145, rate: 700, secret: true, superb: true, mount: 'blade', behavior: 'melee', glow: '#6fd6ff' },
  { id: 'verdict', name: "Titan's Verdict", kind: 'NUCLEAR', damage: 165, rate: 1100, secret: true, superb: true, mount: 'shoulder', behavior: 'splash', glow: '#ffad5c' },
  { id: 'ragnarok', name: 'Ragnarok Engine', kind: 'NUCLEAR', damage: 176, rate: 1200, secret: true, superb: true, mount: 'back', behavior: 'splash', glow: '#ffd36b' },
  { id: 'starforge', name: 'Starforge Requiem', kind: 'EXOTIC', damage: 190, rate: 850, secret: true, superb: true, mount: 'arm', behavior: 'pierce', glow: '#ffe28a' },
  { id: 'aether', name: 'Aether Lance', kind: 'EXOTIC', damage: 204, rate: 880, secret: true, superb: true, mount: 'arm', behavior: 'pierce', glow: '#e6d6ff' },
  { id: 'omega', name: 'Omega Genesis', kind: 'NUCLEAR', damage: 225, rate: 700, secret: true, superb: true, mount: 'back', behavior: 'splash', glow: '#fff0a8' }
];
const KIND_COLOR = { KINETIC: '#9fb3c8', ENERGY: '#6fe6ff', EXPLOSIVE: '#ffb15c', EXOTIC: '#c79bff', NUCLEAR: '#c9ff6b' };
const BEHAVIOR_LABEL = { bolt: 'BOLT', spread: 'SPREAD', pierce: 'PIERCE', splash: 'SPLASH', melee: 'MELEE' };
const BEHAVIOR_HINT = { bolt: 'steady single shot', spread: 'multi-pellet short-range burst', pierce: 'pierces up to 3 targets', splash: 'area damage on impact', melee: 'wide close-range slash' };
/* Legacy orderings used to migrate older saves into the expanded catalog. */
const OLD_FRAME_IDS = ['vanguard', 'bulwark', 'wraith', 'colossus', 'mantis', 'aegis', 'ravager', 'nomad'];
const OLD_WEAPON_IDS = ['pulse', 'arc', 'titan', 'cryo', 'rail', 'nova', 'atomic', 'gamma', 'plasma', 'needler', 'void', 'sunflare', 'siege', 'ion', 'quake', 'singularity', 'photon', 'breach', 'eclipse', 'fission'];
const V3_FRAME_IDS = ['wraith', 'mantis', 'nomad', 'ravager', 'vanguard', 'aegis', 'bulwark', 'colossus'];
const V3_WEAPON_IDS = ['cryo', 'needler', 'pulse', 'arc', 'photon', 'sunflare', 'breach', 'titan', 'plasma', 'siege', 'nova', 'ion', 'rail', 'void', 'quake', 'atomic', 'eclipse', 'gamma', 'fission', 'singularity', 'nebula', 'helios', 'antimatter', 'chrono', 'verdict', 'starforge', 'omega'];
const W_BY_ID = Object.fromEntries(WEAPONS.map((w, i) => [w.id, i]));
const F_BY_ID = Object.fromEntries(FRAMES.map((f, i) => [f.id, i]));
const DEFAULT_FRAME = F_BY_ID.vanguard;
const SUPERB_START = WEAPONS.findIndex(w => w.superb);

/* Twelve deployable frontier combat areas. Sectors cycle through these arenas endlessly. */
const AREAS = [
  { id: 'foundry', name: 'Cinder Foundry', code: 'A-01', cls: 'INDUSTRIAL CORE', desc: 'Molten assembly lines beneath furnace stacks', titan: 'Forge Tyrant',
    radius: 540, coverCount: 18, seed: 101, style: 0, sky: ['#07121c', '#172c3d', '#2a1a14'], glow: '#ff9b5e', deck: ['#0c1620', '#192b38'], ring: '#5be6df', accent: '#5be6df', coverPaint: '#33485c', envPaint: '#2f4052', fog: '#12202b', stars: 0.1, celestial: { type: 'sun', color: '#ffb36b' } },
  { id: 'frost', name: 'Frostline Basin', code: 'A-02', cls: 'GLACIAL EXPANSE', desc: 'Frozen floodplain ringed by ice spires', titan: 'Glacier Behemoth',
    radius: 580, coverCount: 20, seed: 102, style: 1, sky: ['#071523', '#16385a', '#6f9fc2'], glow: '#8fdcff', deck: ['#101d29', '#1d3345'], ring: '#a9ecff', accent: '#9fe9ff', coverPaint: '#3b556d', envPaint: '#3d566d', fog: '#274a63', stars: 0.35, celestial: { type: 'moon', color: '#d9f4ff' } },
  { id: 'dunes', name: 'Scorch Dunes', code: 'A-03', cls: 'DESERT RUINS', desc: 'Sun-bleached ruins adrift in red sand', titan: 'Dune Colossus',
    radius: 620, coverCount: 22, seed: 103, style: 2, sky: ['#2a1208', '#7a3b1e', '#e0a059'], glow: '#ffbe6e', deck: ['#201510', '#34251b'], ring: '#ffc76e', accent: '#ffb347', coverPaint: '#66503f', envPaint: '#5b473b', fog: '#8a5a3b', stars: 0.05, celestial: { type: 'sun', color: '#ffd58a' } },
  { id: 'orbital', name: 'Orbital Ring', code: 'A-04', cls: 'LOW ORBIT DOCK', desc: 'Docking gantry above a gas giant', titan: 'Orbital Warden',
    radius: 560, coverCount: 18, seed: 104, style: 3, sky: ['#030512', '#0c1740', '#26306a'], glow: '#8f9dff', deck: ['#0a101c', '#161f38'], ring: '#9fb4ff', accent: '#72a8ff', coverPaint: '#364363', envPaint: '#2a3454', fog: '#0d1735', stars: 0.9, celestial: { type: 'planet', color: '#6e8cff' } },
  { id: 'reactor', name: 'Helios Reactor', code: 'A-05', cls: 'FUSION CORE', desc: 'Glowing coolant domes of a live reactor', titan: 'Fusion Regent',
    radius: 600, coverCount: 22, seed: 105, style: 4, sky: ['#06160e', '#153b24', '#284a1f'], glow: '#b7ff5c', deck: ['#0c1812', '#1a3123'], ring: '#b7ff7a', accent: '#99ed9d', coverPaint: '#3d5a4a', envPaint: '#334c3d', fog: '#17351f', stars: 0.1, celestial: { type: 'sun', color: '#d9ff8a' } },
  { id: 'citadel', name: 'Obsidian Citadel', code: 'A-06', cls: 'FORTRESS CITY', desc: 'Blackstone keep under a violet moon', titan: 'Obsidian Monarch',
    radius: 640, coverCount: 24, seed: 106, style: 5, sky: ['#120818', '#33143f', '#64223f'], glow: '#ff6f9c', deck: ['#150f1c', '#2b2038'], ring: '#ff8fb1', accent: '#ff6f9c', coverPaint: '#4b3a5e', envPaint: '#3d2c4c', fog: '#2a1638', stars: 0.3, celestial: { type: 'moon', color: '#ff9fc4' } },
  { id: 'verdant', name: 'Verdant Wreck', code: 'A-07', cls: 'BIO-DOME', desc: 'Overgrown arboretum over a crashed hull', titan: 'Verdant Devourer',
    radius: 600, coverCount: 22, seed: 107, style: 0, sky: ['#05140f', '#103d32', '#2a6e50'], glow: '#6dffb0', deck: ['#0b1a15', '#17332a'], ring: '#8cf0b8', accent: '#7edc91', coverPaint: '#35564a', envPaint: '#2d4a3e', fog: '#143b30', stars: 0.1, celestial: { type: 'sun', color: '#d6ffb0' } },
  { id: 'canyon', name: 'Redstone Canyon', code: 'A-08', cls: 'DEEP RAVINE', desc: 'Wind-carved monoliths in a red gorge', titan: 'Canyon Marauder',
    radius: 660, coverCount: 24, seed: 108, style: 2, sky: ['#1f0a07', '#6a2515', '#c25a2b'], glow: '#ff8759', deck: ['#1b100e', '#34201a'], ring: '#ff9e78', accent: '#ff765f', coverPaint: '#5c3d36', envPaint: '#51352f', fog: '#6d3022', stars: 0.05, celestial: { type: 'sun', color: '#ff9d63' } },
  { id: 'cryo', name: 'Cryo Vault', code: 'A-09', cls: 'ARCTIC VAULT', desc: 'Sealed cryo-vault beneath pale aurora', titan: 'Cryo Archon',
    radius: 560, coverCount: 20, seed: 109, style: 1, sky: ['#071320', '#14344f', '#4f8aa8'], glow: '#a9ecff', deck: ['#0d1b24', '#1d3545'], ring: '#c2f4ff', accent: '#8ceaff', coverPaint: '#42617a', envPaint: '#36526a', fog: '#20425a', stars: 0.5, celestial: { type: 'moon', color: '#e8fbff' } },
  { id: 'sky', name: 'Skybreak Platform', code: 'A-10', cls: 'STRATOSPHERE', desc: 'Floating deck above the cloud sea', titan: 'Storm Sovereign',
    radius: 580, coverCount: 20, seed: 110, style: 3, sky: ['#061b35', '#1d5b93', '#8fccf0'], glow: '#c8edff', deck: ['#0f1e2b', '#1f3a50'], ring: '#d7f4ff', accent: '#9fd8ff', coverPaint: '#4e6c86', envPaint: '#49657e', fog: '#4c83ad', stars: 0.15, celestial: { type: 'sun', color: '#fff2c8' } },
  { id: 'magma', name: 'Magma Bastion', code: 'A-11', cls: 'VOLCANIC KEEP', desc: 'Lava-bridged bastion inside a caldera', titan: 'Magma Kaiser',
    radius: 640, coverCount: 24, seed: 111, style: 4, sky: ['#140505', '#401010', '#8f2d16'], glow: '#ff6a3d', deck: ['#190d0d', '#3a1e1b'], ring: '#ff8a5c', accent: '#ff8759', coverPaint: '#633f3a', envPaint: '#4d2b28', fog: '#5a1f18', stars: 0.05, celestial: { type: 'sun', color: '#ff7a45' } },
  { id: 'zenith', name: 'Zenith Core', code: 'A-12', cls: 'TITAN CITADEL', desc: 'The golden throne-heart of the machine war', titan: 'Zenith Prime',
    radius: 680, coverCount: 26, seed: 112, style: 5, sky: ['#07101f', '#172a4c', '#4f3e78'], glow: '#ffe59a', deck: ['#101426', '#232a49'], ring: '#ffe08a', accent: '#f6d575', coverPaint: '#4a557c', envPaint: '#333e66', fog: '#1e2748', stars: 0.6, celestial: { type: 'ring', color: '#ffe9a8' } }
];
const AREA_COUNT = AREAS.length;
