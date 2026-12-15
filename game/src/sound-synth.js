// All sound is synthesised live with WebAudio — no audio files, no network.
// Finds climb a pentatonic ladder with the streak; mistakes thud softly.

let audioContext = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!audioContext) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (!Factory) return null;
    audioContext = new Factory();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(freq, startIn, length, type = 'sine', gain = 0.16) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const t0 = ctx.currentTime + startIn;
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(amp); amp.connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + length + 0.05);
}

const LADDER = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

export function playFindChime(streak) {
  const base = LADDER[Math.min(streak, LADDER.length - 1)];
  tone(base, 0, 0.34, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'triangle', 0.12);
  tone(base * 2, 0.14, 0.42, 'sine', 0.1);
}

export function playMistakeThud() {
  tone(147, 0, 0.22, 'triangle', 0.16);
  tone(110, 0.05, 0.26, 'sine', 0.14);
}

export function playHintShimmer() {
  tone(1567.98, 0, 0.4, 'sine', 0.07);
  tone(2093, 0.1, 0.45, 'sine', 0.06);
}

export function playLevelFanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.5, 'triangle', 0.15));
  tone(1318.51, 0.46, 0.7, 'sine', 0.12);
}

export function playTimeWarning() {
  tone(987.77, 0, 0.14, 'square', 0.045);
}
