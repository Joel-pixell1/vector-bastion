/* VECTOR BASTION - beeld bij arenas-mid.js: Crystal Caves, Dune Sea en Toxic Marsh. Laden na arena-foes-draw.js. Tekent alleen; platte vormen en weinig licht. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { AN, BT } = LK, { poly, path, line, fill } = BT.d, q = AN.d, { edge, full, shape, foe } = q, W = '#ffffff', DR = AN.DRAW, K = AN.CK;
  q.skin('crystal', { back: '#08060f', grid: '#6f56b0', fill: '#120d20', rim: '#8d6fd6', tile: '#b48cff', n: 4, u: 0, e: 1.5 });
  q.skin('dune', { back: '#0b0906', grid: '#8a7038', fill: '#171208', rim: '#b8954a', tile: '#e6bd62', n: 3, u: -TAU / 4, e: .8 });
  q.skin('marsh', { back: '#060a06', grid: '#4f8548', fill: '#0c160b', rim: '#66a65a', tile: '#8fe07a', n: 8, u: TAU / 16 });
  /* Crystal Caves */
  foe('facet', '#c3a2ff', 4, (g, c) => { shape(g, [1.3, 0, 0, .9, -1.1, 0, 0, -.9], c); path(g, [1.3, 0, -.2, 0, 0, .9]); edge(g, c[0], .08); path(g, [-.2, 0, 0, -.9]); edge(g, c[0], .08); });
  foe('geode', '#8f7bff', 8, (g, c, p) => { poly(g, 8, 1.1, TAU / 16); full(g, c[1]); edge(g, c[0], .16); for (const a of [0, TAU / 3, -TAU / 3]) { poly(g, 3, .34, a + p * .4, C(a + p * .4) * .48, S(a + p * .4) * .48); full(g, c[2]); } });
  foe('resonator', '#e0b0ff', 3, (g, c, p) => { shape(g, [1.2, 0, -.8, .95, -.35, 0, -.8, -.95], c); poly(g, 3, .3 + .08 * S(p * TAU), 0, .25, 0); full(g, c[2]); });
  /* Dune Sea */
  foe('dervish', '#ffd27a', 3, (g, c, p) => { for (let i = 0; i < 3; i++) { const a = p * 3 + i * TAU / 3; path(g, [C(a) * 1.25, S(a) * 1.25, C(a + 1.1) * .5, S(a + 1.1) * .5, C(a - .5) * .4, S(a - .5) * .4]); g.closePath(); full(g, c[1]); edge(g, c[0], .13); } poly(g, 3, .26, 0); full(g, c[2]); });
  foe('burrower', '#d9a24a', 5, (g, c) => { shape(g, [1.4, 0, .3, .8, -.9, .6, -.9, -.6, .3, -.8], c); for (const x of [-.45, 0]) { path(g, [x, .5, x + .35, 0, x, -.5]); edge(g, c[2], .1); } });
  foe('mirage', '#fff0b8', 4, (g, c) => { shape(g, [1.2, 0, 0, .75, -1.2, 0, 0, -.75], c); g.globalAlpha *= .6; path(g, [.6, 0, 0, .36, -.6, 0, 0, -.36]); g.closePath(); edge(g, c[2], .1); });
  /* Toxic Marsh */
  foe('creeper', '#8fe07a', 5, (g, c, p) => { for (const m of [-1, 1]) { path(g, [-.2, .5 * m, -.8, (1.05 + .12 * S(p * TAU)) * m, -1.35, .7 * m]); edge(g, c[0], .14); } poly(g, 5, .95, 0); full(g, c[1]); edge(g, c[0], .15); poly(g, 5, .36, Math.PI); full(g, c[2]); });
  foe('bloater', '#c6e86a', 8, (g, c, p) => { poly(g, 8, 1.08 + .06 * S(p * TAU), TAU / 16); full(g, c[1]); edge(g, c[0], .15); for (const [x, y, b] of [[.4, .3, .26], [-.35, .4, .2], [-.1, -.42, .3]]) { poly(g, 8, b, 0, x, y); edge(g, c[2], .1); } });
  foe('spitter', '#58d68d', 3, (g, c) => { shape(g, [-1, 0, -.2, .95, .5, .55, 1.3, .3, 1.3, -.3, .5, -.55, -.2, -.95], c); poly(g, 4, .26, 0, -.15, 0); full(g, c[2]); });
  foe('pod', '#a7f08c', 8, (g, c, p) => { poly(g, 8, 1, TAU / 16); full(g, c[1]); edge(g, c[0], .15); poly(g, 8, .4 + .14 * S(p * TAU), 0); full(g, c[2]); });
  /* bosses: (g, kleur, tijd, lading, fase, vijand) */
  const off = e => e && e.wkT > 0;
  Object.assign(LKUI.bossBody, {
    prismarch(g, c, t, k, ph, e) { const o = off(e) ? .35 : 0; for (let i = 0; i < 6; i++) { const a = i * TAU / 6, d = .28 + o; path(g, [C(a) * (1.3 + o), S(a) * (1.3 + o), C(a + .42) * (.72 + d), S(a + .42) * (.72 + d), C(a) * d, S(a) * d, C(a - .42) * (.72 + d), S(a - .42) * (.72 + d)]); g.closePath(); fill(g, q.INK, 1); fill(g, c, .1 + .2 * k); line(g, c, .08); } poly(g, 6, .24 + .14 * k, 0); fill(g, W, 1); },
    sirocco(g, c, t, k, ph, e) { for (let j = 0; j < 3; j++) { poly(g, 3, 1.5 - j * .42, t * (off(e) ? 0 : 1.6 - j * .5) + j * .5); fill(g, q.INK, 1); line(g, c, .1 - j * .015); } poly(g, 3, .22 + .16 * k, -t); fill(g, W, 1); },
    miasma(g, c, t, k, ph, e) { for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + TAU / 16, b = .3 + .07 * S(t * 2 + i * 1.7); poly(g, 8, b, 0, C(a) * 1.2, S(a) * 1.2); fill(g, q.INK, 1); line(g, c, .07, .8); } poly(g, 8, 1.05, TAU / 16); fill(g, q.INK, 1); line(g, c, .1); poly(g, 8, .62, 0); line(g, c, .06, .5); poly(g, 8, .26 + .18 * k, 0); fill(g, off(e) ? W : c, 1); }
  });
  /* kaarten */
  DR.xSplint = (g, a, z) => q.pips(g, z, 13, K.splint, a.spl || 0, '#c3a2ff');
  DR.xSkin = (g, a, z, R, r) => { const n = Math.min(12, r.block || 0); for (let i = 0; i < n; i++) { const b = i / n * TAU - TAU / 4, x = C(b) * 10.5 * z, y = S(b) * 10.5 * z; g.beginPath(); g.moveTo(x - S(b) * 2.2 * z, y + C(b) * 2.2 * z); g.lineTo(x + C(b) * 1.3 * z, y + S(b) * 1.3 * z); g.lineTo(x + S(b) * 2.2 * z, y - C(b) * 2.2 * z); g.closePath(); fill(g, '#c3a2ff', .25); line(g, '#c3a2ff', 1.3, .9); } };
  DR.xRefract = (g, a, z) => q.ring(g, z, 15.2, 1 - (a.rf || 0) / K.refract[0], '#c3a2ff');
  DR.xHoard = (g, a, z) => q.pips(g, z, 17.4, K.hoard, a.ho || 0, '#ffd76a');
  DR.xSunray = (g, a, z, R) => { const b = a.ray || 0; g.beginPath(); g.moveTo(C(b) * 8 * z, S(b) * 8 * z); g.lineTo(C(b) * R, S(b) * R); line(g, '#ffd76a', K.ray[1] * 1.4 * z, .16); line(g, '#fff0b8', 1.6, .85); };
  DR.xAcid = (g, a, z, R, r, t) => { for (const e of r.e) if (e.acT > 0 && !e.dead) for (let i = 0; i < 2; i++) { const u = (t * 1.3 + i / 2) % 1; poly(g, 8, 3 * (1 - u) + 1, 0, e.x * z + (i - .5) * 9, e.y * z - 6 - u * 9); fill(g, '#8fe07a', .9 * (1 - u)); } };
  DR.xSpore = (g, a, z, R, r, t) => { for (const p of a.cl || []) { const o = Math.min(1, p.t * 4, (K.spore[2] - p.t) * 2), x = p.x * z, y = p.y * z; poly(g, 8, K.spore[1] * z, TAU / 16, x, y); fill(g, '#8fe07a', .1 * o); line(g, '#8fe07a', 1.2, .5 * o); for (let i = 0; i < 4; i++) { const b = i * TAU / 4 + t * .5, d = K.spore[1] * z * .5; poly(g, 8, 3, 0, x + C(b) * d, y + S(b) * d); fill(g, '#c6e86a', .6 * o); } } };
  Object.assign(LKUI.icons, {
    c_splint: { f: 'M12 9l3 3-3 3-3-3z', s: 'M12 9l3 3-3 3-3-3zM12 6V2l2 2M7 14l-4 3 0-3M17 14l4 3 0-3' },
    c_skin: { f: 'M9 9h6v6H9z', s: 'M9 9h6v6H9zM8 5l4-3 4 3M8 19l4 3 4-3M5 8l-3 4 3 4M19 8l3 4-3 4' },
    c_refract: { f: 'M12 5l7 13H5z', s: 'M12 5l7 13H5zM2 12l7-1M15 11l7-3M16 13l6 1' },
    c_gust: { f: 'M12 9l3 5H9z', s: 'M12 9l3 5H9zM3 7h12l3-3M3 18h14l3 3M2 12.500h4M18 12.500h4' },
    c_hoard: { f: 'M8 11h8v8H8z', s: 'M8 11h8v8H8zM3 8h18M12 2v3M6 3l1.500 2M18 3l-1.500 2M11 14h2v2h-2z' },
    c_sunray: { f: 'M12 8l4 4-4 4-4-4z', s: 'M12 8l4 4-4 4-4-4zM15 9l7-7M12 2v3M2 12h3M12 19v3M19 12h3M5 5l2 2M5 19l2-2M19 19l-2-2' },
    c_acid: { f: 'M12 3l5 9-2 6H9l-2-6z', s: 'M12 3l5 9-2 6H9l-2-6zM4 21h16M12 11v4' },
    c_spore: { f: 'M9 6h6l3 3v6l-3 3H9l-3-3V9z', s: 'M9 6h6l3 3v6l-3 3H9l-3-3V9zM10 10h1M14 11h1M11 14h1M3 3h2M20 4h1M3 20h1M19 20h2' },
    c_regrow: { f: 'M12 12L6 9V4l6 3 6-3v5z', s: 'M12 22V7M12 12L6 9V4l6 3 6-3v5zM7 22h10' }
  });
})();
