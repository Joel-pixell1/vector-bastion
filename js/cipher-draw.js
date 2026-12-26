/* VECTOR BASTION - beeld en klikken bij cipher.js: de kluis, drie ringen met een opening en de pijl. Laden na field-perks-draw.js, voor smooth.js. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, CL, EV, BT } = LK, { ART, COL, SIDES, POP, poly, path, line, fill, pop, push } = BT.d, K = EV.K.cipher, c0 = '#7ff0e0', W = '#effffb', INK = '#081412', RED = '#ff6b7d', DIM = '#3f7f78';
  COL.cipher = [c0, INK, W]; SIDES.cipher = 8;
  const size = r => { const z = CL.z || 5; return Math.max(34, r.s.range * .2 * z); }, UP = -Math.PI / 2;      /* de pijl staat altijd boven de kluis */
  const F = [1, .74, .48];
  const ring = (g, R, a, h, c, w, al) => { g.beginPath(); g.arc(0, 0, R, a + h, a + TAU - h); line(g, c, w, al); g.beginPath(); for (const m of [-1, 1]) { const q = a + h * m; g.moveTo(C(q) * (R - 4), S(q) * (R - 4)); g.lineTo(C(q) * (R + 4), S(q) * (R + 4)); } line(g, c, w * .7, al); };
  const core = (g, u, e, al) => { poly(g, 8, u * .27, TAU / 16, 0, 0); fill(g, INK, .95 * al); line(g, c0, 1.8, al); poly(g, 4, u * .11, 0, 0, 0); fill(g, W, al); };
  ART.cipher = (g, c) => { poly(g, 8, 1, TAU / 16, 0, 0); g.fillStyle = c[1]; g.fill(); g.strokeStyle = c[0]; g.lineWidth = .14; g.stroke(); poly(g, 8, .55, TAU / 16, 0, 0); g.stroke(); poly(g, 4, .22, 0, 0, 0); g.fillStyle = c[2]; g.fill(); };
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, ...a) => { f(view, r, time, ...a); const e = view.w && r && r.s && CL.cur(r); if (!e) return;
    const { g, w, h, d } = view, z = CL.z = Math.min(w, h) * .43 / r.s.range, u = size(r), away = !e.op && e.T0 <= 0;
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2 + e.x * z, h / 2 + e.y * z); g.lineCap = 'butt'; g.lineJoin = 'miter';
    poly(g, 8, u * 1.14, TAU / 16, 0, 0); fill(g, INK, .9); line(g, DIM, 1.4, .9);
    const on = e.pu && !away && e.rn < 3, near = on && Math.abs(e.ri[e.rn]) <= K.arc[e.rn];
    for (let i = 0; i < 3; i++) { const done = i < e.rn, act = on && i === e.rn, c = done ? W : act ? (e.ms > 0 ? RED : c0) : DIM; ring(g, u * F[i], UP + e.ri[i], K.arc[i], c, act ? 4 : 2.4, done ? .75 : act ? 1 : .8); }
    if (e.rn) { g.beginPath(); g.moveTo(0, -u * 1.05); g.lineTo(0, -u * (e.rn > 2 ? .3 : F[e.rn] + .08)); line(g, W, 2.4, .85); }
    core(g, u, e, 1);
    /* pijl, vult zich als de opening er staat */
    path(g, [0, -u * 1.16, -u * .17, -u * 1.45, u * .17, -u * 1.45]); g.closePath(); fill(g, near && !(e.ms > 0) ? W : INK, 1); line(g, on ? W : DIM, 1.8, 1);
    if (on) { const T = Math.max(0, Math.min(1, e.T0 / K.t)); g.beginPath(); g.moveTo(-u * .8, u * 1.32); g.lineTo(u * .8, u * 1.32); line(g, DIM, 2, .6); g.beginPath(); g.moveTo(-u * .8, u * 1.32); g.lineTo(-u * .8 + u * 1.6 * T, u * 1.32); line(g, T < .25 ? RED : c0, 2, .9); }
    g.globalAlpha = 1; g.restore(); }; }
  /* open: de acht zijden schuiven uit elkaar */
  POP.copen = (g, f, k, z) => { const r = G.run; if (!r) return; const u = size(r), e = 1 - (1 - k) ** 2, q = 1 - k; g.save(); g.translate(f.x * z, f.y * z); for (let i = 0; i < 8; i++) { const a = (i + .5) * TAU / 8, s = u * (1.05 + .75 * e), l = u * .42; g.beginPath(); g.moveTo(C(a) * s - S(a) * l, S(a) * s + C(a) * l); g.lineTo(C(a) * s + S(a) * l, S(a) * s - C(a) * l); line(g, c0, 2.4 * q + .3, .9 * q); } poly(g, 4, u * (.15 + .9 * e), 0, 0, 0); line(g, W, 2.2 * q + .3, .85 * q); g.restore(); };
  POP.cring = (g, f, k, z) => { const r = G.run; if (!r) return; const u = size(r); g.beginPath(); g.arc(f.x * z, f.y * z, u * F[f.i] * (1 + .12 * k), 0, TAU); line(g, W, 3 * (1 - k) + .3, .7 * (1 - k)); };
  { const f = LKUI.eventMore; LKUI.eventMore = a => { if (a.ev !== 'cipher') return f && f(a);
    if (a.k === 'cring') { pop({ k: 'cring', x: a.x, y: a.y, i: a.i, l: .35 }); return true; }
    if (a.k === 'copen') { pop({ k: 'copen', x: a.x, y: a.y, l: .8 }); push(a.x, a.y, .5, c0, 45); return true; }
    if (a.k === 'cmiss') return true;
    return f && f(a); }; }
  /* op window: dan gaat hij voor de turrets, die op document luisteren */
  window.addEventListener('click', ev => { const r = G.run; if (ev.target.id !== 'cv' || !r || r.over || !LK.ui || LK.ui.scr !== 'battle') return; const e = CL.cur(r); if (!e) return;
    const b = ev.target.getBoundingClientRect(), z = Math.min(b.width, b.height) * .43 / r.s.range, x = ev.clientX - b.left - b.width / 2 - e.x * z, y = ev.clientY - b.top - b.height / 2 - e.y * z;
    if (Math.hypot(x, y) > size(r) * 1.4) return; const n = e.rn; if (CL.tap(r)) { ev.stopPropagation(); ev.preventDefault(); if (!LK.quiet && LK.snd) LK.snd(e.rn > n ? 'good' : 'tab'); } }, true);
})();
