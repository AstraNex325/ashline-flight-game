// audio: synthesized WebAudio only — engine drone pitched by throttle, wind
// wash, radio chirps, delivery chime. No audio files, no network.
let ctx = null, engineOsc = null, engineGain = null;
export function startAudio() {
  if (ctx) { ctx.resume?.(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engineOsc = ctx.createOscillator(); engineOsc.type = 'sawtooth'; engineOsc.frequency.value = 62;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    engineGain = ctx.createGain(); engineGain.gain.value = 0;
    engineOsc.connect(filter).connect(engineGain).connect(ctx.destination);
    engineOsc.start();
  } catch { ctx = null; }
}
export function engineSound(throttle, running) {
  if (!ctx || !engineOsc) return;
  engineOsc.frequency.value = 48 + throttle * 74;
  engineGain.gain.value = running ? 0.028 + throttle * 0.05 : 0;
}
export function chirp(freq = 880, seconds = 0.12) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.08, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + seconds);
}
export function deliveryChime() { chirp(784, 0.14); setTimeout(() => chirp(1175, 0.2), 130); }
