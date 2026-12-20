// Sound effects are synthesised with the Web Audio API: no audio files, nothing to license.
export type Sfx = "tick" | "pop" | "whoosh" | "success" | "none";
let ctx: AudioContext | null = null, muted = false;
export function ensure() {
  if (typeof window === "undefined") return null;
  if (!ctx) { const AC = window.AudioContext || (window as any).webkitAudioContext; if (!AC) return null; ctx = new AC(); }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
export const loadMuted = () => { try { muted = localStorage.getItem("rewear_sound") === "off"; } catch {} return muted; };
export const setMuted = (m: boolean) => { muted = m; try { localStorage.setItem("rewear_sound", m ? "off" : "on"); } catch {} };
function tone(freq: number, at: number, dur: number, type: OscillatorType = "sine", vol = 0.06, to?: number) {
  const c = ensure(); if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
function swish(dur: number, f0: number, f1: number, vol: number) {
  const c = ensure(); if (!c) return; const n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = "bandpass";
  f.frequency.setValueAtTime(f0, c.currentTime); f.frequency.exponentialRampToValueAtTime(f1, c.currentTime + dur);
  g.gain.setValueAtTime(vol, c.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  s.connect(f).connect(g).connect(c.destination); s.start();
}
export function play(name: Sfx) {
  if (muted || name === "none") return;
  if (name === "tick") tone(1300, 0, 0.035, "square", 0.015);
  else if (name === "pop") { tone(520, 0, 0.12, "sine", 0.07, 900); tone(1100, 0.06, 0.1, "sine", 0.04); }
  else if (name === "whoosh") swish(0.28, 400, 2600, 0.06);
  else if (name === "success") [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.35, "triangle", 0.06));
}
