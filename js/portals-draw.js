/* VECTOR BASTION - beeld van portalen en van de leider met zijn lijfwachten. Laden na arena-draw.js; tekent onder de bosses. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, BT = LK.BT;
  const line = (g, c, w, a = 1) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  const hex = (g, r, a) => { g.beginPath(); for (let i = 0; i < 6; i++) { const q = a + i / 6 * TAU; g[i ? 'lineTo' : 'moveTo'](C(q) * r, S(q) * r); } g.closePath(); };
  /* een poort die als een spleet opengaat, naar de toren gericht, en weer dichtschuift */
  LKUI.drawPortal = (g, q, z, t) => {
    const ease = k => 1 - (1 - Math.max(0, Math.min(1, k))) ** 3, on = ease(q.t / (q.big ? .8 : .5)), off = ease((q.l - q.t) / .5), k = Math.min(on, off); if (k <= .01) return;
    const r = q.r * z; g.save(); g.translate(q.x * z, q.y * z); g.rotate(q.a); g.scale(k * .62, .35 + .65 * k); g.lineJoin = 'miter';
    hex(g, r, TAU / 12); g.globalAlpha = .92 * k; g.fillStyle = '#05060a'; g.fill();
    for (let i = 0; i < (q.big ? 4 : 2); i++) { const u = 1 - ((t * .45 + i / (q.big ? 4 : 2)) % 1); hex(g, r * u * .92, TAU / 12 + (1 - u) * .9); line(g, q.c, 1.3, .55 * u * k); }   /* diepte: kaders zakken weg */
    hex(g, r, TAU / 12); line(g, q.c, 6, .16 * k); line(g, q.c, q.big ? 2.6 : 1.8, k); if (q.big) { hex(g, r * 1.13, TAU / 12); g.setLineDash([r * .5, r * .16]); g.lineDashOffset = t * 14; line(g, '#ffffff', 1.2, .5 * k); g.setLineDash([]); }
    g.restore();
  };
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed = 1) => {
    const { g, w, h, d } = view, b = w && r && r.s && r.bt;
    if (b) { const R = Math.min(w, h) * .43, z = R / r.s.range, P = (b.po || []).slice(); g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2);
      for (const e of r.e) {
        if (e.ti && e.ti.enter > 0) P.push({ x: e.x, y: e.y, a: e.a, r: Math.max(24, e.sz * 1.7), t: BT.TK.enter - e.ti.enter, l: BT.TK.enter + .5, c: e.ti.c, big: 1 });
        if (e.gl && e.gn > 0 && !e.dead) { g.beginPath(); for (const o of r.e) if (o.gd === e && !o.dead) { g.moveTo(e.x * z, e.y * z); g.lineTo(o.x * z, o.y * z); } line(g, '#7fb2ff', 1.2, .4); }
      }
      /* Encirclement: een gebroken lijn van de een naar de volgende, zolang ze op elkaar wachten */
      if (b.rg) { const l = r.e.filter(e => e.rg && !e.dead).sort((x, y) => x.a - y.a); if (l.length > 2) { g.beginPath(); l.forEach((e, i) => g[i ? 'lineTo' : 'moveTo'](e.x * z, e.y * z)); g.closePath(); g.setLineDash([4, 10]); g.lineDashOffset = -time * 14; line(g, BT.TACTICS.ring.c, 1.4, .45); g.setLineDash([]); } }
      for (const q of P) LKUI.drawPortal(g, q, z, time); g.restore(); g.globalAlpha = 1; }
    f0(view, r, time, dt, speed);
  };
})();
