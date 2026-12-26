/* VECTOR BASTION - beeld bij countdown.js: de klok om de toren. Laden na events-more-draw.js, dus na ui.js en feel-draw.js: die zetten G.fx en LKUI.overHTML. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, CD } = LK, { line, pop } = BT.d, K = CD.K, CY = '#7df0ff', RED = '#ff5d73', N = 48;
  let gain = 0, gt = 0;
  /* ring van 48 streepjes op de grond: samen het maximum van 300 seconden */
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run; if (!CD.on(r) || r.op.ct === undefined || LK.ui && LK.ui.scr !== 'battle') return;
    const v = r.op.ct, low = v <= K.low, c = low ? RED : CY, q = Math.max(44, R * .27), n = v / K.max * N; g.save(); g.lineCap = 'butt';
    for (const [a, b, al, w] of [[0, N, .14, 2], [0, Math.ceil(n), low ? .6 + .3 * S(t * 5) : .8, 3]]) { g.beginPath(); for (let i = a; i < b; i++) { const u = -TAU / 4 + (i + .5) / N * TAU; g.moveTo(C(u) * q, S(u) * q); g.lineTo(C(u) * (q + 6), S(u) * (q + 6)); } line(g, c, w, al); }
    g.globalAlpha = 1; g.restore(); }; }
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { f(view, r, time, dt, speed); if (!view.w || !r || !r.s || r.over || !CD.on(r) || r.op.ct === undefined) return;
    const { g, w, h, d } = view, R = Math.min(w, h) * .43, q = Math.max(44, R * .27), s = Math.ceil(r.op.ct), c = r.op.ct <= K.low ? RED : '#e8fbff', T = (x, y, px, col, a) => { g.font = `600 ${px}px "Saira Condensed",sans-serif`; g.globalAlpha = a; g.lineWidth = 4; g.strokeStyle = '#05060f'; g.strokeText(x, 0, y); g.fillStyle = col; g.fillText(x, 0, y); };
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    T(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, q + 20, 20, c, 1); if (gt > 0) { gt -= dt; T(`+${gain} s`, q + 40, 16, '#8dffb8', Math.min(1, gt * 1.5)); }
    g.globalAlpha = 1; g.restore(); }; }
  { const f = G.fx; G.fx = (t, a, ...x) => { if (t !== 'clock') return f && f(t, a, ...x); if (LK.botting || !LK.ui || LK.ui.scr !== 'battle') return; gain = a.add; gt = 1.8; pop({ k: 'ring', x: a.x, y: a.y, r: 14, n: 6, c: '#8dffb8', l: .6, w: 2 }); }; }
  /* na afloop: waarom het klaar is */
  { const f = LKUI.overHTML; LKUI.overHTML = r => { const o = r.timeUp; return (o ? `<p class="timeup"><b>Time ran out.</b>${o.n ? ` ${o.n} had ${o.p < .01 ? 'less than 1' : Math.round(o.p * 100)}% health left.` : ''}</p>` : '') + f(r); }; }
})();
