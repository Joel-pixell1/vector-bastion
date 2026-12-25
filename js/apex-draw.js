/* VECTOR BASTION - beeld bij apex.js. Laden na tower-forms-draw.js, voor ui.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, OP, AX } = LK, { ART, COL, SIDES, POP, poly, path, line, pop } = BT.d;
  Object.assign(COL, { lodestar: ['#ffd98a', '#1a150a', '#fff6de'], tunneler: ['#c9a27a', '#17110b', '#f6e6d4'], rewinder: ['#8fb8ff', '#0c121d', '#e4eeff'], executioner: ['#ff4d6a', '#1b0a0e', '#ffdbe1'] });
  Object.assign(SIDES, { lodestar: 8, tunneler: 5, rewinder: 8, executioner: 6 });
  const E = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); }, shape = (g, l, c, w = .11) => { path(g, l); g.closePath(); F(g, c[1]); E(g, c[0], w); };
  /* achtpuntige ster met een kern */
  ART.lodestar = (g, c, p) => { const l = []; for (let i = 0; i < 16; i++) { const a = i * TAU / 16, r = i % 2 ? .62 : i % 4 ? 1.05 : 1.5; l.push(C(a) * r, S(a) * r); } shape(g, l, c); poly(g, 4, .42 + .08 * S(p * TAU), TAU / 8); F(g, c[1]); E(g, c[2], .1); poly(g, 4, .17, TAU / 8); F(g, c[2]); };
  /* boorkop met ribben */
  ART.tunneler = (g, c, p) => { shape(g, [1.6, 0, .35, .8, -.1, .8, -.1, -.8, .35, -.8], c); shape(g, [-.1, .62, -1.2, .5, -1.2, -.5, -.1, -.62], c); g.beginPath(); for (let i = 0; i < 3; i++) { const x = .15 + ((i / 3 + p) % 1) * 1.15, h = .72 * (1.6 - x) / 1.25; g.moveTo(x, -h); g.lineTo(x + .18, h); } E(g, c[2], .09); };
  /* wijzerplaat met twee pijlen terug */
  ART.rewinder = (g, c, p) => { poly(g, 8, 1.05, TAU / 16); F(g, c[1]); E(g, c[0], .12); for (let i = 0; i < 2; i++) { g.save(); g.rotate(i * Math.PI - p * TAU); path(g, [1.35, -.5, 1.05, -.05, 1.62, -.02]); g.closePath(); F(g, c[2]); g.beginPath(); g.arc(0, 0, 1.35, 0, 1.5); E(g, c[0], .11); g.restore(); } g.beginPath(); g.moveTo(0, 0); g.lineTo(C(-p * TAU * 2) * .72, S(-p * TAU * 2) * .72); g.moveTo(0, 0); g.lineTo(.4, 0); E(g, c[2], .11); };
  /* twee bladen langs een smalle romp */
  ART.executioner = (g, c) => { for (const m of [-1, 1]) shape(g, [1.65, .5 * m, .9, 1.25 * m, -.6, 1.15 * m, -1.0, .75 * m, .2, .7 * m, .8, .42 * m], c); shape(g, [.95, 0, .3, .42, -1.1, .34, -.8, 0, -1.1, -.34, .3, -.42], c); path(g, [.4, 0, -.1, .17, -.4, 0, -.1, -.17]); g.closePath(); F(g, c[2]); };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'dig') at(o, 7, 6, '#c9a27a', .45, 2); else if (o.k === 'turn') pop({ k: 'turn', x: o.x, y: o.y, r: o.r, l: .6 }); else if (o.k === 'back') pop({ k: 'back', x: o.x, y: o.y, x2: o.x2, y2: o.y2, l: .4 }); else if (f) f(o, now, at); }; }
  POP.turn = (g, f, k, z) => { for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(f.x * z, f.y * z, f.r * z * (1 - .25 * k), -k * 4 + i * Math.PI, -k * 4 + i * Math.PI + 2); line(g, '#8fb8ff', 2.2, .75 * (1 - k)); } };
  POP.back = (g, f, k, z) => { path(g, [f.x * z, f.y * z, f.x2 * z, f.y2 * z]); line(g, '#8fb8ff', 1.4, .6 * (1 - k)); };
  /* op de grond: het spoor van de Tunneler, de klok van de Rewinder, de trekkracht van de Lodestar en de woede van de Executioner */
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run; if (!r || r.trial || LK.ui && LK.ui.scr !== 'battle') return; g.save(); g.lineJoin = 'miter';
    for (const e of r.e) { if (e.dead || !AX.N[e.k]) continue; const x = e.x * z, y = e.y * z, q = e.sz * z;
      if (e.dug) { const X = e.x0 * z, Y = e.y0 * z, L = Math.hypot(x - X, y - Y), n = Math.floor(L / 9), ux = (x - X) / (L || 1), uy = (y - Y) / (L || 1); g.beginPath(); for (let i = 0; i <= n; i++) { const d = i * 9, w = (i % 2 ? 1 : -1) * 4; g[i ? 'lineTo' : 'moveTo'](X + ux * d - uy * w, Y + uy * d + ux * w); } line(g, '#c9a27a', 1.6, .55); poly(g, 5, q * (.9 + .15 * S(t * 12)), e.a + Math.PI, x, y); line(g, '#f6e6d4', 1.6, .8); }
      else if (e.k === 'rewinder' && e.st === 5) { const k = Math.min(1, e.q / AX.K.rewind.t); poly(g, 24, AX.K.rewind.r * z, 0, x, y); line(g, '#8fb8ff', 1, .25); g.beginPath(); g.arc(x, y, AX.K.rewind.r * z, -TAU / 4, -TAU / 4 - TAU * k, true); line(g, '#8fb8ff', 2, .7); }
      else if (e.k === 'lodestar' && e.on && r.tgt === e) for (let i = 0; i < 2; i++) { const k = 1 - (t * .5 + i / 2) % 1; poly(g, 8, q * (1.6 + 1.5 * k), TAU / 16, x, y); line(g, '#ffd98a', 1.3, .5 * (1 - k)); }
      else if (e.k === 'executioner' && e.rage > .1) { poly(g, 6, q * (1.7 + .5 * e.rage), t * .6, x, y); line(g, '#ff4d6a', 1.2 + 2 * e.rage, .3 + .5 * e.rage); } }
    g.globalAlpha = 1; g.restore(); }; }
})();
