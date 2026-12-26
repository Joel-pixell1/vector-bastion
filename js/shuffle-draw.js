/* VECTOR BASTION - beeld bij shuffle.js: vijf streepjes die aftellen, het teken van de volgende toren eronder, en de wissel. Laden na trophies-ui.js, voor smooth.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP, SF, BT } = LK, { poly, line, fill, pop, POP } = BT.d, INK = '#0a0e16', N = SF.K.every;
  let see = 1;                                   /* maakt plaats voor een boss of de kluis op die plek */
  const live = () => { const r = G.run; return SF.on(r) && !r.over && LK.ui && LK.ui.scr === 'battle' ? r : null; };
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { f(view, r, time, dt, speed); if (!view.w || !r || r !== live() || !r.s || !r.op.shf) return; const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range, n = Math.min(N, SF.left(r)), Y0 = r.s.range * .74, big = LK.CL.cur(r) || LK.DIG.cur(r) || r.e.some(e => !e.dead && (e.T.boss || e.evt) && e.x * e.x + (e.y - Y0) ** 2 < (r.s.range * .3) ** 2), t = SF.next(r), c = OP.T[t].c, u = Math.max(9, 1.9 * z), y = r.s.range * .74 * z;
    see += ((big ? 0 : 1) - see) * Math.min(1, dt * 5 / Math.max(1, speed || 1)); if (see < .03) return;
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2 + y); g.lineJoin = 'miter'; g.lineCap = 'butt';
    poly(g, 8, u * 1.9, TAU / 16, 0, 0); fill(g, INK, .85 * see); line(g, c, 1.3, .55 * see); g.save(); g.globalAlpha = .9 * see; LKUI.drawTower(g, 0, 0, u * .72, 0, 0, t); g.restore(); g.globalAlpha = 1;
    /* zoveel waves nog */
    for (let i = 0; i < N; i++) { const x = (i - (N - 1) / 2) * u * .74, Y = u * 2.45; g.beginPath(); g.moveTo(x - u * .28, Y); g.lineTo(x + u * .28, Y); line(g, i < n ? c : '#59627a', 2.4, (i < n ? .95 : .5) * see); }
    g.globalAlpha = 1; g.restore(); }; }
  POP.shuffle = (g, f, k, z) => { const e = 1 - (1 - k) ** 3; for (let i = 0; i < 2; i++) { const R = (7 + (f.r - 7) * Math.max(0, e - i * .14)) * z; poly(g, 8, R, TAU / 16 + e * .8 * (i ? -1 : 1), 0, 0); line(g, f.c, 2.6 * (1 - k) + .3, (i ? .45 : .8) * (1 - k)); } };
  { const f = G.fx; G.fx = (t, a, ...x) => { if (t !== 'shuffle') return f && f(t, a, ...x); const r = live(); if (LK.botting || !r) return; const q = OP.T[a.t]; pop({ k: 'shuffle', x: 0, y: 0, r: r.s.range * .5, c: q.c, l: .8 }); LKUI.bigNote(q.n, q.s + '.', q.c); if (!LK.quiet && LK.snd) LK.snd('good'); }; }
})();
