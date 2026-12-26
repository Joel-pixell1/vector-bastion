/* VECTOR BASTION - beeld bij loom.js: een weefraam om de toren en de draden tussen de vijanden. Laden na duelist-draw.js, voor smooth.js. */
(() => {
  'use strict';
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP, BT } = LK, { path, poly, line, fill, pop, POP } = BT.d, COL = OP.T.loom.c, HOT = '#f6f0ff', INK = '#100c18';
  /* raam: een zeshoek met zes spoelen, draden kruislings ertussen */
  const frame = (g, c, w, t, lit) => { poly(g, 6, 1.5, t); fill(g, INK, .55); line(g, c, w, .95); g.beginPath(); for (let i = 0; i < 6; i++) { const a = t + i * TAU / 6, b = a + TAU / 3; g.moveTo(C(a) * 1.5, S(a) * 1.5); g.lineTo(C(b) * 1.5, S(b) * 1.5); } line(g, c, w * .6, .55); for (let i = 0; i < 6; i++) { const a = t + i * TAU / 6; g.save(); g.rotate(a); g.translate(1.5, 0); path(g, [-.2, -.16, .22, -.24, .22, .24, -.2, .16]); g.closePath(); fill(g, INK, 1); line(g, i < lit ? HOT : c, w, 1); g.restore(); } };
  { const f = LKUI.drawTower; LKUI.drawTower = (g, x, y, r, t = 0, hit = 0, id) => { const s = LK.ui && LK.ui.scr, R = G.run, o = id ? null : s === 'battle' ? R && !R.trial ? R.op : null : !LK.ui || s === 'home' ? OP.pick() : null;
    if ((id || o && o.t) === 'loom') { const live = o && R && o === R.op && o.lo; g.save(); g.translate(x, y); g.scale(r, r); g.lineJoin = 'miter'; frame(g, hit > .05 ? '#e25d74' : COL, Math.max(.045, 1.5 / r), id ? 0 : t * .15, live ? Math.ceil(live.l.length / OP.TW.loom.num(R) * 6) : 0); g.globalAlpha = 1; g.restore(); }
    f(g, x, y, r, t, hit, id); }; }
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { f(view, r, time, dt, speed); const o = view.w && r && r.s && !r.trial && r.op && r.op.t === 'loom' && r.op.lo; if (!o) return; const l = o.l.filter(e => !e.dead).sort((a, b) => a.a - b.a); if (!l.length) return;
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range, n = l.length, k = Math.max(0, o.p || 0) / .3;
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    /* een draad van de toren naar de dichtste, en verder van vijand naar vijand */
    const m = l.reduce((p, e) => e.d < p.d ? e : p), T = 1.5 * 8 * z * .5; g.beginPath(); g.moveTo(C(m.a) * T, S(m.a) * T); g.lineTo(m.x * z, m.y * z); line(g, COL, 1.2, .5);
    if (n > 1) { const go = () => { g.beginPath(); l.forEach((e, i) => g[i ? 'lineTo' : 'moveTo'](e.x * z, e.y * z)); if (n > 2) g.closePath(); }; go(); line(g, COL, 4, .1 + .12 * k); go(); line(g, k > .5 ? HOT : COL, 1.4 + .8 * k, .6 + .3 * k); }
    for (const e of l) { const q = Math.max(6, e.sz * z * .62 + 3); poly(g, 6, q, time * .6, e.x * z, e.y * z); line(g, COL, 1.3, .75); }
    g.globalAlpha = 1; g.restore(); }; }
  POP.lolink = (g, f, k, z) => { poly(g, 6, (2 + 5 * (1 - k)) * z, k, f.x * z, f.y * z); line(g, f.c, 1.6, .8 * (1 - k)); };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'lolink') pop({ k: 'lolink', x: o.x, y: o.y, c: COL, l: .3 }); else if (o.k === 'lopulse') return; else if (f) f(o, now, at); }; }
})();
