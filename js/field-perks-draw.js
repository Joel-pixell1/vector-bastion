/* VECTOR BASTION - beeld bij field-perks.js: de groene rand van een veldperk, de tweede klap van een charge, Shatter, Panic Pulse en Boss Trophy. Laden na hatches-draw.js, voor smooth.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, { G, OP, FP, BT } = LK, { POP, poly, line, fill, pop } = BT.d, GR = '#8dffb8', K = FP.K;
  const st = document.createElement('style'); st.textContent = `.perk.fp { box-shadow: inset 0 0 0 1.5px ${GR}; } .perk.fp b { color: ${GR}; } .perks:not(.route) > div:not(.intro) { width: 100%; }`; document.head.appendChild(st);
  /* waar de tweede klap komt: een vierkant dat dichtloopt */
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, ...a) => { f(view, r, ...a); if (!view.w || !r || r !== G.run || !r.s || !r.fpC || !r.fpC.length || !(LK.ui && LK.ui.scr === 'battle')) return; const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range;
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); for (const q of r.fpC) { const c = OP.C[q.id].c, k = Math.max(0, q.t / K.chain.t); poly(g, 4, q.R * z * (.2 + .8 * k), TAU / 8, q.x * z, q.y * z); line(g, c, 1.4, .5); poly(g, 4, 3.4, 0, q.x * z, q.y * z); fill(g, c, .9); } g.globalAlpha = 1; g.restore(); }; }
  POP.fpshat = (g, f, k, z) => { const e = 1 - (1 - k) ** 2; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .3, q = f.r * z * (.25 + .75 * e); poly(g, 3, (1 - k) * 6 + 1.5, a, f.x * z + Math.cos(a) * q, f.y * z + Math.sin(a) * q); line(g, f.c, 1.6, .85 * (1 - k)); } poly(g, 6, f.r * z * (.3 + .7 * e), .3, f.x * z, f.y * z); line(g, f.c, 1.4, .5 * (1 - k)); };
  POP.fppanic = (g, f, k, z) => { const e = 1 - (1 - k) ** 3; poly(g, 8, f.r * z * (.15 + .85 * e), TAU / 16, 0, 0); line(g, f.c, 3 * (1 - k) + .5, .7 * (1 - k)); };
  POP.fptrophy = (g, f, k, z) => { poly(g, 4, (3 + 7 * k) * z, 0, f.x * z, f.y * z); line(g, f.c, 2, .8 * (1 - k)); };
  { const L = { fpshat: .5, fppanic: .7, fptrophy: .7 }, C = { fpshat: '#ffb86b', fppanic: '#7fd4ff', fptrophy: '#ffd166' }, f = OP.show; OP.show = (o, now, at) => { if (L[o.k]) { pop({ ...o, c: C[o.k], l: L[o.k] }); if (o.k === 'fptrophy') BT.api.note('Core Burst charged', '', C[o.k]); if (o.k === 'fppanic') BT.api.note('Panic Pulse', '', C[o.k]); } else if (f) f(o, now, at); }; }
})();
