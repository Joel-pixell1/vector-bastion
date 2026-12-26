/* VECTOR BASTION - beeld bij momentum.js: tien platen om de toren die een voor een aangaan. Laden na assault-draw.js, voor smooth.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, MO } = LK, { line, fill } = LK.BT.d, c = '#ffd45e', W = '#fff6d8', N = MO.K.max, lit = new Array(N).fill(0), off = new Array(N).fill(0);
  const plate = (g, i, R, w, turn) => { const a = turn + i / N * TAU, b = a + TAU / N * .86, m = (a + b) / 2; g.moveTo(C(a) * R, S(a) * R); g.lineTo(C(b) * R, S(b) * R); g.lineTo(C(b - .03) * (R + w), S(b - .03) * (R + w)); g.lineTo(C(m) * (R + w * 1.25), S(m) * (R + w * 1.25)); g.lineTo(C(a + .03) * (R + w), S(a + .03) * (R + w)); g.closePath(); };
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run; if (!MO.on(r) || LK.ui && LK.ui.scr !== 'battle') return; const o = MO.st(r), full = o.n >= N, q = R * .56, w = Math.max(5, R * .035), turn = -TAU / 4 - TAU / N * .43;
    g.save(); g.lineJoin = 'miter'; g.lineCap = 'butt'; for (let i = 0; i < N; i++) { const on = i < o.n; lit[i] += ((on ? 1 : 0) - lit[i]) * Math.min(1, dt * 7); if (on) off[i] = 0; else if (off[i] > 0) off[i] = Math.max(0, off[i] - dt * 2);
      const k = lit[i]; g.beginPath(); plate(g, i, q, w, turn); fill(g, c, .03 + .2 * k + (full ? .06 + .04 * S(t * 3 - i * .6) : 0)); line(g, k > .5 ? c : '#8a93a6', 1.3, .25 + .6 * k);
      /* de volgende stap loopt vol */
      if (i === o.n && o.q > 0) { const a = turn + i / N * TAU, b = a + TAU / N * .86, x = C(a) * q, y = S(a) * q; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (C(b) * q - x) * o.q, y + (S(b) * q - y) * o.q); line(g, c, 2.4, .9); }
      /* een verloren plaat breekt en schuift naar buiten */
      if (off[i] > 0) { const e = 1 - off[i]; g.beginPath(); plate(g, i, q + w * 3 * e, w * (1 - .5 * e), turn + .04 * e); line(g, '#ff6b7d', 2 * off[i] + .3, .85 * off[i]); } }
    g.globalAlpha = 1; g.restore(); }; }
  { const f = G.fx; let told = 0; G.fx = (t, a, ...x) => { if (t !== 'momentum') return f && f(t, a, ...x); if (LK.botting || !LK.ui || LK.ui.scr !== 'battle') return; if (a.k === 'down') off[a.n] = 1; else if (a.n === N && told !== G.run.id) { told = G.run.id; LKUI.bigNote('Full momentum', `Damage +${Math.round(MO.K.dmg * N * 100)}%, coins +${Math.round(MO.K.coin * N * 100)}%.`, c); } }; }
})();
