// Keyboard input for both players, plus the shared menu keys.
// Player one: A/D move, W jump, S block (hold), F jab, G kick, H special.
// Player two: arrows move/jump/block, K jab, L kick, ; (semicolon) special.
// Enter/Space starts and rematches, P pauses, M mutes.
//
// The loop polls `read()` once per simulated step. Held keys (move, block)
// stay true while held; actions (jump, jab, kick, special) are pulses:
// true for exactly the one step after the key goes down.

const P1_KEYS = {
  left: ['KeyA'],
  right: ['KeyD'],
  jump: ['KeyW'],
  block: ['KeyS'],
  jab: ['KeyF'],
  kick: ['KeyG'],
  special: ['KeyH'],
};

const P2_KEYS = {
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
  jump: ['ArrowUp'],
  block: ['ArrowDown'],
  jab: ['KeyK'],
  kick: ['KeyL'],
  special: ['Semicolon'],
};

const MENU_KEYS = ['Enter', 'Space', 'KeyP', 'KeyM'];

export function makeInput() {
  return {
    held: new Set(),
    pulses: new Set(),
    menuPulses: new Set(),
  };
}

function mapFor(code) {
  for (const [action, codes] of Object.entries(P1_KEYS)) {
    if (codes.includes(code)) return { player: 0, action };
  }
  for (const [action, codes] of Object.entries(P2_KEYS)) {
    if (codes.includes(code)) return { player: 1, action };
  }
  return null;
}

export function attachInput(input, target) {
  target.addEventListener('keydown', (event) => {
    if (MENU_KEYS.includes(event.code) || mapFor(event.code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    input.held.add(event.code);
    if (MENU_KEYS.includes(event.code)) input.menuPulses.add(event.code);
    else if (mapFor(event.code)) input.pulses.add(event.code);
  });
  target.addEventListener('keyup', (event) => {
    input.held.delete(event.code);
  });
  target.addEventListener('blur', () => {
    input.held.clear();
    input.pulses.clear();
  });
}

// One step's worth of input for both players. Pulses are consumed here,
// so holding a key never repeats an attack.
export function readStepInput(input) {
  const per = (player, keys) => {
    const out = { left: false, right: false, jump: false, block: false, jab: false, kick: false, special: false };
    for (const [action, codes] of Object.entries(keys)) {
      for (const code of codes) {
        if (action === 'left' || action === 'right' || action === 'block') {
          if (input.held.has(code)) out[action] = true;
        } else if (input.pulses.has(code)) {
          out[action] = true;
        }
      }
    }
    return out;
  };
  const result = [per(0, P1_KEYS), per(1, P2_KEYS)];
  input.pulses.clear();
  return result;
}

export function takeMenuPulse(input, code) {
  if (input.menuPulses.has(code)) {
    input.menuPulses.delete(code);
    return true;
  }
  return false;
}

export function clearMenuPulses(input) {
  input.menuPulses.clear();
}
