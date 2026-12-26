/* VECTOR BASTION - beeld bij monolith.js: acht platen die er een voor een bij komen, daarboven een kroon. Laden na dreadnought-draw.js, voor smooth.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP, BT } = LK, { path, poly, line, fill, pop, POP } = BT.d, K = OP.TW.monolith, COL = OP.T.monolith.c, HOT = '#eef4ff', INK = '#0a0f1a', N = K.n, up = new Array(N + 1).fill(0);
  /* volgorde: tegenover elkaar, zodat hij altijd in evenwicht staat */
  const ORD = [0, 4, 2, 6, 1, 5, 3, 7];
  /* breed bastion met een platte buitenkant; acht samen sluiten tot een achthoek */
  const slab = (g, a, k, c, w, lit) => { const o = 1.13 + .45 * (1 - k); g.save(); g.rotate(a); g.translate(o - 1.13, 0); path(g, [1.13, -.41, 1.6, -.59, 1.6, .59, 1.13, .41]); g.closePath(); fill(g, INK, k); line(g, c, w, k); g.beginPath(); g.moveTo(1.46, -.42); g.lineTo(1.46, .42); line(g, lit ? HOT : c, w * 1.7, k * (lit ? .95 : .7)); g.beginPath(); for (const m of [-.16, .16]) { g.moveTo(1.17, m); g.lineTo(1.34, m * 1.25); } line(g, c, w * .8, k * .6); g.restore(); };
  { const f = LKUI.drawTower; LKUI.drawTower = (g, x, y, r, t = 0, hit = 0, id) => { const s = LK.ui && LK.ui.scr, R = G.run, o = id ? null : s === 'battle' ? R && !R.trial ? R.op : null : !LK.ui || s === 'home' ? OP.pick() : null;
    if ((id || o && o.t) === 'monolith') { const live = o && R && o === R.op, n = live ? o.mn || 0 : N, c = hit > .05 ? '#e25d74' : COL, w = Math.max(.045, 1.5 / r), full = n >= N; g.save(); g.translate(x, y); g.scale(r, r); g.lineJoin = 'miter'; g.rotate(id ? 0 : t * .04);
      /* voetstuk: de lege plekken blijven zichtbaar als dunne lijn */
      poly(g, 8, 1.2, TAU / 16); line(g, c, w * .7, .4);
      for (let i = 0; i < N; i++) { const a = ORD[i] * TAU / N, on = i < n; if (id || !live) up[i] = on ? 1 : 0; else up[i] += ((on ? 1 : 0) - up[i]) * .09; if (up[i] > .02) slab(g, a, id ? on ? 1 : 0 : up[i], c, w, full); }
      if (full && !id) { g.save(); g.rotate(TAU / 16 - t * .1); g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * TAU / 4, R = 1.98; g.moveTo(C(a - .34) * R, S(a - .34) * R); g.lineTo(C(a) * R * 1.05, S(a) * R * 1.05); g.lineTo(C(a + .34) * R, S(a + .34) * R); } line(g, HOT, w * 1.2, .7 + .2 * S(t * 2)); g.restore(); }
      g.globalAlpha = 1; g.restore(); }
    f(g, x, y, r, t, hit, id); }; }
  POP.mono = (g, f, k, z) => { const e = 1 - (1 - k) ** 2, R = f.r * z * (.2 + .8 * e); poly(g, 8, R, TAU / 16); line(g, COL, 3 * (1 - k) + .4, .6 * (1 - k)); poly(g, 8, R * .88, TAU / 16); line(g, HOT, 1, .35 * (1 - k)); };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'mono') pop({ k: 'mono', x: 0, y: 0, r: o.r, l: .7 }); else if (f) f(o, now, at); }; }
})();
