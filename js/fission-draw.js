/* VECTOR BASTION - beeld bij fission.js: twee halve zeshoeken met een open snijvlak, en de ontbrekende helft die teruggroeit. Laden na sweep-draw.js, voor smooth.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { BT, FS, OP } = LK, { ART, COL, SIDES, path, line, fill, pop } = BT.d, K = FS.K, c = ['#8affc1', '#0a1712', '#e3fff1'];
  /* s = kant; de platte zijde ligt op de as naar de toren */
  const half = (g, s, u) => path(g, [1.05 * u, s * .14 * u, .55 * u, s * 1.02 * u, -.55 * u, s * 1.02 * u, -1.05 * u, s * .14 * u]);
  FS.KIND.forEach((k, i) => { const s = i ? -1 : 1; COL[k] = c; SIDES[k] = 4; ART[k] = (g, q) => { half(g, s, 1); g.closePath(); g.fillStyle = q[1]; g.fill(); g.strokeStyle = q[0]; g.lineWidth = .13; g.stroke(); g.beginPath(); g.rect(-.2, s * .56 - .2, .4, .4); g.fillStyle = q[2]; g.fill(); }; });
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { f(view, r, time, dt, speed); if (!view.w || !r || !r.s || !FS.on(r)) return; const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    for (const e of r.e) { if (e.dead || !e.sd || !(e.q > 0 || e.wh) || e.gh > 0) continue; const k = e.wh ? 1 : e.q / K.t, u = Math.max(6, e.sz * z); g.save(); g.translate(e.x * z, e.y * z); g.rotate((e.face !== undefined ? e.face : e.a + Math.PI));
      g.save(); g.beginPath(); g.rect(-u * 1.2, e.sd > 0 ? 0 : -u * 1.1 * k, u * 2.4, u * 1.1 * k); g.clip(); half(g, e.sd, u); g.closePath(); fill(g, c[1], .9); line(g, c[0], 1.5, e.wh ? .95 : .55 + .3 * k); g.restore();
      g.restore(); }
    g.globalAlpha = 1; g.restore(); }; }
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'fuse2') pop({ k: 'ring', x: o.x, y: o.y, r: Math.max(4, o.r * 2), n: 6, c: c[0], l: .35, w: 1.8 }); else if (f) f(o, now, at); }; }
})();
