/* VECTOR BASTION - beeld en bediening bij perimeter.js: de vier posten, hun rang, schild en leven. Laden na champions-draw.js, voor smooth.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP, PM, BT } = LK, { POP, path, poly, line, fill, pop, push } = BT.d, K = PM.K, c0 = '#7de8c8', INK = '#0b1614', W = '#eafff8', kick = [0, 0, 0, 0], seen = [1, 1, 1, 1], up = [0, 0, 0, 0]; let shots = [];
  const live = () => { const r = G.run; return PM.on(r) && !r.over && LK.ui && LK.ui.scr === 'battle' ? r : null; };
  /* muurtje met schuine hoeken, de open kant naar de toren */
  const wall = [-.2, -1.3, .55, -1.15, 1, -.5, 1, .5, .55, 1.15, -.2, 1.3, -.2, .95, .4, .82, .68, .36, .68, -.36, .4, -.82, -.2, -.95];
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = live(); if (!r) return; const l = PM.st(r), u = Math.max(9, K.size * z);
    g.save(); g.lineJoin = 'miter'; g.lineCap = 'butt';
    /* schoten: een korte streep die uitdooft */
    shots = shots.filter(q => (q.k -= dt * 5) > 0); for (const q of shots) { g.beginPath(); g.moveTo(q.x * z, q.y * z); g.lineTo(q.x2 * z, q.y2 * z); line(g, c0, 2 * q.k, .7 * q.k); }
    for (let i = 0; i < K.n; i++) { const p = l[i], q = PM.at(r, i), on = p.h > 0; kick[i] = Math.max(0, kick[i] - dt * 5); up[i] = Math.max(0, up[i] - dt * 1.2); seen[i] += (p.h - seen[i]) * Math.min(1, dt * 4);
      g.save(); g.translate(q.x * z, q.y * z); g.rotate(q.a);
      if (!on) { path(g, wall.map(v => v * u)); g.closePath(); g.setLineDash([u * .3, u * .25]); line(g, '#8a93a6', 1.2, .5); g.setLineDash([]); g.restore(); continue; }
      const hot = r.t - (p.t || -9) < .25 && !(p.s > 0);
      path(g, wall.map(v => v * u)); g.closePath(); fill(g, INK, 1); fill(g, c0, .16); line(g, hot ? W : c0, 1.8, 1);
      /* rang: streepjes op de vloer achter de muur */
      for (let j = 0; j < K.max; j++) { const y = (j - (K.max - 1) / 2) * u * .42; g.beginPath(); g.rect(-u * 1.12, y - u * .13, u * .22, u * .26); if (j < p.n) fill(g, up[i] > 0 && j === p.n - 1 ? W : c0, .95); else line(g, c0, 1, .3); }
      /* leven: band voor de muur langs */
      { const R0 = u * 1.62, s = .8; g.beginPath(); g.arc(-u * .25, 0, R0, -s, s); line(g, INK, 5, .85); line(g, c0, 1, .35); if (seen[i] > p.h + .01) { g.beginPath(); g.arc(-u * .25, 0, R0, -s + 2 * s * p.h, -s + 2 * s * seen[i]); line(g, W, 2.6, .7); } g.beginPath(); g.arc(-u * .25, 0, R0, -s, -s + 2 * s * p.h); line(g, p.h < .35 ? '#ff6b7d' : c0, 2.6, .95); }
      /* geschut */
      g.rotate((p.f === undefined ? q.a : p.f) - q.a); g.beginPath(); g.rect(u * .1 - u * .16 * kick[i], -u * .15, u * .85, u * .3); fill(g, INK, 1); line(g, c0, 1.4, 1); poly(g, 4, u * .42, TAU / 8, 0, 0); fill(g, INK, 1); line(g, W, 1.5, 1); g.rotate(q.a - (p.f === undefined ? q.a : p.f));
      /* schild, of hoe ver het weer geladen is */
      if (p.s > 0) { const k = Math.min(1, p.s * 2); poly(g, 6, u * 2.05, TAU / 12, 0, 0); fill(g, W, .07 * k); line(g, W, 1.8, .85 * k); } else if (!(p.c > 0)) { poly(g, 4, u * .16, 0, 0, 0); fill(g, W, .55 + .35 * S(t * 3)); }
      else { g.beginPath(); g.arc(0, 0, u * .62, -TAU / 4, -TAU / 4 + TAU * (1 - p.c / K.wait)); line(g, W, 1.2, .45); }
      g.restore(); }
    g.globalAlpha = 1; g.restore(); }; }
  POP.pmdown = (g, f, k, z) => { const e = 1 - (1 - k) ** 2, u = Math.max(9, K.size * z); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + .5, R = u * (.4 + 1.9 * e); g.save(); g.translate(f.x * z + C(a) * R, f.y * z + S(a) * R); g.rotate(a + e * (i & 1 ? 1.5 : -1.5)); path(g, [-u * .45, -u * .12, u * .45, -u * .18, u * .3, u * .16, -u * .4, u * .12]); g.closePath(); fill(g, INK, .9 * (1 - k)); line(g, c0, 1.5, 1 - k); g.restore(); } };
  POP.pmshield = (g, f, k, z) => { const e = 1 - (1 - k) ** 2, u = Math.max(9, K.size * z); poly(g, 6, u * (2.05 + 1.1 * e), TAU / 12, f.x * z, f.y * z); line(g, W, 2.2 * (1 - k) + .3, .8 * (1 - k)); };
  { const f = OP.show; OP.show = (o, now, at) => {
    if (o.k === 'pmshot') { kick[o.i] = 1; shots.push({ x: o.x, y: o.y, x2: o.x2, y2: o.y2, k: 1 }); if (shots.length > 12) shots.shift(); }
    else if (o.k === 'pmdown') { pop({ k: o.k, x: o.x, y: o.y, l: .8 }); push(o.x, o.y, .5, c0, 40); BT.fx.push({ k: 'note', t: 'Post lost', s: 'It returns when a boss falls.', c: '#ff6b7d' }); }
    else if (o.k === 'pmshield') pop({ k: o.k, x: o.x, y: o.y, l: .5 });
    else if (o.k === 'pmrank') { up.fill(1); if (o.n) BT.fx.push({ k: 'note', t: 'Posts ranked up', s: '', c: c0 }); }
    else if (f) f(o, now, at); }; }
  { const f = G.onWave; G.onWave = function (r, w) { const o = f(r, w); const z = G.S.btSeen || (G.S.btSeen = {}); if (w >= 2 && live() === r && !LK.botting && (z.perimeter || 0) < 2) { z.perimeter = (z.perimeter || 0) + 1; BT.fx.push({ k: 'note', t: 'Perimeter', s: 'Tap a post to shield and repair it.', c: c0 }); } return o; }; }
  document.addEventListener('click', e => { if (e.target.id !== 'cv') return; const r = live(); if (!r) return; const b = e.target.getBoundingClientRect(), z = Math.min(b.width, b.height) * .43 / r.s.range, x = (e.clientX - b.left - b.width / 2) / z, y = (e.clientY - b.top - b.height / 2) / z, m = Math.max(K.size * 1.3, 20 / z);
    for (let i = 0; i < K.n; i++) { const q = PM.at(r, i); if (Math.hypot(q.x - x, q.y - y) > m || !(PM.st(r)[i].h > 0)) continue; if (PM.shield(r, i)) { e.stopPropagation(); e.preventDefault(); if (!LK.quiet && LK.snd) LK.snd('tab'); } return; } }, true);
})();
