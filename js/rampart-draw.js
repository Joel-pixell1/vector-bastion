/* VECTOR BASTION - beeld bij rampart.js: de muur, de Wrecker en de Battering Ram. Laden na pacts-draw.js, voor ui.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, OP } = LK, { ART, COL, SIDES, poly, path, line, fill, pop, POP, push, shatter } = BT.d, P = OP.P.rampart, c = '#d9b48a';
  COL.wrecker = ['#e8c49c', '#17110a', '#fff0dc']; SIDES.wrecker = 4;
  const E = (g, k, w = .11) => { g.strokeStyle = k; g.lineWidth = w; g.stroke(); }, F = (g, k) => { g.fillStyle = k; g.fill(); }, sh = (g, l, q, w) => { path(g, l); g.closePath(); F(g, q[1]); E(g, q[0], w); };
  /* karretje met een lading voorop die sneller knippert */
  ART.wrecker = (g, q, p) => { sh(g, [-1.2, -.6, .1, -.6, .4, -.25, .4, .25, .1, .6, -1.2, .6], q); for (const m of [-1, 1]) sh(g, [-1.05, .75 * m, -.1, .75 * m, -.1, 1.05 * m, -1.05, 1.05 * m], q, .09); poly(g, 6, .52, 0, .95, 0); F(g, q[1]); E(g, q[0], .12); poly(g, 6, .2 + .12 * S(p * TAU * 2), 0, .95, 0); F(g, q[2]); };
  /* zware balk in een raam */
  ART.bram = (g, q, p) => { const x = .22 * S(p * TAU); for (const m of [-1, 1]) sh(g, [-1.1, .55 * m, .7, .55 * m, .7, .95 * m, -1.1, .95 * m], q); sh(g, [-1.35 + x, -.26, .9 + x, -.26, .9 + x, .26, -1.35 + x, .26], q); sh(g, [.9 + x, -.5, 1.35 + x, -.34, 1.6 + x, 0, 1.35 + x, .34, .9 + x, .5], [q[0], q[1]], .12); g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(-.95 + i * .6 + x, -.26); g.lineTo(-.95 + i * .6 + x, .26); } E(g, q[2], .08); };
  /* een muurdeel: vier blokken naast elkaar; ze vallen een voor een uit naarmate het deel minder heeft */
  OP.map.rampart = (g, R, z, o, t, s) => { const r = o === (G.run || {}).op ? G.run : null, a = r ? OP.rad(r) * z : R * P.f, b = r ? 1.7 * z : 2.6 * z, L = TAU / P.n, n = 4;
    for (let i = 0; i < P.n; i++) { const w = o.ra ? o.ra[i] : { h: 1, t: -9 }, a0 = i * L + P.gap / 2, st = (L - P.gap) / n, hot = r ? Math.max(0, 1 - (r.t - w.t) * 3) : 0;
      for (let j = 0; j < n; j++) { const u = a0 + j * st + .012, v = a0 + (j + 1) * st - .012, on = w.h > 0 && (w.h * n > j + .001 || j === 0); g.beginPath(); g.arc(0, 0, a + b, u, v); g.arc(0, 0, a - b, v, u, true); g.closePath(); if (on) { fill(g, '#17120c', 1); line(g, hot > 0 ? '#fff0dc' : c, 1.5 * s, .8); g.beginPath(); g.arc(0, 0, a, u + .03, v - .03); line(g, c, 1 * s, .3); } else { g.setLineDash([3 * s, 6 * s]); line(g, c, 1 * s, w.h > 0 ? .28 : .16); g.setLineDash([]); } }
      if (o.ab > 0 && w.h > 0) { g.beginPath(); for (let j = 0; j < 8; j++) { const m = a0 + (j + .5) * (L - P.gap) / 8; g.moveTo(C(m - .035) * (a + b), S(m - .035) * (a + b)); g.lineTo(C(m) * (a + b * 2.5), S(m) * (a + b * 2.5)); g.lineTo(C(m + .035) * (a + b), S(m + .035) * (a + b)); } line(g, '#8dffb8', 1.4 * s, .8); }
      if (!(w.h > 0) && r) { const k = Math.max(0, 1 - w.z / (P.back * LK.FL.pace())); g.beginPath(); g.arc(0, 0, a, a0, a0 + (L - P.gap) * k); line(g, c, 1.6 * s, .4); } } };
  { const f = OP.sample; OP.sample = id => id === 'rampart' ? { ra: [1, .5, 1, 0, 1, .75].map(h => ({ h, z: 9, t: -9 })) } : f(id); }
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'crumble') { shatter(o.x, o.y, 'wrecker', 3, 8, 20, .45); at(o, 9, 4, c, .4, 2); } else if (o.k === 'ramhit') { const q = { x: o.x - C(o.a) * o.d, y: o.y - S(o.a) * o.d }; pop({ k: 'spark', x: o.x, y: o.y, x2: q.x, y2: q.y, l: .2 }); at(q, 11, 6, '#ff9a6b', .45, 2.4); push(q.x, q.y, 1.4, '#ff9a6b', 70); } else if (f) f(o, now, at); }; }
})();
