/* VECTOR BASTION - beeld bij surveyor.js: de Surveyor, zijn merktekens en de lijnen ertussen. Laden na porter-draw.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { OP, SU, BT } = LK, { ART, COL, SIDES, poly, path, line, fill, pop } = BT.d, c0 = '#6be0ff';
  COL.surveyor = [c0, '#07141a', '#e6faff']; SIDES.surveyor = 3;
  const E = (g, c, w = .12) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); };
  /* passer: driehoek met twee benen */
  ART.surveyor = (g, c, p) => { for (const m of [-1, 1]) { path(g, [.2, .3 * m, -1.35, (1.0 + .08 * S(p * TAU)) * m]); E(g, c[0], .15); } path(g, [1.4, 0, -.1, .75, -.1, -.75]); g.closePath(); F(g, c[1]); E(g, c[0]); poly(g, 3, .3, 0, .38, 0); F(g, c[2]); };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'symark') pop({ k: 'ring', x: o.x, y: o.y, r: 6, n: 3, c: c0, l: .4, w: 1.6 }); else if (o.k === 'sygo') at(o, 11, 3, c0, .5, 2.2); else if (o.k === 'sygone') pop({ k: 'ring', x: o.x, y: o.y, r: 4, n: 3, c: '#ffffff', l: .35, w: 1.2 }); else if (f) f(o, now, at); }; }
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed) => { f0(view, r, time, dt, speed); const s = r && r.syv; if (!view.w || !r || !r.s || !s) return; const { g, w, h, d } = view, z = Math.min(w, h) * .43, L = s.l, e = s.e;
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    if (L.length) { g.beginPath(); L.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q.x * z, q.y * z)); if (L.length > 2) g.closePath(); else if (!e.dead) g.lineTo(e.x / r.s.range * z, e.y / r.s.range * z); g.setLineDash([5, 7]); line(g, c0, 1.2, s.go > 0 ? .7 : .35); g.setLineDash([]); }
    for (const q of L) { const x = q.x * z, y = q.y * z, a = Math.atan2(-q.y, -q.x), k = s.go > 0 ? 1.25 : 1; poly(g, 3, z * .05 * k, a, x, y); fill(g, '#07141a', .8); line(g, c0, 1.8, .9); poly(g, 3, z * .018 * k, a, x, y); fill(g, '#e6faff', .9); }
    /* terwijl hij markeert vult de driehoek onder hem zich */
    if (!e.dead && e.q > 0) { const k = 1 - e.q / SU.K.place; poly(g, 3, z * .1 * (1.4 - .5 * k), Math.atan2(-e.y, -e.x), e.x / r.s.range * z, e.y / r.s.range * z); line(g, c0, 1.6, .25 + .6 * k); }
    g.globalAlpha = 1; g.restore(); };
})();
