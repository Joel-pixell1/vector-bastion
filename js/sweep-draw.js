/* VECTOR BASTION - beeld bij sweep.js: twee stralen met een korte waaier erachter. Laden na tetra-draw.js, voor smooth.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, SW, OP } = LK, { line, fill, poly, pop } = LK.BT.d, c = OP.B.sweep.c, W = '#ffeaf8';
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run; if (!r || !r.s || SW.at(r, 0) === null || LK.ui && LK.ui.scr !== 'battle') return; const k = 1 - r.cbT / r.cbD, al = Math.min(1, k * 10, (1 - k) * 8);
    g.save(); g.lineCap = 'butt'; for (let i = 0; i < SW.K.n; i++) { const a = SW.at(r, i), n = 6, w = .5 * Math.min(1, k * 6); for (let j = 0; j < n; j++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, a - w * (j + 1) / n, a - w * j / n); g.closePath(); fill(g, c, .13 * (1 - j / n) * al); }
      g.beginPath(); g.moveTo(C(a) * R * .13, S(a) * R * .13); g.lineTo(C(a) * R, S(a) * R); line(g, c, 5, .3 * al); g.beginPath(); g.moveTo(C(a) * R * .13, S(a) * R * .13); g.lineTo(C(a) * R, S(a) * R); line(g, W, 1.8, .9 * al); poly(g, 4, 5, a, C(a) * R, S(a) * R); fill(g, W, .9 * al); }
    g.globalAlpha = 1; g.restore(); }; }
  { const f = G.fx; G.fx = (t, a, ...x) => { if (t !== 'sweep') return f && f(t, a, ...x); if (!LK.botting && LK.ui && LK.ui.scr === 'battle') pop({ k: 'ring', x: a.x, y: a.y, r: 4, n: 4, c, l: .25, w: 1.6 }); }; }
})();
