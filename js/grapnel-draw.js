/* VECTOR BASTION - beeld bij grapnel.js: het geraamte met de trommel, de ketting en de haak. Laden na perimeter-draw.js, voor smooth.js. */
(() => {
  'use strict';
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP, BT } = LK, { path, poly, line, fill, pop, POP } = BT.d, K = OP.TW.grapnel, COL = OP.T.grapnel.c, HOT = '#fff0f3', INK = '#160d10', st = { a: 0, t: 0 };
  const shape = (g, l, c, w) => { path(g, l); g.closePath(); fill(g, INK, 1); line(g, c, w, 1); };
  /* klauw met drie vingers, opening naar +x; o = hoe ver open */
  const claw = (g, v, o, c, w) => { for (const m of [-1, 1]) { g.save(); g.rotate(m * (.15 + .55 * o)); shape(g, [-.1 * v, .15 * m * v, .35 * v, .75 * m * v, 1.15 * v, .5 * m * v, .75 * v, .42 * m * v, .3 * v, .1 * m * v], c, w); g.restore(); } poly(g, 6, .42 * v, 0, -.1 * v, 0); fill(g, INK, 1); line(g, c, w, 1); poly(g, 4, .16 * v, 0, -.1 * v, 0); fill(g, HOT, .95); };
  /* trommel in twee helften en een arm waar de haak in rust */
  const frame = (g, c, a, w, home, open) => { g.save(); g.rotate(a); for (const m of [-1, 1]) { shape(g, [-.9, .55 * m, -.35, 1.12 * m, .55, 1.12 * m, .98, .62 * m, 1.35, .5 * m, 1.35, .26 * m, .9, .3 * m, .42, .88 * m, -.28, .88 * m, -.68, .44 * m], c, w); } g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(-1.05 - i * .0, -.36 + i * .24); g.lineTo(-1.28, -.36 + i * .24); } line(g, c, w, .8); if (home) { g.translate(1.55, 0); claw(g, .42, open, c, w); } g.restore(); };
  { const f = LKUI.drawTower; LKUI.drawTower = (g, x, y, r, t = 0, hit = 0, id) => { const s = LK.ui && LK.ui.scr, R = G.run, o = id ? null : s === 'battle' ? R && !R.trial ? R.op : null : !LK.ui || s === 'home' ? OP.pick() : null;
    if ((id || o && o.t) === 'grapnel') { const live = o && R && o === R.op, now = performance.now() / 1000, dt = Math.min(.1, Math.max(0, now - st.t)), q = live && o.gp; if (!id) { st.t = now; if (q && (q.x || q.y)) { const to = Math.atan2(q.y, q.x), u = ((to - st.a) % TAU + TAU * 1.5) % TAU - Math.PI; st.a += u * Math.min(1, dt * 22); } else st.a += dt * .3; }
      g.save(); g.translate(x, y); g.scale(r, r); g.lineJoin = 'miter'; frame(g, hit > .05 ? '#e25d74' : COL, id ? -TAU / 8 : st.a, Math.max(.045, 1.5 / r), !q, live ? Math.min(1, (o.t2 || 0) / K.every) : .5); g.globalAlpha = 1; g.restore(); }
    f(g, x, y, r, t, hit, id); }; }
  const trail = [];
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { f(view, r, time, dt, speed); if (!view.w || !r || !r.s || r.trial || !r.op || r.op.t !== 'grapnel') return; const q = r.op.gp; if (!q || !(q.x || q.y)) { trail.length = 0; return; }
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range, x = q.x * z, y = q.y * z, D = Math.hypot(x, y), a = Math.atan2(y, x), v = Math.max(8, K.r * z * .8), T0 = Math.max(16, D * .02);
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    /* zwaai: een smalle baan achter de haak */
    if (q.s === 1) { trail.push([x, y]); if (trail.length > 14) trail.shift(); if (trail.length > 2) for (let i = 1; i < trail.length; i++) { g.beginPath(); g.moveTo(...trail[i - 1]); g.lineTo(...trail[i]); line(g, COL, v * .9 * i / trail.length, .05 + .13 * i / trail.length); } } else trail.length = 0;
    /* ketting: schakels, om en om open en dicht; bij het zwaaien buigt hij iets door */
    g.save(); g.rotate(a); const n = Math.max(1, Math.round((D - T0) / 11)), bow = q.s === 1 ? -q.dir * Math.min(16, D * .1) * S(Math.PI * Math.min(1, q.t / K.swing)) : 0, P = i => { const k = i / n; return [T0 + (D - T0) * k, bow * S(Math.PI * k)]; };
    if (D > T0) { g.beginPath(); for (let i = 0; i < n; i++) { const [x1, y1] = P(i), [x2, y2] = P(i + 1), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, b = i & 1 ? 0 : 2.6, nx = -dy / L * b, ny = dx / L * b; if (b) { g.moveTo(x1 + nx, y1 + ny); g.lineTo(x2 + nx, y2 + ny); g.lineTo(x2 - nx, y2 - ny); g.lineTo(x1 - nx, y1 - ny); g.closePath(); } else { g.moveTo(x1, y1); g.lineTo(x2, y2); } } line(g, COL, 1.5, .85); }
    g.restore(); g.translate(x, y); g.rotate(a); if (q.s === 1 && q.e.dead) { poly(g, 5, Math.max(6, (q.sz || 2) * z * .8), time * 3, v * .55, 0); fill(g, INK, .9); line(g, '#a9a0a6', 1.4, .8); } claw(g, v, q.s === 1 ? .15 : .9, COL, 1.8); g.globalAlpha = 1; g.restore(); }; }
  POP.gphit = (g, f, k, z) => { const u = 1 - (1 - k) ** 2, x = f.x * z, y = f.y * z, n = f.b ? 3 : 2; g.beginPath(); for (const m of [-1, 0, 1].slice(0, n)) { const a = f.a + (n === 2 ? m + .5 : m) * .7, r0 = (3 + 5 * u) * z, r1 = r0 + 4 * z * (1 - k); g.moveTo(x + C(a) * r0, y + S(a) * r0); g.lineTo(x + C(a) * r1, y + S(a) * r1); } line(g, HOT, 2.2 * (1 - k) + .3, .8 * (1 - k)); if (f.b) { poly(g, 6, (4 + 7 * u) * z, 0, x, y); line(g, COL, 2 * (1 - k) + .3, .7 * (1 - k)); } };
  POP.gpslam = (g, f, k, z) => { const u = 1 - (1 - k) ** 2; poly(g, 8, f.r * z * (.35 + .65 * u), TAU / 16, f.x * z, f.y * z); fill(g, COL, .1 * (1 - k)); line(g, HOT, 2.4 * (1 - k) + .3, .8 * (1 - k)); };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'gphit') pop({ k: o.k, x: o.x, y: o.y, a: o.a, b: o.b, l: o.b ? .45 : .3 }); else if (o.k === 'gpslam') { pop({ k: o.k, x: o.x, y: o.y, r: o.r, l: .5 }); BT.d.push(o.x, o.y, .35, COL, 26); } else if (f) f(o, now, at); }; }
})();
