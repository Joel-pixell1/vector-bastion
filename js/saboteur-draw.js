/* VECTOR BASTION - beeld bij saboteur.js. Laden na howitzer-draw.js, voor ui.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, S = Math.sin, { BT, TR } = LK, { ART, COL, SIDES, poly, path, line } = BT.d;
  COL.saboteur = ['#ff8f5a', '#1a0e08', '#ffe6d9']; SIDES.saboteur = 4;
  const sh = (g, l, c, w = .12) => { path(g, l); g.closePath(); g.fillStyle = c[1]; g.fill(); g.strokeStyle = c[0]; g.lineWidth = w; g.stroke(); };
  /* smal lijf met een open tang voorop */
  ART.saboteur = (g, c, p) => { const q = .14 * S(p * TAU); for (const m of [-1, 1]) sh(g, [.25, .3 * m, .75, (.85 + q) * m, 1.5, (.55 + q) * m, 1.05, (.5 + q) * m, .7, .2 * m], c); sh(g, [.4, -.5, .4, .5, -.7, .75, -1.2, 0, -.7, -.75], c); poly(g, 4, .3, TAU / 8, -.3, 0); g.fillStyle = c[2]; g.fill(); };
  /* lijn naar zijn doel, en een ring die volloopt terwijl hij bezig is */
  const f0 = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => {
    f0(view, r, time, dt, speed); if (!view.w || !r || !r.s || !r.tu) return; let g = null; const z = Math.min(view.w, view.h) * .43 / r.s.range;
    for (const e of r.e) { if (e.k !== 'saboteur' || e.dead || e.gh > 0 || !(e.st === 1 || e.st === 2) || !(e.ti0 >= 0)) continue; if (!g) { g = view.g; g.save(); g.setTransform(view.d, 0, 0, view.d, 0, 0); g.translate(view.w / 2, view.h / 2); }
      const p = TR.at(r, e.ti0), x = p.x * z, y = p.y * z, u = Math.max(14, 2.6 * z); if (e.st === 1) { g.beginPath(); g.moveTo(e.x * z, e.y * z); g.lineTo(x, y); g.setLineDash([3, 5]); line(g, '#ff8f5a', 1.3, .4); g.setLineDash([]); }
      else { g.beginPath(); g.arc(x, y, u * 1.75, -TAU / 4, -TAU / 4 + TAU * (1 - Math.max(0, e.q) / TR.S.hold)); line(g, '#ff8f5a', 2.4, .95); } }
    if (g) { g.globalAlpha = 1; g.restore(); }
  };
})();
