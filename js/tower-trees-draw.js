/* VECTOR BASTION - beeld bij de skill trees van Vulcan, Lancer, Howitzer, Monolith, Grapnel en Sickle. Laden na tower-traits-draw.js, voor smooth.js. Tekent alleen.
   Rustig en licht: dunne lijnen, per soort in een keer getekend, geen zachte lichtvlekken. */
(() => {
  'use strict';
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, OP } = LK, { poly, path, line, fill, pop, POP } = BT.d, tl = OP.tl;
  /* kleine tekens op gemerkte vijanden: een pad, een streek */
  const marks = (g, r, z, key, col, w, f) => { g.beginPath(); let n = 0; for (const e of r.e) if (!e.dead && e[key] > r.t) { f(e.x * z, e.y * z, Math.max(5, e.sz * z * .6 + 2)); if (++n > 40) break; } if (n) line(g, col, w, .85); };
  const GROUND = {
    vulcan(g, z, r, o, t) { const c = OP.T.vulcan.c;
      if (o.vo > 0) { poly(g, 6, 6 * z, t); line(g, '#fff0d6', 2, Math.min(1, o.vo) * .85); }
      const l = o.zb || []; if (l.length && (tl(r, 'hr') || tl(r, 'gf') || tl(r, 'sl'))) { const hr = tl(r, 'hr'); for (const slug of [0, 1]) { g.beginPath(); let n = 0; for (const q of l) { if ((q.s || 0) !== slug) continue; const L = slug ? 9 : 2.6 + (q.g || 0) * .9; g.moveTo((q.x - C(q.a) * L) * z, (q.y - S(q.a) * L) * z); g.lineTo(q.x * z, q.y * z); n++; } if (n) { if (slug) line(g, c, 9, .5); line(g, '#fff0d6', slug ? 5 : 3.4 + hr * .5, .95); } } }
      if (tl(r, 'ab')) marks(g, r, z, 'vb', c, 1.6, (x, y, s) => { g.moveTo(x - s * .5, y - s); g.lineTo(x, y - s * 1.7); g.lineTo(x + s * .5, y - s); }); },
    lancer(g, z, r, o) { const c = OP.T.lancer.c, R = r.s.range * z;
      /* het spoor zelf is maar even te zien; wie er later op loopt krijgt een korte snee */
      for (const q of o.tw || []) { const a = 1 - (q.T - q.t) / .45; if (a <= 0) continue; const w = q.w * z * .8; g.save(); g.rotate(q.a); g.beginPath(); for (const m of [-1, 1]) { g.moveTo(R * .14, m * w); g.lineTo(R, m * w); } line(g, c, 1.2, .5 * a); g.restore(); }
      if (tl(r, 'pn')) marks(g, r, z, 'lpn', c, 1.6, (x, y, s) => { g.moveTo(x - s, y + s * .6); g.lineTo(x - s, y + s); g.lineTo(x + s, y + s); g.lineTo(x + s, y + s * .6); }); },
    howitzer(g, z, r, o, t) { const c = OP.T.howitzer.c;
      if (tl(r, 'cc')) marks(g, r, z, 'hcc', '#ffe9dc', 1.4, (x, y, s) => { g.moveTo(x - s, y - s * .5); g.lineTo(x - s, y - s); g.lineTo(x - s * .5, y - s); g.moveTo(x + s, y + s * .5); g.lineTo(x + s, y + s); g.lineTo(x + s * .5, y + s); });
      if (tl(r, 'mk')) marks(g, r, z, 'hmk', c, 1.4, (x, y, s) => { g.moveTo(x - s * .5, y - s * 1.6); g.lineTo(x, y - s * 1.15); g.lineTo(x + s * .5, y - s * 1.6); }); }
    ,
    monolith(g, z, r) { if (tl(r, 'wt')) marks(g, r, z, 'mwt', OP.T.monolith.c, 1.4, (x, y, s) => { g.moveTo(x - s * .5, y - s * 1.6); g.lineTo(x, y - s * 1.15); g.lineTo(x + s * .5, y - s * 1.6); }); },
    grapnel(g, z, r) { if (tl(r, 'dz')) marks(g, r, z, 'gdz', '#ffe9ee', 1.4, (x, y, s) => { g.moveTo(x - s, y - s * .5); g.lineTo(x - s, y - s); g.lineTo(x - s * .5, y - s); g.moveTo(x + s, y + s * .5); g.lineTo(x + s, y + s); g.lineTo(x + s * .5, y + s); });
      if (tl(r, 'mk')) marks(g, r, z, 'gmk', OP.T.grapnel.c, 1.4, (x, y, s) => { g.moveTo(x - s * .5, y - s * 1.6); g.lineTo(x, y - s * 1.15); g.lineTo(x + s * .5, y - s * 1.6); }); },
    sickle(g, z, r) { if (tl(r, 'ce')) marks(g, r, z, 'sch', '#e6fff7', 1.4, (x, y, s) => { g.moveTo(x - s * .7, y + s); g.lineTo(x + s * .7, y + s); }); },
    citadel(g, z, r) { if (tl(r, 'sw')) { poly(g, 6, r.s.range * .55 * z, TAU / 12); line(g, OP.T.citadel.c, 1, .28); } if (tl(r, 'st')) marks(g, r, z, 'ctst', '#dcffe9', 1.4, (x, y, s) => { g.moveTo(x - s * .7, y + s); g.lineTo(x + s * .7, y + s); }); },
    nexus() {},
    reaver(g, z, r, o) { if (tl(r, 'bl')) marks(g, r, z, 'rbl', OP.T.reaver.c, 1.6, (x, y, s) => { g.moveTo(x, y + s * .8); g.lineTo(x, y + s * 1.5); }); if (o.rr > 0) { poly(g, 6, 7 * z, 0); line(g, '#ffd6dc', 2, Math.min(1, o.rr) * .8); } },
    solaris(g, z, r, o) { if (tl(r, 'et')) marks(g, r, z, 'set', OP.T.solaris.c, 1.6, (x, y, s) => { g.moveTo(x - s * .5, y - s); g.lineTo(x, y - s * 1.7); g.lineTo(x + s * .5, y - s); });
      const R = r.s.range * z, q = o.fl, sf = tl(r, 'sf'); if (q && q.an !== undefined) { if (sf) { g.beginPath(); g.moveTo(0, 0); g.lineTo(C(q.an) * R, S(q.an) * R); line(g, '#ffd84d', 14 + sf * 3, .16); } return; }
      const m = o.bm; if (!m || m.dead) return; if (o.sr && !o.sr.dead) { g.beginPath(); g.moveTo(C(o.sr.a) * R * .15, S(o.sr.a) * R * .15); g.lineTo(o.sr.x * z, o.sr.y * z); line(g, '#fff6cf', 1.4, .75); }
      const wh = tl(r, 'wh'), u = (o.q || 0) * 2 - 1; if (wh && u > 0) { g.beginPath(); g.moveTo(C(m.a) * R * .15, S(m.a) * R * .15); g.lineTo(m.x * z, m.y * z); line(g, '#ffffff', .6 + wh * .5, u * .9); } },
    reprisal(g, z, r) { if (tl(r, 'mk')) marks(g, r, z, 'rmk', OP.T.reprisal.c, 1.4, (x, y, s) => { g.moveTo(x - s * .5, y - s * 1.6); g.lineTo(x, y - s * 1.15); g.lineTo(x + s * .5, y - s * 1.6); }); }
  };
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run, o = r && !r.trial && r.op, F = o && GROUND[o.t]; if (!F || LK.ui && LK.ui.scr !== 'battle') return; g.save(); g.lineCap = 'butt'; g.lineJoin = 'miter'; F(g, z, r, o, t); g.globalAlpha = 1; g.restore(); }; }
  /* de eindstap: per vijf niveaus een dunne ring om de toren */
  { const f = LKUI.drawTower; LKUI.drawTower = (g, x, y, r, t = 0, hit = 0, id) => { f(g, x, y, r, t, hit, id); const R = G.run; if (id || !R || !R.op || R.trial || !GROUND[R.op.t] || !LK.ui || LK.ui.scr !== 'battle') return; const n = Math.min(3, Math.ceil(tl(R, 'mw') / 5)); if (!n) return; g.save(); g.translate(x, y); g.scale(r, r); for (let i = 0; i < n; i++) { poly(g, 6, 2.35 + i * .24, (i % 2 ? t : -t) * .2); line(g, OP.T[R.op.t].c, Math.max(.035, 1.2 / r), .65 - i * .12); } g.globalAlpha = 1; g.restore(); }; }
  /* ---------- MOMENTEN ---------- */
  POP.t2burst = (g, f, k, z) => { poly(g, 8, f.r * z * (.3 + .7 * k), TAU / 16, f.x * z, f.y * z); line(g, f.c, 2 * (1 - k) + .4, .75 * (1 - k)); };
  POP.t2cut = (g, f, k, z) => { const L = 2.6 * z, x = f.x * z, y = f.y * z; g.beginPath(); g.moveTo(x - L, y + L); g.lineTo(x + L, y - L); line(g, f.c, 2 * (1 - k) + .3, .85 * (1 - k)); };
  POP.t2heat = (g, f, k, z) => { poly(g, 18, f.r * z * (.85 + .15 * k), 0); line(g, OP.T.vulcan.c, 1.4, .45 * (1 - k)); };
  POP.t2wave = (g, f, k, z) => { const e = 1 - (1 - k) ** 2; poly(g, 24, f.r * z * (.55 + .45 * e), 0, f.x * z, f.y * z); line(g, '#ffe9dc', 2.6 * (1 - k) + .4, .8 * (1 - k)); };
  POP.t2splint = (g, f, k, z) => { const a = Math.max(0, k * 1.5 - .5), b = Math.min(1, k * 2); g.beginPath(); for (const [x, y] of f.p) { g.moveTo((f.x + (x - f.x) * a) * z, (f.y + (y - f.y) * a) * z); g.lineTo((f.x + (x - f.x) * b) * z, (f.y + (y - f.y) * b) * z); } line(g, '#ffe9dc', 2, .9 * (1 - k * .5)); };
  POP.t2point = (g, f, k, z) => { const s = (3 + 4 * k) * z; poly(g, 4, s, 0, f.x * z, f.y * z); line(g, '#eaf8ff', 2.2 * (1 - k) + .3, .9 * (1 - k)); };
  POP.t2side = (g, f, k, z) => { const R = f.r * z, u = Math.min(1, k * 3); g.save(); g.rotate(f.a); g.beginPath(); g.moveTo(R * (.14 + .6 * k), 0); g.lineTo(R * u, 0); line(g, '#7fd4ff', 5 * (1 - k), .3 * (1 - k)); line(g, '#eaf8ff', 1.8 * (1 - k) + .3, .9 * (1 - k)); g.restore(); };
  /* de tweede haak: een dunne streep van de toren naar het doel, even */
  POP.t2link = (g, f, k, z) => { const x = f.x * z, y = f.y * z, u = Math.min(1, k * 3); g.beginPath(); g.moveTo(x * (.1 + .7 * k), y * (.1 + .7 * k)); g.lineTo(x * u, y * u); line(g, '#fff0f3', 2 * (1 - k) + .3, .8 * (1 - k)); };
  const LIFE = { t2link: .3, t2cut: .2, t2heat: .3, t2burst: .35, t2wave: .4, t2splint: .25, t2point: .3, t2side: .35 };
  { const f = OP.show; OP.show = (o, now, at) => { if (LIFE[o.k]) pop({ ...o, l: LIFE[o.k] }); else if (f) f(o, now, at); }; }
})();
