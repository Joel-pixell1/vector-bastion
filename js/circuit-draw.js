/* VECTOR BASTION - beeld bij circuit.js. Laden na supply-draw.js en na events-more-draw.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { BT } = LK, { ART, COL, SIDES, POP, poly, path, line, fill, pop } = BT.d, c0 = '#7df0ff', W = '#f0fdff';
  COL.cnode = [c0, '#08141a', W]; SIDES.cnode = 4;
  ART.cnode = (g, c) => { for (let i = 0; i < 4; i++) { const a = i * TAU / 4; path(g, [C(a) * 1.1, S(a) * 1.1, C(a) * 1.65, S(a) * 1.65]); g.strokeStyle = c[0]; g.lineWidth = .16; g.stroke(); } poly(g, 4, 1.25, 0); g.fillStyle = c[1]; g.fill(); g.strokeStyle = c[0]; g.lineWidth = .14; g.stroke(); };
  /* een vaste, hoekige bliksem: geen geflikker */
  const zig = (g, x, y, X, Y, a, z) => { const n = 9, dx = X - x, dy = Y - y, L = Math.hypot(dx, dy) || 1; g.beginPath(); g.moveTo(x, y); for (let i = 1; i < n; i++) { const m = (i % 2 ? 1 : -1) * a * z * (.5 + .5 * ((i * 7) % 5) / 4); g.lineTo(x + dx * i / n - dy / L * m, y + dy * i / n + dx / L * m); } g.lineTo(X, Y); };
  POP.carc = (g, f, k, z) => { zig(g, f.x * z, f.y * z, f.x2 * z, f.y2 * z, 2.2, z); line(g, c0, 5 * (1 - k), .25 * (1 - k)); zig(g, f.x * z, f.y * z, f.x2 * z, f.y2 * z, 2.2, z); line(g, W, 2 * (1 - k) + .3, .85 * (1 - k)); };
  { const f = LKUI.eventMore; LKUI.eventMore = a => { if (a.ev !== 'circuit') return f && f(a);
    if (a.k === 'arc') { pop({ k: 'carc', x: a.x, y: a.y, x2: a.x2, y2: a.y2, l: .6 }); return true; }
    if (a.k === 'node') { pop({ k: 'ring', x: a.x, y: a.y, r: 9, n: 4, c: c0, l: .4, w: 2 }); if (G_ok()) LK.sndLib && tone(440 * Math.pow(2, a.i * 4 / 12)); return true; }
    if (a.k === 'full') { pop({ k: 'ring', x: 0, y: 0, r: a.r, n: 4, c: c0, l: .8, w: 3 }); return true; }
    return f && f(a); }; }
  const G_ok = () => { const L = LK.sndLib; return !(document.hidden || LK.botting || LK.quiet || !L || !L.ready()); };
  const tone = f => { try { const L = LK.sndLib, ac = L.ac(), n = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.08, n + .012); g.gain.exponentialRampToValueAtTime(.0001, n + .22); o.connect(g); g.connect(L.out()); o.start(n); o.stop(n + .25); } catch (e) { } };
  /* lijnen tussen de punten: gestippeld als ze nog moeten, vol als er stroom op staat */
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = LK.G.run, o = r && r.evs && r.evs.on; if (!o || o.k !== 'circuit' || o.at < 0 || LK.ui && LK.ui.scr !== 'battle') return; const l = o.list;
    g.save(); g.lineCap = 'butt'; for (let i = 0; i < 4; i++) { const a = l[i], b = l[(i + 1) % 4], on = i + 1 < o.at; g.beginPath(); g.moveTo(a.x * z, a.y * z); g.lineTo(b.x * z, b.y * z); if (!on) g.setLineDash([4, 8]); line(g, c0, on ? 2 : 1.1, on ? .7 : .28); g.setLineDash([]); }
    g.globalAlpha = 1; g.restore(); }; }
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { f(view, r, time, dt, speed); const o = view.w && r && r.s && r.evs && r.evs.on; if (!o || o.k !== 'circuit') return;
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter';
    for (const e of o.list) { if (e.dead) continue; const x = e.x * z, y = e.y * z, q = Math.max(9, e.sz * z); if (e.lit === 1) { poly(g, 4, q * .75, 0, x, y); fill(g, W, .95); poly(g, 4, q * (1.7 + 1.5 * (e.left === undefined ? 1 : e.left)), 0, x, y); line(g, W, 1.8, .9); } else { poly(g, 4, q * (e.lit === 2 ? .75 : .35), 0, x, y); fill(g, c0, e.lit === 2 ? .8 : .35); } }
    g.globalAlpha = 1; g.restore(); }; }
})();
