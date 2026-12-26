/* VECTOR BASTION - beeld en besturing bij deflector.js: de boog in vijf rechte platen op zijn baan. Laden na piercer-draw.js, voor smooth.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP, DF } = LK, { path, line, fill, poly, pop, POP } = LK.BT.d, K = DF.K, A = '#7dc8ff', W = '#eef8ff', INK = '#0b121b', N = 5;
  /* slepen met een vinger mag de pagina niet verschuiven */
  let cv = null, was = 0; { const f = LKUI.drawBattle; LKUI.drawBattle = (...a) => { f(...a); const n = live() ? 1 : 0; if (n === was) return; cv = cv || document.getElementById('cv'); if (!cv) return; was = n; cv.style.touchAction = n ? 'none' : ''; }; }
  const live = () => { const r = G.run; return DF.on(r) && !r.over && LK.ui && LK.ui.scr === 'battle' ? r : null; };
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { f(view, r, time, dt, speed); if (!view.w || !r || r !== live() || !r.s) return; const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range, o = DF.st(r), R = DF.rad(r) * z, t = Math.max(5, K.thick * z), k = o.h, by = o.m > 0;
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    /* de baan: korte streepjes */
    g.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, b = a + .03; g.moveTo(C(a) * R, S(a) * R); g.lineTo(C(b) * R, S(b) * R); } line(g, A, 1.4, .3);
    /* waar de speler hem heen stuurt */
    if (by) { const x = C(o.w) * (R + t * 2.6), y = S(o.w) * (R + t * 2.6); poly(g, 3, 5, o.w + Math.PI, x, y); line(g, W, 1.4, .7); }
    for (let i = 0; i < N; i++) { const a = o.a + (i / N * 2 - 1) * K.half + .02, b = o.a + ((i + 1) / N * 2 - 1) * K.half - .02, r0 = R - t * .6, r1 = R + t * .6 + (i === 2 ? t * .35 : 0); path(g, [C(a) * r0, S(a) * r0, C(a) * r1, S(a) * r1, C(b) * r1, S(b) * r1, C(b) * r0, S(b) * r0]); g.closePath(); fill(g, INK, .95); fill(g, A, .16 + .4 * k); line(g, k > .5 ? W : A, 1.8, .95); }
    g.globalAlpha = 1; g.restore(); }; }
  POP.dfhit = (g, f, k, z) => { const u = 1 - (1 - k) ** 2; g.beginPath(); for (let i = -1; i < 2; i++) { const a = f.a + i * .55, r0 = (1 + 4 * u) * z, r1 = r0 + 2.4 * z * (1 - k); g.moveTo(f.x * z + C(a) * r0, f.y * z + S(a) * r0); g.lineTo(f.x * z + C(a) * r1, f.y * z + S(a) * r1); } line(g, W, 1.8, .85 * (1 - k)); };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'dfhit') pop({ k: o.k, x: o.x, y: o.y, a: o.a, l: .3 }); else if (o.k === 'dfstop') pop({ k: 'ring', x: o.x, y: o.y, r: 3, n: 4, c: A, l: .25, w: 1.4 }); else if (f) f(o, now, at); }; }
  /* sturen: muis erboven, of vinger op het veld. Vlak bij de toren telt niet: daar is de richting niet duidelijk */
  const aim = e => { const r = live(); if (!r || !e.target || e.target.id !== 'cv') return; const b = e.target.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2; if (Math.hypot(x, y) < 34) return; DF.aim(r, Math.atan2(y, x)); };
  window.addEventListener('pointermove', aim, { passive: true }); window.addEventListener('pointerdown', aim, { passive: true });
})();
