/* VECTOR BASTION - beeld en gevoel bij battle.js. Laden na field.js, neon.js en weapon-cards-draw.js.
   Aanroep, elk beeld als laatste:  LKUI.drawBattle(view, r, time, dt, speed)
   Tekent alleen. Haakt zelf in op G.fx, dus roep hem aan nadat het spel G.fx heeft gezet.
   Alles is opgebouwd uit rechte lijnen en veelhoeken. Bij hoge snelheid worden effecten samengevoegd. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, D, BT } = LK, COL = LKUI.enemyColors;
  const rnd = (i, s = 0) => { const v = S(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const poly = (g, n, r, a = 0, x = 0, y = 0) => { g.beginPath(); for (let i = 0; i < n; i++) { const q = a + i / n * TAU; g[i ? 'lineTo' : 'moveTo'](x + C(q) * r, y + S(q) * r); } g.closePath(); };
  const path = (g, p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); };
  const line = (g, c, w, a = 1) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, fill = (g, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.fill(); };
  const neon = (g, c, w, a = 1) => { line(g, c, w * 4, .16 * a); line(g, c, w * 1.6, .7 * a); line(g, '#ffffff', w * .6, .6 * a); };
  const S4 = TAU / 8;

  /* ---------- NIEUWE VIJANDEN ---------- maat 1, neus naar +x, zelfde lijnstijl als field.js */
  Object.assign(COL, { charger: ['#ff9d42', '#170f08', '#ffe0bd'], volatile: ['#ff5a3c', '#1a0c08', '#ffd0a0'], raider: ['#58d6e8', '#081518', '#d2f6fb'], carrier: ['#d08cff', '#130c1a', '#eed8ff'], blinker: ['#f07ad8', '#180c16', '#fbd6f3'], warden: ['#7fb2ff', '#0a111c', '#d9e7ff'], disruptor: ['#e8e14f', '#16150a', '#faf7c4'], swarm: ['#ff7d95', '#190b0f', '#ffd9e0'], sw_arm: ['#9fb8d8', '#141c28', '#eef5ff'], sw_bomb: ['#ff9d2e', '#241203', '#fff0c0'], sw_lead: ['#ffd166', '#1f1806', '#ffffff'] });
  const E = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w * .6; g.stroke(); }, F = (g, c) => { g.fillStyle = c; g.fill(); };
  const ART = {
    charger(g, c, p) { path(g, [1.45, 0, .1, .95, -.95, .95, -.4, 0, -.95, -.95, .1, -.95]); g.closePath(); F(g, c[1]); E(g, c[0], .15); path(g, [.75, 0, -.05, .5, .15, 0, -.05, -.5]); g.closePath(); F(g, c[2]); g.globalAlpha = .4 + .5 * p; path(g, [-1.2, .6, -.75, 0, -1.2, -.6]); E(g, c[0], .13); g.globalAlpha = 1; },
    volatile(g, c, p) { g.beginPath(); for (let i = 0; i < 16; i++) { const q = i / 16 * TAU, r = i % 2 ? .82 : 1.28; g[i ? 'lineTo' : 'moveTo'](C(q) * r, S(q) * r); } g.closePath(); F(g, c[1]); E(g, c[0], .13); const k = .38 + .16 * S(p * TAU); poly(g, 4, k, S4); F(g, c[2]); poly(g, 4, .66, S4); E(g, c[0], .08); },
    raider(g, c) { path(g, [1.25, 0, 0, .62, -.5, 1.25, -.9, .5, -.55, 0, -.9, -.5, -.5, -1.25, 0, -.62]); g.closePath(); F(g, c[1]); E(g, c[0], .13); poly(g, 4, .3); F(g, c[2]); },
    carrier(g, c, p) { path(g, [1.2, -.5, 1.2, .5, .5, 1.15, -.9, 1.15, -1.2, .7, -1.2, -.7, -.9, -1.15, .5, -1.15]); g.closePath(); F(g, c[1]); E(g, c[0], .1); for (const m of [-1, 1]) { path(g, [.35, .35 * m, -.75, .35 * m, -.75, .8 * m, .15, .8 * m]); g.closePath(); E(g, c[0], .08); poly(g, 3, .17, 0, -.45 + p * .6, .57 * m); F(g, c[2]); } poly(g, 6, .22, 0, .72); F(g, c[2]); },
    blinker(g, c, p) { for (let i = 0; i < 2; i++) { g.globalAlpha = i ? 1 : .35; const o = i ? .12 : -.35 - .15 * S(p * TAU); path(g, [1.1 + o, 0, o, .95, -.9 + o, 0, o, -.95]); g.closePath(); F(g, c[1]); E(g, c[0], .13); } path(g, [.6, 0, .12, .4, -.35, 0, .12, -.4]); g.closePath(); F(g, c[2]); },
    warden(g, c, p) { poly(g, 6, 1.02, TAU / 12); F(g, c[1]); E(g, c[0], .13); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + p * TAU / 3; path(g, [C(a - .42) * 1.4, S(a - .42) * 1.4, C(a) * 1.5, S(a) * 1.5, C(a + .42) * 1.4, S(a + .42) * 1.4]); E(g, c[2], .15); } poly(g, 6, .46, TAU / 12); E(g, c[0], .1); poly(g, 6, .2, TAU / 12); F(g, c[2]); },
    disruptor(g, c, p) { for (const m of [-1, 1]) { path(g, [1.25, .28 * m, .35, .42 * m, -.3, 1.15 * m, -.95, .8 * m, -.6, .12 * m]); g.closePath(); F(g, c[1]); E(g, c[0], .13); } poly(g, 4, .34 + .08 * S(p * TAU), 0, .1); F(g, c[2]); },
    sw_arm(g, c) { path(g, [1.25, 0, -.8, .95, -.35, 0, -.8, -.95]); g.closePath(); F(g, c[1]); E(g, c[0], .18); path(g, [1.5, .1, .1, .95]); E(g, c[2], .3); path(g, [1.5, -.1, .1, -.95]); E(g, c[2], .3); },
    sw_bomb(g, c, p) { path(g, [-.55, .5, -1.15, 1.05, -.95, .2]); g.closePath(); F(g, c[0]); path(g, [-.55, -.5, -1.15, -1.05, -.95, -.2]); g.closePath(); F(g, c[0]); poly(g, 8, .92, 0, 0); F(g, c[1]); E(g, c[0], .2); poly(g, 8, .38 + .14 * S(p * TAU), 0, 0); F(g, c[2]); },
    sw_lead(g, c, p) { path(g, [1.45, 0, .1, .5, -.5, 1.25, -.75, .45, -.45, 0, -.75, -.45, -.5, -1.25, .1, -.5]); g.closePath(); F(g, c[1]); E(g, c[0], .16); path(g, [-.95, .75, -1.35, 0, -.95, -.75]); E(g, c[0], .12); poly(g, 4, .3 + .05 * S(p * TAU), 0, .3); F(g, c[2]); },
    swarm(g, c) { path(g, [1.3, 0, -.85, .95, -.35, 0, -.85, -.95]); g.closePath(); F(g, c[1]); E(g, c[0], .26); }
  };
  { const f = LKUI.drawEnemy; LKUI.drawEnemy = (g, type, x, y, r, angle = 0, phase = 0, glow = 0) => { const a = ART[type]; if (!a) return f(g, type, x, y, r, angle, phase, glow); const c = COL[type]; g.save(); g.translate(x, y); g.rotate(angle); g.scale(r, r); g.lineJoin = 'miter'; if (glow) { g.save(); g.shadowColor = c[0]; g.shadowBlur = glow; a(g, c, phase); g.restore(); } a(g, c, phase); g.restore(); }; }
  const SIDES = { fast: 3, tank: 6, ranged: 5, shield: 6, heal: 8, eater: 7, boss: 8, titan: 6, charger: 5, volatile: 8, carrier: 8, warden: 6, swarm: 3, sw_arm: 3, sw_bomb: 8, sw_lead: 4 };

  /* ---------- STAND ---------- */
  let V, on = null, spd = 1, now = 0, trauma = 0, slowT = 0, streak = 0, streakT = 0, flash = 0, fireT = 9, fireG = 0, fireA = 0, low = 0;
  /* uitleg bij een melding drie keer, daarna alleen de naam; getallen en aankondigingen blijven */
  const hint = f => { if (!f.s || /\d|next wave/i.test(f.s)) return; const z = G.S.hints || (G.S.hints = {}), k = f.t + '|' + f.s; if (z[k] >= 3) f.s = ''; else z[k] = (z[k] || 0) + 1; };
  let lastDraw = 0; const shards = [], waves = [], marks = [], nums = new Map(), pops = [], notes = [], warns = [], seen = new WeakMap(), calm = LKUI.calm, K = LKUI.CALM; let waveT = 0, shakeT = 0, flashT = 0;
  const reset = () => { for (const l of [shards, waves, marks, pops, notes, warns, bar.fx]) l.length = 0; nums.clear(); trauma = slowT = streak = flash = low = 0; bar.id = 0; };
  /* schokken en golven alleen bij iets groots, en nooit vlak achter elkaar: op hoge snelheid komt alles tien keer zo vaak */
  const shake = v => { if (v < (calm.fast ? .5 : .12) || (now - shakeT < K.shake && now > shakeT && v < .8)) return; shakeT = now; trauma = Math.min(.8, Math.max(trauma, v)); };
  const bright = () => { if (now - flashT > 3 || now < flashT) { flash = 1; flashT = now; } };
  const push = (x, y, power, c, r = 60) => { if (power < (calm.fast ? 1.5 : 1) || (now - waveT < K.wave && now > waveT && power < 2.4)) return; waveT = now; if (waves.length > 2) waves.shift(); waves.push({ x, y, p: power, c, r, t: 0 }); };
  /* de omtrek breekt in stukken: elke zijde vliegt als losse lijn weg, van de toren af */
  function shatter(x, y, type, r, n, v, out) {
    const c = COL[type] || COL.basic, k = SIDES[type] || 4, L = 2 * r * S(Math.PI / k); let m = Math.min(n, calm.n('shards') - shards.length); const a0 = Math.atan2(y, x);
    for (let i = 0; i < m; i++) { const q = i < k ? (i + .5) / k * TAU : Math.random() * TAU, s = v * (.5 + Math.random() * .8); shards.push({ x: x + C(q) * r * .7, y: y + S(q) * r * .7, vx: C(q) * s + C(a0) * v * out, vy: S(q) * s + S(a0) * v * out, a: q + Math.PI / 2, w: (Math.random() - .5) * 14, l: i < k ? L : r * (.25 + Math.random() * .4), t: 0, e: .35 + Math.random() * .45, c: c[i % 6 ? 0 : 2], k: i >= k && i % 2 }); }
  }
  const P0 = v => +(v * 100).toFixed(1) + '%', X0 = v => 'x' + (v < 100 ? +v.toFixed(1) : G.fmt(v)), S0 = v => +v.toFixed(1) + 's';
  BT.uwText = id => { const v = i => G.uwVal(id, i), t = () => S0(v(1) * (G.run && G.run.s ? G.run.s.M.uwT : 1)); return ({ chain: () => `${P0(v(1))} chance per shot`, missile: () => `${v(1)} missiles, ${X0(v(0))} damage`, wave: () => `${X0(v(0))} damage to all`, gold: () => `Kills pay ${X0(v(0))} for ${t()}`, chrono: () => `Slows ${P0(v(0))} for ${t()}`, poison: () => `${X0(v(0))} damage / s for ${t()}`, hole: () => `Pulls enemies in for ${t()}`, spot: () => `${X0(v(0))} damage in the beam`, dome: () => `Absorbs ${v(0)} hits` })[id](); };
  const BIG = e => e.T.boss ? 1 : e.sz > 3 ? .5 : 0;
  function listen(t, a, b, c, d) {
    if (t === 'hit') { const e = a; if (e.T.boss) bar.hit(e, b, d); if (spd > 20) return;
      const n = nums.get(e.id); if (n) { n.v += b; n.c = Math.max(n.c, c || 0); n.m = Math.max(n.m, e.max); if (!n.go) { n.x = e.x; n.y = e.y; } } else if (nums.size < 40 && e.k !== 'swarm') nums.set(e.id, { v: b, c: c || 0, x: e.x, y: e.y, t: 0, m: e.max, b: e.T.boss });
      if (d === 'shot' && marks.length < calm.n('marks')) marks.push({ x: e.x - e.c * e.sz * .7, y: e.y - e.s * e.sz * .7, a: e.a, t: 0, c: c }); }
    else if (t === 'kill') { const e = a, big = BIG(e); streak++; streakT = 1.3; calm.kill(); const few = spd > 4 ? .4 : 1;
      shatter(e.x, e.y, e.sk ? 'sw_' + e.sk : e.k, e.sz, Math.ceil((e.k === 'swarm' ? 4 : big === 1 ? 46 : big ? 16 : 9) * few), big === 1 ? 46 : 26, big === 1 ? .1 : .9);
      if (e.k !== 'swarm' || Math.random() < .3) push(e.x, e.y, big === 1 ? 2.4 : big ? .8 : .35, (COL[e.k] || COL.basic)[0], big === 1 ? 120 : 26 + 30 * big);
      shake(big === 1 ? .85 : big ? .14 : .035); if (big === 1) { bright(); if (spd <= 2) slowT = .55; bar.kill(e); } }
    else if (t === 'fire') { fireT = 0; fireA = a.a; }
    else if (t === 'ouch') { shake(clamp(a * 2.2, .05, .5)); low = Math.min(1, low + a * 3); if (a > .02) push(0, 0, .7, '#e25d74', 40); }
    else if (t === 'nova') { push(0, 0, 1.6, b || '#7cc4ff', a); shake(.2); }
    else if (t === 'mine' || t === 'missile') { push(a, b, .8, '#ffd166', 34); shake(.08); }
    else if (t === 'revive' || t === 'failsafe') { bright(); shake(.6); }
  }
  const now2 = () => !document.hidden && !LK.botting;
  const attach = view => { const f = G.fx; on = (t, a, b, c, d, e) => { f && f(t, a, b, c, d, e); if (V && now2() && LK.ui.scr === 'battle') listen(t, a, b, c, d); }; G.fx = on; };

  /* ---------- BOSSBALK ---------- de felle vulling is altijd de echte stand; alleen het verloren stuk wordt opgegeten */
  const WCOL = { magnet: '#7d95ff', tesla: '#c79bff', inferno: '#ff7a3c', prism: '#ff6be0', cryo: '#9fe8ff', poison: '#b4f03c', mortar: '#ffd166', drone: '#6dffb0', shot: '#62c9f2' };
  const HIT = { magnet: .3, tesla: .1, inferno: .05, prism: .05, cryo: .3, poison: .4, mortar: .34, drone: .36, shot: .04 }, EVERY = { magnet: .36, tesla: .22, inferno: .16, prism: .16, cryo: .5, poison: .3, mortar: .3, drone: .24, shot: .2 };
  const BK = .62;   /* de balk is klein: hij past boven de cirkel van het bereik */
  const bar = { id: 0, show: 0, fx: [], src: {}, p: 1, from: 1, wait: {}, heat: {},
    hit(e, d, s) { const w = G.run && G.run.s.w, k = s === 'weapon' && w ? (WCOL[w.id] ? w.id : 'poison') : 'shot'; this.src[k] = (this.src[k] || 0) + d; if (k !== 'shot') { this.heat[k] = 1; this.last = 1.8; } },
    kill(e) { if (e.id === this.id) { this.end = .9; this.p = 0; } } };
  BT.bar = bar;
  function drawBar(g, r, w, dt) {
    let e = null; for (const o of r.e) if (o.T.boss && !o.dead && (!e || o.id === bar.id || (e.id !== bar.id && o.max > e.max))) e = o;
    if (e && e.id !== bar.id && !(bar.end > 0)) { Object.assign(bar, { id: e.id, from: e.hp / e.max, p: e.hp / e.max, src: {}, k: e.k, max: e.max, bk: e.bk, born: 0, heat: {} }); bar.fx.length = 0; if (!BT.on && e.age < 1.5) BT.fx.push({ k: 'arrive', x: e.x, y: e.y, c: (COL[e.k] || COL.boss)[0], titan: e.k === 'titan' }); }
    if (bar.end > 0) { bar.end -= dt; if (bar.end <= 0) bar.id = 0; } const live = !!e && e.id === bar.id; bar.show += ((live || bar.end > 0 ? 1 : 0) - bar.show) * Math.min(1, dt * 9); if (bar.show < .02) return;
    bar.born = (bar.born || 0) + dt; const W = w * BK < 800 ? Math.min(w - 28, 560) : Math.min(w - 900 > 300 ? w - 900 : 300, 600), X = (w - W) / 2, H = 22, Y = (w * BK < 800 ? 150 : 31) - (1 - bar.show) * 60, t = now, K = H * .5; if (live) bar.p = clamp(e.hp / e.max);
    const at = p => X + W * p;
    /* verloren stuk toewijzen aan het wapen dat de meeste schade deed */
    if (bar.from < bar.p) bar.from = bar.p; for (const k in bar.wait) bar.wait[k] -= dt; for (const k in bar.heat) bar.heat[k] = Math.max(0, bar.heat[k] - dt * 1.6);
    bar.last = (bar.last || 0) - dt; if (bar.from - bar.p > .0015) { let k = null, m = 0; for (const q in bar.src) if (q !== 'shot' && bar.src[q] > m) { m = bar.src[q]; k = q; } if (!k) k = 'shot'; const hold = k === 'shot' && bar.last > 0 && bar.from - bar.p < .12; if (!hold && !(bar.wait[k] > 0) || bar.end > 0) { bar.wait[k] = EVERY[k] * (spd > 4 ? 1.6 : 1); if (bar.fx.length > 11) bar.fx.shift(); bar.fx.push({ k, a: bar.p, b: bar.from, t: 0, h: HIT[k], s: Math.random() * 99 }); bar.from = bar.p; bar.src = {}; } }
    if (live) bar.tc = e.ti || e.bs ? [(e.ti || e.bs).c, '#11131a', '#ffffff'] : null; const c = bar.tc || COL[bar.k] || COL.boss, hex = (x0, x1, y, h) => path(g, [x0 + h / 2, y, x1 - h / 2, y, x1, y + h / 2, x1 - h / 2, y + h, x0 + h / 2, y + h, x0, y + h / 2, x0 + h / 2, y]);
    g.save(); g.globalAlpha = bar.show; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.font = '600 21px "Saira Condensed",sans-serif'; const txt = (s, x, y, col) => { g.lineWidth = 4; g.strokeStyle = '#07080d'; g.lineJoin = 'round'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); };
    hex(X - 3, X + W + 3, Y - 3, H + 6); fill(g, '#07080d', .92 * bar.show); line(g, c[0], 1.4, .8 * bar.show);
    /* vulling: schuine segmenten, met een lichtlijn die erdoor loopt */
    const px = at(bar.p); g.save(); hex(X, X + W, Y, H); g.clip();
    if (bar.p > 0) { g.beginPath(); g.moveTo(X, Y); g.lineTo(px, Y); g.lineTo(px - 5, Y + H / 2); g.lineTo(px, Y + H); g.lineTo(X, Y + H); g.closePath(); fill(g, c[0], bar.show); g.clip(); const n = Math.ceil(W / 14); g.beginPath(); for (let i = 0; i < n; i++) { const x = X + i * 14; g.moveTo(x, Y + H); g.lineTo(x + 8, Y); } line(g, '#07080d', 2, .5 * bar.show); const lx = X + ((t * .5) % 1.3) * W; path(g, [lx, Y, lx + 26, Y, lx + 14, Y + H, lx - 12, Y + H]); fill(g, '#ffffff', .28 * bar.show); g.fillStyle = '#ffffff'; g.globalAlpha = .35 * bar.show; g.fillRect(X, Y, W, 2); }
    if (bar.from > bar.p) { const x = at(bar.from); path(g, [px, Y, x, Y, x - 5, Y + H / 2, x, Y + H, px, Y + H, px - 5, Y + H / 2]); fill(g, c[2], .55 * bar.show); }
    g.restore(); if (BT.on) for (const q of bar.k === 'titan' ? [.75, .5, .25] : [.66, .33]) { g.beginPath(); g.moveTo(at(q), Y - 3); g.lineTo(at(q), Y + H + 3); line(g, bar.p > q ? '#ffffff' : '#4b5162', 1.6, .9 * bar.show); }
    for (let i = bar.fx.length - 1; i >= 0; i--) { const f = bar.fx[i]; f.t += dt; const l = f.h + .55; if (f.t >= l) { bar.fx.splice(i, 1); continue; } bite(g, f, at(f.a), Math.max(at(f.b), at(f.a) + 3), Y, H, c, t, dt); }
    for (const k in bar.heat) if (bar.heat[k] > 0 && bar.p > 0 && live && EDGE[k]) EDGE[k](g, px, Y, H, t, Math.min(1, bar.heat[k] * 1.6) * bar.show, X);
    g.globalAlpha = bar.show; g.textAlign = 'left'; if (live) bar.tn = e.tn; txt(bar.tn || (D.EN[bar.k] || {}).n || 'Boss', X + 8, Y - 7, c[2]); g.textAlign = 'right'; txt((live ? G.fmt(Math.max(0, e.hp)) + ' / ' + G.fmt(e.max) + '   ' : '') + (bar.p * 100).toFixed(bar.p < .1 ? 1 : 0) + '%', X + W - 8, Y - 7, '#f2f7fa');
    g.restore(); }
  /* het stuk dat eraf gaat: eerst nog even dof te zien, dan pakt het wapen het */
  function bite(g, f, a, b, Y, H, c, t, dt) {
    const m = (a + b) / 2, w = b - a, col = WCOL[f.k], q = f.t < f.h ? f.t / f.h : 0, u = f.t < f.h ? 0 : (f.t - f.h) / .55, n = clamp(Math.ceil(w / 9), 1, 9);
    if (f.t < f.h) { path(g, [a, Y, b, Y, b, Y + H, a, Y + H]); g.closePath(); fill(g, c[2], .8); }
    if (WAY[f.k]) WAY[f.k](g, f, a, b, m, Y, H, q, u, col, t);
    if (u > 0 && f.k !== 'prism' && f.k !== 'inferno' && f.k !== 'poison') { if (!f.go) { f.go = 1; }
      for (let i = 0; i < n; i++) { const x = a + (i + .5) * w / n, dx = (rnd(i, f.s) - .5) * 46, dy = -26 * rnd(i, f.s + 1), X = x + dx * u, y = Y + H / 2 + dy * u + 84 * u * u; g.save(); g.translate(X, y); g.rotate((rnd(i, f.s + 2) - .5) * 9 * u); const z = Math.min(9, w / n * .8 + 2) * (1 - u * .55); path(g, [-z, -H * .32, z * .7, -H * .42, z, H * .3, -z * .6, H * .4]); g.closePath(); fill(g, c[1], 1 - u); line(g, i % 2 ? c[0] : col, 1.6, 1 - u); g.restore(); } }
  }
  const dart = (g, x, y, a, k, c) => { g.save(); g.translate(x, y); g.rotate(a); path(g, [11 * k, 0, -7 * k, 7 * k, -3 * k, 0, -7 * k, -7 * k]); g.closePath(); fill(g, '#08140e'); line(g, c, 1.8); g.restore(); };
  const blast = (g, x, y, R, u, c, n = 8) => { if (u <= 0 || u >= 1) return; poly(g, n, R * Math.sqrt(u), u * 1.5, x, y); neon(g, c, 1.8, 1 - u); poly(g, 4, R * .55 * (1 - u), S4 + u * 3, x, y); fill(g, '#ffffff', .9 * (1 - u)); g.beginPath(); for (let i = 0; i < n; i++) { const q = i / n * TAU + .3; g.moveTo(x + C(q) * R * (.5 + u * .8), y + S(q) * R * (.5 + u * .8)); g.lineTo(x + C(q) * R * (.7 + u * 1.1), y + S(q) * R * (.7 + u * 1.1)); } line(g, c, 1.6, 1 - u); };
  const zig = (g, x, y, X, Y, s, amp) => { const n = Math.max(3, Math.round(Math.hypot(X - x, Y - y) / 11)); g.moveTo(x, y); for (let i = 1; i < n; i++) g.lineTo(x + (X - x) * i / n + (rnd(i, s) - .5) * 4, y + (Y - y) * i / n + (rnd(i, s + 1) - .5) * amp * 2); g.lineTo(X, Y); };
  const WAY = {
    /* twee polen, rood van links en blauw van rechts, klappen het stuk plat */
    magnet(g, f, a, b, m, Y, H, q, u, c) { const o = u ? 1 - u : 1, d = u ? 5 + 14 * u : 5 + 46 * (1 - q * q); for (const e of [-1, 1]) { const x = m + e * d, k = e < 0 ? '#ff5f73' : '#6f9bff'; path(g, [x, Y - 5, x + e * 11, Y - 5, x + e * 16, Y + H / 2, x + e * 11, Y + H + 5, x, Y + H + 5]); g.closePath(); fill(g, e < 0 ? '#260d13' : '#0c1430', o); line(g, k, 2, o); } if (u) { g.beginPath(); for (const e of [-1, 1]) for (let i = -1; i <= 1; i++) { const y = e < 0 ? Y - 6 : Y + H + 6; g.moveTo(m + i * 5, y + e * 14 * u); g.lineTo(m + i * 12, y + e * (12 + 22 * u)); } line(g, '#eef2ff', 1.6, 1 - u); } },
    /* drones vliegen van onderaf in en ontploffen op de balk */
    drone(g, f, a, b, m, Y, H, q, u, c) { const n = b - a > 34 ? 3 : b - a > 12 ? 2 : 1; for (let i = 0; i < n; i++) { const X = n === 1 ? m : a + (b - a) * (i + .5) / n, sx = X + (rnd(i, f.s) - .5) * 150, sy = Y + 105, k = clamp(q * 1.12 - i * .06), e = k * k; if (!u) { const x = sx + (X - sx) * e, y = sy + (Y + H / 2 - sy) * e, A = Math.atan2(Y + H / 2 - sy, X - sx); g.beginPath(); g.moveTo(x - C(A) * 11, y - S(A) * 11); g.lineTo(x - C(A) * (14 + 26 * k), y - S(A) * (14 + 26 * k)); line(g, c, 2, .7); dart(g, x, y, A, 1, c); } else blast(g, X, Y + H / 2, 25, clamp(u * 1.35 - i * .1), c); } },
    /* zware granaat valt van boven */
    mortar(g, f, a, b, m, Y, H, q, u, c) { if (!u) { const y = Y - 60 + (60 + H / 2) * q * q; poly(g, 4, 9 + 5 * (1 - q), f.s + q * 5, m, y); fill(g, '#1a1408'); line(g, c, 2.2); g.beginPath(); g.moveTo(m, y - 14); g.lineTo(m, y - 34); line(g, c, 2, .5); } else { blast(g, m, Y + H / 2, 36, u, c, 6); } },
    /* ijs groeit over het stuk en breekt */
    cryo(g, f, a, b, m, Y, H, q, u, c) { if (u) { poly(g, 6, 28 * Math.sqrt(u), .3, m, Y + H / 2); line(g, c, 2, 1 - u); return; } const n = Math.max(2, Math.round((b - a) / 12) + 1); for (let i = 0; i < n; i++) { const x = a + (b - a) * i / (n - 1), h = q * (8 + 9 * rnd(i, f.s)); for (const s of [-1, 1]) { const y = s < 0 ? Y : Y + H; path(g, [x - 5, y, x + (rnd(i, f.s + s) - .5) * 6, y + s * h, x + 5, y]); fill(g, '#12303a', .9); line(g, '#dff7ff', 1.3); } } path(g, [a, Y, b, Y, b, Y + H, a, Y + H]); fill(g, c, .55 * q); },
    /* bliksem jaagt door het verloren stuk */
    tesla(g, f, a, b, m, Y, H, q, u, c) { const s = f.s + Math.floor(f.t / .045), al = u ? 1 - u : 1; g.beginPath(); zig(g, b + 60, Y + H / 2, a, Y + H / 2, s, H * .9); zig(g, a, Y + H / 2, a - 20 + 40 * rnd(s, 1), Y + H + 26, s + 3, 8); zig(g, m, Y + H / 2, m - 20 + 40 * rnd(s, 2), Y - 16, s + 5, 8); neon(g, c, 1.7, al); },
    /* laser snijdt een schuine plak los, die weg glijdt */
    prism(g, f, a, b, m, Y, H, q, u, c) { g.save(); g.translate(18 * u, 60 * u * u); g.rotate(.12 * u); path(g, [a + 5, Y, b + 5, Y, b - 5, Y + H, a - 5, Y + H]); g.closePath(); fill(g, '#2a0f26', 1 - u); line(g, c, 1.8, 1 - u); g.restore(); },
    /* vuur vreet het stuk op: vierkantjes die opgloeien, zwart worden en opstijgen */
    inferno(g, f, a, b, m, Y, H, q, u) { if (!u) return; const n = clamp(Math.round((b - a) / 7), 1, 12), z = Math.min(8, (b - a) / n); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const k = clamp(u * 1.5 - (n - i) / n * .4), x = a + (i + .5) * (b - a) / n + S(k * 5 + i) * 5 * k, y = Y + H * (.25 + .5 * j) - 34 * k * k * (1 + rnd(i, f.s + j)); poly(g, 4, z * (1 - k * .8), S4 + k * 3 * (rnd(i, f.s) - .5), x, y); fill(g, k < .25 ? '#ffe0a0' : k < .6 ? '#ff7a3c' : '#4a2018', 1 - k); } },
    /* gif vreet zeshoekige gaten, daarna druipt de rest weg */
    poison(g, f, a, b, m, Y, H, q, u, c) { const n = clamp(Math.round((b - a) / 9), 2, 12); if (!u) { path(g, [a, Y, b, Y, b, Y + H, a, Y + H]); fill(g, c, .5 * q); for (let i = 0; i < n; i++) { poly(g, 6, H * .5 * clamp(q * 1.5 - rnd(i, f.s) * .5), i, a + (i + .5) * (b - a) / n, Y + H * (.2 + .6 * rnd(i, f.s + 1))); fill(g, '#07080d'); line(g, c, 1.3); } return; }
      for (let i = 0; i < n; i++) { const k = clamp(u * 1.4 - rnd(i, f.s) * .4), x = a + (i + .5) * (b - a) / n, y = Y + H * .7 + 62 * k * k; path(g, [x, y - 9 - 12 * k, x + 4, y, x, y + 5, x - 4, y]); g.closePath(); fill(g, '#16240a', 1 - k); line(g, c, 1.5, 1 - k); } },
    shot(g, f, a, b, m, Y, H, q, u, c) { if (u) { g.beginPath(); g.moveTo(a, Y - 4); g.lineTo(a, Y + H + 4); line(g, '#ffffff', 2, 1 - u); } }
  };
  /* wat er zolang het wapen raakt op de rand van de balk staat */
  const EDGE = {
    inferno(g, x, Y, H, t, a) { for (let i = 0; i < 9; i++) { const p = i / 8, X = x - 30 * p, h = (24 * (1 - p) + 5) * (.55 + .45 * S(t * 13 + i * 2.1)); path(g, [X - 6, Y + 2, X - 1 + 3 * S(t * 9 + i), Y - h, X + 5, Y + 2]); g.closePath(); fill(g, i % 2 ? '#ffb04a' : '#ff6a2a', a * (.95 - p * .5)); } path(g, [x - 34, Y, x, Y, x, Y + H, x - 22, Y + H]); g.closePath(); fill(g, '#ffd98a', .5 * a); },
    prism(g, x, Y, H, t, a) { g.beginPath(); g.moveTo(x + 12, Y - 34); g.lineTo(x - 4, Y + H + 8); neon(g, '#ff6be0', 2.2, a); for (let i = 0; i < 5; i++) { const p = (t * 3 + i * .2) % 1; poly(g, 4, 3.4 * (1 - p), i, x + 26 * p * (rnd(i, 1) + .3), Y + H + 20 * p * p + 2); fill(g, '#ffd0f5', a * (1 - p)); } },
poison(g, x, Y, H, t, a) { path(g, [x - 34, Y, x, Y, x, Y + H, x - 20, Y + H]); g.closePath(); fill(g, '#b4f03c', .42 * a); for (let i = 0; i < 7; i++) { const p = (t * (.7 + .5 * rnd(i, 1)) + rnd(i, 2)) % 1; poly(g, 6, 2 + 5 * p, i, x - 30 * rnd(i, 3) + 4, Y + H * .6 - 26 * p); line(g, '#d6ff9a', 1.4, a * (1 - p)); } for (let i = 0; i < 3; i++) { const p = (t * .9 + i / 3) % 1; path(g, [x - 4 - i * 9, Y + H, x - 1 - i * 9, Y + H + 14 * p, x - 4 - i * 9, Y + H + 20 * p, x - 7 - i * 9, Y + H + 14 * p]); g.closePath(); fill(g, '#b4f03c', a * (1 - p)); } },
    cryo(g, x, Y, H, t, a) { path(g, [x - 26, Y, x, Y, x, Y + H, x - 14, Y + H]); g.closePath(); fill(g, '#9fe8ff', .4 * a); },
    tesla(g, x, Y, H, t, a, X) { const s = Math.floor(t * 16); if (rnd(s, 4) < .6) { g.beginPath(); zig(g, x, Y + H / 2, Math.max(X, x - 90), Y + H / 2, s, H * .5); line(g, '#f1e6ff', 1.2, .9 * a); } }
  };

  /* ---------- HET VELD ---------- */
  const CROSS = (g, x, y, r) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(x + a * r, y + b * r * .5); g.lineTo(x + a * r, y + b * r); g.lineTo(x + a * r * .5, y + b * r); } };
  /* het raster golft mee met klappen: alleen de lijnen die echt bewegen worden getekend */
  function grid(g, w, h, R, z, dt) {
    for (let i = waves.length - 1; i >= 0; i--) if ((waves[i].t += dt * 1.9) >= 1) waves.splice(i, 1); if (!waves.length) return;
    const s = Math.max(26, R / 7), cx = w / 2, cy = h / 2, nx = Math.ceil(cx / s), ny = Math.ceil(cy / s), W = nx * 2 + 1, P = grid.p || (grid.p = []);
    for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) { let x = i * s, y = j * s, X = 0, Y = 0; for (const q of waves) { const dx = x - q.x * z, dy = y - q.y * z, d = Math.hypot(dx, dy) || 1, f = q.t * q.r * z, k = 1 - Math.abs(d - f) / (s * 1.7); if (k > 0) { const m = k * q.p * 9 * (1 - q.t); X += dx / d * m; Y += dy / d * m; } } const o = ((j + ny) * W + i + nx) * 3; P[o] = x + X; P[o + 1] = y + Y; P[o + 2] = X * X + Y * Y; }
    for (const [lo, hi, a, lw] of [[.5, 8, .1, 1], [8, 1e9, .2, 1]]) { g.beginPath(); for (let j = 0; j <= ny * 2; j++) for (let i = 0; i < W; i++) { const o = (j * W + i) * 3; for (const n of [i < W - 1 ? o + 3 : -1, j < ny * 2 ? o + W * 3 : -1]) if (n >= 0) { const m = Math.max(P[o + 2], P[n + 2]); if (m > lo && m <= hi) { g.moveTo(P[o], P[o + 1]); g.lineTo(P[n], P[n + 1]); } } } line(g, waves[waves.length - 1].c, lw, a); }
  }
  const TELL = {
    charger(g, e, x, y, r, z, t) { if (e.st === 1) { const q = 1 - e.q / .95, L = e.d * z; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(x - e.s * r * s * (1.6 - q), y + e.c * r * s * (1.6 - q)); g.lineTo(x - e.c * L * .82, y - e.s * L * .82); } line(g, '#ff9d42', 1.2 + q, .25 + .55 * q); poly(g, 4, r * (2.6 - 1.2 * q), q * 3, x, y); line(g, '#ffe0bd', 1.6, q); } else if (e.st === 2) { g.beginPath(); for (let i = -1; i <= 1; i++) { g.moveTo(x + e.c * r - e.s * i * r * .7, y + e.s * r + e.c * i * r * .7); g.lineTo(x + e.c * r * (i ? 3.2 : 5) - e.s * i * r * .7, y + e.s * r * (i ? 3.2 : 5) + e.c * i * r * .7); } line(g, '#ff9d42', 2, .8); } },
    volatile(g, e, x, y, r, z, t) { const q = 1 - clamp(e.d / 40); if (q > 0) { poly(g, 8, 13 * z * (.7 + .3 * ((t * (1 + 3 * q)) % 1)), 0, x, y); line(g, '#ff5a3c', 1.2, .55 * q); } },
    disruptor(g, e, x, y, r, z, t) { if (e.d <= (e.T.stop || 0) + 1) { g.beginPath(); const n = 9; g.moveTo(x, y); for (let i = 1; i <= n; i++) { const k = 1 - i / n * .8, o = i % 2 ? 5 : -5, m = S(t * 14 + i) * 2; g.lineTo(x * k - e.s * (o + m), y * k + e.c * (o + m)); } line(g, '#e8e14f', 1.4, .75); } },
    warden(g, e, x, y, r, z, t) { poly(g, 6, 18 * z, t * .3, x, y); line(g, '#7fb2ff', 1, .22); }
  };
  LKUI.drawBattle = (view, r, time, dt, speed = 1) => {
    const { g, w, h, d } = view; if (!w || !r || !r.s) return; if (G.fx !== on) attach(view); if (V !== r) { V = r; reset(); BT.fx.length = 0; }
    { const n = performance.now(); if (n - lastDraw > 400) { BT.fx.length = 0; nums.clear(); marks.length = 0; for (const e of r.e) if (!seen.has(e)) seen.set(e, -9); } lastDraw = n; }   /* terug van een ander scherm: niets opnieuw afspelen */
    spd = speed; now = time; dt = Math.min(dt, .05);
    const R = Math.min(w, h) * .43, z = R / r.s.range, T = Math.max(20, R * .125), quick = speed > 4, sdt = dt * Math.min(2.5, Math.max(1, speed));
    for (const f of BT.fx.splice(0)) event(f, z);
    g.setTransform(d, 0, 0, d, 0, 0); g.save(); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt'; grid(g, w, h, R, z, sdt);
    if (flash > 0) { flash = Math.max(0, flash - dt * 2.2); g.globalAlpha = .09 * flash; g.fillStyle = '#ffffff'; g.fillRect(-w / 2, -h / 2, w, h); }
    /* waarschuwing: pijlen aan de rand waar de groep vandaan komt */
    for (let i = warns.length - 1; i >= 0; i--) { const q = warns[i]; q.t += sdt; const k = q.t / q.l; if (k >= 1) { warns.splice(i, 1); continue; } const big = q.c !== '#8ea4c8', X = Math.min(R * 1.08, Math.abs((w / 2 - 14) / (C(q.a) || 1e-6)), Math.abs((h / 2 - 14) / (S(q.a) || 1e-6))); g.save(); g.rotate(q.a); g.beginPath(); for (let j = 0; j < (big ? 3 : 2); j++) { const x = X - 4 - j * 9 - ((q.t * 3) % 1) * 5, s = big ? 13 : 8; g.moveTo(x + s * .6, -s); g.lineTo(x, 0); g.lineTo(x + s * .6, s); } line(g, q.c, big ? 2.4 : 1.5, (big ? .95 : .6) * S(k * Math.PI)); g.restore(); }
    for (const e of r.e) { if (e.dead || e.dk) continue; const x = e.x * z, y = e.y * z, q = Math.max(7, e.sz * z); if (Math.abs(x) > w / 2 + 40 || Math.abs(y) > h / 2 + 40) continue;
      if (TELL[e.k]) TELL[e.k](g, e, x, y, q, z, time); if (e.sh > 0) { poly(g, 6, q * 1.75, TAU / 12, x, y); line(g, '#a9cfff', 1 + Math.min(3, e.sh * .4), .8); }
      if (e.T.boss && e.st === 1) { const k = 1 - e.q / 1.1; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(x - e.s * q * s, y + e.c * q * s); g.lineTo(e.c * 14 * z, e.s * 14 * z); } line(g, '#ff3d5a', 1.5 + k * 2, .3 + .6 * k); }
      if (!seen.has(e)) seen.set(e, time); const n = time - seen.get(e); if (n < .32 && !quick) { const k = n / .32; poly(g, 4, q * (3 - 1.6 * k), S4 + (1 - k), x, y); line(g, (COL[e.k] || COL.basic)[0], 1.4, 1 - k); } }
    for (let i = marks.length - 1; i >= 0; i--) { const m = marks[i]; m.t += dt; const k = m.t / .16; if (k >= 1) { marks.splice(i, 1); continue; } const x = m.x * z, y = m.y * z, l = (m.c ? 15 : 9) * (.4 + k); g.beginPath(); for (const o of [-.9, 0, .9]) { const q = m.a + Math.PI + o; g.moveTo(x + C(q) * l * .4, y + S(q) * l * .4); g.lineTo(x + C(q) * l, y + S(q) * l); } line(g, m.c ? '#ffd98a' : '#d8f2ff', 1.4, (.75 - .35 * calm.load) * (1 - k)); }
    /* mondingsvuur en terugslag van de toren */
    fireT += dt; fireG += ((fireT < .12 ? 1 : 0) - fireG) * Math.min(1, dt * 14); if (fireG > .03) { const k = fireG * (.8 - .4 * calm.load); g.save(); g.rotate(fireA); path(g, [T * .95, -5 * k, T * 1.1 + 15 * k, 0, T * .95, 5 * k]); g.closePath(); fill(g, '#e8f6fc', k); g.restore(); poly(g, 6, T * (1.02 + .1 * k), Math.PI / 6, 0, 0); line(g, '#62c9f2', 1.8, k * .9); }
    if (r.bt && r.bt.jam > 0) for (let i = 0; i < 2; i++) { poly(g, 4, T * (1.5 + .3 * ((time * 2 + i / 2) % 1)), S4, 0, 0); line(g, '#e8e14f', 1.4, .7 * (1 - ((time * 2 + i / 2) % 1))); }
    for (let i = shards.length - 1; i >= 0; i--) { const s = shards[i]; s.t += sdt; const k = s.t / s.e; if (k >= 1) { shards[i] = shards[shards.length - 1]; shards.pop(); continue; } const f = Math.pow(.04, sdt); s.x += s.vx * sdt; s.y += s.vy * sdt; s.vx *= f; s.vy *= f; s.a += s.w * sdt; const x = s.x * z, y = s.y * z, l = s.l * z * .5 * (1 - k * .4); g.globalAlpha = (.85 - .3 * calm.load) * (1 - k * k); if (s.k) { g.fillStyle = s.c; const q = l * .8; g.fillRect(x - q / 2, y - q / 2, q, q); } else { g.strokeStyle = s.c; g.lineWidth = 2; g.beginPath(); g.moveTo(x - C(s.a) * l, y - S(s.a) * l); g.lineTo(x + C(s.a) * l, y + S(s.a) * l); g.stroke(); } }
    for (let i = pops.length - 1; i >= 0; i--) { const f = pops[i]; f.t += sdt; const k = f.t / f.l; if (k >= 1) { pops.splice(i, 1); continue; } POP[f.k](g, f, k, z); }
    /* schadegetallen: treffers op dezelfde vijand worden één getal; gewone treffers klein, zware groot */
    if (!G.S.set || G.S.set.num !== false) { g.textAlign = 'center'; g.textBaseline = 'middle'; const seenN = [], max = calm.n('nums'), wait = .16 + .5 * calm.load, note = notes[0] && notes[0].box;
      for (const [id, n] of nums) { n.t += dt;
        if (!n.go) { if (n.t <= wait) continue; n.f = clamp(n.v / n.m); if (!(n.c || n.b || n.f > .3)) { nums.delete(id); continue; }
          const X = n.x * z, Y = n.y * z - 18, o = seenN.find(q => Math.abs(q.X - X) < 58 && Math.abs(q.Y - Y) < 40); if (o && !n.b) { if (o.n.t < .25) { o.n.v += n.v; o.n.c = Math.max(o.n.c, n.c); } nums.delete(id); continue; } if (seenN.length >= max) { nums.delete(id); continue; } n.go = 1; n.t = 0; }
        if (n.t > .9) { nums.delete(id); continue; } const k = n.t / .9, X = n.x * z, Y = n.y * z - 18 - 22 * (1 - (1 - k) * (1 - k)); seenN.push({ n, X, Y }); if (note && Y + h / 2 > note[0] - 8 && Y + h / 2 < note[1] + 8) continue;   /* niet door een melding heen */
        g.font = `600 ${(n.c ? 16 : 13) + Math.round(3 * n.f)}px "Saira Condensed",sans-serif`; g.globalAlpha = Math.min(1, n.t * 12) * (.95 - .2 * calm.load) * (1 - k * k * k); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = '#07080d'; const str = G.fmt(n.v); g.strokeText(str, X, Y); g.fillStyle = n.c > 1 ? '#eeb0bd' : n.c ? '#e8cf9a' : '#b9c2cf'; g.fillText(str, X, Y); } } else nums.clear();
    g.restore(); g.save(); hud(g, r, w, h, dt, time); g.restore();
    /* schudden: het hele beeld, zonder iets opnieuw te tekenen */
    trauma = Math.max(0, trauma - dt * 1.7); const can = !G.S.set || G.S.set.shake !== false, k = can ? trauma * trauma * 9 * (quick ? .5 : 1) : 0, st = view.c.style; if (k > .15) { st.transform = `translate(${(S(time * 38) * k).toFixed(1)}px,${(S(time * 45 + 2) * k).toFixed(1)}px) scale(1.012)`; view.sk = 1; } else if (view.sk) { st.transform = ''; view.sk = 0; }
  };
  const POP = {
    dart(g, f, k, z) { const x = f.x * z, y = f.y * z, a = Math.min(1, k + .45); g.beginPath(); g.moveTo(x * Math.max(.12, k), y * Math.max(.12, k)); g.lineTo(x * a, y * a); line(g, '#a9e6ff', 1.3, 1 - k * .6); },
    ring(g, f, k, z) { poly(g, f.n || 8, f.r * z * (1 - (1 - k) ** 3), k + (f.a || 0), f.x * z, f.y * z); neon(g, f.c, f.w || 1.6, 1 - k); },
    burst(g, f, k, z) { const x = f.x * z, y = f.y * z, R = f.r * z; g.beginPath(); for (let i = 0; i < 16; i++) { const q = i / 16 * TAU, l = R * (i % 2 ? .5 : 1.05) * (1 - (1 - k) ** 2); g[i ? 'lineTo' : 'moveTo'](x + C(q) * l, y + S(q) * l); } g.closePath(); fill(g, f.c, .3 * (1 - k)); neon(g, f.c, 1.8, 1 - k); poly(g, 4, R * .3 * (1 - k), S4 + k, x, y); fill(g, '#ffffff', .5 * (1 - k)); },
    trail(g, f, k, z) { g.beginPath(); g.moveTo(f.x * z, f.y * z); g.lineTo(f.x2 * z, f.y2 * z); g.setLineDash([7, 6]); line(g, f.c, 2, 1 - k); g.setLineDash([]); for (const [x, y, s] of [[f.x, f.y, 1 - k], [f.x2, f.y2, k]]) { poly(g, 4, 6 + 16 * s, 0, x * z, y * z); line(g, f.c, 1.6, 1 - k); } }
  };
  function event(f, z) {
    const pop = o => { if (pops.length < calm.n('pops')) pops.push({ t: 0, ...o }); };
    if (f.k === 'note') { hint(f); if (f.big) { const n = notes[0]; if (!n || !n.big && n.tt < .1) notes.unshift({ ...f, tt: 0 }); else { n.cut = Math.max(1.6, n.tt + .25); const i = notes.findIndex((q, i) => i && !q.big); notes.splice(i < 0 ? notes.length : i, 0, { ...f, tt: 0 }); if (notes.length > 3) notes.length = 3; } } else if (notes.length < 3) notes.push({ ...f, tt: 0 }); }
    else if (f.k === 'warn') warns.push({ a: f.a, c: f.c, l: f.l, t: 0 });
    else if (f.k === 'boom') { pop({ k: 'burst', x: f.x, y: f.y, r: f.r, c: '#ff5a3c', l: .45 }); push(f.x, f.y, 1.1, '#ff7a4c', 42); shake(.16); }
    else if (f.k === 'arrive') { pop({ k: 'ring', x: f.x, y: f.y, r: 34, n: f.titan ? 6 : 8, c: f.c, l: .9, w: 2.6 }); push(f.x, f.y, 2.6, f.c, 110); shake(f.titan ? .8 : .55); }
    else if (f.k === 'phase') { pop({ k: 'burst', x: f.x, y: f.y, r: 22, c: f.c, l: .5 }); push(f.x, f.y, 2, f.c, 90); shake(.5); }
    else if (f.k === 'splat') { shatter(f.x, f.y, 'swarm', 1.35, 5, 30, .8); shake(.03); }
    else if (f.k === 'dart') pop({ k: 'dart', x: f.x, y: f.y, l: .12 });
    else if (f.k === 'slam') { pop({ k: 'ring', x: f.x, y: f.y, r: 12, n: 6, c: '#ff9d42', l: .3 }); push(0, 0, 1.4, '#ff9d42', 46); shake(.3); }
    else if (f.k === 'dash') pop({ k: 'ring', x: f.x, y: f.y, r: 9, n: 4, c: '#ff9d42', l: .3 });
    else if (f.k === 'ward') pop({ k: 'ring', x: f.x, y: f.y, r: f.r, n: 6, c: '#7fb2ff', l: .5, w: 1.2 });
    else if (f.k === 'launch') pop({ k: 'ring', x: f.x, y: f.y, r: 8, n: 4, c: '#d08cff', l: .3, w: 1.2 });
    else if (f.k === 'blink') pop({ k: 'trail', x: f.x, y: f.y, x2: f.x2, y2: f.y2, c: '#f07ad8', l: .4 });
  }
  /* swipe.js: the notice in the field under a finger. While held it waits; it either springs back or slides away */
  LKUI.note = { at: (x, y) => { const n = notes[0]; if (!n || n.out || !n.box || y < n.box[0] || y > n.box[1] || Math.abs(x - fw / 2) > Math.min(fw / 2, 230)) return null;
    return { t: n.t, move: (a, b, o) => { n.held = 1; n.x = a; n.y = b; n.fade = o; }, back: () => { n.held = 0; }, out: (a, b) => { n.held = 0; n.x = n.x || 0; n.y = n.y || 0; n.out = [a, b]; } }; } };
  let fw = 0, noted = false;
  function hud(g, r, w, h, dt, t) {
    fw = w; if (!!notes[0] !== noted) LKUI.noted(noted = !!notes[0]);
    g.save(); g.scale(BK, BK); drawBar(g, r, w / BK, dt); g.restore(); const y0 = r.perkPick ? h - 120 : (w < 800 ? 95 : 14) + bar.show * 26; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const say = (s, x, y, px, c, a) => { g.font = `600 ${px}px "Saira Condensed",sans-serif`; g.globalAlpha = a; g.lineWidth = 5; g.strokeStyle = '#07080d'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); };
    const n = notes[0]; if (n) { const q = performance.now(), rt = Math.min(.05, (q - (n.at || q)) / 1000); n.at = q; /* also while paused */ if (n.out) { n.x += n.out[0] * rt * 5; n.y += n.out[1] * rt * 5; n.fade = Math.max(0, n.fade - rt * 5.5); } else if (!n.held) { n.tt += dt; if (n.x || n.y) { const k = Math.max(0, 1 - rt * 14); n.x *= k; n.y *= k; n.fade = 1; } } g.save(); g.translate(n.x || 0, n.y || 0); const L = Math.min(n.cut || 9, n.s && !n.big ? (calm.fast ? 3 : 4.6) : calm.fast ? 1.8 : 3), a = clamp(Math.min(n.tt * 7, (L - n.tt) * 4)) * (n.fade ?? 1), o = 1 - clamp(n.tt * 6), W = Math.min(w * .5, 210) * (1 - o); g.beginPath(); for (const s of [-1, 1]) { g.moveTo(w / 2 + s * W, y0 + 2); g.lineTo(w / 2 + s * W * .2, y0 + 2); } line(g, n.c, 1.4, .8 * a); say(n.t, w / 2, y0 + 20, n.big ? 30 : 24, n.c, a); n.box = [y0 - 8, y0 + 38];
      if (n.s && !(n.big && calm.fast)) { g.font = '600 15px "Saira Condensed",sans-serif'; const l = ['']; for (const q of n.s.split(' ')) { const s = (l[l.length - 1] + ' ' + q).trim(); if (g.measureText(s).width > Math.min(w - 48, 340)) l.push(q); else l[l.length - 1] = s; } l.forEach((s, i) => say(s, w / 2, y0 + 44 + i * 19, 15, '#d5dbe6', a)); n.box[1] += l.length * 19; } g.restore(); if (n.tt > L || n.out && n.fade <= 0) notes.shift(); }
    streakT -= dt; if (streakT <= 0) streak = 0; if (streak >= 15 && spd <= 4) { const p = clamp(streakT / .5); say(streak + ' kills', w - 70, h - 84, 22, streak >= 60 ? '#e8cf9a' : '#c9d3dd', .8 * p); }
    low = Math.max(0, low - dt * 1.5); const hp = r.hp / r.s.hp, q = Math.max(low, hp < .35 ? (.35 - hp) / .35 * (.75 + .25 * S(t * 2.4)) : 0); if (q > .02) { const k = 10 + 26 * q; g.globalAlpha = Math.min(.75, q); g.strokeStyle = '#ff3d5a'; g.lineWidth = 2.5; g.beginPath(); for (const [x, y, a, b] of [[4, 4, 1, 1], [w - 4, 4, -1, 1], [w - 4, h - 4, -1, -1], [4, h - 4, 1, -1]]) { g.moveTo(x + a * k * 2.4, y); g.lineTo(x + a * k, y); g.lineTo(x, y + b * k); g.lineTo(x, y + b * k * 2.4); } g.stroke(); }
  }
  BT.d = { bright, ART, SIDES, TELL, POP, COL, poly, path, line, fill, neon, E, F, push, shake, shatter, pop: o => { if (pops.length < calm.n('pops')) pops.push({ t: 0, ...o }); } };   /* voor later-enemies-draw.js en arena-draw.js */
  /* de tijd loopt even traag als een baas breekt: vermenigvuldig de stap van het spel hiermee */
  LKUI.battleTime = (dt, speed = 1) => { if (slowT <= 0 || speed > 2) return 1; slowT -= dt; return slowT > .3 ? .12 : .12 + (.3 - Math.max(0, slowT)) / .3 * .88; };
})();
