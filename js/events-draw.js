/* VECTOR BASTION - beeld en geluid van de events (events.js). Laden na feel-draw.js. Rustig: elk event is een lichaam met een duidelijke rand, verder niets. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, LK = window.LK, { G, BT, EV } = LK, { ART, COL, SIDES, poly, path, line, fill } = BT.d, L = LK.sndLib, clamp = v => Math.max(0, Math.min(1, v));
  const rnd = i => { const v = S(i * 127.1 + 74.7) * 43758.5453; return v - Math.floor(v); };
  /* ---------- LIJVEN ---------- maat 1, neus naar +x */
  Object.assign(COL, { fugitive: ['#ffd166', '#1b1505', '#fff3cf'], meteor: ['#ff9d6b', '#1a100b', '#ffd9c4'], rift: ['#8f9bff', '#0c0e1d', '#e2e5ff'] }); Object.assign(SIDES, { fugitive: 6, meteor: 7, rift: 6 });
  const E = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w * .6; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); };
  ART.fugitive = (g, c, p) => { path(g, [1.5, 0, .55, .8, -.75, .8, -1.15, .35, -1.15, -.35, -.75, -.8, .55, -.8]); g.closePath(); F(g, c[1]); E(g, c[0], .15); for (const m of [-1, 1]) { path(g, [.1, .8 * m, -.55, 1.35 * m, -1, 1.35 * m, -.7, .8 * m]); g.closePath(); F(g, c[1]); E(g, c[0], .12); path(g, [-1.35, .5 * m, -1.75 - .2 * S(p * TAU), .3 * m, -1.35, .1 * m]); E(g, c[2], .13); } poly(g, 6, .46, 0, -.1); F(g, c[0]); poly(g, 6, .22, 0, -.1); F(g, c[1]); };
  ART.meteor = (g, c) => { const n = 9, q = i => .84 + .34 * rnd(i % n), P = (i, k) => [C(i / n * TAU) * q(i) * k, S(i / n * TAU) * q(i) * k]; const l = []; for (let i = 0; i < n; i++) l.push(...P(i, 1)); path(g, l); g.closePath(); F(g, c[1]); E(g, c[0], .15); g.beginPath(); for (const [i, k] of [[1, .25], [4, .2], [7, .3]]) { g.moveTo(...P(i, k)); g.lineTo(...P(i, 1)); g.moveTo(...P(i, k)); g.lineTo(...P(i + 2, .55)); } E(g, c[0], .08); poly(g, 4, .2, .5, .1, -.05); F(g, c[2]); };
  ART.rift = (g, c, p) => { for (let i = 0; i < 3; i++) { const a = i * TAU / 3; g.save(); g.rotate(a); path(g, [.55, -.28, 1.45, -.12, 1.45, .12, .55, .28]); g.closePath(); F(g, c[1]); E(g, c[0], .13); g.restore(); } poly(g, 6, .85, TAU / 12); F(g, c[1]); E(g, c[0], .15); poly(g, 3, .42 + .06 * S(p * TAU), p * TAU / 3); F(g, c[2]); };

  /* ---------- GELUID EN MELDING ---------- */
  const tone = (f, f2, t, type, v, at = 0) => { const ac = L.ac(), n = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), n + t); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .012); g.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(g); g.connect(L.out()); o.start(n); o.stop(n + t + .02); };
  const SND = { bounty: () => [784, 988, 784].forEach((f, i) => tone(f, f, .16, 'triangle', .07, i * .11)), meteor: () => { tone(98, 49, .9, 'sine', .28); tone(196, 104, .7, 'triangle', .07); }, rift: () => { tone(110, 233, .8, 'triangle', .1); tone(165, 349, .8, 'sine', .05, .05); }, won: () => [523, 784, 1047].forEach((f, i) => tone(f, f, .3, 'triangle', .08, i * .07)), crush: () => tone(160, 70, .12, 'triangle', .09) };
  let lastC = 0; const play = n => { if (document.hidden || LK.botting || LK.quiet || !L || !L.ready()) return; if (n === 'crush') { const t = performance.now(); if (t - lastC < 180) return; lastC = t; } try { SND[n](); } catch (e) { } };
  const pop = (x, y, r, c, l = .45, n = 6) => BT.d.pop({ k: 'ring', x, y, r, n, c, l, w: 1.6 });
  { const f = G.fx; G.fx = (t, a, b, c, d, e) => {
    f && f(t, a, b, c, d, e); if (t !== 'event' || !LK.ui || LK.ui.scr !== 'battle' || document.hidden || LK.botting) return; const q = EV.INFO[a.ev]; if (LKUI.eventMore && LKUI.eventMore(a)) return; if (!q) return;
    if (a.k === 'start') { LKUI.bigNote(q.n, a.first ? q.d : '', q.c); play(a.ev); if (a.ev === 'meteor') BT.fx.push({ k: 'warn', a: a.a, c: q.c, l: 1.6 }); }
    else if (a.k === 'won') { LKUI.bigNote(q.won || (a.ev === 'bounty' ? 'Bounty claimed' : 'Rift sealed'), '', '#8dffb8'); play('won'); pop(a.x, a.y, 20, q.c, .7); }
    else if (a.k === 'end') BT.fx.push({ k: 'note', t: q.end, s: '', c: '#8ea4c8' });
    else if (a.k === 'open') { pop(a.x, a.y, 16, q.c, .6); BT.d.push(a.x, a.y, 1.4, q.c, 60); }
    else if (a.k === 'out') pop(a.x, a.y, 5, '#8f9bff', .3, 4);
    else if (a.k === 'crush') { play('crush'); pop(a.x, a.y, 5, '#ff9d6b', .25, 5); }
  }; }

  /* ---------- HET VELD ---------- */
  const corners = (g, x, y, q, c, a) => { g.beginPath(); for (const m of [-1, 1]) for (const n of [-1, 1]) { g.moveTo(x + m * q, y + n * q * .55); g.lineTo(x + m * q, y + n * q); g.lineTo(x + m * q * .55, y + n * q); } line(g, c, 1.8, a); };
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed = 1) => {
    const { g, w, h, d } = view, o = w && r && r.s && r.evs && r.evs.on;
    if (o) { const R = Math.min(w, h) * .43, z = R / r.s.range; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
      for (const e of o.list) { if (e.dead || e.shut) continue; const x = e.x * z, y = e.y * z, q = Math.max(9, e.sz * z), c = COL[e.k][0], mine = r.tgt === e;
        if (e.k === 'meteor') { const a = Math.atan2(e.uy, e.ux); g.beginPath(); for (const m of [-.5, 0, .5]) { const k = q * (m ? 1.1 : 1.5); g.moveTo(x - C(a) * k - S(a) * m * q * 1.3, y - S(a) * k + C(a) * m * q * 1.3); g.lineTo(x - C(a) * k * 2.3 - S(a) * m * q * 1.3, y - S(a) * k * 2.3 + C(a) * m * q * 1.3); } line(g, c, 1.6, .5); continue; }
        if (e.k === 'rift' && e.open) { const k = Math.min(1, e.open / .6); LKUI.drawPortal(g, { x: (e.d + 7) * e.c, y: (e.d + 7) * e.s, a: e.a, r: 11 * k, t: 9, l: 99, c }, z, time); g.beginPath(); for (const m of [-1, 1]) { g.moveTo(x, y); g.lineTo((e.d + 7) * e.c * z - e.s * m * 9 * z * k, (e.d + 7) * e.s * z + e.c * m * 9 * z * k); } line(g, c, 1.4, .6); }
        if (!mine && e.lit !== 0 && e.lit !== 2) corners(g, x, y, q * 2 + 2 * S(time * 4), c, .55 + .35 * S(time * 4));
        if (e.left !== undefined) { const W = q * 3.2, Y = y + q * 2 + 9; g.globalAlpha = .9; g.fillStyle = '#05060f'; g.fillRect(x - W / 2 - 1, Y - 1, W + 2, 5); g.fillStyle = '#ffffff'; g.fillRect(x - W / 2, Y, W * clamp(e.left), 3); } }
      g.restore(); g.globalAlpha = 1; }
    f0(view, r, time, dt, speed);
  };
})();
