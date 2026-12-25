/* VECTOR BASTION - beeld bij gate.js: de ring, de openingen, Breacher en Gate Drill. Laden na saboteur-draw.js, voor ui.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, OP } = LK, { ART, COL, SIDES, poly, path, line, fill, push } = BT.d, P = OP.P.gate, c = '#7ee0b8', INK = '#0a0f17';
  COL.breacher = ['#c9ff8a', '#121a0a', '#f4ffe4']; SIDES.breacher = 4;
  const E = (g, k, w = .11) => { g.strokeStyle = k; g.lineWidth = w; g.stroke(); }, F = (g, k) => { g.fillStyle = k; g.fill(); }, sh = (g, l, q, w) => { path(g, l); g.closePath(); F(g, q[1]); E(g, q[0], w); };
  /* wig met een brede snijkant voorop */
  ART.breacher = (g, q) => { sh(g, [1.35, 0, .75, 1.15, .35, 1.0, .5, .45, -1.05, .6, -1.05, -.6, .5, -.45, .35, -1.0, .75, -1.15], q, .13); poly(g, 4, .32, 0, -.35, 0); F(g, q[2]); };
  ART.gatedrill = (g, q, p) => { poly(g, 6, 1.15, 0); F(g, q[1]); E(g, q[0], .12); g.save(); g.rotate(p * TAU); for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * TAU / 3); path(g, [.25, -.2, .95, 0, .25, .2]); g.closePath(); E(g, q[2], .1); g.restore(); } g.restore(); };
  let shut = 0;
  OP.map.gate = (g, R, z, o, t, s) => { const r = o === (G.run || {}).op ? G.run : null, tg = o.tg; if (!tg) return; const K = r ? OP.gateR(r) * z : R * P.f, L = OP.gates(o).map(q => ({ a: ((q.a % TAU) + TAU) % TAU, w: q.w })).sort((a, b) => a.a - b.a), w = r ? 1.35 * z : R * .05, bad = o.dr > 0, col = bad ? '#ff5d73' : c;
    if (r) shut += ((o.ab > 0 ? 1 : 0) - shut) * .08; const lit = r ? shut : 0;
    /* stukken ring tussen de openingen, elk uit vaste segmenten */
    const arcs = L.length ? L.map((q, i) => { const n = L[(i + 1) % L.length]; return [q.a + q.w, n.a - n.w + (i === L.length - 1 ? TAU : 0)]; }).filter(q => q[1] > q[0]) : [[0, TAU]];
    g.save(); g.lineCap = 'butt'; for (const [a, b] of arcs) { g.beginPath(); g.arc(0, 0, K + w, a, b); g.arc(0, 0, K - w, b, a, true); g.closePath(); fill(g, INK, .85); line(g, col, 1.5 * s, .7 + .3 * lit); g.beginPath(); const n = Math.max(1, Math.round((b - a) / .2)); for (let i = 1; i < n; i++) { const u = a + (b - a) * i / n; g.moveTo(C(u) * (K - w), S(u) * (K - w)); g.lineTo(C(u) * (K + w), S(u) * (K + w)); } line(g, col, 1 * s, .3 + .4 * lit); }
    /* posten aan weerszijden van een opening, en pijltjes naar binnen */
    if (!(o.ab > 0)) { const n = bad ? P.drill.n : 2; for (let i = 0; i < n; i++) { const a = tg.a + i * TAU / n; for (const m of [-1, 1]) { const u = a + m * P.half; g.save(); g.translate(C(u) * K, S(u) * K); g.rotate(u); g.beginPath(); g.rect(-w * 1.7, -w * .7, w * 3.4, w * 1.4); fill(g, INK, 1); line(g, col, 1.8 * s, 1); g.restore(); } g.save(); g.rotate(a); for (let j = 0; j < 2; j++) { const x = K + w * (1.6 - j * 2.2) - ((t * 6 * s) % (w * 2.2)), h = w * .9; path(g, [x + h * .6, -h, x, 0, x + h * .6, h]); line(g, col, 1.5 * s, .55); } g.restore(); } }
    g.globalAlpha = 1; g.restore(); };
  { const f = OP.sample; OP.sample = id => id === 'gate' ? { tg: { a: -.6, h: [] } } : f(id); }
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'tgap') { at(o, 8, 4, '#c9ff8a', .45, 2.2); push(o.x, o.y, .8, '#c9ff8a', 40); } else if (f) f(o, now, at); }; }
})();
