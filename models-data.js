/* IRONCLAD catalogue: frames and weapons are ordered from least to most powerful. */
'use strict';
const FRAMES = [
  { id: 'wraith', name: 'Wraith', mark: 'WR-02', cls: 'STEALTH', desc: 'Low-profile stealth chassis', armor: 48, agility: 94, mass: '5.1 T', scale: 0.98, color: '#b6a2ff',
    mount: { armX: 1.18, armY: 2.55, armZ: 0.15, shX: 0.86, shY: 3.14, shZ: 0.0, backX: 0.48, backY: 3.02, backZ: -0.38 } },
  { id: 'mantis', name: 'Mantis', mark: 'MN-7X', cls: 'STRIKER', desc: 'High-mobility striker frame', armor: 59, agility: 88, mass: '6.6 T', scale: 0.98, color: '#99ed9d',
    mount: { armX: 1.28, armY: 2.46, armZ: 0.18, shX: 0.78, shY: 3.04, shZ: 0.0, backX: 0.5, backY: 3.06, backZ: -0.36 } },
  { id: 'nomad', name: 'Nomad', mark: 'ND-33', cls: 'SCOUT', desc: 'Frontier modular scout', armor: 66, agility: 77, mass: '7.2 T', scale: 0.93, color: '#e4bc82',
    mount: { armX: 1.12, armY: 2.42, armZ: 0.15, shX: 0.68, shY: 3.04, shZ: 0.0, backX: 0.44, backY: 2.96, backZ: -0.36 } },
  { id: 'ravager', name: 'Ravager', mark: 'RV-04', cls: 'BRAWLER', desc: 'Close-quarters brawler', armor: 73, agility: 72, mass: '9.0 T', scale: 1.03, color: '#ff7088',
    mount: { armX: 1.55, armY: 2.38, armZ: 0.25, shX: 1.05, shY: 3.14, shZ: 0.0, backX: 0.55, backY: 3.16, backZ: -0.44 } },
  { id: 'vanguard', name: 'Vanguard', mark: 'MK-III', cls: 'ASSAULT', desc: 'Balanced assault chassis', armor: 78, agility: 64, mass: '8.4 T', scale: 1.0, color: '#5be6df',
    mount: { armX: 1.35, armY: 2.42, armZ: 0.15, shX: 0.8, shY: 3.04, shZ: 0.0, backX: 0.5, backY: 2.95, backZ: -0.42 } },
  { id: 'aegis', name: 'Aegis', mark: 'AG-12', cls: 'AEGIS', desc: 'Reactive defense carrier', armor: 89, agility: 51, mass: '10.3 T', scale: 1.02, color: '#83b8ff',
    mount: { armX: 1.55, armY: 2.25, armZ: 0.2, shX: 1.02, shY: 3.18, shZ: -0.05, backX: 0.58, backY: 3.1, backZ: -0.48 } },
  { id: 'bulwark', name: 'Bulwark', mark: 'BR-09', cls: 'HEAVY', desc: 'Fortress-class heavy frame', armor: 96, agility: 35, mass: '13.2 T', scale: 1.06, color: '#ff9563',
    mount: { armX: 1.75, armY: 2.2, armZ: 0.22, shX: 1.2, shY: 3.3, shZ: 0.0, backX: 0.68, backY: 3.22, backZ: -0.5 } },
  { id: 'colossus', name: 'Colossus', mark: 'CL-01', cls: 'TITAN', desc: 'Siege platform / titan scale', armor: 100, agility: 22, mass: '19.8 T', scale: 1.11, color: '#f6d575',
    mount: { armX: 2.0, armY: 2.42, armZ: 0.2, shX: 1.38, shY: 3.46, shZ: 0.0, backX: 0.8, backY: 3.36, backZ: -0.55 } }
];

/* Sorted by damage, weakest -> strongest. The last seven are classified "superb" secret weapons. */
const WEAPONS = [
  { id: 'cryo', name: 'Cryo Projector', kind: 'ENERGY', damage: 11, rate: 180, achievement: 'First Contact', mount: 'arm', glow: '#8ceaff' },
  { id: 'needler', name: 'Storm Needler', kind: 'KINETIC', damage: 12, rate: 120, achievement: 'Heavy Hitter', mount: 'arm', glow: '#ffd36b' },
  { id: 'pulse', name: 'Pulse Carbine', kind: 'KINETIC', damage: 15, rate: 260, starter: true, mount: 'arm', glow: '#5be6df' },
  { id: 'arc', name: 'Arc Missiles', kind: 'EXPLOSIVE', damage: 27, rate: 780, starter: true, mount: 'shoulder', glow: '#ffb35c' },
  { id: 'photon', name: 'Photon Daggers', kind: 'ENERGY', damage: 28, rate: 250, achievement: 'First Contact', mount: 'blade', glow: '#8ff7ff' },
  { id: 'sunflare', name: 'Sunflare Beam', kind: 'ENERGY', damage: 33, rate: 440, achievement: 'Heavy Hitter', mount: 'arm', glow: '#ffd36b' },
  { id: 'breach', name: 'Breach Shotgun', kind: 'KINETIC', damage: 35, rate: 500, achievement: 'First Contact', mount: 'arm', glow: '#ff9f6a' },
  { id: 'titan', name: 'Titan Cannon', kind: 'KINETIC', damage: 38, rate: 900, achievement: 'First Contact', mount: 'arm', glow: '#ffcf8a' },
  { id: 'plasma', name: 'Plasma Glaive', kind: 'ENERGY', damage: 44, rate: 650, achievement: 'Heavy Hitter', mount: 'blade', glow: '#ff9a5b' },
  { id: 'siege', name: 'Siege Rocket', kind: 'EXPLOSIVE', damage: 46, rate: 880, achievement: 'Ace Pilot', mount: 'shoulder', glow: '#ffb455' },
  { id: 'nova', name: 'Nova Mortar', kind: 'EXPLOSIVE', damage: 48, rate: 1050, achievement: 'Ace Pilot', mount: 'shoulder', glow: '#ffd07a' },
  { id: 'ion', name: 'Ion Scythe', kind: 'ENERGY', damage: 52, rate: 700, achievement: 'Heavy Hitter', mount: 'blade', glow: '#7fffd2' },
  { id: 'rail', name: 'Rail Lance', kind: 'KINETIC', damage: 54, rate: 1200, achievement: 'Ace Pilot', mount: 'arm', glow: '#7be8ff' },
  { id: 'void', name: 'Void Harpoon', kind: 'EXOTIC', damage: 61, rate: 980, achievement: 'Ace Pilot', mount: 'arm', glow: '#bf94ff' },
  { id: 'quake', name: 'Quake Driver', kind: 'KINETIC', damage: 64, rate: 1350, achievement: 'Ace Pilot', mount: 'arm', glow: '#ffb15c' },
  { id: 'atomic', name: 'Atomic Blaster', kind: 'NUCLEAR', damage: 72, rate: 1150, secret: true, mount: 'arm', glow: '#b7ff5c' },
  { id: 'eclipse', name: 'Eclipse Cannon', kind: 'EXOTIC', damage: 77, rate: 1250, achievement: 'Ace Pilot', mount: 'arm', glow: '#c79bff' },
  { id: 'gamma', name: 'Gamma Ray Sword', kind: 'EXOTIC', damage: 88, rate: 650, secret: true, mount: 'blade', glow: '#b8ff5a' },
  { id: 'fission', name: 'Fission Scourge', kind: 'NUCLEAR', damage: 91, rate: 1400, achievement: 'Heavy Hitter', mount: 'shoulder', glow: '#d8ff6b' },
  { id: 'singularity', name: 'Singularity Core', kind: 'EXOTIC', damage: 99, rate: 1600, achievement: 'Heavy Hitter', mount: 'back', glow: '#c69bff' },
  { id: 'nebula', name: 'Nebula Ripper', kind: 'EXOTIC', damage: 108, rate: 560, secret: true, superb: true, mount: 'arm', glow: '#ff8bd8' },
  { id: 'helios', name: 'Helios Reckoning', kind: 'ENERGY', damage: 118, rate: 780, secret: true, superb: true, mount: 'shoulder', glow: '#ffc85a' },
  { id: 'antimatter', name: 'Antimatter Javelin', kind: 'NUCLEAR', damage: 130, rate: 950, secret: true, superb: true, mount: 'arm', glow: '#b8f6ff' },
  { id: 'chrono', name: 'Chrono Reaper', kind: 'EXOTIC', damage: 145, rate: 700, secret: true, superb: true, mount: 'blade', glow: '#6fd6ff' },
  { id: 'verdict', name: "Titan's Verdict", kind: 'NUCLEAR', damage: 165, rate: 1100, secret: true, superb: true, mount: 'shoulder', glow: '#ffad5c' },
  { id: 'starforge', name: 'Starforge Requiem', kind: 'EXOTIC', damage: 190, rate: 850, secret: true, superb: true, mount: 'arm', glow: '#ffe28a' },
  { id: 'omega', name: 'Omega Genesis', kind: 'NUCLEAR', damage: 225, rate: 700, secret: true, superb: true, mount: 'back', glow: '#fff0a8' }
];
const KIND_COLOR = { KINETIC: '#9fb3c8', ENERGY: '#6fe6ff', EXPLOSIVE: '#ffb15c', EXOTIC: '#c79bff', NUCLEAR: '#c9ff6b' };
const OLD_FRAME_IDS = ['vanguard', 'bulwark', 'wraith', 'colossus', 'mantis', 'aegis', 'ravager', 'nomad'];
const OLD_WEAPON_IDS = ['pulse', 'arc', 'titan', 'cryo', 'rail', 'nova', 'atomic', 'gamma', 'plasma', 'needler', 'void', 'sunflare', 'siege', 'ion', 'quake', 'singularity', 'photon', 'breach', 'eclipse', 'fission'];
const W_BY_ID = Object.fromEntries(WEAPONS.map((w, i) => [w.id, i]));
const F_BY_ID = Object.fromEntries(FRAMES.map((f, i) => [f.id, i]));
const DEFAULT_FRAME = F_BY_ID.vanguard;
const SUPERB_START = WEAPONS.findIndex(w => w.superb);
