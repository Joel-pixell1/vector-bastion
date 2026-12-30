/* VECTOR BASTION - beeld bij howitzer.js: het geraamte, de granaat onderweg en de plek waar hij landt. Laden na rail-draw.js, voor ui.js. */
(() => {
  'use strict';
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP, BT } = LK, { poly, path, line, fill, pop, POP } = BT.d, K = OP.TW.howitzer, COL = OP.T.howitzer.c, HOT = '#ffe9dc', INK = '#0a0f17';
  const st = { a: -TAU / 4, t: 0, kick: 0 }, plate = (g, l, c, w) => { path(g, l); g.closePath(); fill(g, INK, 1); line(g, c, w, 1); };
  /* zware voet met een korte, wijde loop */
  const frame = (g, c, q, a, w, kick) => { for (let i = 0; i < 4; i++) { g.save(); g.rotate(a + TAU / 8 + i * TAU / 4); plate(g, [.98, -.42, 1.4, -.24, 1.4, .24, .98, .42], c, w); g.restore(); }
    g.save(); g.rotate(a); g.translate(-.22 * kick, 0); plate(g, [.7, -.46, 1.62, -.46, 1.62, -.58, 1.92, -.58, 1.92, .58, 1.62, .58, 1.62, .46, .7, .46], c, w); for (let i = 0; i < 3; i++) { const x = .98 + i * .2, on = q * 3 > i + .05; g.beginPath(); g.moveTo(x, -.3); g.lineTo(x, .3); line(g, on ? HOT : c, w * (on ? 1.5 : .8), on ? 1 : .25); } g.restore(); };
  { const f = LKUI.drawTower; LKUI.drawTower = (g, x, y, r, t = 0, hit = 0, id) => { const s = LK.ui && LK.ui.scr, R = G.run, o = id ? null : s === 'battle' ? R && !R.trial ? R.op : null : !LK.ui || s === 'home' ? OP.pick() : null;
    if ((id || o && o.t) === 'howitzer') { const live = o && R && o === R.op, now = performance.now() / 1000, dt = Math.min(.1, Math.max(0, now - st.t)); if (!id) { st.t = now; st.kick = Math.max(0, st.kick - dt * 3); if (live && o.a2 !== undefined) { const u = ((o.a2 - st.a) % TAU + TAU * 1.5) % TAU - Math.PI; st.a += u * Math.min(1, dt * 14); } else st.a = -TAU / 4 + .5 * S(t * .3); }
      g.save(); g.translate(x, y); g.scale(r, r); g.lineJoin = 'miter'; frame(g, hit > .05 ? '#e25d74' : COL, live ? Math.min(1, (o.t2 || 0) / K.every) : .7, id ? -TAU / 8 : st.a, Math.max(.045, 1.5 / r), id ? 0 : st.kick); g.globalAlpha = 1; g.restore(); }
    f(g, x, y, r, t, hit, id); }; }
  /* landingsplek: vier hoeken die sluiten; de granaat zelf is groter als hij hoog zit */
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run, o = r && r.op; if (!o || o.t !== 'howitzer' || r.trial || !o.sh || LK.ui && LK.ui.scr !== 'battle') return;
    g.save(); g.lineCap = 'butt'; g.lineJoin = 'miter'; for (const q of o.sh) { if (q.t < -.3) continue; const k = Math.max(0, Math.min(1, q.t / q.T)), big = !q.x0 && !q.y0, u = q.r * z * (big ? 1.35 - .35 * k : 1), X = q.x * z, Y = q.y * z;
      g.beginPath(); for (let i = 0; i < 4; i++) { const a = TAU / 8 + i * TAU / 4; g.moveTo(X + C(a - .28) * u, Y + S(a - .28) * u); g.lineTo(X + C(a) * u * 1.05, Y + S(a) * u * 1.05); g.lineTo(X + C(a + .28) * u, Y + S(a + .28) * u); } line(g, COL, big ? 2.4 : 1.5, .4 + .5 * k); if (big) { poly(g, 8, q.r * z * k, TAU / 16, X, Y); fill(g, COL, .05 + .07 * k); }
      const h = S(k * Math.PI), x = (q.x0 + (q.x - q.x0) * k) * z, y = (q.y0 + (q.y - q.y0) * k) * z - h * (big ? 5 : 2) * z * .6, v = (q.hv ? 3 : big ? 2.1 : 1.2) * z * (1 + .55 * h), a = Math.atan2(q.y - q.y0, q.x - q.x0); if (k < .06) continue;
      g.save(); g.translate(x, y); g.rotate(a); path(g, [v * 1.2, 0, v * .35, v * .62, -v, v * .62, -v, -v * .62, v * .35, -v * .62]); g.closePath(); fill(g, INK, 1); line(g, COL, 1.6, 1); g.beginPath(); g.moveTo(-v * .35, -v * .5); g.lineTo(-v * .35, v * .5); line(g, HOT, 1.4, .9); g.restore(); }
    g.globalAlpha = 1; g.restore(); }; }
  POP.howz = (g, f, k, z) => { const e = 1 - (1 - k) ** 3, R = f.r * z, x = f.x * z, y = f.y * z; poly(g, 8, R * (.25 + .75 * e), TAU / 16, x, y); fill(g, COL, .16 * (1 - k)); line(g, COL, 2.6 * (1 - k) + .6, .8 * (1 - k)); if (f.r > 9) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2; g.moveTo(x + C(a) * R * .3 * (1 + e), y + S(a) * R * .3 * (1 + e)); g.lineTo(x + C(a) * R * (.4 + .5 * e), y + S(a) * R * (.4 + .5 * e)); } line(g, HOT, 1.4, .7 * (1 - k)); } };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'howz') pop({ k: 'howz', x: o.x, y: o.y, r: o.r, l: .45 }); else if (o.k === 'howgun') st.kick = 1; else if (f) f(o, now, at); }; }
})();
