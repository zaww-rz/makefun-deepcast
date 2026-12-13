// Procedural WebAudio — no files, no network. Created on first user gesture.
let ac = null, muted = false;
export function ensureAudio() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { ac = null; } }
  if (ac && ac.state === "suspended") ac.resume();
}
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur, type = "sine", gain = 0.12, slide = 0) {
  if (!ac || muted) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
}
function noise(dur, gain = 0.1, freq = 900) {
  if (!ac || muted) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(ac.destination); src.start();
}
export const sfx = {
  cast: () => noise(0.35, 0.08, 1400),
  splash: () => { noise(0.3, 0.14, 700); tone(320, 0.18, "sine", 0.06, -160); },
  bite: () => { tone(880, 0.12, "square", 0.07); setTimeout(() => tone(1174, 0.16, "square", 0.07), 110); },
  hook: () => tone(520, 0.14, "triangle", 0.14, 420),
  reel: () => noise(0.07, 0.03, 2400),
  snap: () => { tone(1400, 0.1, "sawtooth", 0.12, -1200); noise(0.16, 0.1, 3000); },
  escape: () => tone(420, 0.3, "sine", 0.09, -240),
  caught: (rare) => { [523, 659, 784, rare ? 1318 : 1046].forEach((f, i) => setTimeout(() => tone(f, 0.24, "triangle", 0.13), i * 95)); },
  coin: () => { tone(1568, 0.09, "square", 0.05); setTimeout(() => tone(2093, 0.14, "square", 0.05), 70); },
  buy: () => { tone(784, 0.12, "triangle", 0.12); setTimeout(() => tone(1046, 0.18, "triangle", 0.12), 90); },
};
