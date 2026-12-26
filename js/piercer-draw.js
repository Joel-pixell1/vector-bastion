/* VECTOR BASTION - beeld bij piercer.js: het teken, en een schot als dunne lijn die uitdooft. Laden na bumpers-draw.js, voor smooth.js. */
(() => {
  const C = Math.cos, S = Math.sin, { OP, TR } = LK, { path, line, pop, POP } = LK.BT.d, c = TR.KIND.pier.c;
  TR.SIGN.pier = (g, x, y, u) => { path(g, [x - u, y + u * .3, x + u * .2, y + u * .3, x + u * .2, y + u * .75, x + u, y, x + u * .2, y - u * .75, x + u * .2, y - u * .3, x - u, y - u * .3]); g.closePath(); };
  POP.tpier = (g, f, k, z) => { const a = Math.max(0, k - .45) / .55, X = C(f.a), Y = S(f.a), p = f.L * a * z, q = f.L * Math.min(1, k * 5) * z, x = f.x * z, y = f.y * z; if (q <= p) return; g.beginPath(); g.moveTo(x + X * p, y + Y * p); g.lineTo(x + X * q, y + Y * q); line(g, c, 6, .3 * (1 - k * .8)); line(g, '#ffe9e4', 2, .95 * (1 - k * .7)); };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'tpier') pop({ k: 'tpier', x: o.x, y: o.y, a: o.a, L: o.L, l: .42 }); else if (f) f(o, now, at); }; }
})();
