/* VECTOR BASTION - beeld bij champions.js: Crusher, Racer en Strongbox. Laden na turntable-draw.js, voor smooth.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { BT, OP, G } = LK, { ART, COL, SIDES, POP, poly, path, line, fill, pop, push } = BT.d, K = BT.CHP;
  Object.assign(COL, { crusher: ['#ff8a5c', '#1b0f0a', '#ffe9df'], racer: ['#6fe3ff', '#08141a', '#e8fbff'], strongbox: ['#ffd166', '#1a1507', '#fff6d6'] }); Object.assign(SIDES, { crusher: 4, racer: 3, strongbox: 4 });
  const E = (g, c, w = .1) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); }, sh = (g, l, c, w) => { path(g, l); g.closePath(); F(g, c[1]); E(g, c[0], w); };
  /* vier blokken in een klem, met een kern waar ze samenkomen */
  ART.crusher = (g, c, p) => { const o = .06 + .04 * S(p * TAU); for (const x of [-1, 1]) for (const y of [-1, 1]) { sh(g, [x * o, y * o, x * 1.1, y * o, x * 1.1, y * .72, x * .72, y * 1.1, x * o, y * 1.1], c); poly(g, 4, .15, 0, x * .6, y * .6); F(g, c[0]); } poly(g, 4, .32, TAU / 8, 0, 0); F(g, c[2]); path(g, [1.2, -.5, 1.45, 0, 1.2, .5]); E(g, c[2], .12); };
  /* lange punt met twee vinnen en strepen erachter */
  ART.racer = (g, c, p) => { for (const m of [-1, 1]) sh(g, [-.1, .35 * m, -.75, 1.15 * m, -1.35, 1.0 * m, -.95, .3 * m], c); sh(g, [1.6, 0, .1, .5, -1.0, .35, -.75, 0, -1.0, -.35, .1, -.5], c); path(g, [1.05, 0, .15, .22, -.2, 0, .15, -.22]); g.closePath(); F(g, c[2]); for (let i = 0; i < 2; i++) { const x = -1.35 - ((p + i / 2) % 1) * .8; g.globalAlpha = .7 * (1 - ((p + i / 2) % 1)); path(g, [x, .25, x - .2, 0, x, -.25]); E(g, c[0], .1); } g.globalAlpha = 1; };
  /* kist met vier sloten: elk kwart minder is een open vak */
  ART.strongbox = (g, c) => { sh(g, [1.15, -.8, 1.15, .8, .85, 1.1, -.85, 1.1, -1.15, .8, -1.15, -.8, -.85, -1.1, .85, -1.1], c); path(g, [-1.15, 0, 1.15, 0]); E(g, c[0], .06); path(g, [0, -1.1, 0, 1.1]); E(g, c[0], .06); poly(g, 8, .42, TAU / 16, 0, 0); F(g, c[1]); E(g, c[0]); poly(g, 4, .2, 0, 0, 0); F(g, c[2]); };
  /* een Champion is meteen te herkennen aan een los kader om hem heen */
  const f0 = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => {
    const l = view.w && r && r.s ? r.e.filter(e => !e.dead && K.N[e.k] && !(e.gh > 0)) : []; if (l.length) { const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
      for (const e of l) { const x = e.x * z, y = e.y * z, q = Math.max(13, e.sz * z) * 1.7, c = COL[e.k][0];
        if (e.k === 'racer' && e.st === 5) { const k = e.q / (K.race.laps * TAU); g.beginPath(); g.arc(0, 0, e.d * z, e.a - e.dir * .12, e.a - e.dir * (.12 + .55 * Math.min(1, e.q * 2)), e.dir > 0); line(g, c, 2.2, .4); g.beginPath(); g.arc(x, y, q, -TAU / 4, -TAU / 4 + TAU * (1 - k)); line(g, c, 1.8, .7); }
        else { const n = K.box.step, m = e.k === 'strongbox' ? e.nq + 1 : 4; for (let i = 0; i < 4; i++) { const a = TAU / 8 + i * TAU / 4, u = q * 1.05, v = u * .38, X = x + Math.sign(C(a)) * u * .8, Y = y + Math.sign(S(a)) * u * .8; path(g, [X - Math.sign(C(a)) * v, Y, X, Y, X, Y - Math.sign(S(a)) * v]); line(g, i < m ? c : '#4b5162', i < m ? 2 : 1.4, i < m ? .85 : .6); } } }
      g.globalAlpha = 1; g.restore(); }
    f0(view, r, time, dt, speed);
  };
  POP.chdown = (g, f, k, z) => { const u = 1 - (1 - k) ** 2; for (let i = 0; i < 2; i++) { poly(g, 4, (4 + 11 * u - i * 3) * z, TAU / 8 + u * .5, f.x * z, f.y * z); line(g, f.c, 2.4 * (1 - k) + .3, .85 * (1 - k)); } };
  POP.chcash = (g, f, k, z) => { const y = f.y * z - (30 + 20 * k), x = f.x * z; g.globalAlpha = Math.min(1, 3 * (1 - k)); g.font = '600 17px "Saira Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#07080d'; const s = '+' + G.fmt(Math.round(f.v)); g.strokeText(s, x, y); g.fillStyle = '#7dffb0'; g.fillText(s, x, y); g.lineJoin = 'miter'; g.globalAlpha = 1; };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'chdown') { pop({ ...o, l: .6 }); push(o.x, o.y, 1.1, o.c, 45); } else if (o.k === 'chcash') pop({ ...o, l: 1.1 }); else if (f) f(o, now, at); }; }
})();
