/* VECTOR BASTION - beeld bij special-waves-more.js. Laden meteen na special-waves-draw.js. Alleen dunne merktekens. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { SV, G } = LK, { poly, line, fill } = LK.BT.d, M = LKUI.waveMark;
  /* boogje in de draairichting */
  M.spiral = (g, e, x, y, q, c) => { const s = (G.run && G.run.sv && G.run.sv.dir) || 1, R = Math.hypot(x, y), a = Math.atan2(y, x), w = q * 2.6 / Math.max(20, R), b = a - s * (q * 1.5 / Math.max(20, R)); g.beginPath(); g.arc(0, 0, R, b, b - s * w, s > 0); line(g, c, 1.6, .7); g.beginPath(); g.arc(0, 0, R + q * .7, b, b - s * w * .6, s > 0); line(g, c, 1.2, .4); };
  /* tweede omtrek, iets verschoven */
  M.echo = (g, e, x, y, q, c, t) => { const o = q * (.55 + .2 * S(t * 3 + e.id)); poly(g, 4, q * 1.35, TAU / 8, x + C(e.a) * o, y + S(e.a) * o); line(g, c, 1.3, .55); };
  /* hoefijzer, en een dunne lijn naar de kern van het groepje */
  M.magnetic = (g, e, x, y, q, c, t, z) => { const a = e.a; g.beginPath(); g.arc(x, y, q * 1.6, a - 1.9, a + 1.9); line(g, c, 1.8, .75); const o = e.mg && e.mi > 0 && e.mg[0]; if (o && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 26) { g.beginPath(); g.moveTo(x, y); g.lineTo(o.x * z, o.y * z); line(g, c, 1, .3); } };
  /* een echo die opkomt: een ruit die dichttrekt */
  const f0 = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { f0(view, r, time, dt, speed); if (!view.w || !r || !r.s || !(r.svx > r.t)) return; let any = 0; for (const e of r.e) if (e.ech && !e.dead) { any = 1; break; } if (!any) return;
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range, c = SV.N.echo.c; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); for (const e of r.e) if (e.ech && !e.dead) { const q = Math.max(5, e.sz * z), k = Math.max(0, (e.eg || 0) / SV.K2.echo.wait); poly(g, 4, q * (1.35 + 1.8 * k), TAU / 8 + k * 1.5, e.x * z, e.y * z); g.setLineDash([3, 3]); line(g, c, 1.3, .4 + .4 * k); g.setLineDash([]); } g.globalAlpha = 1; g.restore(); };
})();
