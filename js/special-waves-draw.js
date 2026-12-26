/* VECTOR BASTION - beeld en geluid bij special-waves.js. Laden na countdown-draw.js. Dunne merktekens om de vijand, verder niets. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, SV } = LK, { poly, path, line, push } = BT.d, L = LK.sndLib;
  const tone = (f, f2, t, v, at = 0) => { const ac = L.ac(), n = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f2, n + t); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .012); g.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(g); g.connect(L.out ? L.out() : ac.destination); o.start(n); o.stop(n + t + .02); };
  const SND = { start: () => { tone(165, 165, .3, .1); tone(247, 247, .45, .09, .16); }, clear: () => [392, 523, 659].forEach((f, i) => tone(f, f, .22, .07, i * .09)) };
  const play = n => { if (!SND[n] || document.hidden || LK.quiet || !L || !L.ready()) return; try { SND[n](); } catch (e) { } };
  let snaps = [];
  { const f = G.fx; G.fx = (t, a, b, c, d, e) => { if (t !== 'special') return f && f(t, a, b, c, d, e); if (!LK.ui || LK.ui.scr !== 'battle' || document.hidden || LK.botting) return; const q = SV.N[a.s];
    if (a.k === 'start') { play('start'); LKUI.bigNote(q.n, q.d, q.c); }
    else if (a.k === 'clear') { play('clear'); BT.d.pop({ k: 'ring', x: a.x, y: a.y, r: 11, n: 6, c: q.c, l: .5, w: 2 }); push(a.x, a.y, .7, q.c, 45); BT.fx.push({ k: 'note', t: 'Wave cleared', s: 'Bonus coins earned', c: q.c }); }
    else if (a.k === 'snap' && snaps.length < 12) snaps.push({ ...a, t: .22 }); }; }
  const MARK = {
    /* twee strepen achter hem aan */
    stampede(g, e, x, y, q, c) { const a = e.face !== undefined ? e.face : e.a + Math.PI, u = C(a), v = S(a); g.beginPath(); for (const m of [-.55, .55]) { g.moveTo(x - u * q * 1.5 - v * m * q, y - v * q * 1.5 + u * m * q); g.lineTo(x - u * q * 3 - v * m * q, y - v * q * 3 + u * m * q); } line(g, c, 1.5, .5); },
    golden(g, e, x, y, q, c, t) { poly(g, 4, q * 1.75, t * .8, x, y); line(g, c, 1.8, .9); poly(g, 4, q * .42, 0, x, y); g.globalAlpha = 1; g.fillStyle = c; g.fill(); },
    iron(g, e, x, y, q, c) { const a = e.a; g.beginPath(); for (let i = 0; i < 4; i++) { const b = a + i * TAU / 4 + TAU / 8, r = q * 1.75, k = q * .7; const px = x + C(b) * r, py = y + S(b) * r; g.moveTo(px - C(b - TAU / 8) * k, py - S(b - TAU / 8) * k); g.lineTo(px, py); g.lineTo(px - C(b + TAU / 8) * k, py - S(b + TAU / 8) * k); } line(g, c, 2.2, .85); },
    shatter(g, e, x, y, q, c) { const b = e.a + TAU / 4; g.beginPath(); for (const m of [-1, 1]) { g.moveTo(x + C(b) * m * q * 1.35 - C(e.a) * q * .55, y + S(b) * m * q * 1.35 - S(e.a) * q * .55); g.lineTo(x + C(b) * m * q * 1.75, y + S(b) * m * q * 1.75); g.lineTo(x + C(b) * m * q * 1.35 + C(e.a) * q * .55, y + S(b) * m * q * 1.35 + S(e.a) * q * .55); } line(g, c, 1.8, .85); },
    linked(g, e, x, y, q, c, t, z) { poly(g, 4, q * .4, TAU / 8, x, y); g.globalAlpha = 1; g.fillStyle = c; g.fill(); const o = e.sv2; if (!o || o.dead || o.id < e.id || o.gh > 0) return; g.beginPath(); g.moveTo(x, y); g.lineTo(o.x * z, o.y * z); line(g, c, 1.6, .6); }
  };
  LKUI.waveMark = MARK;      /* special-waves-more-draw.js vult aan */
  const f0 = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => {
    f0(view, r, time, dt, speed); if (!view.w || !r || !r.s) { snaps = []; return; } let any = snaps.length; for (const e of r.e) if (e.sv && !e.dead) { any = 1; break; } if (!any) return;
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    for (const e of r.e) if (e.sv && !e.dead && !(e.gh > 0)) MARK[e.sv](g, e, e.x * z, e.y * z, Math.max(5, e.sz * z), SV.N[e.sv].c, time, z);
    for (const s of snaps) { s.t -= dt; const k = Math.max(0, s.t / .22), x = s.x + (s.X - s.x) * (1 - k), y = s.y + (s.Y - s.y) * (1 - k); g.beginPath(); g.moveTo(x * z, y * z); g.lineTo(s.X * z, s.Y * z); line(g, SV.N.linked.c, 2.6, .9 * k); } snaps = snaps.filter(s => s.t > 0);
    g.globalAlpha = 1; g.restore();
  };
})();
