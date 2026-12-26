/* VECTOR BASTION - beeld bij wingman.js: vijf kleine schepen, hun spoor, schoten en bommen. Laden na scavenger-draw.js, voor smooth.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP, WM, BT } = LK, { POP, path, poly, line, fill, pop } = BT.d, INK = '#0a1018', W = '#f4fbff', K = WM.K;
  const live = () => { const r = G.run; return WM.on(r) && LK.ui && LK.ui.scr === 'battle' ? r : null; };
  /* neus naar +x */
  const hull = {
    striker: g => path(g, [1.5, 0, -.2, .45, -.9, 1.15, -.6, .2, -.6, -.2, -.9, -1.15, -.2, -.45]),
    guard: g => path(g, [1.1, .55, .55, 1.05, -.9, .8, -.55, 0, -.9, -.8, .55, -1.05, 1.1, -.55]),
    scout: g => path(g, [1.6, 0, 0, .55, -1, .35, -1, -.35, 0, -.55]),
    bomber: g => path(g, [1.1, 0, .3, .5, -.1, 1.3, -.8, 1.3, -.55, 0, -.8, -1.3, -.1, -1.3, .3, -.5]),
    tractor: g => path(g, [.9, .3, .5, .85, -1, .6, -1, -.6, .5, -.85, .9, -.3]) };
  const ship = WM.ship = (g, id, u, c, t, on) => { g.save(); g.scale(u, u); hull[id](g); g.closePath(); fill(g, INK, 1); line(g, c, 1.7 / u, 1);
    if (id === 'scout') { g.save(); g.rotate(t * 2.2); g.beginPath(); g.moveTo(-1.25, 0); g.lineTo(1.25, 0); g.restore(); line(g, c, 1.2 / u, .5); } if (id === 'tractor') { for (const m of [-1, 1]) { path(g, [.7, .5 * m, 1.45, (on ? .45 : .8) * m, 1.75, (on ? .15 : .45) * m]); line(g, c, 1.6 / u, 1); } }
    poly(g, 4, .26, 0, id === 'bomber' ? -.1 : 0, 0); fill(g, W, .95); g.restore(); };
  const trails = new WeakMap();
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { f(view, r, time, dt, speed); if (!view.w || !r || r !== live() || !r.s) return; one(view, r, time, WM.st(r)); if (r.wm2) one(view, r, time, r.wm2); }; }
  function one(view, r, time, o) { const q = WM.kind(r), { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range, u = Math.max(7.5, 2.05 * z), x = o.x * z, y = o.y * z;
    let trail = trails.get(o); if (!trail) trails.set(o, trail = []); trail.push([o.x, o.y]); if (trail.length > 12) trail.shift();
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    for (let i = 1; i < trail.length; i++) { g.beginPath(); g.moveTo(trail[i - 1][0] * z, trail[i - 1][1] * z); g.lineTo(trail[i][0] * z, trail[i][1] * z); line(g, q.c, 1.6, .4 * i / trail.length); }
    if (o.b) for (const b of o.b) { poly(g, 4, 3.6, 0, b.x * z, b.y * z); fill(g, INK, 1); line(g, q.c, 1.5, 1); poly(g, 4, K.bomber.r * z * (.25 + .75 * b.t / .5), 0, b.x * z, b.y * z); line(g, q.c, 1, .35); }
    if (q.id === 'tractor' && o.on && o.e) { g.beginPath(); g.moveTo(x, y); g.lineTo(o.e.x * z, o.e.y * z); line(g, q.c, 2, .7); }
    if (q.id === 'scout') { let any = 0; g.beginPath(); for (const e of r.e) if (e.wmk && !e.dead && !(e.gh > 0)) { any = 1; const X = e.x * z, Y = e.y * z - Math.max(9, e.sz * z * 1.5); g.moveTo(X, Y); g.lineTo(X - 4, Y - 6); g.lineTo(X + 4, Y - 6); g.closePath(); } if (any) { fill(g, q.c, .9); } }
    g.translate(x, y); g.rotate(o.h); ship(g, q.id, u, q.c, time, o.on); g.globalAlpha = 1; g.restore(); }
  POP.wmshot = (g, f, k, z) => { g.beginPath(); const a = k * .6; g.moveTo((f.x + (f.x2 - f.x) * a) * z, (f.y + (f.y2 - f.y) * a) * z); g.lineTo(f.x2 * z, f.y2 * z); line(g, f.c, 1.8 * (1 - k) + .3, .75 * (1 - k)); };
  POP.wmcut = (g, f, k, z) => { POP.wmshot(g, f, k, z); poly(g, 4, (1.2 + 3 * k) * z, 0, f.x2 * z, f.y2 * z); line(g, W, 1.8 * (1 - k) + .3, .9 * (1 - k)); };
  POP.wmmark = (g, f, k, z) => { poly(g, 4, (3 + 6 * (1 - k)) * z, TAU / 8, f.x * z, f.y * z); line(g, f.c, 1.8, .85 * (1 - k)); };
  POP.wmboom = (g, f, k, z) => { const e = 1 - (1 - k) ** 2; poly(g, 4, f.r * z * (.3 + .7 * e), TAU / 8, f.x * z, f.y * z); fill(g, f.c, .1 * (1 - k)); line(g, f.c, 2 * (1 - k) + .4, .75 * (1 - k)); };
  { const L = { wmshot: .16, wmcut: .3, wmmark: .45, wmboom: .4, wmdrop: .4 }, f = OP.show; OP.show = (o, now, at) => { if (L[o.k]) { const c = WM.kind(G.run).c; pop({ ...o, k: o.k === 'wmdrop' ? 'wmmark' : o.k, c, l: L[o.k] }); } else if (f) f(o, now, at); }; }
  /* de eerste keer een korte uitleg */
  let told = 0; { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, ...a) => { f(view, r, ...a); if (told || !r || r !== live() || r.t < 9 || !r.e.length) return; told = 1; const z = G.S.btSeen || (G.S.btSeen = {}); if (!z.wingman) { z.wingman = 1; LKUI.bigNote('Wingman', 'A small ship now fights along with your tower.', WM.kind(r).c); } }; }
})();
