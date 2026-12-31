/* VECTOR BASTION - the Siege screen. Load before ui.js; rules in siege.js. The fight itself is in siege.js (SG.sim); this only draws it, from SG.sim.u and the events in SG.ev. */
window.LKUI = window.LKUI || {};
(() => {
  'use strict';
  const { G, SG } = LK, TAU = Math.PI * 2, C = Math.cos, S = Math.sin, F = n => n < 1e4 ? Math.floor(n).toLocaleString('en-US') : G.fmt(n);
  LKUI.icons.siege = { f: 'M10 3h4v5h-4z', s: 'M8 9V3h2v2h1V3h2v2h1V3h2v6l-1.5 2h-5zM4 21l3-6 3 6zM14 21l3-6 3 6z' };
  const col = k => (LKUI.enemyColors[k] || ['#b9c2d6'])[0];
  const poly = (g, n, x, y, r, a = 0) => { g.beginPath(); for (let i = 0; i < n; i++) { const q = a + i / n * TAU; g[i ? 'lineTo' : 'moveTo'](x + C(q) * r, y + S(q) * r); } g.closePath(); };
  const line = (g, c, w, a = 1) => { g.strokeStyle = c; g.globalAlpha = a * .16; g.lineWidth = w * 4; g.stroke(); g.globalAlpha = a; g.lineWidth = w; g.stroke(); g.globalAlpha = 1; };
  
  /* ---------- het scherm ---------- */
  const pct = v => (v * 100).toFixed(1) + '%';
  const buyB = (v, id, label, cost, go) => `<button class="btn${go ? ' go' : ''}" data-act="sg" data-v="${v}" data-id="${id}" data-cost="${cost}">${label}<small>${F(cost)}</small></button>`;
  const monH = m => { const s = SG.state(), have = s.m[m.id], next = SG.next() === m.id, def = SG.def();
    if (!have && !next) return '';
    const tag = def.good.includes(m.id) ? '<em class="sgup">Strong here</em>' : def.bad.includes(m.id) ? '<em class="sgdn">Weak here</em>' : '', q = s.q[m.id];
    return `<div class="sgm${have ? '' : ' shut'}" style="--c:${col(m.id)}"><canvas data-sgm="${m.id}"></canvas><div class="sgt"><b>${m.n}</b>${tag}<p>${have ? `Level ${have} \u00b7 ${q} of ${SG.K.most}` : m.role}</p>${have ? `<p>${SG.num(SG.atk(m.id))} damage a hit \u00b7 ${SG.num(SG.life(m.id))} health</p>` : ''}</div><div class="sgbuy">${have ? buyB('up', m.id, 'Stronger', SG.levelCost(m.id)) + (q < SG.K.most ? buyB('more', m.id, 'More', SG.moreCost(m.id)) : '<button class="btn" disabled>More<small>Full</small></button>') : buyB('unlock', m.id, 'Unlock', SG.unlockCost(m.id), true)}</div></div>`; };
  const upsH = () => { const s = SG.state(); if (!Object.keys(s.m).length) return '';
    return `<h2>Your horde</h2><div class="sgups">${SG.UP.map(u => { const l = s.u[u.id] || 0, full = u.max && l >= u.max; return `<button class="btn" data-act="sg" data-v="horde" data-id="${u.id}" ${full ? 'disabled' : `data-cost="${SG.upCost(u.id)}"`}><b>${u.n}</b><i>${u.d} +${Math.round(u.v * l * 100)}%</i><small>${full ? 'Full' : F(SG.upCost(u.id))}</small></button>`; }).join('')}</div>`; };
  const linksH = () => { const l = SG.links(); return l.length ? `<p class="sglinks">${l.map(q => `<span><b>${q.n}</b> ${q.d}</span>`).join('')}</p>` : ''; };
  const gainsH = () => { const s = SG.state(), b = SG.bonus(), nextFort = Math.ceil(s.b / 10) * 10, ni = (nextFort / 10 - 1) % 3;
    if (s.b < 2) return '';
    return `<h2>Taken for your tower</h2><div class="sggain"><span>Damage<b>+${pct(b.dmg)}</b></span><span>Health<b>+${pct(b.hp)}</b></span><span>Coins<b>+${pct(b.coins)}</b></span></div>
    ${SG.SP.map((p, i) => { const lv = SG.spLv(i); return lv || i === ni ? `<div class="sgsp${lv ? '' : ' shut'}"><b>${p.n}${lv ? ` <i>Level ${lv}</i>` : ''}</b><p>${p.d(Math.round(p.mul(lv || 1) * 100))}${lv ? '' : ` Take the fortress at tower ${nextFort}.`}</p></div>` : ''; }).join('')}
    <p class="note">${SG.combines() ? 'Weapon combines are open.' : `Destroy tower ${SG.K.combine} to open the weapon combines.`}</p>`; };
  LKUI.siegeHTML = head => { const s = SG.state(), any = Object.keys(s.m).length; return `<section class="screen page on sg">${head}<div class="scroll"><div class="sgwrap"><div class="sgfield"><canvas id="sgc"></canvas><div class="sgtop"><b data-sg="name"></b><span data-sg="def"></span></div>${any ? '' : '<p class="sghint">Unlock your first monster to attack</p>'}</div>
    <div class="sgpurse"><span>Spoils</span><b data-sg="c">${F(s.c)}</b></div>${linksH()}<div class="sglist">${SG.M.map(monH).join('')}</div>${upsH()}${gainsH()}${any && (s.n > 1 || s.d > 0) ? '<button class="btn sgre" data-act="sg" data-v="restart">Start Siege over</button>' : ''}</div></div></section>`; };

  /* ---------- het veld: ziet eruit als je eigen gevecht, maar nu ben jij de vormen ---------- */
  const SIZE = { basic: 7.5, fast: 7, tank: 10.5, split: 9, heal: 8.5, shield: 10, ghost: 8.5, carrier: 11.5, mini: 5 };
  let cv = null, back = null, backKey = '', bits = [], rings = [], nums = [], last = 0, hurtT = 0, bang = 0, took = 0, got = 0, tick = 0, lag = 1, towerN = 0;
  const sprites = new Map();
  const sprite = (id, r, d) => { const k = id + '_' + r.toFixed(1) + '_' + d; let c = sprites.get(k); if (!c) { c = document.createElement('canvas'); const w = Math.ceil(r * 5 + 16); c.width = c.height = w * d; LKUI.drawEnemy(c.getContext('2d'), id, w * d / 2, w * d / 2, r * d, 0, .2, 6 * d); c.sz = w; sprites.set(k, c); } return c; };
  const floor = (w, h, d, R, c) => { const k = [w, h, d, c].join(); if (k === backKey) return back; backKey = k; back = document.createElement('canvas'); back.width = w * d; back.height = h * d; const g = back.getContext('2d'); g.scale(d, d); const cx = w / 2, cy = h / 2, q = Math.max(26, R / 6);
    const grid = s => { g.strokeStyle = s; g.lineWidth = 1; g.beginPath(); for (let x = cx % q; x < w; x += q) { g.moveTo(x, 0); g.lineTo(x, h); } for (let y = cy % q; y < h; y += q) { g.moveTo(0, y); g.lineTo(w, y); } g.stroke(); };
    g.fillStyle = '#07080d'; g.fillRect(0, 0, w, h); grid('#11141d'); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); const l = g.createRadialGradient(cx, cy, 0, cx, cy, R); l.addColorStop(0, '#15131d'); l.addColorStop(1, '#0a0b12'); g.fillStyle = l; g.fillRect(cx - R, cy - R, R * 2, R * 2); grid('rgba(150,160,190,.07)'); g.restore();
    g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.strokeStyle = c; g.globalAlpha = .08; g.lineWidth = 6; g.stroke(); g.globalAlpha = .55; g.lineWidth = 1.25; g.stroke(); return back; };
  /* de vijandelijke toren is dezelfde vorm als die van jou, in de kleur van zijn verdediging */
  const tower = (g, r, def, fort, t, hit) => { const edge = hit > 0 ? '#ffffff' : def.c; g.save(); g.lineJoin = 'miter';
    const l = g.createRadialGradient(0, 0, 0, 0, 0, r * 2); l.addColorStop(0, def.c + (hit > 0 ? '55' : '30')); l.addColorStop(1, def.c + '00'); g.fillStyle = l; g.beginPath(); g.arc(0, 0, r * 2, 0, TAU); g.fill();
    if (fort) { poly(g, 6, 0, 0, r * 1.45, -t * .2); line(g, def.c, 1.2, .7); for (let i = 0; i < 6; i++) { const a = -t * .2 + i / 6 * TAU; poly(g, 4, C(a) * r * 1.45, S(a) * r * 1.45, 4, a); g.fillStyle = '#090d14'; g.fill(); line(g, def.c, 1.4); } }
    poly(g, 6, 0, 0, r, Math.PI / 6); g.fillStyle = '#090d14'; g.fill(); line(g, edge, 2.2); poly(g, 6, 0, 0, r * .7, t * .35); line(g, def.c, 1.2); poly(g, 4, 0, 0, r * .46, t * -.6); line(g, '#e8f6fc', 1.2, .7); poly(g, 6, 0, 0, r * (.22 + .015 * S(t * 3)), Math.PI / 6); g.fillStyle = hit > 0 ? '#ffffff' : def.c; g.fill();
    if (def.id === 'ward') { g.setLineDash([9, 7]); g.lineDashOffset = -t * 14; poly(g, 6, 0, 0, r * 1.75, 0); line(g, def.c, 1.2, .5); g.setLineDash([]); }
    g.restore(); };
  const burst = (x, y, c, n, v) => { for (let i = 0; i < n && bits.length < 90; i++) { const a = i / n * TAU + Math.random(); bits.push({ x, y, vx: C(a) * v * (.5 + Math.random()), vy: S(a) * v * (.5 + Math.random()), t: .4, a, c }); } };
  const num = (x, y, v, c, sz = 13) => { nums.push({ x, y, v, c, sz, t: 0 }); if (nums.length > 16) nums.shift(); };
  const say = (root, key, v) => { const e = root.querySelector(`[data-sg="${key}"]`); if (e && e.textContent !== v) e.textContent = v; };
  const texts = () => { const root = cv.closest('.sg'), s = SG.state(), n = s.n, def = SG.def();
    say(root, 'name', `${SG.fort(n) ? 'Fortress' : 'Tower'} ${n}`); say(root, 'def', def.n); root.querySelector('[data-sg="def"]').style.color = def.c; say(root, 'c', F(s.c));
    for (const b of root.querySelectorAll('[data-cost]')) { const off = s.c < +b.dataset.cost; if (b.disabled !== off) b.disabled = off; } };
  function loop(now) {
    if (!cv || !cv.isConnected) { cv = null; SG.ev = null; return; } requestAnimationFrame(loop); if (now - last < 30) return; const dt = Math.min(.08, (now - last) / 1000); last = now;
    const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(2, window.devicePixelRatio || 1); if (!W) return; if (cv.width !== W * d || cv.height !== H * d) { cv.width = W * d; cv.height = H * d; }
    const g = cv.getContext('2d'), s = SG.state(), def = SG.def(), fort = SG.fort(s.n), t = now / 1000, z = Math.min(W, H) / 2 / 92, R = SG.K.range * z, T = Math.max(19, R * .15), small = SG.sim.u.length > 30 ? .82 : 1;
    /* de plek op het scherm is precies de plek in het gevecht: wie hier het dichtst bij staat, is dat ook echt */
    const at = (x, y) => [x * z, y * z];
    for (const e of SG.ev.splice(0)) {
      if (e.k === 'dmg') { const [x, y] = at(e.x, e.y); num(x, y - 8, '-' + SG.num(e.d), '#ffffff', 12); }
      else if (e.k === 'miss') { const [x, y] = at(e.x, e.y); num(x, y - 8, 'miss', '#8f99ad', 11); }
      else if (e.k === 'boom') { const [x, y] = at(e.x, e.y); rings.push({ x, y, r: 18 * z, t: 0, l: .35, c: def.c }); }
      else if (e.k === 'heal') { const [x, y] = at(e.x, e.y); if (rings.length < 24) rings.push({ x, y, r: 11, t: 0, l: .45, c: col('heal') }); }
      else if (e.k === 'die') { const [x, y] = at(e.x, e.y), c = col(e.id); burst(x, y, c, e.id === 'mini' ? 3 : 6, 60); rings.push({ x, y, r: (SIZE[e.id] || 8) * 2, t: 0, l: .25, c }); if (e.c >= .5) num(x, y + 8, '+' + F(Math.max(1, e.c)), '#ff9d5c'); }
      else if (e.k === 'hit') { hurtT = .09; took += e.d; got += e.c; const [x, y] = at(e.x, e.y), a = Math.atan2(y, x); burst(C(a) * T, S(a) * T, col(e.id), 3, 40); }
      else if (e.k === 'buy') { for (const u of SG.sim.u) if (!u.mini && (!e.id || u.id === e.id) && !(u.t > 0)) { const [x, y] = at(C(u.a) * u.d, S(u.a) * u.d); rings.push({ x, y, r: 20, t: 0, l: .5, c: '#ffffff' }); } }
      else if (e.k === 'fall') { bang = 1; took = got = 0; const c = SG.def(e.n).c; burst(0, 0, c, 30, 170); burst(0, 0, '#ffffff', 10, 100); rings.push({ x: 0, y: 0, r: R, t: 0, l: .9, c }, { x: 0, y: 0, r: R * .6, t: 0, l: .6, c: '#ffffff' }); } }
    /* de klappen op de toren, samengeteld tot een rustig getal */
    if ((tick += dt) >= .4 && took > 0) { tick = 0; num(-12, -T - 6, '-' + SG.num(took), '#ff6b81', 15); if (got >= 1) num(T + 14, -T + 4, '+' + F(got), '#ff9d5c', 12); took = got = 0; }
    hurtT = Math.max(0, hurtT - dt); bang = Math.max(0, bang - dt * 1.5);
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(floor(W, H, d, R, def.c), 0, 0); g.setTransform(d, 0, 0, d, 0, 0); g.translate(W / 2, H / 2); g.lineJoin = 'miter';
    if (def.id === 'frost') { g.beginPath(); g.arc(0, 0, 60 * z, 0, TAU); g.fillStyle = 'rgba(127,212,255,.05)'; g.fill(); line(g, def.c, 1, .3); }
    if (bang < .5) { g.globalAlpha = 1; tower(g, T * (1 - bang), def, fort, t, hurtT); }
    for (const u of SG.sim.u) { if (u.t > 0) continue; const id = u.mini ? 'mini' : u.id, r = SIZE[id] * small, [x, y] = at(C(u.a) * u.d, S(u.a) * u.d), bite = u.sw < .18 ? S(u.sw / .18 * Math.PI) * 7 : 0, ux = x - C(u.a) * bite, uy = y - S(u.a) * bite, im = sprite(id, r, d);
      g.save(); g.translate(ux, uy); g.rotate(u.a + Math.PI); g.globalAlpha = u.id === 'ghost' ? .45 + .4 * Math.abs(S(t * 2 + u.a * 3)) : 1; g.drawImage(im, -im.sz / 2, -im.sz / 2, im.sz, im.sz); if (u.f > 0) { g.globalCompositeOperation = 'lighter'; g.drawImage(im, -im.sz / 2, -im.sz / 2, im.sz, im.sz); } g.restore();
      if (bite > 2) { g.beginPath(); g.moveTo(ux - C(u.a) * r, uy - S(u.a) * r); g.lineTo(ux - C(u.a) * (r + 6), uy - S(u.a) * (r + 6)); line(g, col(u.id), 1.6); }
      /* levensbalk: het witte stukje laat zien wat de laatste treffer eraf haalde */
      if (u.vl !== u.life) { u.vl = u.life; u.vh = u.hp; } u.vh = Math.max(u.hp, u.vh - dt * .9);
      if (u.hp < .999) { const bw = r * 2.2, bx = ux - bw / 2, by = uy - r - 6; g.fillStyle = 'rgba(7,8,13,.85)'; g.fillRect(bx, by, bw, 3); g.fillStyle = '#ffffff'; g.fillRect(bx, by, bw * Math.max(0, u.vh), 3); g.fillStyle = col(u.id); g.fillRect(bx, by, bw * Math.max(0, u.hp), 3); } }
    /* de schoten: precies waar ze in het gevecht zijn */
    for (const q of SG.sim.p) { const k = Math.min(1, (q.t + SG.lag()) / q.T) * (q.miss ? 1.2 : 1), ex = q.x * z * k, ey = q.y * z * k, a = Math.atan2(q.y, q.x), len = Math.min(q.boom ? 9 : 13, Math.hypot(ex, ey)); g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - C(a) * len, ey - S(a) * len); line(g, def.c, q.boom ? 4 : 2.2); }
    /* het leven van de toren, groot bovenaan */
    const max = SG.hp(), left = Math.max(0, max - s.d), k = left / max; if (towerN !== s.n) { towerN = s.n; lag = k; } lag = Math.max(k, lag - dt * .35);
    const bw = Math.min(260, W * .66), bx = -bw / 2, by = -H / 2 + 34; g.fillStyle = 'rgba(7,8,13,.85)'; g.fillRect(bx, by, bw, 14); g.fillStyle = '#ffffff'; g.fillRect(bx, by, bw * lag, 14); g.fillStyle = '#c23e58'; g.fillRect(bx, by, bw * k, 14);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 12px "Saira Condensed",sans-serif'; g.strokeStyle = '#07080d'; g.lineWidth = 3; const txt = `${SG.num(left)} / ${SG.num(max)}`; g.strokeText(txt, 0, by + 7.5); g.fillStyle = '#ffffff'; g.fillText(txt, 0, by + 7.5);
    for (const o of rings) { o.t += dt; const k2 = o.t / o.l; if (k2 >= 1) continue; poly(g, 8, o.x, o.y, o.r * (1 - (1 - k2) ** 3), k2); line(g, o.c, 1.4, 1 - k2); }
    rings = rings.filter(o => o.t < o.l).slice(-30);
    for (const b of bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.t > 0) { g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - C(b.a) * 5, b.y - S(b.a) * 5); line(g, b.c, 1.4, Math.min(1, b.t * 2.5)); } }
    bits = bits.filter(b => b.t > 0);
    for (const n of nums) { n.t += dt; const k2 = n.t / .75; if (k2 >= 1) continue; g.globalAlpha = 1 - k2 * k2; g.font = `600 ${n.sz}px "Saira Condensed",sans-serif`; g.strokeText(n.v, n.x, n.y - 14 * k2); g.fillStyle = n.c; g.fillText(n.v, n.x, n.y - 14 * k2); } g.globalAlpha = 1;
    nums = nums.filter(n => n.t < .75);
    texts();
  }
  const faces = () => { for (const c of document.querySelectorAll('[data-sgm]')) { const d = Math.min(2, window.devicePixelRatio || 1), w = c.clientWidth; if (!w) continue; c.width = c.height = w * d; const g = c.getContext('2d'); LKUI.drawEnemy(g, c.dataset.sgm, w * d / 2, w * d / 2, w * d * .3, -Math.PI / 2, .2, 6 * d); } };
  LKUI.siegeStart = () => { const c = document.getElementById('sgc'), was = cv; cv = c; if (!SG.ev) SG.ev = []; faces(); texts(); if (!was) { bits = []; rings = []; nums = []; took = got = 0; last = performance.now() - 40; requestAnimationFrame(loop); } };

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
  .sgfield{position:relative;background:var(--deep);border:1px solid var(--line);border-radius:var(--r);overflow:hidden} #sgc{display:block;width:100%;height:clamp(270px,44vh,420px)}
  .sgtop{position:absolute;top:8px;left:12px;right:12px;display:flex;justify-content:space-between;gap:10px;font-size:13px;pointer-events:none;text-shadow:0 0 4px #000,0 0 8px #000} .sgtop b{font-size:16px;white-space:nowrap} .sgtop span{text-align:right}
  .sghint{position:absolute;left:0;right:0;bottom:14px;margin:0;text-align:center;font-size:13px;color:var(--mute)}
  .sgpurse{display:flex;justify-content:space-between;align-items:baseline;color:var(--mute)} .sgpurse b{color:#ff9d5c;font-size:22px;font-variant-numeric:tabular-nums}
  .sglinks{display:grid;gap:2px;font-size:13px;color:var(--mute);margin:0} .sglinks b{color:var(--ink);margin-right:6px}
  .sglist{display:grid;gap:8px}
  .sgm{display:grid;grid-template-columns:34px 1fr auto;gap:8px;align-items:center;padding:8px;background:var(--panel);border-left:2px solid var(--c);border-radius:var(--r)} .sgm canvas{width:34px;height:34px}
  .sgsp i{font-style:normal;color:var(--mute);font-size:12px;margin-left:6px} .sgm em{font-style:normal;font-size:11px;margin-left:6px;white-space:nowrap} .sgm em.sgup{color:#7dffb0} .sgm em.sgdn{color:var(--danger)}
  .sgm p,.sgsp p{margin:1px 0;font-size:12px;color:var(--mute)}
  .sgbuy{display:flex;gap:6px} .sgbuy .btn{display:grid;gap:0;width:72px;padding:4px 2px;font-size:13px;justify-items:center} .sgbuy small,.sgups small{color:#ff9d5c;font-size:13px}
  .sgm.shut canvas{opacity:.5}
  .sgups{display:grid;grid-template-columns:1fr 1fr;gap:8px} .sgups .btn{display:grid;justify-items:center;gap:0;padding:6px} .sgups i{font-style:normal;font-size:12px;color:var(--mute)}
  .sggain{display:flex;gap:8px} .sggain span{flex:1;display:grid;padding:8px 10px;background:var(--panel);border-radius:var(--r);font-size:12px;color:var(--mute)} .sggain b{color:var(--ink);font-size:17px}
  .sgsp{padding:8px 10px;background:var(--panel);border-radius:var(--r)} .sgsp.shut{opacity:.65} .sgre{justify-self:center;font-size:12px;opacity:.7}
  @media (max-width:430px){.bar:has(button:nth-child(9)) button{font-size:11px;letter-spacing:-.02em}}`;
  document.head.append(css);
})();
