/* VECTOR BASTION - beeld bij assault.js: het fort met zijn poort, kanonnen en levensband. Laden na collapse-draw.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP, AS, BT } = LK, { ART, COL, SIDES, POP, path, poly, line, fill, pop, push } = BT.d, c0 = '#ff9a6b', INK = '#170d09', W = '#fff0e6', K = AS.K; let kick = 0, lit = 0, last = null, hurt = 1;
  COL.stronghold = [c0, INK, W]; SIDES.stronghold = 6;
  /* neus naar rechts = naar de toren: muur met twee torens en een poort ertussen, daarachter de kern */
  const wall = [.95, -.42, 1.15, -.42, 1.15, -1.15, .75, -1.5, .1, -1.5, -.85, -1.05, -1.2, -.4, -1.2, .4, -.85, 1.05, .1, 1.5, .75, 1.5, 1.15, 1.15, 1.15, .42, .95, .42, .55, .3, .55, -.3];
  ART.stronghold = (g, c) => { path(g, wall); g.closePath(); g.fillStyle = c[1]; g.fill(); g.strokeStyle = c[0]; g.lineWidth = .09; g.stroke(); path(g, [.8, -1.2, .15, -1.2, -.6, -.82, -.9, -.3, -.9, .3, -.6, .82, .15, 1.2, .8, 1.2]); g.globalAlpha = .45; g.lineWidth = .05; g.stroke(); g.globalAlpha = 1; poly(g, 6, .42, 0, -.2, 0); g.lineWidth = .08; g.stroke(); poly(g, 6, .18, 0, -.2, 0); g.fillStyle = c[2]; g.fill(); };
  const SPOT = [-.98, .98, -.62, .62];
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { f(view, r, time, dt, speed); if (!view.w || !r || !r.s || !AS.on(r) || !r.op.as) return; const e = AS.of(r); kick = Math.max(0, kick - dt * 4); lit = Math.max(0, lit - dt * 1.5); if (!e) { last = null; return; }
    if (last !== e) { last = e; hurt = e.hp / e.max; } const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range, u = Math.max(9, e.sz * z), n = r.op.as.g, q = e.aim || 0, p = Math.max(0, e.hp / e.max); hurt += (p - hurt) * Math.min(1, dt * 5);
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    /* het vak dat de kanonnen bestrijken, alleen tijdens het mikken */
    if (q > 0) { const s = (n - 1) / 2 * .09 + .05; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, (e.d - 4) * z, e.a - s, e.a + s); g.closePath(); fill(g, c0, .05 * q); line(g, c0, 1, .22 * q); }
    g.translate(e.x * z, e.y * z); g.rotate(e.a + Math.PI);
    /* kanonnen op de muur, het nieuwste licht even op */
    for (let i = 0; i < n; i++) { const y = SPOT[i] * u * 1.05, x = u * (.72 - .22 * kick), L = u * .95, b = u * .13, neu = i === n - 1 && lit > 0; g.beginPath(); g.rect(x, y - b, L, 2 * b); fill(g, INK, 1); line(g, neu ? W : c0, 1.4, 1); if (q > 0) { g.beginPath(); g.rect(x + L * (1 - q * .8), y - b * .45, L * q * .8, b * .9); fill(g, W, .85); } poly(g, 4, u * .2, 0, u * .72, y); fill(g, INK, 1); line(g, neu ? W : c0, 1.4, 1); }
    /* poort: twee pijltjes naar het veld */
    { const k = (time * .8) % 1; g.beginPath(); for (let i = 0; i < 2; i++) { const x = u * (.75 + .3 * ((k + i / 2) % 1)); g.moveTo(x, -u * .18); g.lineTo(x + u * .14, 0); g.lineTo(x, u * .18); } line(g, W, 1.3, .55); }
    /* leven: een band achter de muur */
    { const R = u * 1.75, s = .95, a0 = Math.PI - s; g.beginPath(); g.arc(0, 0, R, a0, a0 + 2 * s); line(g, INK, 6, .9); line(g, c0, 1, .5); if (hurt > p + .004) { g.beginPath(); g.arc(0, 0, R, a0 + 2 * s * p, a0 + 2 * s * hurt); line(g, W, 3.4, .8); } g.beginPath(); g.arc(0, 0, R, a0, a0 + 2 * s * p); line(g, c0, 3.4, .95); }
    g.globalAlpha = 1; g.restore(); }; }
  /* gesloopt: de muur breekt in zes stukken */
  POP.asdown = (g, f, k, z) => { const e = 1 - (1 - k) ** 2, x = f.x * z, y = f.y * z, u = Math.max(9, 5.2 * z); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .3, R = u * (.6 + 2 * e); g.save(); g.translate(x + C(a) * R, y + S(a) * R); g.rotate(a + e * (i & 1 ? 1.4 : -1.4)); path(g, [-u * .5, -u * .14, u * .5, -u * .2, u * .38, u * .18, -u * .42, u * .14]); g.closePath(); fill(g, INK, .9 * (1 - k)); line(g, c0, 1.6, 1 - k); g.restore(); } poly(g, 6, u * (1 + 2.6 * e), e * .4, x, y); line(g, W, 2.6 * (1 - k) + .4, .8 * (1 - k)); };
  POP.asland = (g, f, k, z) => { const e = 1 - (1 - k) ** 2, u = Math.max(9, 5.2 * z); poly(g, 6, u * (1.3 + 1.1 * e), 0, f.x * z, f.y * z); line(g, c0, 2.4 * (1 - k) + .4, .8 * (1 - k)); };
  { const f = OP.show; OP.show = (o, now, at) => {
    if (o.k === 'asfire') { kick = 1; }
    else if (o.k === 'asgun') { lit = 1; }
    else if (o.k === 'asland') { pop({ k: 'asland', x: o.x, y: o.y, l: .6 }); push(o.x, o.y, .6, c0, 40); const z = G.S.btSeen || (G.S.btSeen = {}); if ((z.assault || 0) < 2) { z.assault = (z.assault || 0) + 1; BT.fx.push({ k: 'note', t: 'Stronghold', s: 'Click it to attack it. It gains a gun every wave.', c: c0 }); } }
    else if (o.k === 'asdown') { pop({ k: 'asdown', x: o.x, y: o.y, l: 1 }); push(o.x, o.y, .9, c0, 55); BT.fx.push({ k: 'note', t: 'Stronghold destroyed', s: o.n <= K.max ? `Tower damage +${Math.round(K.dmg * o.n * 100)}%` : '', c: c0 }); }
    else if (f) f(o, now, at); }; }
})();
