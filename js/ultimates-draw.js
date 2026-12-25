/* VECTOR BASTION - Ultimate Weapons op het slagveld. Laden na neon.js, voor ui.js. Tekent alleen; verandert niets aan de regels.
   LKUI.ultEvent(view, r, t, a, b, c)   vanuit G.fx in ui.js; geeft true als dit bestand het effect tekent
   LKUI.drawUltimates(view, g, r, time, dt, z, R)   vanuit LKUI.overlay in neon.js, oorsprong in de toren, z = pixels per eenheid
   Alleen rechte lijnen en veelhoeken. Bij hoge snelheid worden effecten ingekort en samengevoegd. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, D } = LK;
  const rnd = (i, s = 0) => { const v = S(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const sub = (g, n, r, a = 0, x = 0, y = 0) => { for (let i = 0; i <= n; i++) { const q = a + i / n * TAU; g[i ? 'lineTo' : 'moveTo'](x + C(q) * r, y + S(q) * r); } };
  const poly = (g, n, r, a, x, y) => { g.beginPath(); sub(g, n, r, a, x, y); g.closePath(); };
  const line = (g, c, w, a = 1) => { g.globalAlpha = clamp(a); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, fill = (g, c, a = 1) => { g.globalAlpha = clamp(a); g.fillStyle = c; g.fill(); };
  const neon = (g, c, w, a = 1) => { line(g, c, w * 4, .09 * a); line(g, c, w * 1.4, .6 * a); line(g, '#ffffff', w * .5, .5 * a); };
  const glow = (g, x, y, r, c, a) => { if (!isFinite(x + y + r)) { console.error('glow', x, y, r, c, new Error().stack); return; } const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c + '00'); g.globalAlpha = clamp(a * .5); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const COL = id => D.UW[id].col, spd = () => (G.S.set.speed || 1);
  /* stand per slagveld; een nieuw gevecht begint schoon */
  const st = (view, r) => { if (!view.ult || view.ult.r !== r) view.ult = { r, l: [], on: {}, call: [], dome: r.dome || 0, domeMax: r.dome || 0, hit: 0, pulse: 0, start: 1 }; return view.ult; };
  const add = (u, f, max) => { f.t = 0; let n = 0, first = -1; for (let i = 0; i < u.l.length; i++) if (u.l[i].k === f.k) { n++; if (first < 0) first = i; } if (n >= max) u.l.splice(first, 1); u.l.push(f); };
  const pct = v => Math.round(v * 100) + '%', mul = v => 'x' + (Math.round(v * 10) / 10);
  const SAY = { gold: () => 'Coins ' + mul(G.uwVal('gold', 0)), chrono: () => 'Enemies ' + pct(G.uwVal('chrono', 0)) + ' slower', poison: () => 'Damage every second', hole: () => 'Pulls enemies in', wave: () => 'Hits every enemy', missile: () => 'Strongest enemies targeted', dome: () => 'Blocks ' + Math.round(G.run.dome) + ' hits' };
  const call = (u, id) => { if (spd() > 6 || id === 'gold') return;   
    const o = u.call.find(q => q.id === id); if (o) { o.t = Math.min(o.t, .2); return; } if (u.call.length > 1) u.call.shift(); u.call.push({ id, t: 0, s: SAY[id]() }); };

  LKUI.ultEvent = (view, r, t, a, b, c) => {
    const u = st(view, r);
    if (t === 'uw') { add(u, { k: 'start', id: a, l: .9 }, 5); call(u, a); return true; }
    if (t === 'kill') return false;   
    if (t === 'chain') { add(u, { k: 'arc', p: a, l: .34, s: Math.random() * 99 }, 12); return true; }
    if (t === 'missile') { const now = u.now || 0; if (!(now - u.mt < .3)) call(u, 'missile'); u.mt = now; add(u, { k: 'msl', x: a, y: b, l: 1, s: Math.random() * 99 }, 24); return true; }
    if (t === 'nova' && b === '#ff5c8a') { add(u, { k: 'front', l: 1.15 }, 2); call(u, 'wave'); return true; }
    if (t === 'nova' && b === '#5ce1c6') { add(u, { k: 'burst', rad: a, l: .95 }, 2); return true; }
    if (t === 'dome') u.hit = 1;
    return false;
  };

  const zig = (g, x, y, X, Y, s, amp) => { const n = Math.max(3, Math.round(Math.hypot(X - x, Y - y) / 16)), l = Math.hypot(X - x, Y - y) || 1, nx = -(Y - y) / l, ny = (X - x) / l; g.moveTo(x, y); for (let i = 1; i < n; i++) { const o = (rnd(i, s) - .5) * 2 * amp; g.lineTo(x + (X - x) * i / n + nx * o, y + (Y - y) * i / n + ny * o); } g.lineTo(X, Y); };
  const coin = (g, x, y, r, a, w, al) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(Math.max(.18, Math.abs(w)), 1); poly(g, 6, r, TAU / 12); fill(g, '#3a2a08', al); line(g, '#ffd166', 1.8, al); poly(g, 4, r * .42); fill(g, '#fff0b8', al); g.restore(); };
  /* haken om een doelwit */
  const brackets = (g, x, y, q) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(x + a * q, y + b * q * .45); g.lineTo(x + a * q, y + b * q); g.lineTo(x + a * q * .45, y + b * q); } };

  /* ---------- MOMENTEN ---------- f.t / f.l = q */
  const FX = {
    /* bliksem: van de toren naar het eerste doel, dan van vijand naar vijand, met zijtakken en een vonk op elk doel */
    arc(g, f, q, o) { const { z } = o, c = COL('chain'), p = f.p, s = f.s + Math.floor(f.t / .05), al = 1 - q * q; g.beginPath(); zig(g, 0, 0, p[0] * z, p[1] * z, s, 7); neon(g, c, 1.2, .7 * al);
      g.beginPath(); for (let j = 2; j < p.length; j += 2) zig(g, p[j - 2] * z, p[j - 1] * z, p[j] * z, p[j + 1] * z, s + j, 9); neon(g, c, 2.1, al);
      g.beginPath(); for (let j = 0; j < p.length; j += 2) { const x = p[j] * z, y = p[j + 1] * z; for (let i = 0; i < 1; i++) { const a = rnd(j + i, s) * TAU, l = 14 + 16 * rnd(j, s + i); zig(g, x, y, x + C(a) * l, y + S(a) * l, s + i + j, 4); } } line(g, '#d8eefa', 1.1, al);
      g.beginPath(); for (let j = 0; j < p.length; j += 2) sub(g, 4, 6 + 16 * q, q * 2 + j, p[j] * z, p[j + 1] * z); line(g, c, 1.8, al); },
    /* raket: waaiert uit de toren, slaat in als een zeshoek; het spoor blijft even hangen */
    msl(g, f, q, o) { const { z } = o, c = COL('missile'), X = f.x * z, Y = f.y * z, L = Math.hypot(X, Y) || 1, m = (rnd(1, f.s) - .5) * 1.5 * L, mx = X * .45 - Y / L * m, my = Y * .45 + X / L * m, k = clamp(f.t / .16), at = v => [2 * v * (1 - v) * mx + v * v * X, 2 * v * (1 - v) * my + v * v * Y];
      const v0 = clamp((f.t - .2) / .55), N = 12; g.beginPath(); for (let i = 0; i <= N; i++) { const p = at(v0 + (k - v0) * i / N); g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } if (k > v0) neon(g, c, 1.8, .85 * (1 - q));
      if (k < 1) { const p = at(k), n = at(Math.min(1, k + .05)), a = Math.atan2(n[1] - p[1], n[0] - p[0]); g.save(); g.translate(p[0], p[1]); g.rotate(a); g.beginPath(); g.moveTo(17, 0); g.lineTo(-8, 7); g.lineTo(-3, 0); g.lineTo(-8, -7); g.closePath(); fill(g, '#ffffff'); line(g, c, 2); g.restore(); g.beginPath(); brackets(g, X, Y, 34 - 18 * k); line(g, '#ffd0bd', 1.8, k); return; }
      const u = clamp((f.t - .16) / .6); if (u >= 1) return; const B = 10 * z, e = Math.sqrt(u); glow(g, X, Y, B * 1.15, c, .5 * (1 - u)); poly(g, 6, B * e, u * .8 + f.s, X, Y); neon(g, c, 2.4 * (1 - u) + .6, 1 - u); poly(g, 4, B * .5 * (1 - u), u * 3, X, Y); fill(g, '#fff4d8', 1 - u); g.beginPath(); for (let i = 0; i < 8; i++) { const a = f.s + i / 8 * TAU, l = B * (.4 + e * .9); g.moveTo(X + C(a) * l, Y + S(a) * l); g.lineTo(X + C(a) * (l + 14 * (1 - u)), Y + S(a) * (l + 14 * (1 - u))); } line(g, '#ffd0bd', 1.8, 1 - u); },
    /* schokfront: een 24-hoekige muur van licht die over het hele scherm rolt */
    front(g, f, q, o) { const { W, H } = o, c = COL('wave'), M = Math.hypot(W, H) / 2 * 1.08, e = 1 - (1 - q) * (1 - q), n = 24;
      if (q < .3) glow(g, 0, 0, M * .45, c, .5 * (1 - q / .3));
      for (let i = 0; i < 2; i++) { const r = M * e - i * 26 * (1 + q); if (r <= 0) continue; poly(g, n, r, i * .13); if (i) line(g, c, 3 - i * .6, (.6 - i * .13) * (1 - q)); else { line(g, c, 18, .08 * (1 - q)); neon(g, c, 3, .8 * (1 - q * q)); } }
      const r = M * e; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, w = .035, l = r + 10, m = 24 + 22 * rnd(i, 3); g.moveTo(C(a - w) * l, S(a - w) * l); g.lineTo(C(a) * (l + m), S(a) * (l + m)); g.lineTo(C(a + w) * l, S(a + w) * l); } line(g, '#ffc2d3', 1.5, .6 * (1 - q));
      for (const v of o.r.e) { if (v.dead) continue; const d = Math.hypot(v.x, v.y) * o.z, k = 1 - Math.abs(r - 30 - d) / 60; if (k > 0) { poly(g, 4, Math.max(10, v.sz * o.z) * (1.4 + .7 * (1 - k)), TAU / 8, v.x * o.z, v.y * o.z); line(g, '#ffffff', 2.4, k); } } },
    /* koepel barst: driehoekige platen vliegen weg */
    burst(g, f, q, o) { const { z } = o, c = COL('dome'), e = Math.sqrt(q), r = f.rad * z * e; glow(g, 0, 0, f.rad * z, c, .4 * (1 - q)); poly(g, 12, r, q * .5); neon(g, c, 3.2 * (1 - q) + .6, 1 - q); poly(g, 12, r * .8, -q * .5); line(g, c, 1.6, .7 * (1 - q));
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .1 * rnd(i), l = (13 + (f.rad * (.6 + .4 * rnd(i, 1)) - 13) * e) * z; poly(g, 3, (i % 2 ? 1.7 : 2.6) * z * (1 - q * .5), a + q * 5 * (rnd(i, 2) - .5), C(a) * l, S(a) * l); fill(g, '#0c2b27', .8 * (1 - q)); line(g, i % 3 ? c : '#ffffff', 1.8, 1 - q); } },
    /* begin van een wapen met een duur */
    start(g, f, q, o) { const { z, R, r } = o, c = COL(f.id), e = 1 - (1 - q) ** 3;
      if (f.id === 'gold') { glow(g, 0, 0, R * 1.1, c, .55 * (1 - q)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, l = R * (.12 + .7 * e); coin(g, C(a) * l, S(a) * l, 10, a, C(q * 9 + i), .8 * (1 - q * q)); } g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; g.moveTo(C(a) * R * e * .5, S(a) * R * e * .5); g.lineTo(C(a) * R * e, S(a) * R * e); } line(g, '#ffe9b0', 1.4, .35 * (1 - q)); }
      else if (f.id === 'chrono') { for (let i = 0; i < 3; i++) { poly(g, 12, R * 1.12 * clamp(e * 1.25 - i * .12), TAU / 24 + (1 - e) * (i % 2 ? 2 : -2)); neon(g, c, 2.6 - i * .6, (1 - q) * (1 - i * .25)); } }
      else if (f.id === 'poison') { for (let i = 0; i < 2; i++) { poly(g, 6, R * 1.15 * clamp(e - i * .15), i * .3); neon(g, c, 2.6, (1 - q) * (1 - i * .4)); } glow(g, 0, 0, R, c, .4 * (1 - q)); }
      else if (f.id === 'hole') { const x = r.hx * z, y = r.hy * z, B = G.uwVal('hole', 0) * z; g.beginPath(); g.moveTo(0, 0); g.lineTo(x, y); line(g, c, 5 * (1 - q), 1 - q); for (let i = 0; i < 3; i++) { poly(g, 8, B * (2.1 - i * .4) * (1 - e) + B * .2, e * 3 + i, x, y); neon(g, c, 2.4, (1 - q) * .9); } } }
  };

  /* ---------- ZOLANG HET WAPEN AAN STAAT ---------- k = 0..1 zichtbaarheid, p = deel van de duur dat over is */
  const rim = (g, R, p, c, k) => { g.beginPath(); const n = 72, m = Math.ceil(n * p); for (let i = 0; i < m; i++) { const a = -Math.PI / 2 + i / n * TAU; g.moveTo(C(a) * R, S(a) * R); g.lineTo(C(a + .055) * R, S(a + .055) * R); } line(g, c, 5, .1 * k); line(g, c, 2, .7 * k); };
  const RUN = {
    gold(g, k, p, o) { const { z, R, t, r, u } = o, c = COL('gold'); glow(g, 0, 0, R * .75, c, .2 * k);
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + t * .12; g.beginPath(); g.moveTo(C(a - .02) * R * .19, S(a - .02) * R * .19); g.lineTo(C(a - .09) * R, S(a - .09) * R); g.lineTo(C(a + .09) * R, S(a + .09) * R); g.lineTo(C(a + .02) * R * .19, S(a + .02) * R * .19); fill(g, c, .035 * k); }
      const P = 1 + .28 * u.pulse; poly(g, 6, R * .185 * P, t * .6); neon(g, c, 2.2 + 2 * u.pulse, k); poly(g, 6, R * .235 * P, -t * .4); line(g, c, 1.2, .35 * k);
      g.beginPath(); for (const e of r.e) if (!e.dead && e.gh <= 0) sub(g, 6, Math.max(12, e.sz * z * 1.55), t + e.id, e.x * z, e.y * z); line(g, c, 1.2, .35 * k); rim(g, R * 1.035, p, c, k); },
    chrono(g, k, p, o) { const { z, R, t, r } = o, c = COL('chrono'), B = R * 1.12; poly(g, 12, B, TAU / 24); fill(g, '#7a5cff', .05 * k); neon(g, c, 1.8, .8 * k); poly(g, 12, B * .78, -t * .06); line(g, c, 1.2, .3 * k); poly(g, 12, B * .5, t * .06); line(g, c, 1.2, .3 * k);
      g.beginPath(); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, l = i % 5 ? .955 : .9; g.moveTo(C(a) * B * l, S(a) * B * l); g.lineTo(C(a) * B * .98, S(a) * B * .98); } line(g, '#d9ccff', 1.1, .4 * k);
      /* wijzer loopt terug van twaalf uur, in schokjes: zoveel tijd is er nog */
      const a = -Math.PI / 2 + TAU * Math.ceil(p * 60) / 60; g.beginPath(); g.moveTo(C(a) * R * .17, S(a) * R * .17); g.lineTo(C(a) * B * .88, S(a) * B * .88); neon(g, c, 1.8, .75 * k); g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 24; i++) { const q = -Math.PI / 2 + (a + Math.PI / 2) * i / 24; g.lineTo(C(q) * B * .88, S(q) * B * .88); } g.closePath(); fill(g, c, .055 * k);
      g.beginPath(); const E2 = r.e.filter(e => !e.dead && !e.T.heavy && e.d < r.s.range + 10); for (const e of E2) { const q = Math.max(11, e.sz * z * 1.5); brackets(g, e.x * z, e.y * z, q); } line(g, '#d9ccff', 1.3, .5 * k); g.beginPath(); for (const e of E2) for (let i = 1; i < 2; i++) { const l = e.sz * z * 1.3 + i * 8, q = 8 - i * 1.6, x = e.x * z + e.c * l, y = e.y * z + e.s * l; g.moveTo(x - e.s * q, y + e.c * q); g.lineTo(x + e.s * q, y - e.c * q); } line(g, c, 1.6, .6 * k); },
    poison(g, k, p, o) { const { z, R, t, r } = o, c = COL('poison'), B = R * 1.06, h = R / 7.5, w = h * 1.732; glow(g, 0, 0, B * 1.1, c, .16 * k);
      /* zeshoekige tegels die in golven oplichten; het gif kruipt van de toren naar buiten */
      const L = [[], [], []]; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const x = (i + (j & 1) * .5) * w, y = j * h * 1.5, d = Math.hypot(x, y); if (d > B * k || d < R * .15) continue; const v = .5 + .5 * S(t * 1.7 - d / R * 5 + rnd(i, j) * 2.6); L[v > .86 ? 2 : v > .5 ? 1 : 0].push(x, y); }
      L.forEach((l, i) => { g.beginPath(); for (let j = 0; j < l.length; j += 2) sub(g, 6, h * (i > 1 ? .93 : .86), TAU / 12, l[j], l[j + 1]); fill(g, c, [.015, .035, .09][i] * k); line(g, c, 1, [.06, .13, .35][i] * k); });
      for (let i = 0; i < 9; i++) { const q = (t * (.35 + .3 * rnd(i, 1)) + rnd(i, 2)) % 1, n = Math.floor(t * (.35 + .3 * rnd(i, 1)) + rnd(i, 2)), a = rnd(i, n) * TAU, l = B * Math.sqrt(rnd(i, n + 5)); poly(g, 6, 2 + 8 * q, q, C(a) * l, S(a) * l - 34 * q); line(g, '#d4ffce', 1.4, S(q * Math.PI) * .8 * k); }
      g.beginPath(); for (const e of r.e) if (!e.dead) for (let i = 1; i < 2; i++) { const q = (t * 1.3 + i / 3 + e.id * .17) % 1, x = e.x * z + (i - 1) * e.sz * z * .7, y = e.y * z - e.sz * z * .4 - 20 * q; sub(g, 4, 4 * (1 - q) + 1, 0, x, y); } fill(g, c, .85 * k); rim(g, R * 1.09, p, c, k); },
    hole(g, k, p, o) { if (o.r.hx === undefined) return;   /* nieuw gevecht terwijl het beeld van het vorige nog uitdooft */
      const { z, t, r } = o, c = COL('hole'), x = r.hx * z, y = r.hy * z, B = G.uwVal('hole', 0) * z * (.4 + .6 * k); glow(g, x, y, B * 1.2, '#7a35d8', .5 * k);
      g.save(); g.translate(x, y); for (let i = 0; i < 3; i++) { const q = 1 - (t * .4 + i / 3) % 1; poly(g, 8, B * (.26 + .8 * q), q * 4.2); line(g, i % 2 ? c : '#e3c2ff', 1 + 2.2 * (1 - q), S(q * Math.PI) * k); }
      /* schijf van brokstukken die naar binnen draait */
      for (let i = 0; i < 12; i++) { const q = 1 - (t * (.4 + .35 * rnd(i, 1)) + rnd(i, 2)) % 1, a = rnd(i, 3) * TAU + (1 - q) * 6, l = B * (.24 + .95 * q); poly(g, i % 2 ? 3 : 4, 1.5 + 4.5 * q, a * 2, C(a) * l, S(a) * l); fill(g, i % 3 ? c : '#ffffff', (1 - q * .7) * k); }
      poly(g, 8, B * .27, -t * 1.4); fill(g, '#030107', k); neon(g, c, 3.2, k); poly(g, 8, B * .17, t * 2); line(g, '#ffffff', 1.2, .55 * k); poly(g, 48, B, 0); line(g, c, 1.3, .5 * k); g.restore();
      g.beginPath(); for (const e of r.e) { if (e.dead) continue; const X = e.x * z, Y = e.y * z; if (Math.hypot(X - x, Y - y) > B) continue; const dx = x - X, dy = y - Y; for (const s of [-.16, .16]) { g.moveTo(X, Y); g.lineTo(X + dx * .5 - dy * s, Y + dy * .5 + dx * s); g.lineTo(x, y); } } line(g, '#d9a8ff', 1.1, .35 * k);
      /* resterende tijd rond de kern */
      g.save(); g.translate(x, y); rim(g, B * 1.05, p, c, k); g.restore(); }
  };
  /* zoeklicht: altijd aan. Harde randen, balken die naar buiten lopen, doelen in de bundel worden vastgezet */
  function spot(g, o) { const { z, R, t, r } = o, c = COL('spot'), h = G.uwVal('spot', 1) * Math.PI / 360, a = r.spotA, L = Math.hypot(o.W, o.H) / 2, r0 = R * .15; const q = g.createRadialGradient(0, 0, r0, 0, 0, L); q.addColorStop(0, 'rgba(255,243,176,.15)'); q.addColorStop(.55, 'rgba(255,243,176,.055)'); q.addColorStop(1, 'rgba(255,243,176,.03)');
    g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, L, -h, h); g.closePath(); g.globalAlpha = 1; g.fillStyle = q; g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(C(h) * r0, S(h) * r0 * s); g.lineTo(C(h) * L, S(h) * L * s); line(g, c, 5, .12); line(g, c, 1.6, .75); }
    const n = Math.max(2, Math.ceil(h / .12)); for (let i = 0; i < 2; i++) { const v = (t * .2 + i / 2) % 1, l = r0 + (R * 1.25 - r0) * v; g.beginPath(); for (let j = 0; j <= n; j++) { const w = -h + 2 * h * j / n; g[j ? 'lineTo' : 'moveTo'](C(w) * l, S(w) * l); } line(g, c, 1.4, .25 * S(v * Math.PI)); }
    poly(g, 3, 9, 0, r0 + 3, 0); fill(g, '#fffbe0'); g.restore();
    g.beginPath(); for (const e of r.e) { if (e.dead) continue; const d = Math.abs(((e.a - a) % TAU + TAU + Math.PI) % TAU - Math.PI); if (d < h) { const X = e.x * z, Y = e.y * z, s = Math.max(13, e.sz * z * 1.6); brackets(g, X, Y, s); g.moveTo(X, Y - s - 5); g.lineTo(X, Y - s + 3); g.moveTo(X, Y + s + 5); g.lineTo(X, Y + s - 3); g.moveTo(X - s - 5, Y); g.lineTo(X - s + 3, Y); g.moveTo(X + s + 5, Y); g.lineTo(X + s - 3, Y); } } line(g, '#fffbe0', 1.3, .55); }
  /* koepel: driehoekige platen; bij elke klap licht hij op, en elk streepje eromheen is een klap die hij nog kan hebben */
  function dome(g, o) { const { z, t, r, u } = o, c = COL('dome'), k = u.dk, B = 13 * z * (.6 + .4 * k), n = 12, P = (i, q) => [C(i / n * TAU + t * .12) * q, S(i / n * TAU + t * .12) * q]; poly(g, n, B, t * .12); fill(g, c, (.08 + .25 * u.hit) * k); g.beginPath(); for (let i = 0; i < n; i++) { const a = P(i, B), b = P(i + 1, B), m = P(i + .5, B * .72); g.moveTo(a[0], a[1]); g.lineTo(m[0], m[1]); g.lineTo(b[0], b[1]); const w = P(i + 1.5, B * .72); g.moveTo(m[0], m[1]); g.lineTo(w[0], w[1]); } line(g, c, 1.2, (.5 + .5 * u.hit) * k);
    poly(g, n, B, t * .12); neon(g, u.hit > .4 ? '#ffffff' : c, 2 + 2.5 * u.hit, k); if (u.hit > 0) { poly(g, n, B * (1 + .35 * (1 - u.hit)), t * .12); line(g, c, 2.4, u.hit); }
    const m = Math.min(40, u.domeMax), v = Math.ceil(m * r.dome / Math.max(1, u.domeMax)), w = TAU / m; g.beginPath(); for (let i = 0; i < v; i++) { const a = -Math.PI / 2 + i * w; g.moveTo(C(a + w * .15) * B * 1.13, S(a + w * .15) * B * 1.13); g.lineTo(C(a + w * .85) * B * 1.13, S(a + w * .85) * B * 1.13); } line(g, '#c9fff3', 3, .95 * k); }

  LKUI.drawUltimates = (view, g, r, time, dt, z, R) => {
    const u = st(view, r), U = r.uw, o = { z, R, t: time, r, u, W: view.w, H: view.h }; u.now = time; g.save(); g.lineJoin = 'miter'; g.lineCap = 'butt';
    u.pulse = Math.max(0, u.pulse - dt * 4); u.hit = Math.max(0, u.hit - dt * 3.5);
    if (U.spot) spot(g, o);
    for (const id of ['poison', 'chrono', 'gold', 'hole']) { const q = U[id], s = u.on[id] || (u.on[id] = { k: 0, m: 0, v: 0 }), on = q && q.on > 0; if (on) { if (q.on > s.v) s.m = q.on; s.v = q.on; } else s.v = 0; s.k = clamp(s.k + (on ? dt * 2.2 : -dt * 3)); if (s.k > 0) RUN[id](g, s.k * (2 - s.k), on ? clamp(q.on / s.m) : 0, o); }
    if (r.dome > u.dome) { u.domeMax = r.dome; if (!u.start) call(u, 'dome'); u.dk = u.start ? 1 : 0; } u.dome = r.dome; u.start = 0; if (r.dome > 0) { u.dk = clamp((u.dk || 0) + dt * 3); u.domeMax = Math.max(u.domeMax, r.dome); dome(g, o); }
    const f = Math.min(2.5, Math.max(1, spd() / 2)); u.l = u.l.filter(q => (q.t += dt * (q.k === 'coin' ? 1 : f)) < q.l); for (const q of u.l) FX[q.k](g, q, q.t / q.l, o);
    /* naam en wat het doet, kort, onder in de cirkel */
    u.call = u.call.filter(q => (q.t += dt) < 1.9); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; u.call.forEach((q, i) => { const a = clamp(q.t * 7) * clamp((1.9 - q.t) * 3), y = R * .6 + i * 50 + 10 * (1 - clamp(q.t * 7)), c = COL(q.id), n = D.UW[q.id].n; g.globalAlpha = a; g.lineJoin = 'round'; g.strokeStyle = '#060711'; g.font = '700 27px "Saira Condensed",sans-serif'; const w = g.measureText(n).width / 2 + 14; g.lineWidth = 6; g.strokeText(n, 0, y); g.fillStyle = c; g.fillText(n, 0, y); g.beginPath(); for (const s of [-1, 1]) { g.moveTo(s * w, y - 9); g.lineTo(s * (w + 46 * clamp(q.t * 5)), y - 9); } line(g, c, 2, a); g.globalAlpha = a; g.font = '600 17px "Saira Condensed",sans-serif'; g.lineWidth = 5; g.strokeStyle = '#060711'; g.strokeText(q.s, 0, y + 20); g.fillStyle = '#eef1f7'; g.fillText(q.s, 0, y + 20); });
    g.restore(); g.globalAlpha = 1;
  };
})();
