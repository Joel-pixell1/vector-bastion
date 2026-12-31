/* Battlefield renderer: neon geometry on a dark grid. It only draws; the game owns the simulation.
   const view = new LKUI.FieldView(canvas);
   view.draw(state, dt)  // once per frame
   state = {
     range,                                // world units; tower is at 0,0. Scale: min(w,h)*.43 / range (same as LKUI.overlay)
     tower: { hp, maxHp, hit },            // hit: 0..1 flash after damage
     enemies: [{ id, type, x, y, r, hp, maxHp, hit, boss, ghost }],   // type = id from D.EN; ghost: true while untouchable
     shots:   [{ x, y, px, py, crit }],  orbs: [{ x, y }],  time
   }
   view.burst(x, y, type, n)  view.number(x, y, text, crit, color)  view.ring(radius)   // one-off effects */
window.LKUI = window.LKUI || {};
(() => {
  const TAU = Math.PI * 2, FR = 12;
  // [line, fill, bright]
  const COL = {
    basic: ['#e25d74', '#170c12', '#f3c3cc'], fast: ['#d8b04f', '#16120a', '#f0dfb4'], tank: ['#d9764f', '#170f0b', '#f1cdbd'], ranged: ['#9c84d4', '#110f1a', '#dcd2f2'],
    split: ['#4db59c', '#0a1513', '#c2e8de'], mini: ['#4db59c', '#0a1513', '#c2e8de'], shield: ['#5a9fdb', '#0b1219', '#c8e0f5'], vamp: ['#c9476a', '#160a0f', '#eebccb'],
    heal: ['#79b56c', '#0e150c', '#d0e8ca'], ghost: ['#a5adbf', '#0f1117', '#e8ebf2'], anchor: ['#c98a4c', '#16100a', '#edd4ba'], eater: ['#7f62c0', '#0f0c18', '#d2c6ec'],
    boss: ['#f0475c', '#180a0d', '#f8c4cb'], titan: ['#e8ebf2', '#11131a', '#ffffff']
  };
  LKUI.enemyColors = COL;
  const poly = (g, n, r, a = 0, x = 0, y = 0) => { g.beginPath(); for (let i = 0; i < n; i++) { const q = a + i / n * TAU; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * r, y + Math.sin(q) * r); } g.closePath(); };
  const line = (g, col, lw) => { g.strokeStyle = col; g.lineWidth = lw * .6; g.stroke(); }, fill = (g, col) => { g.fillStyle = col; g.fill(); };
  const S4 = TAU / 8, body = (g, c, n, r, a = 0, x = 0, y = 0, lw = .14) => { poly(g, n, r, a, x, y); fill(g, c[1]); line(g, c[0], lw); };
  const dot = (g, col, n, r, a = 0, x = 0, y = 0) => { poly(g, n, r * .72, a, x, y); fill(g, col); };
  // radius 1, front faces +x, p = animation phase 0..1. A shape tells you the enemy before its colour does.
  const ART = {
    basic(g, c) { body(g, c, 4, 1.2, S4); dot(g, c[0], 4, .42, S4); },
    fast(g, c, p) { body(g, c, 3, 1.15); dot(g, c[2], 3, .42); for (let i = 0; i < 2; i++) { g.globalAlpha = .8 - i * .35 - .2 * Math.sin(p * TAU); g.beginPath(); g.moveTo(-.86 - i * .3, -.62 + i * .16); g.lineTo(-.86 - i * .3, .62 - i * .16); line(g, c[0], .13); } g.globalAlpha = 1; },
    tank(g, c) { body(g, c, 6, 1.16, 0, 0, 0, .2); poly(g, 6, .74); line(g, c[0], .1); dot(g, c[2], 6, .32); },
    ranged(g, c, p) { g.beginPath(); g.rect(.6 - .08 * Math.sin(p * TAU), -.2, .72, .4); fill(g, c[1]); line(g, c[0], .13); body(g, c, 5, 1.04, Math.PI); dot(g, c[2], 5, .36, Math.PI); },
    split(g, c, p) { const o = .58 + .05 * Math.sin(p * TAU); for (let i = 0; i < 3; i++) { const a = i * TAU / 3, x = Math.cos(a) * o, y = Math.sin(a) * o; body(g, c, 4, .62, S4 + a, x, y); dot(g, c[2], 4, .2, S4 + a, x, y); } },
    mini(g, c) { body(g, c, 4, 1.15, S4, 0, 0, .22); dot(g, c[2], 4, .38, S4); },
    shield(g, c, p) { body(g, c, 6, .92, 0, -.2); dot(g, c[0], 6, .32, 0, -.2); g.beginPath(); const x = .05 * Math.sin(p * TAU); g.moveTo(.35 + x, -1.12); g.lineTo(.98 + x, -.6); g.lineTo(.98 + x, .6); g.lineTo(.35 + x, 1.12); line(g, c[2], .2); },
    vamp(g, c, p) { body(g, c, 4, 1.2); const k = .52 + .1 * Math.sin(p * TAU); dot(g, c[0], 4, k); dot(g, '#07060f', 4, k * .5); for (const m of [-1, 1]) { g.beginPath(); g.moveTo(.74, .46 * m); g.lineTo(1.3, .3 * m); g.lineTo(.96, .2 * m); g.closePath(); fill(g, c[2]); } },
    heal(g, c, p) { body(g, c, 8, 1.08, TAU / 16); const k = .56 + .07 * Math.sin(p * TAU); g.fillStyle = c[2]; g.fillRect(-.07, -k, .14, k * 2); g.fillRect(-k, -.07, k * 2, .14); },
    ghost(g, c, p) { g.globalAlpha = .5; poly(g, 4, 1.2, S4); fill(g, c[1]); g.globalAlpha = .95; g.setLineDash([.36, .24]); g.lineDashOffset = -p * 1.2; line(g, c[0], .13); g.setLineDash([]); g.globalAlpha = .8; poly(g, 4, .5, S4); line(g, c[2], .1); g.globalAlpha = 1; },
    anchor(g, c) { for (let i = 0; i < 4; i++) body(g, c, 4, .42, S4, Math.cos(S4 + i * TAU / 4) * 1.18, Math.sin(S4 + i * TAU / 4) * 1.18, .12); body(g, c, 4, 1.1, S4, 0, 0, .2); dot(g, c[0], 4, .58, S4); dot(g, c[1], 4, .28, S4); },
    eater(g, c, p) { body(g, c, 7, 1.12); for (let i = 0; i < 2; i++) { const q = (p + i / 2) % 1; g.globalAlpha = Math.sin(q * Math.PI); poly(g, 7, 1 - q * .7); line(g, c[2], .08); } g.globalAlpha = 1; dot(g, '#07060f', 7, .34); },
    boss(g, c, p) { body(g, c, 4, 1.2, p * TAU / 4, 0, 0, .08); body(g, c, 4, 1.2, S4 + p * TAU / 4, 0, 0, .08); body(g, c, 8, .82, TAU / 16, 0, 0, .09); poly(g, 8, .56, TAU / 16); line(g, c[2], .05); dot(g, c[2], 4, .34); },
    titan(g, c, p) { body(g, c, 6, 1.22, 0, 0, 0, .08); poly(g, 4, .98, p * TAU / 4); line(g, '#ff3355', .08); body(g, c, 6, .56, 0, 0, 0, .07); dot(g, '#ff3355', 6, .27); for (let i = 0; i < 6; i++) dot(g, c[0], 4, .13, 0, Math.cos(i * TAU / 6) * 1.22, Math.sin(i * TAU / 6) * 1.22); }
  };
  // glow > 0 adds the neon halo; meant for sprites and stills, not for a per-frame loop
  LKUI.drawEnemy = (g, type, x, y, r, angle = 0, phase = 0, glow = 0) => {
    const c = COL[type] || COL.basic, f = ART[type] || ART.basic; g.save(); g.translate(x, y); g.rotate(angle); g.scale(r, r); g.lineJoin = 'round';
    if (glow) { g.save(); g.shadowColor = c[0]; g.shadowBlur = glow; f(g, c, phase); g.restore(); } f(g, c, phase); g.restore();
  };
  /* The tower: hexagon frames turning around a bright core. r = radius, t = seconds. */
  LKUI.drawTower = (g, x, y, r, t = 0, hit = 0) => {
    const edge = hit > .05 ? '#e25d74' : '#62c9f2'; g.save(); g.translate(x, y); g.lineJoin = 'miter';
    const l = g.createRadialGradient(0, 0, 0, 0, 0, r * 2); l.addColorStop(0, hit > .05 ? 'rgba(226,93,116,.28)' : 'rgba(98,201,242,.2)'); l.addColorStop(1, 'rgba(98,201,242,0)'); g.fillStyle = l; g.beginPath(); g.arc(0, 0, r * 2, 0, TAU); g.fill();
    g.scale(r, r); poly(g, 6, 1, Math.PI / 6); fill(g, '#090d14'); line(g, edge, .05 + .07 * Math.min(1, 34 / r));
    poly(g, 6, .7, t * .35); line(g, edge, .05); poly(g, 4, .46, t * -.6); line(g, '#a9dff5', .05); dot(g, '#e8f6fc', 6, .22 + .015 * Math.sin(t * 3), Math.PI / 6); g.restore();
  };
  // static layer shared by the battlefield and the start screen
  const floor = (w, h, d, cx, cy, R, ringR) => {
    const c = document.createElement('canvas'); c.width = w * d; c.height = h * d; const g = c.getContext('2d'); g.scale(d, d); g.fillStyle = '#07080d'; g.fillRect(0, 0, w, h);
    const S = Math.max(26, R / 7), grid = col => { g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); for (let x = cx % S; x < w; x += S) { g.moveTo(x, 0); g.lineTo(x, h); } for (let y = cy % S; y < h; y += S) { g.moveTo(0, y); g.lineTo(w, y); } g.stroke(); };
    grid('#11141d'); const e = g.createRadialGradient(cx, cy, R, cx, cy, Math.max(R * 2.4, w * .55)); e.addColorStop(0, 'rgba(7,8,13,0)'); e.addColorStop(1, 'rgba(7,8,13,.9)'); g.fillStyle = e; g.fillRect(0, 0, w, h);
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); const l = g.createRadialGradient(cx, cy, 0, cx, cy, R); l.addColorStop(0, '#0f1825'); l.addColorStop(1, '#090c13'); g.fillStyle = l; g.fillRect(cx - R, cy - R, R * 2, R * 2); grid('rgba(130,160,190,.07)'); g.restore();
    for (const q of ringR || []) { g.strokeStyle = 'rgba(98,201,242,.08)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R * q, 0, TAU); g.stroke(); }
    g.strokeStyle = 'rgba(98,201,242,.07)'; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke(); g.strokeStyle = '#4a9cbd'; g.lineWidth = 1.25; g.stroke(); return c;
  };
  const DROP = { coins: ['coin', '#e3bf62'], gems: ['gem', '#7cc3e6'], stones: ['stones', '#e29dc0'], shards: ['shards', '#9ad098'] };
  class FieldView {
    constructor(canvas) { this.c = canvas; this.g = canvas.getContext('2d'); this.fx = []; this.sprites = new Map(); this.ro = new ResizeObserver(() => this.keep()); this.ro.observe(canvas); this.resize(); }
    /* andere maat: het vorige beeld blijft staan tot het volgende getekend is, anders is er een beeld lang niets te zien */
    keep() { const c = this.c; if (!c.width || !c.height) { this.resize(); return; } const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c, 0, 0); this.resize(); const g = this.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(o, 0, 0, c.width, c.height); g.restore(); }
    resize() { const d = Math.min(LKUI.res || (matchMedia('(pointer: coarse)').matches ? 1.5 : 2), devicePixelRatio || 1), w = this.c.clientWidth, h = this.c.clientHeight; if (!w || !h) return; Object.assign(this, { w, h, d, key: '' }); this.c.width = w * d; this.c.height = h * d; this.sprites.clear(); }
    sprite(type, px, f) {
      const q = Math.max(6, Math.round(px / 2) * 2), k = type + q + '_' + f; let s = this.sprites.get(k);
      if (!s) { s = document.createElement('canvas'); const S = Math.ceil((q * 3.3 + 24) * this.d); s.width = s.height = S; LKUI.drawEnemy(s.getContext('2d'), type, S / 2, S / 2, q * this.d, 0, f / FR, (this.calm && !/^(boss|titan|fugitive|meteor|rift)$/.test(type) ? 5 : 9) * this.d); s.sz = S / this.d; this.sprites.set(k, s); }
      return s;
    }
    burst(x, y, type = 'basic', n = 9) { if (this.fx.length > 260) return; const col = COL[type] || COL.basic; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 25 + Math.random() * 85; this.fx.push({ k: 'p', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, l: .35 + Math.random() * .4, r: 2 + Math.random() * 2, a, c: col[i % 3 ? 0 : 2] }); } }
    number(x, y, text, crit, col) { if (this.fx.length < 260) this.fx.push({ k: 'n', x: x + (Math.random() - .5) * 5, y, t: 0, l: crit ? .95 : .65, s: text, crit, c: col }); }
    /* wat een vijand laat vallen: symbool en aantal. Drops vlak bij elkaar of te veel tegelijk worden een getal */
    drop(kind, x, y, n) { const l = this.fx.filter(p => p.k === 'd' && p.kind === kind); let o = l.find(p => p.t < .35 && Math.hypot(p.x - x, p.y - y) < 14); if (!o && l.length > (this.calm ? LKUI.calm.n('drops') : 5)) o = l[l.length - 1]; if (o) { o.n += n; o.t = Math.min(o.t, .15); return; } this.fx.push({ k: 'd', kind, x, y, n, t: 0, l: 1.1, row: this.fx.filter(p => p.k === 'd' && p.t < .1 && p.x === x && p.y === y).length }); }
    ring(radius) { this.fx.push({ k: 'w', x: 0, y: 0, t: 0, l: .8, r: radius }); }
    draw(S, dt) {
      if (!this.w) this.resize(); if (!this.w) return;
      const { g, w, h, d } = this, cx = w / 2, cy = h / 2, R = Math.min(w, h) * .43, z = R / S.range, t = S.time, K = R | 0;
      if (this.key !== K) { this.key = K; this.bg = floor(w, h, d, cx, cy, R, [.33, .66]); }
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(LKUI.backdrop ? LKUI.backdrop(this, R, t) : this.bg, 0, 0); g.setTransform(d, 0, 0, d, 0, 0); g.save(); g.translate(cx, cy); if (LKUI.ground) LKUI.ground(this, g, z, R, t, dt);
      for (const e of S.enemies) {
        const x = e.x * z, y = e.y * z, r = Math.max(7, e.r * z); if (Math.abs(x) > cx + r * 2 || Math.abs(y) > cy + r * 2) continue;
        const s = this.sprite(e.type, r, ((t * .8 + e.id * .37) % 1 * FR) | 0), k = s.sz * (1 + (e.hit > 0 ? e.hit * .16 : 0)); g.globalAlpha = (e.ghost ? .25 : 1) * (e.boss || !this.calm ? 1 : LKUI.calm.foe());
        g.save(); if (LKUI.impact) LKUI.impact.dent(g, e.id, x, y, r); g.translate(x, y); g.rotate(e.face === undefined ? Math.atan2(-y, -x) : e.face); g.drawImage(s, -k / 2, -k / 2, k, k); if (e.hit > .3) { g.globalCompositeOperation = 'lighter'; g.globalAlpha *= e.hit * (this.calm ? .4 - .25 * LKUI.calm.load : .7); g.drawImage(s, -k / 2, -k / 2, k, k); } g.restore(); g.globalAlpha = 1;
        if (e.hp < e.maxHp && e.type !== 'coil') { const W = Math.max(S.exec ? 26 : 18, r * 1.9), p = Math.max(0, e.hp / e.maxHp), Y = y - r * 1.4 - 6; g.fillStyle = '#05060f'; g.fillRect(x - W / 2 - 1, Y - 1, W + 2, 4); g.fillStyle = (COL[e.type] || COL.basic)[0]; g.fillRect(x - W / 2, Y, W * p, 2); if (S.exec) { g.fillStyle = '#fff'; g.fillRect(x - W / 2 + W * S.exec - .5, Y - 2, 1, 6); } }
      }
      LKUI.drawTower(g, 0, 0, Math.max(20, R * .125), t, S.tower.hit);
      for (const o of S.orbs || []) { g.save(); g.translate(o.x * z, o.y * z); g.rotate(t * 3); poly(g, 4, 7); fill(g, '#0b1219'); line(g, '#62c9f2', 2.5); g.restore(); }
      for (const s of S.shots) { const k = s.crit ? 1.4 : 1; g.save(); g.translate(s.x * z, s.y * z); g.rotate(Math.atan2(s.y - s.py, s.x - s.px)); g.fillStyle = s.crit ? '#e25d74' : '#62c9f2'; g.fillRect(-13 * k, -.8 * k, 12 * k, 1.6 * k); g.fillStyle = '#f2f7fa'; g.fillRect(-3 * k, -1 * k, 5 * k, 2 * k); g.restore(); }
      this.fx = this.fx.filter(p => (p.t += dt) < p.l); g.textAlign = 'center';
      for (const p of this.fx) {
        const q = p.t / p.l, x = p.x * z, y = p.y * z; g.globalAlpha = 1 - q * q;
        if (p.k === 'p') { p.x += p.vx * dt / z; p.y += p.vy * dt / z; p.vx *= .95; p.vy *= .95; const s = p.r * (1 - q * .6); g.save(); g.translate(x, y); g.rotate(p.a + p.t * 5); g.fillStyle = p.c; g.fillRect(-s / 2, -s / 2, s, s); g.restore(); }
        else if (p.k === 'w') { g.strokeStyle = '#62c9f2'; g.lineWidth = 2 * (1 - q); g.beginPath(); g.arc(0, 0, p.r * z * q, 0, TAU); g.stroke(); }
        else if (p.k === 'd') { const [ic, col] = DROP[p.kind], s = '+' + LK.G.fmt(p.n), Y = y - 14 - q * 26 - p.row * 22; g.font = '600 18px "Saira Condensed",sans-serif'; const w = g.measureText(s).width, X = x - (w + 21) / 2; g.textAlign = 'left'; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = '#060711'; g.strokeText(s, X, Y); g.fillStyle = col; g.fillText(s, X, Y); LKUI.drawIcon(g, ic, X + w + 13, Y - 6, 18, col, col + '40'); g.textAlign = 'center'; }
        else { g.font = `600 ${p.crit ? 17 : 14}px "Saira Condensed",sans-serif`; g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = '#060711'; const Y = y - 16 - q * 24; g.strokeText(p.s, x, Y); g.fillStyle = p.c || (p.crit ? '#f0b9c3' : '#c9cfdb'); g.fillText(p.s, x, Y); }
      }
      g.globalAlpha = 1; g.restore();
    }
  }
  LKUI.FieldView = FieldView;

  /* Start screen: the tower large, enemies drifting in around it. */
  const DRIFT = [['basic', .1, 1.55, 20], ['tank', 2.72, 1.55, 30], ['ranged', 3.55, 1.45, 24], ['shield', 5.72, 1.6, 26], ['split', 3.05, 2.1, 24], ['boss', 6.22, 2.2, 46], ['fast', .7, 1.6, 17], ['anchor', 2.42, 2.2, 26], ['basic', 5.95, 2.75, 20]];
  LKUI.drawTitleScene = (canvas, t = 0) => {
    const d = Math.min(2, devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const g = canvas.getContext('2d'), R = Math.min(h * .31, w * .42), cx = w / 2, cy = h * .47;
    if (canvas.width !== (w * d | 0) || canvas.height !== (h * d | 0) || !canvas.still) { canvas.width = w * d; canvas.height = h * d; canvas.still = floor(w, h, d, cx, cy, R, [.5, .75]); canvas.art = DRIFT.map(([k, , , s]) => { const c = document.createElement('canvas'), q = s * R / 300, S = Math.ceil((q * 3.3 + 40) * d); c.width = c.height = S; LKUI.drawEnemy(c.getContext('2d'), k, S / 2, S / 2, q * d, 0, .2, 7 * d); c.sz = S / d; return c; }); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(canvas.still, 0, 0); g.setTransform(d, 0, 0, d, 0, 0);
    DRIFT.forEach(([, a, q], i) => { const A = a + Math.sin(t * .11 + i) * .05, D = R * (q + Math.sin(t * .3 + i * 2) * .04), x = cx + Math.cos(A) * D, y = cy + Math.sin(A) * D, s = canvas.art[i]; g.save(); g.translate(x, y); g.rotate(Math.atan2(cy - y, cx - x)); g.drawImage(s, -s.sz / 2, -s.sz / 2, s.sz, s.sz); g.restore(); });
    for (let i = 0; i < 3; i++) { const a = t * .5 + i * TAU / 3; g.save(); g.translate(cx + Math.cos(a) * R * .75, cy + Math.sin(a) * R * .75); g.rotate(a); poly(g, 4, 9); fill(g, '#0b1219'); line(g, '#62c9f2', 2.5); g.restore(); }
    LKUI.drawTower(g, cx, cy, R * .4, t * .6);
  };
})();
