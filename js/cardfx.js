/* Wat je van de kaarten op het veld ziet. Alles hangt aan de echte stand van het gevecht, zodat het beeld nooit iets anders zegt dan de regels. */
(() => {
  const TAU = Math.PI * 2, K = LKUI, hex = (g, r, a = 0) => { g.beginPath(); for (let i = 0; i < 6; i++) g[i ? 'lineTo' : 'moveTo'](Math.cos(a + i * TAU / 6) * r, Math.sin(a + i * TAU / 6) * r); g.closePath(); };
  const glow = (g, col, w) => { g.strokeStyle = col; g.globalAlpha *= .25; g.lineWidth = w * 4; g.stroke(); g.globalAlpha *= 4; g.lineWidth = w; g.stroke(); };
  const arc = (g, r, a, b, col, w) => { g.beginPath(); g.arc(0, 0, r, a, b); glow(g, col, w); };
  const bolt = (g, x0, y0, x1, y1, n, j, s) => { g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i < n; i++) { const v = Math.sin(i * 91.7 + s * 47.3) * 43758.5, o = (v - Math.floor(v) - .5) * j, q = i / n, l = Math.hypot(x1 - x0, y1 - y0) || 1; g.lineTo(x0 + (x1 - x0) * q - (y1 - y0) / l * o, y0 + (y1 - y0) * q + (x1 - x0) / l * o); } g.lineTo(x1, y1); };
  const add = (view, o, max = 40) => { const l = view.cf || (view.cf = []); if (l.length < max) l.push(Object.assign({ t: 0 }, o)); };
  /* gebeurtenissen uit het gevecht; true = afgehandeld */
  K.cardEvent = (view, t, a, b, c) => {
    if (t === 'burst') add(view, { k: 'burst', x: a.x, y: a.y, c: b, R: c, l: .34 }, 20);
    else if (t === 'beam') add(view, { k: 'beam', x: a, y: b, l: .22 }, 30);
    else if (t === 'exec') add(view, { k: 'exec', x: a.x, y: a.y, l: .4 }, 24);
    else if (t === 'over') add(view, { k: 'over', x: a.x, y: a.y, X: b.x, Y: b.y, l: .28, s: Math.random() * 99 }, 24);
    else if (t === 'first') add(view, { k: 'first', x: a.x, y: a.y, l: .3 }, 16);
    else if (t === 'echo') { add(view, { k: 'echo', l: .8, t: -.18 }); }
    else if (t === 'purge') { add(view, { k: 'purge', l: 1.1 }, 99); }
    else if (t === 'back') add(view, { k: 'back', x: a.x, y: a.y, l: .24, s: Math.random() * 99 }, 24);
    else if (t === 'aegis') { if (a) add(view, { k: 'aegis', l: .5 }, 24); }
    else if (t === 'skip') return true;
    else if (t === 'fire' && a) { view.aim = Math.atan2(a.y, a.x); return false; } else return false; return true;
  };
  K.cardFx = (view, g, r, time, dt, z, R) => {
    const G = LK.G, s = r.s, M = s.M, on = id => G.S.eq.includes(id); g.save(); g.lineCap = 'butt';
    if (on('c_slow')) for (let i = 0; i < 3; i++) { const q = (i + .5) / 3; g.globalAlpha = .13; g.strokeStyle = '#7fb6e8'; g.lineWidth = 1.2; g.setLineDash([10, 14]); g.beginPath(); g.arc(0, 0, R * (1.15 - q * .6), 0, TAU); g.stroke(); g.setLineDash([]); }
    g.globalAlpha = 1;
    if (on('c_long')) { g.fillStyle = 'rgba(98,201,242,.05)'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.arc(0, 0, R * .7, 0, TAU, true); g.fill(); g.strokeStyle = 'rgba(98,201,242,.28)'; g.lineWidth = 1; g.setLineDash([2, 7]); g.beginPath(); g.arc(0, 0, R * .7, 0, TAU); g.stroke(); g.setLineDash([]); }
    if (on('c_close')) { g.fillStyle = 'rgba(226,135,93,.07)'; g.strokeStyle = 'rgba(226,135,93,.38)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, R * .3, 0, TAU); g.fill(); g.stroke(); }
    /* Charged Shot: tien streepjes, het laatste schot is zwaar */
    if (on('c_charged')) { const n = r.shots % 10; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU; g.fillStyle = i < n ? '#f0d48a' : 'rgba(240,212,138,.2)'; g.save(); g.rotate(a); g.fillRect(7.2 * z, -1.2, .9 * z, 2.4); g.restore(); } }
    if (on('c_twin')) { view.aimS = view.aimS === undefined ? (view.aim || 0) : view.aimS + Math.atan2(Math.sin((view.aim || 0) - view.aimS), Math.cos((view.aim || 0) - view.aimS)) * Math.min(1, dt * 14); g.save(); g.rotate(view.aimS); for (const y of [-1.5, 1.5]) { g.fillStyle = '#14100a'; g.strokeStyle = '#ffc870'; g.lineWidth = 1.6; g.beginPath(); g.rect(4.6 * z, (y - .55) * z, 3.6 * z, 1.1 * z); g.fill(); g.stroke(); } g.restore(); }
    for (const b of r.b) { if (!b.big && !b.tw) continue; g.save(); g.translate(b.x * z, b.y * z); g.rotate(b.a); if (b.big) { g.fillStyle = 'rgba(240,212,138,.25)'; g.fillRect(-26, -5, 32, 10); g.fillStyle = '#fff0c4'; g.fillRect(-16, -2.2, 22, 4.4); } else { g.fillStyle = '#ffc870'; g.fillRect(-13, -1, 17, 2); } g.restore(); }
    /* Overdrive: 10 van elke 45 seconden aan; daartussen laadt de boog op */
    if (M.xDrive) { const p = r.t % 45, a = -Math.PI / 2; if (p < 10) { arc(g, 9.2 * z, a, a + TAU * (1 - p / 10), '#ff9d5c', 2.2); for (let i = 0; i < 6; i++) { g.save(); g.rotate(time * 2.4 + i * TAU / 6); g.fillStyle = 'rgba(255,157,92,.75)'; g.beginPath(); g.moveTo(9.8 * z, -2.4); g.lineTo(12 * z, 0); g.lineTo(9.8 * z, 2.4); g.fill(); g.restore(); } } else { g.strokeStyle = 'rgba(255,157,92,.45)'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 9.2 * z, a, a + TAU * (p - 10) / 35); g.stroke(); } }
    /* Retaliation: een rode punt per opgevangen klap, tot dertig */
    if (M.xAnger && r.anger) for (let i = 0; i < r.anger; i++) { g.save(); g.rotate(-Math.PI / 2 + i / 30 * TAU); g.fillStyle = 'rgba(240,71,92,.85)'; g.beginPath(); g.moveTo(8.4 * z, -2.6); g.lineTo((9.6 + r.anger * .07) * z, 0); g.lineTo(8.4 * z, 2.6); g.fill(); g.restore(); }
    /* Absolute Defense: stalen platen tegen de toren aan, dikker met de kaart; ze lichten op bij een klap */
    if (on('c_defA')) { const h = r.sinceHit < .15 ? 1 : 0; g.lineWidth = (.35 + Math.min(.5, M.xPlate * 110)) * z; g.strokeStyle = h ? '#ffffff' : 'rgba(174,190,214,.8)'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .12; g.beginPath(); g.arc(0, 0, 6.3 * z, a, a + TAU / 8 - .24); g.stroke(); } }
    /* Defense Percent: zeshoekig schild om de toren; elke zijde is een zesde van de sterkte die nog over is */
    if (M.xAegis) { const q = Math.max(0, Math.min(1, r.aeg / (s.hp * M.xAegis))), w = 15.6 * z; for (let i = 0; i < 6; i++) { const u = Math.max(0, Math.min(1, q * 6 - i)), a = -Math.PI / 2 + i * TAU / 6, b = a + TAU / 6, m = .06, X = t => (Math.cos(a) * (1 - t) + Math.cos(b) * t) * w, Y = t => (Math.sin(a) * (1 - t) + Math.sin(b) * t) * w; g.globalAlpha = 1; g.strokeStyle = 'rgba(106,168,255,.16)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(m), Y(m)); g.lineTo(X(1 - m), Y(1 - m)); g.stroke(); if (!u) continue; g.beginPath(); g.moveTo(X(m), Y(m)); g.lineTo(X(m + (1 - 2 * m) * u), Y(m + (1 - 2 * m) * u)); glow(g, r.aegT > 0 ? '#ffffff' : '#6aa8ff', r.aegT > 0 ? 3 : 2); } g.globalAlpha = 1; }
    /* Perk Power: een lichtje per gekozen perk */
    if (M.xPerkAll) { let n = 0; for (const id in r.perks) n += r.perks[id]; const c = Math.min(n, 60); g.fillStyle = '#c9a2ff'; for (let i = 0; i < c; i++) { const k = Math.floor(i / 20), m = Math.min(20, c - k * 20); g.save(); g.rotate(time * (k % 2 ? -.05 : .05) + i / m * TAU); g.translate((12.1 + k * .9) * z, 0); g.rotate(TAU / 8); g.globalAlpha = .3; g.fillRect(-4, -4, 8, 8); g.globalAlpha = 1; g.fillRect(-2, -2, 4, 4); g.restore(); } }
    /* Purge: de ring laadt op en licht op als hij klaar is */
    if (M.xPurge) { const D = LK.D, q = G.purgeReady(r) ? 1 : Math.max(0, (r.wave - r.pgUsed) / D.PURGE_CD), a = -Math.PI / 2; g.globalAlpha = q < 1 ? .4 : .65; if (q < 1) { g.strokeStyle = '#ffe9d2'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 10.1 * z, a, a + TAU * q); g.stroke(); } else arc(g, 10.1 * z, 0, TAU, '#ffe9d2', 1.4); g.globalAlpha = 1; }
    if (M.xRail && r.railT < .8) { const q = 1 - Math.max(0, r.railT) / .8; g.globalAlpha = q; hex(g, (11 - 4 * q) * z, time * 3); glow(g, '#cbb9ff', 1.4); g.globalAlpha = 1; }
    if (r.surge > 0) { const n = Math.floor(time * 14); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + time * .9; bolt(g, Math.cos(a) * 5.4 * z, Math.sin(a) * 5.4 * z, Math.cos(a + .5) * 10.5 * z, Math.sin(a + .5) * 10.5 * z, 5, 11, n + i * 7); glow(g, '#ffe08a', 1.3); } const a = -Math.PI / 2; g.strokeStyle = 'rgba(255,224,138,.6)'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 11 * z, a, a + TAU * Math.min(1, r.surge / 15)); g.stroke(); }
    if (r.inv > 0) { const q = r.inv / Math.max(1, M.xFailsafe), a = -Math.PI / 2; g.fillStyle = 'rgba(255,217,138,.1)'; hex(g, 11.4 * z, Math.PI / 6); g.fill(); glow(g, '#ffd98a', 2); arc(g, 13.2 * z, a, a + TAU * Math.min(1, q), '#fff0c4', 2); }
    if (M.xLowRegen && r.hp < s.hp * .4) for (let i = 0; i < 2; i++) { const q = (time * .45 + i / 2) % 1, x = Math.sin(i * 2.6) * 6 * z, y = (3 - 6 * q) * z; g.globalAlpha = Math.sin(q * Math.PI) * .5; g.fillStyle = '#8fd48a'; g.fillRect(x - 5, y - 1.4, 10, 2.8); g.fillRect(x - 1.4, y - 5, 2.8, 10); g.globalAlpha = 1; }
    /* op de vijanden: Stasis Rounds en Containment Field */
    let k = 0; for (const e of r.e) { if (e.dead) continue; const q = Math.max(8, e.sz * z * 1.25);
      if (M.xUwMark && e.umT > r.t) { g.save(); g.translate(e.x * z, e.y * z); g.strokeStyle = 'rgba(255,122,190,.9)'; g.lineWidth = 1.6; const w = q * 1.15, c = w * .4; g.beginPath(); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(x * w, y * (w - c)); g.lineTo(x * w, y * w); g.lineTo(x * (w - c), y * w); } g.stroke(); g.restore(); }
      if (e.chT > 0 && M.xChill && k++ < 40) { g.save(); g.translate(e.x * z, e.y * z); g.strokeStyle = 'rgba(170,220,255,.75)'; g.lineWidth = 1.4; for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(q * .95, 0); g.lineTo(q * 1.4, 0); g.moveTo(q * 1.12, -q * .13); g.lineTo(q * 1.25, 0); g.lineTo(q * 1.12, q * .13); g.stroke(); } g.restore(); }
      if (e.netT > 0) { const u = Math.min(1, e.netT / Math.max(1, M.xNet)), w = q * 1.7; g.save(); g.translate(e.x * z, e.y * z); g.fillStyle = 'rgba(185,166,255,.09)'; hex(g, w, 0); g.fill(); glow(g, '#b9a6ff', 1.6); hex(g, w, 0); g.clip(); g.strokeStyle = 'rgba(185,166,255,.4)'; g.lineWidth = 1; g.beginPath(); for (let i = -3; i <= 3; i++) { const o = (i + (time * .5) % 1) * w / 3; g.moveTo(o, -w); g.lineTo(o, w); g.moveTo(-w, o); g.lineTo(w, o); } g.stroke(); g.restore(); g.save(); g.translate(e.x * z, e.y * z); g.strokeStyle = '#efeaff'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, w * 1.12, -Math.PI / 2, -Math.PI / 2 + TAU * u); g.stroke(); g.restore(); } }
    /* losse effecten */
    const l = view.cf || (view.cf = []); for (let i = l.length - 1; i >= 0; i--) { const f = l[i]; f.t += dt; const q = f.t / f.l; if (q >= 1) { l.splice(i, 1); continue; } if (q < 0) continue; g.save(); g.globalAlpha = 1 - q;
      if (f.k === 'exec') { g.translate(f.x * z, f.y * z); const u = 13 * Math.min(1, q * 4) + 5; g.beginPath(); g.moveTo(-u, -u); g.lineTo(u, u); g.moveTo(u, -u); g.lineTo(-u, u); glow(g, '#ff6f86', 1.8); }
      else if (f.k === 'over') { const x = f.X * z, y = f.Y * z; bolt(g, f.x * z, f.y * z, x, y, 5, 14, f.s); glow(g, '#ffc870', 1.8); g.fillStyle = '#ffe2a8'; g.beginPath(); g.arc(x, y, 4 + 7 * q, 0, TAU); g.fill(); }
      else if (f.k === 'back') { const x = f.x * z, y = f.y * z, a = Math.atan2(y, x); g.beginPath(); g.moveTo(Math.cos(a) * 6 * z, Math.sin(a) * 6 * z); g.lineTo(x, y); glow(g, '#ff5d76', 2.4 * (1 - q) + .6); g.translate(x, y); g.rotate(a + TAU / 8); const u = 5 + 9 * q; g.beginPath(); g.rect(-u, -u, u * 2, u * 2); glow(g, '#ff9aa9', 1.4); }
      else if (f.k === 'aegis') { for (let i = 0; i < 6; i++) { g.save(); g.rotate(-Math.PI / 2 + (i + .5) * TAU / 6); g.translate((13.5 + 7 * q) * z, 0); g.rotate(q * (i % 2 ? 1.6 : -1.6)); g.beginPath(); g.moveTo(0, -5 * z); g.lineTo(0, 5 * z); glow(g, '#6aa8ff', 2); g.restore(); } }
      else if (f.k === 'first') { g.translate(f.x * z, f.y * z); g.beginPath(); for (let j = 0; j < 4; j++) { const a = j * TAU / 4 + .78; g.moveTo(Math.cos(a) * 7, Math.sin(a) * 7); g.lineTo(Math.cos(a) * (10 + 9 * q), Math.sin(a) * (10 + 9 * q)); } glow(g, '#eaf6ff', 1.4); }
      else if (f.k === 'burst') { g.translate(f.x * z, f.y * z); const u = f.R * z * Math.sqrt(q); g.strokeStyle = f.c; g.globalAlpha = 1 - q; g.lineWidth = 1.8; g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * TAU / 8; g.moveTo(Math.cos(a) * u * .55, Math.sin(a) * u * .55); g.lineTo(Math.cos(a) * u, Math.sin(a) * u); } g.stroke(); }
      else if (f.k === 'beam') { g.globalAlpha = 1 - q; g.beginPath(); g.moveTo(f.x * 6 * z, f.y * 6 * z); g.lineTo(f.x * R, f.y * R); glow(g, '#ff9a9a', 3.2 * (1 - q) + .8); }
      else if (f.k === 'echo') { arc(g, R * 1.1 * Math.sqrt(q), 0, TAU, '#cbb9ff', 2.6 * (1 - q) + .6); }
      else if (f.k === 'purge') { const u = Math.max(view.w, view.h) * .62 * (1 - Math.pow(1 - q, 2.4)); const c = g.createRadialGradient(0, 0, u * .55, 0, 0, u); c.addColorStop(0, 'rgba(255,255,255,0)'); c.addColorStop(1, 'rgba(255,236,214,.17)'); g.fillStyle = c; g.beginPath(); g.arc(0, 0, u, 0, TAU); g.fill(); g.beginPath(); g.arc(0, 0, u, 0, TAU); glow(g, '#fff4e4', 4 * (1 - q) + 1); }
      g.restore(); }
    g.restore();
  };
})();
