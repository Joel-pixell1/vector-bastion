/* VECTOR BASTION - beeld bij rail.js: sporen, seinen, trein, Roadblock en Signal Jammer. Laden na mirror-draw.js, voor ui.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, OP } = LK, { ART, COL, SIDES, poly, path, line, fill, pop, push } = BT.d, P = OP.P.rail, c = '#ff8f6b';
  COL.block = ['#ffc2a8', '#180f0b', '#fff0ea']; SIDES.block = 4;
  const E = (g, k, w = .11) => { g.strokeStyle = k; g.lineWidth = w; g.stroke(); }, F = (g, k) => { g.fillStyle = k; g.fill(); }, sh = (g, l, q, w) => { path(g, l); g.closePath(); F(g, q[1]); E(g, q[0], w); };
  /* dik blok met schuine strepen */
  ART.block = (g, q) => { sh(g, [-.75, -1.3, .75, -1.3, .95, -.9, .95, .9, .75, 1.3, -.75, 1.3, -.95, .9, -.95, -.9], q, .13); g.beginPath(); for (let i = -1; i <= 1; i++) { g.moveTo(-.6, i * .75 - .22); g.lineTo(.6, i * .75 + .22); } E(g, q[2], .15); };
  ART.sigjam = (g, q, p) => { sh(g, [-.6, -1.1, .6, -1.1, .6, 1.1, -.6, 1.1], q, .12); for (const m of [-1, 1]) { poly(g, 6, .34, 0, 0, m * .52); F(g, S(p * TAU * 2) * m > 0 ? q[0] : q[1]); E(g, q[0], .09); } for (const m of [-1, 1]) { g.beginPath(); g.arc(0, 0, 1.5, m > 0 ? -.5 : Math.PI - .5, m > 0 ? .5 : Math.PI + .5); E(g, q[2], .08); } };
  OP.map.rail = (g, R, z, o, t, s) => { const r = o === (G.run || {}).op ? G.run : null, tr = o.tr, w = r ? OP.track(r, 0).o * z : R * P.f, L = r ? R * 1.5 : R * .98, h = r ? 2.1 * z : R * .055, off = o.jm > 0;
    for (let i = 0; i < 4; i++) { const v = i < 2, k = i % 2 ? -w : w, dir = i === 0 || i === 3 ? 1 : -1, soon = !!tr && tr.i === i && (tr.y !== undefined || tr.t < P.warn && !off); g.save(); if (!v) g.rotate(-TAU / 4); g.translate(v ? k : -k, 0);
      /* bielzen, dan de twee rails */
      g.beginPath(); g.moveTo(0, -L); g.lineTo(0, L); g.setLineDash([2 * s, 9 * s]); g.lineDashOffset = 0; line(g, c, h * 3, soon ? .2 : .1); g.setLineDash([]); g.beginPath(); for (const m of [-1, 1]) { g.moveTo(m * h, -L); g.lineTo(m * h, L); } line(g, off ? '#6b7280' : c, 1.2 * s, soon ? .75 : .3);
      /* sein: twee lampjes aan de kant waar de trein vandaan komt */
      const D = v ? dir : -dir; if (r) for (const q of [-.62, .62]) { const y = q * R, on = soon && tr.y === undefined && S(t * 14) > 0; poly(g, 4, 4.5 * s, 0, h * 2.4, y); fill(g, on ? '#fff0ea' : '#180f0b', 1); line(g, off ? '#ff5d73' : c, 1.4 * s, soon || off ? 1 : .4); }
      /* pijlen op het spoor wijzen de rijrichting */
      if (soon && tr.y === undefined) for (let j = -2; j <= 2; j++) { const y = j * R * .3 + D * ((t * 40 * s) % (R * .3)); path(g, [-h * .7, y - D * h * .7, 0, y, h * .7, y - D * h * .7]); line(g, '#fff0ea', 1.6 * s, .6); }
      if (r) { g.save(); g.beginPath(); g.rect(-99 * s, -L, 198 * s, 2 * L); g.clip(); }
      if (tr && tr.i === i && tr.y !== undefined) { const n = 4, l = (r ? P.len * z : R * .5) / n, y0 = (r ? tr.y * z : tr.y * R), W = r ? P.half * z : R * .1; g.save(); g.scale(1, D); g.lineJoin = 'miter';
        for (let j = 0; j < n; j++) { const y = y0 - j * l, a = y - l * .92; path(g, j ? [-W, a, W, a, W, y, -W, y] : [-W, a, W, a, W, y - l * .35, W * .45, y, -W * .45, y, -W, y - l * .35]); g.closePath(); fill(g, '#1a0f0b', 1); line(g, c, 2 * s, 1); if (j) { path(g, [-W * .5, a + l * .3, 0, a + l * .6, W * .5, a + l * .3]); line(g, '#fff0ea', 1.4 * s, .7); } else { poly(g, 4, W * .32, 0, 0, y - l * .45); fill(g, '#fff0ea', 1); } }
        g.beginPath(); for (const m of [-1, 1]) { g.moveTo(m * W * .5, y0 + 2 * s); g.lineTo(m * W * 1.1, y0 + l * 1.3); } line(g, '#fff0ea', 1.2 * s, .35); g.restore(); }
      /* tunnelpoort aan beide kanten: daar komt de trein uit en daar verdwijnt hij in */
      if (r) { g.restore(); for (const m of [-1, 1]) { path(g, [-h * 2.6, m * (L + h * 2.4), -h * 2.6, m * L, -h * 1.7, m * (L - h * .9), h * 1.7, m * (L - h * .9), h * 2.6, m * L, h * 2.6, m * (L + h * 2.4)]); g.closePath(); fill(g, '#120b08', 1); line(g, off ? '#6b7280' : c, 1.6 * s, soon ? 1 : .5); path(g, [-h * 1.2, m * (L - h * .9), -h * 1.2, m * (L + h * .6), h * 1.2, m * (L + h * .6), h * 1.2, m * (L - h * .9)]); line(g, c, 1 * s, .5); } }
      g.restore(); } };
  { const f = OP.sample; OP.sample = id => id === 'rail' ? { tr: { i: 0, n: 1, t: 9, y: .35 } } : f(id); }
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'trainhit') at(o, 6, 4, c, .3, 2); else if (o.k === 'trainstop') { at(o, 13, 4, '#ffc2a8', .5, 2.4); push(o.x, o.y, 1.2, '#ffc2a8', 60); } else if (f) f(o, now, at); }; }
})();
