/* VECTOR BASTION - beeld en aanklikken bij hatches.js: de vloer met vier luiken, Welder en Lockmaster. Laden na scavenger-draw.js, voor smooth.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP } = LK, { ART, COL, SIDES, POP, poly, path, line, fill, pop } = LK.BT.d, P = OP.P.bay, A = '#8fb4ff', RED = '#ff5d73', W = '#eef4ff', INK = '#04060b';
  COL.welder = ['#ffcf8f', '#17110a', '#fff3e0']; SIDES.welder = 4;
  const E = (g, k, w = .11) => { g.strokeStyle = k; g.lineWidth = w; g.stroke(); }, F = (g, k) => { g.fillStyle = k; g.fill(); };
  /* blok op vier poten met een brander onder zich */
  ART.welder = (g, q, p) => { for (const a of [1, -1]) for (const b of [1, -1]) { path(g, [.6 * a, .6 * b, 1.25 * a, 1.05 * b, 1.4 * a, .6 * b]); E(g, q[0], .15); } poly(g, 8, .95, TAU / 16, 0, 0); F(g, q[1]); E(g, q[0]); poly(g, 4, .42 + .08 * S(p * TAU * 2), 0, 0, 0); E(g, q[2], .12); poly(g, 4, .18, 0, 0, 0); F(g, q[2]); };
  ART.lockmaster = (g, q, p) => { poly(g, 6, 1.1, 0, 0, 0); F(g, q[1]); E(g, q[0]); g.beginPath(); g.rect(-.5, -.35, 1, .7); E(g, q[0]); path(g, [-.32, -.35, -.32, -.75, .32, -.75, .32, -.35]); E(g, q[0]); poly(g, 4, .2, 0, 0, 0); F(g, S(p * TAU * 2) > 0 ? q[2] : q[0]); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; path(g, [C(a) * 1.15, S(a) * 1.15, C(a) * 1.5, S(a) * 1.5]); E(g, q[0], .16); } };
  /* hoever elk luik openstaat, voor het beeld */
  const gap = [0, 0, 0, 0]; let clock = 0;
  OP.map.bay = (g, R, z, o, t, s) => { const live = o === (G.run || {}).op, l = o.hb || [0, 1, 2, 3].map(() => ({ q: 0, o: 0, j: 0 })), dt = Math.min(.1, Math.max(0, t - clock)); if (live) clock = t; const u = R * P.r, d = R * P.at;
    for (let i = 0; i < P.n; i++) { const h = l[i], a = i * TAU / P.n, k = live ? gap[i] += ((h.o > 0 ? 1 : 0) - gap[i]) * Math.min(1, dt * 12) : i === 0 ? 1 : 0, ready = !(h.q > 0) && !h.j, c = h.j ? RED : A;
      g.save(); g.rotate(a);
      /* baan: twee randen met pijlen naar binnen */
      g.beginPath(); for (const m of [-1, 1]) { g.moveTo(R * .99, m * u * 1.02); g.lineTo(d + u * 1.15, m * u * 1.02); } line(g, A, 1 * s, live ? .2 : .4); g.beginPath(); for (let j = 0; j < 3; j++) { const x = d + u * 1.5 + (R * .97 - d - u * 1.5) * (j + .5) / 3, v = 5 * s; g.moveTo(x + v, -v); g.lineTo(x, 0); g.lineTo(x + v, v); } line(g, A, 1.2 * s, live ? .22 : .45);
      g.translate(d, 0); const q = [-1, -.62, -.62, -1, .62, -1, 1, -.62, 1, .62, .62, 1, -.62, 1, -1, .62].map(v => v * u);
      /* schacht met dieptelijnen, daarover twee deuren */
      path(g, q); g.closePath(); fill(g, INK, .95); if (k > .02) { for (let j = 1; j < 4; j++) { path(g, q.map(v => v * (1 - j * .21))); g.closePath(); line(g, A, 1 * s, (.5 - j * .1) * k); } }
      g.save(); path(g, q); g.closePath(); g.clip(); for (const m of [-1, 1]) { const y = m * u * k * .92; g.beginPath(); g.rect(-u, m > 0 ? y : y - u, 2 * u, u); fill(g, '#0d1524', 1); fill(g, c, h.j ? .1 : ready ? .09 : .04); g.beginPath(); g.moveTo(-u, y); g.lineTo(u, y); line(g, c, 1.6 * s, .85); g.beginPath(); for (let j = 1; j < 4; j++) { const x = -u + j * u / 2; g.moveTo(x, y + m * u * .22); g.lineTo(x, y + m * u * .72); } line(g, c, 1 * s, .3); } g.restore();
      path(g, q); g.closePath(); line(g, c, 1.8 * s, ready || h.o > 0 ? .95 : .45);
      if (h.j) { g.beginPath(); g.moveTo(-u * .4, -u * .4); g.lineTo(u * .4, u * .4); g.moveTo(-u * .4, u * .4); g.lineTo(u * .4, -u * .4); line(g, RED, 2.4 * s, .9); }
      else if (live && h.q > 0 && !(h.o > 0)) { const f = 1 - h.q / (P.every * LK.FL.pace()); g.beginPath(); g.moveTo(-u * .7, u * .84); g.lineTo(-u * .7 + 1.4 * u * f, u * .84); line(g, W, 2 * s, .7); }
      else if (ready && !(h.o > 0)) { poly(g, 4, 3.4 * s, 0, 0, 0); fill(g, W, live ? .6 + .3 * S(t * 3 + i) : .8); }
      g.restore(); } };
  POP.hbfall = (g, f, k, z) => { const e = k * k, x = (f.x + (f.px - f.x) * e) * z, y = (f.y + (f.py - f.y) * e) * z; poly(g, 4, Math.max(5, f.s * z) * (1 - .85 * k), k * 4, x, y); fill(g, INK, .8 * (1 - k)); line(g, f.c || '#e25d74', 1.6, 1 - k); };
  POP.hbout = (g, f, k, z) => { poly(g, 4, (2 + 4 * k) * z, TAU / 8, f.x * z, f.y * z); line(g, A, 1.8 * (1 - k) + .3, .7 * (1 - k)); };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'hbfall') pop({ ...o, l: .55 }); else if (o.k === 'hbout') pop({ ...o, l: .4 }); else if (o.k === 'hbopen') return; else if (f) f(o, now, at); }; }
  document.addEventListener('click', e => { const r = G.run; if (e.target.id !== 'cv' || !r || r.over || r.trial || !r.op || r.op.a !== 'bay' || !LK.ui || LK.ui.scr !== 'battle') return;
    const b = e.target.getBoundingClientRect(), z = Math.min(b.width, b.height) * .43 / r.s.range, x = (e.clientX - b.left - b.width / 2) / z, y = (e.clientY - b.top - b.height / 2) / z;
    for (let i = 0; i < P.n; i++) { const p = OP.bayAt(r, i); if (Math.hypot(p.x - x, p.y - y) > p.r * 1.08) continue; if (r.e.some(q => q.k === 'welder' && !q.dead && Math.hypot(q.x - x, q.y - y) < q.sz + 1.5)) return; if (OP.openHatch(r, i)) { e.stopPropagation(); e.preventDefault(); if (!LK.quiet && LK.snd) LK.snd('tab'); } return; } }, true);
})();
