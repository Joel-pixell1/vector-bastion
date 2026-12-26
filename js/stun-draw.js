/* VECTOR BASTION - beeld bij stun.js: drie bogen om een boss die stilstaat, ze lopen leeg. Laden na rampart-draw.js, voor ui.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, { poly, line } = LK.BT.d, c = '#8dffb8', f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed) => {
    f0(view, r, time, dt, speed); if (!view.w || !r || !r.s || !r.e.some(e => !e.dead && e.wkT > 0)) return;
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    for (const e of r.e) { if (e.dead || !(e.wkT > 0)) continue; const x = e.x * z, y = e.y * z, q = Math.max(34, e.sz * z * (e.ti ? 1.5 : 2.35)), k = e.wkT / e.wkD; for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + time * 1.4; g.beginPath(); g.arc(x, y, q, a, a + 1.5 * k + .1); line(g, c, 2.4, .85); } poly(g, 6, q * 1.18, -time * .5, x, y); line(g, c, 1, .3); }
    g.globalAlpha = 1; g.restore();
  };
})();
