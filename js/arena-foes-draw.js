/* VECTOR BASTION - beeld bij arena-foes.js: wat alle latere arena's delen. Effecten van vijanden en bosses, schilden en banden, en de effecten van de kaarten. Laden na arenas-draw.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { OP, AN, BT, HX } = LK, { ART, COL, SIDES, POP, poly, path, line, fill, pop, push } = BT.d, W = '#ffffff';
  const q = AN.d = { INK: '#0b0a14' };
  /* een vijand: kleuren, aantal hoeken en een tekening met de neus naar rechts, straal 1 */
  q.foe = (k, c, sides, f) => { COL[k] = [c, q.INK, '#f2f0ff']; SIDES[k] = sides; ART[k] = f; };
  q.edge = (g, c, w = .13) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }; q.full = (g, c) => { g.fillStyle = c; g.fill(); };
  q.shape = (g, l, c, w) => { path(g, l); g.closePath(); q.full(g, c[1]); q.edge(g, c[0], w); };
  q.skin = (id, k) => { HX.SKIN[id] = k; AN.skin[id] = id; OP.map[id] = HX.map(id); };
  POP.arring = (g, f, k, z) => { poly(g, f.n || 6, f.s * z * (f.up ? k : 1 - k * .8), k, f.x * z, f.y * z); line(g, f.c, 2, 1 - k); };
  POP.arline = (g, f, k, z) => { g.beginPath(); g.moveTo(f.x * z, f.y * z); g.lineTo(f.x2 * z, f.y2 * z); g.setLineDash([5, 5]); line(g, f.c, 1.6, (1 - k) * .8); g.setLineDash([]); poly(g, 4, 6 * (1 - k) + 2, k * 3, f.x2 * z, f.y2 * z); line(g, f.c, 1.6, 1 - k); };
  { const f = OP.show; OP.show = (o, now, at) => {
    if (o.k === 'arjump') pop({ k: 'arline', x: o.x, y: o.y, x2: o.x2, y2: o.y2, c: o.c, l: .4 });
    else if (o.k === 'arsink') pop({ k: 'arring', x: o.x, y: o.y, s: 8, c: o.c, up: o.up, l: .5 });
    else if (o.k === 'arstop') at(o, 10, 6, o.c, .5, 2);
    else if (o.k === 'argas') pop({ k: 'arring', x: o.x, y: o.y, s: 17, c: o.c, up: 1, n: 8, l: .7 });
    else if (f) f(o, now, at); }; }
  /* wat er bij een vijand hoort te staan: schild, band, lading */
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed) => { f0(view, r, time, dt, speed); if (!view.w || !r || !r.s || !r.op || !HX.SKIN[r.op.a] || !r.e.length) return;
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter';
    for (const e of r.e) { if (e.dead || e.gh > 0) continue; const x = e.x * z, y = e.y * z, s = Math.max(6, e.sz * z), c = e.bs && e.k === 'boss' ? e.bs.c : (COL[e.k] || [W])[0];
      if (e.sok > 0) { poly(g, SIDES[e.k] || 6, s * 1.55, e.a + Math.PI, x, y); fill(g, c, .16); line(g, c, 1.8, .85); }
      if (e.lnk > r.t) { poly(g, 6, s * 1.35, 0, x, y); line(g, COL.resonator[0], 1, .5); }
      if (e.k === 'resonator' && e.lk) for (const o of e.lk) if (!o.dead) { g.beginPath(); g.moveTo(x, y); g.lineTo(o.x * z, o.y * z); line(g, c, 1.2, .45); }
      if (e.k === 'pod' && e.par && !e.par.dead) { g.beginPath(); g.moveTo(x, y); g.lineTo(e.par.x * z, e.par.y * z); line(g, c, 1.6, .35 + .2 * S(time * 6)); }
      if (e.k === 'conductor') { poly(g, 4, 18 * z, Math.PI / 4, x, y); line(g, c, 1, .22); }
      if (e.k === 'thunderhead' && e.st === 5) { g.beginPath(); g.arc(x, y, s * 1.6, -TAU / 4, -TAU / 4 + TAU * Math.max(0, 1 - e.q / 5)); line(g, c, 2, .8); }
      if (e.k === 'bouncer' && e.sh > 0) for (let i = 0; i < e.sh; i++) { const b = e.a + Math.PI + (i - 2.5) * .3; poly(g, 4, 2.2, b, x + C(b) * s * 1.6, y + S(b) * s * 1.6); fill(g, c, .9); } }
    g.globalAlpha = 1; g.restore(); };

  /* ---------- KAARTEN ---------- ring = tijd tot de volgende keer, op een vaste afstand van de toren; pips = teller */
  const DR = AN.DRAW = {};
  q.ring = (g, z, rad, k, c) => { g.beginPath(); g.arc(0, 0, rad * z, -TAU / 4, -TAU / 4 + TAU * Math.max(0, Math.min(1, k))); line(g, c, k >= 1 ? 2.2 : 1.4, k >= 1 ? .8 : .4); };
  q.pips = (g, z, rad, n, on, c, form = 4) => { for (let i = 0; i < n; i++) { const b = -TAU / 4 + i / n * TAU; poly(g, form, 3, b, C(b) * rad * z, S(b) * rad * z); if (i < on) fill(g, c, .9); else line(g, c, 1, .3); } };
  const FX = { dart(g, f, k, z) { const x = (f.x + (f.X - f.x) * k) * z, y = (f.y + (f.Y - f.y) * k) * z, b = Math.atan2(f.Y - f.y, f.X - f.x); poly(g, 3, 2 * z + 2, b, x, y); fill(g, f.c, 1); },
    path(g, f, k, z) { g.beginPath(); f.p.forEach(([x, y], i) => { if (f.z && i) { const [a, b] = f.p[i - 1], dx = x - a, dy = y - b; g.lineTo((a + dx * .45 - dy * .1) * z, (b + dy * .45 + dx * .1) * z); g.lineTo((a + dx * .55 + dy * .1) * z, (b + dy * .55 - dx * .1) * z); } g[i ? 'lineTo' : 'moveTo'](x * z, y * z); }); line(g, f.c, 3 * (1 - k) + .5, 1 - k); },
    wave(g, f, k, z, R) { const r = (f.r ? f.r * z : R) * Math.sqrt(k); if (f.n) poly(g, f.n, r, TAU / 16); else { g.beginPath(); g.arc(0, 0, r, 0, TAU); } line(g, f.c, 3 * (1 - k) + .6, .85 * (1 - k)); },
    gold(g, f, k, z) { poly(g, 4, 6 * (1 - k * .4), TAU / 8, f.x * z, f.y * z - 16 * k); fill(g, '#ffd76a', 1 - k); line(g, '#fff0b8', 1.2, 1 - k); },
    bolt(g, f, k, z) { const x = f.x * z, y = f.y * z; g.beginPath(); g.moveTo(x + 8, y - 60); g.lineTo(x - 5, y - 34); g.lineTo(x + 6, y - 28); g.lineTo(x, y); line(g, f.c, 3 * (1 - k) + .6, 1 - k); poly(g, 6, (2 + 5 * k) * z, 0, x, y); line(g, f.c, 1.6, .8 * (1 - k)); },
    sweep(g, f, k, z, R) { const y = (k * 2 - 1) * R * 1.4; g.beginPath(); g.moveTo(-R * 1.4, y); g.lineTo(R * 1.4, y); line(g, f.c, 2.4, .7 * (1 - Math.abs(k * 2 - 1))); },
    spark(g, f, k, z) { poly(g, 4, 5 + 5 * k, 0, f.x * z, f.y * z); line(g, f.c, 1.5, 1 - k); },
    blast(g, f, k, z) { poly(g, 8, f.r * z * Math.sqrt(k), TAU / 16, f.x * z, f.y * z); fill(g, f.c, .16 * (1 - k)); line(g, f.c, 2.2, 1 - k); },
    implode(g, f, k, z, R) { for (let i = 0; i < 3; i++) { const u = Math.max(0, 1 - k - i * .12); poly(g, 6, R * u, TAU / 12 + k); line(g, f.c, 1.8, .7 * u + .1); } } };
  const old = LKUI.cardFx;
  LKUI.cardFx = (view, g, r, time, dt, z, R) => { const a = r.ac, M = r.s.M; if (a && a.fx) { g.save(); g.lineCap = 'butt'; g.lineJoin = 'miter';
      for (const k in DR) if (M[k]) DR[k](g, a, z, R, r, time, M[k]);
      for (let i = a.fx.length - 1; i >= 0; i--) { const f = a.fx[i]; if (!FX[f.k]) continue; f.t += dt; const k = f.t / f.l; if (k >= 1) { a.fx.splice(i, 1); continue; } FX[f.k](g, f, k, z, R); } g.globalAlpha = 1; g.restore(); }
    old(view, g, r, time, dt, z, R); };
})();
