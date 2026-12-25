/* VECTOR BASTION - elke gewone kaart die je draagt doet zichtbaar iets op de toren of het veld. Laden na cardfx.js, voor battle-draw.js.
   Alleen tekenen: leest de stand van het gevecht en verandert niets aan regels of waarden. Hoe hoger de waarde van de kaart, hoe groter het beeld.
   Kaarten die al een beeld hebben (cardfx.js, neon.js) staan hier niet in; zie README.md. */
(() => {
  const K = LKUI, TAU = Math.PI * 2, C = Math.cos, S = Math.sin, MAX = 90, ev0 = K.cardEvent, fx0 = K.cardFx;
  const has = id => LK.G.S.eq.includes(id), val = (id, k) => { const G = LK.G, q = G.cardNow(LK.D.CARD[id], Math.max(1, G.cardLv(id))); return Math.abs(q[k] || 0); };
  const poly = (g, n, r, a = 0, x = 0, y = 0) => { g.moveTo(x + C(a) * r, y + S(a) * r); for (let i = 1; i < n; i++) g.lineTo(x + C(a + i * TAU / n) * r, y + S(a + i * TAU / n) * r); g.closePath(); };
  const neon = (g, c, w, al = 1) => { const o = g.globalAlpha; g.strokeStyle = c; g.globalAlpha = o * al * .22; g.lineWidth = w * 4; g.stroke(); g.globalAlpha = o * al; g.lineWidth = w; g.stroke(); g.globalAlpha = o; };
  const st = v => v.cs || (v.cs = { p: [], n: {}, at: {}, now: 0, seen: new WeakMap(), wave: null, lv: null, rec: 0 });
  /* hooguit zoveel tegelijk per soort, en GAP seconden rust ertussen: een effect markeert een moment en wordt nooit een stroom */
  const GAP = { spark: .16, slash: .2, crit: .25, super: .3, steal: 1.6, cash: .35, coin: .35, midas: .5, muzzle: .22, fan: .9, blast: .15 };
  const add = (v, k, o, max) => { const q = st(v); if ((q.n[k] || 0) >= max || q.p.length >= MAX || q.now - (q.at[k] === undefined ? -9 : q.at[k]) < (GAP[k] || 0)) return; q.at[k] = q.now; q.n[k] = (q.n[k] || 0) + 1; q.p.push(Object.assign({ k, t: 0, l: .5 }, o)); };

  K.cardEvent = (v, t, a, b, c) => {
    const G = LK.G, r = G.run;
    if (r) {
      if (t === 'hit' && a) { const crit = c;
        if (crit > 1 && has('c_super')) add(v, 'super', { x: a.x, y: a.y, l: .5, s: 1 + Math.min(1, val('c_super', 'superC') * 5) }, 5);
        else if (crit && has('c_crit')) add(v, 'crit', { x: a.x, y: a.y, l: .32, s: 1 + Math.min(1, val('c_crit', 'critC') * 6) }, 8);
        if (has('c_wrath')) add(v, 'slash', { x: a.x, y: a.y, l: .26, a: Math.atan2(a.y, a.x), s: 1 }, 10);
        else if (has('c_dmg')) add(v, 'spark', { x: a.x, y: a.y, l: .24, a: Math.atan2(a.y, a.x), s: .8 + Math.min(1.2, val('c_dmg', 'dmg') * .7) }, 10);
        if (has('c_steal') && r.hp < r.s.hp) add(v, 'steal', { l: .5 }, 1); }
      else if (t === 'drop' && a) { if (b === 'coins' && has('c_midas')) add(v, 'midas', { x: a.x, y: a.y, l: .8, s: Math.max(2.5, a.sz) }, 10); if (b === 'shards' && has('c_salvage')) for (let i = 0; i < 6; i++) add(v, 'scrap', { x: a.x, y: a.y, a: i * TAU / 6 + .3, l: 1.1, t: -i * .04 }, 12); }
      else if (t === 'fire') { if (has('c_aspd')) add(v, 'muzzle', { a: Math.atan2(a.y, a.x), l: .13 }, 3); if (has('c_multi')) { const n = []; for (let i = r.b.length - 1; i >= 0 && n.length < 12; i--) { const q = r.b[i]; if (q.sp) continue; if (q.x * q.x + q.y * q.y > 9) break; n.push(Math.atan2(q.e.y, q.e.x)); } if (n.length > 1) add(v, 'fan', { n, l: .3 }, 2); } }
      else if (t === 'mine' && has('c_mine')) add(v, 'blast', { x: a, y: b, l: .5, r: 12 * r.s.M.mineR }, 6);
      else if (t === 'nova' && a === 42 && has('c_shock')) add(v, 'shock', { l: .8, r: 42 }, 2);
      else if (t === 'skip') { if (has('c_deploy') && r.wave <= val('c_deploy', 'xSprint')) add(v, 'deploy', { l: .9 }, 1); else if (has('c_skip')) add(v, 'skip', { l: .9, n: Math.min(4, a + 1) }, 1); }
      else if (t === 'revive' && has('c_phoenix')) add(v, 'rebirth', { l: 1.5 }, 1);
    }
    return ev0(v, t, a, b, c);
  };

  /* vast op de toren: elke kaart heeft een eigen plek, van binnen naar buiten. u = straal van de toren in pixels */
  const TOWER = {
    c_hp: (g, r, tm, u) => { const n = 1 + Math.min(3, Math.floor(val('c_hp', 'hp') / .4)), q = Math.max(0, Math.min(1, r.hp / r.s.hp)); for (let i = 0; i < n; i++) { const p = Math.max(0, Math.min(1, q * n - i)); g.beginPath(); poly(g, 6, u * (1.12 + i * .1), Math.PI / 6); g.strokeStyle = 'rgba(95,227,161,.16)'; g.lineWidth = 1; g.stroke(); if (p > 0) neon(g, '#5fe3a1', 1.5, .35 + .55 * p); } },
    c_haste: (g, r, tm, u) => { const s = .8 + Math.min(1, r.s.aspd * .06); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, 0, u * 1.42, tm * s + i * TAU / 3, tm * s + i * TAU / 3 + 1.1); neon(g, '#ffc64d', 1.4, .5); } },
    c_lab: (g, r, tm, u) => { g.save(); for (let i = 0; i < 2; i++) { g.save(); g.rotate(i ? .7 : -.7); g.beginPath(); g.ellipse(0, 0, u * 1.75, u * .55, 0, 0, TAU); g.strokeStyle = 'rgba(98,201,242,.28)'; g.lineWidth = 1; g.stroke(); const a = tm * .35 + i * 2; g.fillStyle = '#d8f2ff'; g.fillRect(C(a) * u * 1.75 - 2, S(a) * u * .55 - 2, 4, 4); g.restore(); } g.restore(); },
    c_phoenix: (g, r, tm, u) => { if (r.rev >= r.s.M.revive) return; const f = 1; g.beginPath(); for (const m of [-1, 1]) for (let i = 0; i < 4; i++) { const a = -.15 - i * .3; g.moveTo(m * u * 1.05 * C(a), u * 1.05 * S(a) + u * .25); g.lineTo(m * u * (2.5 - i * .27) * C(a - .18) * f, u * (2.5 - i * .27) * S(a - .18) * f); g.lineTo(m * u * 1.1 * C(a - .22), u * 1.1 * S(a - .22) + u * .25); } g.fillStyle = 'rgba(255,138,74,.13)'; g.fill(); neon(g, '#ff9a55', 1.1, .5); },
    /* niets bij volle Health; tijdens herstel om de 3 seconden een korte zachte gloed op de toren zelf */
    c_regen: (g, r, tm, u) => { const q = (tm % 3) / .9; if (r.hp >= r.s.hp * .995 || q >= 1) return; g.globalAlpha = .5 * S(q * Math.PI); g.beginPath(); poly(g, 6, u * (1.02 + .1 * q), Math.PI / 6); g.fillStyle = 'rgba(95,227,161,.16)'; g.fill(); neon(g, '#5fe3a1', 1.6); }
  };

  K.cardFx = (v, g, r, tm, dt, z, R) => {
    const G = LK.G, E = G.S.eq, q = st(v), s = r.s, M = s.M, u = Math.max(20, R * .125), on = id => E.includes(id);
    q.now += dt; if (q.run !== r) { q.run = r; q.p.length = 0; q.n = {}; q.wave = r.wave; q.lv = null; }
    /* nieuwe golf: gratis upgrades, mijnen en Ascension */
    const sum = {}; if (on('c_free')) { for (const id in r.lv) { const c = LK.D.UP[id] && LK.D.UP[id].cat; sum[c] = (sum[c] || 0) + r.lv[id]; } }
    if (r.wave !== q.wave) { q.wave = r.wave; if (on('c_free') && q.lv) ['a', 'd', 'u'].forEach((c, i) => { if ((sum[c] || 0) > (q.lv[c] || 0)) add(v, 'free', { l: 1.1, i, c: ['#ff5d78', '#5fe3a1', '#ffc64d'][i] }, 3); }); if (on('c_field')) add(v, 'lay', { l: .7, m: r.mines.slice(-Math.floor(M.xMineWave)) }, 1); if (on('c_star') && !r.trial) add(v, 'ascend', { l: 1.8 }, 1); }
    q.lv = sum;
    g.save(); g.lineCap = 'butt'; g.lineJoin = 'miter';
    /* veld onder de vijanden */
    if (on('c_range')) { const e = Math.min(.45, val('c_range', 'range')), r0 = R / (1 + e); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.arc(0, 0, r0, 0, TAU, true); g.fillStyle = 'rgba(98,201,242,.055)'; g.fill(); g.beginPath(); for (let i = 0; i < 36; i++) { const a = i * TAU / 36, l = i % 3 ? .985 : .955; g.moveTo(C(a) * R * l, S(a) * R * l); g.lineTo(C(a) * R, S(a) * R); } g.strokeStyle = 'rgba(98,201,242,.6)'; g.lineWidth = 1.4; g.stroke(); }
    if (on('c_orb') && s.orbs) { const a = r.orbA + (s.orbs - 1) * TAU / s.orbs, o = 30 * z; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(0, 0, o, a - .16 * (i + 1), a - .16 * i); g.strokeStyle = `rgba(185,140,255,${.5 - i * .08})`; g.lineWidth = 7 - i; g.stroke(); } g.save(); g.translate(C(a) * o, S(a) * o); g.rotate(tm * 3); g.beginPath(); poly(g, 6, 11); neon(g, '#b98cff', 1.8); g.restore(); }
    for (const id in TOWER) if (on(id)) { g.save(); TOWER[id](g, r, tm, u); g.restore(); }
    /* mijnen */
    if (on('c_mine') || on('c_field')) { const b = on('c_mine'), k = b ? 8 + Math.min(6, val('c_mine', 'mineD') * 1.5) : 8; g.beginPath(); for (const m of r.mines) poly(g, 4, k, tm * .8 + m.x, m.x * z, m.y * z); neon(g, '#ff8a4a', 1.5, .9); }
    /* schoten: Damage en Heavy Damage maken de kop zwaarder, Attack Speed geeft een spoor, Ricochet een lijn vanaf de vorige vijand */
    const dm = on('c_dmg') ? 1 + Math.min(1.2, val('c_dmg', 'dmg') * .8) : 0, wr = on('c_wrath') ? 1 + Math.min(1, val('c_wrath', 'dmg') * .25) : 0, sp = on('c_aspd'), rc = on('c_ricochet'); let n = 0;
    if (dm || wr || sp || rc) for (const b of r.b) { if (n++ > 60) break; const x = b.x * z, y = b.y * z, ca = C(b.a), sa = S(b.a);
      if (rc && !b.sp && b.bn < s.bounceN) { let o = q.seen.get(b); if (!o) q.seen.set(b, o = [b.x, b.y]); g.beginPath(); g.moveTo(o[0] * z, o[1] * z); g.lineTo(x, y); neon(g, '#62f0ff', 1.6, .85); g.beginPath(); poly(g, 3, 6, b.a, x, y); g.fillStyle = '#d8fbff'; g.fill(); continue; }
      if (sp) { g.beginPath(); g.moveTo(x - ca * 30, y - sa * 30); g.lineTo(x - ca * 6, y - sa * 6); neon(g, '#62c9f2', 1.3, .6); }
      if (wr) { const w = 7 * wr; g.beginPath(); g.moveTo(x + ca * w, y + sa * w); g.lineTo(x - ca * w * .6 - sa * w, y - sa * w * .6 + ca * w); g.lineTo(x - ca * w * .1, y - sa * w * .1); g.lineTo(x - ca * w * .6 + sa * w, y - sa * w * .6 - ca * w); g.closePath(); g.fillStyle = '#2a0b12'; g.fill(); neon(g, '#ff5d78', 1.6); }
      else if (dm) { g.beginPath(); poly(g, 4, 4.2 * dm, b.a, x, y); g.fillStyle = '#ffe3e8'; g.fill(); neon(g, '#ff5d78', 1.3, .9); } }
    /* op de vijanden */
    const bo = on('c_boss'), wk = on('c_weak'); if (bo || wk) { let k = 0; g.beginPath(); for (const e of r.e) if (!e.dead) { const w = Math.max(7, e.sz * z), x = e.x * z, y = e.y * z; if (wk && k++ < 45 && !e.T.boss) for (const o of [0, 4]) { g.moveTo(x - 5, y + w * 1.35 + o); g.lineTo(x, y + w * 1.35 + 4 + o); g.lineTo(x + 5, y + w * 1.35 + o); } } if (wk) { g.strokeStyle = 'rgba(185,140,255,.8)'; g.lineWidth = 1.4; g.stroke(); }
      if (bo) for (const e of r.e) if (!e.dead && e.T.boss) { const w = Math.max(16, e.sz * z * 1.75) ; g.save(); g.translate(e.x * z, e.y * z); g.rotate(tm * .15); g.beginPath(); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.moveTo(w, w * .45); g.lineTo(w, w); g.lineTo(w * .45, w); g.moveTo(w * 1.25, 0); g.lineTo(w * .95, 0); } neon(g, '#ff5d78', 2.2); g.restore(); } }
    /* losse effecten */
    const L = q.p; for (let i = L.length - 1; i >= 0; i--) { const f = L[i]; f.t += dt; const p = f.t / f.l; if (p >= 1) { L.splice(i, 1); q.n[f.k]--; continue; } if (p < 0) continue; g.save(); FX[f.k](g, f, p, { z, R, u, tm, v }); g.restore(); }
    g.restore(); fx0(v, g, r, tm, dt, z, R);
  };

  
  const FX = {
    spark: (g, f, p, { z }) => { g.translate(f.x * z, f.y * z); g.rotate(f.a); g.globalAlpha = 1 - p; g.beginPath(); for (let i = -2; i <= 2; i++) { const a = i * .5, l = (6 + 12 * p) * f.s; g.moveTo(C(a) * l, S(a) * l); g.lineTo(C(a) * (l + 7 * f.s * (1 - p)), S(a) * (l + 7 * f.s * (1 - p))); } neon(g, '#ff9aa9', 1.6); },
    slash: (g, f, p, { z }) => { g.translate(f.x * z, f.y * z); g.rotate(f.a + .8); g.globalAlpha = 1 - p; const w = 9 + 17 * Math.sqrt(p); g.beginPath(); g.moveTo(-w, -w * .5); g.lineTo(w, w * .5); g.moveTo(-w * .5, w); g.lineTo(w * .5, -w); neon(g, '#ff5d78', 2.6 * (1 - p) + .6); },
    crit: (g, f, p, { z }) => { g.translate(f.x * z, f.y * z); g.globalAlpha = 1 - p; const w = (22 - 9 * Math.min(1, p * 2.5)) * f.s; g.beginPath(); g.arc(0, 0, w * .75, 0, TAU); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; g.moveTo(C(a) * w * .5, S(a) * w * .5); g.lineTo(C(a) * w * 1.15, S(a) * w * 1.15); } neon(g, '#ffdf6e', 1.5); },
    super: (g, f, p, { z }) => { g.translate(f.x * z, f.y * z); g.rotate(p * .5); g.globalAlpha = 1 - p; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, o = i % 2 ? .7 : 1; g.moveTo(C(a) * 34 * p * o * f.s, S(a) * 34 * p * o * f.s); g.lineTo(C(a) * (12 + 34 * Math.sqrt(p)) * o * f.s, S(a) * (12 + 34 * Math.sqrt(p)) * o * f.s); } neon(g, '#ffffff', 2); g.beginPath(); poly(g, 8, 30 * Math.sqrt(p) * f.s); neon(g, '#ff5d78', 1.8); },
    steal: (g, f, p, { u }) => { g.globalAlpha = .55 * S(p * Math.PI); g.beginPath(); poly(g, 6, u * (1.12 - .1 * p), Math.PI / 6); neon(g, '#ff4f6e', 1.6); },
    midas: (g, f, p, { z }) => { const w = Math.min(26, f.s * z * .9) * (1 + .25 * p); g.translate(f.x * z, f.y * z - 10 * p); g.globalAlpha = p < .4 ? 1 : (1 - p) / .6; const h = w * .5; g.beginPath(); g.rect(-w, -h, w * 2, w * 1.5); g.moveTo(-w, -h); g.lineTo(-w + h, -h * 2); g.lineTo(w + h, -h * 2); g.lineTo(w, -h); g.moveTo(w + h, -h * 2); g.lineTo(w + h, h * 1.3); g.lineTo(w, h * 2); g.fillStyle = `rgba(255,198,77,${.45 * (1 - p)})`; g.fill(); neon(g, '#ffd873', 1.6); },
    scrap: (g, f, p, { z, u }) => { const b = [f.x * z, f.y * z], w = 30 * Math.sqrt(p); g.translate(b[0] + C(f.a) * w, b[1] + S(f.a) * w); g.rotate(f.a + p * 5); g.globalAlpha = 1 - p; g.beginPath(); g.moveTo(-6, -5); g.lineTo(5, -5); g.lineTo(7, 0); g.lineTo(2, 5); g.lineTo(-6, 3); g.closePath(); g.fillStyle = '#13202a'; g.fill(); neon(g, '#a9e6ff', 1.5); },
    muzzle: (g, f, p, { u }) => { g.rotate(f.a); g.globalAlpha = 1 - p; g.beginPath(); for (const a of [-.35, 0, .35]) { g.moveTo(u * 1.05 * C(a), u * 1.05 * S(a)); g.lineTo(u * (a ? 1.45 : 1.75) * C(a), u * (a ? 1.45 : 1.75) * S(a)); } neon(g, '#a9e6ff', 1.8); },
    fan: (g, f, p, { u, R }) => { g.globalAlpha = 1 - p; g.beginPath(); for (const a of f.n) { const o = u * 1.1 + R * .35 * p; g.moveTo(C(a) * o, S(a) * o); g.lineTo(C(a) * (o + R * .16), S(a) * (o + R * .16)); g.moveTo(C(a - .08) * o, S(a - .08) * o); g.lineTo(C(a) * (o + 8), S(a) * (o + 8)); g.lineTo(C(a + .08) * o, S(a + .08) * o); } neon(g, '#62c9f2', 1.7); },
    blast: (g, f, p, { z }) => { g.translate(f.x * z, f.y * z); g.globalAlpha = 1 - p; g.beginPath(); poly(g, 8, f.r * z * Math.sqrt(p), p); neon(g, '#ff8a4a', 2.4 * (1 - p) + .6); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2, l = f.r * z * Math.sqrt(p); poly(g, 3, 4, a + p * 6, C(a) * l * .8, S(a) * l * .8); } g.fillStyle = '#ffd2a8'; g.fill(); },
    shock: (g, f, p, { z }) => { const l = f.r * z * Math.sqrt(p); g.globalAlpha = 1 - p; for (const k of [1, .86]) { g.beginPath(); poly(g, 6, l * k, Math.PI / 6 + p * .4); neon(g, k < 1 ? '#7cc4ff' : '#b98cff', 3 * (1 - p) + .8); } },
    lay: (g, f, p, { z, u }) => { g.globalAlpha = 1 - p; g.beginPath(); for (const m of f.m) { const l = Math.hypot(m.x, m.y) || 1, k = Math.min(1, p * 2.2); g.moveTo(m.x / l * u, m.y / l * u); g.lineTo(m.x / l * (u + (l * z - u) * k), m.y / l * (u + (l * z - u) * k)); } neon(g, '#ff8a4a', 1.4); },
    free: (g, f, p, { u }) => { g.translate((f.i - 1) * u * 1.5, -u * 1.5 - 34 * p); g.globalAlpha = S(p * Math.PI); g.beginPath(); for (const o of [0, 9]) { g.moveTo(-10, 6 + o); g.lineTo(0, -4 + o); g.lineTo(10, 6 + o); } neon(g, f.c, 2.6); },
    deploy: (g, f, p, { R, u }) => { g.globalAlpha = S(p * Math.PI); g.beginPath(); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const a = j * TAU / 4 + TAU / 8, l = u * 1.6 + R * .85 * p - i * 20, ca = C(a), sa = S(a); if (l < u) continue; g.moveTo(ca * l - sa * 15 - ca * 12, sa * l + ca * 15 - sa * 12); g.lineTo(ca * l, sa * l); g.lineTo(ca * l + sa * 15 - ca * 12, sa * l - ca * 15 - sa * 12); } neon(g, '#62c9f2', 2.6); },
    skip: (g, f, p, { R }) => { for (let i = 0; i < f.n; i++) { const q = p * 1.5 - i * .15; if (q <= 0 || q >= 1) continue; const w = R * 1.05 * q; g.globalAlpha = (1 - q) * .9; g.beginPath(); g.rect(-w, -w, w * 2, w * 2); neon(g, i % 2 ? '#a9e6ff' : '#62c9f2', 2); } },
    ascend: (g, f, p, { u, v }) => { const h = Math.min(v.h * .42, u * 7); g.globalAlpha = S(p * Math.PI) * .16; g.fillStyle = '#b98cff'; g.beginPath(); g.moveTo(-u * .9, 0); g.lineTo(-u * .35, -h); g.lineTo(u * .35, -h); g.lineTo(u * .9, 0); g.fill(); g.beginPath(); for (let i = 0; i < 5; i++) { const q = p * 1.5 - i * .1; if (q <= 0 || q >= 1) continue; const y = -u - (h - u) * q; g.moveTo(0, y - 9); g.lineTo(7, y); g.lineTo(0, y + 9); g.lineTo(-7, y); g.closePath(); } g.globalAlpha = S(p * Math.PI); neon(g, '#cbb0ff', 1.7); },
    rebirth: (g, f, p, { u, R }) => { const k = Math.min(1, p * 2.2), e = 1 - Math.pow(1 - k, 3); g.globalAlpha = 1 - p; g.beginPath(); for (const m of [-1, 1]) for (let i = 0; i < 6; i++) { const a = .1 - i * .26, l = (R * .95 - i * R * .1) * e; g.moveTo(m * C(a) * u, S(a) * u); g.lineTo(m * C(a - .16) * l, S(a - .16) * l); g.lineTo(m * C(a - .2) * u * 1.2, S(a - .2) * u * 1.2); } g.fillStyle = 'rgba(255,138,74,.2)'; g.fill(); neon(g, '#ffb45e', 2); g.beginPath(); g.arc(0, 0, R * p * 1.2, 0, TAU); neon(g, '#ffd98a', 3 * (1 - p) + .5); }
  };
  K.cardShown = { tower: Object.keys(TOWER), fx: Object.keys(FX) };
})();
