// Synthesised sound: every effect is built with the Web Audio API, no
// audio files and no network. The context is created lazily on the first
// user gesture (browsers refuse audio before one) and every effect is a
// short envelope over an oscillator or filtered noise.

export function makeAudio() {
  return {
    ctx: null,
    master: null,
    muted: false,
  };
}

function ensure(audio) {
  if (audio.ctx) {
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    return audio.ctx;
  }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  audio.ctx = new Ctx();
  audio.master = audio.ctx.createGain();
  audio.master.gain.value = 0.5;
  audio.master.connect(audio.ctx.destination);
  return audio.ctx;
}

export function unlockAudio(audio) {
  ensure(audio);
}

export function setMuted(audio, muted) {
  audio.muted = muted;
  if (audio.master) audio.master.gain.value = muted ? 0 : 0.5;
}

function tone(audio, freq, freqEnd, duration, type, volume) {
  const ctx = ensure(audio);
  if (!ctx || audio.muted) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (freqEnd !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function noise(audio, duration, filterFreq, filterEnd, volume, type = 'lowpass') {
  const ctx = ensure(audio);
  if (!ctx || audio.muted) return;
  const now = ctx.currentTime;
  const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(filterFreq, now);
  if (filterEnd !== filterFreq) filter.frequency.exponentialRampToValueAtTime(Math.max(10, filterEnd), now + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(audio.master);
  src.start(now);
  src.stop(now + duration + 0.02);
}

// One named effect per game event. Keep them short: a fight's sounds stack.
export function playSound(audio, name) {
  switch (name) {
    case 'jabHit': tone(audio, 150, 70, 0.09, 'sine', 0.7); noise(audio, 0.06, 900, 300, 0.35); break;
    case 'kickHit': tone(audio, 95, 45, 0.16, 'sine', 0.9); noise(audio, 0.1, 700, 200, 0.45); break;
    case 'specialHit': tone(audio, 220, 60, 0.2, 'sawtooth', 0.4); noise(audio, 0.18, 1400, 300, 0.5); break;
    case 'swing': noise(audio, 0.09, 1800, 500, 0.18, 'bandpass'); break;
    case 'block': tone(audio, 1250, 900, 0.07, 'square', 0.22); tone(audio, 1870, 1500, 0.05, 'square', 0.12); break;
    case 'special': noise(audio, 0.35, 400, 3200, 0.4, 'bandpass'); tone(audio, 180, 520, 0.3, 'sawtooth', 0.12); break;
    case 'clash': tone(audio, 700, 200, 0.2, 'triangle', 0.5); noise(audio, 0.15, 2400, 800, 0.4); break;
    case 'jump': noise(audio, 0.12, 500, 1600, 0.12, 'bandpass'); break;
    case 'ko': tone(audio, 70, 28, 0.7, 'sine', 1.0); noise(audio, 0.5, 500, 60, 0.6); break;
    case 'round': tone(audio, 880, 880, 0.35, 'sine', 0.4); tone(audio, 1318, 1318, 0.5, 'sine', 0.3); break;
    case 'match': tone(audio, 523, 523, 0.25, 'sine', 0.4); tone(audio, 659, 659, 0.25, 'sine', 0.4); tone(audio, 784, 784, 0.5, 'sine', 0.45); break;
    case 'fight': tone(audio, 660, 660, 0.1, 'square', 0.25); tone(audio, 880, 880, 0.18, 'square', 0.25); break;
    case 'draw': tone(audio, 440, 415, 0.4, 'sine', 0.35); break;
    default: break;
  }
}
