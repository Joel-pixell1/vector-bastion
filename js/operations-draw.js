/* VECTOR BASTION - beeld bij operations.js: de gebieden en hun eigen vijanden. Laden na portals-draw.js, voor ui.js.
   Een gebied ligt op de grond, onder de vijanden, en is er vanaf het begin van het gevecht. Dunne lijnen, weinig licht: het gevecht blijft het belangrijkste. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, OP } = LK, { ART, COL, SIDES, poly, path, line, fill, pop, shatter, push } = BT.d, clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  /* ---------- LIJVEN ---------- maat 1, neus naar +x */
  Object.assign(COL, { vanguard: ['#ffb347', '#191106', '#ffe6bf'], leech: ['#ff8a5c', '#1b0e08', '#ffd8c7'], slinger: ['#a99aff', '#100e1f', '#e6e1ff'], icebound: ['#9fe8ff', '#0a171c', '#e8faff'], lurker: ['#93a7cf', '#0b0f18', '#e3eaf8'], breaker: ['#ff9ad5', '#1a0c15', '#ffe0f2'], eclipse: ['#7df0d8', '#081714', '#ddfff7'] });
  Object.assign(SIDES, { vanguard: 5, leech: 6, slinger: 3, icebound: 6, lurker: 4, breaker: 6, eclipse: 8 });
  const E = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); };
  /* zeshoek in een schil van losse schotsen */
  ART.icebound = (g, c, p) => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6, k = 1.02 + .05 * S(p * TAU + i * 2); path(g, [C(a - .4) * k, S(a - .4) * k, C(a) * (k + .45), S(a) * (k + .45), C(a + .4) * k, S(a + .4) * k, C(a) * .8, S(a) * .8]); g.closePath(); F(g, c[1]); E(g, c[0], .09); } poly(g, 6, .62, TAU / 12); F(g, c[1]); E(g, c[2], .11); poly(g, 6, .24, TAU / 12); F(g, c[2]); };


  /* ---------- GEBIEDEN ---------- R = bereik in pixels, z = pixels per meter, o = r.op (of een voorbeeld), s = lijndikte */
  const ring = (g, r, c, w, a) => { g.beginPath(); g.arc(0, 0, r, 0, TAU); line(g, c, w, a); };
  const MAP = OP.map = {
    grid(g, R, z, o, t, s) { for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4); path(g, [R * .98, -R * .05, R * .88, 0, R * .98, R * .05]); line(g, '#62c9f2', 1.2 * s, .5); g.restore(); } },
  };
  /* klein kaartje voor het keuzescherm */
  OP.sample = () => ({});
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { if (f) f(view, g, z, R, t, dt); const r = G.run; if (!r || !r.op || r.trial || LK.ui && LK.ui.scr && LK.ui.scr !== 'battle') return; const m = r.op.a !== 'grid' && MAP[r.op.a];
    if (!m) return; g.save(); g.lineJoin = 'miter'; m(g, R, z, r.op, t, 1); g.globalAlpha = 1; g.restore(); }; }

  /* ---------- MOMENTEN ---------- */
  const at = (f, r, n, c, l = .35, w = 1.6) => pop({ k: 'ring', x: f.x, y: f.y, r, n, c, l, w });
  const event = (f, now) => {
    if (f.k === 'shell') at(f, 5, 6, '#9fe8ff', .3);
    else if (f.k === 'break') { shatter(f.x, f.y, 'icebound', 3, 9, 26, .4); at(f, 14, 6, '#c4f2ff', .5, 2); }
    else if (OP.show) OP.show(f, now, at);
  };
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { if (view.w && r && r.s) for (const o of OP.fx.splice(0)) event(o, time);
    f(view, r, time, dt, speed);
    /* Leech: een lijn van de reactor naar het vat, zodat je ziet waar de lading heen gaat */
    if (view.w && r && r.op && r.op.re && r.s) { const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range; for (const e of r.e) if (e.on && !e.dead && e.to) { g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.beginPath(); g.moveTo(e.to.x * z, e.to.y * z); g.lineTo(e.x * z, e.y * z); g.setLineDash([5, 5]); g.lineDashOffset = -time * 30; line(g, '#ff8a5c', 2, .85); g.restore(); g.globalAlpha = 1; } }
  }; }
})();
