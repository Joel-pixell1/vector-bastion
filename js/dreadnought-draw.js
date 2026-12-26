/* VECTOR BASTION - beeld bij dreadnought.js: de romp, de kanonnen, de kern en het wrak. Laden na momentum-draw.js, voor smooth.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, DN, BT } = LK, { ART, COL, SIDES, poly, path, line, fill, push, pop } = BT.d, c = '#a9b4ff', W = '#eef0ff', INK = '#0c0e1a', K = DN.K, wreck = { t: 0 };
  Object.assign(COL, { dgun: [c, INK, W], dcore: [c, INK, W] }); Object.assign(SIDES, { dgun: 4, dcore: 6 });
  const E = (g, k, w) => { g.strokeStyle = k; g.lineWidth = w; g.stroke(); }, F = (g, k) => { g.fillStyle = k; g.fill(); };
  /* geschut: achthoek met een dubbele loop naar de toren */
  ART.dgun = (g, q) => { for (const m of [-1, 1]) { path(g, [.3, m * .5 - .17, 1.55, m * .42 - .14, 1.55, m * .42 + .14, .3, m * .5 + .17]); g.closePath(); F(g, q[1]); E(g, q[0], .1); } poly(g, 8, .95, TAU / 16); F(g, q[1]); E(g, q[0], .13); poly(g, 4, .4, 0); F(g, q[2]); };
  ART.dcore = (g, q, p) => { poly(g, 6, 1.1, 0); F(g, q[1]); E(g, q[0], .12); poly(g, 6, .72, p * TAU / 6); E(g, q[2], .08); poly(g, 4, .4 + .08 * S(p * TAU * 2), 0); F(g, q[2]); };
  /* romp in eigen maat: neus naar +x, halve lengte 24, halve breedte 6. half = -1 achterste, 1 voorste, 0 heel */
  const hull = (g, half, t, shut, al) => { g.globalAlpha = al; const A = [27, 0, 21, 3.4, 12, 6.4, 1.5, 6.4], B = [-1.5, 6.4, -14, 7.6, -22, 5.4, -25, 5.4, -25, -5.4, -22, -5.4, -14, -7.6, -1.5, -6.4], A2 = [1.5, -6.4, 12, -6.4, 21, -3.4];
    const shape = half > 0 ? [...A, 3.5, 2, .5, -2, ...A2] : half < 0 ? [...B, -3.5, -2, -.5, 2] : [...A, ...B, ...A2]; path(g, shape); g.closePath(); g.fillStyle = 'rgba(18,21,38,.96)'; g.fill(); g.lineWidth = .42; g.strokeStyle = c; g.stroke();
    g.globalAlpha = al * .45; g.beginPath(); if (half >= 0) { g.moveTo(22.500, 0); g.lineTo(5, 3.6); g.moveTo(22.500, 0); g.lineTo(5, -3.6); for (const x of [9, 12]) { g.moveTo(x, -6.2); g.lineTo(x + 1.6, 0); g.lineTo(x, 6.2); } } if (half <= 0) { for (const m of [-1, 1]) { g.moveTo(-5, m * 3.6); g.lineTo(-21, m * 3.6); } for (const x of [-11, -20]) { g.moveTo(x, -6.6); g.lineTo(x + 1.6, 0); g.lineTo(x, 6.6); } } g.lineWidth = .24; g.stroke();
    /* motoren */
    if (half <= 0) for (const m of [-3.4, 0, 3.4]) { g.globalAlpha = al * (half ? .3 : .55 + .2 * S(t * 7 + m)); path(g, [-25.2, m - 1.1, -28.4 - .6 * S(t * 9 + m), m, -25.2, m + 1.1]); g.closePath(); F(g, half ? '#59607f' : '#9fd8ff'); }
    /* luik over de kern */
    if (!half && shut) { g.globalAlpha = al; path(g, [-4.6, 0, -2.3, -4, 2.3, -4, 4.6, 0, 2.3, 4, -2.3, 4]); g.closePath(); F(g, INK); g.lineWidth = .36; g.strokeStyle = c; g.stroke(); g.beginPath(); g.moveTo(-4.6, 0); g.lineTo(4.6, 0); g.moveTo(-1.2, -2); g.lineTo(1.2, -2); g.moveTo(-1.2, 2); g.lineTo(1.2, 2); g.lineWidth = .3; g.stroke(); } };
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); if (LK.ui && LK.ui.scr !== 'battle') return; const r = G.run, o = r && r.evs && r.evs.on;
    if (o && o.k === 'dread' && !r.over) { const p = DN.at(r, o), shut = o.list.some((e, i) => i < 4 && !e.dead); g.save(); g.translate(p.x * z, p.y * z); g.rotate(p.a); g.scale(z, z); g.lineJoin = 'miter'; hull(g, 0, t, shut, 1);
      /* vier lampjes: zoveel kanonnen zijn er nog */
      for (let i = 0; i < 4; i++) { const on = !o.list[i].dead; if (on) continue; poly(g, 4, 1.7, TAU / 8, K.spots[i], 0); g.globalAlpha = .9; F(g, '#05060c'); g.lineWidth = .3; g.strokeStyle = '#59607f'; g.stroke(); } g.globalAlpha = 1; g.restore(); }
    if (wreck.t > 0) { wreck.t -= dt; const k = 1 - Math.max(0, wreck.t) / 1.6, e = 1 - (1 - k) ** 2; for (const m of [-1, 1]) { g.save(); g.translate(wreck.x * z, wreck.y * z); g.rotate(wreck.a); g.scale(z, z); g.translate(m * 7 * e, 2.5 * e); g.rotate(m * .16 * e); g.lineJoin = 'miter'; hull(g, m, t, false, (1 - k) * .95); g.globalAlpha = 1; g.restore(); } } }; }
  { const f = LKUI.eventMore; LKUI.eventMore = a => { if (a.ev !== 'dread') return f(a); if (a.k === 'dgun') { pop({ k: 'ring', x: a.x, y: a.y, r: 7, n: 8, c, l: .35, w: 2 }); push(a.x, a.y, .8, c, 45); return true; } if (a.k === 'dopen') { pop({ k: 'ring', x: a.x, y: a.y, r: 10, n: 6, c: W, l: .6, w: 2 }); return true; }
    if (a.k === 'dwreck') { Object.assign(wreck, { x: a.x, y: a.y, a: a.a, t: 1.6 }); push(a.x, a.y, 1.6, c, 80); for (const [d, l] of [[9, .4], [16, .6], [24, .8]]) pop({ k: 'ring', x: a.x, y: a.y, r: d, n: 6, c, l, w: 2 }); return true; } return f(a); }; }
})();
