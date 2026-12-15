// Tiny WebAudio sound effects, synthesised so the game ships no audio files.

let ctx = null;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensureCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function playFind() {
  tone(880, 0.16, 'sine', 0.16);
  setTimeout(() => tone(1318, 0.24, 'sine', 0.14), 70);
}

export function playMiss() {
  tone(190, 0.2, 'square', 0.05, 130);
}

export function playHint() {
  tone(1046, 0.3, 'triangle', 0.1, 1568);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => {
    setTimeout(() => tone(f, 0.34, 'triangle', 0.14), i * 130);
  });
}

export function playClick() {
  tone(660, 0.07, 'triangle', 0.07);
}
