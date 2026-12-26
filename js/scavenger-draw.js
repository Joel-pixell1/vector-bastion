/* VECTOR BASTION - beeld bij scavenger.js: Scavenger, Sweeper en Splicer. Laden na grapnel-draw.js, voor smooth.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { BT, SC, OP } = LK, { ART, COL, SIDES, POP, poly, path, line, fill, pop } = BT.d, K = SC.K;
  Object.assign(COL, { scavenger: ['#d6b26a', '#17120a', '#fff3d6'], sweeper: ['#ff7fb0', '#1a0b12', '#ffe3ee'], splicer: ['#7fe6d8', '#0a1615', '#e2fffb'] }); Object.assign(SIDES, { scavenger: 6, sweeper: 4, splicer: 4 });
  const E = (g, c, w = .12) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); }, sh = (g, l, c, w) => { path(g, l); g.closePath(); F(g, c[1]); E(g, c[0], w); };
  /* brede bak met twee grijpers voor */
  ART.scavenger = (g, c, p) => { const o = .12 * S(p * TAU); for (const m of [-1, 1]) { path(g, [.45, .75 * m, 1.15, (.95 + o) * m, 1.5, (.4 + o) * m]); E(g, c[0], .17); } sh(g, [.55, -.7, .55, .7, -.6, .95, -1.2, .55, -1.2, -.55, -.6, -.95], c); path(g, [.2, -.42, .2, .42, -.8, .42, -.8, -.42]); g.closePath(); E(g, c[0], .08); };
  /* smalle schotel met een lens */
  ART.sweeper = (g, c) => { sh(g, [.25, -1.35, .75, -.9, .75, .9, .25, 1.35, -.35, .55, -.35, -.55], c); sh(g, [-.35, -.38, -.35, .38, -1.2, .22, -1.2, -.22], c); poly(g, 4, .34, 0, .28, 0); F(g, c[2]); };
  /* twee helften met een klem ertussen */
  ART.splicer = (g, c, p) => { const o = .1 + .08 * S(p * TAU); for (const m of [-1, 1]) sh(g, [1.05, .22 * m, .6, (1.05 + o) * m, -.75, (1.05 + o) * m, -1.1, .4 * m, -.3, .22 * m], c); poly(g, 4, .26, 0, 0, 0); F(g, c[2]); };
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { f(view, r, time, dt, speed); if (!view.w || !r || !r.s) return; let any = 0; for (const e of r.e) if (!e.dead && (e.k === 'scavenger' || e.k === 'sweeper' || e.k === 'splicer' || e.fus)) { any = 1; break; } if (!any) return;
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    for (const e of r.e) { if (e.dead || e.gh > 0) continue; const x = e.x * z, y = e.y * z, q = Math.max(6, e.sz * z);
      if (e.fus) { poly(g, 4, q * 1.6, e.a, x, y); line(g, '#7fe6d8', 1.3, .7); }
      /* wat hij bij zich heeft: blokjes op zijn rug */
      if (e.k === 'scavenger' && e.got > 0) { g.save(); g.translate(x, y); g.rotate(e.a + Math.PI); for (let i = 0; i < e.got; i++) { g.beginPath(); g.rect((-.78 + (i % 3) * .34) * q, (i < 3 ? -.36 : .06) * q, .26 * q, .3 * q); fill(g, '#ffd98a', .9); } g.restore(); }
      else if (e.k === 'sweeper' && e.st === 5 && e.bm !== undefined) { const a = e.a + Math.PI + e.bm, L = (e.d + r.s.range * .16) * z, x1 = x + C(a) * q, y1 = y + S(a) * q, near = Math.max(0, 1 - Math.abs(e.bm) / .25); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x + C(a) * L, y + S(a) * L); line(g, '#ff7fb0', 5, .1 + .1 * near); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x + C(a) * L, y + S(a) * L); line(g, '#ffe3ee', 1.4, .5 + .35 * near); g.beginPath(); g.arc(x, y, L, e.a + Math.PI - K.sweep.swing, e.a + Math.PI + K.sweep.swing); line(g, '#ff7fb0', 1, .22); poly(g, 4, 3.5, a, x + C(a) * L, y + S(a) * L); line(g, '#ff7fb0', 1.4, .8); }
      else if (e.k === 'splicer' && e.jo) { const k = Math.min(1, e.jt / K.splice.t); for (const o of e.jo) { g.beginPath(); g.moveTo(x, y); g.lineTo(o.x * z, o.y * z); g.setLineDash([6, 4]); line(g, '#7fe6d8', 1.4, .35 + .4 * k); g.setLineDash([]); } const [a, b] = e.jo; g.beginPath(); g.moveTo(a.x * z, a.y * z); g.lineTo(b.x * z, b.y * z); line(g, '#e2fffb', 1 + 2 * k, .8); } }
    g.globalAlpha = 1; g.restore(); }; }
  POP.scav = (g, f, k, z) => { const u = k * k, x = (f.x + (f.x2 - f.x) * u) * z, y = (f.y + (f.y2 - f.y) * u) * z; poly(g, 4, 4.2 - 1.5 * k, k * 3, x, y); fill(g, '#ffd98a', .9 - .3 * k); };
  POP.spl = (g, f, k, z) => { const u = 1 - (1 - k) ** 2; for (const m of [0, TAU / 8]) { poly(g, 4, (3 + 7 * u) * z, m, f.x * z, f.y * z); line(g, '#7fe6d8', 2.2 * (1 - k) + .3, .75 * (1 - k)); } };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'scav') pop({ k: 'scav', x: o.x, y: o.y, x2: o.x2, y2: o.y2, l: .4 }); else if (o.k === 'spl') pop({ k: 'spl', x: o.x, y: o.y, l: .5 }); else if (o.k !== 'swhit' && f) f(o, now, at); }; }
})();
