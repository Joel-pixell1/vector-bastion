/* VECTOR BASTION - beeld en klikken bij excavation.js: het blok met zijn vakken, de weg erdoor en het goud. Laden na shuffle-draw.js, voor smooth.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, DIG, EV, BT } = LK, { ART, COL, SIDES, POP, poly, path, line, fill, pop, push } = BT.d, K = EV.K.quarry, c0 = '#ffd166', W = '#fff6d8', INK = '#0b1019', ST = '#7f93b5';
  COL.quarry = COL.nugget = [c0, INK, W]; SIDES.quarry = SIDES.nugget = 4;
  ART.nugget = (g, c) => { poly(g, 4, 1, 0, 0, 0); g.fillStyle = c[1]; g.fill(); g.strokeStyle = c[0]; g.lineWidth = .2; g.stroke(); };
  ART.quarry = (g, c) => { for (let i = 0; i < 9; i++) { if (i === 3) continue; const x = (i % 3 - 1) * .62, y = ((i / 3 | 0) - 1) * .62; g.beginPath(); g.rect(x - .27, y - .27, .54, .54); g.fillStyle = c[1]; g.fill(); g.strokeStyle = i === 5 || i === 0 ? c[0] : ST; g.lineWidth = .1; g.stroke(); if (i === 5 || i === 0) { poly(g, 4, .16, 0, x, y); g.fillStyle = c[0]; g.fill(); } } };
  const cell = (g, u, c, lw, al, k) => { const h = u * .44, b = u * .1; path(g, [-h, -h + b, -h + b, -h, h - b, -h, h, -h + b, h, h - b, h - b, h, -h + b, h, -h, h - b]); g.closePath(); fill(g, INK, .94 * al); if (k) fill(g, c, k * al); line(g, c, lw, al); };
  const gem = (g, u, i, al, t) => { const q = u * [.17, .21, .3][i]; poly(g, 4, q, 0, 0, 0); fill(g, c0, .85 * al); if (i === 2) { poly(g, 4, q * 1.35 + u * .02 * S(t * 3), 0, 0, 0); line(g, W, 1.3, .8 * al); } };
  /* op de vloer: vijanden en getallen gaan eroverheen */
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, time, dt) => { f(view, g, z, R, time, dt); const r = G.run, e = r && r.s && !(LK.ui && LK.ui.scr !== 'battle') && DIG.cur(r); if (!e) return;
    const u = r.s.range * K.cell * z, al = e.aw ? Math.max(0, 1 - (e.bd / r.s.range - K.near) * 1.6) : 1, on = e.goal >= 0 && r.tgt === e;
    g.save(); g.lineCap = 'butt'; g.lineJoin = 'miter';
    for (let i = 0; i < e.ce.length; i++) { if (!(e.ce[i] > 0)) continue; const [x, y] = DIG.at(r, e, i), au = e.au[i], p = e.path.indexOf(i), way = on && p >= 0, dmg = 1 - e.ce[i] / e.ch; g.save(); g.translate(x * z, y * z); g.rotate(e.ba);
      cell(g, u, au !== undefined ? c0 : way ? W : ST, au !== undefined || way ? 1.8 : 1.2, al * (DIG.free(e, i) || way || au !== undefined ? 1 : .6), way ? .1 : 0);
      /* schade: het vak loopt vol van de kant van de toren af */
      if (dmg > .01) { g.beginPath(); g.rect(-u * .36, -u * .36, u * .72 * dmg, u * .72); fill(g, au !== undefined ? c0 : W, .3 * al); }
      if (au !== undefined) gem(g, u, au, al, time); g.restore(); }
    /* tijd: een streep achter het blok */
    if (e.pu && !e.aw) { const T = Math.max(0, e.T0 / e.TT), b = e.bd * z + u * (K.ny / 2 + .35), l = u * K.nx / 2 * .92; g.rotate(e.ba); g.beginPath(); g.moveTo(b, -l); g.lineTo(b, l); line(g, ST, 2, .35); g.beginPath(); g.moveTo(b, -l * T); g.lineTo(b, l * T); line(g, T < .25 ? '#ff6b7d' : c0, 2, .9); }
    g.globalAlpha = 1; g.restore(); }; }
  /* een vak breekt in vier hoeken */
  POP.qcell = (g, f, k, z) => { const u = f.r * z, e = 1 - (1 - k) ** 2; g.save(); g.translate(f.x * z, f.y * z); g.rotate(f.a); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4); g.translate(u * (.22 + .4 * e), u * (.22 + .4 * e)); g.rotate(e * .7); g.beginPath(); g.rect(-u * .17, -u * .17, u * .34, u * .34); line(g, f.c, 1.6 * (1 - k) + .2, .85 * (1 - k)); g.restore(); } g.restore(); };
  /* alles binnen: de rest valt uit elkaar */
  POP.qall = (g, f, k, z) => { for (const [x, y] of f.q) { const m = 1 + .25 * k, u = f.r * z * (1 - k); g.save(); g.translate(x * z * m, y * z * m); g.rotate(f.a + k * .8); g.beginPath(); g.rect(-u * .42, -u * .42, u * .84, u * .84); line(g, ST, 1.4, .8 * (1 - k)); g.restore(); } };
  { const f = LKUI.eventMore; LKUI.eventMore = a => { if (a.ev !== 'quarry') return f && f(a); const r = G.run, s = r ? r.s.range * K.cell : 4;
    if (a.k === 'qcell') { pop({ k: 'qcell', x: a.x, y: a.y, r: s, a: Math.atan2(a.y, a.x), c: a.g === undefined ? '#b9c7e0' : c0, l: .45 }); if (a.g !== undefined && !LK.quiet && LK.snd && !LK.botting) LK.snd('good'); return true; }
    if (a.k === 'qall') { const e = a.e; pop({ k: 'qall', x: 0, y: 0, r: s, a: e.ba, q: e.ce.map((c, i) => c > 0 ? DIG.at(r, e, i) : null).filter(Boolean), l: .7 }); return true; }
    return f && f(a); }; }
  window.addEventListener('click', ev => { const r = G.run; if (ev.target.id !== 'cv' || !r || r.over || !LK.ui || LK.ui.scr !== 'battle') return; const e = DIG.cur(r); if (!e || !e.pu) return;
    const b = ev.target.getBoundingClientRect(), z = Math.min(b.width, b.height) * .43 / r.s.range, x = (ev.clientX - b.left - b.width / 2) / z, y = (ev.clientY - b.top - b.height / 2) / z, s = r.s.range * K.cell; let n = -1, m = 1e9;
    for (let i = 0; i < e.ce.length; i++) { const [p, q] = DIG.at(r, e, i), t = Math.hypot(p - x, q - y) * (e.au[i] !== undefined ? .8 : 1); if (e.ce[i] > 0 && t < m) { m = t; n = i; } }
    if (m > s * .95 || !DIG.tap(r, n)) return; ev.stopPropagation(); ev.preventDefault(); if (!LK.quiet && LK.snd) LK.snd('tab'); }, true);
})();
