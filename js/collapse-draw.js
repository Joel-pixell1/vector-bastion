/* VECTOR BASTION - beeld bij collapse.js: het veld buiten de ring is iets roder, de ring zelf bestaat uit platen met pijltjes naar binnen. Laden na countdown-draw.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP, CO } = LK, { path, line, fill, pop } = LK.BT.d, c0 = '#ff7a9c', W = '#ffe3ea', N = 24; let sh = 1, warn = 0;
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run; if (!CO.on(r) || r.op.clp === undefined || LK.ui && LK.ui.scr !== 'battle') return;
    const p = Math.max(0, r.op.clp); sh = Math.abs(sh - p) > .5 ? p : sh + (p - sh) * Math.min(1, dt * 6); const q = (CO.K.in + sh * (r.s.range - CO.K.in)) * z, hot = p < .15, k = r.op.clk || 0, o = Math.max(R * 1.6, Math.hypot(view.w, view.h) / 2);
    g.save(); g.lineCap = 'butt'; g.beginPath(); g.arc(0, 0, o, 0, TAU); g.arc(0, 0, q, 0, TAU, true); fill(g, '#ff3d6a', .05 + (hot ? .035 : 0));
    const turn = t * .05, w = Math.max(3, R * .018); g.beginPath(); for (let i = 0; i < N; i++) { const a = turn + i / N * TAU, b = a + TAU / N * .82; g.moveTo(C(a) * q, S(a) * q); g.arc(0, 0, q, a, b); g.lineTo(C(b) * (q + w), S(b) * (q + w)); g.arc(0, 0, q + w, b, a, true); g.closePath(); } fill(g, k > .3 ? W : c0, .16 + .2 * k); line(g, k > .5 ? W : c0, hot ? 2 : 1.4, hot ? .75 + .2 * S(t * 6) : .75);
    /* pijltjes: naar binnen, en bij een duw even naar buiten */
    g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + TAU / 16, u = q + w + 9 + (k > .2 ? 5 * k : 4 * (1 - (t * .7) % 1)), h = 5, m = k > .2 ? -1 : 1; g.moveTo(C(a) * (u + h * m) - S(a) * h, S(a) * (u + h * m) + C(a) * h); g.lineTo(C(a) * u, S(a) * u); g.lineTo(C(a) * (u + h * m) + S(a) * h, S(a) * (u + h * m) - C(a) * h); } line(g, k > .2 ? W : c0, 1.6, .6);
    g.globalAlpha = 1; g.restore(); if (warn > 0) warn -= dt; }; }
  { const f = G.fx; G.fx = (t, a, ...x) => { if (t !== 'field') return f && f(t, a, ...x); if (LK.botting || !LK.ui || LK.ui.scr !== 'battle') return; pop({ k: 'ring', x: 0, y: 0, r: 13, n: 24, c: c0, l: .4, w: 2 }); if (warn <= 0) { warn = 12; LKUI.bigNote('The field has reached you', 'Destroy enemies to push it back.', c0); } }; }
})();
