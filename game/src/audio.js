// Synthesised sound: no audio files, just WebAudio oscillators and noise.
// Every effect is a short envelope so a card snap, a hit and a coin each have
// their own voice. The context is created lazily on the first user gesture.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = Boolean(value);
}

export function isMuted() {
  return muted;
}

// One pitched blip with an exponential decay.
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

// Filtered noise burst: the body of hits, blocks and card whooshes.
function noise(dur, cutoff, gain = 0.1, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const frames = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  source.connect(filter).connect(amp).connect(ac.destination);
  source.start(t0);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.05); },
  select() { tone(880, 0.07, 'triangle', 0.05, 1180); },
  draw() { noise(0.09, 3200, 0.035); },
  playAttack() { noise(0.14, 2400, 0.09); tone(220, 0.12, 'sawtooth', 0.05, 90); },
  playSkill() { tone(520, 0.14, 'sine', 0.08, 780); },
  playPower() { tone(392, 0.3, 'triangle', 0.09); tone(587, 0.34, 'triangle', 0.08, null, 0.08); tone(784, 0.4, 'sine', 0.07, null, 0.16); },
  hit() { noise(0.12, 1400, 0.13); tone(140, 0.14, 'square', 0.06, 70); },
  bigHit() { noise(0.22, 900, 0.17); tone(90, 0.26, 'square', 0.1, 45); },
  blocked() { tone(1180, 0.1, 'square', 0.045, 900); noise(0.06, 5000, 0.04); },
  hurt() { tone(180, 0.2, 'sawtooth', 0.1, 90); noise(0.15, 800, 0.1); },
  poison() { tone(340, 0.22, 'sine', 0.07, 150); },
  heal() { tone(523, 0.24, 'sine', 0.07); tone(659, 0.28, 'sine', 0.07, null, 0.1); },
  coin() { tone(1320, 0.09, 'square', 0.04); tone(1760, 0.16, 'square', 0.04, null, 0.07); },
  endTurn() { tone(440, 0.12, 'triangle', 0.07, 330); },
  enemyTurn() { tone(196, 0.2, 'triangle', 0.08, 147); },
  death() { tone(320, 0.4, 'sawtooth', 0.07, 60); noise(0.3, 600, 0.08); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.36, 'triangle', 0.09, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.44, 'triangle', 0.09, null, i * 0.18)); },
  reward() { tone(784, 0.16, 'triangle', 0.07); tone(1047, 0.24, 'triangle', 0.07, null, 0.09); },
  error() { tone(160, 0.14, 'square', 0.06, 130); },
};
