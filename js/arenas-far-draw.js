/* VECTOR BASTION - beeld bij arenas-far.js: Iron Foundry, Mirror Lake, Clockwork, Bramble Wilds en Comet Belt. Laden na arenas-high-draw.js. Tekent alleen; platte vormen en weinig licht. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { AN, BT, HX } = LK, { poly, path, line, fill } = BT.d, q = AN.d, { edge, full, shape, foe } = q, W = '#ffffff', DR = AN.DRAW, K = AN.CK;
  q.skin('foundry', { back: '#0b0806', grid: '#8a5a40', fill: '#17100c', rim: '#b87550', tile: '#ff9d6c', n: 4, u: TAU / 8, e: 1, c: 1 });
  q.skin('mirror', { back: '#040a0d', grid: '#3d7f94', fill: '#0a171c', rim: '#5aa9c0', tile: '#8ee6ff', n: 4, u: 0, e: .55 });
  q.skin('clock', { back: '#0a0905', grid: '#8c7540', fill: '#15120a', rim: '#b39549', tile: '#e9c46a', n: 12, u: 0 });
  q.skin('bramble', { back: '#080a04', grid: '#76813a', fill: '#12160a', rim: '#98a648', tile: '#cfe05a', n: 5, u: -TAU / 4, e: 1.25 });
  q.skin('comet', { back: '#050610', grid: '#4f5c94', fill: '#0c0f1e', rim: '#6c7cc0', tile: '#9fb4ff', n: 7, u: .3 });
  /* Iron Foundry */
  foe('ingot', '#ffb48c', 4, (g, c) => { shape(g, [1.15, -.45, 1.15, .45, .75, .8, -1.15, .8, -1.15, -.8, .75, -.8], c); path(g, [.6, -.35, .6, .35, -.7, .35, -.7, -.35]); g.closePath(); edge(g, c[2], .1); });
  foe('piston', '#ffd0a0', 4, (g, c, p) => { const y = .15 * S(p * TAU); shape(g, [-.2, .75, -1.2, .75, -1.2, -.75, -.2, -.75], c); path(g, [-.2, 0, .7 + y, 0]); edge(g, c[0], .3); shape(g, [1.25 + y, .8, .75 + y, .8, .75 + y, -.8, 1.25 + y, -.8], c); });
  foe('smelter', '#ff7a4a', 6, (g, c, p) => { poly(g, 6, 1.12, 0); full(g, c[1]); edge(g, c[0], .16); poly(g, 6, .62, 0); g.globalAlpha *= .5 + .3 * S(p * TAU); full(g, c[0]); });
  /* Mirror Lake */
  foe('twinling', '#a8efff', 3, (g, c) => { shape(g, [1.3, .12, -.7, 1, -.35, .12], c); shape(g, [1.3, -.12, -.35, -.12, -.7, -1], c); });
  foe('reverser', '#6fc8ff', 4, (g, c) => { shape(g, [1.2, 0, .15, .85, .15, -.85], c); g.globalAlpha *= .6; shape(g, [-1.2, 0, -.15, .85, -.15, -.85], c); });
  foe('ripple', '#c8f6ff', 8, (g, c, p) => { poly(g, 8, 1.1, TAU / 16); full(g, c[1]); edge(g, c[0], .13); const u = p % 1; poly(g, 8, .25 + .75 * u, TAU / 16); g.globalAlpha *= 1 - u; edge(g, c[2], .1); });
  /* Clockwork */
  foe('ticker', '#ffe0a0', 6, (g, c, p) => { poly(g, 6, 1.1, 0); full(g, c[1]); edge(g, c[0], .15); const a = Math.floor(p * 4) * TAU / 12; path(g, [C(a) * .7, S(a) * .7, 0, 0, .45, 0]); edge(g, c[2], .14); });
  foe('winder', '#ffcb58', 8, (g, c, p) => { for (let i = 0; i < 8; i++) { const a = p + i * TAU / 8; path(g, [C(a) * .85, S(a) * .85, C(a) * 1.25, S(a) * 1.25]); edge(g, c[0], .22); } poly(g, 8, .88, p); full(g, c[1]); edge(g, c[0], .14); poly(g, 4, .3, p); full(g, c[2]); });
  foe('undoer', '#d6a2ff', 3, (g, c) => { for (const x of [.55, -.45]) shape(g, [x - .55, 0, x + .45, .8, x + .45, -.8], c); });
  /* Bramble Wilds */
  foe('seedling', '#e2f07a', 5, (g, c) => { shape(g, [1.2, 0, .1, .7, -.9, .35, -.9, -.35, .1, -.7], c); path(g, [-.9, 0, -1.4, .35]); edge(g, c[0], .12); path(g, [.5, 0, -.4, 0]); edge(g, c[2], .1); });
  foe('thornback', '#a9c94a', 8, (g, c) => { const l = []; for (let i = 0; i < 16; i++) { const a = i * TAU / 16, d = i % 2 ? .75 : 1.25; l.push(C(a) * d, S(a) * d); } shape(g, l, c); poly(g, 8, .3, 0); full(g, c[2]); });
  foe('rootling', '#8fd06a', 6, (g, c, p) => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .5, y = .12 * S(p * TAU + i); path(g, [C(a) * .7, S(a) * .7, C(a + .25 + y) * 1.05, S(a + .25 + y) * 1.05, C(a) * 1.45, S(a) * 1.45]); edge(g, c[0], .13); } poly(g, 6, .75, 0); full(g, c[1]); edge(g, c[0], .15); poly(g, 6, .28, 0); full(g, c[2]); });
  /* Comet Belt */
  foe('bolide', '#c0ceff', 5, (g, c) => { for (const m of [-.4, 0, .4]) { path(g, [-.8, m, -1.7 + Math.abs(m), m]); edge(g, c[0], .09); } shape(g, [1.05, .2, .4, .9, -.6, .75, -.95, -.1, -.35, -.85, .7, -.7], c); });
  foe('satellite', '#7fe0ff', 4, (g, c) => { for (const m of [-1, 1]) { path(g, [-.35, .55 * m, .35, .55 * m, .35, 1.4 * m, -.35, 1.4 * m]); g.closePath(); full(g, c[1]); edge(g, c[0], .12); } poly(g, 4, .62, 0); full(g, c[1]); edge(g, c[0], .15); poly(g, 4, .22, 0); full(g, c[2]); });
  foe('returner', '#cdd8ff', 3, (g, c) => { for (const m of [-.5, 0, .5]) { path(g, [-.2, m, -1.9 + Math.abs(m), m * .4]); edge(g, c[0], .1); } poly(g, 6, .85, 0, .3, 0); full(g, c[1]); edge(g, c[0], .16); poly(g, 6, .35, 0, .4, 0); full(g, c[2]); });
  const off = e => e && e.wkT > 0;
  Object.assign(LKUI.bossBody, {
    ironclad(g, c, t, k, ph, e) { const o = off(e) ? .3 : 0; for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8, x = C(a) * o, y = S(a) * o; path(g, [x + C(a - .6) * 1.7, y + S(a - .6) * 1.7, x + C(a + .6) * 1.7, y + S(a + .6) * 1.7, x + C(a + .5) * .85, y + S(a + .5) * .85, x + C(a - .5) * .85, y + S(a - .5) * .85]); g.closePath(); fill(g, q.INK, 1); fill(g, c, .12 + .2 * k); line(g, c, .09); } poly(g, 4, .7, 0); fill(g, q.INK, 1); line(g, c, .09); poly(g, 4, .26 + .18 * k, 0); fill(g, W, 1); },
    gemini(g, c, t, k, ph, e) { for (const m of [-1, 1]) { const x = m * (off(e) ? .3 : .12); path(g, [x, -1.5, x + m * 1.25, -.6, x + m * 1.25, .6, x, 1.5]); g.closePath(); fill(g, q.INK, 1); line(g, c, .1); path(g, [x + m * .2, -.8, x + m * .8, -.35, x + m * .8, .35, x + m * .2, .8]); g.closePath(); fill(g, c, .15 + .35 * k); line(g, c, .06); } poly(g, 4, .2, 0); fill(g, W, 1); },
    chronarch(g, c, t, k, ph, e) { const v = e && e.ab && e.ab.m === 'rewind' ? -2.4 : off(e) ? 0 : .5; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * .15; path(g, [C(a) * 1.35, S(a) * 1.35, C(a) * 1.65, S(a) * 1.65]); line(g, c, .14); } poly(g, 12, 1.36, t * .15); fill(g, q.INK, 1); line(g, c, .1); for (const [l, s, w] of [[1.05, v, .1], [.7, v / 4, .15]]) { path(g, [0, 0, C(t * s) * l, S(t * s) * l]); line(g, W, w, .9); } if (e && e.ab && e.ab.m === 'rewind') { g.beginPath(); g.arc(0, 0, 1.9, -TAU / 4, -TAU / 4 + TAU * (1 - e.ab.w / 5)); line(g, c, .1, .9); } poly(g, 6, .2 + .14 * k, 0); fill(g, W, 1); },
    briarheart(g, c, t, k, ph, e) { const l = []; for (let i = 0; i < 20; i++) { const a = i * TAU / 20 + t * .1, d = i % 2 ? 1.1 : 1.65; l.push(C(a) * d, S(a) * d); } path(g, l); g.closePath(); fill(g, q.INK, 1); line(g, c, .09); poly(g, 5, .85, -t * .2); line(g, c, .08, .7); poly(g, 5, .36 + .2 * k + .04 * S(t * 4), TAU / 4); fill(g, off(e) ? W : c, 1); },
    perihelion(g, c, t, k, ph, e) { for (const [a, b, r] of [[1.7, .6, t * .3], [1.7, .6, t * .3 + TAU / 4]]) { g.save(); g.rotate(r); g.beginPath(); g.ellipse(0, 0, a, b, 0, 0, TAU); line(g, c, .07, .7); g.restore(); const x = C(t * 2 + r) * a, y = S(t * 2 + r) * b; poly(g, 7, .16, 0, x * C(r) - y * S(r), x * S(r) + y * C(r)); fill(g, W, 1); } poly(g, 7, .95, t * .2); fill(g, q.INK, 1); line(g, c, .1); poly(g, 7, .3 + .2 * k, 0); fill(g, off(e) ? c : W, 1); }
  });
  /* kaarten */
  const F = '#ff9d6c', M = '#8ee6ff', G = '#e9c46a', B = '#cfe05a', Z = '#9fb4ff', dots = (g, z, rad, c, a = .35) => { g.setLineDash([2, 6]); g.beginPath(); g.arc(0, 0, rad * z, 0, TAU); line(g, c, 1.4, a); g.setLineDash([]); };
  DR.xHammer = (g, a, z) => q.ring(g, z, 23.2, 1 - (a.hm || 0) / K.hammer[0], F);
  DR.xTemper = (g, a, z) => { if (a.tm) for (let i = 0; i < 4; i++) { const b = i * TAU / 4 + TAU / 8; g.beginPath(); g.arc(0, 0, 11.4 * z, b - .55, b + .55); line(g, F, 2.6, .8); } };
  DR.xForge = (g, a, z, R, r) => { const n = Math.min(K.forge, r.wave - (a.fg === undefined ? r.wave : a.fg)); if (n > 0) { g.beginPath(); g.arc(0, 0, 24.4 * z, -TAU / 4, -TAU / 4 + TAU * n / K.forge); line(g, F, 1.8, .55); } };
  DR.xRipple = (g, a, z) => q.pips(g, z, 25.6, K.ripple, a.rp || 0, M, 8);
  DR.xImage = (g, a, z) => { if (a.imN > 0) { poly(g, 6, 11 * z, TAU / 12); line(g, M, 1.6, .7); poly(g, 6, 8 * z, 0); line(g, M, 1.2, .5); } };
  DR.xCount = (g, a, z, R, r) => { for (const e of r.e) if (e.cdT > 0 && !e.dead) { const x = e.x * z, y = e.y * z, s = Math.max(9, e.sz * z * 1.7); g.beginPath(); g.arc(x, y, s, -TAU / 4, -TAU / 4 + TAU * e.cdT / K.count[1]); line(g, G, 2, .9); poly(g, 4, s * 1.25, 0, x, y); line(g, G, 1, .5); } };
  DR.xTimeUp = (g, a, z, R, r) => { for (const e of r.e) if (e.ovT > K.over && !e.dead) { poly(g, 12, Math.max(7, e.sz * z * 1.4), 0, e.x * z, e.y * z); line(g, G, 1.2, .6); } };
  DR.xLoop = (g, a, z) => q.ring(g, z, 26.8, 1 - (a.lp || 0) / K.loop[0], G);
  DR.xThorns = (g, a, z) => { dots(g, z, K.thorn, B, .6); for (let i = 0; i < 12; i++) { const b = i * TAU / 12, d = K.thorn * z; poly(g, 3, 3.2, b, C(b) * d, S(b) * d); line(g, B, 1, .7); } };
  DR.xRoots = (g, a, z, R, r) => { for (const e of r.e) if (e.rtT > 0 && e.snT > 0 && !e.dead) for (let i = 0; i < 4; i++) { const b = i * TAU / 4 + .4, s = Math.max(8, e.sz * z * 1.5), x = e.x * z, y = e.y * z; g.beginPath(); g.moveTo(x + C(b) * s * .5, y + S(b) * s * .5); g.lineTo(x + C(b + .3) * s, y + S(b + .3) * s); g.lineTo(x + C(b) * s * 1.4, y + S(b) * s * 1.4); line(g, B, 1.8, .85); } };
  DR.xBloom = (g, a, z) => { g.beginPath(); g.arc(0, 0, 28 * z, -TAU / 4, -TAU / 4 + TAU * (a.bl || 0) / K.bloom); line(g, B, 1.6, .5); };
  DR.xLong = (g, a, z, R) => { g.setLineDash([10, 8]); g.beginPath(); g.arc(0, 0, R * K.long, 0, TAU); line(g, Z, 1.2, .35); g.setLineDash([]); };
  DR.xShower = (g, a, z) => q.ring(g, z, 29.2, 1 - (a.sw2 || 0) / K.shower[0], Z);
  Object.assign(LKUI.icons, {
    c_hammer: { f: 'M6 4h12v6H6z', s: 'M6 4h12v6H6zM12 10v9M7 21h10' },
    c_temper: { f: 'M12 3l8 3v7l-8 8-8-8V6z', s: 'M12 3l8 3v7l-8 8-8-8V6zM8 9h8M8 13h8' },
    c_forge: { f: 'M4 16h16v4H4z', s: 'M4 16h16v4H4zM6 12h12v4H6zM8 8h8v4H8zM10 4h4v4h-4z' },
    c_ripple: { f: 'M10 10h4v4h-4z', s: 'M10 10h4v4h-4zM9 5h6l4 4v6l-4 4H9l-4-4V9zM8 1.500h8M8 22.500h8' },
    c_reply: { f: 'M3 7h5v10H3z', s: 'M3 7h5v10H3zM21 7h-8l3-3M13 7l3 3M10 17h11' },
    c_image: { f: 'M3 7l7-3v16l-7-3z', s: 'M3 7l7-3v16l-7-3zM21 7l-7-3v16l7-3zM12 3v18' },
    c_count: { f: 'M12 12L12 5L18 12z', s: 'M9 3h6l6 6v6l-6 6H9l-6-6V9zM12 6v6h5' },
    c_over: { f: 'M7 4h10l-5 8z', s: 'M6 3h12M6 21h12M7 4l5 8 5-8M7 20l5-8 5 8M20 9v6' },
    c_loop: { f: 'M10 10h4v4h-4z', s: 'M20 12v4l-4 4H8l-4-4V8l4-4h8l3 3M19 2v5h-5M10 10h4v4h-4z' },
    c_thorns: { f: 'M10 10h4v4h-4z', s: 'M10 10h4v4h-4zM12 6l-2-4h4zM12 18l-2 4h4zM6 12l-4-2v4zM18 12l4-2v4z' },
    c_roots: { f: 'M9 3h6v7H9z', s: 'M9 3h6v7H9zM10 10l-3 5-4 1M12 10v6l-2 5M14 10l3 5 4 1M12 16l3 5' },
    c_bloom: { f: 'M12 9l3 3-3 3-3-3z', s: 'M12 9l3 3-3 3-3-3zM12 9l-3-4 3-3 3 3zM15 12l4-3 3 3-3 3zM12 15l3 4-3 3-3-3zM9 12l-4 3-3-3 3-3z' },
    c_fallstar: { f: 'M14 14l6-2-3 5 3 5-6-2-5 3 1-6-4-4 6-1 2-5z', s: 'M14 9l2 4 5 1-4 3 1 5-4-3-5 2 2-5-3-4h5zM3 3l5 5M8 2l3 4M2 8l4 3' },
    c_farshot: { f: 'M15 9h6v6h-6z', s: 'M3 12h10M10 9l3 3-3 3M15 9h6v6h-6zM18 4v3M18 17v3' },
    c_shower: { f: 'M4 15h4v4H4zM11 10h4v4h-4zM17 16h4v4h-4z', s: 'M4 15h4v4H4zM11 10h4v4h-4zM17 16h4v4h-4zM8 13l4-5M15 8l4-5M20 13l2-3' }
  });
})();
