/* VECTOR BASTION - beeld bij de eigenschappen en eigen momenten van de speciale torens (tower-traits.js en de torens zelf). Laden na loom-draw.js, voor smooth.js. Tekent alleen. */
(() => {
  'use strict';
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, OP } = LK, { poly, path, line, fill, pop, POP, push } = BT.d, INK = '#0a0f17', T = OP.TW, out = k => 1 - (1 - k) ** 2;
  const GROUND = {
    /* kogels: korte felle streep met een staart */
    vulcan(g, z, r, o) { const c = OP.T.vulcan.c; if (!o.zb) return; g.beginPath(); for (const q of o.zb) { g.moveTo((q.x - C(q.a) * 7) * z, (q.y - S(q.a) * 7) * z); g.lineTo(q.x * z, q.y * z); } line(g, c, 2.2, .45); g.beginPath(); for (const q of o.zb) { g.moveTo((q.x - C(q.a) * 2.6) * z, (q.y - S(q.a) * 2.6) * z); g.lineTo(q.x * z, q.y * z); } line(g, '#fff0d6', 3.4, .95); },
    /* zuil: eerst vier hoeken op de grond, dan een blok dat omhoog komt en weer zakt */
    monolith(g, z, r, o) { const c = OP.T.monolith.c, K = T.monolith.slab; for (const q of (o.ms || []).slice().sort((a, b) => a.y - b.y)) { if (q.t < 0) continue; const x = q.x * z, y = q.y * z, R = q.r * z * .8;
        if (!q.u) { const k = q.t / K.warn; poly(g, 8, R * (1.5 - .5 * k), TAU / 16, x, y); line(g, c, 1.4, .2 + .5 * k); continue; }
        const u = q.t - K.warn, h = Math.min(1, u / .12) * Math.min(1, (K.up - u) / .35) * R * (q.r > 12 ? 1.5 : .8), w = R * .72, P = i => { const a = TAU / 16 + i * TAU / 8; return [C(a) * w, S(a) * w]; };
        poly(g, 8, R, TAU / 16, x, y); line(g, c, 1, .3); g.beginPath(); for (let i = 0; i <= 4; i++) { const [a, b] = P(i - .0); g[i ? 'lineTo' : 'moveTo'](x + a, y + b); } for (let i = 4; i >= 0; i--) { const [a, b] = P(i); g.lineTo(x + a, y + b - h); } g.closePath(); fill(g, INK, .95); line(g, c, 1.4, .75);
        g.beginPath(); for (let i = 1; i < 4; i++) { const [a, b] = P(i); g.moveTo(x + a, y + b); g.lineTo(x + a, y + b - h); } line(g, c, 1, .45); poly(g, 8, w, TAU / 16, x, y - h); fill(g, INK, 1); line(g, c, 1.8, 1); poly(g, 8, w * .55, TAU / 16, x, y - h); line(g, '#eef4ff', 1.2, .7); } },
    /* spindel: de knoop draait nog even door */
    loom(g, z, r, o, t) { const q = o.lo && o.lo.sp, c = OP.T.loom.c; if (!q) return; const k = Math.min(1, q.t / .3), R = T.loom.spin.r * z * (.6 + .4 * k), x = q.x * z, y = q.y * z; for (const [m, v, a] of [[1, 5, .75], [.62, -7, .6]]) { g.beginPath(); for (let i = 0; i < 6; i++) { const b = t * v + i * TAU / 6; g.moveTo(x + C(b) * R * m, y + S(b) * R * m); g.lineTo(x + C(b + TAU / 3) * R * m, y + S(b + TAU / 3) * R * m); } line(g, c, 1.4, a * k); } poly(g, 6, R * 1.02, t * 5, x, y); line(g, '#f6f0ff', 1.6, .6 * k); }
  };
  LKUI.TWG = GROUND;
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run, o = r && !r.trial && r.op, F = o && GROUND[o.t]; if (!F || LK.ui && LK.ui.scr !== 'battle') return; g.save(); g.lineCap = 'butt'; g.lineJoin = 'miter'; F(g, z, r, o, t); g.globalAlpha = 1; g.restore(); }; }
  /* ---------- MOMENTEN ---------- */
  POP.vsalvo = (g, f, k, z) => { const u = out(k); g.beginPath(); for (let i = 0; i < 6; i++) { const a = f.a + i * TAU / 6, r0 = (12 + 5 * u) * z, r1 = r0 + 5 * z * (1 - k); g.moveTo(C(a) * r0, S(a) * r0); g.lineTo(C(a) * r1, S(a) * r1); } line(g, '#fff0d6', 5 * (1 - k), .8 * (1 - k)); };
  POP.mslab = (g, f, k, z) => { const u = out(k); poly(g, 8, f.r * z * (.8 + .35 * u), TAU / 16, f.x * z, f.y * z); line(g, '#eef4ff', 2.6 * (1 - k) + .3, .8 * (1 - k)); };
  POP.mcall = (g, f, k, z) => { const u = Math.min(1, k * 1.8); g.beginPath(); for (const q of f.to) { const d = Math.hypot(q.x, q.y) || 1, a = Math.min(1, 10 / d), b = a + (1 - a) * u, c = a + (1 - a) * Math.max(0, u - .45); g.moveTo(q.x * c * z, q.y * c * z); g.lineTo(q.x * b * z, q.y * b * z); } line(g, OP.T.monolith.c, 1.6, .55 * (1 - k)); };
  POP.lowhip = (g, f, k, z) => { const X = f.x2 - f.x, Y = f.y2 - f.y, L = Math.hypot(X, Y) || 1, m = 5 * (1 - k); g.beginPath(); g.moveTo(f.x * z, f.y * z); g.quadraticCurveTo((f.x + X * .5 - Y / L * m) * z, (f.y + Y * .5 + X / L * m) * z, f.x2 * z, f.y2 * z); line(g, '#f6f0ff', 2.2 * (1 - k) + .4, .9 * (1 - k)); };
  const LIFE = { vsalvo: .25, mslab: .4, mcall: .45, lowhip: .28 };
  LKUI.TWL = LIFE;
  { const f = OP.show; OP.show = (o, now, at) => { if (LIFE[o.k]) { pop({ ...o, l: LIFE[o.k] }); if (o.k === 'mslab' && o.r > 12) push(o.x, o.y, 1, OP.T.monolith.c, 50); } else if (f) f(o, now, at); }; }
  /* gemeld als hij erbij komt */
  G.listeners.push((t, d) => { if (t === 'trait' && LK.ui && !LK.quiet && !LK.botting) { const q = OP.T[d.t], v = OP.TRAIT[d.t][d.i]; LKUI.loud({ i: 'battle', t: `${q.n}: ${v.n}`, s: v.d, c: q.c }); } });
})();
