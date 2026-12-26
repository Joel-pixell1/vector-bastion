/* VECTOR BASTION - beeld bij tug.js: de Puller, de kist, beide kettingen en de baan op de vloer. Laden na grapnel-draw.js, voor smooth.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, TG, EV, BT } = LK, { ART, COL, SIDES, POP, poly, path, line, fill, pop, push } = BT.d, K = EV.K.tug, c0 = '#b6f27c', W = '#f6ffe9', INK = '#0e160a';
  COL.puller = [c0, INK, W]; SIDES.puller = 6;
  /* trekschip: neus van de toren af, twee motoren opzij */
  ART.puller = (g, c) => { const E = (w = .13) => { g.strokeStyle = c[0]; g.lineWidth = w; g.stroke(); }; for (const m of [-1, 1]) { path(g, [.7, .75 * m, .45, 1.35 * m, -.75, 1.35 * m, -1.05, .85 * m]); g.closePath(); g.fillStyle = c[1]; g.fill(); E(); path(g, [.72, .9 * m, 1.15, .9 * m, 1.15, 1.2 * m, .62, 1.2 * m]); E(); } path(g, [-1.5, 0, -.8, -.75, .7, -.6, .95, 0, .7, .6, -.8, .75]); g.closePath(); g.fillStyle = c[1]; g.fill(); E(.12); path(g, [-.95, 0, -.55, -.38, .3, -.3, .3, .3, -.55, .38]); g.closePath(); g.fillStyle = c[0]; g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; };
  const chain = (g, x0, x1, c, a) => { const n = Math.max(1, Math.round((x1 - x0) / 10)), s = (x1 - x0) / n; g.beginPath(); for (let i = 0; i < n; i++) { const x = x0 + i * s; if (i & 1) { g.moveTo(x, 0); g.lineTo(x + s, 0); } else g.rect(x, -2.5, s, 5); } line(g, c, 1.4, a); };
  /* kist: afgeschuind vierkant met banden en hoekplaten */
  const box = (g, u, a = 1) => { const h = [-1, -.62, -.62, -1, .62, -1, 1, -.62, 1, .62, .62, 1, -.62, 1, -1, .62].map(v => v * u); path(g, h); g.closePath(); fill(g, INK, .95 * a); line(g, c0, 1.8, a); g.beginPath(); for (const m of [-.36, .36]) { g.moveTo(m * u, -u); g.lineTo(m * u, u); } line(g, c0, 1.2, .55 * a); poly(g, 4, u * .42, 0, 0, 0); fill(g, INK, a); line(g, W, 1.6, a); poly(g, 4, u * .16, 0, 0, 0); fill(g, W, a); };
  const live = r => { const o = r && r.evs && r.evs.on, e = o && o.k === 'tug' && o.list[0]; return e && !e.dead ? e : null; };
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { f(view, r, time, dt, speed); const e = view.w && r && r.s && live(r); if (!e) return;
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range, u = Math.max(10, r.s.range * .075 * z), b = (e.d - r.s.range * K.rope) * z, p = e.hp / e.max, n = r.s.range * K.near * z, F = r.s.range * K.far * z;
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.rotate(e.a); g.lineJoin = 'miter'; g.lineCap = 'butt';
    if (e.pu) { /* baan: eindstreep aan beide kanten en streepjes ertussen */
      g.beginPath(); for (let i = 1; i < 12; i++) { const x = n + (F - n) * i / 12; g.moveTo(x, u * 1.35); g.lineTo(x, u * 1.6); g.moveTo(x, -u * 1.35); g.lineTo(x, -u * 1.6); } line(g, c0, 1.5, .6);
      g.beginPath(); g.moveTo(F + u, -u * 1.7); g.lineTo(F + u, u * 1.7); line(g, '#ff6b7d', 2, p > .75 ? 1 : .8); g.beginPath(); g.moveTo(n - u * .4, -u * 1.7); g.lineTo(n - u * .4, u * 1.7); line(g, W, 2, .85);
      chain(g, 9 * z * .8, b - u, W, .75); path(g, [b - u * 1.55, -u * .5, b - u * .95, -u * .5, b - u * .95, u * .5, b - u * 1.55, u * .5]); line(g, W, 2, .9); }
    chain(g, b + u, e.d * z - e.sz * z * .8, c0, .8); g.translate(b, 0); g.rotate(e.pu ? .06 * S(time * 5) : 0); box(g, u); g.globalAlpha = 1; g.restore(); }; }
  /* binnen: de kist schuift naar de toren en klapt open. weg: hij wordt van het veld gesleept */
  POP.tgot = (g, f, k, z) => { const r = G.run, u = Math.max(10, (r ? r.s.range : 40) * .075 * z), m = Math.min(1, k / .45), d = (f.d + (8 - f.d) * m * m) * z, x = C(f.a) * d, y = S(f.a) * d; g.save(); g.translate(x, y); g.rotate(f.a); if (m < 1) { box(g, u); } else { const q = (k - .45) / .55, e = 1 - (1 - q) ** 2; for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4); path(g, [u * (.5 + 1.8 * e), -u * .62, u * (.85 + 1.8 * e), -u * .4, u * (.85 + 1.8 * e), u * .4, u * (.5 + 1.8 * e), u * .62]); line(g, c0, 2 * (1 - q) + .3, 1 - q); g.restore(); } poly(g, 4, u * (.6 + 2.6 * e), 0, 0, 0); line(g, W, 2.4 * (1 - q) + .3, .85 * (1 - q)); } g.restore(); };
  POP.tlost = (g, f, k, z) => { const R = G.run ? G.run.s.range : 40, u = Math.max(10, R * .075 * z), d = R * (K.far + .9 * k * k) * z; g.save(); g.rotate(f.a); g.translate(d, 0); box(g, u, 1 - k); g.restore(); };
  { const f = LKUI.eventMore; LKUI.eventMore = a => { if (a.ev !== 'tug') return f && f(a);
    if (a.k === 'hook') { pop({ k: 'ring', x: a.x * .7, y: a.y * .7, r: 8, n: 4, c: W, l: .4, w: 2 }); return true; }
    if (a.k === 'tgot') { pop({ k: 'tgot', x: a.x, y: a.y, a: a.a, d: a.d, l: 1.1 }); push(0, 0, .5, c0, 45); return true; }
    if (a.k === 'tlost') { pop({ k: 'tlost', x: a.x, y: a.y, a: a.a, l: .7 }); return true; }
    return f && f(a); }; }
})();
