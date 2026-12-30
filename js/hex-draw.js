/* VECTOR BASTION - beeld bij hex.js: het landschap van een gebied. Laden na operations-draw.js. Tekent alleen.
   Bewust eenvoudig en rustig: een paar losse zeshoeken aan de randen als bergen, een raster in de kleur van het gebied en stille vakken waar de vloer iets doet.
   Een berg is een dunne rand met een donkere vulling en een kleinere zeshoek als top. Nooit binnen het bereik en nooit onder de cijfers en knoppen. */
(() => {
  const TAU = Math.PI * 2, { G, OP, HX } = LK, { poly, line, fill } = LK.BT.d, K = HX.K, U = TAU / 12;
  const SKIN = HX.SKIN = { ice: { back: '#050b12', grid: '#3f8fb0', fill: '#081521', rim: '#4a9fc4', tile: '#9fe8ff' },
    lava: { back: '#0d0706', grid: '#a34a34', fill: '#180b08', rim: '#c65f41', c: 1, tile: '#ff7d50' } };
  /* plekken als deel van het halve scherm, straal als deel van het bereik; breed scherm en telefoon */
  const WIDE = [[-.64, .06, .25], [-.88, .72, .17], [-.46, -.8, .15], [.6, .5, .27], [.87, .04, .17], [.44, -.74, .13]], TALL = [[-.88, .84, .24], [.97, -.52, .15], [.3, .97, .13]];
  const peaks = (W, H) => (W > H * 1.35 ? WIDE : TALL).map(([x, y, b]) => ({ x: x * W, y: y * H, b })).filter(m => Math.hypot(m.x, m.y) > 1.08 + m.b);
  /* n = aantal hoeken, u = draaiing, e = hoogte maal breedte, c = gevulde top; zonder die drie een gewone zeshoek */
  const hill = (g, R, k, m, s) => { const x = m.x * R, y = m.y * R, b = m.b * R, n = k.n || 6, u = k.u === undefined ? U : k.u, form = q => { if (!k.e) return poly(g, n, q, u, x, y); g.beginPath(); for (let i = 0; i < n; i++) g[i ? 'lineTo' : 'moveTo'](x + Math.cos(u + i * TAU / n) * q, y + Math.sin(u + i * TAU / n) * q * k.e); g.closePath(); };
    form(b); fill(g, k.fill, 1); line(g, k.rim, 1.3 * s, .45); form(b * .42); if (k.c) fill(g, k.rim, .3); line(g, k.rim, 1.1 * s, .32); g.globalAlpha = 1; };
  HX.paint = (g, R, o, skin, s) => { const k = SKIN[skin], d = g.getTransform().a || 1, live = HX.full || !!G.run && o === G.run.op, w = live ? g.canvas.width / d / 2 : R, h = live ? g.canvas.height / d / 2 : R, u = K.S * R, N = Math.ceil(Math.max(w, h) / u);
    g.globalAlpha = 1; if (live) { g.fillStyle = k.back; g.fillRect(-w, -h, 2 * w, 2 * h); }
    g.save(); if (!live) { g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); }
    g.beginPath(); for (let i = -N; i <= N; i++) { g.moveTo(i * u, -h); g.lineTo(i * u, h); g.moveTo(-w, i * u); g.lineTo(w, i * u); } line(g, k.grid, 1 * s, .12);
    for (const m of o.pk ? o.pk : live ? peaks(w / R, h / R) : [{ x: -.5, y: -.42, b: .3 }, { x: .52, y: .46, b: .36 }]) hill(g, R, k, m, s); g.restore(); g.globalAlpha = 1; };
  /* een vak: eerst alleen een rand die groeit, dan een zwakke vulling */
  const tile = (g, R, q, c, s) => { if (q.t < 0) return; const on = q.t >= K.tell, a = on ? Math.min(1, (q.t - K.tell) * 4, (K.tell + K.hold - q.t) * 1.2) : 0, p = HX.at(q.q, q.r), u = K.S * R * (on ? .94 : .3 + .64 * q.t / K.tell); g.beginPath(); g.rect(p.x * R - u / 2, p.y * R - u / 2, u, u); if (on) fill(g, c, .11 * a); line(g, c, 1 * s, on ? .4 * a : .3 * q.t / K.tell); };
  const map = skin => (g, R, z, o, t, s) => { const k = SKIN[skin]; HX.paint(g, R, o, skin, s); g.beginPath(); g.arc(0, 0, R, 0, TAU); line(g, k.tile, 1.2 * s, .3); for (const q of (o.hx || {}).l || []) tile(g, R, q, k.tile, s); g.globalAlpha = 1; };
  HX.map = map; OP.map.frost = map('ice'); OP.map.volcano = map('lava');
  { const f = OP.sample; OP.sample = id => LK.AN && LK.AN.skin && LK.AN.skin[id] && id !== 'grid' || id === 'frost' || id === 'volcano' ? { hx: { l: [[1, -3], [2, -3], [2, -2]].map(([q, r]) => ({ q, r, t: 3 })) } } : f(id); }
})();
