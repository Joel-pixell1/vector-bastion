/* VECTOR BASTION - beeld en bediening bij turrets.js: de plekken op de grond, de torens, en de keuze als je er een aanklikt. Laden na events-more-draw.js.
   Een lege plek is niet meer dan vier hoeken. De keuze staat op het veld zelf, bij de plek: per knop een teken, een naam en een prijs. */
(() => {
  'use strict';
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, BT, OP, TR } = LK, { poly, path, line, fill, pop, POP } = BT.d, INK = '#0a0f17', KIND = TR.KIND, L = LK.sndLib;
  const cond = () => getComputedStyle(document.documentElement).getPropertyValue('--cond') || 'sans-serif', num = v => G.fmt(v);
  let open = null, boxes = [], font = '';                                  /* open = {i, t, r}: gekozen plek */
  const live = () => { const r = G.run; return TR.on(r) && LK.ui && LK.ui.scr === 'battle' ? r : null; };
  const SIGN = {
    gun(g, x, y, u, a = -TAU / 4) { g.save(); g.translate(x, y); g.rotate(a); path(g, [-u * .5, -u * .5, u * .15, -u * .5, u * .15, -u * .2, u, -u * .2, u, u * .2, u * .15, u * .2, u * .15, u * .5, -u * .5, u * .5]); g.closePath(); g.restore(); },
    frost(g, x, y, u) { g.beginPath(); for (let i = 0; i < 3; i++) { const a = i * TAU / 6 + TAU / 12; g.moveTo(x - C(a) * u * .9, y - S(a) * u * .9); g.lineTo(x + C(a) * u * .9, y + S(a) * u * .9); } },
    cash(g, x, y, u) { g.beginPath(); g.rect(x - u * .85, y - u * .5, u * 1.7, u); g.moveTo(x + u * .28, y); g.arc(x, y, u * .28, 0, TAU); },
    up(g, x, y, u) { path(g, [x - u * .7, y + u * .1, x, y - u * .6, x + u * .7, y + u * .1]); g.moveTo(x - u * .7, y + u * .65); g.lineTo(x, y - u * .05); g.lineTo(x + u * .7, y + u * .65); },
    sell(g, x, y, u) { path(g, [x - u * .55, y - u * .55, x + u * .55, y + u * .55]); g.moveTo(x + u * .55, y - u * .55); g.lineTo(x - u * .55, y + u * .55); }
  };
  TR.SIGN = SIGN;
  const corners = (g, x, y, u, c, a, w = 1.4) => { g.beginPath(); for (let i = 0; i < 4; i++) { const sx = i & 1 ? 1 : -1, sy = i & 2 ? 1 : -1; g.moveTo(x + sx * u, y + sy * u * .45); g.lineTo(x + sx * u, y + sy * u); g.lineTo(x + sx * u * .45, y + sy * u); } line(g, c, w, a); };
  /* ---------- OP DE GROND ---------- */
  { const f = LKUI.ground; LKUI.ground = (view, g, z, R, t, dt) => { if (f) f(view, g, z, R, t, dt); const r = live(); if (!r) return; const u = Math.max(9, Math.min(15, R * .052)), l = r.tu || [];
    g.save(); g.lineCap = 'butt'; g.lineJoin = 'miter'; for (let i = 0; i < TR.n(r); i++) { const p = TR.at(r, i), x = p.x * z, y = p.y * z, q = l[i], me = open && open.i === i;
      if (!q) { const can = r.cash >= TR.cost(r, i); corners(g, x, y, u, can || me ? '#8fd8ff' : '#5d7083', me ? 1 : can ? .7 : .35); if (can || me) { g.beginPath(); g.moveTo(x - u * .3, y); g.lineTo(x + u * .3, y); g.moveTo(x, y - u * .3); g.lineTo(x, y + u * .3); line(g, '#8fd8ff', 1.4, me ? 1 : .6); } continue; }
      const off = q.off > 0, k = off ? { c: '#5d6675' } : KIND[q.k]; const area = q.k === 'frost' || q.k === 'amp'; if (me || area && !off) { g.beginPath(); g.arc(x, y, TR.reach(r, q) * z, 0, TAU); if (area) fill(g, k.c, q.on ? .055 : .03); line(g, k.c, 1, me ? .6 : .16); }
      if (q.fo && TR.frame) TR.frame(g, x, y, u, k.c, q.fo); poly(g, 8, u * 1.15, TAU / 16, x, y); fill(g, INK, 1); line(g, k.c, 1.7, .95);
      if (q.k === 'gun') { const a = q.f === undefined ? Math.atan2(y, x) : q.f; q.sf = q.sf === undefined ? a : q.sf + (((a - q.sf) % TAU + TAU * 1.5) % TAU - Math.PI) * Math.min(1, dt * 12); SIGN.gun(g, x, y, u * .95, q.sf); fill(g, INK, 1); line(g, k.c, 1.5, 1); }
      else { if (q.got) q.got = Math.max(0, q.got - dt * 3); SIGN[q.k](g, x, y, u * (.62 + .12 * (q.got || 0))); line(g, q.got > .3 ? '#ffffff' : k.c, 1.6, 1); }
      for (let j = 0; j < q.l; j++) { const X = x + (j - (q.l - 1) / 2) * u * .62; g.beginPath(); g.rect(X - u * .2, y + u * 1.42, u * .4, 2.4); fill(g, k.c, .95); }
      if (off) { const a = q.off / TR.S.off; g.beginPath(); g.arc(x, y, u * 1.75, -TAU / 4, -TAU / 4 + TAU * (1 - a)); line(g, '#ff8f5a', 2, .85); }
    } g.globalAlpha = 1; g.restore(); }; }
  POP.tgun = (g, f, k, z) => { const a = Math.max(0, k * 1.6 - .6), b = Math.min(1, k * 1.6), X = f.x2 - f.x, Y = f.y2 - f.y; g.beginPath(); g.moveTo((f.x + X * a) * z, (f.y + Y * a) * z); g.lineTo((f.x + X * b) * z, (f.y + Y * b) * z); line(g, '#7fd4ff', 1.8, .85 * (1 - k * .5)); };
  { const f = OP.show; OP.show = (o, now, at) => { if (o.k === 'tgun') pop({ k: 'tgun', x: o.x, y: o.y, x2: o.x2, y2: o.y2, l: .14 }); else if (o.k === 'tbuild') pop({ k: 'ring', x: o.x, y: o.y, r: 7, n: 8, c: o.c, l: .45, w: 2 }); else if (f) f(o, now, at); }; }
  /* ---------- KEUZE ---------- */
  const options = (r, i) => { const q = (r.tu || [])[i]; if (!q) return Object.values(KIND).filter(k => !TR.can || TR.can(r, k.id)).map(k => ({ id: k.id, n: k.n, c: k.c, v: TR.cost(r, i), d: k.d }));
    const k = KIND[q.k], v = TR.cost(r, i), F = !v && TR.formCost && TR.formCost(r, i); if (F) return [...TR.FORM[q.k].map((o, j) => ({ id: 'f' + (j + 1), sign: q.k, n: o.n, d2: o.d, c: k.c, v: F })), { id: 'sell', n: 'Remove', c: '#8b96a8', get: (q.pay || 0) * TR.K.back }]; return [...(v ? [{ id: 'up', n: 'Level ' + (q.l + 1), c: k.c, v }] : []), { id: 'sell', n: 'Remove', c: '#8b96a8', get: (q.pay || 0) * TR.K.back }]; };
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed) => { f(view, r, time, dt, speed); boxes = []; if (!open) return; if (!view.w || !live() || r !== open.r) { open = null; return; } if ((open.t += dt > 0 ? dt : 0) > 9) { open = null; return; }
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range, p = TR.at(r, open.i), l = options(r, open.i), big = !!l[0].d2, W = big ? 150 : 78, H = big ? 82 : 66, gap = 6, cols = big ? 2 : l.length > 6 ? 4 : l.length > 4 ? 3 : l.length, HH = big ? H + gap + 30 : Math.ceil(l.length / cols) * (H + gap) - gap, all = cols * W + (cols - 1) * gap, cx = Math.max(all / 2 + 8, Math.min(w - all / 2 - 8, w / 2 + p.x * z)), top = h / 2 + p.y * z - HH - 26, up = p.y < 0 && top > (w >= 800 ? 8 : 130) || h / 2 + p.y * z + 26 + HH > h - 54 ? -1 : 1, y0 = Math.max(8, h / 2 + p.y * z + (up < 0 ? -HH - 26 : 26));
    font = font || cond(); g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'miter';
    l.forEach((o, i) => { if (big && i === 2) { const y1 = y0 + H + gap; g.globalAlpha = 1; g.beginPath(); g.rect(cx - 75, y1, 150, 30); fill(g, '#0b1018', .96); line(g, o.c, 1.3, .9); g.globalAlpha = 1; g.font = '600 14px ' + font; g.fillStyle = '#e8eef7'; g.fillText('Remove  +' + num(o.get), cx, y1 + 16); boxes.push({ x: cx - 75, y: y1, w: 150, h: 30, id: o.id, can: 1 }); return; }
      const x = cx - all / 2 + i % cols * (W + gap), y1 = y0 + Math.floor(i / cols) * (H + gap), can = o.id === 'sell' || r.cash >= o.v, c = can ? o.c : '#5d6675'; g.globalAlpha = 1; g.beginPath(); g.rect(x, y1, W, H); fill(g, '#0b1018', .96); line(g, c, 1.3, can ? .9 : .5); SIGN[o.sign || o.id](g, x + W / 2, y1 + 17, 9); line(g, c, 1.6, 1);
      g.globalAlpha = 1; g.fillStyle = can ? '#e8eef7' : '#7d8796'; g.font = '600 14px ' + font; g.fillText(o.n, x + W / 2, y1 + 37); g.fillStyle = can ? '#ffd98a' : '#7d8796'; g.fillText(o.id === 'sell' ? '+' + num(o.get) : num(o.v), x + W / 2, y1 + (big ? 70 : 54)); if (big) { g.fillStyle = '#aab6c8'; g.font = '500 12px ' + font; g.fillText(o.d2, x + W / 2, y1 + 53, W - 10); } boxes.push({ x, y: y1, w: W, h: H, id: o.id, can }); });
    g.restore(); }; }
  const say = n => { if (!LK.quiet && LK.snd) LK.snd(n); };
  document.addEventListener('click', e => { if (e.target.id !== 'cv') { if (open && !e.target.closest('[data-act]')) open = null; return; } const r = live(); if (!r) { open = null; return; }
    const b = e.target.getBoundingClientRect(), X = e.clientX - b.left, Y = e.clientY - b.top, stop = () => { e.stopPropagation(); e.preventDefault(); };
    if (open) { const o = boxes.find(o => X >= o.x && X <= o.x + o.w && Y >= o.y && Y <= o.y + o.h); if (o) { stop(); if (!o.can) { say('no'); return; } const i = open.i; if (o.id === 'sell' ? TR.sell(r, i) : /^f\d$/.test(o.id) ? TR.setForm(r, i, +o.id[1]) : TR.build(r, i, o.id)) say(o.id === 'sell' ? 'tab' : 'buy'); open = null; return; } }
    const z = Math.min(b.width, b.height) * .43 / r.s.range, x = X - b.width / 2, y = Y - b.height / 2; let hit = -1, bd = 24; for (let i = 0; i < TR.n(r); i++) { const p = TR.at(r, i), v = Math.hypot(p.x * z - x, p.y * z - y); if (v < bd) { bd = v; hit = i; } }
    if (hit < 0) { open = null; return; }
    /* een vijand die er vlakbij loopt, gaat voor */
    if (!open) for (const o of r.e) if (!o.dead && Math.hypot(o.x * z - x, o.y * z - y) < Math.min(bd, 10)) return;
    stop(); say('tab'); open = open && open.i === hit ? null : { i: hit, t: 0, r }; }, true);
  TR.pick = i => { const r = live(); open = r && i >= 0 ? { i, t: 0, r } : null; };
  /* de eerste keer: een korte uitleg op het veld */
  let told = 0; { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, ...a) => { f(view, r, ...a); if (told || !live()) return; const z = G.S.btSeen || (G.S.btSeen = {}); if (z.turrets || (r.tu || []).some(q => q)) { told = 1; return; } if (r.wave >= 2 && r.cash >= TR.cost(r, 0)) { told = 1; z.turrets = 1; LKUI.bigNote('Turret spot', 'Tap a marked spot to build a turret.', '#8fd8ff'); } }; }
})();
