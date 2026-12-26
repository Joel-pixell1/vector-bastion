/* VECTOR BASTION - beeld en klikken bij duelist.js. Laden na field-perks-draw.js, voor smooth.js. De bal vliegt boven alles, met een spoor en een ring die hem laat opvallen; de ruitjes bij de boss tellen hoe vaak hij nog terug moet. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, DU: K, DUEL, OP } = LK, { POP, poly, path, line, fill, pop, push } = BT.d, c0 = '#ff7ad1', INK = '#16060f', W = '#fff2fa', MINE = '#8dffb8';
  Object.assign(LKUI.bossBody, {
    /* schermer: smal pantser met een groot gebogen blad voor zich, dat zwaait als hij slaat. Neus naar de toren (+x) */
    duel(g, c, t, q, ph, e) { const s = e && e.du, sw = s ? (s.m === 'wind' ? -1.15 * Math.min(1, 1 - s.q / (K.wind * LK.FL.pace())) : 0) + 1.5 * (s.w || 0) : .3 * S(t * 2);
      path(g, [1.25, 0, .3, .5, .05, 1.2, -.5, .75, -1.35, .55, -1.05, 0, -1.35, -.55, -.5, -.75, .05, -1.2, .3, -.5]); g.closePath(); fill(g, INK); line(g, c, .1); for (const m of [-1, 1]) { path(g, [-1, .3 * m, -.35, .4 * m, .1, .85 * m]); line(g, c, .06, .6); } poly(g, 4, .3 + .12 * q, 0, .1, 0); fill(g, q > .4 ? '#ffffff' : c);
      g.save(); g.rotate(sw); path(g, [1.45, -1.5, 1.95, -.8, 2.1, 0, 1.95, .8, 1.45, 1.5, 1.7, .7, 1.78, 0, 1.7, -.7]); g.closePath(); fill(g, INK); line(g, '#ffffff', .1, .95); g.beginPath(); g.moveTo(1.1, 0); g.lineTo(1.78, 0); line(g, c, .16); g.restore(); }
  });
  const trails = new WeakMap();
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { f(view, r, time, dt, speed); if (view.w && r && r.s) for (const e of r.e) if (e.du && !e.dead) one(view, r, time, e); }; }
  function one(view, r, time, e) {
    const { g, w, h, d } = view, z = DUEL.z = Math.min(w, h) * .43 / r.s.range, s = e.du, k = Math.max(18, e.sz * z), b = s.b;
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    const X = e.x * z + C(e.a) * k * 1.9, Y = e.y * z + S(e.a) * k * 1.9; if (s.m !== 'rest') for (let i = 0; i < s.need; i++) { const u = (i - (s.need - 1) / 2) * 11, x = X - S(e.a) * u, y = Y + C(e.a) * u; poly(g, 4, 4.5, 0, x, y); if (i < s.n) fill(g, MINE, 1); else { fill(g, INK, .9); line(g, c0, 1.4, .9); } }
    if (!b || !isFinite(b.x)) { g.globalAlpha = 1; g.restore(); return; }
    let trail = trails.get(b); if (!trail) trails.set(b, trail = []); trail.push([b.x, b.y]); if (trail.length > 14) trail.shift();
    const x = b.x * z, y = b.y * z, out = s.m === 'out', c = out ? c0 : MINE, u = 8.5;
    if (out) { g.beginPath(); g.moveTo(x, y); g.lineTo(C(b.a) * K.near * z, S(b.a) * K.near * z); g.setLineDash([5, 7]); line(g, c, 1.4, .4); g.setLineDash([]); }
    for (let i = 1; i < trail.length; i++) { g.beginPath(); g.moveTo(trail[i - 1][0] * z, trail[i - 1][1] * z); g.lineTo(trail[i][0] * z, trail[i][1] * z); line(g, c, u * 1.1 * i / trail.length, .4 * i / trail.length); }
    if (out) { poly(g, 4, u * (2.5 + .25 * S(time * 7)), TAU / 8, x, y); line(g, W, 1.8, .8); }
    poly(g, 8, u, time * 3, x, y); fill(g, INK, 1); line(g, c, 2.6, 1); poly(g, 4, u * .5, -time * 3, x, y); fill(g, W, 1);
    g.globalAlpha = 1; g.restore(); }
  POP.duhit = (g, f, k, z) => { const e = 1 - (1 - k) ** 2; poly(g, 8, 8 + 20 * e, TAU / 16, f.x * z, f.y * z); line(g, f.c, 2.6 * (1 - k) + .3, .85 * (1 - k)); };
  POP.dumiss = (g, f, k, z) => { const e = 1 - (1 - k) ** 2; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2, q = (3 + 9 * e) * z; g.beginPath(); g.moveTo(f.x * z + C(a) * q * .55, f.y * z + S(a) * q * .55); g.lineTo(f.x * z + C(a) * q, f.y * z + S(a) * q); line(g, f.c, 2.6 * (1 - k) + .3, .9 * (1 - k)); } };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'duhit') { pop({ k: 'duhit', x: o.x, y: o.y, c: o.by ? MINE : c0, l: .35 }); if (!LK.quiet && LK.snd && !o.by) LK.snd('tab'); } else if (o.k === 'dumiss') { pop({ k: 'dumiss', x: o.x, y: o.y, c: MINE, l: .6 }); push(o.x, o.y, .8, MINE, 55); BT.api.note('Stunned', '', MINE); if (!LK.quiet && LK.snd) LK.snd('epic'); } else if (f) f(o, now, at); }; }
  /* op window: dan gaat hij voor de turrets, die op document luisteren */
  window.addEventListener('click', ev => { const r = G.run; if (ev.target.id !== 'cv' || !r || r.over || !LK.ui || LK.ui.scr !== 'battle') return; if (!DUEL.ball(r)) return;
    const b = ev.target.getBoundingClientRect(), z = Math.min(b.width, b.height) * .43 / r.s.range; const x = (ev.clientX - b.left - b.width / 2) / z, y = (ev.clientY - b.top - b.height / 2) / z, o = DUEL.ball(r, x, y); if (Math.hypot(o.b.x - x, o.b.y - y) * z > 34) return;
    if (DUEL.tap(r, x, y)) { ev.stopPropagation(); ev.preventDefault(); if (!LK.quiet && LK.snd) LK.snd('good'); } }, true);
})();
