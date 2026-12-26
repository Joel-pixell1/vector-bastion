/* VECTOR BASTION - beeld bij mirror.js. Laden na events-more-draw.js, voor ui.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, { BT } = LK, { ART, COL, SIDES, poly, line, fill, pop } = BT.d;
  COL.mirror = ['#c9d6ff', '#0b0e18', '#ffffff']; SIDES.mirror = 6; ART.mirror = () => { };
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed) => {
    for (let i = BT.fx.length - 1; i >= 0; i--) { const f = BT.fx[i]; if (f.k === 't_mirror') { BT.fx.splice(i, 1); pop({ k: 'ring', x: f.x, y: f.y, r: 12, n: 6, c: f.c, l: .5, w: 2 }); } }
    f0(view, r, time, dt, speed); if (!view.w || !r || !r.s) return; const t = r.e.find(e => e.ti && !e.dead && e.ti.run && e.ti.run.k === 'mir'); if (!t) return;
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range, u = Math.max(26, t.sz * z * .92), c = t.ti.c, B = LKUI.bossBody[t.tid] || LKUI.bossBody.siege; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter';
    /* een beeld lijkt op de Titan, maar zijn kern is leeg */
    for (const e of r.e) { if (e.dead || e.k !== 'mirror') continue; g.save(); g.translate(e.x * z, e.y * z); g.rotate(e.a + Math.PI); g.scale(u, u); g.globalAlpha = 1; poly(g, 6, 1.9); fill(g, c, .07); poly(g, 6, 1.42); fill(g, '#090a10', 1); B(g, e.hit > 0 ? '#ffffff' : c, time, .06 * t.ti.ph, 0); g.globalAlpha = 1; poly(g, 6, .6, 0); fill(g, '#05060f', 1); line(g, c, .07, .8); g.restore(); }
    /* de echte: een gevulde witte kern */
    g.save(); g.translate(t.x * z, t.y * z); g.scale(u, u); poly(g, 6, .6, 0); fill(g, '#05060f', 1); line(g, c, .07, .8); poly(g, 6, .3 + .05 * Math.sin(time * 5), 0); fill(g, '#ffffff', 1); g.restore();
    g.globalAlpha = 1; g.restore();
  };
})();
