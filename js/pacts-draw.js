/* VECTOR BASTION - beeld bij pacts.js: de keuze van een pact, en de geraamten van Solaris en Reprisal. Laden na area-events-draw.js, voor ui.js. */
(() => {
  'use strict';
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, OP, PC, BT } = LK, { poly, path, line, fill } = BT.d, INK = '#0a0f17', I = n => LKUI.icon(n);
  /* ---------- KEUZE ---------- zelfde plek en vorm als de route van Expedition */
  let seen = '';
  { const f = LKUI.routeHTML; LKUI.routeHTML = r => { const p = r.op && r.op.m === 'pact' && !r.trial && r.op.pc; if (!p) return f(r); if (!p.off) return ''; const key = r.id + '.' + p.s, fresh = seen !== key; seen = key;
    return `<div class="perks route pact${fresh ? ' new' : ''}"><header><h3>Accept a pact?</h3><button class="btn" data-act="route" data-v="-1">No pact</button></header><div data-n="3">${p.off.map((id, i) => { const q = PC.L[id], n = p.l[id] || 0; return `<button class="perk" data-act="route" data-v="${i}"><b>${q.n}${n ? ` <i>${n} active</i>` : ''}</b><span>${q.bad}</span><em>${q.good}</em></button>`; }).join('')}</div></div>`; }; }
  /* ---------- TORENS ---------- */
  const st = { a: -TAU / 4, t: 0 }, plate = (g, l, c, w) => { path(g, l); g.closePath(); fill(g, INK, 1); line(g, c, w, 1); };
  const FRAME = {
    /* open ring van acht spiegels, met een lens in de richting van de straal */
    solaris(g, c, q, a, w) { for (let i = 0; i < 8; i++) { g.save(); g.rotate(a + TAU / 16 + i * TAU / 8); const k = 1.2 + .1 * q; plate(g, [k, -.3, k + .22, -.38, k + .22, .38, k, .3], c, w); if (q > .05) { g.beginPath(); g.moveTo(k + .11, -.22); g.lineTo(k + .11, .22); line(g, '#fff6cf', w * 1.3, q); } g.restore(); } g.save(); g.rotate(a); plate(g, [1.3, -.24, 1.9, 0, 1.3, .24, 1.45, 0], c, w); g.restore(); },
    /* vier dikke platen die van binnen naar buiten vollopen */
    reprisal(g, c, q, a, w) { for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4 + TAU / 8); plate(g, [1.12, -.72, 1.42, -.72, 1.78, -.3, 1.78, .3, 1.42, .72, 1.12, .72], c, w); for (let j = 0; j < 4; j++) { const on = q * 4 > j + .02, x = 1.2 + j * .13, y = .5 - Math.max(0, j - 1) * .14; g.beginPath(); g.moveTo(x, -y); g.lineTo(x, y); line(g, on ? '#ffe3f3' : c, w * (on ? 1.4 : .8), on ? 1 : .25); } g.restore(); } }
  };
  { const f = LKUI.drawTower; LKUI.drawTower = (g, x, y, r, t = 0, hit = 0, id) => { const s = LK.ui && LK.ui.scr, R = G.run, o = id ? null : s === 'battle' ? R && !R.trial ? R.op : null : !LK.ui || s === 'home' ? OP.pick() : null, k = id || o && o.t, F = FRAME[k];
    if (F) { const live = o && R && o === R.op, now = performance.now() / 1000, dt = Math.min(.1, Math.max(0, now - st.t)); if (!id) { st.t = now; if (live && o.a2 !== undefined) { const u = ((o.a2 - st.a) % TAU + TAU * 1.5) % TAU - Math.PI; st.a += u * Math.min(1, dt * 14); } else st.a = -TAU / 4 + .5 * S(t * .3); }
      g.save(); g.translate(x, y); g.scale(r, r); g.lineJoin = 'miter'; F(g, hit > .05 ? '#e25d74' : OP.T[k].c, live ? o.q || 0 : .6, id ? -TAU / 8 : st.a, Math.max(.045, 1.5 / r)); g.globalAlpha = 1; g.restore(); }
    f(g, x, y, r, t, hit, id); }; }
  /* de straal: van de lens tot het doel, dikker en witter naarmate hij heter is */
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run, o = r && r.op; if (!o || o.t !== 'solaris' || r.trial || !o.bm || o.bm.dead || LK.ui && LK.ui.scr !== 'battle') return; const q = o.q || 0;
    const beam = (e, k, to) => { const c = C(e.a), s = S(e.a), a = R * .15, b = to || Math.max(a, e.d * z); g.beginPath(); g.moveTo(c * a, s * a); g.lineTo(c * b, s * b); line(g, '#ffd84d', (5 + 9 * q) * k, .18); line(g, '#ffd84d', (2 + 3 * q) * k, .8); line(g, '#fffbe6', (.8 + 1.6 * q) * k, .5 + .45 * q); };
    g.save(); g.lineCap = 'butt'; if (o.f === 2) beam(o.bm, .45, R); beam(o.bm, 1); if (o.f === 1 && o.b2 && !o.b2.dead && o.b2.d <= r.s.range) beam(o.b2, .55);
    const e = o.bm, u = Math.max(9, e.sz * z) * (1.35 - .25 * q); poly(g, 8, u, t * 1.2, e.x * z, e.y * z); line(g, '#ffd84d', 1.2 + q, .35 + .45 * q); g.globalAlpha = 1; g.restore(); }; }
})();
