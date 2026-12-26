/* VECTOR BASTION - beeld bij openings.js: de keuze aan het begin, en van elke opening een teken op het veld zolang hij werkt. Laden na assault-draw.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, ON } = LK, { line, fill, poly, pop, POP } = LK.BT.d, K = ON.K, DK = '#0c1018'; let seen = '', raf = 0;
  const arc = (g, r, a, b, x = 0, y = 0) => { g.beginPath(); g.arc(x, y, r, a, b); }, seg = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); };
  const core = (g, c, r = 6) => { poly(g, 6, r, 0); fill(g, DK, 1); line(g, c, 2, 1); }, foe = (g, x, y, r, c, a = 1) => { poly(g, 4, r, 0, x, y); fill(g, DK, a); line(g, c, 1.6, a); };
  /* de tekens in de keuze: een vak van 48 bij 48 met de toren in het midden, elk een klein stukje van wat er gebeurt */
  const ICON = ON.ICON = {
    heavy(g, t, c) { const p = t * .55 % 1, x = -20 + p * 46; for (const o of [6, 17]) foe(g, o, 0, 5 * (p > .5 + (o - 6) * .024 ? .7 : 1), '#8794ab', .9); g.lineCap = 'round'; seg(g, x - 11, 0, x, 0); line(g, c, 5, 1 - Math.max(0, p - .8) * 5); g.lineCap = 'butt'; },
    heat(g, t, c) { const p = t * .3 % 1, n = 12; core(g, c); for (let i = 0; i < n; i++) { const a = -TAU / 4 + i * TAU / n; arc(g, 17, a + .07, a + TAU / n - .07); line(g, c, 4.5, i < p * n ? 1 : .18); } },
    near(g, t, c) { core(g, c); for (let i = 0; i < 3; i++) { arc(g, 11 + i * 5.5, 0, TAU); line(g, c, 3.4 - i, [.95, .5, .22][i]); } const p = t * .4 % 1; foe(g, 23 - p * 10, 0, 3.6, '#ffffff', 1 - Math.max(0, p - .8) * 5); },
    vein(g, t, c) { const a = t * .8; core(g, c); g.beginPath(); g.arc(0, 0, 21, a - .7, a + .7); g.arc(0, 0, 9, a + .7, a - .7, true); g.closePath(); fill(g, c, .32); line(g, c, 1.8, 1); arc(g, 21, 0, TAU); line(g, c, 1, .25); },
    pulse(g, t, c) { core(g, c); for (let i = 0; i < 2; i++) { const p = (t * .5 + i / 2) % 1; arc(g, 7 + p * 15, 0, TAU); line(g, c, 3.2 * (1 - p) + .6, 1 - p); } },
    horde(g, t, c) { for (let i = 0; i < 9; i++) { const x = (i % 3 - 1) * 13 + (Math.floor(i / 3) % 2 ? 4 : -3), y = (Math.floor(i / 3) - 1) * 13, q = S(t * 4 + i * 1.7); foe(g, x, y + q * 1.4, 4.2, c, .7 + .3 * q); } },
    hunt(g, t, c) { poly(g, 6, 17, 0); fill(g, c, .14); line(g, c, 2.4, 1); poly(g, 6, 9, t * .7); line(g, c, 2, .9); poly(g, 6, 3, 0); fill(g, c, 1); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8, r = 21 + S(t * 3); seg(g, C(a) * r, S(a) * r, C(a) * (r - 4), S(a) * (r - 4)); line(g, '#ffffff', 1.8, .8); } },
    core(g, t, c) { const p = t * .35 % 1, h = p > .66; arc(g, 18, -TAU / 4, -TAU / 4 + TAU * (h ? 1 : p / .66)); line(g, c, h ? 4 : 2.6, h ? 1 : .8); poly(g, 6, h ? 10 : 7, 0); fill(g, h ? c : DK, 1); line(g, c, 2, 1); }
  };
  const paint = now => { raf = 0; const l = document.querySelectorAll('.opening0 canvas'); if (!l.length) return;
    for (const c of l) { const d = Math.min(2, devicePixelRatio || 1), s = c.clientWidth || 44; if (c.width !== Math.round(s * d)) c.width = c.height = Math.round(s * d); const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); const k = c.width / 52; g.setTransform(k, 0, 0, k, c.width / 2, c.height / 2); g.lineJoin = 'miter'; ICON[c.dataset.o](g, matchMedia('(prefers-reduced-motion: reduce)').matches ? .8 : now / 1000, ON.L[c.dataset.o].c); }
    raf = requestAnimationFrame(paint); };
  { const f = LKUI.routeHTML; LKUI.routeHTML = r => { const o = r.st0; if (!o || !o.off || r.trial) return f(r); const key = r.id + '.' + o.off.join(), fresh = seen !== key; seen = key; if (!raf) raf = requestAnimationFrame(paint);
    return `<div class="perks route pact opening0${fresh ? ' new' : ''}"><header><h3>Choose your opening</h3><button class="btn" data-act="route" data-v="-1">Skip</button></header><div data-n="3">${o.off.map((id, i) => { const q = ON.L[id]; return `<button class="perk" style="--c:${q.c}" data-act="route" data-v="${i}"><canvas data-o="${id}"></canvas><b>${q.n}</b><span>${q.d(r)}</span></button>`; }).join('')}</div></div>`; }; }

  /* ---------- OP HET VELD ---------- */
  const col = id => ON.L[id].c;
  POP.open0 = (g, f, k, z) => { const e = 1 - (1 - k) ** 3; arc(g, (6 + 20 * e) * z, 0, TAU); line(g, f.c, 3 * (1 - k) + .5, .8 * (1 - k)); };
  POP.open0hv = (g, f, k, z) => { const x = f.x + (f.x2 - f.x) * Math.min(1, k * 2), y = f.y + (f.y2 - f.y) * Math.min(1, k * 2); seg(g, f.x * z, f.y * z, x * z, y * z); line(g, col('heavy'), 3 * (1 - k) + .4, .7 * (1 - k)); };
  POP.open0au = (g, f, k, z) => { const u = (3 + 5 * k) * Math.max(1, z / 2); poly(g, 4, u, k * 1.5, f.x * z, f.y * z); line(g, col('vein'), 1.8 * (1 - k) + .3, .85 * (1 - k)); };
  POP.open0pu = (g, f, k, z) => { const e = 1 - (1 - k) ** 2, r = (6 + (f.r - 6) * e) * z; arc(g, r, 0, TAU); line(g, col('pulse'), 5 * (1 - k) + 1, .6 * (1 - k)); arc(g, r * .93, 0, TAU); line(g, col('pulse'), 1, .3 * (1 - k)); };
  { const f = LK.OP.show; LK.OP.show = (o, now, at) => { const k = o.k; if (k === 'open0') pop({ k, x: 0, y: 0, c: col(o.id), l: .7 }); else if (k === 'open0hv') pop({ k, x: o.x, y: o.y, x2: o.x2, y2: o.y2, l: .22 }); else if (k === 'open0au') pop({ k, x: o.x, y: o.y, l: .5 }); else if (k === 'open0pu') pop({ k, x: 0, y: 0, r: G.run ? G.run.s.range : 60, l: .8 }); else if (f) f(o, now, at); }; }
  const DRAW = {
    vein(g, R, z, r, t) { const c = col('vein'), a = r.st0.a, w = K.vein.w, i0 = R * .3; g.beginPath(); g.arc(0, 0, R, a - w, a + w); g.arc(0, 0, i0, a + w, a - w, true); g.closePath(); fill(g, c, .045); line(g, c, 1, .2); arc(g, R, a - w, a + w); line(g, c, 3, .6);
      for (let k = -1; k <= 1; k++) { const b = a + k * w * .58, p = [.92, .74, .6, .44], s = [0, .07, -.05, .03]; g.beginPath(); p.forEach((q, i) => { const u = b + s[i] * (k || 1); g[i ? 'lineTo' : 'moveTo'](C(u) * R * q, S(u) * R * q); }); line(g, c, 1.2, .24); } },
    near(g, R, z, r, t) { const c = col('near'); for (const [q, a] of [[.3, .055], [.52, .035], [.76, .018]]) { arc(g, R * q, 0, TAU); fill(g, c, a); line(g, c, 1.4, a * 7); } },
    heat(g, R, z, r, t) { const h = r.st0.h, c = col('heat'), n = 20, u = 10.5 * z; for (let i = 0; i < n; i++) { const a = -TAU / 4 + i * TAU / n; arc(g, u, a + .04, a + TAU / n - .04); line(g, c, i < h * n ? 3 : 1.6, i < h * n ? .55 + .4 * h : .13); } },
    core(g, R, z, r, t) { const c = col('core'), k = K.core, p = r.st0.t % k.every, off = k.every - k.on, hot = p >= off, u = 10.5 * z; arc(g, u, 0, TAU); line(g, c, 1.4, .14); arc(g, u, -TAU / 4, -TAU / 4 + TAU * (hot ? 1 - (p - off) / k.on : p / off)); line(g, c, hot ? 3.4 : 1.8, hot ? .85 : .45); if (hot) { arc(g, u * (1.12 + .05 * S(t * 7)), 0, TAU); fill(g, c, .1); } },
    pulse(g, R, z, r, t) { const p = Math.min(1, r.st0.t / K.pulse.every), c = col('pulse'); arc(g, 10.5 * z, 0, TAU); line(g, c, 1.4, .14); arc(g, 10.5 * z, -TAU / 4, -TAU / 4 + TAU * p); line(g, c, 2, .55); }
  };
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { f(view, g, z, R, t, dt); const r = G.run, id = r && !r.trial && r.st0 && r.st0.id; if (!id || !DRAW[id] || LK.ui && LK.ui.scr !== 'battle') return; g.save(); g.lineCap = 'butt'; DRAW[id](g, R, z, r, t); g.globalAlpha = 1; g.restore(); }; }
  /* Heavy Rounds: een korte, dikke granaat over het gewone schot */
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, ...a) => { f(view, r, ...a); if (!view.w || !ON.is(r, 'heavy') || !r.s) return; const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range, c = col('heavy'); g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineCap = 'round';
    for (const b of r.b) { if (!b.hv || !b.x && !b.y) continue; const x = b.x * z, y = b.y * z; seg(g, x - C(b.a) * 15, y - S(b.a) * 15, x, y); line(g, c, 7, .28); seg(g, x - C(b.a) * 8, y - S(b.a) * 8, x, y); line(g, '#fff3d6', 4, 1); } g.globalAlpha = 1; g.restore(); }; }
})();
