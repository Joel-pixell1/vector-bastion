/* VECTOR BASTION - beeld bij turntable.js: de draaiende ringen, de Grinders, Wedge en Seizer, en het aanklikken. Laden na clamp-draw.js, voor smooth.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP } = LK, { ART, COL, SIDES, POP, poly, path, line, fill, pop } = LK.BT.d, P = OP.P.table, A = '#ffb870', RED = '#ff5d73', W = '#fff4e4', INK = '#17100a';
  COL.wedge = ['#c8b6ff', '#120f1c', '#f3eeff']; SIDES.wedge = 4;
  const E = (g, k, w = .11) => { g.strokeStyle = k; g.lineWidth = w; g.stroke(); }, F = (g, k) => { g.fillStyle = k; g.fill(); };
  /* wig met twee ankers opzij */
  ART.wedge = (g, q) => { for (const m of [-1, 1]) { path(g, [-.2, .5 * m, -.2, 1.35 * m, .35, 1.35 * m]); E(g, q[0], .16); } path(g, [1.25, 0, -.8, .85, -.45, 0, -.8, -.85]); g.closePath(); F(g, q[1]); E(g, q[0]); poly(g, 4, .24, 0, .1, 0); F(g, q[2]); };
  ART.seizer = (g, q, p) => { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8; path(g, [C(a - .3) * .9, S(a - .3) * .9, C(a - .3) * 1.4, S(a - .3) * 1.4, C(a + .3) * 1.4, S(a + .3) * 1.4, C(a + .3) * .9, S(a + .3) * .9]); g.closePath(); F(g, q[1]); E(g, q[0]); } poly(g, 8, .8, TAU / 16, 0, 0); F(g, q[1]); E(g, q[0]); poly(g, 4, .34, 0, 0, 0); F(g, S(p * TAU * 2) > 0 ? q[2] : q[0]); };
  OP.map.table = (g, R, z, o, t, s) => { const q = o.tt || { u: [0, 0], b: [1, -1], c: [0, 0], s: [0, 0] }, r = o === (G.run || {}).op ? G.run : null;
    P.ring.forEach(([a, b], i) => { const r0 = R * a, r1 = R * b, m = (r0 + r1) / 2, h = (r1 - r0) / 2, off = q.s[i], c = off ? '#8a8fa3' : A, fast = o.ab > 0 && !off;
      g.beginPath(); g.arc(0, 0, r1, 0, TAU); g.arc(0, 0, r0, 0, TAU, true); fill(g, c, fast ? .06 : .03); g.beginPath(); g.arc(0, 0, r1, 0, TAU); g.moveTo(r0, 0); g.arc(0, 0, r0, 0, TAU); line(g, c, 1 * s, r ? .28 : .45);
      /* tandkrans langs de rand */
      { const T = i ? 28 : 60, l = Math.max(2.5 * s, h * .13); g.beginPath(); for (let j = 0; j < T; j++) { const v = q.u[i] + j / T * TAU, e = j % (i ? 7 : 6) ? l : l * 2.4; g.moveTo(C(v) * r1, S(v) * r1); g.lineTo(C(v) * (r1 - e), S(v) * (r1 - e)); } line(g, c, 1.2 * s, off ? .2 : r ? .38 : .5); }
      /* pijlen op de vloer die met de ring meedraaien */
      const n = i ? 6 : 10, d = q.b[i], u = Math.min(h * .42, 9 * s), k = u / m * d; g.beginPath(); for (let j = 0; j < n; j++) { const v = q.u[i] + (j + .5) / n * TAU; for (const e of [0, .75]) { const y = v - k * (e + .5); g.moveTo(C(y) * (m - u), S(y) * (m - u)); g.lineTo(C(y + k) * m, S(y + k) * m); g.lineTo(C(y) * (m + u), S(y) * (m + u)); } } line(g, c, 1.4 * s, off ? .16 : r ? .26 : .5);
      /* Grinders: twee rollen met tanden dwars over de ring */
      for (const v of P.at[i]) { g.save(); g.rotate(v); g.translate(m, 0); const w = Math.max(4 * s, h * .3), l = h * .98; for (const e of [-1, 1]) { g.save(); g.translate(0, e * w * .62); path(g, [-l, -w * .34, l, -w * .34, l, w * .34, -l, w * .34]); g.closePath(); fill(g, INK, 1); line(g, off ? c : A, 1.5 * s, .95); g.beginPath(); const T = 7, ph = ((q.u[i] * 6 * e) % 1 + 1) % 1; for (let j = 0; j < T; j++) { const x = -l + (j + ph) / T * 2 * l; g.moveTo(x, -w * .34); g.lineTo(Math.min(l, x + l * .12), w * .34); } line(g, off ? c : W, 1 * s, off ? .3 : .7); g.restore(); } g.restore(); } }); };
  { const f = OP.sample; OP.sample = id => id === 'table' ? { tt: { u: [.3, .1], b: [1, -1], c: [0, 0], s: [0, 0] } } : f(id); }
  /* stukjes die uit de rollen springen, en een ring die omdraait */
  POP.ttgrind = (g, f, k, z) => { const u = 1 - (1 - k) ** 2; g.beginPath(); for (let i = 0; i < 5; i++) { const a = f.a + (i % 2 ? 1 : -1) * (TAU / 4) + (i - 2) * .28, r0 = (1.5 + 4 * u) * z, r1 = r0 + 1.8 * z * (1 - k); g.moveTo(f.x * z + C(a) * r0, f.y * z + S(a) * r0); g.lineTo(f.x * z + C(a) * r1, f.y * z + S(a) * r1); } line(g, W, 1.8, .9 * (1 - k)); };
  POP.ttflip = (g, f, k, z) => { const R = G.run ? G.run.s.range * z : 100, [a, b] = P.ring[f.i]; g.beginPath(); g.arc(0, 0, R * b, 0, TAU); g.arc(0, 0, R * a, 0, TAU, true); fill(g, A, .12 * (1 - k)); line(g, W, 1.6, .6 * (1 - k)); };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'ttgrind') pop({ k: o.k, x: o.x, y: o.y, a: o.a, l: .35 }); else if (o.k === 'ttflip') pop({ k: o.k, i: o.i, x: 0, y: 0, l: .4 }); else if (f) f(o, now, at); }; }
  /* een klik op een Grinder gaat voor alles wat er verder onder ligt */
  document.addEventListener('click', e => { const r = G.run; if (e.target.id !== 'cv' || !r || r.over || r.trial || !r.op || r.op.a !== 'table' || !LK.ui || LK.ui.scr !== 'battle') return;
    const b = e.target.getBoundingClientRect(), z = Math.min(b.width, b.height) * .43 / r.s.range, x = (e.clientX - b.left - b.width / 2) / z, y = (e.clientY - b.top - b.height / 2) / z, m = Math.max(P.size, 21 / z); let n = null, nd = m; for (const q of OP.grinders(r)) { const d = Math.hypot(q.x - x, q.y - y); if (d < nd) { nd = d; n = q; } }
    if (!n) return; e.stopPropagation(); e.preventDefault(); if (OP.turnRing(r, n.i) && !LK.quiet && LK.snd) LK.snd('tab'); }, true);
})();
