/* VECTOR BASTION - beeld bij arenas-high.js: Thunder Peaks, Neon City, Deep Sea en The Void. Laden na arenas-mid-draw.js. Tekent alleen; platte vormen en weinig licht. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { AN, BT } = LK, { poly, path, line, fill } = BT.d, q = AN.d, { edge, full, shape, foe } = q, W = '#ffffff', DR = AN.DRAW, K = AN.CK;
  q.skin('peaks', { back: '#08080a', grid: '#77754a', fill: '#12121a', rim: '#b5ae62', tile: '#f4ea7c', n: 3, u: -TAU / 4, e: 1.5 });
  q.skin('city', { back: '#0a060c', grid: '#8a3f78', fill: '#160b18', rim: '#c4559f', tile: '#ff6fd0', n: 4, u: TAU / 8, e: 1.7, c: 1 });
  q.skin('deep', { back: '#030a0c', grid: '#2f7a72', fill: '#07171a', rim: '#3c9c8f', tile: '#4fd6c0', n: 8, u: TAU / 16, e: .6 });
  q.skin('void', { back: '#040308', grid: '#57508a', fill: '#000000', rim: '#8f83cc', tile: '#c9b8ff', n: 5, u: -TAU / 4 });
  /* Thunder Peaks */
  foe('arcling', '#fff39a', 3, (g, c) => shape(g, [1.4, -.1, .1, .75, .15, .15, -1.2, .5, -.1, -.75, -.1, -.15], c));
  foe('conductor', '#ffd84f', 4, (g, c, p) => { poly(g, 4, 1.2, 0); full(g, c[1]); edge(g, c[0], .15); for (const m of [-1, 1]) { path(g, [-.4, .3 * m, .4, .3 * m]); edge(g, c[2], .13); } poly(g, 4, .2 + .08 * S(p * TAU), 0); full(g, c[0]); });
  foe('thunderhead', '#c9d2ff', 6, (g, c) => { shape(g, [1.1, .4, .5, .95, -.6, .95, -1.15, .3, -1.15, -.3, -.6, -.95, .5, -.95, 1.1, -.4], c); path(g, [.55, -.5, -.05, .1, .3, .1, -.4, .6]); edge(g, '#fff39a', .14); });
  /* Neon City */
  foe('runner', '#ff8fdc', 3, (g, c) => { shape(g, [1.45, 0, -.5, .65, -.1, 0, -.5, -.65], c); for (const m of [-.35, .35]) { path(g, [-.8, m, -1.5, m]); edge(g, c[0], .1); } });
  foe('bouncer', '#a98bff', 4, (g, c) => { shape(g, [.9, 1.05, -.9, 1.05, -.9, -1.05, .9, -1.05], c); path(g, [.45, .75, .45, -.75]); edge(g, c[2], .18); path(g, [-.4, .5, -.4, -.5]); edge(g, c[0], .12); });
  foe('relay', '#62e8ff', 4, (g, c, p) => { for (const m of [-1, 1]) { path(g, [.95 * m, 0, .3 * m, .75, -.1 * m, .75, .5 * m, 0, -.1 * m, -.75, .3 * m, -.75]); g.closePath(); full(g, c[1]); edge(g, c[0], .12); } poly(g, 4, .22 + .06 * S(p * TAU), 0); full(g, c[2]); });
  /* Deep Sea */
  foe('minnow', '#7ff0dc', 3, (g, c, p) => { const y = .3 * S(p * TAU * 2); shape(g, [1.3, 0, 0, .55, -.7, 0, -1.3, .5 + y, -1.3, -.5 + y, -.7, 0, 0, -.55], c); });
  foe('nautilus', '#ffb38a', 8, (g, c) => { poly(g, 8, 1.1, TAU / 16); full(g, c[1]); edge(g, c[0], .15); g.beginPath(); for (let i = 0; i <= 14; i++) { const a = i * TAU / 8, b = .92 - i * .06; g[i ? 'lineTo' : 'moveTo'](C(a) * b, S(a) * b); } edge(g, c[2], .09); });
  foe('manta', '#6fa8ff', 4, (g, c, p) => { const y = .12 * S(p * TAU); shape(g, [1, 0, -.1, 1.45 + y, -.5, .35, -1.5, 0, -.5, -.35, -.1, -1.45 - y], c); poly(g, 4, .2, 0, .35, 0); full(g, c[2]); });
  /* The Void */
  foe('voidling', '#c9b8ff', 4, (g, c, p) => { for (let i = 0; i < 4; i++) { const a = i * TAU / 4; path(g, [C(a) * 1.25, S(a) * 1.25, C(a + .5) * .55, S(a + .5) * .55, C(a - .5) * .55, S(a - .5) * .55]); g.closePath(); full(g, c[1]); edge(g, c[0], .11); } poly(g, 4, .24, p * 2); full(g, c[2]); });
  foe('echoer', '#8fb4ff', 6, (g, c) => { const a = g.globalAlpha; g.globalAlpha = a * .4; poly(g, 6, .95, 0, -.45, 0); edge(g, c[0], .11); g.globalAlpha = a; poly(g, 6, .95, 0, .1, 0); full(g, c[1]); edge(g, c[0], .15); poly(g, 6, .32, 0, .1, 0); full(g, c[2]); });
  foe('wraith', '#ff9df0', 3, (g, c) => { shape(g, [1.2, 0, .1, .85, -.4, .35, -1.1, .75, -.8, 0, -1.1, -.75, -.4, -.35, .1, -.85], c); for (const m of [-.25, .25]) { poly(g, 3, .15, 0, .4, m); full(g, c[2]); } });
  const off = e => e && e.wkT > 0;
  Object.assign(LKUI.bossBody, {
    tempest(g, c, t, k, ph, e) { for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + t * (off(e) ? 0 : .7), p = (b, d) => [C(a + b) * d, S(a + b) * d]; path(g, [...p(0, 1.6), ...p(.5, .85), ...p(.28, .8), ...p(.9, .35), ...p(-.2, .5), ...p(.02, .75)]); g.closePath(); fill(g, q.INK, 1); line(g, c, .1); } poly(g, 6, .42, t); fill(g, q.INK, 1); line(g, c, .08); poly(g, 6, .18 + .16 * k, 0); fill(g, W, 1); },
    kingpin(g, c, t, k, ph, e) { poly(g, 4, 1.65, TAU / 8); fill(g, q.INK, 1); line(g, c, .12); path(g, [-.85, .5, -.85, -.55, -.35, -.05, 0, -.75, .35, -.05, .85, -.55, .85, .5]); g.closePath(); fill(g, c, .15 + .4 * k); line(g, off(e) ? W : c, .09); for (let i = -1; i < 2; i++) { poly(g, 4, .1, 0, i * .5, .75); fill(g, W, 1); } },
    leviathan(g, c, t, k, ph, e) { for (let i = 4; i >= 0; i--) { const a = t * .8 + i * .55, d = i ? .85 : 0; poly(g, 8, i ? .62 - i * .07 : .85, TAU / 16, C(a) * d * (1 + i * .08), S(a) * d * (1 + i * .08)); fill(g, q.INK, 1); line(g, c, .09); } poly(g, 8, .48, 0); line(g, c, .06, .6); poly(g, 4, .2 + .18 * k, 0); fill(g, off(e) ? c : W, 1); },
    oblivion(g, c, t, k, ph, e) { poly(g, 5, 1.55, t * .3); line(g, c, .06, .5); poly(g, 5, 1.3, -t * .5); fill(g, '#000000', 1); line(g, c, .1); poly(g, 5, .85, t * .8); line(g, '#ff9df0', .07, .8); poly(g, 5, .45 + .25 * k, -t); fill(g, '#000000', 1); line(g, W, .09); if (off(e)) { poly(g, 5, .2, 0); fill(g, W, 1); } }
  });
  /* kaarten */
  const Y = '#fff39a', P = '#ff8fdc', T = '#4fd6c0', V = '#c9b8ff', ring = (id, key, t, rad, c) => DR[id] = (g, a, z) => q.ring(g, z, rad, 1 - (a[key] || 0) / t(), c);
  DR.xStatic = (g, a, z, R, r) => q.pips(g, z, 12.2, K.stat[0], a.sq === undefined ? 0 : r.shots - a.sq, Y);
  DR.xStorm = (g, a, z) => { if (a.su) { g.beginPath(); g.arc(0, 0, 18.4 * z, -TAU / 4, -TAU / 4 + TAU * a.su / K.storm[0]); line(g, Y, 2.4, .35 + .5 * Math.max(0, a.sv) / K.storm[1]); } };
  DR.xToll = (g, a, z, R) => { for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + TAU / 16; g.beginPath(); g.moveTo(C(b) * (R - 5), S(b) * (R - 5)); g.lineTo(C(b) * (R + 5), S(b) * (R + 5)); line(g, P, 2, .6); } };
  DR.xRush = (g, a, z) => { if (a.rt > 0) q.ring(g, z, 19.6, a.rt / K.rush, P); };
  DR.xUnder = (g, a, z, R, r, t) => { for (let i = 0; i < 2; i++) { const u = (t * .12 + i / 2) % 1; g.beginPath(); g.arc(0, 0, R * (K.under + (1 - K.under) * u), 0, TAU); line(g, T, 1.2, .28 * S(u * Math.PI)); } };
  ring('xTide', 'ti', () => K.tide[0], 20.8, T); ring('xVoid', 'vo', () => K.void, 22, V);
  DR.xWell = (g, a, z, R, r, t) => { for (let i = 0; i < 3; i++) { const u = 1 - (t * .35 + i / 3) % 1; poly(g, 5, K.well * z * u, t * .3 + i); line(g, V, 1.1, .4 * (1 - u) + .06); } g.beginPath(); g.arc(0, 0, K.well * z, 0, TAU); line(g, V, 1, .35); };
  Object.assign(LKUI.icons, {
    c_static: { f: 'M9 9h6v6H9z', s: 'M9 9h6v6H9zM15 9l3-1-1-3 4-2M9 15l-3 1 1 3-4 2M15 15l2 2 3-1 1 4' },
    c_rod: { f: 'M9 15h6l2 6H7z', s: 'M9 15h6l2 6H7zM12 15V9M14 2l-4 4h4l-4 4' },
    c_storm: { f: 'M13 2L5 13h6l-1 9 9-12h-6z', s: 'M13 2L5 13h6l-1 9 9-12h-6zM2 5l3 2M22 19l-3-2' },
    c_sweep: { f: 'M3 10h18v4H3z', s: 'M3 10h18v4H3zM6 3v4M12 3v4M18 3v4M6 17v4M12 17v4M18 17v4' },
    c_toll: { f: 'M3 9h4v12H3z', s: 'M3 9h4v12H3zM7 11l14-7v3L7 14M17 16h4v5h-4z' },
    c_rush: { f: 'M5 6l6 6-6 6z', s: 'M5 6l6 6-6 6zM12 6l6 6-6 6M21 5v14' },
    c_under: { f: 'M8 12h8l-4 5z', s: 'M8 12h8l-4 5zM12 12V8M2 5l4 2 4-2 4 2 4-2 4 2M2 20l4 2 4-2 4 2 4-2 4 2' },
    c_depth: { f: 'M8 7h8v10H8z', s: 'M8 7h8v10H8zM8 10h8M8 14h8M12 7V3M3 20l2-2M21 20l-2-2M12 20v2' },
    c_tide: { f: 'M3 19L8 7l5 1 4 5h-5l2 6z', s: 'M3 19L8 7l5 1 4 5h-5l2 6zM2 22h20M18 5l3-3M19 9h3' },
    c_well: { f: 'M12 9l3 2-1 4h-4l-1-4z', s: 'M12 9l3 2-1 4h-4l-1-4zM12 2l9 7-3.500 11h-11L3 9z' },
    c_shadow: { f: 'M4 5h10v10H4z', s: 'M4 5h10v10H4zM16 9h4v10H10v-2M7 8h4v4H7z' },
    c_collapse: { f: 'M10 10h4v4h-4z', s: 'M10 10h4v4h-4zM3 3l5 5M8 4v4H4M21 3l-5 5M16 4v4h4M3 21l5-5M8 20v-4H4M21 21l-5-5M16 20v-4h4' }
  });
})();
