// Kleine, synthetisch erzeugte Soundeffekte (kein Download nötig → funktioniert offline).
import { state } from './store';

let ctx: AudioContext | null = null;

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.12) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, ctx.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start);
  o.stop(ctx.currentTime + start + dur + 0.05);
}

export type SoundName = 'correct' | 'wrong' | 'levelup' | 'flip' | 'tap' | 'complete' | 'combo';

export function sound(name: SoundName) {
  if (!state.profile.settings.sound) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();
  } catch {
    return;
  }
  switch (name) {
    case 'correct':
      tone(660, 0, 0.12, 'triangle');
      tone(990, 0.08, 0.22, 'triangle');
      break;
    case 'wrong':
      tone(220, 0, 0.18, 'sawtooth', 0.05);
      tone(180, 0.1, 0.25, 'sawtooth', 0.05);
      break;
    case 'combo':
      [784, 988, 1175].forEach((f, i) => tone(f, i * 0.06, 0.15, 'triangle', 0.08));
      break;
    case 'levelup':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.3, 'triangle', 0.1));
      break;
    case 'complete':
      [523, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.35, 'sine', 0.12));
      break;
    case 'flip':
      tone(420, 0, 0.06, 'sine', 0.05);
      break;
    case 'tap':
      tone(880, 0, 0.04, 'sine', 0.03);
      break;
  }
}

export function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* nicht unterstützt */
  }
}
