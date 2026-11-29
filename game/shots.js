// Cinder Clash — staged screenshot scenes. Each scene resets the match
// with a fixed seed, then drives both fighters with scripted inputs or a
// simple autopilot, stepping the simulation a fixed number of times. The
// result is deterministic: the same seed always takes the same picture.
//
//   start    — the title screen, both fighters posed on the isle
//   play     — a kick connecting mid-fight, sparks and a damage number
//   specials — a fireball against a tidal wave, one fighter blocking
//   end      — the knockout: banner up, winner standing, loser down
//
// The autopilot walks toward the foe, attacks in range, blocks sometimes,
// jumps occasionally and fires the special when the meter is full. The
// 'end' scene gives the loser a passive autopilot so the winner scores
// the knockout.

import { makeMatch, startMatch, step } from './fight.js';

function blankInput() {
  return { left: false, right: false, jump: false, block: false, jab: false, kick: false, special: false };
}

function autopilot(match, index, rng, opts = {}) {
  const me = match.fighters[index];
  const foe = match.fighters[1 - index];
  const input = blankInput();
  if (opts.passive) return input;
  const dist = Math.abs(foe.x - me.x);
  const dir = foe.x > me.x ? 1 : -1;
  const toward = dir === 1 ? 'right' : 'left';
  const away = dir === 1 ? 'left' : 'right';
  if (me.state === 'hit' || me.state === 'ko') return input;
  // Block sometimes when the foe is winding up an attack.
  if ((foe.state === 'jab' || foe.state === 'kick' || foe.state === 'special') && rng() < 0.45) {
    input.block = true;
    return input;
  }
  // holdX pins a fighter to its side of the isle: it walks toward the foe
  // only while short of the line, so a staged knockout stays on screen.
  const advance = opts.holdX === undefined || me.x < opts.holdX;
  if (dist > 130) {
    if (advance) input[toward] = true;
    if (rng() < 0.006) input.jump = true;
  } else if (dist > 90) {
    if (advance) input[toward] = true;
    if (rng() < 0.05) input.kick = true;
    else if (rng() < 0.06) input.jab = true;
  } else {
    if (rng() < 0.1) input.kick = true;
    else if (rng() < 0.12) input.jab = true;
    else if (rng() < 0.03) input[away] = true;
    else if (rng() < 0.01) input.jump = true;
  }
  if (me.meter >= 50 && dist > 150 && rng() < 0.2) input.special = true;
  return input;
}

// Step the match with autopilot inputs until `stop` says enough, or the
// step budget runs out. Returns how many steps ran. opts.recenter keeps a
// staged fight mid-isle: whenever the rightmost fighter passes `at`, both
// fighters shift left together so the rightmost lands on `to`.
function runAutopilot(match, steps, stop, opts = {}) {
  let ran = 0;
  for (let i = 0; i < steps; i++) {
    const inputs = [
      autopilot(match, 0, match.rng, opts.p0),
      autopilot(match, 1, match.rng, opts.p1),
    ];
    step(match, inputs);
    ran += 1;
    if (opts.recenter) {
      const right = Math.max(match.fighters[0].x, match.fighters[1].x);
      if (right > opts.recenter.at) {
        const dx = opts.recenter.to - right;
        for (const f of match.fighters) f.x += dx;
      }
    }
    if (stop && stop(match)) break;
  }
  return ran;
}

// Step with fully scripted per-frame inputs (a list of [p0, p1] pairs,
// each entry a partial input object merged over a blank one).
function runScript(match, frames) {
  for (const [p0, p1] of frames) {
    const a = { ...blankInput(), ...p0 };
    const b = { ...blankInput(), ...p1 };
    step(match, [a, b]);
  }
}

function hold(frames, p0, p1) {
  const out = [];
  for (let i = 0; i < frames; i++) out.push([p0 || {}, p1 || {}]);
  return out;
}

export function stageShot(scene, seed) {
  const match = makeMatch(seed);
  startMatch(match);
  if (scene === 'start') {
    // Pose the fighters wide, framing the controls instead of standing
    // in front of them.
    match.fighters[0].x = 195;
    match.fighters[1].x = 1085;
    match.fighters[0].facing = 1;
    match.fighters[1].facing = -1;
    return { match, screen: 'title' };
  }
  if (scene === 'play') {
    // Walk together, then trade blows until a grounded kick or jab lands:
    // stop two frames after the hit so the sparks and the damage number
    // are on screen. A diving kick does not count: it reads as a jump.
    runAutopilot(match, 60 * 25, (m) => m.lastHitAt >= 0 && m.lastHitKind !== 'dive' && m.frame >= m.lastHitAt + 2);
    return { match, screen: 'fight' };
  }
  if (scene === 'specials') {
    // Both fighters start with a full meter. Pyra fires first, Brine
    // answers a beat later, then Pyra raises a block while the fireball
    // and the tidal wave are both still in flight, well short of meeting.
    // The scene is captured before the two projectiles can cancel.
    match.fighters[0].meter = 100;
    match.fighters[1].meter = 100;
    const script = [
      ...hold(75, {}, {}),
      ...hold(1, { special: true }, {}),
      ...hold(19, {}, {}),
      ...hold(1, {}, { special: true }),
      ...hold(7, {}, {}),
      ...hold(10, { block: true }, {}),
    ];
    runScript(match, script);
    return { match, screen: 'fight' };
  }
  if (scene === 'end') {
    // Brine stands passive while Pyra walks in and works her down. The
    // recenter keeps the fight mid-isle as knockback pushes Brine right,
    // so the knockout lands on screen. The scene stops shortly after the
    // knockout banner goes up, with the winner standing and the loser on
    // the stone.
    runAutopilot(match, 60 * 55, (m) => m.phase === 'roundEnd' && m.phaseT >= 26, {
      p1: { passive: true },
      recenter: { at: 950, to: 880 },
    });
    return { match, screen: 'fight' };
  }
  return { match, screen: 'title' };
}
