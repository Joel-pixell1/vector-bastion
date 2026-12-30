/* VECTOR BASTION - beeld bij solos.js: Trickster, Liquidator en Drover. Laden na surveyor-draw.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { OP, SO, BT } = LK, K = SO.K, { ART, COL, SIDES, poly, path, line, fill, pop } = BT.d;
  Object.assign(COL, { trickster: ['#ff8ad8', '#1a0a15', '#ffe6f6'], liquidator: ['#ffcf5c', '#1a1406', '#fff3cf'], drover: ['#9ad06a', '#0e160a', '#ecffdc'] }); Object.assign(SIDES, { trickster: 4, liquidator: 4, drover: 6 });
  const E = (g, c, w = .12) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); }, sh = (g, l, c, w) => { path(g, l); g.closePath(); F(g, c[1]); E(g, c[0], w); };
  /* gesloten doos met een deksel in vier punten; alle drie zien er hetzelfde uit */
  ART.trickster = (g, c) => { poly(g, 4, 1.35, TAU / 8); F(g, c[1]); E(g, c[0]); poly(g, 4, .95, 0); E(g, c[0], .09); poly(g, 4, .3, TAU / 8); F(g, c[0]); };
  /* wagen; de staven tekent de laag hieronder, want die raken op */
  ART.liquidator = (g, c) => { sh(g, [1.35, 0, 1.0, .5, 1.0, -.5], c); sh(g, [.95, .85, -1.25, .85, -1.25, -.85, .95, -.85], c); };
  /* zeshoek met een open haak naar voren */
  ART.drover = (g, c, p) => { poly(g, 6, 1.0, 0, -.1, 0); F(g, c[1]); E(g, c[0]); for (const m of [-1, 1]) { path(g, [.2, 1.05 * m, 1.15, 1.25 * m, 1.5, .55 * m]); E(g, c[0], .15); } poly(g, 6, .34 + .06 * S(p * TAU), 0, -.1, 0); F(g, c[2]); };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'soburn') pop({ k: 'ring', x: o.x, y: o.y, r: 6, n: 4, c: '#ffcf5c', l: .35, w: 1.5 }); else if (o.k === 'soswap') pop({ k: 'ring', x: o.x, y: o.y, r: 5, n: 4, c: '#ff8ad8', l: .35, w: 1.4 }); else if (o.k === 'socharge') at(o, 11, 6, '#9ad06a', .45, 2); else if (f) f(o, now, at); }; }
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed) => { f0(view, r, time, dt, speed); if (!view.w || !r || !r.s) return; let any = 0; for (const e of r.e) if (!e.dead && SO.N[e.k]) { any = 1; break; } if (!any) return;
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    for (const e of r.e) { if (e.dead || !SO.N[e.k]) continue; const x = e.x * z, y = e.y * z, q = Math.max(6, e.sz * z);
      /* de echte Trickster licht even op voor het wisselen begint */
      if (e.trk && (e.trk.m === 'in' || e.trk.m === 'show')) { const a = e.trk.m === 'in' ? 1 : Math.min(1, e.trk.q * 2); poly(g, 4, q * 1.9, time, x, y); line(g, '#ffffff', 2, .9 * a); poly(g, 4, q * .5, TAU / 8, x, y); fill(g, '#ffffff', a); }
      else if (e.k === 'liquidator' && e.st === 5) { g.save(); g.translate(x, y); g.rotate(e.face || 0); g.scale(q, q); for (let i = 0; i < K.liq.bars; i++) { const on = i < e.n, last = i === e.n - 1, k = last ? Math.max(0, e.q / K.liq.every) : 1; g.beginPath(); g.rect(-1.08 + i * .39, -.6 * (on ? k : 1), .26, 1.2 * (on ? k : 1)); if (on) fill(g, last ? '#fff3cf' : '#ffcf5c', .95); else line(g, '#ffcf5c', .05, .25); } g.restore(); }
      else if (e.k === 'drover' && e.st === 5 && !e.w) { const k = 1 - Math.max(0, e.q) / K.drove.t; g.beginPath(); for (const o of e.l || []) if (!o.dead) { g.moveTo(x, y); g.lineTo(o.x * z, o.y * z); } line(g, '#9ad06a', 1.2, .4); poly(g, 6, K.drove.ring * z * 1.35, 0, x, y); g.setLineDash([4, 6]); line(g, '#9ad06a', 1, .3); g.setLineDash([]); g.beginPath(); g.arc(x, y, K.drove.ring * z * 1.35, -TAU / 4, -TAU / 4 + TAU * k); line(g, k > .8 ? '#ffffff' : '#9ad06a', 1.8, .75); } }
    g.globalAlpha = 1; g.restore(); };
})();
