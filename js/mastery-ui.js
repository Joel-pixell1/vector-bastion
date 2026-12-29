/* VECTOR BASTION - beeld bij mastery.js: relikwieen naast de toren en in het tabje Enemies, een balkje per vijand, en de meldingen. Laden na towers-draw.js, voor ui.js. */
(() => {
  'use strict';
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, D, BT, MS } = LK, { poly, path, line, fill } = BT.d, KIND = Object.fromEntries(BT.TITANS.map(q => [q.id, q])), IDS = Object.keys(MS.R), pc = v => '+' + (Math.round(v * 1000) / 10) + '%';
  /* vier tekens, elk uit de vorm van zijn Titan. Maat 1 */
  const GL = {
    siege(g) { path(g, [1, 0, .1, .75, -.8, .55, -.45, 0, -.8, -.55, .1, -.75]); g.closePath(); },
    hive(g) { poly(g, 6, .9, TAU / 12); g.moveTo(.4, 0); for (let i = 1; i < 7; i++) g.lineTo(C(i * TAU / 6) * .4, S(i * TAU / 6) * .4); },
    storm(g) { g.beginPath(); for (let i = 0; i < 3; i++) { const a = i * TAU / 3; g.moveTo(C(a) * .25, S(a) * .25); g.lineTo(C(a + .5) * .95, S(a + .5) * .95); g.lineTo(C(a + 1.3) * .6, S(a + 1.3) * .6); } },
    grav(g) { poly(g, 4, .95, 0); g.moveTo(.45, 0); g.lineTo(0, .45); g.lineTo(-.45, 0); g.lineTo(0, -.45); g.closePath(); }
  };
  const glyph = (g, id, x, y, r, a, k) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(r, r); g.lineJoin = 'miter'; GL[id](g); fill(g, '#0a0f17', .9); line(g, KIND[id].c, 1.5 / r, k); g.restore(); };
  /* naast de toren: klein, stil en altijd op dezelfde plek. Alleen wat je hebt */
  { const f = LKUI.drawTower; LKUI.drawTower = (g, x, y, r, t = 0, hit, id) => { f(g, x, y, r, t, hit, id); const s = LK.ui ? LK.ui.scr : 'home'; if (id || s !== 'battle' && s !== 'home' || s === 'battle' && G.run && G.run.trial) return; const q = MS.now().rel; IDS.forEach((k, i) => { if (!q[k]) return; const a = TAU / 8 + i * TAU / 4; glyph(g, k, x + C(a) * r * 2.3, y + S(a) * r * 2.3, Math.max(4.5, r * .2), k === 'storm' ? t * .5 : -TAU / 4, .8); }); g.globalAlpha = 1; }; }
  /* tabje Enemies */
  LKUI.masteryHTML = () => { const { rel, tot } = MS.now(), any = IDS.some(k => rel[k]); requestAnimationFrame(paint);
    return `<div class="relics">${IDS.map(k => { const q = MS.R[k], n = rel[k]; return `<div class="relic${n ? '' : ' none'}" style="--c:${KIND[k].c}" data-tip="${q.n}\n${n ? `Level ${n}: ${pc(q.v * n)} ${q.t}\n` : ''}Rises by one level for every ${KIND[k].n} you defeat for the first time, in every tier and at every wave."><canvas data-relic="${k}"></canvas><div><b>${n ? q.n : KIND[k].n}</b><small>${n ? `${pc(q.v * n)} ${q.t}` : 'Not defeated yet'}</small></div></div>`; }).join('')}</div><p class="note">${any ? 'Titan Relics stay forever. ' : 'Defeat Titans to earn their relics. '}Destroying an enemy often enough raises its mastery: more damage against it, and a little more against everything.${tot ? ` All damage ${pc(MS.K.all * tot)}.` : ''}</p>`; };
  function paint() { const d = Math.min(3, devicePixelRatio || 1); for (const c of document.querySelectorAll('[data-relic]')) { const w = c.clientWidth, g = c.getContext('2d'); if (!w) continue; c.width = c.height = w * d; g.setTransform(d, 0, 0, d, w * d / 2, w * d / 2); glyph(g, c.dataset.relic, 0, 0, w * .4, -TAU / 4, 1); } }
  const num = n => n < 1e5 ? Math.floor(n).toLocaleString('en-US') : G.fmt(n);
  LKUI.masteryBar = k => { const n = MS.rank(k); return `<span class="mst" style="--p:${MS.part(k).toFixed(3)}"><i></i></span><small class="msr">${n ? `Mastery ${n}, ${pc(MS.K.kind * n)} damage` : 'Mastery 0'}<span>${num(MS.goal(k, n))}</span></small>`; };
  let last = -1e9;
  G.listeners.push((t, d) => { if (LK.quiet || LK.botting || !LK.ui) return;
    if (t === 'relic') { const q = MS.R[d.id]; LKUI.hush({ i: 'trophy', t: d.n > 1 ? `${q.n}, level ${d.n}` : `Titan Relic: ${q.n}`, s: `${pc(q.v * d.n)} ${q.t}. Permanent.`, c: KIND[d.id].c, key: 'relic' + d.id }); }
    /* hoogstens een keer per halve minuut, want in een druk gevecht halen soorten vlak na elkaar een rang */
    else if (t === 'mastery' && performance.now() - last > 3e4) { last = performance.now(); LKUI.hush({ i: 'skull', t: `${D.EN[d.k].n} mastery ${d.n}`, s: `${pc(MS.K.kind * d.n)} damage against it.`, c: (LKUI.enemyColors[d.k] || [D.EN[d.k].col])[0], key: 'mastery' + d.k }); } });
})();
