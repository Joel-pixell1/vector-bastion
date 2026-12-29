/* VECTOR BASTION - beeld bij porter.js: de Porter en het pantser om een boss. Laden na volcano-draw.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, { OP, PO, BT } = LK, { ART, COL, SIDES, poly, path, line, fill, push } = BT.d, c0 = '#e6e1d2';
  COL.porter = [c0, '#15140f', '#ffffff']; SIDES.porter = 6;
  const E = (g, c, w = .12) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); }, box = (g, l, c, w) => { path(g, l); g.closePath(); F(g, c[1]); E(g, c[0], w); };
  /* smalle trekker met drie platen achterop */
  ART.porter = (g, c) => { box(g, [1.45, 0, .95, .55, .35, .55, .35, -.55, .95, -.55], c); path(g, [.35, 0, .1, 0]); E(g, c[0], .14); for (let i = 0; i < 3; i++) { const x = -.05 - i * .48; box(g, [x, -.95, x + .16, 0, x, .95, x - .26, .95, x - .1, 0, x - .26, -.95], c, .1); } poly(g, 4, .2, 0, .8, 0); F(g, c[2]); };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'poon') at(o, 11, 6, c0, .5, 2); else if (o.k === 'pooff') { at(o, 14, 6, '#ffffff', .5, 2.2); push(o.x, o.y, .6, c0, 45); } else if (f) f(o, now, at); }; }
  /* het pantser: zes rechte platen om de boss, die een voor een wegvallen */
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed) => { f0(view, r, time, dt, speed); if (!view.w || !r || !r.s || !r.pta) return; const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range;
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    for (const e of r.e) { if (e.dead || !(e.arm > 0) || e.gh > 0) continue; const x = e.x * z, y = e.y * z, R = Math.max(18, e.sz * z) * 2.15, n = Math.ceil(6 * Math.min(1, (e.hp - e.arm) / (e.max * PO.K.arm)));
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = a + TAU / 6, m = .13; g.beginPath(); g.moveTo(x + Math.cos(a + m) * R, y + Math.sin(a + m) * R); g.lineTo(x + Math.cos(b - m) * R, y + Math.sin(b - m) * R); line(g, c0, i < n ? 4 : 1, i < n ? .85 : .2); } }
    g.globalAlpha = 1; g.restore(); };
})();
