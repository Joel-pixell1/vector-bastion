/* VECTOR BASTION - beeld bij area-events.js. Laden na apex-draw.js, voor ui.js. Elk ding heeft de kleur van zijn gebied en een lijn naar wat het beinvloedt. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, AE } = LK, { ART, COL, SIDES, poly, path, line, fill } = BT.d, KIND = AE.KIND;
  const INK = { frost: '#0a171c' }, HI = { frost: '#e8faff' };
  for (const a in KIND) { COL[KIND[a].k] = [KIND[a].c, INK[a] || '#0d1117', HI[a] || '#f2f5fa']; SIDES[KIND[a].k] = 6; }
  const E = (g, c, w = .11) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); }, sh = (g, l, c, w) => { path(g, l); g.closePath(); F(g, c[1]); E(g, c[0], w); };
  /* kist in ijs */
  ART.vault = (g, c) => { poly(g, 6, 1.3, 0); F(g, c[1]); E(g, c[0], .1); path(g, [1.3, 0, .62, .4, .65, 1.12]); E(g, c[0], .07); path(g, [-1.3, 0, -.62, -.4, -.65, -1.12]); E(g, c[0], .07); g.beginPath(); g.rect(-.6, -.45, 1.2, .9); F(g, '#1b1505'); E(g, '#ffd166', .1); path(g, [-.6, -.08, .6, -.08]); E(g, '#ffd166', .08); poly(g, 4, .17, 0, 0, .08); F(g, '#fff3cf'); };
  /* wat het doet, op de grond */
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run, o = r && r.op; if (!o || r.trial || LK.ui && LK.ui.scr !== 'battle') return; const q = KIND[o.a], n = r.evs && r.evs.on, e = q && n && n.k === q.id && n.list[0];
    g.save(); g.lineJoin = 'miter';
    /* het gebied werkt even voor jou: groene rand, korter naarmate het afloopt */
    if (o.ab > 0) { const k = Math.min(1, o.ab / (AE.K.boost * LK.FL.pace())); g.beginPath(); g.arc(0, 0, R * 1.03, -TAU / 4, -TAU / 4 + TAU * k); line(g, '#8dffb8', 2.4, .7); }
    g.globalAlpha = 1; g.restore(); }; }
})();
