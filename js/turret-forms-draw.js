/* VECTOR BASTION - beeld bij turret-forms.js: een eigen frame per vorm en de effecten. Laden na turrets-more-draw.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { OP, TR } = LK, { path, poly, line, fill, pop, POP } = LK.BT.d;
  /* vorm 1: vier vinnen schuin, vorm 2: twee brede platen links en rechts */
  TR.frame = (g, x, y, u, c, v) => { const n = v === 1 ? 4 : 2, w = v === 1 ? .3 : .62; for (let i = 0; i < n; i++) { const a = i * TAU / n + (v === 1 ? TAU / 8 : 0), b = u * 1.3, d = u * 1.75, p = (m, s) => [x + C(a) * m - S(a) * s, y + S(a) * m + C(a) * s]; path(g, [...p(b, -u * w), ...p(d, -u * w * .6), ...p(d, u * w * .6), ...p(b, u * w)]); g.closePath(); fill(g, c, .3); line(g, c, 1.5, .95); } };
  POP.tform = (g, f, k, z) => { const e = 1 - (1 - k) ** 2; if (f.r) { poly(g, 6, f.r * z * (.2 + .8 * e), 0, f.x * z, f.y * z); fill(g, f.c, .07 * (1 - k)); line(g, f.c, 2 * (1 - k) + .4, .7 * (1 - k)); } else for (const [x, y, r] of [[f.x, f.y, 6], [0, 0, 12]]) { poly(g, 6, r * z * (.8 + .4 * e), 0, x * z, y * z); line(g, f.c, 2.4 * (1 - k) + .4, .75 * (1 - k)); } };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'tform') pop({ k: 'tform', x: o.x, y: o.y, r: o.r, c: o.c, l: .55 }); else if (f) f(o, now, at); }; }
  /* de eerste keer dat je er een kunt betalen: een korte uitleg */
  let told = 0; { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, ...a) => { f(view, r, ...a); if (told || !TR.on(r) || r !== LK.G.run || !r.tu) return; const z = LK.G.S.btSeen || (LK.G.S.btSeen = {}); if (z.tform) { told = 1; return; } for (let i = 0; i < r.tu.length; i++) { const c = TR.formCost(r, i); if (c && r.cash >= c) { told = z.tform = 1; LKUI.bigNote('Turret form', 'Tap the turret to choose its form.', TR.KIND[r.tu[i].k].c); return; } } }; }
})();
