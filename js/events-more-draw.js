/* VECTOR BASTION - beeld en geluid bij events-more.js. Laden na events-draw.js. Elk ding heeft een duidelijke rand en laat zien wat het gaat doen, verder niets. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, EV, EL } = LK, { ART, COL, SIDES, poly, path, line, fill, push } = BT.d, L = LK.sndLib, clamp = v => Math.max(0, Math.min(1, v));
  Object.assign(COL, { siege: ['#ff8a5c', '#1b0f09', '#ffdccd'], rival: ['#ff5d73', '#1a090d', '#ffd9de'], hauler: ['#7fe0c4', '#081612', '#dcfff5'] }); Object.assign(SIDES, { siege: 6, rival: 6, hauler: 4 });
  const E = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); };
  ART.siege = (g, c) => { for (const m of [-1, 1]) { path(g, [-.2, .55 * m, -.75, 1.35 * m, -1.15, 1.25 * m, -.75, .5 * m]); g.closePath(); F(g, c[1]); E(g, c[0], .1); } path(g, [.3, -.42, 1.7, -.3, 1.7, .3, .3, .42]); g.closePath(); F(g, c[1]); E(g, c[0], .11); path(g, [1.4, -.32, 1.4, .32]); E(g, c[2], .12); poly(g, 6, .85, 0, -.2); F(g, c[1]); E(g, c[0], .12); poly(g, 6, .34, 0, -.2); F(g, c[2]); };
  ART.rival = (g, c, p) => { poly(g, 6, 1.25, TAU / 12); F(g, c[1]); E(g, c[0], .09); poly(g, 6, .92, p * TAU / 6); E(g, c[0], .07); for (const m of [-1, 1]) { path(g, [.7, .14 * m, 1.75, .14 * m, 1.75, .4 * m, .7, .46 * m]); g.closePath(); F(g, c[1]); E(g, c[0], .08); } poly(g, 4, .6, -p * TAU / 4); E(g, c[2], .07); poly(g, 6, .28 + .03 * S(p * TAU), 0); F(g, c[2]); };
  ART.hauler = (g, c) => { path(g, [1.35, 0, .85, .6, -1.1, .6, -1.35, .3, -1.35, -.3, -1.1, -.6, .85, -.6]); g.closePath(); F(g, c[1]); E(g, c[0], .12); for (const x of [-.8, -.18]) { g.beginPath(); g.rect(x, -.34, .46, .68); F(g, '#0f2a23'); E(g, c[0], .08); poly(g, 4, .14, 0, x + .23, 0); F(g, '#ffd166'); } path(g, [.6, -.25, .95, 0, .6, .25]); E(g, c[2], .1); };

  const tone = (f, f2, t, type, v, at = 0) => { const ac = L.ac(), n = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), n + t); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .012); g.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(g); g.connect(L.out ? L.out() : ac.destination); o.start(n); o.stop(n + t + .02); };
  const SND = { area: () => { tone(147, 110, .6, 'triangle', .12); tone(220, 294, .5, 'sine', .06, .18); }, siege: () => { tone(82, 62, .7, 'triangle', .16); tone(123, 92, .7, 'sine', .08, .12); }, rival: () => [196, 185, 147].forEach((f, i) => tone(f, f, .3, 'triangle', .1, i * .14)), convoy: () => [587, 784].forEach((f, i) => tone(f, f, .2, 'triangle', .07, i * .12)), volley: () => tone(120, 48, .45, 'triangle', .16), catch: () => tone(880, 1175, .16, 'triangle', .06) };
  const play = n => { if (!SND[n] || document.hidden || LK.quiet || !L || !L.ready()) return; try { SND[n](); } catch (e) { } }, ring = (a, r, c, l = .4, n = 6) => BT.d.pop({ k: 'ring', x: a.x, y: a.y, r, n, c, l, w: 1.8 });
  /* true = afgehandeld, events-draw.js doet dan niets meer */
  LKUI.eventMore = a => {
    if (a.k === 'start') { play(LK.AE && (a.ev === 'drop' || a.ev.startsWith('a_')) ? 'area' : a.ev); return false; }
    if (a.k === 'volley') { play('volley'); ring(a, 9, '#ff8a5c', .4); push(a.x, a.y, .9, '#ff8a5c', 50); return true; }
    if (a.k === 'catch') { play('catch'); ring(a, 8, '#7fe0c4', .35, 4); return true; }
    if (a.k === 'wall') { ring(a, 12, '#ff5d73', .5); return true; }
    if (a.k === 'elite') { const q = EL.KIND[a.k2]; LKUI.bigNote('Elite: ' + q.n, q.d, q.c); return true; }
    if (a.k === 'salvo') { ring(a, 5, '#ffb347', .25, 4); return true; }
    if (a.k === 'surge') { ring(a, 8, '#ff5d9e', .4, 4); return true; }
    if (a.k === 'sap') { ring(a, 16, '#e8e14f', .6, 8); return true; }
    if (a.k === 'eldown') { ring(a, 7, EL.KIND[a.k2].c, .35, 8); return true; }
    return false;
  };
  /* ring met merkteken: aan de vorm zie je welke elite het is */
  const MARK = {
    barrage(g, q, t) { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8; g.moveTo(C(a - .3) * q, S(a - .3) * q); g.lineTo(C(a) * q * 1.22, S(a) * q * 1.22); g.lineTo(C(a + .3) * q, S(a + .3) * q); } },
    surge(g, q, t) { for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + t * 1.4; g.moveTo(C(a) * q, S(a) * q); g.arc(0, 0, q, a, a + 1.3); g.lineTo(C(a + 1.5) * q * 1.25, S(a + 1.5) * q * 1.25); } },
    beacon(g, q, t) { for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * .4; g.moveTo(C(a) * q, S(a) * q); g.lineTo(C(a) * q * 1.25, S(a) * q * 1.25); } g.moveTo(q, 0); g.arc(0, 0, q, 0, TAU); },
    sapper(g, q, t) { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + t * .5; g.moveTo(C(a) * q, S(a) * q); g.lineTo(C(a + .5) * q * 1.18, S(a + .5) * q * 1.18); g.lineTo(C(a + .8) * q * .95, S(a + .8) * q * .95); g.lineTo(C(a + 1.2) * q * 1.12, S(a + 1.2) * q * 1.12); } }
  };
  const f0 = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => {
    f0(view, r, time, dt, speed); if (!view.w || !r || !r.s) return; const o = r.evs && r.evs.on, el = r.wave >= EL.K.w && r.e.some(e => e.elt && !e.dead), more = o && (o.k === 'siege' || o.k === 'rival'); if (!el && !more) return;
    const { g, w, h, d } = view, R = Math.min(w, h) * .43, z = R / r.s.range; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt';
    if (more) for (const e of o.list) { if (e.dead) continue; const x = e.x * z, y = e.y * z, q = Math.max(9, e.sz * z);
      /* mikstraal en laadring: hoe voller, hoe dichter bij het salvo */
      if (e.k === 'siege' && e.on) { const k = clamp(e.load || 0), n = 6, u = q * 1.75; g.beginPath(); g.moveTo(x - e.c * q * 2, y - e.s * q * 2); g.lineTo(e.c * R * .16, e.s * R * .16); g.setLineDash([3, 9 - 5 * k]); line(g, '#ff8a5c', 1 + k, .15 + .4 * k); g.setLineDash([]); for (let i = 0; i < n; i++) { const a = -TAU / 4 + i * TAU / n; g.beginPath(); g.arc(x, y, u, a + .08, a + TAU / n - .08); const on = i < Math.floor(k * n + .001); line(g, on ? '#ffdccd' : '#ff8a5c', on ? 2.4 : 1, on ? 1 : .3); } }
      if (e.k === 'rival' && e.on) { poly(g, 6, q * 1.9, TAU / 12, x, y); line(g, '#ff5d73', 1, .35); } }
    if (el) for (const e of r.e) if (e.elt && !e.dead && !e.dk && !(e.gh > 0)) { const c = EL.KIND[e.elt].c, q = Math.max(11, e.sz * z * 1.55); g.save(); g.translate(e.x * z, e.y * z); g.beginPath(); MARK[e.elt](g, q, time); line(g, c, 1.8, .95); if (e.elt === 'beacon') { poly(g, 8, 18 * z, time * .1); g.setLineDash([3, 7]); line(g, c, 1, .22); g.setLineDash([]); } g.restore(); }
    g.restore(); g.globalAlpha = 1;
  };
})();
