/* Geluid, volledig in code gemaakt met WebAudio. */
(() => {
  let ac = null, out = null, last = {}, music = null;
  const vol = () => LK.G.S ? LK.G.S.set.snd : 0;
  function ready() { if (!ac) { try { ac = new AudioContext(); const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.connect(c); c.connect(ac.destination); } catch (e) { return false; } } if (ac.state === 'suspended') ac.resume(); out.gain.value = vol(); return vol() > 0; }
  function tone(f, f2, t, type, v, at = 0) { const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), n + t); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .006); g.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(g); g.connect(out); o.start(n); o.stop(n + t + .02); }
  let nb; function noise(t, fr, v, at = 0) { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), n = ac.currentTime + at; s.buffer = nb; f.type = 'lowpass'; f.frequency.setValueAtTime(fr, n); f.frequency.exponentialRampToValueAtTime(60, n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0001, n + t); s.connect(f); f.connect(g); g.connect(out); s.start(n, Math.random() * .5); s.stop(n + t); }
  const S = {
    shot: [90, () => tone(880 + Math.random() * 120, 330, .07, 'triangle', .05)], kill: [70, () => { tone(260 + Math.random() * 90, 90, .1, 'square', .035); }], crit: [120, () => tone(1300, 500, .09, 'triangle', .07)],
    buy: [35, () => { tone(620, 830, .06, 'sine', .14); }], no: [150, () => tone(180, 140, .1, 'square', .05)], tab: [40, () => tone(440, 520, .04, 'sine', .07)],
    boom: [120, () => noise(.45, 1100, .28)], ouch: [260, () => { noise(.16, 420, .22); }], boss: [500, () => { tone(110, 70, .7, 'sawtooth', .13); tone(165, 100, .7, 'sawtooth', .09, .08); }],
    zap: [140, () => { tone(1700, 200, .13, 'sawtooth', .05); }], good: [200, () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .22, 'triangle', .12, i * .07))], comet: [100, () => [1047, 1319, 1568].forEach((f, i) => tone(f, f * 1.01, .18, 'sine', .13, i * .05))],
    dead: [500, () => { tone(330, 60, 1.1, 'sawtooth', .13); noise(.9, 700, .22); }], nova: [900, () => { noise(1.8, 3000, .5); [131, 196, 262, 392, 523].forEach((f, i) => tone(f, f * 1.5, 1.7, 'triangle', .12, i * .06)); }], flip: [30, () => noise(.07, 2600, .13)], epic: [100, () => [659, 880, 1109, 1319].forEach((f, i) => tone(f, f, .5, 'triangle', .13, i * .09))]
  };
  LK.sndLib = { S, ready, ac: () => ac, out: () => out };   /* voor battle-sound.js */
  LK.snd = n => { const s = S[n]; if (!s || document.hidden) return; const t = performance.now(); if (t - (last[n] || -1e9) < s[0]) return; last[n] = t; if (ready()) try { s[1](); } catch (e) {} };
  /* rustige achtergrondmuziek: trage akkoorden */
  const CH = [[110, 165, 220, 262], [87, 131, 175, 262], [131, 196, 262, 330], [98, 147, 196, 247]]; let ci = 0;
  LK.music = () => { const on = LK.G.S.set.mus > 0; if (on && !music) { const f = () => { if (document.hidden || !ready()) return; for (const q of CH[ci++ % 4]) { const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime; o.type = 'sine'; o.frequency.value = q * (1 + (Math.random() - .5) * .004); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.05 * LK.G.S.set.mus, n + 3); g.gain.linearRampToValueAtTime(0, n + 9.5); o.connect(g); g.connect(ac.destination); o.start(n); o.stop(n + 10); } }; f(); music = setInterval(f, 7000); } else if (!on && music) { clearInterval(music); music = null; } };
})();
