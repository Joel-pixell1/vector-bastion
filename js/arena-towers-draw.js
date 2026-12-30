/* VECTOR BASTION - beeld bij arena-towers.js: de Refractor. Laden na tower-traits-draw.js en arenas-far-draw.js. Tekent alleen. */
(() => {
  'use strict';
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP, BT, AN } = LK, { poly, path, line, fill, pop, POP } = BT.d, INK = '#0b0914', Q = AN.CR, K = OP.TW.refractor;
  /* kristal: hoge ruit met een facetlijn, punt naar buiten */
  const gem = (g, x, y, a, s, c, w, on) => { g.save(); g.translate(x, y); g.rotate(a); path(g, [1.35 * s, 0, 0, .72 * s, -1.05 * s, 0, 0, -.72 * s]); g.closePath(); fill(g, INK, 1); fill(g, c, .12 + .3 * on); line(g, c, w, 1); path(g, [1.35 * s, 0, .1 * s, 0, 0, .72 * s]); line(g, c, w * .6, .6); path(g, [.1 * s, 0, 0, -.72 * s]); line(g, c, w * .6, .6); g.restore(); };
  { const f = LKUI.drawTower; LKUI.drawTower = (g, x, y, r, t = 0, hit = 0, id) => { const s = LK.ui && LK.ui.scr, R = G.run, o = id ? null : s === 'battle' ? R && !R.trial ? R.op : null : !LK.ui || s === 'home' ? OP.pick() : null;
    if ((id || o && o.t) === 'refractor') { const live = o && R && o === R.op, c = hit > .05 ? '#e25d74' : OP.T.refractor.c, w = Math.max(.045, 1.5 / r), k = live ? Math.min(1, (o.t2 || 0) / K.every) : 1; g.save(); g.translate(x, y); g.scale(r, r); g.lineJoin = 'miter';
      const n = (o ? o.f | 0 : OP.form('refractor')) === 1 ? K.big : K.n; poly(g, n, 1.42, -TAU / 4); fill(g, INK, .5); line(g, c, w, .9); poly(g, n, 1.42 * (.72 + .28 * k), -TAU / 4 + TAU / 2 / n); line(g, c, w * .7, .25 + .5 * k);
      if (!live) { const l = AN.crystals(); for (let i = 0; i < n; i++) { const a = -TAU / 4 + i * TAU / n; gem(g, C(a) * 1.5, S(a) * 1.5, a, .24, Q[l[i]].c, w, 1); } }
      g.globalAlpha = 1; g.restore(); }
    f(g, x, y, r, t, hit, id); }; }
  LKUI.TWG.refractor = (g, z, r, o, t) => { if (!o.cr || o.ra === undefined) return; const n = o.f === 1 ? K.big : K.n, R = r.s.range, p = K.route(R, n, o.f | 0, o.ra), k = Math.min(1, (o.t2 || 0) / K.every), glow = Math.min(K.glow.max, Math.floor((o.rg || 0) / K.glow.per)) / K.glow.max;
    g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * z, y * z)); g.setLineDash([4, 7]); line(g, OP.T.refractor.c, 1.1, .14 + .2 * k); g.setLineDash([]);
    for (const q of o.ri || []) { g.beginPath(); q.p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * z, y * z)); line(g, OP.T.refractor.c, 2.2, .4 * (1 - q.t / K.image.t)); }
    for (let i = 0; i < n; i++) { const [x, y] = K.spot(R, n, i, o.ra); gem(g, x * z, y * z, o.ra + i * TAU / n, Math.max(6, 2.7 * z), Q[o.cr[i]].c, 1.6, .3 * k + .7 * glow); }
    for (const e of r.e) if (e.rfT > 0 && !e.dead) { const u = (t * 1.6 + e.id * .3) % 1; poly(g, 3, 4 * (1 - u) + 1, -TAU / 4, e.x * z, e.y * z - 5 - 8 * u); fill(g, Q.amber.c, .9 * (1 - u)); } };
  /* de straal loopt langs zijn route en krijgt van elk kristal zijn kleur */
  const T = LKUI.TWL; T.atbeam = .55; T.atshot = .3;
  POP.atbeam = (g, f, k, z) => { const n = f.p.length - 1, h = Math.min(n, k * 2.2 * n); for (let i = 0; i < n && i < h; i++) { const [a, b] = f.p[i], [x, y] = f.p[i + 1], u = Math.min(1, h - i), c = i ? Q[f.cr[i - 1]].c : '#ffffff'; g.beginPath(); g.moveTo(a * z, b * z); g.lineTo((a + (x - a) * u) * z, (b + (y - b) * u) * z); line(g, c, f.full ? 9 : 6, .22 * (1 - k)); line(g, c, 2.6 * (1 - k) + .5, 1 - k * k); line(g, '#ffffff', 1, .7 * (1 - k)); } };
  POP.atshot = (g, f, k, z) => { g.beginPath(); g.moveTo(f.x * z, f.y * z); g.lineTo(f.x2 * z, f.y2 * z); line(g, f.c, (f.w || 1) * 2 * (1 - k) + .3, .9 * (1 - k)); };
})();
