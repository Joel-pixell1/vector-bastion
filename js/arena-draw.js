/* VECTOR BASTION - beeld bij arena.js: wat er op het veld ligt. Laden na battle-draw.js en later-enemies-draw.js.
   field.js roept LKUI.ground aan na de achtergrond en voor de vijanden, dus alles hier ligt op de grond. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, S4 = TAU / 8, { G, BT, AR, LE } = LK, { poly, path, line, fill, neon, push, shake, shatter, pop } = BT.d;
  
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, rnd = (i, s) => { const v = S(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
  const DRAW = {
    static(g, q, z, t) { const x = q.x * z, y = q.y * z, R = AR.R.static * z; poly(g, 6, R, 0, x, y); fill(g, '#62c9f2', .08); line(g, '#62c9f2', 1.3, .55); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; poly(g, 6, R * .3, 0, x + C(a + TAU / 12) * R * .53, y + S(a + TAU / 12) * R * .53); line(g, '#62c9f2', 1, .16 + .3 * clamp(S(t * 2.2 - i * 1.05))); } poly(g, 6, R * .3, 0, x, y); line(g, '#62c9f2', 1, .4); },
    lane(g, q, z, t, R) { const w = AR.R.lane * z, a = R * .42, b = R * 1.16, n = 9; g.save(); g.rotate(q.a); g.beginPath(); for (const s of [-1, 1]) { g.moveTo(a, s * w); g.lineTo(b, s * w); } line(g, '#ffb347', 1.1, .4); path(g, [a, -w, b, -w, b, w, a, w]); fill(g, '#ffb347', .045); for (let i = 0; i < n; i++) { const k = (i / n - t * .22) % 1, u = k < 0 ? k + 1 : k, x = a + (b - a) * u; path(g, [x + w * .5, -w * .55, x, 0, x + w * .5, w * .55]); line(g, '#ffb347', 1.7, .55 * S(u * Math.PI)); } g.restore(); },
    core(g, q, z, t) { const x = q.x * z, y = q.y * z, r = 3.4 * z, k = clamp(q.q / AR.K.charge); poly(g, 8, (AR.R.core + 6) * z, 0, x, y); g.setLineDash([5, 9]); line(g, '#ffe27a', 1, .2 + .3 * k); g.setLineDash([]); poly(g, 4, r * (1.5 + .12 * S(t * (3 + 8 * k))), S4 + t * .4, x, y); fill(g, '#1a170b'); line(g, '#ffe27a', 1.8, .9); poly(g, 4, r * (.25 + .85 * k), S4 - t * .6, x, y); fill(g, '#fff3c4', .35 + .6 * k); g.beginPath(); const n = AR.K.charge; for (let i = 0; i < n; i++) { if (i >= q.q) break; const a = -Math.PI / 2 + i / n * TAU; g.moveTo(x + C(a) * r * 2.1, y + S(a) * r * 2.1); g.lineTo(x + C(a) * r * 2.6, y + S(a) * r * 2.6); } line(g, '#ffe27a', 2.2, .95); },
    cover(g, q, z, t) { const n = 5, h = AR.R.cover, d = q.d * z, w = 1.7 * z, left = Math.ceil(clamp(q.hp / AR.K.cover) * n); for (let i = 0; i < n; i++) { const a = q.a - h + (i + .5) * 2 * h / n, e = h / n * .86, on = i < left; const P = (r, b) => [C(b) * r, S(b) * r]; path(g, [...P(d - w, a - e), ...P(d + w, a - e), ...P(d + w * 1.35, a), ...P(d + w, a + e), ...P(d - w, a + e), ...P(d - w * .8, a)]); g.closePath(); if (on) { fill(g, '#1a212e', .95); line(g, '#9fb0cc', 1.6, .9); } else { g.setLineDash([3, 5]); line(g, '#9fb0cc', 1, .25); g.setLineDash([]); } } },
    gate(g, q, z, t) { const x = q.x * z, y = q.y * z, R = 6.5 * z, on = G.run && q.t > G.run.t; g.save(); g.translate(x, y); g.rotate(q.a); for (let i = 0; i < 3; i++) { const k = 1 - i * .28; path(g, [0, -R * 1.5 * k, R * .7 * k, 0, 0, R * 1.5 * k, -R * .7 * k, 0]); g.closePath(); if (!i) fill(g, '#b48cff', on ? .4 : .12); line(g, i ? '#e2d2ff' : '#b48cff', i ? 1 : 2, i ? .3 + .5 * clamp(S(t * 3 + i * 1.6)) : .9); } g.restore(); }
  };
  /* wat het ding op dit moment doet, alleen op de vijanden die het raakt: afgeremd = blokje ervoor, versneld = strepen erachter */
  const shown = new WeakMap();
  const effect = (g, q, r, z) => { if (q.k !== 'static' && q.k !== 'lane') return; g.beginPath(); for (const e of r.e) { if (e.dead || !(e.inF > r.t)) continue; const u = e.x * q.c + e.y * q.s, v = e.y * q.c - e.x * q.s, w = Math.max(9, e.sz * z * 1.3), a = Math.atan2(e.y, e.x), X = e.x * z, Y = e.y * z;
      if (q.k === 'static') { if (Math.hypot(e.x - q.x, e.y - q.y) > AR.R.static) continue; for (const o of [1, 1.35]) { g.moveTo(X - C(a - .7) * w * o, Y - S(a - .7) * w * o); g.lineTo(X - C(a) * w * o * 1.05, Y - S(a) * w * o * 1.05); g.lineTo(X - C(a + .7) * w * o, Y - S(a + .7) * w * o); } }
      else { if (u < 0 || Math.abs(v) > AR.R.lane) continue; for (const o of [-.5, 0, .5]) { const x = X + C(a) * w - S(a) * w * o, y = Y + S(a) * w + C(a) * w * o; g.moveTo(x, y); g.lineTo(x + C(a) * (o ? 9 : 15), y + S(a) * (o ? 9 : 15)); } } }
    line(g, AR.KIND[q.k].c, 1.8, .85); };
  LKUI.ground = (view, g, z, R, t, dt) => {
    const r = G.run; if (!r || LK.ui && LK.ui.scr && LK.ui.scr !== 'battle') return;
    g.save(); g.lineJoin = 'miter';
    if (r.ar && AR.on) for (const q of r.ar.l) if (q.d) { DRAW[q.k](g, q, z, t, R); effect(g, q, r, z);
      /* de eerste zes seconden staat de naam erbij, daarna spreekt de vorm voor zich */
      const n = (shown.get(q) || 0) + dt; shown.set(q, n); if (n < 6) { const y = q.y * z + { static: 15, lane: 9, core: 13, cover: 7, gate: 12 }[q.k] * z * .9 + 14; g.globalAlpha = clamp(n * 2) * clamp(6 - n) * .85; g.font = '600 15px "Saira Condensed",sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#060711'; g.strokeText(AR.KIND[q.k].n, q.x * z, y); g.fillStyle = AR.KIND[q.k].c; g.fillText(AR.KIND[q.k].n, q.x * z, y); } }
    g.globalAlpha = 1; g.restore();
  };
  const event = f => {
    if (f.k === 'charge') pop({ k: 'spark', x: f.x, y: f.y, x2: f.x2, y2: f.y2, l: .35 });
    else if (f.k === 'blast') { pop({ k: 'burst', x: f.x, y: f.y, r: f.r, c: '#ffe27a', l: .55 }); pop({ k: 'ring', x: f.x, y: f.y, r: f.r * 1.3, n: 8, c: '#fff3c4', l: .6, w: 2.4 }); push(f.x, f.y, 2.6, '#ffe27a', 110); shake(.4); }
    else if (f.k === 'crumble') { for (const o of [-.28, 0, .28]) shatter(C(f.a + o) * Math.hypot(f.x, f.y), S(f.a + o) * Math.hypot(f.x, f.y), 'shield', 2.4, 7, 26, .3); push(f.x, f.y, 1, '#9fb0cc', 40); shake(.12); }
    else if (f.k === 'step') pop({ k: 'ring', x: f.x, y: f.y, r: 9, n: 4, c: '#b48cff', l: .4 });
  };
  BT.d.POP.spark = (g, f, k, z) => { const e = k * k, x = (f.x + (f.x2 - f.x) * e) * z, y = (f.y + (f.y2 - f.y) * e) * z; poly(g, 4, 3.4, k * 5, x, y); fill(g, '#fff3c4', 1); };
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => {
    if (view.w && r && r.s) { LE.gone.length = 0;
      for (const o of AR.fx.splice(0)) event(o); }
    f(view, r, time, dt, speed);
  }; }
})();
