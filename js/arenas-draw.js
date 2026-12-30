/* VECTOR BASTION - beeld bij arenas.js: de lijst met arena's, het landschap achter het startscherm en wat de arena-kaarten doen. Laden na volcano-draw.js en voor ui.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, D, OP, HX, AN, BT } = LK, { poly, line, fill } = BT.d, ICE = '#9fe8ff', HOT = '#ff8f66';
  const RK = ['common', 'rare', 'epic', 'legendary'];
  AN.skin = { grid: 'grid', frost: 'ice', volcano: 'lava' };
  HX.SKIN.grid = { back: '#050609', grid: '#3b7d99', fill: '#07101a', rim: '#3b7d99', tile: '#62c9f2' };

  /* ---------- LIJST ---------- */
  const row = t => { const S = G.S, a = OP.A[AN.area(t)], on = AN.open(t), done = t < S.maxTier, best = S.best[t] || 0, l = AN.cards(t), n = l.filter(c => S.cards[c.id] > 0).length;
    const h = `<canvas data-ar="${t}"></canvas><span class="art"><small>Arena ${t}</small><b>${AN.name(t)}</b><em>${!on ? `Defeat the boss of ${AN.name(t - 1)}` : done ? 'Boss defeated' : best ? `Best wave ${best} of ${AN.need(t)}` : `Boss at wave ${AN.need(t)}`}</em>${l.length ? `<span class="arc">${l.map(c => `<i class="${S.cards[c.id] > 0 ? 'on' : ''}" style="--k:var(--${RK[c.r]})"></i>`).join('')}<span>${n ? `${n} of ${l.length} cards found` : `${l.length} new cards`}</span></span>` : ''}${AN.TW && AN.TW[t] ? `<small class="artw" style="--k:${OP.T[AN.TW[t]].c}">Special tower: ${OP.T[AN.TW[t]].n}${AN.beat(t) ? '' : '. Defeat its boss once'}</small>` : ''}</span>`;
    return on ? `<button class="arrow" style="--c:${a.c}" data-act="tier" data-v="${t}" aria-pressed="${S.tier === t}">${h}</button>` : `<div class="arrow shut" style="--c:${a.c}">${h}</div>`; };
  LKUI.arenasHTML = () => { const n = Math.max(AN.L.length, AN.top() + 1), run = !!G.run && !G.run.trial; return `<h2>Arenas</h2><p>${run ? 'Your choice counts from your next battle.' : 'Tap an arena to fight there.'} Every arena is harder than the one before and pays more coins.</p><div class="arl">${Array.from({ length: n }, (_, i) => row(i + 1)).join('')}</div><div class="acts"><button class="btn go" data-act="close">Close</button></div>`; };
  LKUI.arenasPaint = () => { const d = Math.min(2, devicePixelRatio || 1); for (const c of document.querySelectorAll('canvas[data-ar]')) { const w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d'), k = AN.skin[AN.area(+c.dataset.ar)], R = Math.min(w, h) * .36; if (!w) continue; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, w * d / 2, h * d / 2); g.lineJoin = 'miter';
      HX.full = 1; try { HX.paint(g, R, { pk: [[-.8, -.62, .5], [.88, .72, .6], [.8, -.86, .3]].map(([x, y, b]) => ({ x: x * w / 2 / R, y: y * h / 2 / R, b })) }, k, 1); } finally { HX.full = 0; } g.beginPath(); g.arc(0, 0, R, 0, TAU); line(g, HX.SKIN[k].tile, 1, .4); poly(g, 6, R * .3, TAU / 12); fill(g, '#0b1424', 1); line(g, '#6ea8ff', 1.5, 1); poly(g, 6, R * .12, TAU / 12); line(g, '#e8ebf2', 1, 1); g.globalAlpha = 1; }
    const s = document.querySelector('.arrow[aria-pressed="true"]'); if (s) s.scrollIntoView({ block: 'center' }); };

  /* ---------- STARTSCHERM ---------- het landschap van de gekozen arena, zonder iets op de vloer */
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); if (!LK.ui || LK.ui.scr !== 'home' || view !== LKUI.homeView) return; const a = AN.area(G.S.tier); if (a === 'grid' || !HX.SKIN[AN.skin[a]]) return; g.save(); g.lineJoin = 'miter'; HX.full = 1; try { HX.paint(g, R, {}, AN.skin[a], 1); } finally { HX.full = 0; } g.beginPath(); g.arc(0, 0, R, 0, TAU); line(g, HX.SKIN[AN.skin[a]].tile, 1.2, .3); g.globalAlpha = 1; g.restore(); }; }

  /* ---------- KAARTEN ---------- */
  const old = LKUI.cardFx, K = AN.K;
  LKUI.cardFx = (view, g, r, time, dt, z, R) => { old(view, g, r, time, dt, z, R); const a = r.ac; if (!a || !a.fx) return; const M = r.s.M; g.save(); g.lineCap = 'butt'; g.lineJoin = 'miter';
    if (M.xShatter) for (let i = 0; i < 8; i++) { const q = -TAU / 4 + i / 8 * TAU; poly(g, 4, 3.4, q, C(q) * 14.4 * z, S(q) * 14.4 * z); if (i < a.sh) fill(g, ICE, .9); else line(g, ICE, 1, .3); }
    if (M.xErupt) { const q = 1 - Math.max(0, a.er) / K.erupt[0]; g.beginPath(); g.arc(0, 0, 16.4 * z, -TAU / 4, -TAU / 4 + TAU * q); line(g, HOT, q >= 1 ? 2.2 : 1.4, q >= 1 ? .8 : .4); }
    for (const p of a.pool) { const x = p.x * z, y = p.y * z, k = p.t < 0 ? 1 + p.t * 2 : 1, o = p.t < 0 ? .5 : Math.min(1, (K.magma[1] - p.t) * 2);
      if (p.t < 0) { poly(g, 6, 5, time * 6, x * k, y * k); fill(g, HOT, .9); }
      poly(g, 8, K.magma[2] * z * (p.t < 0 ? k : 1), TAU / 16, x, y); fill(g, HOT, .13 * o); line(g, HOT, 1.4, .6 * o); if (p.t >= 0) { poly(g, 8, K.magma[2] * z * (.35 + .5 * ((p.t * .8) % 1)), TAU / 16, x, y); line(g, '#ffd0a8', 1, .5 * o * (1 - (p.t * .8) % 1)); } }
    for (const p of a.rock) { if (p.t < 0) continue; const k = p.t / K.erupt[2], h = S(k * Math.PI) * 9 * z; poly(g, 5, (1.6 + S(k * Math.PI)) * z, k * 7, p.x * z * k, p.y * z * k - h); fill(g, '#2c130b', 1); line(g, HOT, 1.8, 1); }
    for (const e of r.e) { if (e.dead) continue; const x = e.x * z, y = e.y * z, q = Math.max(8, e.sz * z * 1.35);
      if (e.snT > 0) { poly(g, 6, q, TAU / 12, x, y); fill(g, ICE, .16); line(g, ICE, 1.3, .8); }
      if (e.emT > 0) for (let i = 0; i < 3; i++) { const v = (time * 1.6 + i / 3) % 1; poly(g, 3, 4 * (1 - v) + 1, -TAU / 4, x + (i - 1) * q * .5, y - q * (.3 + v)); fill(g, '#ffb45c', .9 * (1 - v)); } }
    for (let i = a.fx.length - 1; i >= 0; i--) { const f = a.fx[i]; f.t += dt; const q = f.t / f.l; if (q >= 1) { a.fx.splice(i, 1); continue; } const x = (f.x || 0) * z, y = (f.y || 0) * z;
      if (f.k === 'icicle') { const b = Math.atan2(y, x), l = Math.hypot(x, y), u = Math.min(1, q * 2.2), X = C(b) * l * u, Y = S(b) * l * u, w = 3 * z; if (u < 1) { g.beginPath(); g.moveTo(X, Y); g.lineTo(X - C(b - .22) * w, Y - S(b - .22) * w); g.lineTo(X - C(b) * w * 1.9, Y - S(b) * w * 1.9); g.lineTo(X - C(b + .22) * w, Y - S(b + .22) * w); g.closePath(); fill(g, '#dff7ff', 1); line(g, ICE, 1.4, 1); } else { poly(g, 6, (2 + 4 * q) * z, 0, x, y); line(g, ICE, 2, 1 - q); } }
      else if (f.k === 'snap') { poly(g, 6, R * Math.sqrt(q), TAU / 12); line(g, ICE, 2.4 * (1 - q) + .6, .8 * (1 - q)); }
      else if (f.k === 'burst') { poly(g, 6, K.shatter[1] * z * Math.sqrt(q), TAU / 12, x, y); line(g, ICE, 1.6, .8 * (1 - q)); for (let j = 0; j < 6; j++) { const b = j * TAU / 6, d = K.shatter[1] * z * Math.sqrt(q); poly(g, 3, 5 * (1 - q) + 2, b, x + C(b) * d, y + S(b) * d); fill(g, '#dff7ff', 1 - q); } }
      else if (f.k === 'land') { poly(g, 6, (2 + 4 * q) * z, 0, x, y); line(g, HOT, 2.2, 1 - q); }
      else if (f.k === 'ember') { const u = q; poly(g, 3, 5, time * 9, x * u, y * u); fill(g, '#ffb45c', 1 - q * .4); } }
    g.globalAlpha = 1; g.restore(); };
  /* tekens voor de kaarten */
  Object.assign(LKUI.icons, {
    c_icicle: { f: 'M9 3h6l-3 18z', s: 'M9 3h6l-3 18zM4 3h3l-1.500 9zM17 3h3l-1.500 9z' },
    c_snap: { f: 'M12 7l4.300 2.500v5L12 17l-4.300-2.500v-5z', s: 'M12 2v20M3.300 7l17.400 10M3.300 17l17.400-10M9 3.500l3 2.500 3-2.500M9 20.500l3-2.500 3 2.500' },
    c_shatter: { f: 'M9 9h6v6H9z', s: 'M12 8l4 4-4 4-4-4zM12 5V1.500M12 19v3.500M5 12H1.500M19 12h3.500M6.500 6.500L4 4M17.500 6.500L20 4M6.500 17.500L4 20M17.500 17.500L20 20' },
    c_ember: { f: 'M12 3l6 10-6 8-6-8z', s: 'M12 3l6 10-6 8-6-8zM12 11l2.500 4-2.500 3.500L9.500 15z' },
    c_magma: { f: 'M8 6h8l5 5v4l-5 5H8l-5-5v-4z', s: 'M8 6h8l5 5v4l-5 5H8l-5-5v-4zM9 11h2v2H9zM14 14h2v2h-2zM12 1.500v2.500' },
    c_erupt: { f: 'M9 11h6l6 10H3z', s: 'M9 11h6l6 10H3zM12 8V2M7.500 8L4 4M16.500 8L20 4M9 11l3 4 3-4' }
  });
})();
