/* VECTOR BASTION - beeld bij openings.js: de keuze aan het begin, en het vak van Gold Vein. Laden na assault-draw.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, ON } = LK, { line, fill, poly } = LK.BT.d; let seen = '';
  { const f = LKUI.routeHTML; LKUI.routeHTML = r => { const o = r.st0; if (!o || !o.off || r.trial) return f(r); const key = r.id + '.' + o.off.join(), fresh = seen !== key; seen = key;
    return `<div class="perks route pact opening0${fresh ? ' new' : ''}"><header><h3>Choose your opening</h3><button class="btn" data-act="route" data-v="-1">Skip</button></header><div data-n="3">${o.off.map((id, i) => { const q = ON.L[id]; return `<button class="perk" style="--c:${q.c}" data-act="route" data-v="${i}"><b>${q.n}</b><span>${q.d(r, o.n)}</span></button>`; }).join('')}</div></div>`; }; }
  /* na een paar waves verdwijnt de keuze vanzelf: het scherm ververst op routeSig */
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run; if (!r || !r.st0 || !ON.is(r, 'vein') || r.trial || LK.ui && LK.ui.scr !== 'battle') return; const a = r.st0.a, w = ON.K.vein.w, c = '#ffd166', i0 = R * .3;
    g.save(); g.lineCap = 'butt'; g.beginPath(); g.arc(0, 0, R, a - w, a + w); g.arc(0, 0, i0, a + w, a - w, true); g.closePath(); fill(g, c, .035); line(g, c, 1, .16); g.beginPath(); g.arc(0, 0, R, a - w, a + w); line(g, c, 2.4, .5);
    /* aders: gebroken lijnen van de rand naar binnen, met een ruit die langzaam oplicht */
    for (let k = -1; k <= 1; k++) { const b = a + k * w * .58, p = [.92, .74, .6, .44], s = [0, .07, -.05, .03]; g.beginPath(); p.forEach((q, i) => { const u = b + s[i] * (k || 1); g[i ? 'lineTo' : 'moveTo'](C(u) * R * q, S(u) * R * q); }); line(g, c, 1.2, .22); const u = b + s[1] * (k || 1), q = .5 + .5 * S(t * 1.3 + k * 2); poly(g, 4, 5, 0, C(u) * R * p[1], S(u) * R * p[1]); fill(g, '#141006', 1); line(g, c, 1.3, .35 + .45 * q); }
    g.globalAlpha = 1; g.restore(); }; }
})();
