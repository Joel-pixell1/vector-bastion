/* VECTOR BASTION - beeld van de gewone bosses. Laden na titans-draw.js. Tekent alleen, onder de balk en de getallen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, COL = LKUI.enemyColors;
  const poly = (g, n, r, a = 0, x = 0, y = 0) => { g.beginPath(); for (let i = 0; i < n; i++) { const q = a + i / n * TAU; g[i ? 'lineTo' : 'moveTo'](x + C(q) * r, y + S(q) * r); } g.closePath(); };
  const path = (g, p, z) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); if (z) g.closePath(); };
  const line = (g, c, w, a = 1) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, fill = (g, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.fill(); };
  COL.half = ['#5ce1c6', '#08140f', '#d6fff6'];
  { const f = LKUI.drawEnemy; LKUI.drawEnemy = (g, type, x, y, r, a = 0, p = 0, glow = 0) => { if (type !== 'half') return f(g, type, x, y, r, a, p, glow); const c = COL.half; g.save(); g.translate(x, y); g.rotate(a); g.scale(r, r); path(g, [1.2, 0, .1, 1, -.9, .7, -.5, 0, -.9, -.7, .1, -1], 1); fill(g, c[1]); line(g, c[0], .12); poly(g, 4, .35, p * TAU); fill(g, c[2]); g.restore(); }; }
  /* maat 1, neus naar +x. q = laden 0-1, k = fase 0-2 */
  const BODY = {
    ram(g, c, t, q) { path(g, [1.7 + q * .15, 0, .5, .75, -.3, 1.25, -1.1, 1.05, -.7, 0, -1.1, -1.05, -.3, -1.25, .5, -.75], 1); fill(g, '#1a0e09'); line(g, c, .1); path(g, [1.2, 0, .1, .5, .35, 0, .1, -.5], 1); fill(g, '#ffe0d0'); for (let i = 0; i < 3; i++) { path(g, [-.95 - i * .28 - q * .1, .5, -.7 - i * .28 - q * .1, 0, -.95 - i * .28 - q * .1, -.5]); line(g, c, .08, (.8 - i * .22) * (.5 + .5 * q)); } },
    salvo(g, c, t, q) { for (const m of [-1, 0, 1]) { path(g, [.3, m * .75 - .17, 1.5 - Math.abs(m) * .25 - q * .2, m * .75 - .17, 1.5 - Math.abs(m) * .25 - q * .2, m * .75 + .17, .3, m * .75 + .17], 1); fill(g, '#140d1c'); line(g, c, .08); } poly(g, 8, 1.05, TAU / 16); fill(g, '#140d1c'); line(g, c, .1); poly(g, 8, .62, TAU / 16 + t * .5); line(g, '#ffffff', .06, .8); poly(g, 4, .24 + .25 * q, t); fill(g, '#f0dcff'); },
    brood(g, c, t, q) { path(g, [1.1, -.55, 1.1, .55, .55, 1.3, -.9, 1.3, -1.3, .8, -1.3, -.8, -.9, -1.3, .55, -1.3], 1); fill(g, '#1a0c10'); line(g, c, .1); for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { const x = -.8 + ((i * .5 + t * .35 * (1 + q * 2)) % 1.5), y = m * .72; path(g, [x + .2, y, x - .14, y + .17, x - .05, y, x - .14, y - .17], 1); fill(g, i % 2 ? '#ffd9e0' : c); } path(g, [.8, -.28 - q * .2, -.9, -.28 - q * .2, -.9, .28 + q * .2, .8, .28 + q * .2], 1); line(g, '#ffffff', .06, .8); },
    guard(g, c, t, q, k, e) { poly(g, 6, 1.02, 0); fill(g, '#0a121c'); line(g, c, .1); poly(g, 6, .5, 0); line(g, '#ffffff', .07); poly(g, 6, .22 + .2 * q, 0); fill(g, '#dcebff'); const o = e.sh > 0 ? 0 : .3 - .3 * q; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + TAU / 12 + (e.sh > 0 ? 0 : t * .4), d = 1.12 + o; path(g, [C(a - .42) * d, S(a - .42) * d, C(a - .3) * (d + .35), S(a - .3) * (d + .35), C(a + .3) * (d + .35), S(a + .3) * (d + .35), C(a + .42) * d, S(a + .42) * d], 1); fill(g, e.sh > 0 ? '#1d3a5c' : '#0c1828'); line(g, c, .08); } },
    twin(g, c, t, q, k) { const d = .5 + .12 * S(t * 2) + .16 * k; for (const m of [-1, 1]) { path(g, [.95, m * d, .2, m * (d + .85), -.85, m * (d + .65), -1.1, m * d], 1); fill(g, '#08160f'); line(g, c, .1); poly(g, 3, .22, t * m, -.1, m * (d + .33)); fill(g, '#d6fff6'); } path(g, [.7, -d, -.8, d, .7, d, -.8, -d], 1); line(g, '#ffffff', .05, .35 + .5 * q); },
    phase(g, c, t, q) { for (let i = 2; i >= 0; i--) { const o = i * (.24 + .3 * q); path(g, [1.45 - o, 0, -o, 1.15, -1.05 - o, 0, -o, -1.15], 1); if (!i) fill(g, '#190c17'); line(g, c, .09, i ? .35 : 1); } path(g, [.75, 0, 0, .55, -.5, 0, 0, -.55], 1); line(g, '#ffffff', .07); poly(g, 4, .2 + .15 * q, t * 2); fill(g, '#ffdff8'); }
  };
  LKUI.bossBody = { ...LKUI.bossBody, ...BODY };
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed = 1) => {
    const { g, w, h, d } = view, L = w && r && r.s ? r.e.filter(e => !e.dead && (e.bs || e.po > 0)) : [];
    if (L.length) { g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; const R = Math.min(w, h) * .43, z = R / r.s.range;
      for (const e of L) { const K = e.bs ? null : LK.BT.bossOf(e.bw || r.wave), s = e.bs || { c: K.c }, x = e.x * z, y = e.y * z, q = s.cast ? Math.min(1, s.t / LK.BT.BK.tell) : 0, po = e.po > 0 ? 1 - e.po / LK.BT.PT.boss : 1, k = Math.max(18, e.sz * z) * po, a = e.gh > 0 && po === 1 ? .3 : 1; if (k < 2) continue;
        if (s.cast) { poly(g, 6, k * (2.7 - 1.1 * q), time, x, y); line(g, s.c, 1.6, .3 + .6 * q); if (s.at && s.at[0] === 'salvo') { g.beginPath(); for (const m of [-1, 1]) { const u = e.a + m * .3; g.moveTo(x, y); g.lineTo(C(u) * R * .14, S(u) * R * .14); } line(g, s.c, 1.3, .2 + .5 * q); } }
        /* een Elite: losse platen in de kleur van zijn tweede soort */
        if (e.el && a === 1) for (let i = 0; i < 3; i++) { const u = time * .5 + i * TAU / 3; path(g, [x + C(u - .5) * k * 1.75, y + S(u - .5) * k * 1.75, x + C(u) * k * 2, y + S(u) * k * 2, x + C(u + .5) * k * 1.75, y + S(u + .5) * k * 1.75]); line(g, e.ec, 2.4, .95); }
        g.save(); if (LKUI.impact) LKUI.impact.dent(g, e.id, x, y, k * .5); g.translate(x, y); g.rotate(e.sr ? e.sr.h : e.pn ? e.pn.h : e.a + Math.PI); g.scale(k, k); if (a === 1) { poly(g, 8, 1.24, TAU / 16); fill(g, '#090a10'); ((e.look && LKUI.bossBody.nemesis) || LKUI.bossBody[e.bid || K.id] || BODY.ram)(g, e.hit > 0 ? '#ffffff' : s.c, time, q, e.ph || 0, e); } else { path(g, [1.45, 0, 0, 1.15, -1.05, 0, 0, -1.15], 1); line(g, s.c, .06, .5); }
        for (let i = 0; i < e.ph * 2; i++) { const u = i * 2.4 + 1; path(g, [C(u) * .35, S(u) * .35, C(u + .3) * .7, S(u + .3) * .7, C(u) * 1.05, S(u) * 1.05]); line(g, '#ffffff', .05, .6 * a); } g.restore(); }
      g.restore(); }
    f0(view, r, time, dt, speed);
  };
})();
