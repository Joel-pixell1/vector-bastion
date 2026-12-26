/* VECTOR BASTION - beeld bij serpent.js. Laden na gate-draw.js, voor ui.js. De ruggengraat tekent onder de platen, de mikstraal alleen tijdens het mikken. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { BT, SR } = LK, { ART, COL, SIDES, POP, poly, path, line, fill, pop, push } = BT.d, c0 = '#6ff0a2', INK = '#08140d', clamp = v => Math.max(0, Math.min(1, v));
  COL.coil = [c0, INK, '#e2ffee']; SIDES.coil = 6;
  /* plate: zeshoek met een punt naar voren en twee vinnen */
  ART.coil = (g, c) => { for (const m of [-1, 1]) { path(g, [.35, .7 * m, -.35, 1.45 * m, -.75, .75 * m]); g.closePath(); fill(g, c[1]); line(g, c[0], .1); } path(g, [1, 0, .5, .82, -.7, .82, -.95, 0, -.7, -.82, .5, -.82]); g.closePath(); fill(g, c[1]); line(g, c[0], .13); path(g, [.45, 0, 0, .42, -.4, 0, 0, -.42]); g.closePath(); fill(g, c[2]); };
  Object.assign(LKUI.bossBody, {
    /* kop: twee kaken die opengaan bij het mikken */
    serp(g, c, t, q) { const o = .1 + .32 * q; for (const m of [-1, 1]) { g.save(); g.rotate(o * m); path(g, [1.75, .12 * m, .8, .95 * m, -.5, 1.15 * m, -1.05, .6 * m, -.7, .08 * m]); g.closePath(); fill(g, INK); line(g, c, .1); path(g, [1.45, .16 * m, 1.05, .5 * m, .95, .12 * m]); g.closePath(); fill(g, '#ffffff'); path(g, [-.55, 1.12 * m, -1.25, 1.55 * m, -1.0, .75 * m]); line(g, c, .09); g.restore(); poly(g, 4, .2 + .06 * q, 0, .12, .5 * m); fill(g, q > .5 ? '#ffffff' : '#ffe27a'); } poly(g, 4, .3 + .16 * q, t * 2, .55 * q, 0); fill(g, c); }
  });
  POP.coilx = (g, f, k, z) => { const u = k * 1.6 - f.n * .07; if (u <= 0 || u >= 1) return; poly(g, 6, (2 + 6 * u) * z, u, f.x * z, f.y * z); line(g, c0, 2, 1 - u); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + f.x, r = (1.5 + 7 * u) * z; path(g, [f.x * z + C(a) * r, f.y * z + S(a) * r, f.x * z + C(a) * r * 1.35, f.y * z + S(a) * r * 1.35]); line(g, '#e2ffee', 2, 1 - u); } };
  /* schaafplek op de rand van de toren */
  POP.coilh = (g, f, k, z) => { const u = f.a + TAU / 4, l = (1.5 + 2.5 * k) * z; path(g, [f.x * z - C(u) * l, f.y * z - S(u) * l, f.x * z + C(u) * l, f.y * z + S(u) * l]); line(g, '#e2ffee', 2.6, 1 - k); };
  const f0 = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => {
    for (let i = BT.fx.length - 1; i >= 0; i--) { const f = BT.fx[i]; if (f.k === 'coilh') { BT.fx.splice(i, 1); pop({ ...f, l: .3 }); } else if (f.k === 'coilx') { BT.fx.splice(i, 1); pop({ ...f, l: .8 }); if (!f.n) push(f.x, f.y, .7, c0, 45); } }
    const e = view.w && r && r.s && r.e.find(e => e.sr && !e.dead);
    if (e) { const { g, w, h, d } = view, R = Math.min(w, h) * .43, z = R / r.s.range, s = e.sr; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'round'; g.lineCap = 'butt';
      const n = Math.min(s.p.length, Math.ceil((s.l.length ? s.l[s.l.length - 1].u : 0) / SR.step) + 1); if (n > 1) { g.beginPath(); g.moveTo(e.x * z, e.y * z); for (let i = 1; i < n; i += 2) g.lineTo(s.p[i][0] * z, s.p[i][1] * z); line(g, c0, .5 * z, .5); }
      if (s.m === 'aim' && e.bs.cast) { const q = clamp(e.bs.t / BT.BK.tell), l = R * 1.15; g.beginPath(); for (const m of [-1, 1]) { const u = m * e.sz * z * .55 * (1.4 - .5 * q); g.moveTo(e.x * z - S(s.h) * u, e.y * z + C(s.h) * u); g.lineTo(e.x * z + C(s.h) * l - S(s.h) * u, e.y * z + S(s.h) * l + C(s.h) * u); } g.setLineDash([6, 8]); g.lineDashOffset = -time * 60; line(g, c0, 1.4, .2 + .5 * q); g.setLineDash([]); }
      g.globalAlpha = 1; g.restore(); }
    f0(view, r, time, dt, speed);
  };
})();
