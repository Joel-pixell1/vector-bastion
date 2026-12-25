/* VECTOR BASTION - beeld bij operations.js: de gebieden en hun eigen vijanden. Laden na portals-draw.js, voor ui.js.
   Een gebied ligt op de grond, onder de vijanden, en is er vanaf het begin van het gevecht. Dunne lijnen, weinig licht: het gevecht blijft het belangrijkste. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, OP } = LK, { ART, COL, SIDES, poly, path, line, fill, pop, shatter, push } = BT.d, P = OP.P, clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  /* ---------- LIJVEN ---------- maat 1, neus naar +x */
  Object.assign(COL, { vanguard: ['#ffb347', '#191106', '#ffe6bf'], leech: ['#ff8a5c', '#1b0e08', '#ffd8c7'], slinger: ['#a99aff', '#100e1f', '#e6e1ff'], icebound: ['#9fe8ff', '#0a171c', '#e8faff'], lurker: ['#93a7cf', '#0b0f18', '#e3eaf8'], breaker: ['#ff9ad5', '#1a0c15', '#ffe0f2'], eclipse: ['#7df0d8', '#081714', '#ddfff7'] });
  Object.assign(SIDES, { vanguard: 5, leech: 6, slinger: 3, icebound: 6, lurker: 4, breaker: 6, eclipse: 8 });
  const E = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); };
  /* schildplaat voorop, smal lijf erachter */
  ART.vanguard = (g, c, p) => { path(g, [.55, .62, -1.05, .5, -1.3, 0, -1.05, -.5, .55, -.62]); g.closePath(); F(g, c[1]); E(g, c[0], .11); path(g, [.75, -1.35, 1.2, -.75, 1.35, 0, 1.2, .75, .75, 1.35, .6, .75, .75, 0, .6, -.75]); g.closePath(); F(g, c[1]); E(g, c[0], .12); path(g, [1.0, -.7, 1.1, 0, 1.0, .7]); E(g, c[2], .12); g.globalAlpha = .5 + .5 * S(p * TAU) ** 2; for (let i = 0; i < 2; i++) { path(g, [-.25 - i * .4, -.28, -.05 - i * .4, 0, -.25 - i * .4, .28]); E(g, c[2], .1); } g.globalAlpha = 1; };
  /* grijper met drie klauwen rond een vat dat volloopt */
  ART.leech = (g, c, p) => { for (let i = -1; i < 2; i++) { const a = i * .75, q = .1 * S(p * TAU + i); g.save(); g.rotate(a); path(g, [.6, -.16, 1.25, -.22 - q, 1.6, .1, 1.2, .06, .6, .16]); g.closePath(); F(g, c[1]); E(g, c[0], .1); g.restore(); } poly(g, 6, .9, 0, -.15); F(g, c[1]); E(g, c[0], .12); poly(g, 6, .3 + .2 * (.5 + .5 * S(p * TAU)), 0, -.15); F(g, c[2]); };
  /* werpmes: een lange sikkel met een kern */
  ART.slinger = (g, c, p) => { path(g, [1.6, 0, .1, .5, -.9, 1.25, -.45, .3, -1.25, 0, -.45, -.3, -.9, -1.25, .1, -.5]); g.closePath(); F(g, c[1]); E(g, c[0], .12); path(g, [1.0, 0, .05, .2, -.35, 0, .05, -.2]); g.closePath(); F(g, c[2]); };
  /* zeshoek in een schil van losse schotsen */
  ART.icebound = (g, c, p) => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6, k = 1.02 + .05 * S(p * TAU + i * 2); path(g, [C(a - .4) * k, S(a - .4) * k, C(a) * (k + .45), S(a) * (k + .45), C(a + .4) * k, S(a + .4) * k, C(a) * .8, S(a) * .8]); g.closePath(); F(g, c[1]); E(g, c[0], .09); } poly(g, 6, .62, TAU / 12); F(g, c[1]); E(g, c[2], .11); poly(g, 6, .24, TAU / 12); F(g, c[2]); };
  /* plat en donker, twee lange kaken */
  ART.lurker = (g, c, p) => { const q = .14 * S(p * TAU); for (const m of [-1, 1]) { path(g, [.2, .2 * m, 1.55, (.2 + q) * m, .7, (.85 + q) * m, -.6, 1.05 * m, -1.15, .3 * m]); g.closePath(); F(g, c[1]); E(g, c[0], .11); } path(g, [-.1, 0, -.6, .3, -1.05, 0, -.6, -.3]); g.closePath(); F(g, c[2]); };

  /* stormram: een wig met twee zware kaken */
  ART.breaker = (g, c, p) => { for (const m of [-1, 1]) { path(g, [-.9, .45 * m, .2, .5 * m, .95, 1.05 * m, 1.45, .75 * m, 1.0, 1.4 * m, -.3, 1.15 * m]); g.closePath(); F(g, c[1]); E(g, c[0], .11); } path(g, [1.25, 0, .3, .6, -1.15, .5, -.8, 0, -1.15, -.5, .3, -.6]); g.closePath(); F(g, c[1]); E(g, c[0], .12); poly(g, 4, .34 + .05 * S(p * TAU), 0, .1, 0); F(g, c[2]); };
  /* achthoekige blind met lamellen die dichtdraaien */
  ART.eclipse = (g, c, p) => { poly(g, 8, 1.25, TAU / 16); F(g, c[1]); E(g, c[0], .12); const o = .5 + .16 * S(p * TAU); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + TAU / 16; g.moveTo(C(a) * 1.25, S(a) * 1.25); g.lineTo(C(a + 1.1) * o, S(a + 1.1) * o); } E(g, c[0], .08); poly(g, 8, o * .62, p * .5); F(g, c[2]); };

  /* ---------- GEBIEDEN ---------- R = bereik in pixels, z = pixels per meter, o = r.op (of een voorbeeld), s = lijndikte */
  const ring = (g, r, c, w, a) => { g.beginPath(); g.arc(0, 0, r, 0, TAU); line(g, c, w, a); };
  const MAP = OP.map = {
    grid(g, R, z, o, t, s) { for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4); path(g, [R * .98, -R * .05, R * .88, 0, R * .98, R * .05]); line(g, '#62c9f2', 1.2 * s, .5); g.restore(); } },
    cross(g, R, z, o, t, s) { const w = P.cross.w * z, a = R * .24, b = R * 1.12;
      for (const q of P.cross.roads) { g.save(); g.rotate(q); path(g, [a, -w, b, -w, b, w, a, w]); g.closePath(); fill(g, '#ffb347', .05); g.beginPath(); for (const m of [-1, 1]) { g.moveTo(a, m * w); g.lineTo(b, m * w); } line(g, '#ffb347', 1.2 * s, .42);
        g.beginPath(); const n = 6; for (let i = 0; i < n; i++) { const x = b - ((i / n + t * .035) % 1) * (b - a); g.moveTo(x + w * .3, -w * .38); g.lineTo(x - w * .1, 0); g.lineTo(x + w * .3, w * .38); } line(g, '#ffb347', 1.1 * s, .24); g.restore(); } },
    reactor(g, R, z, o, t, s) { for (const q of o.re || []) { const x = q.x * z, y = q.y * z, k = clamp(q.q / P.reactor.full), u = 3.6 * z, hot = q.t > 0;
        poly(g, 8, P.reactor.near * z, TAU / 16, x, y); g.setLineDash([4 * s, 8 * s]); line(g, '#ffe27a', 1 * s, hot ? .75 : .16 + .16 * k); g.setLineDash([]);
        if (hot) { poly(g, 8, P.reactor.r * z * (1 - q.t / P.reactor.wind), TAU / 16, x, y); line(g, '#fff3c4', 1.6 * s, .6); }
        for (let i = 0; i < 4; i++) { const a = TAU / 8 + i * TAU / 4; path(g, [x + C(a - .3) * u * 1.25, y + S(a - .3) * u * 1.25, x + C(a - .2) * u * 1.75, y + S(a - .2) * u * 1.75, x + C(a + .2) * u * 1.75, y + S(a + .2) * u * 1.75, x + C(a + .3) * u * 1.25, y + S(a + .3) * u * 1.25]); g.closePath(); fill(g, '#14120a', 1); line(g, '#ffe27a', 1.1 * s, .55); }
        poly(g, 4, u * 1.15, 0, x, y); fill(g, '#14120a', 1); line(g, '#ffe27a', 1.5 * s, .85);
        if (k > 0) { g.save(); poly(g, 4, u * .8, 0, x, y); g.clip(); g.globalAlpha = hot ? 1 : .8; g.fillStyle = hot ? '#fff3c4' : '#ffe27a'; g.fillRect(x - u, y + u * .8 - u * 1.6 * k, u * 2, u * 2); g.restore(); } } },
    storm(g, R, z, o, t, s) { const c = P.storm, a0 = R * c.from, a1 = R * c.to; ring(g, a0, '#9b8cff', 1 * s, .22);
      for (let i = 0; i < c.arms; i++) { g.save(); g.rotate((o.A || 0) + i * TAU / c.arms); path(g, [a0, -1.1 * z, a1, -2.2 * z, a1, 2.2 * z, a0, 1.1 * z]); g.closePath(); fill(g, '#9b8cff', o.ab > 0 ? .3 : .13); g.beginPath(); g.moveTo(a0, 0); g.lineTo(a1, 0); line(g, '#c9c0ff', 1.6 * s, .6);
        /* sleep achter de arm: hij draait tegen de klok in, dus de sleep ligt aan de andere kant */
        for (let j = 1; j < 4; j++) { g.beginPath(); g.arc(0, 0, a0 + (a1 - a0) * j / 4, .04, .5 - j * .06); line(g, '#9b8cff', 1.1 * s, .26); } g.restore(); } },
    frost(g, R, z, o, t, s) { const a = R * P.frost.a, b = R * P.frost.b, n = 18; g.beginPath(); g.arc(0, 0, b, 0, TAU); g.arc(0, 0, a, 0, TAU, true); fill(g, '#9fe8ff', .055);
      poly(g, n, b, 0); line(g, '#9fe8ff', 1.2 * s, .42); poly(g, n, a, 0); line(g, '#9fe8ff', 1.2 * s, .42);
      g.beginPath(); for (let i = 0; i < n; i++) { const q = i * TAU / n, m = a + (b - a) * (.38 + .24 * ((i * 7) % 5) / 4), h = q + TAU / n / 2; g.moveTo(C(q) * a, S(q) * a); g.lineTo(C(h) * m, S(h) * m); g.lineTo(C(q + TAU / n) * a, S(q + TAU / n) * a); g.moveTo(C(h) * m, S(h) * m); g.lineTo(C(q) * b, S(q) * b); } line(g, '#9fe8ff', .9 * s, .17); },
    dark(g, R, z, o, t, s) { const see = o.see ? o.see * z : R * P.dark.see, w = P.dark.w; g.beginPath(); g.arc(0, 0, R * 1.02, 0, TAU); g.arc(0, 0, see, 0, TAU, true); fill(g, '#020308', .62); ring(g, see, '#8fa3c8', 1.2 * s, .5); if (o.ae || o.ab > 0) return;
      g.save(); g.rotate(o.A || 0); g.beginPath(); g.moveTo(C(-w) * see, S(-w) * see); g.arc(0, 0, R, -w, w); g.lineTo(C(w) * see, S(w) * see); g.arc(0, 0, see, w, -w, true); fill(g, '#c9d8f5', .13); g.beginPath(); g.moveTo(C(w) * see, S(w) * see); g.lineTo(C(w) * R, S(w) * R); line(g, '#e3eaf8', 1.8 * s, .75); g.restore(); }
    ,wells(g, R, z, o, t, s) { for (const w of o.we || []) { if (w.x === undefined) continue; const x = w.x * z, y = w.y * z, q = P.wells.r * z, k = clamp(w.t / P.wells.hold), rest = w.z > 0, a = rest ? .3 : 1; g.beginPath(); g.arc(x, y, q, 0, TAU); fill(g, '#ff9ad5', .05 * a); line(g, '#ff9ad5', 1.2 * s, .45 * a);
        for (let i = 1; i < 4; i++) { const f = 1 - ((t * (rest ? 0 : .16) + i / 3) % 1); poly(g, 6, q * f, t * .2 + f * 2, x, y); line(g, '#ff9ad5', 1 * s, .34 * a * (1 - f) + .06); }
        if (k > 0) { g.beginPath(); g.arc(x, y, q * 1.08, -TAU / 4, -TAU / 4 + TAU * k); line(g, '#ffe0f2', 2 * s, .8); }
        poly(g, 6, 2.4 * z, -t * .5, x, y); fill(g, '#1a0c15', 1); line(g, '#ff9ad5', 1.6 * s, .85 * a); } },
    lens(g, R, z, o, t, s) { const q = R * P.lens.r * (o.ab > 0 ? 1.7 : 1); ring(g, R * P.lens.f, '#7df0d8', 1 * s, .14); (o.le || []).forEach((l, i) => { if (l.x === undefined) return; const x = l.x * z, y = l.y * z, off = l.z > 0, A = Math.atan2(y, x); if (!off) { g.beginPath(); g.arc(x, y, q, 0, TAU); fill(g, '#7df0d8', .1); }
        g.beginPath(); g.arc(x, y, q, 0, TAU); line(g, '#7df0d8', (off ? 1 : 1.8) * s, off ? .25 : .75); poly(g, 12, q * 1.12, A, x, y); line(g, '#7df0d8', 1 * s, off ? .12 : .3);
        if (!off) { g.beginPath(); for (const m of [-1, 1]) { g.moveTo(x + C(A + m * 1.9) * q * .72, y + S(A + m * 1.9) * q * .72); g.arc(x, y, q * .72, A + m * 1.9, A + m * 1.2, m > 0); } line(g, '#ddfff7', 1.4 * s, .5); } }); }
  };
  /* klein kaartje voor het keuzescherm */
  OP.sample = id => { const d = P.reactor.f * 60; return id === 'reactor' ? { re: [0, 1, 2, 3].map(i => ({ q: [7, 2, 5, 9][i], t: 0, x: C(TAU / 8 + i * TAU / 4) * d, y: S(TAU / 8 + i * TAU / 4) * d })) } : id === 'wells' ? { we: [{ x: 30, y: 17, t: 3, z: 0 }, { x: -30, y: -17, t: 0, z: 0 }] } : id === 'lens' ? { le: [0, 1, 2].map(i => ({ x: C(.6 + i * TAU / 3) * 33, y: S(.6 + i * TAU / 3) * 33, z: 0 })) } : { A: 5.4 }; };
  let was = {};
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { if (f) f(view, g, z, R, t, dt); const r = G.run; if (!r || !r.op || r.trial || LK.ui && LK.ui.scr && LK.ui.scr !== 'battle') return; const m = r.op.a !== 'grid' && MAP[r.op.a];
    /* Expedition: het nieuwe gebied schuift vanaf de rand naar binnen over het oude heen */
    if (was.r !== r) was = { r, a: r.op.a, t: 9 }; else if (was.a !== r.op.a) { if (LKUI.sector) LKUI.sector(OP.A[r.op.a]); was = { r, a: r.op.a, t: 0 }; } was.t += dt; const k = clamp(was.t / 1.4);
    if (k < 1) { ring(g, R * 1.12 * (1 - k), OP.A[r.op.a].c, 2.4, .8 * (1 - k * .6)); }
    if (!m) return; g.save(); g.lineJoin = 'miter'; if (k < 1) { g.beginPath(); g.rect(-R * 3, -R * 3, R * 6, R * 6); g.arc(0, 0, R * 1.12 * (1 - k), 0, TAU, true); g.clip(); } m(g, R, z, r.op, t, 1); g.globalAlpha = 1; g.restore(); }; }

  /* ---------- MOMENTEN ---------- */
  const at = (f, r, n, c, l = .35, w = 1.6) => pop({ k: 'ring', x: f.x, y: f.y, r, n, c, l, w });
  let lastCut = 0;
  const event = (f, now) => {
    if (f.k === 'blast') { pop({ k: 'burst', x: f.x, y: f.y, r: f.r, c: '#ffe27a', l: .5 }); at(f, f.r, 8, '#fff3c4', .55, 2); push(f.x, f.y, 1.6, '#ffe27a', 80); }
    else if (f.k === 'chain') pop({ k: 'spark', x: f.x, y: f.y, x2: f.x2, y2: f.y2, l: .22 });
    else if (f.k === 'cut') { if (now - lastCut > .12) { lastCut = now; at(f, 4.5, 3, '#c9c0ff', .25); } }
    else if (f.k === 'shell') at(f, 5, 6, '#9fe8ff', .3);
    else if (f.k === 'found') at(f, f.r + 3, 4, '#e3eaf8', .4);
    else if (f.k === 'fling') { at(f, f.r * 1.5, 6, '#ff9ad5', .5, 2); push(f.x, f.y, 1.2, '#ff9ad5', 60); }
    else if (f.k === 'break') { shatter(f.x, f.y, 'icebound', 3, 9, 26, .4); at(f, 14, 6, '#c4f2ff', .5, 2); }
    else if (OP.show) OP.show(f, now, at);
  };
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { if (view.w && r && r.s) for (const o of OP.fx.splice(0)) event(o, time);
    f(view, r, time, dt, speed);
    /* Leech: een lijn van de reactor naar het vat, zodat je ziet waar de lading heen gaat */
    if (view.w && r && r.op && r.op.re && r.s) { const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range; for (const e of r.e) if (e.on && !e.dead && e.to) { g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.beginPath(); g.moveTo(e.to.x * z, e.to.y * z); g.lineTo(e.x * z, e.y * z); g.setLineDash([5, 5]); g.lineDashOffset = -time * 30; line(g, '#ff8a5c', 2, .85); g.restore(); g.globalAlpha = 1; } }
  }; }
})();
