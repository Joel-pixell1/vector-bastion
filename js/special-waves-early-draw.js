/* VECTOR BASTION - beeld bij special-waves-early.js. Laden meteen na special-waves-more-draw.js. Alleen dunne merktekens. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { SV, G } = LK, { line, pop, POP, poly } = LK.BT.d, M = LKUI.waveMark, N = SV.K3.ring.n;
  /* boogje aan de buitenkant; zolang de kring wacht loopt er een lijn naar de volgende */
  M.ring = (g, e, x, y, q, c, t, z) => { g.beginPath(); g.arc(x, y, q * 1.55, e.a - .8, e.a + .8); line(g, c, 1.6, .7); const o = e.rg; if (!o || o.go) return; const b = o.l.find(m => !m.dead && m.ri === (e.ri + 1) % N); if (!b) return; const u = x - b.x * z, v = y - b.y * z, L = Math.hypot(u, v); if (L > Math.hypot(x, y) * 1.1) return; const k = q * 1.5 / Math.max(1, L); g.beginPath(); g.moveTo(x - u * k, y - v * k); g.lineTo(b.x * z + u * k, b.y * z + v * k); line(g, c, 1.2, .35); };
  /* twee streepjes achter hem, schuin in de draairichting */
  M.helix = (g, e, x, y, q, c) => { const s = (G.run && G.run.sv && G.run.sv.dir) || 1; g.beginPath(); for (const m of [1.5, 2.1]) { const a = e.a + s * .5; g.moveTo(x + C(a - .35) * q * m, y + S(a - .35) * q * m); g.lineTo(x + C(a + .35) * q * m, y + S(a + .35) * q * m); } line(g, c, 1.5, .6); };
  M.tetra = () => { };
  /* de kring gaat dicht */
  POP.rclose = (g, f, k, z) => { poly(g, N * 2, f.r * z * (1 - .16 * k), 0, 0, 0); line(g, f.c, 1.8 * (1 - k) + .3, .55 * (1 - k)); };
  { const f = G.fx; G.fx = (t, a, ...x) => { if (t !== 'special' || a.k !== 'ring') return f && f(t, a, ...x); if (LK.ui && LK.ui.scr === 'battle' && !LK.botting && !document.hidden) pop({ k: 'rclose', x: 0, y: 0, r: a.R, c: SV.N.ring.c, l: .5 }); }; }
})();
