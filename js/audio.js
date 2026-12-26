// Struck-metal effects tuned to the music (D minor pentatonic), plus three looping songs that cross-fade.
const Snd = (() => {
  let ac, out, bus, on = true, music = true, want = null, cur = null; const bufs = {};
  const wake = () => { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.connect(ac.destination); bus = ac.createGain(); bus.gain.value = music ? .36 : 0; bus.connect(ac.destination); swap(); } if (ac.state === 'suspended') ac.resume(); } catch { } };
  async function swap() {
    if (!ac || !want || cur?.name === want) return; const name = want;
    try { bufs[name] ||= await ac.decodeAudioData(await (await fetch(`audio/${name}.ogg`)).arrayBuffer()); } catch { return; }
    if (want !== name || cur?.name === name) return; const t = ac.currentTime, s = ac.createBufferSource(), v = ac.createGain(); s.buffer = bufs[name]; s.loop = true; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(1, t + 1.2); s.connect(v).connect(bus); s.start();
    if (cur) { const o = cur; o.v.gain.setTargetAtTime(0, t, .35); o.s.stop(t + 2); delete bufs[o.name]; } cur = { name, s, v };
  }
  function bell(f, vol = .2, len = 1.6, when = 0, type = 'sine') {
    if (!ac || !on) return; const t = ac.currentTime + when;
    [[1, 1], [2.76, .3], [5.4, .1]].forEach(([m, k]) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.value = f * m; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol * k, t + .004); v.gain.exponentialRampToValueAtTime(.0001, t + len / m ** .6); o.connect(v).connect(out); o.start(t); o.stop(t + len); });
  }
  function thud(f, vol, len) { if (!ac || !on) return; const t = ac.currentTime, o = ac.createOscillator(), v = ac.createGain(); o.frequency.setValueAtTime(f * 1.9, t); o.frequency.exponentialRampToValueAtTime(f, t + .05); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
  function noise(vol, len, freq, q = 1, when = 0) { if (!ac || !on) return; const t = ac.currentTime + when, n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; v.gain.value = vol; s.connect(f).connect(v).connect(out); s.start(t); }
  const MAT = [[1, 1.5, 'sine', .13], [2, 2.6, 'sine', .11], [.5, .3, 'triangle', .3], [1, .75, 'triangle', .17], [4, 1.1, 'sine', .07], [.5, 2.4, 'sawtooth', .035]]; let mat = 0;   // iron, brass, clay, jade, porcelain, midnight
  const P = [587.33, 523.25, 440, 392, 349.23, 293.66];
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
  return {
    wake, set mat(v) { mat = v || 0; }, set on(v) { on = v; }, get on() { return on; }, set music(v) { music = v; if (bus) bus.gain.setTargetAtTime(v ? .36 : 0, ac.currentTime, .1); }, get music() { return music; }, song(n) { want = n; swap(); }, get playing() { return cur?.name; },
    pick: () => noise(.12, .05, 2600), miss: () => { thud(110, .16, .16); }, hang: w => { if (w < 0) { noise(.1, .12, 900, 3); bell(880 - w * 60, .08, .7); } else { const m = MAT[mat]; bell(P[Math.min(5, w - 1)] * m[0], m[3], m[1], 0, m[2]); thud(70 + 60 / w, .1 + w * .035, .2); } },
    snap: () => { noise(.5, .09, 3200, .7); noise(.3, .2, 700, 1, .05); thud(90, .25, .25); }, slide: () => { noise(.1, .06, 1500, 2); bell(698.46, .04, .2); },
    even: () => bell(1174.7, .08, 1.1, .02), tick: () => bell(1174.7, .06, .12), star: i => bell([880, 1046.5, 1396.9][i], .12, 1.2), purr: () => { for (let i = 0; i < 14; i++) noise(.16, .035, 170, 1.2, i * .042); bell(700, .03, .3); },
    win: () => [293.66, 349.23, 440, 523.25, 587.33, 880].forEach((f, i) => bell(f, .13, 3, i * .09)), quick: n => [0, 1, 2].forEach(i => bell(P[5 - (n + i) % 6] * (i ? 2 : 1), .11, .6, i * .05)), over: () => [440, 349.23, 293.66].forEach((f, i) => bell(f, .14, 1.4, i * .16))
  };
})();
