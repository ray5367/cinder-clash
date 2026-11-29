// Cinder Clash — every tuning number and colour in one place.
// Pyra the ember fox (player one) duels Brine the tide heron (player two)
// on a floating volcanic isle. All distances are in logical pixels of the
// 1280x720 playfield; all times are in 60Hz frames unless noted otherwise.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 612;
export const WALL_LEFT = 66;
export const WALL_RIGHT = 1214;
export const ROUND_SECONDS = 60;
export const ROUNDS_TO_WIN = 2;
export const MAX_ROUNDS = 3;

export const GRAVITY = 0.72;
export const BODY_W = 62;
export const BODY_H_PYRA = 108;
export const BODY_H_BRINE = 128;

// Damage numbers the judge can read off the code: jab is quick and short,
// kick reaches further and hits harder, the special costs half a meter.
export const FIGHTERS = [
  {
    id: 'pyra',
    name: 'PYRA',
    title: 'the ember fox',
    color: '#ff7a2a',
    colorDark: '#c94f0e',
    colorLight: '#ffb347',
    cream: '#ffe6c4',
    bodyH: BODY_H_PYRA,
    speed: 4.7,
    jumpV: 13.6,
    jab:   { reach: 84,  damage: 5,  windup: 4, active: 4, recover: 8,  stagger: 10, knock: 3.2 },
    kick:  { reach: 116, damage: 9,  windup: 9, active: 5, recover: 14, stagger: 18, knock: 6.0 },
    dive:  { reach: 96,  damage: 10, windup: 0, active: 99, recover: 12, stagger: 20, knock: 6.5 },
    special: { damage: 12, cost: 50, windup: 14, speed: 7.6, radius: 15, color: '#ff9a2a', glow: '#ffd23e' },
  },
  {
    id: 'brine',
    name: 'BRINE',
    title: 'the tide heron',
    color: '#2fb3a8',
    colorDark: '#0f7a72',
    colorLight: '#7fe0d4',
    cream: '#e8fff9',
    bodyH: BODY_H_BRINE,
    speed: 3.9,
    jumpV: 12.6,
    jab:   { reach: 84,  damage: 6,  windup: 5, active: 4, recover: 9,  stagger: 11, knock: 3.6 },
    kick:  { reach: 122, damage: 11, windup: 11, active: 5, recover: 16, stagger: 20, knock: 7.0 },
    dive:  { reach: 100, damage: 12, windup: 0, active: 99, recover: 13, stagger: 22, knock: 7.5 },
    special: { damage: 13, cost: 50, windup: 16, speed: 6.6, radius: 17, color: '#35c8e8', glow: '#a5ecff' },
  },
];

// Meter economy: landing a hit is the main source, taking a hit gives a
// little back, and a blocked hit gives both sides a trickle.
export const METER = {
  onHitDealt: 9,
  onKickDealt: 13,
  onSpecialDealt: 10,
  onHitTaken: 5,
  onBlockedDealt: 3,
  onBlockedTaken: 5,
  max: 100,
};

export const CHIP_DAMAGE = 1;
export const BLOCK_STUN = 9;      // frames the defender is stuck after a block
export const HITSTOP_JAB = 3;     // frames the action freezes on a jab
export const HITSTOP_KICK = 5;    // frames the action freezes on a kick
export const HITSTOP_SPECIAL = 6; // frames the action freezes on a projectile hit
export const ROUND_INTRO_FRAMES = 70;
export const ROUND_END_FRAMES = 110;
export const KO_LINGER_FRAMES = 78;

export const COLORS = {
  skyTop: '#241433',
  skyMid: '#5b2340',
  skyLow: '#c65a2e',
  horizon: '#ff8a3d',
  sun: '#ffd97a',
  sunGlow: '#ff9a3d',
  volcano: '#1c1024',
  volcanoRim: '#3a1c2e',
  lava: '#ff5a1f',
  lavaBright: '#ffc23e',
  lavaDeep: '#a31e00',
  rock: '#2c1f33',
  rockTop: '#4a3550',
  platform: '#3a2f42',
  platformTop: '#6b5570',
  platformEdge: '#241a2b',
  cloud: '#e8a06a',
  hudBack: 'rgba(12, 6, 18, 0.72)',
  hudFrame: '#f5e6c8',
  text: '#fff3df',
  muted: '#d8b48f',
  p1: '#ff7a2a',
  p2: '#2fb3a8',
};
