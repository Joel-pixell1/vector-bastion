/* VECTOR BASTION - beeld bij tetra.js: Weaver, Stack en Tetra. Laden na excavation-draw.js, voor smooth.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { BT, TE, OP } = LK, { ART, COL, SIDES, POP, poly, path, line, fill, pop } = BT.d, K = TE.K;
  Object.assign(COL, { weaver: ['#7fd8ff', '#08131a', '#e2f6ff'], stack: ['#ffa36e', '#1a0f09', '#ffe8da'], tetra: ['#b59cff', '#100c1b', '#ece4ff'] }); Object.assign(SIDES, { weaver: 4, stack: 4, tetra: 4 });
  const E = (g, c, w = .12) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); }, box = (g, h) => { g.beginPath(); g.rect(-h, -h, h * 2, h * 2); };
  /* knik met een losse punt */
  ART.weaver = (g, c) => { path(g, [1.2, 0, -.35, 1.1, -.95, .8, -.1, 0, -.95, -.8, -.35, -1.1]); g.closePath(); F(g, c[1]); E(g, c[0]); poly(g, 4, .24, 0, -.75, 0); F(g, c[2]); };
  ART.stack = (g, c) => { box(g, .9); F(g, c[1]); E(g, c[0]); box(g, .28); F(g, c[2]); };
  ART.tetra = (g, c) => { box(g, .95); F(g, c[1]); E(g, c[0], .15); box(g, .5); E(g, c[0], .08); poly(g, 4, .26, 0, 0, 0); F(g, c[2]); };
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { f(view, r, time, dt, speed); if (!view.w || !r || !r.s) return; let any = 0; for (const e of r.e) if (!e.dead && (e.k === 'stack' || e.k === 'tetra')) { any = 1; break; } if (!any) return;
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    for (const e of r.e) { if (e.dead || e.gh > 0) continue; const x = e.x * z, y = e.y * z, q = Math.max(6, e.sz * z);
      /* de lagen die er nog zitten */
      if (e.k === 'stack' && e.ly > 1) { g.save(); g.translate(x, y); g.rotate(e.a); for (let i = 1; i < e.ly; i++) { box(g, q * (.9 + .32 * i)); line(g, '#ffa36e', 1.5, .85 - .25 * i); } g.restore(); }
      /* verbinding tussen blokken die naast elkaar zitten */
      else if (e.k === 'tetra' && e.gr && !e.gr.br && e.gr.l[0] === e) { const l = e.gr.l; g.beginPath(); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (l[i].u && l[j].u && Math.abs(l[i].u[0] - l[j].u[0]) + Math.abs(l[i].u[1] - l[j].u[1]) < 1.1) { g.moveTo(l[i].x * z, l[i].y * z); g.lineTo(l[j].x * z, l[j].y * z); } line(g, '#ece4ff', 1.6, .6); } }
    g.globalAlpha = 1; g.restore(); }; }
  POP.layer = (g, f, k, z) => { const u = Math.max(6, f.r * z) * 1.3; g.save(); g.translate(f.x * z, f.y * z); g.rotate(f.a); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4); const o = u * (1 + .8 * k); g.beginPath(); g.moveTo(o, -u * .7 * (1 - k * .5)); g.lineTo(o, u * .7 * (1 - k * .5)); line(g, '#ffa36e', 2 * (1 - k) + .3, .85 * (1 - k)); g.restore(); } g.restore(); };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'layer') pop({ k: 'layer', x: o.x, y: o.y, r: o.s, a: o.a, l: .4 }); else if (o.k === 'tet') pop({ k: 'ring', x: o.x, y: o.y, r: 7, n: 4, c: '#b59cff', l: .35, w: 1.8 }); else if (f) f(o, now, at); }; }
})();
