/* VECTOR BASTION - de routekeuze van Expedition op het veld, op de plek van de perks. Laden na mastery-ui.js, voor ui.js. */
(() => {
  'use strict';
  const { G, OP, EX } = LK, TAU = Math.PI * 2;
  let seen = '';
  LKUI.routeHTML = r => { const v = r.op && r.op.v; if (!v || !v.off || v.ok) return ''; const key = r.id + '.' + v.n, fresh = seen !== key; seen = key; setTimeout(paint, 0);
    return `<div class="perks route${fresh ? ' new' : ''}"><h3>Sector ${v.n + 1}: choose your route</h3><div data-n="${v.off.length}">${v.off.map((q, i) => `<button class="perk" style="--c:${OP.A[q.a].c}" data-act="route" data-v="${i}" data-tip="${OP.A[q.a].n}\n${OP.A[q.a].d}${i ? '' : '\nTaken by itself if you do not choose.'}"><canvas data-route="${q.a}"></canvas><b>${OP.A[q.a].n}</b><span>${EX.RULE[q.u].n}</span><em>${EX.GIFT[q.g].t(q.k)}</em></button>`).join('')}</div></div>`; };
  function paint() { const d = Math.min(3, devicePixelRatio || 1); for (const c of document.querySelectorAll('[data-route]')) { const w = c.clientWidth, g = c.getContext('2d'), R = w * .46, id = c.dataset.route; if (!w) continue; c.width = c.height = w * d; g.setTransform(d, 0, 0, d, w * d / 2, w * d / 2); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fillStyle = '#0b111b'; g.fill(); g.lineWidth = 1; g.strokeStyle = '#2c4a5c'; g.stroke(); OP.map[id](g, R, R / 60, OP.sample(id), 0, .8); g.globalAlpha = 1; g.fillStyle = '#62c9f2'; g.fillRect(-2, -2, 4, 4); } }
  G.listeners.push((t, d) => { if (LK.quiet || LK.botting || !LK.ui) return; if (t === 'sector') LKUI.hush({ i: 'route', t: `Sector ${d.n}: ${OP.A[d.a].n}`, s: `Reward: ${d.got}`, c: OP.A[d.a].c, key: 'sector' }); });
})();
