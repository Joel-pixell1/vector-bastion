/* VECTOR BASTION - beeld bij glacier.js: de ijsvijanden en de boss Cryolith. Laden na hex-draw.js. Tekent alleen; platte vormen en weinig licht. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP, GL, BT } = LK, { ART, COL, SIDES, POP, poly, path, line, fill, pop, push } = BT.d, ICE = '#8fe3ff', INK = '#07131c', W = '#eafaff', P = GL.K.boss.plates;
  Object.assign(COL, { skater: ['#7fe0ff', '#07151c', '#eafaff'], hailstone: ['#b9d2ff', '#0c1220', '#f1f6ff'], frostcaller: ['#6fa8ff', '#081022', '#dfeaff'] }); Object.assign(SIDES, { skater: 3, hailstone: 6, frostcaller: 6 });
  if (LKUI.NOSE) LKUI.NOSE.kinds.add('skater');
  const E = (g, c, w = .12) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); };
  /* smalle pijl op twee ijzers */
  ART.skater = (g, c) => { for (const m of [-1, 1]) { path(g, [-1.1, .95 * m, .75, .95 * m, 1.05, .7 * m]); E(g, c[2], .12); path(g, [-.2, .4 * m, -.2, .95 * m]); E(g, c[0], .1); } path(g, [1.45, 0, -.6, .55, -1.05, 0, -.6, -.55]); g.closePath(); F(g, c[1]); E(g, c[0]); path(g, [.7, 0, -.3, .2, -.3, -.2]); g.closePath(); F(g, c[2]); };
  /* zeshoek die rolt */
  ART.hailstone = (g, c, p) => { g.save(); g.rotate(p * TAU); poly(g, 6, 1.15, 0); F(g, c[1]); E(g, c[0]); poly(g, 6, .72, TAU / 12); E(g, c[0], .08); poly(g, 6, .3, 0); F(g, c[2]); g.restore(); };
  /* zeshoek met drie losse punten ervoor */
  ART.frostcaller = (g, c, p) => { poly(g, 6, .85, 0, -.2, 0); F(g, c[1]); E(g, c[0]); poly(g, 6, .32, 0, -.2, 0); F(g, c[2]); for (let i = -1; i < 2; i++) { const a = i * .75, d = 1.35 + .1 * S(p * TAU + i); poly(g, 4, .24, a, -.2 + C(a) * d, S(a) * d); F(g, c[1]); E(g, c[0], .1); } };
  /* Cryolith: een zeshoekige kern met een krans van zes platen; wat brak is weg */
  Object.assign(LKUI.bossBody, { cryo(g, c, t, q, ph, e) { const s = e && e.cy, n = s ? s.p : P, open = e && e.wkT > 0;
    poly(g, 6, .95, 0); fill(g, INK); line(g, open ? W : c, .1); poly(g, 6, .55, TAU / 12); line(g, c, .07, .7); poly(g, 6, .26 + .16 * q + (open ? .1 : 0), 0); fill(g, open || q > .4 ? '#ffffff' : c);
    for (let i = 0; i < P; i++) { if (i >= n) continue; const a = i * TAU / P + TAU / 12, d = 1.16 + .06 * S(t * 1.6 + i); path(g, [C(a - .4) * d, S(a - .4) * d, C(a - .3) * (d + .42), S(a - .3) * (d + .42), C(a + .3) * (d + .42), S(a + .3) * (d + .42), C(a + .4) * d, S(a + .4) * d]); g.closePath(); fill(g, '#12303f'); line(g, c, .09); } } });
  POP.glide = (g, f, k, z) => { g.beginPath(); g.moveTo(f.x * z, f.y * z); g.lineTo(f.x2 * z, f.y2 * z); line(g, COL.skater[0], 1.6 * (1 - k) + .3, .4 * (1 - k)); };
  POP.glcall = (g, f, k, z) => { g.beginPath(); g.moveTo(f.x * z, f.y * z); g.lineTo(f.x2 * z, f.y2 * z); g.setLineDash([4, 6]); line(g, COL.frostcaller[0], 1.5, .6 * (1 - k)); g.setLineDash([]); };
  POP.glplate = (g, f, k, z) => { const a = f.i * TAU / P + TAU / 12 + f.a, u = Math.max(18, f.s * z), d = u * (1.35 + 1.5 * (1 - (1 - k) ** 2)), x = f.x * z + C(a) * d, y = f.y * z + S(a) * d; poly(g, 4, u * .42 * (1 - k * .5), a + k * 2, x, y); fill(g, '#12303f', 1 - k); line(g, ICE, 1.6, 1 - k); };
  { const f = OP.show; OP.show = (o, now, at) => {
    if (o.k === 'glide') pop({ k: 'glide', x: o.x, y: o.y, x2: o.x2, y2: o.y2, l: .5 });
    else if (o.k === 'glcall') pop({ k: 'glcall', x: o.x, y: o.y, x2: o.x2, y2: o.y2, l: .5 });
    else if (o.k === 'glplate') pop({ k: 'glplate', x: o.x, y: o.y, i: o.i, s: 5, a: Math.atan2(-o.y, -o.x), l: .6 });
    else if (o.k === 'glopen') { at(o, 13, 6, W, .6, 2); push(o.x, o.y, .7, ICE, 55); if (!LK.quiet && LK.snd) LK.snd('epic'); }
    else if (o.k === 'glform') at(o, 11, 6, ICE, .5, 2);
    else if (o.k === 'glwave') at(o, 12, 6, ICE, .5, 1.6);
    else if (f) f(o, now, at); }; }
})();
