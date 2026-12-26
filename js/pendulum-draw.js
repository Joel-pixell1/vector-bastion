/* VECTOR BASTION - beeld bij pendulum.js. Laden na monolith-draw.js, voor smooth.js. De arm tekent onder de boss; de baan van de klap alleen in de laatste halve zwaai. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { BT, PN } = LK, { poly, path, line, fill } = BT.d, c0 = '#ffc46b', INK = '#171006', clamp = v => Math.max(0, Math.min(1, v));
  Object.assign(LKUI.bossBody, {
    /* het blok: breed van onderen, met een snijkant naar de toren */
    pend(g, c, t, q) { path(g, [-1.15, .4, -.6, .95, .3, 1.0, .75, .5, .75, -.5, .3, -1.0, -.6, -.95, -1.15, -.4]); g.closePath(); fill(g, INK); line(g, c, .1);
      path(g, [.15, 1.85, .95, 1.25, 1.55 + .1 * q, 0, .95, -1.25, .15, -1.85, .5, -1.05, .85, 0, .5, 1.05]); g.closePath(); fill(g, INK); line(g, c, .1); path(g, [.4, 1.62, 1.0, 1.05, 1.42, 0, 1.0, -1.05, .4, -1.62]); line(g, '#ffffff', .08, .3 + .7 * q);
      for (const m of [-1, 1]) { path(g, [-.8, .3 * m, -.45, .62 * m, .15, .66 * m]); line(g, c, .06, .6); } poly(g, 4, .3 + .14 * q, 0, -.1, 0); fill(g, q > .4 ? '#ffffff' : c); }
  });
  const f0 = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => {
    const e = view.w && r && r.s && r.e.find(e => e.pn && !e.dead);
    if (e) { const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range, s = e.pn, k = Math.max(18, e.sz * z), px = C(s.a) * s.P * z, py = S(s.a) * s.P * z, L = s.L * z, dx = C(s.h), dy = S(s.h), q = e.bs && e.bs.cast ? 1 : 0;
      g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
      /* de baan waarlangs hij nu zwaait */
      const mid = s.a + Math.PI, l = q ? (s.P - PN.near) * z : L; g.beginPath(); g.arc(px, py, l, mid - s.g, mid + s.g); if (q) { g.setLineDash([7, 8]); line(g, '#ff7a5c', 2, .35 + .5 * clamp(e.bs.t / 1.2)); g.setLineDash([]); } else line(g, c0, 1, .14);
      /* arm: twee balken met kruisverbanden */
      const n = Math.max(3, Math.round(L / 17)), b = Math.max(3, k * .2), X = u => px + dx * u, Y = u => py + dy * u; g.beginPath(); for (const m of [-1, 1]) { g.moveTo(X(0) - dy * b * m, Y(0) + dx * b * m); g.lineTo(X(L) - dy * b * m, Y(L) + dx * b * m); } line(g, c0, 1.6, .85);
      g.beginPath(); for (let i = 0; i < n; i++) { const u = i / n * L, v = (i + 1) / n * L, m = i % 2 ? 1 : -1; g.moveTo(X(u) - dy * b * m, Y(u) + dx * b * m); g.lineTo(X(v) + dy * b * m, Y(v) - dx * b * m); } line(g, c0, 1, .4);
      /* draaipunt aan de rand */
      poly(g, 6, k * .62, s.a, px, py); fill(g, INK); line(g, c0, 2, .95); poly(g, 4, k * .26, s.h, px, py); fill(g, '#fff1d6', .95);
      g.globalAlpha = 1; g.restore(); }
    f0(view, r, time, dt, speed);
  };
})();
