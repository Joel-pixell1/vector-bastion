/* VECTOR BASTION - beeld bij turrets-more.js. Laden na turrets-draw.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP, TR } = LK, { path, line, pop, POP } = LK.BT.d, SIGN = TR.SIGN;
  Object.assign(SIGN, {
    mend(g, x, y, u) { const a = u * .3, b = u * .9; path(g, [x - a, y - b, x + a, y - b, x + a, y - a, x + b, y - a, x + b, y + a, x + a, y + a, x + a, y + b, x - a, y + b, x - a, y + a, x - b, y + a, x - b, y - a, x - a, y - a]); g.closePath(); },
    arc(g, x, y, u) { path(g, [x + u * .25, y - u, x - u * .55, y + u * .15, x, y + u * .15, x - u * .25, y + u, x + u * .55, y - u * .15, x, y - u * .15]); g.closePath(); },
    amp(g, x, y, u) { g.beginPath(); for (const q of [.35, .9]) { g.moveTo(x, y - u * q); g.lineTo(x + u * q, y); g.lineTo(x, y + u * q); g.lineTo(x - u * q, y); g.closePath(); } }
  });
  /* bliksem: knikt halverwege elk stuk, een keer bepaald per schot */
  POP.tarc = (g, f, k, z) => { g.beginPath(); g.moveTo(f.p[0] * z, f.p[1] * z); for (let i = 2; i < f.p.length; i += 2) g.lineTo(f.p[i] * z, f.p[i + 1] * z); line(g, '#ff8fd0', 2, .9 * (1 - k)); };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k !== 'tarc') { if (f) f(o, now, at); return; } const l = o.l, p = [l[0], l[1]]; for (let i = 2; i < l.length; i += 2) { const x = l[i - 2], y = l[i - 1], X = l[i] - x, Y = l[i + 1] - y, m = (Math.random() - .5) * .3; p.push(x + X * .4 - Y * m, y + Y * .4 + X * m, x + X * .6 + Y * m, y + Y * .6 - X * m, l[i], l[i + 1]); } pop({ k: 'tarc', x: 0, y: 0, p, l: .2 }); }; }
  /* Mender: een korte streep die naar de toren loopt zolang hij repareert */
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run; if (!TR.on(r) || !r.tu || !LK.ui || LK.ui.scr !== 'battle') return; g.save();
    for (let i = 0; i < r.tu.length; i++) { const q = r.tu[i]; if (!q || q.k !== 'mend' || q.off > 0) continue; const p = TR.at(r, i), D = Math.hypot(p.x, p.y), ux = p.x / D, uy = p.y / D; q.vis = (q.vis || 0) + ((q.on && !q.hot ? 1 : 0) - (q.vis || 0)) * Math.min(1, dt * 5); if (r.hp >= r.s.hp) q.on = 0; if (q.vis < .03) continue;
      const a = Math.max(20, R * .125) * 1.25, b = D * z - Math.max(9, Math.min(15, R * .052)) * 1.3; for (let j = 0; j < 3; j++) { const k = (t * .6 + j / 3) % 1, v = b + (a - b) * k, w = 4; path(g, [ux * (v + w) - uy * w, uy * (v + w) + ux * w, ux * v, uy * v, ux * (v + w) + uy * w, uy * (v + w) - ux * w]); line(g, '#8dffb8', 1.6, .7 * q.vis * S(k * Math.PI)); } }
    g.globalAlpha = 1; g.restore(); }; }
})();
