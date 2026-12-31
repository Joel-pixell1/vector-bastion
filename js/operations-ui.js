/* VECTOR BASTION - het keuzescherm Loadout: gebied en toren voor het volgende gevecht, en de meldingen erbij. Laden na operations-draw.js en voor ui.js.
   Elk onderdeel is een regel met wat je gekozen hebt; aantikken klapt de keuzes uit. Er staat er hoogstens een open. Regels in operations.js en towers.js. */
(() => {
  'use strict';
  const { G, OP } = LK, I = n => LKUI.icon(n), pc = v => (v > 0 ? '+' : '\u2212') + Math.round(Math.abs(v) * 1000) / 10 + '%', PART = [['t', 'Tower']];
  const list = k => Object.values(OP.SETS[k]).sort((a, b) => (a.lv || 0) - (b.lv || 0));
  let open = null;
  /* op volgorde van level. Nog dichte onderdelen: alleen de eerstvolgende twee, de rest volgt vanzelf */
  const shown = k => { let n = 0; return list(k).filter(q => OP.open(k, q.id) || (q.ar ? 1 : n++ < 2)); };
  const pic = (k, q) => `<canvas data-opcv="${k}.${q.id}"></canvas>`;
  const info = (k, q) => { const rec = (G.S.op.rec || {})[k + '.' + q.id] || 0, i = OP.marks(k, q.id); return `${q.d}${q.coin && q.coin !== 1 ? ` <em>Coins ${pc(q.coin - 1)}</em>` : ''}${q.id === OP.DEF[k] ? '' : ` <span class="opm">${i ? `${i} mark${i > 1 ? 's' : ''}, next at depth ${OP.goal(i)}` : `First mark at depth ${OP.goal(0)}`}${rec ? `. Deepest ${rec}` : ''}</span>`}`; };
  /* twee vormen per speciale toren, open met zijn eigen marks */
  const forms = t => { const l = OP.FORM && OP.FORM[t]; if (!l) return ''; const on = OP.form(t), m = OP.marks('t', t); return `<div class="opf">${[{ n: 'Basic form', d: 'The tower as described above.' }, ...l].map((q, i) => OP.formOpen(t, i) ? `<button data-act="opform" data-v="${i}" data-id="${t}" aria-pressed="${on === i}"><b>${q.n}</b><small>${q.d}</small></button>` : `<div class="shut"><b>${I('lock')}${q.n}</b><small>${OP.FM.marks[i - 1] - m} more mark${OP.FM.marks[i - 1] - m > 1 ? 's' : ''} with ${OP.T[t].n}</small></div>`).join('')}</div>`; };
  /* eigenschappen die vanzelf meedoen: wat er is, en alleen de eerstvolgende die nog komt */
  const traits = t => { const l = OP.TRAIT && OP.TRAIT[t]; if (!l) return ''; const n = OP.traits(t), m = OP.marks('t', t); return `<div class="opr"><h4>Traits</h4>${l.slice(0, n + 1).map((q, i) => i < n ? `<div><b>${q.n}</b><small>${q.d}</small></div>` : `<div class="shut"><b>${I('lock')}${q.n}</b><small>${OP.TT.K.marks[i] - m} more mark${OP.TT.K.marks[i] - m > 1 ? 's' : ''} with ${OP.T[t].n}. ${q.d}</small></div>`).join('')}</div>`; };
  /* Refractor (arena-towers.js): per plaats een kristal, de volgorde telt. Een plaats aantikken toont de soorten */
  let cs = 0; const cry = t => { const AN = LK.AN; if (t !== 'refractor' || !AN || !AN.CR) return ''; const Q = AN.CR, all = AN.crystals(), star = OP.form(t) === 2, K = OP.TW.refractor, n = OP.form(t) === 1 ? K.big : K.n, l = all.slice(0, n), r = K.order(n, star ? 2 : 0), P = AN.crPlan(r.map(i => l[i])), w = i => P.w[r.indexOf(i)]; if (cs >= n) cs = 0;
    const T = [['Two of the same next to each other', 'Both are 50% stronger', r.some((i, j) => l[i] !== 'diamond' && l[i] === l[r[j + 1]])], ['Five or more different crystals', 'The whole beam deals 25% more damage', P.mix], ['All the same crystal', 'The whole beam deals 10% more damage', P.pure]];
    return `<div class="cry"><h4>Crystals</h4><div class="crs" style="--n:${n / 2}">${l.map((k, i) => `<button style="--k:${Q[k].c}" data-act="opcry" data-v="${i}" aria-pressed="${cs === i}"><i></i><b>${Q[k].n}</b><small>${r.indexOf(i) + 1}${w(i) > 1 ? ` \u00b7 x${w(i)}` : ''}</small></button>`).join('')}</div>
    <div class="crk">${Object.keys(Q).map(k => AN.crOpen(k) ? `<button style="--k:${Q[k].c}" data-act="opcry" data-v="${cs}" data-id="${k}" aria-pressed="${l[cs] === k}"><i></i><span><b>${Q[k].n}</b><small>${Q[k].d}</small></span></button>` : `<div class="shut"><i></i><span><b>${Q[k].n}</b><small>${Q[k].m - OP.marks('t', t)} more mark${Q[k].m - OP.marks('t', t) > 1 ? 's' : ''} with ${OP.T[t].n}. ${Q[k].d}</small></span></div>`).join('')}</div>
    <ul>${T.map(([a, b, on]) => `<li${on ? ' class="on"' : ''}><b>${a}</b> ${b}</li>`).join('')}</ul></div>`; };
  LKUI.opsCry = (v, id) => { cs = +v; if (id !== undefined) LK.AN.setCrystal(cs, id); LKUI.opsDlg(); };
  const row = (k, n, pick) => { const q = OP.SETS[k][pick[k]], on = open === k;
    return `<section style="--c:${q.c}"${on ? ' class="on"' : ''}><button class="oph" data-act="opopen" data-v="${k}" aria-expanded="${on}">${pic(k, q)}<span><small>${n}</small><b>${q.n}</b></span><i>${q.s}</i>${I('right')}</button>
    ${on ? `${k === 't' ? LKUI.treeBtn(q.id) : ''}<div class="opg">${shown(k).map(o => OP.open(k, o.id) ? `<button class="opt" style="--c:${o.c}" data-act="opset" data-v="${k}" data-id="${o.id}" aria-pressed="${o.id === q.id}">${pic(k, o)}<b>${o.n}</b><small>${o.s}</small></button>` : `<div class="opt shut" data-tip="${o.n}\n${o.ar ? 'Defeat the boss of ' + LK.AN.name(o.ar) + ' once. ' : ''}${o.d}">${I('lock')}<b>${o.n}</b><small>${o.ar ? LK.AN.name(o.ar) : 'Level ' + o.lv}</small></div>`).join('')}</div><p class="opd">${info(k, q)}</p>${k === 't' ? cry(q.id) + forms(q.id) + traits(q.id) : ''}` : ''}</section>`; };
  /* er valt pas iets te kiezen als er meer dan een open is */
  const some = k => list(k).filter(q => OP.open(k, q.id)).length > 1, parts = () => PART.filter(p => some(p[0]));
  const html = () => { const n = OP.total(), m = OP.K.mark, run = !!G.run && !G.run.trial, pick = OP.pick();
    return `<h2>Loadout</h2><p>${run ? 'Your choice counts from your next battle.' : 'Choose what you take into your next battle.'}</p><div class="ops">${parts().map(p => row(...p, pick)).join('')}</div>
    <p class="opt0" data-tip="Marks\nEvery special tower has its own row of marks. You earn them by going deeper.\nDepth is your wave, plus ${OP.K.TIER} for every arena above the first.\nFrom mark ${OP.K.full + 1} on, each mark gives half as much.">${I('trophy')}<span>${n ? `<b>${n} mark${n > 1 ? 's' : ''}</b> Damage and health ${pc(OP.power(n) * m.dmg)}, coins ${pc(OP.power(n) * m.coins)}.` : 'Go deep with a special tower to earn marks. Each one makes your tower permanently stronger.'}</span></p>
    <div class="acts">${run ? '<button class="btn" data-act="opnow">Start over now</button><button class="btn go" data-act="close">Done</button>' : '<button class="btn" data-act="close">Close</button><button class="btn go" data-act="again">Battle</button>'}</div>`; };
  LKUI.opsDlg = v => { if (v === null) open = (l => l.length === 1 ? l[0][0] : null)(parts()); else if (v) open = open === v ? null : v; const m = document.querySelector('#modal .dlg'), y = m && m.querySelector('.ops') ? m.scrollTop : 0; LKUI.modal(html(), { w: 760 }); const e = document.querySelector('#modal .dlg'); e.scrollTop = y; paint(); if (v) { const s = e.querySelector('section.on'); if (s) s.scrollIntoView({ block: 'nearest' }); } };
  function paint() { const d = Math.min(3, devicePixelRatio || 1); for (const c of document.querySelectorAll('[data-opcv]')) { const [k, id] = c.dataset.opcv.split('.'), w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d'); if (!w) continue; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, w * d / 2, h * d / 2); g.lineJoin = 'miter'; const R = Math.min(w, h) * .47;
      if (k === 'a') { g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = '#0b111b'; g.fill(); g.lineWidth = 1; g.strokeStyle = '#2c4a5c'; g.stroke(); OP.map[id](g, R, R / 60, OP.sample(id), 0, .8); g.globalAlpha = 1; g.fillStyle = '#62c9f2'; g.fillRect(-2.5, -2.5, 5, 5); }
      else LKUI.drawTower(g, 0, 0, R * .62, 0, 0, id); } }
  /* knop op het startscherm en in de vensters: wat er nu gekozen is */
  LKUI.opsBtn = () => { const l = parts().map(p => p[0]); if (!l.length) return ''; const o = OP.pick(), k = l.find(k => o[k] !== OP.DEF[k]) || l[0], q = OP.SETS[k][o[k]], t = l.filter(k => o[k] !== OP.DEF[k]).map(k => OP.SETS[k][o[k]].n).join(' \u00b7 '); return `<button class="opb" style="--c:${q.c}" data-act="ops">${I('targets')}<span><small>Loadout</small><b>${t || q.n}</b></span>${I('right')}</button>`; };
  /* keuzes tijdens een gevecht; openings-draw.js vult aan */
  LKUI.routeHTML = () => '';
  LKUI.opsLabel = r => r.op ? OP.title(r) : '';
  /* de regel naast de wave: op een smal scherm alleen wat past, de rest als aantal; alles staat bij Battle info */
  const small = window.matchMedia('(max-width: 520px)');
  LKUI.opsShort = t => { if (t.length <= 15) return t; const l = t.split(' \u00b7 '); return l[0] + (l.length > 1 ? ' +' + (l.length - 1) : ''); };
  LKUI.opsLine = r => { const t = LKUI.opsLabel(r), k = 'Arena ' + r.tier; return small.matches ? k : k + ' \u00b7 ' + LK.AN.name(r.tier) + (t ? ' \u00b7 ' + t : ''); };
  G.listeners.push((t, d) => { if (t === 'artower' && LK.ui && !LK.quiet && !LK.botting) { const q = OP.T[d]; LKUI.loud({ i: 'battle', t: `${q.n} unlocked`, s: 'A special tower. Choose it under Loadout.', c: q.c }); } });
  G.listeners.push((t, d) => { if (LK.quiet || LK.botting || !LK.ui) return; const m = OP.K.mark;
    if (t === 'mark') { const q = OP.SETS[d.k][d.id]; LKUI.hush({ i: 'trophy', t: `${q.n}: mark ${d.n}`, s: `Damage and health ${pc(m.dmg * d.p)}, coins ${pc(m.coins * d.p)}. Permanent.`, c: q.c, key: 'mark' + d.k + d.id }); } });
})();
