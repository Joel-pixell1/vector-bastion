/* VECTOR BASTION - gewicht in het gevecht. Laden na alle andere beeldbestanden, voor smooth.js. Alleen beeld: de regels veranderen niet.
   1 een treffer drukt een vijand even in  2 een vijand breekt kapot volgens wat hem raakte  3 bazen komen op en vallen in stappen  4 het veld groeit mee met de waves.
   Alles gaat door calm.js. Stukken vliegen nooit naar de toren. Sterktes in K. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT } = LK;
  const K = LKUI.IMPACT = {
    dent: .16, gap: .12, push: .3, squash: .22, crit: 1.7,   /* seconden per deuk, rust ertussen, terugslag (deel van de maat), indeuken, factor voor crit */
    pieces: [14, 8], field: 1                                /* zoveel brekende vijanden tegelijk [rustig, eraf als het vol is], sterkte van het veld */
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, rnd = (i, s) => { const v = S(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
  const calm = () => LKUI.calm ? LKUI.calm.load : 0;
  const dents = new Map(), bits = [], ends = [], intros = []; let now = 0, run = null, last = 0, spd = 1;

  /* ---------- treffers ---------- */
  const hit = (e, dmg, crit, src) => {
    if (!crit && src !== 'shot' && !(dmg > e.max * .04)) return;
    const o = dents.get(e.id); if (o && now - o.t < K.gap && !(crit && !o.c)) return;
    if (dents.size > 120) dents.clear(); dents.set(e.id, { t: now, c: crit ? 1 : 0 });
  };
  /* de vorm schuift van de toren af en wordt in die richting korter. x, y = plek ten opzichte van de toren, r = maat in pixels */
  const dent = (g, id, x, y, r) => {
    const o = dents.get(id); if (!o) return false; const k = (now - o.t) / K.dent; if (k >= 1 || k < 0) return false;
    const q = (1 - k) * (1 - k) * (o.c ? K.crit : 1) * (1 - .5 * calm()), a = Math.atan2(y, x), m = r * K.push * q;
    g.translate(C(a) * m, S(a) * m); g.translate(x, y); g.rotate(a); g.scale(1 - K.squash * q, 1 + K.squash * .6 * q); g.rotate(-a); g.translate(-x, -y); return true;
  };

  /* ---------- hoe een vijand kapot gaat ---------- */
  const BY = { inferno: 'burn', cryo: 'ice', tesla: 'shock', poison: 'melt', hydra: 'melt', prism: 'cut', constel: 'cut', magnet: 'crush', ironwood: 'wood' };
  const style = (e, src) => {
    if (src === 'tox') return 'melt';
    if (src === 'rail' || src === 'twr') return 'cut';
    const w = run && run.s && run.s.w;
    if (w && (src === 'weapon' || src === 'dot') && BY[w.id]) return BY[w.id];
    return e.chT > 0 || e.slT > 0 ? 'ice' : null;   /* gewone schoten: zoals het was */
  };
  const colOf = e => (LKUI.enemyColors[e.sk ? 'sw_' + e.sk : e.k] || LKUI.enemyColors.basic)[0];
  const sidesOf = e => BT.d.SIDES[e.sk ? 'sw_' + e.sk : e.k] || 4;
  /* true = hier is het afgehandeld, false = de gewone scherven */
  const take = (e, src) => {
    if (e.T.boss) { if (ends.length < 3) ends.push({ x: e.x, y: e.y, r: e.sz, n: Math.max(6, sidesOf(e)), c: (e.ti || e.bs || {}).c || colOf(e), t: 0, l: spd > 4 ? .7 : 1.35 }); intros.length = 0; return true; }
    if (e.k === 'swarm') return false;
    const s = style(e, src); if (!s || bits.length >= Math.round(K.pieces[0] - K.pieces[1] * calm())) return false;
    bits.push({ x: e.x, y: e.y, r: e.sz, n: sidesOf(e), c: colOf(e), s, t: 0, l: (s === 'ice' ? .75 : .6) * (spd > 4 ? .7 : 1), seed: e.id % 97 }); return true;
  };
  const arrive = f => { if (intros.length < 3) intros.push({ x: f.x, y: f.y, c: f.c, n: f.titan ? 6 : 8, t: 0, l: spd > 4 ? .7 : 1.2 }); };
  LKUI.impact = { hit, dent, take, arrive };

  const poly = (g, n, r, a = 0, x = 0, y = 0) => { g.beginPath(); for (let i = 0; i < n; i++) { const q = a + i / n * TAU; g[i ? 'lineTo' : 'moveTo'](x + C(q) * r, y + S(q) * r); } g.closePath(); };
  const line = (g, c, w, a) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, fill = (g, c, a) => { g.globalAlpha = a; g.fillStyle = c; g.fill(); };
  const edge = (g, p, q, c, w, a) => { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); line(g, c, w, a); };
  const corners = (n, r, a, x, y) => Array.from({ length: n }, (_, i) => [x + C(a + i / n * TAU) * r, y + S(a + i / n * TAU) * r]);

  const STYLE = {
    /* door midden: twee schone helften schuiven opzij, met een dunne witte snede */
    cut(g, p, k, x, y, r, a) {
      for (const m of [-1, 1]) { const nx = C(a + Math.PI / 2) * m, ny = S(a + Math.PI / 2) * m, d = r * .75 * (1 - (1 - k) ** 2);
        g.save(); g.translate(nx * d, ny * d); g.beginPath(); g.moveTo(x - C(a) * r * 2, y - S(a) * r * 2); g.lineTo(x + C(a) * r * 2, y + S(a) * r * 2); g.lineTo(x + C(a) * r * 2 + nx * r * 2, y + S(a) * r * 2 + ny * r * 2); g.lineTo(x - C(a) * r * 2 + nx * r * 2, y - S(a) * r * 2 + ny * r * 2); g.closePath(); g.clip();
        poly(g, p.n, r, a + Math.PI, x, y); fill(g, p.c, .16 * (1 - k)); line(g, p.c, 2.2, 1 - k); g.restore(); }
      edge(g, [x - C(a) * r * 1.7, y - S(a) * r * 1.7], [x + C(a) * r * 1.7, y + S(a) * r * 1.7], '#ffffff', 1.4, .9 * clamp(1 - k * 3));
    },
    /* verbrand tot alleen de omtrek; een paar gloeiende punten drijven van de toren weg */
    burn(g, p, k, x, y, r, a) {
      poly(g, p.n, r * (1 - .25 * k), a + Math.PI, x, y); fill(g, '#160a04', .8 * (1 - k)); line(g, k < .25 ? '#ffd9a0' : '#ff7a3c', 2.4 - 1.6 * k, 1 - k * k);
      g.globalAlpha = .9 * (1 - k); g.fillStyle = '#ff9d42'; for (let i = 0; i < 4; i++) { const q = a + (rnd(i, p.seed) - .5) * 1.8, d = r * (.4 + 1.3 * k * (.5 + rnd(i + 5, p.seed))); g.fillRect(x + C(q) * d - 1.5, y + S(q) * d - 1.5, 3 * (1 - k * .5), 3 * (1 - k * .5)); }
    },
    /* even bevroren, dan in ijsdriehoeken */
    ice(g, p, k, x, y, r, a) {
      if (k < .3) { poly(g, p.n, r, a + Math.PI, x, y); fill(g, '#cfefff', .35); line(g, '#ffffff', 2.2, 1); return; }
      const q = (k - .3) / .7, P = corners(p.n, r, a + Math.PI, x, y);
      for (let i = 0; i < p.n; i++) { const A = P[i], B = P[(i + 1) % p.n], mx = (A[0] + B[0]) / 2 - x, my = (A[1] + B[1]) / 2 - y, l = Math.hypot(mx, my) || 1, d = r * .9 * (1 - (1 - q) ** 3);
        g.save(); g.translate(mx / l * d + C(a) * d * .5, my / l * d + S(a) * d * .5); g.beginPath(); g.moveTo(x + mx * .25, y + my * .25); g.lineTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.closePath(); fill(g, '#9fe8ff', .22 * (1 - q)); line(g, '#e4f8ff', 1.2, 1 - q * q); g.restore(); }
    },
    /* de omtrek slaat om in een zigzag en dooft */
    shock(g, p, k, x, y, r, a) {
      if (k > .45 && (k * 14 | 0) % 2) return; const P = corners(p.n, r * (1 + .15 * k), a + Math.PI, x, y), f = k * 10 | 0;
      g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 0; i < p.n; i++) { const A = P[i], B = P[(i + 1) % p.n]; for (let j = 1; j < 3; j++) g.lineTo(A[0] + (B[0] - A[0]) * j / 3 + (rnd(i * 3 + j, f + p.seed) - .5) * r * .8, A[1] + (B[1] - A[1]) * j / 3 + (rnd(i + j * 7, f + p.seed) - .5) * r * .8); g.lineTo(B[0], B[1]); }
      line(g, '#c79bff', 3.6, .3 * (1 - k)); line(g, '#f1e6ff', 1.2, 1 - k);
    },
    /* zakt in tot druppels */
    melt(g, p, k, x, y, r, a) {
      if (k < .6) { const q = 1 - k / .6; poly(g, p.n, r * (.35 + .65 * q), a + Math.PI + k, x, y); fill(g, '#b4f03c', .2 * q); line(g, '#b4f03c', 2, q); }
      for (let i = 0; i < p.n; i++) { const q = i / p.n * TAU + p.seed, d = r * (.5 + .8 * k); poly(g, 8, r * .2 * (1 - k), 0, x + C(q) * d, y + S(q) * d); fill(g, '#b4f03c', .85 * (1 - k)); }
    },
    /* de zijden worden naar het eigen midden getrokken */
    crush(g, p, k, x, y, r, a) {
      const q = k * k, P = corners(p.n, r * (1 - .9 * q), a + Math.PI + 3 * q, x, y);
      for (let i = 0; i < p.n; i++) { const A = P[i], B = P[(i + 1) % p.n], u = .5 - .5 * (1 - .5 * k); edge(g, [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u], [B[0] - (B[0] - A[0]) * u, B[1] - (B[1] - A[1]) * u], '#7d95ff', 2.2, 1 - q); }
      if (k > .75) { poly(g, 4, r * (k - .75) * 3, TAU / 8, x, y); line(g, '#dfe5ff', 1.2, (1 - k) * 4); }
    },
    /* splijt in groene ruiten */
    wood(g, p, k, x, y, r, a) {
      for (let i = 0; i < p.n; i++) { const q = a + i / p.n * TAU, d = r * (.35 + .9 * (1 - (1 - k) ** 2)), X = x + C(q) * d + C(a) * r * k, Y = y + S(q) * d + S(a) * r * k, l = r * .55 * (1 - k * .5);
        g.beginPath(); g.moveTo(X + C(q) * l, Y + S(q) * l); g.lineTo(X - S(q) * l * .4, Y + C(q) * l * .4); g.lineTo(X - C(q) * l, Y - S(q) * l); g.lineTo(X + S(q) * l * .4, Y - C(q) * l * .4); g.closePath(); fill(g, '#46d95f', .2 * (1 - k)); line(g, '#8ff0a0', 1.3, 1 - k * k); }
    }
  };
  /* baas verslagen: eerst de buitenplaten, dan de ring, dan de kern */
  function finale(g, p, k, x, y, r) {
    const out = v => 1 - (1 - clamp(v)) ** 3;
    if (k < .18) { poly(g, p.n, r, 0, x, y); fill(g, p.c, .25); line(g, '#ffffff', 2.5, 1); }
    { const q = out((k - .12) / .75), P = corners(p.n, r, 0, x, y); if (k >= .12) for (let i = 0; i < p.n; i++) { const A = P[i], B = P[(i + 1) % p.n], mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, dx = (mx - x) / r, dy = (my - y) / r, s = (i % 2 ? 1 : -1) * q * .9, rot = v => [mx + dx * r * 1.3 * q + (v[0] - mx) * C(s) - (v[1] - my) * S(s), my + dy * r * 1.3 * q + (v[0] - mx) * S(s) + (v[1] - my) * C(s)]; edge(g, rot(A), rot(B), p.c, 3, 1 - clamp((k - .45) * 2.2)); } }
    if (k < .72) { const q = out((k - .38) / .34); poly(g, p.n, r * (.66 + 1.1 * q), TAU / p.n / 2 + q, x, y); line(g, p.c, 2, k < .38 ? .9 : .9 * (1 - q)); }
    if (k < .66) { poly(g, 4, r * (.34 + .08 * S(k * 60)), TAU / 8 + k * 4, x, y); fill(g, '#ffffff', .85); }
    else { const q = out((k - .66) / .34); poly(g, p.n, r * (.4 + 2.4 * q), q * .5, x, y); line(g, '#ffffff', 2 * (1 - q) + .5, .8 * (1 - q)); g.beginPath(); for (let i = 0; i < 12; i++) { const u = i / 12 * TAU + .2, a = r * (.5 + 1.8 * q), b = a + r * .5 * (1 - q); g.moveTo(x + C(u) * a, y + S(u) * a); g.lineTo(x + C(u) * b, y + S(u) * b); } line(g, p.c, 1.8, 1 - q); }
  }
  /* opkomst: losse hoekstukken sluiten zich om de baas */
  function intro(g, p, k, x, y, r) {
    const q = 1 - (1 - clamp(k / .75)) ** 3, R = r * (3.4 - 2.1 * q), a = (1 - q) * 1.2, P = corners(p.n, R, a, x, y), a0 = clamp(k * 5) * (1 - clamp((k - .8) * 5));
    for (let i = 0; i < p.n; i++) { const A = P[i], B = P[(i + 1) % p.n], L = P[(i + p.n - 1) % p.n], u = .15 + .3 * q; edge(g, [A[0] + (L[0] - A[0]) * u, A[1] + (L[1] - A[1]) * u], A, p.c, 2.6, a0); edge(g, A, [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u], p.c, 2.6, a0); }
    if (k > .7) { const u = (k - .7) / .3; poly(g, p.n, r * (1.3 + 1.6 * u), 0, x, y); line(g, p.c, 1.6, .7 * (1 - u)); }
  }

  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed = 1) => {
    spd = speed; const t = performance.now() / 1000; let step = last ? Math.min(.05, t - last) : 0; if (t - last > .4 || run !== r) { bits.length = ends.length = intros.length = 0; dents.clear(); step = 0; } last = t; now = t; run = r;
    f(view, r, time, dt, speed);
    const { g, w, h, d } = view; if (!w || !r || !r.s || !(bits.length || ends.length || intros.length)) return;
    const z = Math.min(w, h) * .43 / r.s.range, sdt = step * Math.min(2, Math.max(1, speed));
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter';
    for (let i = bits.length - 1; i >= 0; i--) { const p = bits[i]; p.t += sdt; const k = p.t / p.l; if (k >= 1) { bits.splice(i, 1); continue; } const x = p.x * z, y = p.y * z; g.save(); STYLE[p.s](g, p, k, x, y, Math.max(8, p.r * z * 1.15), Math.atan2(y, x)); g.restore(); }
    for (let i = ends.length - 1; i >= 0; i--) { const p = ends[i]; p.t += step; const k = p.t / p.l; if (k >= 1) { ends.splice(i, 1); continue; } finale(g, p, k, p.x * z, p.y * z, Math.max(22, p.r * z * 1.25)); }
    for (let i = intros.length - 1; i >= 0; i--) { const p = intros[i]; p.t += step; const k = p.t / p.l; if (k >= 1) { intros.splice(i, 1); continue; }
      let b = p.e; if (!b) { let m = 1e9; for (const e of r.e) if (e.T.boss && !e.dead) { const q = (e.x - p.x) ** 2 + (e.y - p.y) ** 2; if (q < m) { m = q; b = p.e = e; } } }
      if (b && b.dead) { intros.splice(i, 1); continue; } intro(g, p, k, (b ? b.x : p.x) * z, (b ? b.y : p.y) * z, Math.max(22, (b ? b.sz : 6) * z * 1.25)); }
    g.restore();
  }; }

  /* ---------- het veld groeit mee ---------- lijnen en licht buiten en onder het gevecht, in de kleur van de arena. Niets beweegt naar de toren. */
  const HUE = ['#8b7bff', '#ff6bb5', '#ffc46b'];
  const field = (g, z, R, w, h, wave, col, t) => {
    const up = (a, b) => clamp((wave - a) / (b - a)), q = K.field * (1 - .4 * calm()), c2 = HUE[Math.floor(Math.max(0, wave - 100) / 100) % 3];
    g.save(); g.lineJoin = 'miter';
    /* licht binnen het bereik: van arenakleur naar een tweede kleur */
    for (const [c, a] of [[col, up(30, 110) * (1 - up(110, 190))], [c2, up(110, 190)]]) if (a > 0) { const l = g.createRadialGradient(0, 0, R * .15, 0, 0, R); l.addColorStop(0, c + '00'); l.addColorStop(1, c + '2e'); g.globalAlpha = a * q; g.fillStyle = l; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); }
    /* diepte: veelhoeken om het veld, steeds een erbij */
    const n = 6 + 2 * Math.min(3, Math.floor(wave / 100));
    [[1.13, 15, c2], [1.3, 60, col], [1.5, 110, c2], [1.74, 180, col]].forEach(([m, at, c], i) => { const a = up(at, at + 40); if (!a) return; poly(g, n, R * m, (i % 2 ? TAU / n / 2 : 0) + t * .006 * (i % 2 ? 1 : -1)); line(g, wave > 100 ? c : col, i ? 1.2 : 1.6, (.24 - .035 * i) * a * q);
      if (wave > at + 80) { for (const [x, y] of corners(n, R * m, (i % 2 ? TAU / n / 2 : 0) + t * .006 * (i % 2 ? 1 : -1), 0, 0)) { g.globalAlpha = .3 * up(at + 80, at + 120) * q; g.fillStyle = col; g.fillRect(x - 2, y - 2, 4, 4); } } });
    /* stralen buiten het bereik */
    if (wave > 40) { const m = wave > 140 ? 24 : 12; g.beginPath(); for (let i = 0; i < m; i++) { const u = i / m * TAU + TAU / 48; g.moveTo(C(u) * R * 1.04, S(u) * R * 1.04); g.lineTo(C(u) * R * (i % 2 ? 1.3 : 1.7), S(u) * R * (i % 2 ? 1.3 : 1.7)); } line(g, col, 1, .13 * up(40, 90) * q); }
    /* binnen het bereik: een dunne tweede maatring */
    if (wave > 130) { g.setLineDash([2, 10]); g.beginPath(); g.arc(0, 0, R * .5, 0, TAU); line(g, c2, 1.4, .3 * up(130, 170) * q); g.beginPath(); g.arc(0, 0, R * .84, 0, TAU); line(g, c2, 1.4, .22 * up(200, 240) * q); g.setLineDash([]); }
    g.restore();
  };
  LKUI.impactField = field;
  /* het meegroeiende veld beweegt bijna niet: het wordt bij de achtergrond getekend en hooguit eens per seconde opnieuw */
  LKUI.backdrop = (view, R, t) => { const r = G.run; if (!r || r.trial || view === LKUI.homeView || LK.ui && LK.ui.scr !== 'battle') return view.bg;
    const a = LK.AN && LK.AN.area(r.tier), o = a && LK.OP && LK.OP.A && LK.OP.A[a], col = o && /^#[0-9a-f]{6}$/i.test(o.c) ? o.c : '#62c9f2', key = [r.wave, col, Math.round(calm() * 10), t | 0, r.s.range].join();
    let B = view.back; if (!B || B.bg !== view.bg) { B = view.back = document.createElement('canvas'); B.width = view.bg.width; B.height = view.bg.height; B.bg = view.bg; }
    if (B.key !== key) { B.key = key; const g = B.getContext('2d'), d = view.d; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, B.width, B.height); g.drawImage(view.bg, 0, 0); g.setTransform(d, 0, 0, d, 0, 0); g.save(); g.translate(view.w / 2, view.h / 2); field(g, R / r.s.range, R, view.w, view.h, r.wave, col, t | 0); g.restore(); }
    return B; };
})();
