/* VECTOR BASTION - beeld bij early.js. Laden na weak-points-draw.js, voor ui.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { BT, ER } = LK, { ART, COL, SIDES, poly, path, line } = BT.d;
  Object.assign(COL, { hopper: ['#a6e86b', '#0f1709', '#ebffd8'], buckler: ['#8fd0ff', '#0a131b', '#e2f3ff'], kindred: ['#ff9ec4', '#1a0c13', '#ffe5ef'], smuggler: ['#ffd84a', '#1a1507', '#fff6cf'], snare: ['#c79bff', '#130d1b', '#f0e4ff'], pacer: ['#ff9f5a', '#1a1009', '#ffe6d2'] }); Object.assign(SIDES, { hopper: 4, buckler: 4, kindred: 3, smuggler: 4, snare: 3, pacer: 6 });
  const E = (g, c, w = .12) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); }, sh = (g, l, c, w) => { path(g, l); g.closePath(); F(g, c[1]); E(g, c[0], w); };
  /* ruit op twee gebogen poten */
  ART.hopper = (g, c, p) => { const q = .16 * S(p * TAU); for (const m of [-1, 1]) { path(g, [.1, .5 * m, -.55 - q, 1.25 * m, -1.25 - q, .7 * m]); E(g, c[0], .15); } sh(g, [1.35, 0, .2, .75, -.75, 0, .2, -.75], c); path(g, [.75, 0, .2, .3, -.2, 0, .2, -.3]); g.closePath(); F(g, c[2]); };
  /* blok achter een brede plaat; de plaat zelf tekent de laag hieronder */
  ART.buckler = (g, c) => { sh(g, [.35, -.8, .35, .8, -.9, .62, -1.15, 0, -.9, -.62], c); poly(g, 4, .32, 0, -.3, 0); F(g, c[2]); };
  /* halve ster die bij de andere past */
  ART.kindred = (g, c, p) => { sh(g, [1.4, 0, .1, .45, -.2, 1.2, -.55, .3, -1.15, 0, -.55, -.3, -.2, -1.2, .1, -.45], c); poly(g, 3, .28 + .06 * S(p * TAU), 0, 0, 0); F(g, c[2]); };
  /* smal schip met een kist achterop */
  ART.smuggler = (g, c, p) => { sh(g, [1.5, 0, .55, .5, .1, .5, .1, -.5, .55, -.5], c); sh(g, [-.05, .8, -.05, -.8, -1.25, -.8, -1.25, .8], c); poly(g, 4, .36 + .04 * S(p * TAU), 0, -.65, 0); F(g, c[2]); };
  /* driehoek met een haak voorop */
  ART.snare = (g, c) => { sh(g, [.5, 0, -1.05, .95, -.65, 0, -1.05, -.95], c); for (const m of [-1, 1]) { path(g, [.5, 0, 1.05, .55 * m, 1.5, .3 * m]); E(g, c[0], .14); } poly(g, 3, .26, 0, -.35, 0); F(g, c[2]); };
  /* zeshoek met drie pijlpunten die om de beurt oplichten */
  ART.pacer = (g, c, p) => { poly(g, 6, 1.15, 0, 0, 0); F(g, c[1]); E(g, c[0]); for (let i = 0; i < 3; i++) { const x = -.6 + i * .45; path(g, [x, .48, x + .35, 0, x, -.48]); g.globalAlpha = Math.floor(p * 3) === i ? 1 : .4; E(g, c[2], .14); } g.globalAlpha = 1; };
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed) => {
    f0(view, r, time, dt, speed); if (!view.w || !r || !r.s) return; let any = 0; for (const e of r.e) if (!e.dead && ER.N[e.k]) { any = 1; break; } if (!any) return;
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    for (const e of r.e) { if (e.dead || e.gh > 0 || !ER.N[e.k]) continue; const x = e.x * z, y = e.y * z, q = Math.max(6, e.sz * z);
      if (e.k === 'hopper' && e.st === 4) { const k = 1 - Math.max(0, e.q) / ER.K.hop.stand, L = Math.min(ER.K.hop.far, e.d - 10) * z * k; g.beginPath(); g.moveTo(x - e.c * q * 1.4, y - e.s * q * 1.4); g.lineTo(x - e.c * (q + L), y - e.s * (q + L)); g.setLineDash([3, 4]); line(g, '#a6e86b', 1.4, .2 + .5 * k); g.setLineDash([]); }
      else if (e.k === 'buckler' && e.sh > 0) { const a = e.a + Math.PI, n = ER.K.plate.n; for (let i = 0; i < n; i++) { const u = a - .75 + i * 1.5 / n; g.beginPath(); g.arc(x, y, q * 1.55, u + .05, u + 1.5 / n - .05); line(g, i < e.sh ? '#e2f3ff' : '#8fd0ff', i < e.sh ? 3 : 1, i < e.sh ? .95 : .25); } }
      else if (e.k === 'snare' && e.st === 5) { const n = 4; g.beginPath(); g.moveTo(x - e.c * q * 1.4, y - e.s * q * 1.4); g.lineTo(e.c * 7 * z, e.s * 7 * z); line(g, '#c79bff', 1.6, .6); g.beginPath(); for (let i = 0; i < n; i++) { const u = 7 + Math.max(0, e.d - 9) * ((i / n + time * .25) % 1), a = u * z; g.moveTo(e.c * a - e.s * 3, e.s * a + e.c * 3); g.lineTo(e.c * a + e.s * 3, e.s * a - e.c * 3); } line(g, '#f0e4ff', 1.5, .6); poly(g, 3, 4, e.a + Math.PI, e.c * 7 * z, e.s * 7 * z); line(g, '#f0e4ff', 1.6, .85); }
      else if (e.k === 'pacer' && e.pu > 0) { const k = 1 - e.pu / ER.K.pace.go; poly(g, 6, ER.K.pace.r * z * (.15 + .85 * k), 0, x, y); line(g, '#ff9f5a', 1.6, .5 * (1 - k)); }
      else if (e.k === 'kindred') { const o = e.kin; if (o && !o.dead && o.id > e.id && !(o.gh > 0)) { g.beginPath(); g.moveTo(x, y); g.lineTo(o.x * z, o.y * z); line(g, '#ff9ec4', 1.3, .35); } if (e.rage) { poly(g, 3, q * 1.75, time * 4, x, y); line(g, '#ff9ec4', 1.5, .75); } } }
    g.globalAlpha = 1; g.restore();
  };
})();
