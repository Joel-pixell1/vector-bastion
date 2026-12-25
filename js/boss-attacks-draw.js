/* VECTOR BASTION - beeld bij boss-attacks.js. Laden na expedition-ui.js, voor ui.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { BT, FL } = LK, { ART, COL, SIDES, POP, poly, path, line, fill, pop, shatter, push } = BT.d, clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  Object.assign(COL, { seeker: ['#ff9f5a', '#1b1008', '#ffe7d2'], suppressor: ['#b48cff', '#120c1c', '#ece0ff'] }); Object.assign(SIDES, { seeker: 4, suppressor: 4 });
  const E = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); };
  ART.seeker = (g, c, p) => { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + p * TAU / 4; path(g, [C(a - .35) * .8, S(a - .35) * .8, C(a) * 1.5, S(a) * 1.5, C(a + .35) * .8, S(a + .35) * .8]); g.closePath(); F(g, c[1]); E(g, c[0], .11); } poly(g, 8, .82, TAU / 16); F(g, c[1]); E(g, c[0], .12); poly(g, 4, .3 + .16 * (.5 + .5 * S(p * TAU * 2)), p * TAU); F(g, c[2]); };
  ART.suppressor = (g, c, p) => { for (let i = 0; i < 3; i++) { const a = i * TAU / 3; path(g, [C(a - .28) * 1.05, S(a - .28) * 1.05, C(a - .14) * 1.6, S(a - .14) * 1.6, C(a + .14) * 1.6, S(a + .14) * 1.6, C(a + .28) * 1.05, S(a + .28) * 1.05]); g.closePath(); F(g, c[1]); E(g, c[0], .1); } poly(g, 6, 1, 0); F(g, c[1]); E(g, c[0], .13); poly(g, 6, .45, p * TAU / 6); F(g, c[2]); };
  Object.assign(LKUI.bossBody, {
    /* kruisboog: twee armen die spannen en een bout in het midden */
    lance(g, c, t, q) { for (const m of [-1, 1]) { path(g, [.5, .25 * m, .75 - q * .45, 1.0 * m, .2 - q * .6, 1.5 * m, .1 - q * .35, 1.0 * m, -.2, .45 * m], 1); g.closePath(); F(g, '#1a1508'); E(g, c, .09); path(g, [.2 - q * .6, 1.45 * m, -.55 - q * .5, 0]); E(g, '#ffffff', .05); } path(g, [1.1, -.24, 1.1, .24, -1.2, .42, -1.2, -.42]); g.closePath(); F(g, '#1a1508'); E(g, c, .1); path(g, [1.7 - q * .5, 0, 1.25 - q * .5, .2, -.5 - q * .45, .08, -.5 - q * .45, -.08, 1.25 - q * .5, -.2]); g.closePath(); F(g, q > .8 ? '#ffffff' : '#ffe9b0'); },
    /* rek met bommen rond een kern */
    harb(g, c, t, q) { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + t * .3, d = 1.05 + q * .25; path(g, [0, 0, C(a) * d, S(a) * d]); E(g, c, .08); poly(g, 4, .36, a, C(a) * d, S(a) * d); F(g, '#1b1008'); E(g, c, .09); poly(g, 4, .14 + .1 * q, a, C(a) * d, S(a) * d); F(g, '#ffe7d2'); } poly(g, 5, .62, t * .3 + TAU / 10); F(g, '#1b1008'); E(g, '#ffffff', .07); poly(g, 5, .24 + .16 * q, -t); F(g, c); }
  });
  POP.sbolt = (g, f, k, z) => { poly(g, 4, (3 + 6 * k) * z, 0, f.x * z, f.y * z); line(g, f.c, 2, 1 - k); };
  POP.plant = (g, f, k, z) => { path(g, [f.x * z, f.y * z, f.x * z + (f.x2 - f.x) * z * Math.min(1, k * 2.5), f.y * z + (f.y2 - f.y) * z * Math.min(1, k * 2.5)]); line(g, f.c, 2, .7 * (1 - k)); };
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed) => {
    for (let i = BT.fx.length - 1; i >= 0; i--) { const f = BT.fx[i]; if (f.k === 't_boom') { BT.fx.splice(i, 1); pop({ k: 'burst', x: f.x, y: f.y, r: 9, c: f.c, l: .4 }); shatter(f.x, f.y, 'seeker', 2, 6, 18, .35); if (f.c !== '#8dffb8') push(f.x, f.y, 1, f.c, 50); } else if (f.k === 't_bolt') { BT.fx.splice(i, 1); pop({ k: 'sbolt', x: f.x, y: f.y, c: f.c, l: .3 }); } else if (f.k === 't_plant') { BT.fx.splice(i, 1); pop({ ...f, k: 'plant', l: .6 }); } }
    if (view.w && r && r.s) { const { g, w, h, d } = view, R = Math.min(w, h) * .43, z = R / r.s.range, T = Math.max(20, R * .125); let n = 0;
      g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter';
      for (const e of r.e) { if (e.dead) continue; const x = e.x * z, y = e.y * z;
        /* vertragingspaal: een lijn naar de toren, en samen een kader eromheen */
        if (e.k === 'suppressor') { n++; const q = Math.hypot(x, y) || 1; path(g, [x, y, x / q * T * 1.7, y / q * T * 1.7]); g.setLineDash([3, 7]); g.lineDashOffset = -time * 16; line(g, '#b48cff', 1.4, .55); g.setLineDash([]); }
        else if (e.bs && e.bs.cast && e.bs.at[0] === 'lance') { const q = clamp(e.bs.t / BT.BK.tell), l = Math.hypot(x, y) || 1; path(g, [x, y, x / l * T * 1.3, y / l * T * 1.3]); line(g, '#ffd166', 1 + q * 1.4, .2 + .6 * q); }
        else if (e.ti && e.ti.run && e.ti.run.k === 'sip') { const L = Math.hypot(x, y) || 1, ux = x / L, uy = y / L, a = Math.atan2(y, x), p = clamp(e.ti.run.p || 0), c = p > .65 ? '#8dffb8' : '#ff5a6e', b = L - e.sz * z; for (const m of [-1, 1]) { path(g, [ux * T * 1.2 - uy * m * 9, uy * T * 1.2 + ux * m * 9, ux * b - uy * m * 4, uy * b + ux * m * 4]); line(g, c, 1.6, .75); }
          for (let i = 0; i < 7; i++) { const q = T * 1.2 + (b - T * 1.2) * ((i / 7 + time * .45) % 1); path(g, [ux * q - C(a) * 5 - uy * 6, uy * q - S(a) * 5 + ux * 6, ux * q, uy * q, ux * q - C(a) * 5 + uy * 6, uy * q - S(a) * 5 - ux * 6]); line(g, c, 1.6, .7); }
          poly(g, 6, T * 1.5, time * .6, 0, 0); line(g, c, 2, .8); const k = 1 - p; g.beginPath(); g.arc(x, y, e.sz * z * 1.9, -TAU / 4, -TAU / 4 + TAU * k); line(g, c, 3.5, .9); } }
      if (n) { poly(g, 6, T * 1.7, 0, 0, 0); line(g, '#b48cff', 1.6, .7); }
      g.globalAlpha = 1; g.restore(); }
    f0(view, r, time, dt, speed);
  };
})();
