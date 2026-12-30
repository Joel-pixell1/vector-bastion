/* VECTOR BASTION - the Siege screen. Load before ui.js; rules in siege.js. The march is only a picture: it is drawn while the screen is open and changes nothing. */
window.LKUI = window.LKUI || {};
(() => {
  'use strict';
  const { G, SG } = LK, TAU = Math.PI * 2, C = Math.cos, S = Math.sin, F = n => n < 1e4 ? Math.floor(n).toLocaleString('en-US') : G.fmt(n);
  LKUI.icons.siege = { f: 'M10 3h4v5h-4z', s: 'M8 9V3h2v2h1V3h2v2h1V3h2v6l-1.5 2h-5zM4 21l3-6 3 6zM14 21l3-6 3 6z' };
  const col = k => (LKUI.enemyColors[k] || ['#b9c2d6'])[0];
  const poly = (g, n, x, y, r, a = 0) => { g.beginPath(); for (let i = 0; i < n; i++) { const q = a + i / n * TAU; g[i ? 'lineTo' : 'moveTo'](x + C(q) * r, y + S(q) * r); } g.closePath(); };
  const line = (g, c, w, a = 1) => { g.strokeStyle = c; g.globalAlpha = a * .16; g.lineWidth = w * 4; g.stroke(); g.globalAlpha = a; g.lineWidth = w; g.stroke(); g.globalAlpha = 1; };
  const dur = s => s < 90 ? `${Math.max(1, Math.round(s))}s` : s < 5400 ? `${Math.round(s / 60)}m` : s < 172800 ? `${(s / 3600).toFixed(1)}h` : `${Math.round(s / 86400)} days`;

  /* ---------- het scherm ---------- */
  const pct = v => (v * 100).toFixed(1) + '%';
  const slotsH = () => { const a = SG.army(), l = SG.links(a), nx = SG.K.slots.find(q => SG.army().length < q[1]);
    return `<div class="sgslots">${a.map((id, i) => `<button data-act="sg" data-v="slot" data-id="${i}" style="--c:${col(id)}" aria-label="Slot ${i + 1}: ${SG.BY[id].n}"><canvas data-sgm="${id}"></canvas><span>${SG.BY[id].n}</span></button>`).join('')}${nx ? `<div class="sgshut">Slot at<br>tower ${nx[0]}</div>` : ''}</div>
    <p class="sglinks">${l.length ? l.map(q => `<span><b>${q.n}</b> ${q.d}</span>`).join('') : '<span>Tap a slot to change it. Some monsters are stronger together.</span>'}</p>`; };
  const monH = m => { const s = G.S.sg, have = s.m[m.id], next = SG.next() === m.id, def = SG.def();
    if (!have && !next) return '';
    const tag = def.good.includes(m.id) ? '<em class="sgup">Strong here</em>' : def.bad.includes(m.id) ? '<em class="sgdn">Weak here</em>' : '';
    return `<div class="sgm${have ? '' : ' shut'}" style="--c:${col(m.id)}"><canvas data-sgm="${m.id}"></canvas><div><b>${m.n}</b>${have ? `<i>Level ${have}</i>` : ''}${tag}<p>${m.role}</p>${have ? `<small>${F(SG.power(m.id))} damage per second</small>` : ''}</div><button class="btn${have ? '' : ' go'}" data-act="sg" data-v="${have ? 'up' : 'unlock'}" data-id="${m.id}">${have ? 'Level up' : 'Unlock'}<small>${F(have ? SG.levelCost(m.id) : SG.unlockCost(m.id))}</small></button></div>`; };
  const gainsH = () => { const b = SG.bonus(), n = G.S.sg.n, nextFort = Math.ceil(n / 10) * 10, ni = (nextFort / 10 - 1) % 3;
    return `<h2>Taken for your tower</h2><div class="sggain"><span>Damage<b>+${pct(b.dmg)}</b></span><span>Health<b>+${pct(b.hp)}</b></span><span>Coins<b>+${pct(b.coins)}</b></span></div>
    ${SG.SP.map((p, i) => { const lv = SG.spLv(i); return lv || i === ni ? `<div class="sgsp${lv ? '' : ' shut'}"><b>${p.n}${lv ? ` <i>Level ${lv}</i>` : ''}</b><p>${p.d(Math.round(p.mul(lv || 1) * 100))}${lv ? '' : ` Take the fortress at tower ${nextFort}.`}</p></div>` : ''; }).join('')}
    <p class="note">${SG.combines() ? 'Weapon combines are open.' : `Destroy tower ${SG.K.combine} to open the weapon combines.`} Next fortress: tower ${nextFort}.</p>`; };
  LKUI.siegeHTML = head => `<section class="screen page on sg">${head}<div class="scroll"><div class="sgwrap"><div class="sgfield"><canvas id="sgc"></canvas><div class="sgtop"><b data-sg="name"></b><span data-sg="def"></span></div><div class="sgbot"><span class="sgbar"><i data-sg="bar"></i></span><span data-sg="time"></span></div></div>
    <div class="sgpurse"><span>Spoils</span><b data-sg="c">${F(G.S.sg.c)}</b></div>${slotsH()}<div class="sglist">${SG.M.map(monH).join('')}</div>${gainsH()}</div></div></section>`;

  /* ---------- de mars ---------- */
  let cv = null, units = [], shots = [], bits = [], last = 0, spawnT = 0, fireT = 0, k = 0, seen = 0, fell = 0, slow = 0;
  const say = (root, key, v) => { const e = root.querySelector(`[data-sg="${key}"]`); if (e && e.textContent !== v) e.textContent = v; };
  const texts = () => { const root = cv.closest('.sg'), s = G.S.sg, n = s.n, def = SG.def(), dps = SG.dps(), hp = SG.hp(), good = def.good.filter(x => s.m[x]).map(x => SG.BY[x].n);
    say(root, 'name', `${SG.fort(n) ? 'Fortress' : 'Tower'} ${n}`); say(root, 'def', `${def.n}${good.length ? ' \u00b7 weak to ' + good.join(', ') : ''}`); root.querySelector('[data-sg="def"]').style.color = def.c;
    say(root, 'time', `falls in ${dur((hp - s.d) / dps)}`); say(root, 'c', F(s.c)); root.querySelector('[data-sg="bar"]').style.width = (100 * (1 - s.d / hp)).toFixed(1) + '%';
    for (const b of root.querySelectorAll('.sgm button')) { const id = b.dataset.id, off = s.c < (b.dataset.v === 'up' ? SG.levelCost(id) : SG.unlockCost(id)); if (b.disabled !== off) b.disabled = off; } };
  const unit = (id, W, H, x, y) => ({ id, x: x === undefined ? 24 + Math.random() * (W - 48) : x, y: y === undefined ? H + 14 : y, sp: ({ fast: 46, tank: 17, shield: 20, carrier: 15, ghost: 34, basic: 27, split: 26, heal: 24, mini: 34 })[id], r: ({ tank: 11, shield: 10, carrier: 13, mini: 5, fast: 7 })[id] || 8, hp: ({ tank: 4, shield: 3, carrier: 5 })[id] || 1, ph: Math.random() * 7 });
  const burst = (x, y, c, n = 6, v = 60) => { for (let i = 0; i < n && bits.length < 90; i++) { const a = i / n * TAU + Math.random(); bits.push({ x, y, vx: C(a) * v * (.5 + Math.random()), vy: S(a) * v * (.5 + Math.random()), t: .5, c }); } };
  const tower = (g, x, y, n, def, t, hurt) => { const fort = SG.fort(n), r = fort ? 30 : 23, sides = 3 + Math.floor((n - 1) / 10) % 4 + 3;
    if (fort) { poly(g, 8, x, y, r + 14, t * .15); line(g, def.c, 1, .6); for (let i = 0; i < 6; i++) { const a = -t * .3 + i / 6 * TAU; poly(g, 4, x + C(a) * (r + 14), y + S(a) * (r + 14), 6, a); g.fillStyle = '#0c0e15'; g.fill(); line(g, def.c, 1.4); } }
    poly(g, sides, x, y, r + hurt * 2, -Math.PI / 2); g.fillStyle = '#0c0e15'; g.fill(); line(g, def.c, 2.2); poly(g, sides, x, y, r * .62, Math.PI / 2); line(g, def.c, 1.2, .8);
    poly(g, 4, x, y, r * .28 + S(t * 3) * 1.2, t); g.fillStyle = def.c; g.fill();
    if (def.id === 'ward') { poly(g, 6, x, y, r + 8, t * .5); line(g, def.c, 1.2, .35 + .25 * S(t * 4)); }
    if (def.id === 'frost') { g.beginPath(); g.arc(x, y, 96 + S(t * 2) * 3, 0, TAU); g.fillStyle = 'rgba(127,212,255,.05)'; g.fill(); line(g, def.c, 1, .3); } };
  function loop(now) {
    if (!cv || !cv.isConnected) { cv = null; return; } requestAnimationFrame(loop); if (now - last < 30) return; const dt = Math.min(.08, (now - last) / 1000); last = now;
    const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(2, window.devicePixelRatio || 1); if (!W) return; if (cv.width !== W * d || cv.height !== H * d) { cv.width = W * d; cv.height = H * d; }
    const g = cv.getContext('2d'), s = G.S.sg, def = SG.def(), army = SG.army(), t = now / 1000, tx = W / 2, ty = 86; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = 'miter';
    if (s.n !== seen) { if (seen && s.n > seen) { burst(tx, ty, SG.def(seen).c, 26, 150); fell = 1; units.length = 0; } seen = s.n; }
    fell = Math.max(0, fell - dt * 1.4);
    if ((spawnT -= dt) <= 0 && units.length < 22) { spawnT = .42; units.push(unit(army[k++ % army.length], W, H)); }
    const slowed = def.id === 'frost';
    for (const u of units) { const dx = tx - u.x, dy = ty - u.y, q = Math.hypot(dx, dy) || 1, v = u.sp * (slowed && q < 96 ? .55 : 1) * (u.id === 'ghost' ? .7 + .6 * Math.abs(S(t * 2 + u.ph)) : 1); u.x += dx / q * v * dt + S(t * 2 + u.ph) * 6 * dt; u.y += dy / q * v * dt; u.q = q;
      if (q < 30) { u.dead = 1; burst(u.x, u.y, col(u.id), 5, 50); slow = .25; } }
    /* de toren schiet, elk op zijn eigen manier */
    if ((fireT -= dt) <= 0 && fell < .2) { fireT = def.id === 'rapid' ? .16 : def.id === 'cannon' ? 1.1 : .5; let b = null; for (const u of units) if (!u.dead && u.q < Math.min(H - 90, 190) && (!b || (u.id === 'fast') > (b.id === 'fast') || (u.id === 'fast') === (b.id === 'fast') && u.q < b.q)) b = u; if (b) shots.push({ x: tx, y: ty, u: b, t: 0, l: def.id === 'cannon' ? .4 : .13 }); }
    for (const q of shots) { q.t += dt; if (q.t < q.l || q.done) continue; q.done = 1; const u = q.u, list = def.id === 'cannon' ? units.filter(o => Math.hypot(o.x - u.x, o.y - u.y) < 30) : [u]; if (def.id === 'cannon') burst(u.x, u.y, def.c, 10, 80);
      for (const o of list) { if (o.dead) continue; o.f = .12; if (--o.hp <= 0) { o.dead = 1; burst(o.x, o.y, col(o.id)); if (o.id === 'split') for (const z of [-9, 9]) units.push(unit('mini', W, H, o.x + z, o.y)); if (o.id === 'carrier') for (const z of [-12, 0, 12]) units.push(unit('mini', W, H, o.x + z, o.y + 6)); } } }
    shots = shots.filter(q => q.t < q.l); units = units.filter(u => !u.dead);
    slow = Math.max(0, slow - dt); tower(g, tx, ty, s.n, def, t, slow * 4);
    for (const u of units) { if (u.id === 'heal') { g.beginPath(); g.arc(u.x, u.y, 14 + (t * 22 + u.ph) % 16, 0, TAU); line(g, col('heal'), 1, .3); }
      g.globalAlpha = u.id === 'ghost' ? .45 + .4 * Math.abs(S(t * 2 + u.ph)) : 1; LKUI.drawEnemy(g, u.id, u.x, u.y, u.r, Math.atan2(ty - u.y, tx - u.x), (t * .8 + u.ph) % 1, u.f > 0 ? 14 : 5); g.globalAlpha = 1; u.f = (u.f || 0) - dt; }
    for (const q of shots) { const p = q.t / q.l, ex = q.x + (q.u.x - q.x) * p, ey = q.y + (q.u.y - q.y) * p; if (def.id === 'cannon') { poly(g, 6, ex, ey, 5, t * 6); g.fillStyle = def.c; g.fill(); line(g, def.c, 1.4); } else { g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - (q.u.x - q.x) * .14, ey - (q.u.y - q.y) * .14); line(g, def.c, 2); } }
    for (const b of bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.t > 0) { g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * .05, b.y - b.vy * .05); line(g, b.c, 1.6, b.t * 2); } }
    bits = bits.filter(b => b.t > 0);
    texts();
  }
  const faces = () => { for (const c of document.querySelectorAll('[data-sgm]')) { const d = Math.min(2, window.devicePixelRatio || 1), w = c.clientWidth; if (!w) continue; c.width = c.height = w * d; const g = c.getContext('2d'); LKUI.drawEnemy(g, c.dataset.sgm, w * d / 2, w * d / 2, w * d * .3, -Math.PI / 2, .2, 6 * d); } };
  LKUI.siegeStart = () => { const c = document.getElementById('sgc'), was = cv; cv = c; faces(); texts(); if (!was) { units = []; shots = []; bits = []; seen = G.S.sg.n; last = performance.now() - 40; requestAnimationFrame(loop); } };

  /* ---------- de bijzondere schoten in je eigen gevecht ---------- */
  const COL = { pierce: '#ffffff', split: '#7dffb0', back: '#ffd166' }; let live = [], run = null;
  { const f = LKUI.drawWeapons; LKUI.drawWeapons = (view, r, time, dt) => { f(view, r, time, dt);
    if (run !== r) { run = r; live = []; SG.fx.length = 0; }
    for (const q of SG.fx.splice(0)) if (live.length < 14) { q.t = 0; live.push(q); }
    const { g, w, h, d } = view; if (!w || !live.length) return; const z = Math.min(w * .43, h * .43) / r.s.range; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2);
    for (const q of live) { q.t += dt; const p = Math.min(1, q.t / .22), a = 1 - Math.max(0, q.t - .22) / .2, x = q.x * z, y = q.y * z, ex = x + (q.tx * z - x) * p, ey = y + (q.ty * z - y) * p, c = COL[q.k], an = Math.atan2(q.ty - q.y, q.tx - q.x);
      if (a <= 0) continue; g.beginPath(); g.moveTo(x, y); if (q.k === 'back') g.quadraticCurveTo((x + ex) / 2 - (ey - y) * .45, (y + ey) / 2 + (ex - x) * .45, ex, ey); else g.lineTo(ex, ey); line(g, c, 1.6, a * .8);
      g.beginPath(); g.moveTo(ex + C(an) * 7, ey + S(an) * 7); g.lineTo(ex + C(an + 2.5) * 6, ey + S(an + 2.5) * 6); g.lineTo(ex + C(an - 2.5) * 6, ey + S(an - 2.5) * 6); g.closePath(); g.fillStyle = c; g.globalAlpha = a; g.fill(); g.globalAlpha = 1;
      if (p === 1) { poly(g, 4, q.tx * z, q.ty * z, 6 + (q.t - .22) * 40, an); line(g, c, 1.2, a); } }
    live = live.filter(q => q.t < .42); g.restore(); }; }

  /* een gevallen fort is nieuws, gewone torens niet */
  G.listeners.push((t, o) => { if (t !== 'siege' || !o.sp.length || LK.quiet || LK.botting) return; const q = o.sp[o.sp.length - 1]; LKUI.hush({ i: 'siege', t: `Fortress ${q.n} destroyed`, s: `${SG.SP[q.i].n} is now level ${q.lv}. You see it in your own battles.` }); });

  const css = document.createElement('style'); css.textContent = `
  .sgwrap{max-width:560px;margin:0 auto;display:grid;gap:12px}
  .sgfield{position:relative;background:var(--deep);border:1px solid var(--line);border-radius:var(--r)} #sgc{display:block;width:100%;height:clamp(230px,36vh,330px)}
  .sgtop{position:absolute;top:8px;left:12px;right:12px;display:flex;justify-content:space-between;gap:10px;font-size:13px;pointer-events:none} .sgtop b{font-size:16px;white-space:nowrap} .sgtop span{text-align:right}
  .sgbot{position:absolute;left:12px;right:12px;top:146px;display:none}
  .sgbot{display:grid;justify-items:center;gap:4px;top:144px;left:30%;right:30%;font-size:12px;color:var(--mute);pointer-events:none;text-shadow:0 0 4px #000,0 0 8px #000}
  .sgbar{display:block;width:100%;height:4px;background:var(--line)} .sgbar i{display:block;height:100%;background:var(--danger)}
  .sgpurse{display:flex;justify-content:space-between;align-items:baseline;color:var(--mute)} .sgpurse b{color:#ff9d5c;font-size:22px;font-variant-numeric:tabular-nums}
  .sgslots{display:flex;gap:6px} .sgslots>*{flex:1;min-width:0;display:grid;justify-items:center;gap:2px;padding:6px 2px;border-radius:var(--r);background:var(--raised);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c,#343b4d),transparent 45%);font-size:11px;color:var(--ink)}
  .sgslots canvas{width:34px;height:34px} .sgshut{color:var(--mute);place-content:center;text-align:center;background:none}
  .sglinks{display:grid;gap:2px;font-size:13px;color:var(--mute);margin:0} .sglinks b{color:var(--ink);margin-right:6px}
  .sglist{display:grid;gap:8px}
  .sgm{display:grid;grid-template-columns:40px 1fr auto;gap:10px;align-items:center;padding:8px 10px;background:var(--panel);border-left:2px solid var(--c);border-radius:var(--r)} .sgm canvas{width:40px;height:40px}
  .sgm i,.sgsp i{font-style:normal;color:var(--mute);font-size:12px;margin-left:6px} .sgm em{font-style:normal;font-size:11px;margin-left:8px} .sgm em.sgup{color:#7dffb0} .sgm em.sgdn{color:var(--danger)}
  .sgm p,.sgsp p{margin:1px 0;font-size:12px;color:var(--mute)} .sgm small{font-size:11px;color:var(--mute)} .sgm .btn{display:grid;gap:0;min-width:82px;padding:4px 10px;font-size:13px} .sgm .btn small{color:#ff9d5c;font-size:13px}
  .sgm.shut canvas{opacity:.5}
  .sggain{display:flex;gap:8px} .sggain span{flex:1;display:grid;padding:8px 10px;background:var(--panel);border-radius:var(--r);font-size:12px;color:var(--mute)} .sggain b{color:var(--ink);font-size:17px}
  .sgsp{padding:8px 10px;background:var(--panel);border-radius:var(--r)} .sgsp.shut{opacity:.65}
  @media (max-width:430px){.bar:has(button:nth-child(9)) button{font-size:11px;letter-spacing:-.02em}}`;
  document.head.append(css);
})();
