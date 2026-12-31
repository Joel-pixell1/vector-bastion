/* VECTOR BASTION - beeld bij towers.js: elke speciale toren heeft een eigen geraamte om de kern. Laden na operations-draw.js, voor ui.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, OP } = LK, { poly, path, line, fill, neon, pop, POP, push } = BT.d, TW = OP.TW, clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const st = { spin: 0, a: -TAU / 4, t: 0 }, INK = '#0a0f17';
  const plate = (g, l, c, w = .07) => { path(g, l); g.closePath(); fill(g, INK, 1); line(g, c, w, 1); };
  /* q = stand van zijn eigen kracht (0-1), a = richting, spin = draaiing, w = lijndikte bij straal 1 */
  const FRAME = {
    vulcan(g, c, q, a, spin, w) { for (let i = 0; i < 6; i++) { g.save(); g.rotate(spin + i * TAU / 6); plate(g, [1.0, -.17, 1.62, -.13, 1.62, .13, 1.0, .17], c, w); g.beginPath(); g.moveTo(1.38, -.14); g.lineTo(1.38, .14); line(g, c, w, 1); for (let j = 0; j < 3; j++) { const v = clamp(q * 3 - j); if (v < .05) continue; const x = 1.08 + j * .18; path(g, [x, -.08, x + .13, -.08, x + .13, .08, x, .08]); g.closePath(); fill(g, j === 2 ? '#fff0d6' : c, v); } g.restore(); } poly(g, 12, 1.14, spin); line(g, c, w, .9); },
    lancer(g, c, q, a, spin, w) { g.save(); g.rotate(a); for (const m of [-1, 1]) plate(g, [-.9, .2 * m, 1.95, .13 * m, 1.95, .3 * m, .5, .62 * m, -.7, .75 * m], c, w); g.beginPath(); g.moveTo(1.05, 0); g.lineTo(1.05 + .9 * q, 0); line(g, '#eaf8ff', w * 1.3, q); plate(g, [-1.05, -.4, -1.5, -.22, -1.5, .22, -1.05, .4], c, w); g.restore(); },
    citadel(g, c, q, a, spin, w) { const k = 1.16 + .16 * q; for (let i = 0; i < 6; i++) { const b = i * TAU / 6, u = .4; plate(g, [C(b - u) * k, S(b - u) * k, C(b - u * .8) * (k + .34), S(b - u * .8) * (k + .34), C(b + u * .8) * (k + .34), S(b + u * .8) * (k + .34), C(b + u) * k, S(b + u) * k], c, w); const n = (k + .17); g.beginPath(); g.moveTo(C(b - .2) * n, S(b - .2) * n); g.lineTo(C(b + .2) * n, S(b + .2) * n); line(g, '#dcffe9', w, .2 + .8 * q); } },
    nexus(g, c, q, a, spin, w) { for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4); g.beginPath(); g.moveTo(.9, 0); g.lineTo(1.35, 0); line(g, c, w * 1.4, .9); poly(g, 4, .24, 0, 1.52, 0); fill(g, INK, 1); line(g, c, w, 1); poly(g, 4, .09, 0, 1.52, 0); fill(g, '#eadcff', 1); g.restore(); } poly(g, 8, 1.13, TAU / 16); line(g, c, w, .8); },
    reaver(g, c, q, a, spin, w) { for (let i = 0; i < 3; i++) { g.save(); g.rotate(spin + i * TAU / 3); const k = 1.5 + .35 * q; plate(g, [.85, -.55, 1.25, -.35, k, .35, 1.2, 1.0, 1.22, .3, .95, .1], c, w); path(g, [1.2, -.12, 1.32, .3]); line(g, '#ffd6dc', w, .3 + .7 * q); g.restore(); } }
  };
  const where = () => { const s = LK.ui && LK.ui.scr; return s === 'battle' ? G.run && G.run.op && !G.run.trial ? G.run.op.t : 'bastion' : !LK.ui || s === 'home' ? OP.pick().t : 'bastion'; };
  { const f = LKUI.drawTower; LKUI.drawTower = (g, x, y, r, t = 0, hit = 0, id) => {
    const k = id || where(), F = FRAME[k]; if (F) {
      const o = !id && G.run && G.run.op && G.run.op.t === k ? G.run.op : null, now = performance.now() / 1000, dt = id ? 0 : Math.min(.1, Math.max(0, now - st.t)); if (!id) st.t = now;
      const c = K(k), q = o ? k === 'vulcan' ? o.q || 0 : k === 'reaver' ? clamp((o.q || 0) / TW.reaver.max) : k === 'nexus' ? 0 : clamp((o.t2 || 0) / TW[k].every) : id ? .6 : .5 + .5 * S(t * .8);
      if (!id) { st.spin = (st.spin + dt * (k === 'vulcan' ? .3 + 5 * q : .35 + 1.6 * q)) % TAU; if (o && o.a2 !== undefined) { const u = ((o.a2 - st.a) % TAU + TAU * 1.5) % TAU - Math.PI; st.a += u * Math.min(1, dt * 14); } else st.a = -TAU / 4 + .5 * S(t * .3); }
      g.save(); g.translate(x, y); g.scale(r, r); g.lineJoin = 'miter'; F(g, hit > .05 ? '#e25d74' : c, q, id ? -TAU / 8 : st.a, id ? .3 : st.spin, Math.max(.045, 1.5 / r)); g.globalAlpha = 1; g.restore(); }
    f(g, x, y, r, t, hit); }; }
  const K = k => OP.T[k].c;
  /* de buitenposten staan op de grond, vanaf het begin van het gevecht */
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run; if (!r || !r.op || r.op.t !== 'nexus' || r.trial || !r.op.ps || LK.ui && LK.ui.scr !== 'battle') return; const c = K('nexus'), u = Math.max(9, 2.7 * z);
    g.save(); for (const p of r.op.ps) if (p.x !== undefined) { const x = p.x * z, y = p.y * z; g.beginPath(); g.moveTo(C(p.a) * R * .17, S(p.a) * R * .17); g.lineTo(x, y); line(g, c, 1, .22); poly(g, 8, u * 1.25, TAU / 16, x, y); fill(g, INK, 1); line(g, c, 1.6, .9); g.save(); g.translate(x, y); g.rotate(p.f); path(g, [u * .3, -u * .26, u * 1.75, -u * .16, u * 1.75, u * .16, u * .3, u * .26]); g.closePath(); fill(g, INK, 1); line(g, c, 1.4, 1); g.restore(); poly(g, 4, u * .5, p.f, x, y); fill(g, '#eadcff', .95); } g.globalAlpha = 1; g.restore(); }; }
  /* ---------- MOMENTEN ---------- */
  POP.lance = (g, f, k, z) => { const R = f.r * z, a = Math.max(0, k * 1.3 - .3), w = TW.lancer.w * z * (1 - k) * (f.big ? 2.2 : 1) * (f.w || 1) * (1 + .5 * (f.m || 0)); g.save(); g.rotate(f.a); path(g, [R * (.14 + .8 * a), -w * .55, R, -w * .12, R, w * .12, R * (.14 + .8 * a), w * .55]); g.closePath(); fill(g, '#7fd4ff', .34 * (1 - k)); g.beginPath(); g.moveTo(R * (.14 + .8 * a), 0); g.lineTo(R, 0); line(g, '#eaf8ff', 2.4 * (1 - k) + .5, 1 - k); g.restore(); };
  POP.pulse = (g, f, k, z) => { const e = 1 - (1 - k) ** 2, R = f.r * z * (.15 + .85 * e); poly(g, 6, R, TAU / 12, 0, 0); line(g, '#6dffb0', (f.big ? 7 : 3) * (1 - k) + 1, (f.big ? .9 : .6) * (1 - k)); poly(g, 6, R * .93, TAU / 12, 0, 0); line(g, '#6dffb0', 1.2, .35 * (1 - k)); };
  POP.bolt = (g, f, k, z) => { const a = clamp(k * 1.6 - .5), b = clamp(k * 1.6), X = f.x2 - f.x, Y = f.y2 - f.y; g.beginPath(); g.moveTo((f.x + X * a) * z, (f.y + Y * a) * z); g.lineTo((f.x + X * b) * z, (f.y + Y * b) * z); line(g, '#dcc2ff', 2, .9 * (1 - k * .5)); };
  let lastP = 0;
  OP.show = (f, now) => { if (f.k === 'lance') pop({ k: 'lance', x: 0, y: 0, a: f.a, r: f.r, big: f.big, w: f.w, m: f.m, l: f.big ? .55 : .4 }); else if (f.k === 'pulse') { if (Math.abs(now - lastP) > .35) { lastP = now; pop({ k: 'pulse', x: 0, y: 0, r: f.r, big: f.big, l: f.big ? .75 : .6 }); } } else if (f.k === 'bolt') pop({ k: 'bolt', x: f.x, y: f.y, x2: f.x2, y2: f.y2, l: .16 }); };
})();
