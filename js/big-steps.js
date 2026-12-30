/* VECTOR BASTION - de Ascension tree: goedkoper, minder en grotere levels, en twee grote stappen per tak.
   Laden na core.js. Id's blijven; wie al stappen had houdt ze (afgerond in zijn voordeel) en krijgt te veel betaalde punten terug. */
(function (root) {
'use strict';
const LK = root.LK, D = LK.D, G = LK.G, T = D.TREES.nova, INF = 1e6;
const R = (id, t, o) => { D.EFF[id] = Object.assign({ n: t.replace('{v}% ', '').replace('{v} ', ''), t, rule: 1 }, o || {}); };
R('xPierce', 'Every tenth shot pierces the whole line', { as: 'dmg' });
R('xRing', 'When hit, the tower fires a ring that pushes enemies back', { as: 'thorn' });
R('xGoldBurst', 'Golden enemies burst and damage everything near them', { as: 'coins' });
R('xPulse', 'Every 12 seconds a pulse slows all enemies', { as: 'eSpd' });
R('xShatter', 'Slowed enemies shatter into ice shards when destroyed', { as: 'eSpd' });
R('xLucky', '{v}% of shots strike for 10x damage', { as: 'critC', p: 1 });
R('xSpark', 'Destroyed enemies have {v}% chance to arc lightning', { as: 'dmg', p: 1 });

/* ---------- goedkoper en minder levels ---------- */
const PAIR = { 8: 2, 10: 2, 12: 2, 15: 3 }, GROW = { 4: 2.2, 5: 2, 6: 1.85 }, CUT = [1, 1, .8, .65, .55, .5];
const old = {};
for (const n of T.nodes) {
  old[n.id] = { c: n.c, g: n.g, max: n.max };
  const cut = CUT[n.dep] || .5, k = PAIR[n.max];
  if (n.max >= INF) n.c = Math.max(1, Math.round(n.c * cut));
  else if (k) {
    n.w = k; n.max = Math.ceil(n.max / k); n.c = Math.max(1, Math.round(n.c * k * cut)); n.g = GROW[n.max] || 2;
    const e = {};
    for (const [id, v] of Object.entries(n.eff)) e[id] = typeof v === 'string' ? '^' + Math.round(Math.pow(+v.slice(1), k) * 1000) / 1000 : Math.round(v * k * 1e6) / 1e6;
    n.eff = e;
  } else { n.c = Math.max(1, Math.round(n.c * cut)); if (n.max > 1) n.g = Math.round((1 + (n.g - 1) * .6) * 100) / 100; }
}

/* ---------- grote stappen: [tak, naam, effect] ; A na een van de eerste stappen, B verderop op dezelfde lijn ---------- */
const BIG = [
  ['na', ['Piercing Round', { xPierce: .6 }], ['Carry Over', { xOver: .15 }]],
  ['nd', ['Return Ring', { xRing: .5 }], ['Wave Shield', { xAegis: .1 }]],
  ['ne', ['Golden Enemies', { xGold: .012 }], ['Golden Burst', { xGoldBurst: 2 }]],
  ['nt', ['Time Pulse', { xPulse: .35 }], ['Shatter', { xShatter: .6 }]],
  ['nw', ['Mine Layer', { xMineWave: 2 }], ['Twin Mines', { xMineSplit: .5 }]],
  ['nf', ['Lucky Shot', { xLucky: .02 }], ['Spark Chain', { xSpark: .08 }]],
];
BIG.forEach(([tk, ...two], bi) => {
  const at = i => T.by[tk + i], ang = -Math.PI / 2 + bi * 2 * Math.PI / T.specs.length;
  two.forEach(([name, eff], j) => {
    const dep = j ? 5 : 2, r = 70 + dep * 118, id = tk + '_b' + (j + 1);
    const n = T.by[id] = { id, n: name, eff, max: 1, c: j ? 250 : 12, g: 1, b: bi, col: at(0).col, dep, step: 1, extra: 1,
      par: j ? [tk + '6', tk + '_b1'] : [tk + '1', tk + '2'], x: Math.cos(ang) * r, y: Math.sin(ang) * r };
    if (j) n.all = 1;
    T.nodes.push(n);
  });
});

/* ---------- oude opslag: levels omrekenen en te veel betaalde punten teruggeven, een keer ---------- */
const spent = (d, l) => { let s = 0; for (let i = 0; i < l; i++) s += Math.ceil(d.c * Math.pow(d.g, i)); return s; };
G.treeCheaper = function (S) {
  let back = 0; const o = S.tree.nova;
  for (const id in o) {
    const n = T.by[id], was = old[id]; if (!n || !was || !(o[id] > 0)) continue;
    const L = Math.min(was.max, o[id]), l = Math.min(n.max, Math.ceil(L / (n.w || 1)));
    back += spent(was, L) - spent(n, l); o[id] = l;
  }
  S.fix.tree2 = 1; back = Math.max(0, back); S.dust += back; return back;
};
const fresh = G.fresh; G.fresh = () => { const S = fresh(); S.fix.tree2 = 1; return S; };
const parse = G.parse; G.parse = s => { const o = JSON.parse(s), S = parse(s); if (!(o.fix && o.fix.tree2)) G.treeCheaper(S); return S; };
})(typeof window !== 'undefined' ? window : globalThis);
