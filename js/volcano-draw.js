/* VECTOR BASTION - beeld bij volcano.js: de vuurvijanden en de boss Caldera. Laden na glacier-draw.js. Tekent alleen; platte vormen en weinig licht. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { OP, VO, BT } = LK, { ART, COL, SIDES, POP, poly, path, line, fill, pop, push } = BT.d, HOT = '#ff8f66', INK = '#1a0b07', W = '#fff0e2';
  Object.assign(COL, { strider: ['#ffb45c', '#1a1007', '#fff0d8'], furnace: ['#ff9a5a', '#1a0d07', '#ffe6d2'], delver: ['#ffd08a', '#1a1309', '#fff4df'], eruptor: ['#ff8a4a', '#1a0c06', '#ffe2d0'] }); Object.assign(SIDES, { strider: 3, furnace: 4, delver: 3, eruptor: 6 });
  const E = (g, c, w = .12) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); }, sh = (g, l, c, w) => { path(g, l); g.closePath(); F(g, c[1]); E(g, c[0], w); };
  /* smal lijf op vier rechte poten */
  ART.strider = (g, c, p) => { const q = .14 * S(p * TAU); for (const m of [-1, 1]) for (const x of [.45, -.45]) { path(g, [x, .3 * m, x + (x > 0 ? q : -q) * m, 1.15 * m]); E(g, c[0], .14); } sh(g, [1.3, 0, .6, .45, -.95, .45, -.95, -.45, .6, -.45], c); poly(g, 4, .24, 0, .2, 0); F(g, c[2]); };
  /* blok met drie roosters */
  ART.furnace = (g, c, p) => { sh(g, [.95, -.95, .95, .95, -.95, .95, -.95, -.95], c); for (let i = -1; i < 2; i++) { path(g, [i * .5, -.55, i * .5, .55]); g.globalAlpha = .55 + .45 * S(p * TAU + i); E(g, c[2], .16); } g.globalAlpha = 1; };
  /* wig met twee zijbladen */
  ART.delver = (g, c) => { sh(g, [1.45, 0, .1, .6, -.9, .35, -.9, -.35, .1, -.6], c); for (const m of [-1, 1]) { path(g, [.35, .8 * m, -.35, 1.05 * m, -.95, .75 * m]); E(g, c[0], .13); } path(g, [.85, 0, .05, .28, .05, -.28]); g.closePath(); F(g, c[2]); };
  /* zeshoek met een open bek naar de toren */
  ART.eruptor = (g, c) => { sh(g, [1.15, .5, .6, 1.0, -.6, 1.0, -1.15, 0, -.6, -1.0, .6, -1.0, 1.15, -.5, .35, -.3, .35, .3], c); poly(g, 6, .3, 0, -.3, 0); F(g, c[2]); };
  /* Caldera: een zeshoek met zes wiggen die een voor een oplichten naarmate hij heter wordt */
  Object.assign(LKUI.bossBody, { cald(g, c, t, q, ph, e) { const s = e && e.ca, h = s ? s.h * 6 : 2, off = e && e.wkT > 0;
    poly(g, 6, 1.5, 0); fill(g, INK); line(g, off ? '#8a6a5e' : c, .1); for (let i = 0; i < 6; i++) { const a = i * TAU / 6, b = a + TAU / 6, m = .04, v = Math.max(0, Math.min(1, h - i)); path(g, [C(a + m) * 1.34, S(a + m) * 1.34, C(b - m) * 1.34, S(b - m) * 1.34, C(b - m * 2) * .72, S(b - m * 2) * .72, C(a + m * 2) * .72, S(a + m * 2) * .72]); g.closePath(); fill(g, '#2c130b', 1); if (v > 0) fill(g, c, .75 * v); line(g, c, .05, .45); }
    poly(g, 6, .56, TAU / 12); fill(g, INK, 1); line(g, off ? W : c, .08); poly(g, 6, .24 + .2 * q, 0); fill(g, off || q > .4 ? '#ffffff' : W); } });
  POP.vodive = (g, f, k, z) => { const u = LK.HX.K.S * (LK.G.run ? LK.G.run.s.range : 40) * z * (f.up ? .4 + .6 * k : 1 - .6 * k); g.beginPath(); g.rect(f.x * z - u / 2, f.y * z - u / 2, u, u); line(g, COL.delver[0], 2, 1 - k); };
  { const f = OP.show; OP.show = (o, now, at) => {
    if (o.k === 'vodive') pop({ k: 'vodive', x: o.x, y: o.y, up: o.up, l: .4 });
    else if (o.k === 'voblow') { at(o, o.s * 2.4, 6, HOT, .5, 2.2); if (o.s > 5) push(o.x, o.y, .8, HOT, 55); }
    else if (o.k === 'vostop') { at(o, 13, 6, W, .6, 2); if (!LK.quiet && LK.snd) LK.snd('epic'); }
    else if (f) f(o, now, at); }; }
  /* heet: een dun driehoekje eromheen; Eruptor: de druk loopt op */
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed) => { f0(view, r, time, dt, speed); if (!view.w || !r || !r.s || !r.op || r.op.a !== 'volcano') return;
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter';
    for (const e of r.e) { if (e.dead || e.gh > 0) continue; const x = e.x * z, y = e.y * z, q = Math.max(6, e.sz * z);
      if (e.hot === 2 && e.k !== 'swarm') { poly(g, 3, q * 1.7, e.a + Math.PI, x, y); line(g, HOT, 1.2, .5); }
      else if (e.k === 'eruptor' && e.st === 5) { const k = 1 - Math.max(0, e.q) / VO.K.blow.t; poly(g, 6, q * 1.75, 0, x, y); line(g, COL.eruptor[0], 1, .25); g.beginPath(); g.arc(x, y, q * 1.5, -TAU / 4, -TAU / 4 + TAU * k); line(g, k > .75 ? W : COL.eruptor[0], 2, .85); } }
    g.globalAlpha = 1; g.restore(); };
})();
