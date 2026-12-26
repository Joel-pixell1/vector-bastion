/* VECTOR BASTION - beeld bij clamp.js. Laden na pendulum-draw.js, voor smooth.js. Twee platen op rails door de toren, met een meter ertussen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { BT } = LK, { ART, COL, SIDES, POP, poly, path, line, fill, pop, push, shake } = BT.d, INK = '#160c0d';
  COL.jaw = ['#ff8f6b', INK, '#ffffff']; SIDES.jaw = 4; ART.jaw = () => { };
  /* plaat: rug, twee schouders en een getande rand naar de toren. Maat 1 = halve dikte, neus naar +x */
  const jaw = (g, c, q, hit) => { path(g, [-1.1, -1.5, -.5, -3.1, .55, -3.5, .3, -2.4, 1.0, -1.9, .45, -1.2, 1.15, -.6, .55, 0, 1.15, .6, .45, 1.2, 1.0, 1.9, .3, 2.4, .55, 3.5, -.5, 3.1, -1.1, 1.5]); g.closePath(); fill(g, INK); line(g, hit ? '#ffffff' : c, .15); path(g, [-.55, -2.4, -.75, -1.2, -.75, 1.2, -.55, 2.4]); line(g, '#ffffff', .1, .35 + .5 * q); for (const m of [-1.5, 0, 1.5]) { poly(g, 4, .28, 0, -.15, m); fill(g, q > .6 ? '#ffffff' : c); } };
  POP.jawx = (g, f, k, z) => { const u = 1 - (1 - k) ** 2; for (let i = -2; i <= 2; i++) { const p = i * 5 * z, d = (3 + 2 * Math.abs(i)) * u * z, x = f.x * z - S(f.a) * (p + i * 3 * u * z) + C(f.a) * d, y = f.y * z + C(f.a) * (p + i * 3 * u * z) + S(f.a) * d; poly(g, 4, 2.2 * z * (1 - .5 * k), i + u * 1.5, x, y); line(g, f.c, 1.8, 1 - k); } };
  POP.jawhit = (g, f, k, z) => { for (const m of [-1, 1]) { const x = C(f.a) * m * (7 + 3 * k) * z, y = S(f.a) * m * (7 + 3 * k) * z, l = 13 * z * (1 - .4 * k); path(g, [x - S(f.a) * l, y + C(f.a) * l, x + S(f.a) * l, y - C(f.a) * l]); line(g, f.c, 5 * (1 - k) + .5, 1 - k); } };
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed) => {
    for (let i = BT.fx.length - 1; i >= 0; i--) { const f = BT.fx[i]; if (f.k === 't_jawx') { BT.fx.splice(i, 1); pop({ ...f, k: 'jawx', l: .6 }); } else if (f.k === 't_jawhit') { BT.fx.splice(i, 1); pop({ ...f, k: 'jawhit', l: .5 }); push(0, 0, 1.8, f.c, 60); shake(.6); } }
    const t = view.w && r && r.s && r.e.find(e => e.ti && !e.dead && e.ti.run && e.ti.run.k === 'clamp'), R = t && t.ti.run;
    if (R) { const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range, c = t.ti.c, u = Math.max(8, 4 * z), q = R.u; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
      if (R.q >= 1) for (const o of R.l) { if (o.dead) continue; const a = C(o.ja), b = S(o.ja), m = o.d * z - u, n = 11 * z; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(a * n - b * u * 2 * s, b * n + a * u * 2 * s); g.lineTo(a * m - b * u * 2 * s, b * m + a * u * 2 * s); } g.setLineDash([4, 8]); line(g, c, 1.3, .25 + .45 * q); g.setLineDash([]); }
      for (const o of R.l) { if (o.dead) continue; g.save(); g.translate(o.x * z, o.y * z); g.rotate(R.q < 1 ? o.a + Math.PI : o.ja + Math.PI); const s = u * (.35 + .65 * R.q); g.scale(s, s); g.globalAlpha = 1; jaw(g, c, q, o.hit > 0); g.restore();
        /* hoeveel er nog over is, op de rug van de plaat */
        const p = Math.max(0, o.hp / o.max), x = o.x * z + C(o.a) * u * 1.9, y = o.y * z + S(o.a) * u * 1.9, l = u * 2; if (R.q >= 1 && p < .999) { path(g, [x - S(o.a) * l, y + C(o.a) * l, x + S(o.a) * l, y - C(o.a) * l]); line(g, '#4b5162', 3, .7); path(g, [x - S(o.a) * l * p, y + C(o.a) * l * p, x + S(o.a) * l * p, y - C(o.a) * l * p]); line(g, c, 3, 1); } }
      g.globalAlpha = 1; g.restore(); }
    f0(view, r, time, dt, speed);
  };
})();
