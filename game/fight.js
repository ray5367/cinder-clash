// Cinder Clash — the fight simulation: fighters, physics, attacks,
// projectiles, particles, rounds, timer and knockouts. Pure logic, no
// drawing and no sound: render.js draws the state this file produces and
// main.js calls step() sixty times a second.
//
// A fighter's state machine:
//   idle | walk | jump | block | jab | kick | dive | special | hit | ko | win
// Attacks run windup -> active -> recover. A hit lands once per swing, in
// the active frames, when the attack box in front of the attacker overlaps
// the defender's body. Blocking works only on the ground and only against
// attacks from the front.

import {
  VIEW_W, GROUND_Y, WALL_LEFT, WALL_RIGHT, ROUND_SECONDS, ROUNDS_TO_WIN,
  MAX_ROUNDS, GRAVITY, BODY_W, FIGHTERS, METER, CHIP_DAMAGE, BLOCK_STUN,
  HITSTOP_JAB, HITSTOP_KICK, HITSTOP_SPECIAL, ROUND_INTRO_FRAMES,
  ROUND_END_FRAMES, KO_LINGER_FRAMES,
} from './config.js';
import { makeRng } from './random.js';

export function makeFighter(index, x) {
  const def = FIGHTERS[index];
  return {
    index,
    def,
    x,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    facing: index === 0 ? 1 : -1,
    hp: 100,
    meter: 0,
    wins: 0,
    state: 'idle',
    stateT: 0,
    airborne: false,
    blocking: false,
    flash: 0,
    attackHit: false,
    attackKind: null,
    walkPhase: 0,
    koT: 0,
  };
}

// The whole match. `events` collects one-frame notices (sounds, banner
// text) that main.js turns into audio and the renderer turns into text.
export function makeMatch(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    round: 1,
    phase: 'intro', // intro | fight | roundEnd | matchEnd
    phaseT: 0,
    timer: ROUND_SECONDS * 60,
    suddenDeath: false,
    fighters: [makeFighter(0, 430), makeFighter(1, 850)],
    projectiles: [],
    particles: [],
    floats: [],
    hitstop: 0,
    shake: 0,
    winner: -1,
    roundWinner: -1,
    events: [],
    embers: [],
    clouds: [],
    rocks: [],
    lastHitAt: -1,
    lastHitKind: null,
    frame: 0,
  };
}

export function resetRound(match, suddenDeath) {
  match.suddenDeath = suddenDeath;
  match.phase = 'intro';
  match.phaseT = 0;
  match.timer = ROUND_SECONDS * 60;
  match.projectiles = [];
  match.particles = [];
  match.floats = [];
  match.hitstop = 0;
  match.shake = 0;
  match.roundWinner = -1;
  const f0 = match.fighters[0];
  const f1 = match.fighters[1];
  f0.x = 430; f1.x = 850;
  for (const f of match.fighters) {
    f.y = GROUND_Y;
    f.vx = 0; f.vy = 0;
    f.hp = 100;
    f.meter = 0;
    f.state = 'idle';
    f.stateT = 0;
    f.airborne = false;
    f.blocking = false;
    f.flash = 0;
    f.attackHit = false;
    f.attackKind = null;
    f.koT = 0;
    f.facing = f.index === 0 ? 1 : -1;
  }
}

// ---- scenery -------------------------------------------------------------

export function buildScenery(match) {
  const rng = match.rng;
  match.clouds = [];
  for (let i = 0; i < 7; i++) {
    match.clouds.push({
      x: rng() * VIEW_W, y: 60 + rng() * 170, s: 0.6 + rng() * 1.1,
      v: 0.12 + rng() * 0.25,
    });
  }
  match.rocks = [];
  for (let i = 0; i < 6; i++) {
    match.rocks.push({
      x: 60 + rng() * (VIEW_W - 120), y: 150 + rng() * 260,
      r: 8 + rng() * 20, v: 0.1 + rng() * 0.2, bob: rng() * 6.28,
    });
  }
  match.embers = [];
  for (let i = 0; i < 42; i++) {
    match.embers.push({
      x: rng() * VIEW_W, y: 420 + rng() * 300, s: 1 + rng() * 2.4,
      v: 0.4 + rng() * 1.1, drift: (rng() - 0.5) * 0.4,
    });
  }
}

// ---- helpers -------------------------------------------------------------

function bodyBox(f) {
  return { x: f.x - BODY_W / 2, y: f.y - f.def.bodyH, w: BODY_W, h: f.def.bodyH };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function gainMeter(f, amount) {
  f.meter = Math.min(METER.max, Math.max(0, f.meter + amount));
}

function spawnSparks(match, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = match.rng() * Math.PI * 2;
    const v = speed * (0.4 + match.rng() * 0.8);
    match.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5,
      life: 14 + match.rng() * 14, maxLife: 28, size: 2 + match.rng() * 3,
      color, gravity: 0.22,
    });
  }
}

function spawnBurst(match, x, y, color) {
  for (let i = 0; i < 26; i++) {
    const a = match.rng() * Math.PI * 2;
    const v = 1.5 + match.rng() * 5;
    match.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 16 + match.rng() * 16, maxLife: 32, size: 2 + match.rng() * 3.5,
      color, gravity: 0.12,
    });
  }
  match.particles.push({
    x, y, vx: 0, vy: 0, life: 10, maxLife: 10, size: 46, color: '#ffffff',
    gravity: 0, ring: true,
  });
}

function addFloat(match, x, y, text, color) {
  match.floats.push({ x, y, text, color, life: 42 });
}

function faceEachOther(a, b) {
  if (a.state === 'idle' || a.state === 'walk' || a.state === 'block') {
    a.facing = b.x >= a.x ? 1 : -1;
  }
  if (b.state === 'idle' || b.state === 'walk' || b.state === 'block') {
    b.facing = a.x >= b.x ? 1 : -1;
  }
}

// ---- attacks -------------------------------------------------------------

function startAttack(f, kind) {
  const data = kind === 'jab' ? f.def.jab : kind === 'kick' ? f.def.kick : f.def.special;
  f.state = kind;
  f.stateT = 0;
  f.attackHit = false;
  f.attackKind = kind;
  f.vx = 0;
  return data;
}

function attackBox(f, data) {
  const front = f.x + (f.facing * BODY_W) / 2;
  const x0 = f.facing === 1 ? front : front - data.reach;
  return { x: x0, y: f.y - f.def.bodyH - 6, w: data.reach, h: f.def.bodyH * 0.85 };
}

function isBlocking(f, attacker) {
  if (!f.blocking || f.airborne) return false;
  if (f.state !== 'block' && f.state !== 'idle' && f.state !== 'walk') return false;
  // The block only counts against an attack coming from the front.
  return (attacker.x - f.x) * f.facing > 0;
}

function applyHit(match, attacker, defender, data, kind) {
  const blocked = isBlocking(defender, attacker);
  const hitX = defender.x - defender.facing * 10;
  const hitY = defender.y - defender.def.bodyH * 0.62;
  // A diving kick counts as a kick for meter and hitstop, but the scene
  // stager wants to tell it apart from a grounded kick.
  const effKind = kind === 'dive' ? 'kick' : kind;
  match.lastHitKind = kind;
  if (blocked) {
    defender.hp = Math.max(0, defender.hp - CHIP_DAMAGE);
    defender.state = 'hit';
    defender.stateT = 0;
    defender.stun = BLOCK_STUN;
    gainMeter(attacker, METER.onBlockedDealt);
    gainMeter(defender, METER.onBlockedTaken);
    addFloat(match, hitX, hitY - 14, 'BLOCK', '#cfe8ff');
    spawnSparks(match, hitX, hitY, '#bfe3ff', 6, 2.5);
    match.events.push('block');
    if (match.suddenDeath) endRoundByHit(match, attacker.index);
    return;
  }
  defender.hp = Math.max(0, defender.hp - data.damage);
  defender.state = 'hit';
  defender.stateT = 0;
  defender.stun = data.stagger ?? 14;
  defender.flash = 6;
  defender.vx = attacker.facing * (data.knock ?? 4);
  gainMeter(attacker, effKind === 'jab' ? METER.onHitDealt : effKind === 'kick' ? METER.onKickDealt : METER.onSpecialDealt);
  gainMeter(defender, METER.onHitTaken);
  match.hitstop = effKind === 'jab' ? HITSTOP_JAB : effKind === 'kick' ? HITSTOP_KICK : HITSTOP_SPECIAL;
  match.shake = effKind === 'jab' ? 3 : effKind === 'kick' ? 6 : 7;
  match.lastHitAt = match.frame;
  addFloat(match, hitX, hitY - 14, `-${data.damage}`, '#ffffff');
  spawnSparks(match, hitX, hitY, attacker.def.colorLight, effKind === 'jab' ? 10 : 16, effKind === 'jab' ? 3 : 4.5);
  match.events.push(effKind === 'special' ? 'specialHit' : effKind === 'kick' ? 'kickHit' : 'jabHit');
  if (match.suddenDeath) {
    endRoundByHit(match, attacker.index);
    return;
  }
  if (defender.hp <= 0) {
    knockOut(match, attacker.index, defender);
  }
}

function knockOut(match, winnerIndex, loser) {
  loser.state = 'ko';
  loser.stateT = 0;
  loser.koT = 0;
  loser.vy = -11;
  loser.vx = loser.facing * -2;
  loser.airborne = true;
  match.shake = 10;
  match.events.push('ko');
  spawnBurst(match, loser.x, loser.y - loser.def.bodyH / 2, '#ffd23e');
}

// Called when sudden death ends on the first damaging hit.
function endRoundByHit(match, winnerIndex) {
  if (match.phase !== 'fight') return;
  const loser = match.fighters[1 - winnerIndex];
  loser.hp = 0;
  knockOut(match, winnerIndex, loser);
  match.phase = 'roundEnd';
  match.phaseT = 0;
  match.roundWinner = winnerIndex;
  match.fighters[winnerIndex].wins += 1;
  match.fighters[winnerIndex].state = 'win';
  match.fighters[winnerIndex].stateT = 0;
  match.events.push('round');
}

function endRound(match, winnerIndex) {
  // winnerIndex -1 means a drawn round: nobody scores.
  match.phase = 'roundEnd';
  match.phaseT = 0;
  match.roundWinner = winnerIndex;
  if (winnerIndex >= 0) {
    match.fighters[winnerIndex].wins += 1;
    match.fighters[winnerIndex].state = 'win';
    match.fighters[winnerIndex].stateT = 0;
    match.events.push('round');
  } else {
    match.events.push('draw');
  }
}

function finishRound(match) {
  const [a, b] = match.fighters;
  if (a.wins >= ROUNDS_TO_WIN || b.wins >= ROUNDS_TO_WIN) {
    match.phase = 'matchEnd';
    match.phaseT = 0;
    match.winner = a.wins >= ROUNDS_TO_WIN ? 0 : 1;
    match.fighters[match.winner].state = 'win';
    match.events.push('match');
    return;
  }
  if (match.round >= MAX_ROUNDS && a.wins === b.wins) {
    // Three rounds, still level: one sudden-death round decides it.
    match.round += 1;
    resetRound(match, true);
    return;
  }
  match.round += 1;
  resetRound(match, false);
}

// ---- per-frame update ----------------------------------------------------

function stepFighter(match, f, foe, input) {
  const busy = f.state === 'jab' || f.state === 'kick' || f.state === 'special'
    || f.state === 'hit' || f.state === 'ko';
  const canAct = !busy && !f.airborne;
  const canAirAct = !busy && f.airborne;

  // Blocking is held, on the ground, while free to act.
  f.blocking = !!input.block && canAct;

  if (f.state === 'ko') {
    f.koT += 1;
    f.stateT += 1;
    return;
  }
  if (f.state === 'hit') {
    f.stateT += 1;
    if (f.stateT >= (f.stun || 10)) {
      f.state = 'idle';
      f.stateT = 0;
      f.stun = 0;
    }
    return;
  }

  // Attack states run their own clock.
  if (f.state === 'jab' || f.state === 'kick' || f.state === 'special' || f.state === 'dive') {
    const kind = f.state;
    const data = kind === 'jab' ? f.def.jab : kind === 'kick' ? f.def.kick
      : kind === 'dive' ? f.def.dive : f.def.special;
    f.stateT += 1;
    if (kind === 'dive') {
      f.vy = Math.max(f.vy, 8.5);
      f.vx = f.facing * 4.2;
    }
    if (kind === 'special' && f.stateT === data.windup && !f.attackHit) {
      // The projectile leaves the hand at the end of the windup.
      match.projectiles.push({
        x: f.x + f.facing * 44,
        y: f.y - f.def.bodyH * 0.62,
        vx: f.facing * f.def.special.speed,
        owner: f.index,
        damage: f.def.special.damage,
        radius: f.def.special.radius,
        color: f.def.special.color,
        glow: f.def.special.glow,
        life: 200,
      });
      match.events.push('special');
      f.attackHit = true;
    }
    if (kind === 'special' && f.stateT >= data.windup + 12) {
      f.state = 'idle'; f.stateT = 0; f.attackKind = null;
    } else if (kind !== 'special' && kind !== 'dive' && f.stateT >= data.windup + data.active + data.recover) {
      f.state = 'idle'; f.stateT = 0; f.attackKind = null;
    }
    return;
  }

  // Free to act: movement, jump, block, attacks.
  if (input.jump && !f.airborne && canAct) {
    f.vy = -f.def.jumpV;
    f.airborne = true;
    f.state = 'jump';
    f.stateT = 0;
    match.events.push('jump');
    return;
  }
  if (input.jab && canAct) {
    startAttack(f, 'jab');
    match.events.push('swing');
    return;
  }
  if (input.kick && canAct) {
    startAttack(f, 'kick');
    match.events.push('swing');
    return;
  }
  if (input.kick && canAirAct && f.state !== 'dive') {
    f.state = 'dive';
    f.stateT = 0;
    f.attackKind = 'dive';
    f.attackHit = false;
    match.events.push('swing');
    return;
  }
  if (input.special && canAct && f.meter >= f.def.special.cost) {
    gainMeter(f, -f.def.special.cost);
    startAttack(f, 'special');
    return;
  }
  if (f.airborne) {
    f.state = 'jump';
  } else if (f.blocking) {
    f.state = 'block';
  } else if (input.left || input.right) {
    const dir = input.left ? -1 : 1;
    f.vx = dir * f.def.speed;
    f.state = 'walk';
    f.walkPhase += 0.32;
  } else {
    f.state = 'idle';
    f.vx = 0;
  }
  f.stateT += 1;
}

function resolveMelee(match, attacker, defender) {
  if (attacker.attackHit || !attacker.attackKind) return;
  if (defender.state === 'ko') return; // a knocked-out fighter cannot be hit again
  const kind = attacker.attackKind;
  if (kind === 'special') return; // the projectile does the hitting
  const data = kind === 'jab' ? attacker.def.jab : kind === 'kick' ? attacker.def.kick : attacker.def.dive;
  const inWindow = kind === 'dive'
    ? attacker.airborne || attacker.y >= GROUND_Y - 4
    : attacker.stateT > data.windup && attacker.stateT <= data.windup + data.active;
  if (!inWindow) return;
  const box = kind === 'dive'
    ? { x: attacker.x - BODY_W / 2 - 6, y: attacker.y - 30, w: BODY_W + 12, h: 46 }
    : attackBox(attacker, data);
  if (boxesOverlap(box, bodyBox(defender))) {
    attacker.attackHit = true;
    applyHit(match, attacker, defender, data, kind);
  }
}

function stepProjectiles(match) {
  const [a, b] = match.fighters;
  const fighters = [a, b];
  for (const p of match.projectiles) {
    p.x += p.vx;
    p.life -= 1;
    // A projectile that leaves the arena fizzles out.
    if (p.x < 20 || p.x > VIEW_W - 20 || p.life <= 0) p.dead = true;
  }
  // Two opposing projectiles that meet cancel each other in a burst.
  for (let i = 0; i < match.projectiles.length; i++) {
    for (let j = i + 1; j < match.projectiles.length; j++) {
      const p = match.projectiles[i];
      const q = match.projectiles[j];
      if (p.owner === q.owner || p.dead || q.dead) continue;
      const dx = p.x - q.x;
      const dy = p.y - q.y;
      const r = p.radius + q.radius;
      if (dx * dx + dy * dy < r * r) {
        p.dead = true;
        q.dead = true;
        spawnBurst(match, (p.x + q.x) / 2, (p.y + q.y) / 2, '#ffe9a8');
        match.events.push('clash');
      }
    }
  }
  for (const p of match.projectiles) {
    if (p.dead) continue;
    const foe = fighters[1 - p.owner];
    if (foe.state === 'ko') continue;
    const box = { x: p.x - p.radius, y: p.y - p.radius, w: p.radius * 2, h: p.radius * 2 };
    if (boxesOverlap(box, bodyBox(foe))) {
      p.dead = true;
      applyHit(match, fighters[p.owner], foe, { damage: p.damage, knock: 5.5, stagger: 16 }, 'special');
    }
  }
  match.projectiles = match.projectiles.filter((p) => !p.dead);
}

function stepPhysics(match, f) {
  f.x += f.vx;
  f.y += f.vy;
  if (f.airborne || f.y < GROUND_Y) {
    f.vy += GRAVITY;
    if (f.y >= GROUND_Y) {
      f.y = GROUND_Y;
      f.vy = 0;
      f.airborne = false;
      if (f.state === 'jump') { f.state = 'idle'; f.stateT = 0; }
      if (f.state === 'dive') {
        f.state = 'idle'; f.stateT = 0; f.attackKind = null;
        spawnSparks(match, f.x, GROUND_Y, '#d8c8b8', 5, 2);
      }
    }
  }
  if (f.x < WALL_LEFT) f.x = WALL_LEFT;
  if (f.x > WALL_RIGHT) f.x = WALL_RIGHT;
  // Fighters cannot pass through each other: they push apart.
  const foe = match.fighters[1 - f.index];
  const overlap = BODY_W - Math.abs(f.x - foe.x);
  if (overlap > 0 && Math.abs(f.y - foe.y) < 60 && foe.state !== 'ko') {
    const push = overlap / 2 + 0.5;
    if (f.x < foe.x) { f.x -= push; foe.x += push; }
    else { f.x += push; foe.x -= push; }
  }
  // Friction on the ground when nobody is driving the fighter.
  if (!f.airborne && (f.state === 'idle' || f.state === 'hit' || f.state === 'block')) {
    f.vx *= 0.6;
    if (Math.abs(f.vx) < 0.1) f.vx = 0;
  }
  if (f.flash > 0) f.flash -= 1;
}

function stepParticles(match) {
  for (const p of match.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.life -= 1;
  }
  match.particles = match.particles.filter((p) => p.life > 0);
  for (const t of match.floats) {
    t.y -= 0.9;
    t.life -= 1;
  }
  match.floats = match.floats.filter((t) => t.life > 0);
  // Drifting scenery: clouds, floating rocks and rising embers.
  for (const c of match.clouds) {
    c.x += c.v;
    if (c.x > VIEW_W + 120) c.x = -120;
  }
  for (const r of match.rocks) {
    r.y += Math.sin(match.frame * 0.01 + r.bob) * 0.08;
    r.x += r.v * 0.2;
    if (r.x > VIEW_W + 40) r.x = -40;
  }
  for (const e of match.embers) {
    e.y -= e.v;
    e.x += e.drift;
    if (e.y < 380) { e.y = 700; e.x = match.rng() * VIEW_W; }
  }
  if (match.shake > 0) match.shake *= 0.86;
  if (match.shake < 0.3) match.shake = 0;
}

// ---- the main step -------------------------------------------------------

// `inputs` is [{left,right,jump,block,jab,kick,special}, ...] per fighter.
// Edge-triggered actions (jump/jab/kick/special) must be true for one step
// only; main.js turns key presses into one-step pulses.
export function step(match, inputs) {
  match.frame += 1;
  match.events.length = 0;
  if (match.phase === 'intro') {
    match.phaseT += 1;
    stepParticles(match);
    if (match.phaseT >= ROUND_INTRO_FRAMES) {
      match.phase = 'fight';
      match.phaseT = 0;
      match.events.push('fight');
    }
    return match.events;
  }
  if (match.phase === 'roundEnd') {
    match.phaseT += 1;
    stepParticles(match);
    for (const f of match.fighters) {
      if (f.state === 'ko') { f.koT += 1; stepPhysics(match, f); }
      else if (f.state === 'win') f.stateT += 1;
    }
    if (match.phaseT >= ROUND_END_FRAMES) finishRound(match);
    return match.events;
  }
  if (match.phase === 'matchEnd') {
    match.phaseT += 1;
    stepParticles(match);
    return match.events;
  }

  // Hitstop freezes the fighters and the projectiles, not the sparks.
  if (match.hitstop > 0) {
    match.hitstop -= 1;
    stepParticles(match);
    return match.events;
  }

  match.timer -= 1;
  const [a, b] = match.fighters;
  faceEachOther(a, b);
  stepFighter(match, a, b, inputs[0]);
  stepFighter(match, b, a, inputs[1]);
  resolveMelee(match, a, b);
  resolveMelee(match, b, a);
  stepProjectiles(match);
  stepPhysics(match, a);
  stepPhysics(match, b);

  // A knockout ends the round after the loser has had its moment in the air.
  if (match.phase === 'fight') {
    for (const f of match.fighters) {
      if (f.state === 'ko' && f.koT > KO_LINGER_FRAMES) {
        endRound(match, 1 - f.index);
        break;
      }
    }
  }
  if (match.phase === 'fight' && match.timer <= 0) {
    const [p0, p1] = match.fighters;
    if (p0.hp === p1.hp) endRound(match, -1);
    else endRound(match, p0.hp > p1.hp ? 0 : 1);
  }
  stepParticles(match);
  return match.events;
}

export function startMatch(match) {
  match.round = 1;
  match.winner = -1;
  match.fighters[0].wins = 0;
  match.fighters[1].wins = 0;
  resetRound(match, false);
  buildScenery(match);
}
