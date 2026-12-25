/* VECTOR BASTION - beeld bij later-enemies.js. Laden na battle-draw.js. Alleen rechte lijnen en veelhoeken.
   Maat 1, neus naar +x. Elke soort heeft een eigen omtrek, zodat je hem ook zonder kleur herkent. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, S4 = TAU / 8, { G, D, BT, LE } = LK, { ART, SIDES, TELL, COL, poly, path, line, fill, neon, E, F, push, shake, shatter, pop } = BT.d;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, shape = (g, c, p, w = .13) => { path(g, p); g.closePath(); F(g, c[1]); E(g, c[0], w); };
  const body = (g, c, n, r, a = 0, x = 0, y = 0, w = .13) => { poly(g, n, r, a, x, y); F(g, c[1]); E(g, c[0], w); }, dot = (g, c, n, r, a = 0, x = 0, y = 0) => { poly(g, n, r, a, x, y); F(g, c); };
  const tint = (h, k, to) => '#' + [1, 3, 5].map((i, j) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k) + to[j] * k).toString(16).padStart(2, '0')).join('');
  for (const k of [...LE.ORDER, 'remnant', 'turret']) { const c = D.EN[k].col; COL[k] = [c, tint(c, .91, [6, 7, 12]), tint(c, .68, [255, 255, 255])]; }
  COL.paragon = ['#ffffff', '#10131c', '#ffd98a'];

  Object.assign(ART, {
    /* dunne pijl met ver naar achteren staande vleugels */
    strafer(g, c, p) { shape(g, c, [1.6, 0, .2, .26, -.75, 1.25, -.55, .3, -1.05, 0, -.55, -.3, -.75, -1.25, .2, -.26]); path(g, [.75, 0, -.2, .15, -.2, -.15]); g.closePath(); F(g, c[2]); g.globalAlpha = .35 + .5 * p; path(g, [-1.15, .22, -1.55 - .3 * p, 0, -1.15, -.22]); E(g, c[2], .12); g.globalAlpha = 1; },
    /* driehoek van driehoeken */
    fractal(g, c) { body(g, c, 3, 1.45); for (let i = 0; i < 3; i++) { const a = i * TAU / 3; poly(g, 3, .7, 0, C(a) * .72, S(a) * .72); E(g, c[0], .09); dot(g, c[2], 3, .3, 0, C(a) * .72, S(a) * .72); } dot(g, c[1], 3, .66, Math.PI); poly(g, 3, .7, Math.PI); E(g, c[0], .09); },
    /* open klem met kern */
    siphon(g, c, p) { for (const m of [-1, 1]) shape(g, c, [1.45, .22 * m, .85, .95 * m, -.45, 1.1 * m, -1.05, .5 * m, -.6, .42 * m, -.2, .62 * m, .6, .5 * m]); body(g, c, 5, .42 + .07 * S(p * TAU), 0, -.25); dot(g, c[2], 5, .2, 0, -.25); },
    /* wagon: blok met koppeling */
    convoy(g, c) { shape(g, c, [1.15, -.55, 1.15, .55, .75, .85, -.95, .85, -.95, -.85, .75, -.85], .15); g.beginPath(); for (const x of [-.45, .15]) { g.moveTo(x, -.8); g.lineTo(x, .8); } E(g, c[0], .09); dot(g, c[2], 4, .28, 0, .7); },
    /* kern; de ring met opening wordt los getekend omdat hij draait */
    gyre(g, c) { body(g, c, 4, .78, 0); poly(g, 4, .46, S4); E(g, c[0], .09); dot(g, c[2], 4, .24); },
    /* lange loop op een smal onderstel */
    longshot(g, c, p) { shape(g, c, [2, -.14, 2, .14, .3, .2, .3, -.2], .1); shape(g, c, [.55, 0, -.1, .75, -1.1, .95, -.7, 0, -1.1, -.95, -.1, -.75]); poly(g, 4, .3, 0, -.1); F(g, c[2]); g.beginPath(); g.moveTo(1.55, -.32); g.lineTo(1.55, .32); E(g, c[0], .12); },
    /* drie pijlen achter elkaar: sneller */
    marshal(g, c, p) { body(g, c, 6, 1.15, TAU / 12); for (let i = 0; i < 3; i++) { const x = -.55 + i * .42; g.globalAlpha = .45 + .55 * clamp(1 - Math.abs(p * 3.4 - i - .4)); path(g, [x, -.5, x + .36, 0, x, .5]); E(g, c[2], .17); } g.globalAlpha = 1; },
    /* brede spiegel voorop */
    reflector(g, c) { shape(g, c, [.35, -1.35, .8, -.7, .95, 0, .8, .7, .35, 1.35, .1, .6, -.95, .45, -.95, -.45, .1, -.6]); path(g, [.42, -1.05, .62, -.5, .7, 0, .62, .5, .42, 1.05]); E(g, c[2], .16); dot(g, c[0], 4, .22, 0, -.45); },
    /* halve schakel */
    tether(g, c) { body(g, c, 4, 1.15, 0); poly(g, 4, .72, 0); F(g, '#07080d'); E(g, c[0], .1); g.beginPath(); g.moveTo(0, -1.45); g.lineTo(0, -.6); g.moveTo(0, .6); g.lineTo(0, 1.45); E(g, c[2], .16); dot(g, c[2], 4, .26); },
    /* achthoek met kruis; de teller loopt er los omheen */
    detonator(g, c, p) { body(g, c, 8, 1.05, TAU / 16, 0, 0, .16); g.beginPath(); for (let i = 0; i < 4; i++) { const a = S4 + i * TAU / 4; g.moveTo(C(a) * .4, S(a) * .4); g.lineTo(C(a) * .9, S(a) * .9); } E(g, c[0], .12); dot(g, c[2], 4, .3 + .08 * S(p * TAU), S4); },
    /* boor: kegel met treden */
    borer(g, c, p) { shape(g, c, [1.75, 0, .2, .7, -.35, .7, -.35, -.7, .2, -.7]); shape(g, c, [-.35, .95, -1.05, .95, -1.05, -.95, -.35, -.95]); g.beginPath(); for (let i = 0; i < 3; i++) { const x = .1 + ((i / 3 + p / 3) % 1) * 1.3, h = .7 * (1.75 - x) / 1.55; g.moveTo(x - .14, -h); g.lineTo(x + .1, h); } E(g, c[2], .11); },
    /* ruit met sluier van losse ruiten */
    shroud(g, c, p) { for (let i = 2; i > 0; i--) { g.globalAlpha = .28 * i; poly(g, 4, .95 + i * .28 + .08 * S(p * TAU + i), 0); E(g, c[0], .09); } g.globalAlpha = 1; body(g, c, 4, .95); path(g, [.45, 0, 0, .3, -.45, 0, 0, -.3]); g.closePath(); F(g, c[2]); },
    /* vier losse scherven rond een kern */
    revenant(g, c, p) { for (let i = 0; i < 4; i++) { const a = i * TAU / 4, o = .16 + .06 * S(p * TAU), x = C(a) * o, y = S(a) * o; path(g, [x + C(a) * 1.2, y + S(a) * 1.2, x + C(a + .75) * .85, y + S(a + .75) * .85, x + C(a) * .3, y + S(a) * .3, x + C(a - .75) * .85, y + S(a - .75) * .85]); g.closePath(); F(g, c[1]); E(g, c[0], .12); } dot(g, c[2], 4, .24, S4); },
    remnant(g, c, p) { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + p * TAU / 4; body(g, c, 3, .4, a * 2, C(a) * 1.05, S(a) * 1.05, .11); } dot(g, c[2], 4, .25, S4); },
    /* sluitsteen: trapezium met inzet */
    keystone(g, c) { shape(g, c, [1.05, -1.2, 1.05, 1.2, -1.05, .72, -1.05, -.72], .17); path(g, [.6, -.68, .6, .68, -.6, .42, -.6, -.42]); g.closePath(); E(g, c[0], .1); dot(g, c[2], 4, .3); },
    /* rond kruis met doorgestreepte kern */
    nullifier(g, c, p) { shape(g, c, [1.25, -.38, 1.25, .38, .38, .38, .38, 1.25, -.38, 1.25, -.38, .38, -1.25, .38, -1.25, -.38, -.38, -.38, -.38, -1.25, .38, -1.25, .38, -.38]); poly(g, 4, .4 + .1 * S(p * TAU), S4); F(g, '#07080d'); E(g, c[2], .12); g.beginPath(); g.moveTo(-.24, -.24); g.lineTo(.24, .24); E(g, c[2], .12); },
    /* poort: twee pilaren met balk */
    gatekeeper(g, c, p) { for (const m of [-1, 1]) shape(g, c, [.9, .62 * m, .9, 1.2 * m, -.9, 1.2 * m, -.9, .62 * m]); shape(g, c, [-.9, -.62, -.9, .62, -.5, .62, -.5, -.62], .1); poly(g, 4, .34, p * TAU / 4, .25); E(g, c[2], .12); dot(g, c[2], 4, .14, 0, .25); },
    /* blok met dikke platen voorop */
    juggernaut(g, c) { shape(g, c, [.7, -1.05, 1.15, -.55, 1.15, .55, .7, 1.05, -.9, 1.05, -1.2, .7, -1.2, -.7, -.9, -1.05], .13); g.beginPath(); for (const x of [.45, .05, -.35]) { g.moveTo(x, -1); g.lineTo(x + .3, 0); g.lineTo(x, 1); } E(g, c[0], .1); dot(g, c[2], 6, .28, 0, -.75); },
    /* knoop van de ring */
    cordon(g, c, p) { body(g, c, 6, 1.05); for (const m of [-1, 1]) { path(g, [-.25, 1.1 * m, 0, 1.5 * m, .25, 1.1 * m]); E(g, c[2], .13); } dot(g, c[2], 3, .42 + .06 * S(p * TAU)); },
    /* passer en raster */
    architect(g, c) { body(g, c, 4, 1.45, S4); g.beginPath(); for (const o of [-.34, .34]) { g.moveTo(o, -1); g.lineTo(o, 1); g.moveTo(-1, o); g.lineTo(1, o); } E(g, c[0], .07); path(g, [.75, 0, -.55, .62, -.2, 0, -.55, -.62]); g.closePath(); F(g, c[2]); },
    turret(g, c) { body(g, c, 4, 1.25, S4); shape(g, c, [1.6, -.2, 1.6, .2, 0, .2, 0, -.2], .12); dot(g, c[2], 4, .36, 0); },
    /* ster van twee driehoeken; de vormen krijgen er losse delen bij */
    paragon(g, c, p) { body(g, c, 3, 1.35, 0); poly(g, 3, 1.35, Math.PI); F(g, c[1]); E(g, c[0], .11); poly(g, 3, 1.35, 0); E(g, c[0], .11); poly(g, 6, .62, TAU / 12); E(g, c[2], .11); dot(g, c[2], 6, .28 + .06 * S(p * TAU)); }
  });
  Object.assign(SIDES, { strafer: 3, fractal: 3, siphon: 5, convoy: 4, gyre: 4, longshot: 4, marshal: 6, reflector: 5, tether: 4, detonator: 8, borer: 3, shroud: 4, revenant: 4, remnant: 4, keystone: 4, nullifier: 8, gatekeeper: 4, juggernaut: 8, cordon: 6, architect: 4, turret: 4, paragon: 6 });

  const seg = (g, x, y, X, Y) => { g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); };
  Object.assign(TELL, {
    /* straal: vierkantjes lopen van de toren naar de Siphon */
    siphon(g, e, x, y, r, z, t) { if (!e.on) return; const o = 9 * z, X = e.c * o, Y = e.s * o; for (const s of [-1, 1]) { seg(g, X, Y, x - e.s * r * .5 * s, y + e.c * r * .5 * s); line(g, '#ff5fa8', 1.2, .55); } for (let i = 0; i < 4; i++) { const k = (t * 1.3 + i / 4) % 1; poly(g, 4, 3.2, t * 4, X + (x - X) * k, Y + (y - Y) * k); fill(g, '#ffd1e6', .9); } },
    /* koppeling naar de vorige wagen */
    convoy(g, e, x, y, r, z) { const m = links.get(e.gid + '/' + (e.no - 1)); if (m) { seg(g, x, y, m.x * z, m.y * z); line(g, '#ffc24d', 1.6, .55); } if (e.last) { poly(g, 4, r * 1.55, S4, x, y); line(g, '#ffe6b0', 1.6, .9); } },
    gyre(g, e, x, y, r, z, t) { const a = (e.g || 0) + e.a + Math.PI, n = 12, R = r * 1.6; g.beginPath(); for (let i = 2; i <= n - 2; i++) { const q = a + i / n * TAU; g[i > 2 ? 'lineTo' : 'moveTo'](x + C(q) * R, y + S(q) * R); } neon(g, '#9b8cff', e.open ? 1.1 : 2.2, e.open ? .6 : 1); },
    longshot(g, e, x, y, r, z) { if (!(e.aim > 0)) return; const k = e.aim, w = (1 - k) * r * 1.5; for (const s of [-1, 1]) { seg(g, x - e.s * w * s, y + e.c * w * s, e.c * 9 * z, e.s * 9 * z); line(g, '#ff4f4f', .8 + 1.4 * k, .25 + .6 * k); } poly(g, 4, r * (2.4 - k), k * 2, x, y); line(g, '#ffd0d0', 1.3, k); },
    marshal(g, e, x, y, r, z, t) { const k = (t * .8) % 1; poly(g, 6, 22 * z * k, 0, x, y); line(g, '#ffe95c', 1.4, .4 * (1 - k)); },
    reflector(g, e, x, y, r, z) { if (e.fl > (G.run ? G.run.t : 0)) { seg(g, x - e.c * r - e.s * r * 1.5, y - e.s * r + e.c * r * 1.5, x - e.c * r + e.s * r * 1.5, y - e.s * r - e.c * r * 1.5); line(g, '#ffffff', 3, .95); } },
    tether(g, e, x, y, r, z, t) { const m = e.mate; if (m && !m.dead && !e.wait && e.id < m.id) { seg(g, x, y, m.x * z, m.y * z); g.setLineDash([9, 6]); g.lineDashOffset = -t * 30; line(g, '#4dd2a0', 2, .75); g.setLineDash([]); } if (e.wait) { const X = C(e.wait.a) * e.wait.d * z, Y = S(e.wait.a) * e.wait.d * z, k = 1 - e.wait.t / 4; seg(g, x, y, x + (X - x) * k, y + (Y - y) * k); line(g, '#4dd2a0', 1.6, .8); poly(g, 4, r * 1.3, 0, X, Y); g.setLineDash([4, 5]); line(g, '#4dd2a0', 1.4, .3 + .6 * k); g.setLineDash([]); } },
    /* negen streepjes: elke seconde gaat er een uit */
    detonator(g, e, x, y, r, z, t) { const l = e.left === undefined ? 1 : e.left, n = Math.ceil(l * 9); g.beginPath(); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / 9 * TAU; g.moveTo(x + C(a) * r * 1.5, y + S(a) * r * 1.5); g.lineTo(x + C(a) * r * 2, y + S(a) * r * 2); } line(g, n < 4 && (t * 5 % 1) < .5 ? '#ffffff' : '#ff7a2e', 2.6, .95); },
    borer(g, e, x, y, r, z, t) { if (e.n) { g.beginPath(); for (let i = 0; i < 3; i++) { const k = (t * 3 + i / 3) % 1, a = e.a + Math.PI + (i - 1) * .9; g.moveTo(x - e.c * r * 1.4 - C(a) * r * k, y - e.s * r * 1.4 - S(a) * r * k); g.lineTo(x - e.c * r * 1.4 - C(a) * r * (k + .5), y - e.s * r * 1.4 - S(a) * r * (k + .5)); } line(g, '#ffe0b8', 1.6, .8); } },
    shroud(g, e, x, y, r, z, t) { poly(g, 8, 20 * z, t * .25, x, y); if (e.on) fill(g, '#8f9bd6', .055); line(g, '#8f9bd6', 1.2, e.on ? .6 : .15); },
    remnant(g, e, x, y, r, z) { const k = clamp(e.q / 3.5); poly(g, 4, r * (3 - 1.8 * k), k * 3, x, y); line(g, '#c8ff5c', 1.3, .3 + .6 * k); },
    keystone(g, e, x, y, r, z) { const t = G.run ? G.run.t : 0; for (const o of G.run.e) if (o.kl > t && !o.dead) { seg(g, x, y, o.x * z, o.y * z); line(g, '#5fa8ff', 1.6, .8); } poly(g, 8, 24 * z, S4 / 2, x, y); line(g, '#5fa8ff', 1, .18); },
    gatekeeper(g, e, x, y, r, z, t) { const q = e.gate; if (!q) return; for (const [X, Y, R] of [[x, y, r * 1.9], [q.x * z, q.y * z, 7 * z]]) for (let i = 0; i < 2; i++) { poly(g, 4, R * (1 - .35 * i), (i ? -1 : 1) * t * 1.2, X, Y); line(g, i ? '#d8f7ff' : '#5ce0ff', 1.7, .8); } seg(g, x, y, q.x * z, q.y * z); g.setLineDash([3, 9]); line(g, '#5ce0ff', 1, .4); g.setLineDash([]); },
    juggernaut(g, e, x, y, r, z) { const n = Math.min(12, e.sh); if (n > 0) { g.beginPath(); for (let i = 0; i < n; i++) { const a = e.a + Math.PI + (i - (n - 1) / 2) * .24; g.moveTo(x + C(a - .1) * r * 1.45, y + S(a - .1) * r * 1.45); g.lineTo(x + C(a + .1) * r * 1.45, y + S(a + .1) * r * 1.45); } line(g, '#ffd2c8', 4, .95); } if (e.gr > 1.6) { g.beginPath(); for (let i = -1; i <= 1; i++) { g.moveTo(x + e.c * r * 1.3 - e.s * i * r * .6, y + e.s * r * 1.3 + e.c * i * r * .6); g.lineTo(x + e.c * r * (1.3 + .5 * e.gr) - e.s * i * r * .6, y + e.s * r * (1.3 + .5 * e.gr) + e.c * i * r * .6); } line(g, '#ff6b57', 2, .7); } },
    cordon(g, e, x, y, r, z, t) { let m = null; for (let i = 1; i < 8 && !m; i++) m = links.get(e.gid + '/' + (e.no + i) % 8); if (m && m !== e && e.ring >= 3) { seg(g, x, y, m.x * z, m.y * z); const k = clamp((e.q || 0) / 2.6); line(g, '#ff8ae2', 1 + 1.6 * k, .35 + .5 * k); } },
    turret(g, e, x, y, r, z) { if (e.age < .6) { poly(g, 4, r * (3 - 2 * e.age / .6), S4, x, y); line(g, '#f0c987', 1.6, 1 - e.age / .6); } },
    paragon(g, e, x, y, r, z, t) { const f = e.form || 0; if (f === 0) for (let i = 0; i < 6; i++) { const a = t * 1.4 + i * TAU / 6; poly(g, 3, r * .26, a, x + C(a) * r * 1.8, y + S(a) * r * 1.8); fill(g, '#ffd98a', .95); } else if (f === 1) { const a = (e.g || 0) + e.a + Math.PI; g.beginPath(); for (let i = 3; i <= 9; i++) { const q = a + i / 12 * TAU; g[i > 3 ? 'lineTo' : 'moveTo'](x + C(q) * r * 1.7, y + S(q) * r * 1.7); } neon(g, '#ffd98a', 2.4, 1); } else { const k = e.st ? 1 : clamp(e.q / 1.2); for (const s of [-1, 1]) { seg(g, x - e.s * r * s, y + e.c * r * s, e.c * 14 * z, e.s * 14 * z); line(g, '#ff5a5a', 1.2 + 2 * k, .3 + .6 * k); } } }
  });
  /* rang: gele hoeken om de vijand, een streepje per rang boven II */
  const rank = (g, e, z) => { const x = e.x * z, y = e.y * z, q = Math.max(8, e.sz * z) * 1.75, l = q * .42, n = Math.min(5, e.rk - 1); g.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(x + a * q, y + b * (q - l)); g.lineTo(x + a * q, y + b * q); g.lineTo(x + a * (q - l), y + b * q); } for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * 6; g.moveTo(X, y + q + 3); g.lineTo(X, y + q + 8); } line(g, '#ffd166', 1.8, .95); };

  const links = new Map();
  const event = (f, z) => {
    if (f.k === 'pop') pop({ ...f, k: f.p, p: undefined });
    else if (f.k === 'push') { push(f.x, f.y, f.p, f.c, f.r); shake(f.s || .1); }
    else if (f.k === 'beam') { pop({ k: 'shotline', x: f.x, y: f.y, c: f.c, l: .28 }); push(0, 0, 1.6, f.c, 50); shake(.35); }
    else if (f.k === 'plate') { shatter(f.x, f.y, 'juggernaut', 2.4, 3, 34, 1); }
    else if (f.k === 'scar' && BT.scar) BT.scar(f.x, f.y, f.r, 'crater');
  };
  BT.d.POP.shotline = (g, f, k, z) => { seg(g, f.x * z, f.y * z, 0, 0); neon(g, f.c, 3 * (1 - k), 1 - k); };
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => {
    if (!view.w || !r || !r.s) return f(view, r, time, dt, speed); links.clear(); let any = 0; for (const e of r.e) { if (e.gid && !e.dead && !e.dk) links.set(e.gid + '/' + e.no, e); if (e.rk > 1) any = 1; }
    const z = Math.min(view.w, view.h) * .43 / r.s.range; for (const q of LE.fx.splice(0)) event(q, z); f(view, r, time, dt, speed);
    if (any) { const g = view.g; g.setTransform(view.d, 0, 0, view.d, 0, 0); g.save(); g.translate(view.w / 2, view.h / 2); for (const e of r.e) if (e.rk > 1 && !e.dead && !e.dk) rank(g, e, z); g.restore(); }
  }; }
})();
