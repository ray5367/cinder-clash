// Cinder Clash — boot code and the main loop. One canvas, one fixed
// 1280x720 playfield scaled to the window, sixty simulation steps a
// second, and four screens: title, fight, paused and match over.
//
// Staged screenshots: open the page with ?shot=start|play|specials|end
// and an optional &seed=N. The scene is staged synchronously, drawn once,
// and window.__shotReady is set so the screenshot driver knows the frame
// is ready. In normal play the flag is never set.

import { VIEW_W, VIEW_H } from './config.js';
import { makeMatch, startMatch, step } from './fight.js';
import { render, makeUi, updateUi } from './render.js';
import { makeInput, attachInput, readStepInput, takeMenuPulse } from './input.js';
import { makeAudio, unlockAudio, setMuted, playSound } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotScene = params.get('shot');
const shotSeed = Number(params.get('seed') || '7');

const audio = makeAudio();
const input = makeInput();
attachInput(input, window);

const ui = makeUi();
let match;
let screen = 'title';

function newMatch(seed) {
  match = makeMatch(seed);
  startMatch(match);
  ui.displayHp = [100, 100];
}

// Scale the 1280x720 playfield to the window, letterboxed, pixel-crisp.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  const w = Math.floor(VIEW_W * scale);
  const h = Math.floor(VIEW_H * scale);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function handleEvent(name) {
  switch (name) {
    case 'fight': playSound(audio, 'fight'); announce('Fight!'); break;
    case 'jabHit': playSound(audio, 'jabHit'); break;
    case 'kickHit': playSound(audio, 'kickHit'); break;
    case 'specialHit': playSound(audio, 'specialHit'); break;
    case 'swing': playSound(audio, 'swing'); break;
    case 'block': playSound(audio, 'block'); break;
    case 'special': playSound(audio, 'special'); break;
    case 'clash': playSound(audio, 'clash'); break;
    case 'jump': playSound(audio, 'jump'); break;
    case 'ko': playSound(audio, 'ko'); announce('Knockout!'); break;
    case 'round': playSound(audio, 'round'); break;
    case 'draw': playSound(audio, 'draw'); break;
    case 'match': playSound(audio, 'match'); break;
    default: break;
  }
}

function stepOnce() {
  if (screen !== 'fight') return;
  const events = step(match, readStepInput(input));
  for (const event of events) handleEvent(event);
  if (match.phase === 'matchEnd') screen = 'over';
}

// The loop runs the simulation on a fixed 60Hz step and draws every frame.
let last = performance.now();
let accumulator = 0;
function loop(now) {
  const dt = Math.min(100, now - last);
  last = now;
  accumulator += dt;
  while (accumulator >= 1000 / 60) {
    accumulator -= 1000 / 60;
    stepOnce();
  }
  updateUi(ui, match);
  render(ctx, match, screen, ui);
  requestAnimationFrame(loop);
}

window.addEventListener('keydown', (event) => {
  unlockAudio(audio);
  if (event.code === 'KeyM' && takeMenuPulse(input, 'KeyM')) {
    setMuted(audio, !audio.muted);
  }
  if (event.code === 'KeyP' && takeMenuPulse(input, 'KeyP')) {
    if (screen === 'fight') screen = 'paused';
    else if (screen === 'paused') screen = 'fight';
  }
  if ((event.code === 'Enter' || event.code === 'Space') && takeMenuPulse(input, event.code)) {
    if (screen === 'title' || screen === 'over') {
      newMatch((Math.random() * 1e9) | 0);
      screen = 'fight';
      announce('Round 1. Fight!');
    }
  }
});

// Exposed for play-testing and for the screenshot driver.
window.__game = {
  get match() { return match; },
  get screen() { return screen; },
  start() {
    newMatch((Math.random() * 1e9) | 0);
    screen = 'fight';
  },
};

if (shotScene) {
  // Staged scene: build it synchronously, draw once, signal readiness.
  const staged = stageShot(shotScene, shotSeed);
  match = staged.match;
  screen = staged.screen;
  updateUi(ui, match);
  render(ctx, match, screen, ui);
  window.__shotReady = true;
  window.__shot = { scene: shotScene, seed: shotSeed, frame: match.frame, phase: match.phase };
} else {
  newMatch(7);
  // Pose the fighters wide on the title screen, framing the controls
  // instead of standing in front of them.
  match.fighters[0].x = 195;
  match.fighters[1].x = 1085;
  match.fighters[0].facing = 1;
  match.fighters[1].facing = -1;
  screen = 'title';
  requestAnimationFrame(loop);
}
