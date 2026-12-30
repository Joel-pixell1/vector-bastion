/* VECTOR BASTION - geluid van het gevecht: treffers, breken, explosies, bazen en de zeven wapens. Alles in code, geen bestanden.
   Laden na ui.js. Luistert alleen mee (G.fx, WP.fx, BT.fx en de stand van het wapen) en verandert niets aan de regels.
   Volume = de bestaande instelling Sound. Rustig houden: elk geluid heeft een eigen tussentijd, alles samen een maximum
   per seconde, en een geluid dat blijft terugkomen wordt vanzelf zachter. Alles in echte tijd, dus ook goed op hoge spelsnelheid. */
(() => {
const LK = window.LK, L = LK.sndLib, G = LK.G, WP = LK.WP, BT = LK.BT; if (!L) return;
const R = Math.random, B = LK.battleSound = { on: true, max: 10, burst: 7, log: null, at: 0 };
const NOTE = [0, 3, 5, 7, 10, 12], pit = f => f * Math.pow(2, NOTE[Math.floor(R() * NOTE.length)] / 12);   /* vaste toonladder: veel klanken door elkaar blijven welluidend */
/* ---------- BOUWSTENEN ---------- p = links/rechts, k = volume van dit moment */
let k = 1, p = 0, nb = null;
const dest = (ac, g) => { if (p && ac.createStereoPanner) { const q = ac.createStereoPanner(); q.pan.value = p; g.connect(q); q.connect(L.out()); } else g.connect(L.out()); };
const env = (g, n, v, t, a) => { g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v * k, n + a); g.gain.exponentialRampToValueAtTime(.0001, n + t); };
/* toon van f naar f2 in t seconden; lp = gedempt boven deze frequentie, a = aanzet */
const tone = (f, f2, t, type, v, at = 0, lp = 0, a = .005) => { const ac = L.ac(), n = ac.currentTime + B.at + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), n + t); env(g, n, v, t, a);
  if (lp) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; o.connect(q); q.connect(g); } else o.connect(g); dest(ac, g); o.start(n); o.stop(n + t + .02); };
/* ruis door een filter dat van f naar f2 schuift */
const hiss = (f, f2, t, type, v, at = 0, q = .8, a = .004) => { const ac = L.ac(), n = ac.currentTime + B.at + at; if (!nb || nb.sampleRate !== ac.sampleRate) { nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }
  const s = ac.createBufferSource(), w = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; w.type = type; w.Q.value = q; w.frequency.setValueAtTime(f, n); w.frequency.exponentialRampToValueAtTime(Math.max(30, f2), n + t); env(g, n, v, t, a); s.connect(w); w.connect(g); dest(ac, g); s.start(n, R() * .4); s.stop(n + t + .02); };

/* ---------- DE GELUIDEN ---------- naam: [tussentijd in ms, belang (2 = gaat altijd door), klank] */
const S = B.S = {
/* toren en vijanden */
shot: [130, 0, () => tone(620 + R() * 60, 300, .06, 'triangle', .035, 0, 2400)],
hit: [110, 0, () => hiss(2600 + R() * 600, 1300, .035, 'bandpass', .12, 0, 2)],
crit: [260, 0, () => { tone(pit(880), 660, .1, 'triangle', .05); hiss(4200, 2200, .05, 'bandpass', .05, 0, 2); }],
break: [100, 0, () => { tone(pit(196), 98, .1, 'triangle', .085, 0, 1500); hiss(2200, 700, .08, 'bandpass', .09, 0, 1.2); }],
heavy: [260, 1, () => { tone(150, 52, .26, 'triangle', .16); hiss(1400, 260, .24, 'lowpass', .15); for (let i = 0; i < 3; i++) tone(pit(523), 420, .07, 'triangle', .028, .05 + i * .045); }],
splat: [170, 0, () => tone(pit(330), 160, .05, 'triangle', .04)],
boom: [170, 1, () => { tone(120, 38, .32, 'sine', .22); hiss(1300, 120, .34, 'lowpass', .2); }],
slam: [220, 1, () => { tone(95, 40, .22, 'sine', .24); hiss(700, 140, .14, 'lowpass', .18); }],
dash: [260, 0, () => hiss(500, 2400, .2, 'bandpass', .1, 0, 1.4, .08)],
ward: [420, 0, () => { tone(392, 440, .3, 'sine', .055, 0, 0, .05); tone(588, 660, .3, 'sine', .035, .03, 0, .05); }],
launch: [420, 0, () => tone(240, 480, .13, 'triangle', .05, 0, 1400)],
blink: [260, 0, () => { tone(520, 1040, .06, 'sine', .055); tone(1040, 700, .07, 'sine', .045, .06); }],
swarm: [2500, 1, () => { for (let i = 0; i < 4; i++) tone(233 + (i % 2) * 44, 233, .11, 'triangle', .07, i * .12, 1100); }],
/* bazen */
boss: [1500, 2, () => { tone(82, 73, 1.1, 'sawtooth', .16, 0, 420, .12); tone(123, 110, 1.1, 'sawtooth', .1, .02, 520, .12); tone(220, 208, .35, 'triangle', .1, .1); tone(220, 208, .45, 'triangle', .1, .5); }],
titan: [2500, 2, () => { hiss(90, 420, 1.1, 'lowpass', .5, 0, .8, .9); for (const [f, v] of [[55, .24], [82.5, .16], [110, .12], [165, .07]]) tone(f, f * .97, 2.3, 'sawtooth', v, .9, 560, .05); tone(70, 30, 1.2, 'sine', .4, .9); hiss(900, 90, 1.1, 'lowpass', .3, .9); }],
phase: [700, 2, () => { tone(196, 98, .5, 'sawtooth', .12, 0, 900, .02); tone(294, 311, .4, 'triangle', .08, .06); hiss(1600, 300, .35, 'lowpass', .14); }],
bossdown: [600, 2, () => { tone(140, 32, .8, 'sine', .34); hiss(2600, 90, .8, 'lowpass', .28); [392, 523, 659].forEach((f, i) => tone(f, f, .4, 'triangle', .08, .16 + i * .08)); }],
titandown: [1500, 2, () => { tone(120, 24, 1.9, 'sine', .46); hiss(4200, 60, 2.1, 'lowpass', .4); for (let i = 0; i < 9; i++) hiss(3400 - i * 220, 900, .09, 'bandpass', .12, .18 + i * i * .014, 3); [131, 196, 262, 392, 523].forEach((f, i) => tone(f, f, 1.8, 'triangle', .1, .55 + i * .09, 0, .02)); }],
/* wapens */
splint: [130, 1, () => { tone(720, 300, .05, 'square', .035, 0, 2400); hiss(4200, 1800, .06, 'bandpass', .12, .01, 2); tone(240, 120, .08, 'triangle', .08); }],
creak: [420, 0, () => { tone(92, 58, .3, 'sawtooth', .06, 0, 500); hiss(500, 180, .22, 'lowpass', .12); }],
link: [60, 0, () => { tone(pit(1180), 1160, .07, 'triangle', .05); hiss(6200, 4200, .025, 'bandpass', .05); }],
lnk2: [140, 0, () => { tone(620, 1500, .12, 'triangle', .05); hiss(2400, 900, .08, 'bandpass', .07); }],
gatl: [120, 0, () => { tone(1250, 820, .1, 'triangle', .035); hiss(5200, 3000, .06, 'bandpass', .04); }],
snap: [170, 1, () => { tone(320, 110, .09, 'square', .05, 0, 1400); hiss(3200, 1200, .045, 'bandpass', .13, .01, 2); }],
dive: [600, 1, () => { tone(90, 34, .4, 'sine', .2); hiss(700, 120, .4, 'lowpass', .16); }],
clash: [150, 1, () => { tone(150, 48, .2, 'sine', .2); tone(pit(660), 600, .12, 'triangle', .05); hiss(2600, 700, .07, 'bandpass', .12, 0, 2); }],
pulse: [500, 0, () => { tone(110, 240, .24, 'sine', .1); }],
tesla: [190, 1, () => { for (let i = 0; i < 4; i++) hiss(2400 + R() * 3200, 1400, .035, 'bandpass', .17, i * .028 + R() * .012, 3); tone(190, 70, .16, 'sawtooth', .07, 0, 1500); }],
arc: [190, 0, () => { hiss(3000 + R() * 2000, 1800, .04, 'bandpass', .09, 0, 3); hiss(3600 + R() * 2000, 2000, .03, 'bandpass', .06, .035, 3); }],
fire: [1100, 1, () => { hiss(260, 900, .5, 'lowpass', .24, 0, .7, .14); hiss(900, 200, 1, 'lowpass', .13, .3, .7, .15); }],
ember: [230, 0, () => { hiss(1000, 150, .26, 'lowpass', .15); hiss(2600, 1500, .025, 'bandpass', .07, .06 + R() * .05, 2); }],
beam: [480, 1, () => { tone(392, 784, .24, 'sine', .07, 0, 0, .05); tone(588, 1176, .24, 'sine', .045, .02, 0, .05); }],
heat: [2200, 1, () => { tone(784, 988, .4, 'sine', .055, 0, 0, .08); tone(1176, 1482, .4, 'sine', .03, 0, 0, .08); }],
prism: [170, 0, () => tone(pit(784), 520, .12, 'sine', .055)],
frost: [600, 0, () => { tone(170, 90, .12, 'sine', .16); hiss(1600, 600, .12, 'bandpass', .07); }],
ice: [240, 1, () => { hiss(6200, 2600, .3, 'highpass', .055); [1319, 1760, 2093].forEach((f, i) => tone(f, f * .97, .24, 'sine', .035, i * .028)); tone(210, 90, .14, 'sine', .11); }],
shatter: [180, 0, () => { for (let i = 0; i < 3; i++) tone(pit(1319), 1200, .07, 'triangle', .026, i * .025 + R() * .01); hiss(5200, 3000, .06, 'highpass', .04); }],
venom: [230, 1, () => { tone(150, 420, .09, 'sine', .11); tone(210, 90, .13, 'sine', .1, .07); hiss(900, 260, .18, 'lowpass', .1); }],
drop: [210, 0, () => { const f = 210 + R() * 160; tone(f, f * 2.1, .055, 'sine', .075); tone(f * 1.3, f * 2.4, .045, 'sine', .045, .06); }],
mortar: [420, 1, () => { tone(130, 58, .15, 'sine', .22); hiss(700, 180, .11, 'lowpass', .14); }],
shell: [140, 1, () => { const f = 95 + R() * 30; tone(f, 36, .28, 'sine', .2); hiss(1500, 130, .3, 'lowpass', .17); }],
drone: [120, 0, () => { const f = 700 + R() * 260; tone(f, f * .5, .055, 'square', .05, 0, 2200); }],
bite: [260, 1, () => { tone(260, 90, .12, 'sawtooth', .08, 0, 1100); hiss(2400, 900, .05, 'bandpass', .12, .02, 1.6); }],
mark: [900, 1, () => { tone(294, 294, .12, 'triangle', .08); tone(440, 440, .24, 'triangle', .08, .1); }],
nova: [700, 1, () => { tone(200, 50, .6, 'sine', .22); hiss(3000, 200, .6, 'lowpass', .16); tone(784, 392, .5, 'sine', .05); }]
};
/* ---------- SPELEN MET MATE ---------- */
const last = {}, warm = {}; let left = B.burst, lt = 0, duck = 0;
const live = () => B.on && LK.ui && LK.ui.scr === 'battle' && !document.hidden && !LK.botting && !LK.quiet;
B.play = (n, x = 0) => {
  const s = S[n]; if (!s) return false; const t = performance.now(), d = t - (last[n] === undefined ? -1e9 : last[n]); if (d < s[0]) return false;
  left = Math.min(B.burst, left + (t - lt) / 1000 * B.max); lt = t;
  /* kleine geluiden houden ruimte vrij voor explosies en wapens; bazen gaan altijd door */
  if (s[1] < 2 && left < (s[1] ? 1 : 3)) return false;
  if (!L.ready()) return false;
  left = Math.max(0, left - 1); last[n] = t; const w = warm[n] = (warm[n] || 0) * Math.exp(-Math.min(1e6, d) / 6000) + 1;
  k = s[1] === 2 ? .7 : Math.max(.4, 1 / (1 + .05 * (w - 1))) * (t < duck ? .45 : 1); p = Math.max(-.5, Math.min(.5, x / 160));
  if (s[1] === 2) duck = t + (n === 'titan' ? 2600 : n === 'titandown' ? 2000 : 900);
  try { s[2](); } catch (e) { } if (B.log) B.log.push([Math.round(t), n, k, p]); return true;
};
B.raw = (n, vol = 1, pan = 0) => { k = vol; p = pan; S[n][2](); };   /* los beluisteren, zonder limiet */
const say = (n, x) => { if (live()) B.play(n, x); };

/* ---------- LUISTEREN ---------- */
/* de oude gevechtsgeluiden van ui.js maken plaats; buiten het gevecht (pack openen) blijft boom zoals het was */
let inFx = false; for (const n of ['shot', 'kill', 'crit', 'boom']) { const f = L.S[n]; if (f) L.S[n] = [f[0], () => { if (!inFx || !B.on) f[1](); }]; }
{ const f = G.fx; G.fx = (t, a, b, c, d, e) => {
  inFx = true; try { f && f(t, a, b, c, d, e); } finally { inFx = false; } if (!live()) return;
  if (t === 'fire') B.play('shot'); else if (t === 'hit') { if (c) B.play('crit', a.x); else if (d === 'shot') B.play('hit', a.x); }
  else if (t === 'kill') B.play(a.k === 'titan' ? 'titandown' : a.T.boss ? 'bossdown' : a.k === 'swarm' ? 'splat' : a.sz >= 3.2 ? 'heavy' : 'break', a.x);
  else if (t === 'missile' || t === 'mine') B.play('boom', a); else if (t === 'nova') B.play('nova'); else if (t === 'bar' && a.hp <= 0) B.play('slam');
}; }
/* elke korte animatie die erbij komt, is ook het moment voor het geluid */
const hear = (list, f) => { const add = list.push; list.push = function (...o) { for (const q of o) if (q && live()) f(q); return add.apply(this, o); }; };
/* effecten van titans.js: het geluid dat er het dichtst bij ligt */
const NEAR = { t_enter: 'phase', t_beam: 'boom', t_pulse: 'nova', t_ring: 'swarm', t_leap: 'blink', t_broken: 'heavy', t_boom: 'boom', t_bolt: 'slam', t_plant: 'blink', t_jawhit: 'slam', t_jawx: 'heavy' };
if (BT && BT.fx) hear(BT.fx, q => { if (q.k === 'arrive') B.play(q.titan ? 'titan' : 'boss'); else if (q.k === 'warn') { if (q.l > 1) B.play('swarm'); } else { const n = NEAR[q.k] || q.k; if (S[n]) B.play(n, q.x); } });
/* de Howitzer klinkt als het wapen Mortar */
if (LK.OP && LK.OP.fx) hear(LK.OP.fx, q => { if (q.k === 'howgun') B.play('mortar'); else if (q.k === 'asfire') B.play('mortar'); else if (q.k === 'asdown') B.play('heavy', q.x); else if (q.k === 'howz' && q.r > 9) B.play('shell', q.x); });
const BLAST = { inferno: 'ember', mortar: 'shell' };
const ZAP = { tesla: 'arc', prism: 'prism', cryo: 'shatter', drone: 'drone' };
const FX = { cclick: 'link', ccut: 'gatl', cshut: 'lnk2', cbrug: 'lnk2', cnova: 'lnk2', cwave: 'nova', spray: 'splint', ispike: 'creak', ispear: 'dive', ibloom: 'nova', snap: 'snap', jaws: 'snap', burst2: 'dive', clash: 'clash', burst: 'nova', tesla: 'tesla', arc: 'arc', column: 'tesla', ice: 'ice', shatter: 'shatter', venom: 'venom', splat: 'drop', bolt: 'drone', bite: 'bite', mark: 'mark', nova: 'nova' };
if (WP && WP.fx) hear(WP.fx, q => { const id = G.run && G.run.wp && G.run.wp.id, n = q.k === 'blast' ? BLAST[id] || 'boom' : q.k === 'zap' ? ZAP[id] : FX[q.k]; if (n) B.play(n, q.x2 === undefined ? q.x : q.x2); });
/* wapens zonder losse animatie: vuurstoot, straal en afschieten lezen we af uit de stand van het wapen */
let W = null, o = {};
{ const f = G.step; G.step = function (r, dt) { f(r, dt); const w = r.wp && r.wp.w; if (!w || r.over) { W = null; return; } if (W !== w) { W = w; o = {}; }
  const id = r.wp.id, n = w.sh ? w.sh.length : 0;
  if (id === 'inferno') { const a = w.on > 0; if (a && !o.a) say('fire'); o.a = a; }
  else if (id === 'prism') { const b = w.b[0], e = b && b.e, h = !!b && b.h >= 1; if (e && e !== o.e) say('beam', e.x); else if (h && !o.h) say('heat', e.x); o.e = e; o.h = h; }
  else if (n > (o.n || 0)) { if (id === 'mortar') say('mortar'); else if (id === 'cryo') say('frost'); }
  o.n = n; }; }
})();
