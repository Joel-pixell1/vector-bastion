/* Wapeneffecten over het slagveld heen. Het veld zelf staat in field.js. */
(() => {
  const TAU = Math.PI * 2;
  const rnd = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5; return v - Math.floor(v); };
  /* Effecten van wapens, muur, mijnen en vijandelijke schoten. Tekent over beide uiterlijken heen. */
  LKUI.overlay = (view, r, time, extra, dt) => {
    const { g, w, h, d } = view; if (!w) return; const G = LK.G, R = Math.min(w * .43, h * .43), z = R / r.s.range, U = r.uw;
    g.setTransform(d, 0, 0, d, 0, 0); g.save(); g.translate(w / 2, h / 2);
    const disc = (x, y, rad, c0, c1) => { const q = g.createRadialGradient(x, y, 0, x, y, rad); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill(); };
    LKUI.drawUltimates(view, g, r, time, dt, z, R);
    if (r.wallHp > 0) { g.strokeStyle = 'rgba(140,235,255,.85)'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, 9 * z, -Math.PI / 2, -Math.PI / 2 + TAU * r.wallHp / r.s.wall); g.stroke(); }
    if (r.s.M.xHalo) { const a = r.haA || 0, q = G.haloR(r) * z, f = g.createRadialGradient(0, 0, 4 * z, 0, 0, q); f.addColorStop(0, 'rgba(255,190,92,0)'); f.addColorStop(1, 'rgba(255,190,92,.16)'); g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, q, a, a + 1.4); g.fill(); for (const [c, l] of [['rgba(255,190,92,.16)', 5 * z * .9], ['rgba(255,190,92,.35)', 7], ['#ffe2a8', 2.4]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.arc(0, 0, q, a, a + 1.4); g.stroke(); } g.strokeStyle = 'rgba(255,190,92,.14)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke(); }
    if (r.s.M.xSentry) { const p = G.sentry(r), u = 2.1 * z; g.save(); g.translate(p.x * z, p.y * z); disc(0, 0, u * 2.4, 'rgba(255,190,92,.28)', 'rgba(255,190,92,0)'); g.rotate(r.senA || 0); g.fillStyle = '#14100a'; g.strokeStyle = '#ffc870'; g.lineWidth = 2; g.beginPath(); g.rect(-u * .8, -u * .8, u * 1.6, u * 1.6); g.fill(); g.stroke(); g.fillStyle = '#ffe2a8'; g.fillRect(u * .3, -u * .22, u * 1.3, u * .44); g.restore(); }
    /* Barrier: losse neonmuren; lichten op bij een klap, breken in stukken en komen bij de volgende golf weer omhoog */
    if (r.bar) { if (view.barOf !== r.bar) { view.barOf = r.bar; view.bar = r.bar.map(() => ({ hp: 0, up: 0, f: 0 })); view.shards = []; }
      const B = G.BAR, R0 = (B.R - .8) * z, R1 = (B.R + .8) * z, hw = B.W * .86;
      r.bar.forEach((q, i) => { const o = view.bar[i];
        if (q.hp > o.hp && !o.hp) o.up = 0; if (q.hp < o.hp) { o.f = 1; if (!q.hp && view.shards.length < 90) for (let k = 0; k < 9; k++) { const a = q.a + (k - 4) / 4 * hw, v = 18 + 26 * rnd(k, i + time); view.shards.push({ x: Math.cos(a) * B.R * z, y: Math.sin(a) * B.R * z, vx: Math.cos(a + (rnd(k, 3) - .5)) * v, vy: Math.sin(a + (rnd(k, 3) - .5)) * v, a: a + 1.57, t: 0 }); } }
        o.hp = q.hp; o.f = Math.max(0, o.f - dt * 4); if (!q.hp) { g.strokeStyle = 'rgba(178,160,240,.16)'; g.lineWidth = 1; g.setLineDash([3, 5]); g.beginPath(); g.arc(0, 0, B.R * z, q.a - hw, q.a + hw); g.stroke(); g.setLineDash([]); return; }
        o.up = Math.min(1, o.up + dt * 3.2); const u = 1 - Math.pow(1 - o.up, 3), A = hw * u, sh = o.f * 2.5, P = (rad, a) => [Math.cos(a) * (rad - sh), Math.sin(a) * (rad - sh)], half = q.hp <= B.HP / 2 + 1e-6;
        g.globalAlpha = u; g.beginPath(); for (const [k, [rad, a]] of [[R0, -A], [R1, -A], [R1 * 1.012, 0], [R1, A], [R0, A], [R0 * 1.012, 0]].entries()) g[k ? 'lineTo' : 'moveTo'](...P(rad, q.a + a)); g.closePath();
        g.fillStyle = half ? 'rgba(38,31,62,.75)' : 'rgba(58,48,96,.9)'; g.fill(); g.strokeStyle = 'rgba(178,160,240,.22)'; g.lineWidth = 7; g.stroke(); g.strokeStyle = o.f > .05 ? '#ffffff' : half ? '#8d7cc4' : '#c3b4f7'; g.lineWidth = 1.8; g.stroke();
        for (const s of [-1, 1]) { const [x, y] = P(B.R * z, q.a + A * s); g.save(); g.translate(x, y); g.rotate(q.a); g.fillStyle = half ? '#8d7cc4' : '#d9cfff'; g.fillRect(-1.25 * z, -2, 2.5 * z, 4); g.restore(); }
        if (half) { g.strokeStyle = '#efeaff'; g.lineWidth = 1.2; g.beginPath(); [[R1, .1], [B.R * z, -.12], [B.R * z, .16], [R0, -.02]].forEach(([rad, a], k) => g[k ? 'lineTo' : 'moveTo'](...P(rad, q.a + a * hw * 2))); g.stroke(); }
        if (o.f > 0) { g.globalAlpha = o.f * .6; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(...P(R0, q.a - A)); g.lineTo(...P(R1, q.a - A)); g.lineTo(...P(R1, q.a + A)); g.lineTo(...P(R0, q.a + A)); g.fill(); } g.globalAlpha = 1; });
      view.shards = view.shards.filter(p => (p.t += dt) < .6); for (const p of view.shards) { p.x += p.vx * dt; p.y += p.vy * dt; g.save(); g.globalAlpha = 1 - p.t / .6; g.translate(p.x, p.y); g.rotate(p.a + p.t * 5); g.fillStyle = '#c3b4f7'; g.fillRect(-5, -2, 10, 4); g.restore(); } }
    LKUI.cardFx(view, g, r, time, dt, z, R);
    for (const m of r.mines) { const p = .6 + .4 * Math.sin(time * 5 + m.x); g.fillStyle = `rgba(255,214,120,${.35 * p})`; g.beginPath(); g.arc(m.x * z, m.y * z, 8, 0, TAU); g.fill(); g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(m.x * z, m.y * z, 2.8, 0, TAU); g.fill(); }
    for (const b of r.eb) { g.fillStyle = 'rgba(214,120,255,.35)'; g.beginPath(); g.arc(b.x * z, b.y * z, 7, 0, TAU); g.fill(); g.fillStyle = '#f0d0ff'; g.beginPath(); g.arc(b.x * z, b.y * z, 3, 0, TAU); g.fill(); }
    for (const e of r.e) if (e.gold && !e.dead) { const q = Math.max(9, e.sz * z * 1.5); g.strokeStyle = '#d3ad55'; g.lineWidth = 1; g.strokeRect(e.x * z - q, e.y * z - q, q * 2, q * 2); }
    if (r.tgt && !r.tgt.dead) { const e = r.tgt, q = Math.max(12, e.sz * z * 1.7); g.strokeStyle = '#fff0b8'; g.lineWidth = 1.2; g.setLineDash([q * .8, q * .77]); g.lineDashOffset = time * 14; g.beginPath(); g.arc(e.x * z, e.y * z, q, 0, TAU); g.stroke(); g.setLineDash([]); }
    for (let i = extra.length - 1; i >= 0; i--) {
      const f = extra[i]; f.t += dt; const q = f.t / f.l; if (q >= 1) { extra.splice(i, 1); continue; } g.globalAlpha = 1 - q;
      if (f.k === 'chain') { for (const [c, l] of [['rgba(98,201,242,.28)', 4], ['#d8eefa', 1.1]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); for (let j = 0; j < f.p.length; j += 2) { const x = f.p[j] * z, y = f.p[j + 1] * z; if (!j) g.moveTo(x, y); else { const px = f.p[j - 2] * z, py = f.p[j - 1] * z; for (let k = 1; k < 4; k++) g.lineTo(px + (x - px) * k / 4 + (rnd(j + k, f.s) - .5) * 14, py + (y - py) * k / 4 + (rnd(j + k, f.s + 1) - .5) * 14); g.lineTo(x, y); } } g.stroke(); } }
      else if (f.k === 'boom') { disc(f.x * z, f.y * z, 10 * z * (.4 + q * .7), f.c + '66', f.c + '00'); g.strokeStyle = '#fff4d8'; g.lineWidth = 2.5 * (1 - q); g.beginPath(); g.arc(f.x * z, f.y * z, 10 * z * q, 0, TAU); g.stroke(); }
      else if (f.k === 'rail') { const L = Math.max(w, h); for (const [c, l] of [['rgba(185,166,255,.22)', 10 * z], ['rgba(203,185,255,.5)', 4 * z], ['#ffffff', 1.4 * z]]) { g.strokeStyle = c; g.lineWidth = l * (1 - q); g.beginPath(); g.moveTo(0, 0); g.lineTo(f.x * L, f.y * L); g.stroke(); } }
      else if (f.k === 'ring') { g.strokeStyle = f.c; g.lineWidth = 3 * (1 - q) + .75; g.beginPath(); g.arc(0, 0, f.r * z * Math.sqrt(q), 0, TAU); g.stroke(); }
      g.globalAlpha = 1;
    }
    g.restore();
    if (extra.red > 0) { extra.red = Math.max(0, extra.red - dt * 1.6); const q = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .65); q.addColorStop(0, 'rgba(255,40,70,0)'); q.addColorStop(1, `rgba(255,40,70,${.2 * extra.red})`); g.fillStyle = q; g.fillRect(0, 0, w, h); }
  };
})();
