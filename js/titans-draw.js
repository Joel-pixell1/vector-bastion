/* VECTOR BASTION - beeld van de Titans. Laden na battle-draw.js. Tekent alleen; alles recht en geometrisch.
   Haakt zelf in op LKUI.drawBattle en tekent eronder, zodat de balk en de getallen erboven blijven. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { BT } = LK, COL = LKUI.enemyColors;
  const poly = (g, n, r, a = 0, x = 0, y = 0) => { g.beginPath(); for (let i = 0; i < n; i++) { const q = a + i / n * TAU; g[i ? 'lineTo' : 'moveTo'](x + C(q) * r, y + S(q) * r); } g.closePath(); };
  const path = (g, p, z) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); if (z) g.closePath(); };
  const line = (g, c, w, a = 1) => { g.globalAlpha = Math.max(0, a); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, fill = (g, c, a = 1) => { g.globalAlpha = Math.max(0, a); g.fillStyle = c; g.fill(); };
  const neon = (g, c, w, a = 1) => { line(g, c, w * 4, .16 * a); line(g, c, w * 1.6, .7 * a); line(g, '#ffffff', w * .6, .6 * a); };
  COL.node = ['#7fb2ff', '#0a111c', '#d9e7ff'];
  { const f = LKUI.drawEnemy; LKUI.drawEnemy = (g, type, x, y, r, a = 0, p = 0, glow = 0) => { if (type !== 'node') return f(g, type, x, y, r, a, p, glow); const c = COL.node; poly(g, 4, r * 1.3, p * TAU / 4, x, y); fill(g, c[1]); line(g, c[0], 2); poly(g, 4, r * .6, -p * TAU / 4, x, y); fill(g, c[2]); g.globalAlpha = 1; }; }

  /* ---------- LIJVEN ---------- maat 1, neus naar +x; o = hoe ver hij open staat (fase en laden), q = laden 0-1 */
  const BODY = {
    siege(g, c, t, o, q) { for (const m of [-1, 1]) { path(g, [1.75 - q * .3, .3 * m, 1.75 - q * .3, .62 * m, .2, 1.3 * m + o * m, -1.25, 1.15 * m + o * m, -1.5, .4 * m, -.5, .3 * m], 1); fill(g, '#170b0f'); line(g, c, .09); path(g, [.9, .62 * m, -.8, .8 * m + o * m]); line(g, '#ffffff', .05, .6); } poly(g, 6, .72, 0); fill(g, '#1c0c11'); line(g, '#ffffff', .08); poly(g, 6, .26 + .3 * q, t * 2); fill(g, q ? '#ffffff' : c); },
    hive(g, c, t, o, q) { for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + TAU / 12 + t * .15, d = 1.05 + o; poly(g, 6, .56, a, C(a) * d, S(a) * d); fill(g, '#0a1220'); line(g, c, .08); poly(g, 6, .2 + .12 * S(t * 3 + i), a, C(a) * d, S(a) * d); fill(g, i % 2 ? '#d9e7ff' : c); } poly(g, 6, .62, TAU / 12 + t * .15); fill(g, '#0c1626'); line(g, '#ffffff', .08); poly(g, 6, .28 + .24 * q, -t); fill(g, '#d9e7ff'); },
    storm(g, c, t, o, q) { for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4 + t * (.9 + q * 3)); path(g, [.45, -.25, 1.25 + o, -.55, 1.8 + o, .35, 1.1 + o, .1, .5, .4], 1); fill(g, '#140d1f'); line(g, c, .08); g.restore(); } poly(g, 4, .82, -t * .7); fill(g, '#150d20'); line(g, '#ffffff', .08); poly(g, 4, .36 + .25 * q, t * 1.8); fill(g, c); },
    grav(g, c, t, o, q) { for (let i = 0; i < 3; i++) { g.save(); g.rotate(t * (.35 - i * .3)); poly(g, [8, 6, 4][i], 1.65 - i * .38 + o * (1 - i * .3) - q * .18, 0); fill(g, ['#120d07', '#181008', '#20150a'][i]); g.setLineDash(i ? [] : [.62, .2]); line(g, i === 1 ? '#ffffff' : c, .09); g.setLineDash([]); g.restore(); } poly(g, 4, .3 + .3 * q, t); fill(g, '#fff1d8'); }
  };
  LKUI.bossBody = { ...LKUI.bossBody, ...BODY };
  const pops = []; let V = null, dim = 0;
  /* cirkel uit rechte stukken; k = hoe vol */
  const gauge = (g, x, y, r, k, c, a) => { const n = 24, m = Math.ceil(k * n - 1e-6); for (const [i0, i1, col, w, al] of [[0, n, '#4b5162', 2, .6 * a], [0, m, c, 4, a]]) { g.beginPath(); for (let i = i0; i < i1; i++) { const q = -TAU / 4 + (i + .12) / n * TAU, u = -TAU / 4 + (i + .88) / n * TAU; g.moveTo(x + C(q) * r, y + S(q) * r); g.lineTo(x + C(u) * r, y + S(u) * r); } line(g, col, w, al); } };
  const label = (g, s, x, y, px, c, a = 1) => { g.font = `600 ${px}px "Saira Condensed",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.globalAlpha = a; g.lineWidth = 4; g.strokeStyle = '#07080d'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); g.lineJoin = 'miter'; };
  function titan(g, e, z, t, R, w, h) {
    const o = e.ti, x = e.x * z, y = e.y * z, r = Math.max(26, e.sz * z * .92), c = o.c, k = o.cast, q = k ? k.t / k.T : 0, en = o.enter > 0 ? 1 - o.enter / BT.TK.enter : 1, sh = o.sh > 0 ? S(Math.min(1, o.sh / BT.TK.shift) * Math.PI) : 0;
    /* waarschuwing van de aanval die komt */
    if (k) { const near = Math.max(22, R * .13);
      if (k.k === 'beam') { const W = 26 * (1 - q) + 5; for (const m of [-1, 1]) { path(g, [x - e.s * W * m, y + e.c * W * m, e.c * near - e.s * W * .4 * m, e.s * near + e.c * W * .4 * m]); line(g, c, 1.5 + q, .35 + .6 * q); } g.setLineDash([10, 9]); g.lineDashOffset = t * 60; path(g, [x, y, e.c * near, e.s * near]); line(g, '#ffffff', 1.4, .25 + .6 * q); g.setLineDash([]); poly(g, 6, near * (1.9 - .7 * q), t * 1.5, 0, 0); line(g, c, 2.2, .4 + .6 * q); }
      else if (k.k === 'pulse') for (let i = 0; i < 3; i++) { const u = (q * 2 + i / 3) % 1; poly(g, 8, near + (R * 1.05 - near) * (1 - u), t * .4 + i, 0, 0); line(g, c, 1.4 + 2 * u, (.25 + .6 * q) * u); }
      else for (let i = 0; i < 2; i++) { const u = (q * 2 + i / 2) % 1; poly(g, 6, r * (2.6 - 1.2 * u), t, x, y); line(g, c, 1.6, .8 * u); } }
    if (e.sh > 50) { for (const n of o.nd || []) { path(g, [x, y, n.x * z, n.y * z]); line(g, '#7fb2ff', 1.6, .55 + .3 * S(t * 9)); } poly(g, 6, r * 1.95, t * .25, x, y); fill(g, '#7fb2ff', .1); line(g, '#a9cfff', 2.4, .9); }
    g.save(); g.translate(x, y); g.rotate(e.a + Math.PI); const s = r * (.35 + .65 * en); g.scale(s, s); g.globalAlpha = 1; const A = en < 1 ? Math.max(0, en * 1.6 - .6) : 1; if (A > 0) { g.save(); if (A >= 1) { poly(g, 6, 1.9); fill(g, c, .07 + .1 * q + .15 * sh); } poly(g, 6, 1.42); fill(g, '#090a10'); (BODY[e.tid] || BODY.siege)(g, e.hit > 0 && !(e.gh > 0) ? '#ffffff' : c, t, .06 * o.ph + .45 * sh + .1 * q, q); g.restore(); }
    /* scheuren: elke fase meer */
    for (let i = 0; i < o.ph * 3; i++) { const a = i * 2.4 + 1; path(g, [C(a) * .4, S(a) * .4, C(a + .3) * .8, S(a + .3) * .8, C(a) * 1.25, S(a) * 1.25]); line(g, '#ffffff', .05, .55 + .35 * S(t * 6 + i)); }
    g.restore();
    if (o.ph === 3 && en >= 1) for (let i = 0; i < 2; i++) { const u = (t * 1.3 + i / 2) % 1; poly(g, 6, r * (1.5 + u), t, x, y); line(g, c, 1.6, .7 * (1 - u)); }
    if (k) { const below = y < h / 2 - r * 2.5 - 40 ? 1 : -1, ly = y + below * (r * 2.2 + 16); if (k.brk) { const p = Math.min(1, Math.max(0, (k.hp0 - e.hp) / k.brk)); gauge(g, x, y, r * 2.05, 1 - p, p > .7 ? '#8dffb8' : c, .95); } const lx = Math.max(-w / 2 + 70, Math.min(w / 2 - 70, x)); label(g, k.n, lx, ly, 17, c, Math.min(1, q * 5 + .2)); path(g, [lx - 34, ly + 13, lx - 34 + 68 * q, ly + 13]); line(g, '#ffffff', 2.5, .9); }
  }
  const POP = {
    t_beam(g, f, k, z) { const x = f.x * z, y = f.y * z, q = 1 - k, a = f.a, W = 26 * q; path(g, [x - S(a) * W * .6, y + C(a) * W * .6, -S(a) * W, C(a) * W, S(a) * W, -C(a) * W, x + S(a) * W * .6, y - C(a) * W * .6], 1); fill(g, f.c, .75 * q); path(g, [x, y, 0, 0]); neon(g, f.c, 5 * q + .5, q); for (let i = 0; i < 9; i++) { const u = a + Math.PI + (i - 4) * .3, l = 30 + 95 * k; path(g, [C(u) * l * .5, S(u) * l * .5, C(u) * l, S(u) * l]); line(g, i % 2 ? f.c : '#ffffff', 2.5, q); } },
    t_pulse(g, f, k, z, R) { for (let i = 0; i < 3; i++) { poly(g, 8, R * (1 - (1 - k) ** 3) * (1 - i * .2), k + i * .2, 0, 0); neon(g, f.c, 2.4 * (1 - k), 1 - k); } },
    t_ring(g, f, k, z) { poly(g, 12, f.r * z * (1.1 - .25 * k), k * .6, 0, 0); line(g, f.c, 2.4, 1 - k); },
    t_leap(g, f, k, z) { path(g, [f.x * z, f.y * z, f.x2 * z, f.y2 * z]); neon(g, f.c, 3 * (1 - k), 1 - k); for (const [x, y] of [[f.x, f.y], [f.x2, f.y2]]) { poly(g, 4, 20 + 60 * k, k * 2, x * z, y * z); line(g, f.c, 2, 1 - k); } },
    t_broken(g, f, k, z) { const x = f.x * z, y = f.y * z; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, l = 24 + 90 * (1 - (1 - k) ** 2); path(g, [x + C(a) * l, y + S(a) * l, x + C(a + .16) * l * 1.1, y + S(a + .16) * l * 1.1, x + C(a + .05) * l * 1.25, y + S(a + .05) * l * 1.25], 1); fill(g, i % 2 ? '#8dffb8' : f.c, 1 - k); } poly(g, 6, 40 + 70 * k, 0, x, y); neon(g, '#8dffb8', 2, 1 - k); }
  };
  const LONG = { t_beam: .5, t_pulse: .8, t_ring: .7, t_leap: .45, t_broken: .7 };
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed = 1) => {
    const { g, w, h, d } = view; if (w && r && r.s) {
      if (V !== r) { V = r; pops.length = 0; dim = 0; }
      for (let i = BT.fx.length - 1; i >= 0; i--) if (BT.fx[i].k.startsWith('t_')) { const f = BT.fx.splice(i, 1)[0]; if (LONG[f.k] && pops.length < 12) pops.push({ ...f, t: 0 }); }
      const R = Math.min(w, h) * .43, z = R / r.s.range, sdt = Math.min(dt, .05) * Math.min(2.5, Math.max(1, speed)), T = r.e.filter(e => e.ti && !e.dead);
      if (T.length || pops.length || dim > .01) {
        g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
        /* het veld kleurt mee: een kader in de kleur van de Titan */
        dim += ((T.length ? 1 : 0) - dim) * Math.min(1, dt * 4); const c = T.length ? T[0].ti.c : '#ffffff', X = w / 2 - 7, Y = h / 2 - 7, L = 46 + 8 * S(time * 3); g.beginPath(); for (const a of [-1, 1]) for (const b of [-1, 1]) { g.moveTo(a * X, b * (Y - L)); g.lineTo(a * X, b * (Y - 14)); g.lineTo(a * (X - 14), b * Y); g.lineTo(a * (X - L), b * Y); } line(g, c, 2, .7 * dim);
        for (const e of T) { e.ti.nd = e.sh > 50 ? r.e.filter(o => o.own === e && !o.dead) : null; titan(g, e, z, time, R, w, h); }
        for (let i = pops.length - 1; i >= 0; i--) { const f = pops[i]; f.t += sdt; const k = f.t / LONG[f.k]; if (k >= 1) { pops.splice(i, 1); continue; } POP[f.k](g, f, k, z, R); }
        g.restore();
      } }
    f0(view, r, time, dt, speed);
  };
})();
