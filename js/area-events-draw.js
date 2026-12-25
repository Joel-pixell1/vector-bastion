/* VECTOR BASTION - beeld bij area-events.js. Laden na apex-draw.js, voor ui.js. Elk ding heeft de kleur van zijn gebied en een lijn naar wat het beinvloedt. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, AE } = LK, { ART, COL, SIDES, poly, path, line, fill } = BT.d, KIND = AE.KIND;
  const INK = { cross: '#191106', reactor: '#171407', storm: '#110f20', frost: '#0a171c', dark: '#0b0f18', wells: '#1a0c15', lens: '#081714' }, HI = { cross: '#ffe6bf', reactor: '#fff6d0', storm: '#e6e1ff', frost: '#e8faff', dark: '#e3eaf8', wells: '#ffe0f2', lens: '#ddfff7' };
  for (const a in KIND) { COL[KIND[a].k] = [KIND[a].c, INK[a] || '#0d1117', HI[a] || '#f2f5fa']; SIDES[KIND[a].k] = 6; }
  const E = (g, c, w = .11) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); }, sh = (g, l, c, w) => { path(g, l); g.closePath(); F(g, c[1]); E(g, c[0], w); };
  /* slagboom: twee blokken met een balk */
  ART.gate = (g, c, p) => { for (const m of [-1, 1]) sh(g, [-.5, .75 * m, .5, .75 * m, .5, 1.45 * m, -.5, 1.45 * m], c); sh(g, [-.18, -.8, .18, -.8, .18, .8, -.18, .8], c); g.beginPath(); for (let i = 0; i < 4; i++) { const y = -.6 + i * .4; g.moveTo(-.18, y + .12); g.lineTo(.18, y - .12); } E(g, c[2], .09); };
  /* gebarsten vat */
  ART.breach = (g, c, p) => { poly(g, 8, 1.15, TAU / 16); F(g, c[1]); E(g, c[0], .12); path(g, [-.9, -.5, -.3, -.15, -.45, .2, .15, .05, .1, .5, .85, .55]); E(g, c[2], .13); poly(g, 3, .34 + .12 * S(p * TAU * 2), -TAU / 4, .1, -.45); F(g, c[0]); };
  /* oog met drie bogen */
  ART.eye = (g, c, p) => { poly(g, 6, .8, p * TAU / 6); F(g, c[1]); E(g, c[0], .12); for (let i = 0; i < 3; i++) { g.beginPath(); const a = i * TAU / 3 - p * TAU; g.arc(0, 0, 1.25, a, a + 1.35); E(g, c[0], .12); } sh(g, [.55, 0, 0, .3, -.55, 0, 0, -.3], [c[2], c[1]], .08); poly(g, 4, .15, 0); F(g, c[2]); };
  /* kist in ijs */
  ART.vault = (g, c) => { poly(g, 6, 1.3, 0); F(g, c[1]); E(g, c[0], .1); path(g, [1.3, 0, .62, .4, .65, 1.12]); E(g, c[0], .07); path(g, [-1.3, 0, -.62, -.4, -.65, -1.12]); E(g, c[0], .07); g.beginPath(); g.rect(-.6, -.45, 1.2, .9); F(g, '#1b1505'); E(g, '#ffd166', .1); path(g, [-.6, -.08, .6, -.08]); E(g, '#ffd166', .08); poly(g, 4, .17, 0, 0, .08); F(g, '#fff3cf'); };
  /* zendmast */
  ART.jammer = (g, c, p) => { sh(g, [0, -1.2, .8, .9, -.8, .9], c); path(g, [-.42, .1, .42, .1]); E(g, c[0], .08); poly(g, 4, .24, 0, 0, -1.1); F(g, c[2]); for (let i = 0; i < 2; i++) { const r = .5 + ((p + i / 2) % 1) * .8; for (const a of [0, Math.PI]) { g.beginPath(); g.arc(0, -1.1, r, a - .6, a + .6); E(g, c[2], .07); } } };
  /* zware spoel */
  ART.charger2 = (g, c, p) => { for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4 + p * TAU / 4); sh(g, [.7, -.3, 1.4, -.42, 1.4, .42, .7, .3], c); g.restore(); } poly(g, 8, .85, TAU / 16); F(g, c[1]); E(g, c[0], .12); poly(g, 6, .3 + .14 * S(p * TAU), 0); F(g, c[2]); };
  ART.prism2 = (g, c, p) => { sh(g, [1.35, 0, -.7, 1.2, -.7, -1.2], c, .13); path(g, [1.35, 0, -.15, 0, -.7, 1.2]); E(g, c[0], .07); path(g, [-.15, 0, -.7, -1.2]); E(g, c[0], .07); poly(g, 3, .3, p * TAU / 3, -.15, 0); F(g, c[2]); };
  /* wat het doet, op de grond */
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run, o = r && r.op; if (!o || r.trial || LK.ui && LK.ui.scr !== 'battle') return; const q = KIND[o.a], n = r.evs && r.evs.on, e = q && n && n.k === q.id && n.list[0];
    g.save(); g.lineJoin = 'miter';
    if (e && e.on && !e.dead) { const x = e.x * z, y = e.y * z, u = e.sz * z, to = (X, Y) => { g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.setLineDash([4, 8]); g.lineDashOffset = -t * 22; line(g, q.c, 1.4, .5); g.setLineDash([]); };
      if (o.a === 'wells') for (const w of o.we || []) to(w.x * z, w.y * z); else if (o.a === 'lens') for (const l of o.le || []) to(l.x * z, l.y * z);
      else if (o.a === 'reactor') { const k = 1 - e.left; poly(g, 8, e.d * z * (.25 + .75 * k), TAU / 16, x, y); line(g, q.c, 1.4 + k, .25 + .5 * k); poly(g, 8, u * 1.9, t, x, y); line(g, q.c, 1.4, .6); }
      else if (o.a === 'cross') { g.save(); g.rotate(e.road); g.beginPath(); g.moveTo(e.d * z, -6 * z); g.lineTo(e.d * z, 6 * z); line(g, q.c, 2.2, .7); g.restore(); }
      else if (o.a === 'storm') for (let i = 0; i < 2; i++) { const k = (t * .6 + i / 2) % 1; poly(g, 12, u * (1.6 + 3 * k), t * .5, x, y); line(g, q.c, 1.4, .5 * (1 - k)); } }
    /* het gebied werkt even voor jou: groene rand, korter naarmate het afloopt */
    if (o.ab > 0) { const k = Math.min(1, o.ab / (AE.K.boost * LK.FL.pace())); g.beginPath(); g.arc(0, 0, R * 1.03, -TAU / 4, -TAU / 4 + TAU * k); line(g, '#8dffb8', 2.4, .7); }
    g.globalAlpha = 1; g.restore(); }; }
})();
