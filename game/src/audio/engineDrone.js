// Sound, made in the browser: two radial engines as detuned saw drones that rise with throttle,
// the storm as filtered noise that rises with the Morran, and a radio blip for each new call.
// Starts on the first key press (browsers only allow audio after a gesture).

export function createSound() {
  let ctx = null;
  let eng = null;
  let wind = null;
  let master = null;

  function start() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
    eng = [0, 1].map((k) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 420;
      const g = ctx.createGain();
      g.gain.value = 0.08;
      o.connect(f).connect(g).connect(master);
      o.start();
      o.detune.value = k ? 9 : -9;
      return { o, g };
    });
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let seed = 7;
    for (let i = 0; i < d.length; i++) {
      seed = (seed * 16807) % 2147483647;
      d[i] = (seed / 2147483647) * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 600;
    const wg = ctx.createGain();
    wg.gain.value = 0.05;
    src.connect(bp).connect(wg).connect(master);
    src.start();
    wind = wg;
  }

  function update(ac, severity) {
    if (!ctx) return;
    const rpm = 0.25 + ac.throttle * 0.75;
    for (const e of eng) {
      e.o.frequency.setTargetAtTime(38 + rpm * 46, ctx.currentTime, 0.2);
      e.g.gain.setTargetAtTime(ac.fuelKg > 0 ? 0.05 + rpm * 0.06 : 0, ctx.currentTime, 0.3);
    }
    wind.gain.setTargetAtTime(0.03 + severity * 0.12, ctx.currentTime, 0.5);
  }

  function blip() {
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 1240;
    g.gain.setValueAtTime(0.06, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    o.connect(g).connect(master);
    o.start();
    o.stop(ctx.currentTime + 0.13);
  }

  return { start, update, blip };
}
