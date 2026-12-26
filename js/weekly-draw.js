/* VECTOR BASTION - beeld bij de soorten Core Burst (weekly.js). Laden na mastery-ui.js, voor ui.js. Elke soort heeft een eigen vorm en kleur; hij gaat maar af en toe af. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, OP } = LK, { POP, poly, line, fill, pop } = BT.d;
  /* golf naar buiten; bij Collapse juist naar binnen */
  POP.cb = (g, f, k, z) => { const e = 1 - (1 - k) ** 2, inn = f.id === 'collapse', q = inn ? 1 - e : e, R = f.r * z * (.12 + .88 * q), n = { stasis: 12, overdrive: 3, restore: 4, collapse: 8, sweep: 6 }[f.id]; for (let i = 0; i < 3; i++) { poly(g, n, Math.max(2, R * (1 - i * .07)), (inn ? -k : k) * .5 + i * .06, 0, 0); line(g, f.c, i ? 1.2 : 3, (i ? .35 : .85) * (1 - k * .8)); } };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'cb') { BT.fx.length = Math.min(BT.fx.length, 8); pop({ k: 'cb', id: o.id, c: o.c, r: o.r, l: .7 }); } else if (f) f(o, now, at); }; }
  /* zolang het duurt: stilstaande vijanden krijgen een kader, Overdrive en Restore een teken om de toren */
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run; if (!r || !r.op || r.trial || !(r.cbT > 0) || LK.ui && LK.ui.scr !== 'battle') return; const b = OP.burst(r), T = Math.max(20, R * .125); g.save(); g.lineJoin = 'miter';
    if (b.id === 'stasis') { g.beginPath(); for (const e of r.e) { if (!(e.stT > 0) || e.dead || e.dk || e.d > r.s.range * 1.25) continue; const x = e.x * z, y = e.y * z, q = Math.max(8, e.sz * z * 1.25); g.moveTo(x, y - q); g.lineTo(x + q, y); g.lineTo(x, y + q); g.lineTo(x - q, y); g.closePath(); } line(g, b.c, 1.4, .7); }
    else if (b.id === 'overdrive') for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3; g.beginPath(); g.arc(0, 0, T * 1.95, a, a + 1); line(g, b.c, 2.6, .8); }
    else if (b.id === 'restore') { poly(g, 4, T * 2.3, t * .4, 0, 0); fill(g, b.c, .05); line(g, b.c, 2, .75); poly(g, 4, T * 2.3, TAU / 8 + t * .4, 0, 0); line(g, b.c, 1.2, .4); }
    g.globalAlpha = 1; g.restore(); }; }
})();
