/* VECTOR BASTION - beeld bij sickle.js: het geraamte met de messen, de baan en het mes onderweg. Laden na howitzer-draw.js, voor ui.js. */
(() => {
  'use strict';
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP, BT } = LK, { path, line, fill, pop, POP } = BT.d, K = OP.TW.sickle, COL = OP.T.sickle.c, HOT = '#e6fff7', INK = '#0a0f17';
  const st = { a: 0, t: 0 }, shape = (g, l, c, w) => { path(g, l); g.closePath(); fill(g, INK, 1); line(g, c, w, 1); };
  /* hoekige sikkel, punt naar +x */
  const blade = (g, v, c, w) => { shape(g, [1.15 * v, .1 * v, .5 * v, -.75 * v, -.45 * v, -.85 * v, -1.05 * v, -.2 * v, -.4 * v, -.35 * v, .25 * v, -.2 * v], c, w); path(g, [.95 * v, -.08 * v, .4 * v, -.62 * v, -.4 * v, -.7 * v]); line(g, HOT, w * .7, .8); };
  const frame = (g, c, q, a, w) => { for (let i = 0; i < 3; i++) { g.save(); g.rotate(a + i * TAU / 3); shape(g, [.98, -.3, 1.2, -.42, 1.2, .42, .98, .3], c, w); g.translate(1.5, 0); g.rotate(TAU / 4); g.globalAlpha = i ? .75 : .25 + .75 * q; blade(g, .52, c, w); g.globalAlpha = 1; g.restore(); } };
  { const f = LKUI.drawTower; LKUI.drawTower = (g, x, y, r, t = 0, hit = 0, id) => { const s = LK.ui && LK.ui.scr, R = G.run, o = id ? null : s === 'battle' ? R && !R.trial ? R.op : null : !LK.ui || s === 'home' ? OP.pick() : null;
    if ((id || o && o.t) === 'sickle') { const live = o && R && o === R.op, now = performance.now() / 1000, dt = Math.min(.1, Math.max(0, now - st.t)); if (!id) { st.t = now; if (live && o.a2 !== undefined) { const u = ((o.a2 - st.a) % TAU + TAU * 1.5) % TAU - Math.PI; st.a += u * Math.min(1, dt * 10); } else st.a += dt * .25; }
      g.save(); g.translate(x, y); g.scale(r, r); g.lineJoin = 'miter'; frame(g, hit > .05 ? '#e25d74' : COL, live ? Math.min(1, (o.t2 || 0) / K.every) : 1, id ? -TAU / 4 : st.a, Math.max(.045, 1.5 / r)); g.globalAlpha = 1; g.restore(); }
    f(g, x, y, r, t, hit, id); }; }
  /* de baan als dunne streepjes, een kort spoor en het draaiende mes */
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run, o = r && r.op; if (!o || o.t !== 'sickle' || r.trial || !o.bl || LK.ui && LK.ui.scr !== 'battle') return;
    g.save(); g.lineCap = 'butt'; g.lineJoin = 'miter'; for (const q of o.bl) { const k = Math.min(1, q.t / K.fly); g.beginPath(); for (let i = 0; i <= 30; i++) { const p = K.at(q, i / 30); i ? g.lineTo(p.x * z, p.y * z) : g.moveTo(p.x * z, p.y * z); } g.setLineDash([3, 7]); line(g, COL, 1.2, .3); g.setLineDash([]);
      g.beginPath(); for (let i = 0; i <= 8; i++) { const p = K.at(q, Math.max(0, k - .1 * (1 - i / 8))); i ? g.lineTo(p.x * z, p.y * z) : g.moveTo(p.x * z, p.y * z); } line(g, COL, 4, .28);
      const p = K.at(q, k); g.save(); g.translate(p.x * z, p.y * z); g.rotate(q.dir * t * 11); blade(g, Math.max(9, K.r * z * (.9 + .25 * (q.m - 1))), q.m > 1.2 ? HOT : COL, 1.8); g.restore(); }
    g.globalAlpha = 1; g.restore(); }; }
  POP.sick = (g, f, k, z) => { const L = 5 * z * (.5 + k), x = f.x * z, y = f.y * z; g.beginPath(); g.moveTo(x - C(f.a) * L, y - S(f.a) * L); g.lineTo(x + C(f.a) * L, y + S(f.a) * L); line(g, HOT, 2 * (1 - k) + .3, .7 * (1 - k)); };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'sick') pop({ k: 'sick', x: o.x, y: o.y, a: o.a, l: .25 }); else if (f) f(o, now, at); }; }
})();
