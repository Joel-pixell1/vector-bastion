/* VECTOR BASTION - beeld bij bumpers.js: zes zeshoekige stootblokken met hun stoten, de terugslag, en het aanklikken. Laden na fission-draw.js, voor smooth.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP } = LK, { POP, poly, line, fill, pop } = LK.BT.d, P = OP.P.yard, A = '#d4ff5a', W = '#f8ffe0', INK = '#10140a';
  OP.map.yard = (g, R, z, o, t, s) => { const r = o === (G.run || {}).op ? G.run : null, l = o.by || [];
    for (let i = 0; i < P.n; i++) { const b = l[i] || { n: 3, q: 0, h: 9 }, a = (i + .5) * TAU / P.n, d = r ? Math.max(17, r.s.range * P.f) * z : R * P.f, u = Math.max(P.size * z, 5 * s), k = Math.max(0, 1 - b.h / .3), on = b.n > 0, v = u * (1 + .28 * k); g.save(); g.translate(C(a) * d, S(a) * d); g.rotate(a);
      /* rand die bij een stoot uitzet, met open voegen op de hoeken */
      poly(g, 6, v, 0, 0, 0); fill(g, INK, .95); if (k > 0) fill(g, A, .3 * k); g.beginPath(); for (let j = 0; j < 6; j++) { const e = j * TAU / 6, f = e + TAU / 6, p = .14; g.moveTo((C(e) * (1 - p) + C(f) * p) * v, (S(e) * (1 - p) + S(f) * p) * v); g.lineTo((C(f) * (1 - p) + C(e) * p) * v, (S(f) * (1 - p) + S(e) * p) * v); } line(g, on ? A : '#7b8468', 2.4 * s, on ? .9 : .55); poly(g, 6, u * .66, 0, 0, 0); line(g, on ? A : '#7b8468', 1 * s, .35);
      /* de stoten: drie streepjes, het volgende loopt vol */
      const w = u * .3, h = u * .62; for (let j = 0; j < P.max; j++) { const x = (j - 1) * w, m = j < b.n ? 1 : j === b.n ? b.q : 0; g.beginPath(); g.moveTo(x, -h / 2); g.lineTo(x, h / 2); line(g, A, 1.6 * s, .18); if (m > 0) { g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x, h / 2 - h * m); line(g, j < b.n ? W : A, 1.9 * s, j < b.n ? .95 : .55); } }
      g.restore(); } };
  { const f = OP.sample; OP.sample = id => id === 'yard' ? { by: [3, 3, 2, 3, 3, 1].map(n => ({ n, q: 0, h: 9 })) } : f(id); }
  POP.byhit = (g, f, k, z) => { const u = 1 - (1 - k) ** 2; g.beginPath(); for (let i = -1; i < 2; i++) { const a = f.a + i * .5, r0 = (1 + 4.5 * u) * z, r1 = r0 + 2.4 * z * (1 - k); g.moveTo(f.x * z + C(a) * r0, f.y * z + S(a) * r0); g.lineTo(f.x * z + C(a) * r1, f.y * z + S(a) * r1); } line(g, W, 1.8, .85 * (1 - k)); };
  POP.bywave = (g, f, k, z) => { const e = 1 - (1 - k) ** 3; for (const m of [1, .66]) { poly(g, 6, f.r * z * e * m, 0, f.x * z, f.y * z); if (m === 1) fill(g, A, .1 * (1 - k)); line(g, A, 2.4 * (1 - k) + .5, .8 * m * (1 - k)); } };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'byhit') pop({ k: o.k, x: o.x, y: o.y, a: o.a, l: .3 }); else if (o.k === 'bywave') pop({ k: o.k, x: o.x, y: o.y, r: o.r, l: .45 }); else if (f) f(o, now, at); }; }
  /* een klik op een blok gaat voor een Charge neerleggen */
  window.addEventListener('click', e => { const r = G.run; if (!e.target || e.target.id !== 'cv' || !r || r.over || r.trial || !r.op || r.op.a !== 'yard' || !LK.ui || LK.ui.scr !== 'battle') return;
    const b = e.target.getBoundingClientRect(), z = Math.min(b.width, b.height) * .43 / r.s.range, x = (e.clientX - b.left - b.width / 2) / z, y = (e.clientY - b.top - b.height / 2) / z, m = Math.max(P.size * 1.2, 18 / z);
    for (let i = 0; i < P.n; i++) { const p = OP.bumpAt(r, i); if (Math.hypot(p.x - x, p.y - y) > m) continue; e.stopPropagation(); e.preventDefault(); const ok = OP.bash(r, i); if (!LK.quiet && LK.snd) LK.snd(ok ? 'tab' : 'no'); return; } }, true);
})();
