/* VECTOR BASTION - beeld bij weak-points.js. Laden na rampart-draw.js, voor ui.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT } = LK, { ART, COL, SIDES, poly, path, line, fill } = BT.d, c = '#8dffb8';
  COL.weak = [c, '#0a1a12', '#eafff2']; SIDES.weak = 4;
  /* open kern tussen vier haken */
  ART.weak = (g, q, p) => { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8; path(g, [C(a - .5) * 1.45, S(a - .5) * 1.45, C(a) * 1.75, S(a) * 1.75, C(a + .5) * 1.45, S(a + .5) * 1.45]); g.strokeStyle = q[0]; g.lineWidth = .14; g.stroke(); } poly(g, 4, 1, 0); g.fillStyle = q[1]; g.fill(); g.strokeStyle = q[0]; g.lineWidth = .16; g.stroke(); poly(g, 4, .42 + .16 * S(p * TAU * 2), 0); g.fillStyle = q[2]; g.fill(); };
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed) => {
    f0(view, r, time, dt, speed); if (!view.w || !r || !r.s) return; let any = 0; for (const e of r.e) if (!e.dead && (e.k === 'weak' || e.wkT > 0)) { any = 1; break; } if (!any) return;
    const { g, w, h, d } = view, R = Math.min(w, h) * .43, z = R / r.s.range; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    for (const e of r.e) { if (e.dead) continue; const x = e.x * z, y = e.y * z;
      if (e.k === 'weak') { const q = Math.max(14, e.sz * z * 1.9), on = r.tgt === e; g.beginPath(); g.arc(x, y, q, -TAU / 4, -TAU / 4 + TAU * (e.left === undefined ? 1 : e.left)); line(g, on ? '#ffffff' : c, 2.2, .9);
        /* aangewezen door vier pijltjes, tot je hem hebt aangeklikt */
        if (!on) { const k = q + 5 + 3 * S(time * 5); g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * TAU / 4, X = x + C(a) * k, Y = y + S(a) * k; g.moveTo(X + C(a + .6) * 7, Y + S(a + .6) * 7); g.lineTo(X, Y); g.lineTo(X + C(a - .6) * 7, Y + S(a - .6) * 7); } line(g, c, 1.6, .8); } }
      else if (e.wkT > 0) { const q = Math.max(34, e.sz * z * (e.ti ? 1.5 : 2.35)), k = e.wkT / e.wkD; for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + time * 1.4; g.beginPath(); g.arc(x, y, q, a, a + 1.5 * k + .1); line(g, c, 2.4, .85); } poly(g, 6, q * 1.18, -time * .5, x, y); line(g, c, 1, .3); } }
    g.globalAlpha = 1; g.restore();
  };
})();
