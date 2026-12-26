/* VECTOR BASTION - het keuzescherm voor toren, Core Burst, modus en gebied, de wekelijkse operatie, en de meldingen erbij. Laden na operations-draw.js en voor ui.js.
   Elk onderdeel is een regel met wat je gekozen hebt; aantikken klapt de keuzes uit. Er staat er hoogstens een open. Regels in operations.js, towers.js en weekly.js. */
(() => {
  'use strict';
  const { G, OP } = LK, I = n => LKUI.icon(n), pc = v => (v > 0 ? '+' : '\u2212') + Math.round(Math.abs(v) * 1000) / 10 + '%', PART = [['m', 'Mode'], ['a', 'Battlefield'], ['t', 'Tower'], ['b', 'Core Burst'], ['c', 'Charge'], ['wi', 'Wingman']], WK = () => LK.WK;
  const list = k => { const l = Object.values(OP.SETS[k] || {}); return k === 't' ? l.sort((a, b) => (a.marks || 0) - (b.marks || 0)) : l.sort((a, b) => (a.lv || 0) - (b.lv || 0)); }, icon = k => k === 'm' || k === 'b' || k === 'c';
  const need = q => q.marks ? `${q.marks} marks` : `Level ${q.lv}`;
  let open = null;
  /* op volgorde van level. Nog dichte onderdelen: alleen de eerstvolgende twee, de rest volgt vanzelf */
  const shown = k => { let n = 0; return list(k).filter(q => OP.open(k, q.id) || n++ < 2); };
  const pic = (k, q) => icon(k) ? I(q.i) : `<canvas data-opcv="${k}.${q.id}"></canvas>`;
  const info = (k, q) => { const rec = (G.S.op.rec || {})[k + '.' + q.id] || 0, i = OP.marks(k, q.id); return `${q.d}${q.coin && q.coin !== 1 ? ` <em>Coins ${pc(q.coin - 1)}</em>` : ''}${q.id === OP.DEF[k] || k === 'b' || k === 'c' || k === 'wi' ? '' : ` <span class="opm">${i ? `${i} mark${i > 1 ? 's' : ''}, next at depth ${OP.goal(i)}` : `First mark at depth ${OP.goal(0)}`}${rec ? `. Deepest ${rec}` : ''}</span>`}`; };
  /* twee vormen per speciale toren, open met zijn eigen marks */
  const forms = t => { const l = OP.FORM && OP.FORM[t]; if (!l) return ''; const on = OP.form(t), m = OP.marks('t', t); return `<div class="opf">${[{ n: 'Basic form', d: 'The tower as described above.' }, ...l].map((q, i) => OP.formOpen(t, i) ? `<button data-act="opform" data-v="${i}" data-id="${t}" aria-pressed="${on === i}"><b>${q.n}</b><small>${q.d}</small></button>` : `<div class="shut"><b>${I('lock')}${q.n}</b><small>${OP.FM.marks[i - 1] - m} more mark${OP.FM.marks[i - 1] - m > 1 ? 's' : ''} with ${OP.T[t].n}</small></div>`).join('')}</div>`; };
  const row = (k, n, pick) => { const q = OP.SETS[k][pick[k]], on = open === k;
    return `<section style="--c:${q.c}"${on ? ' class="on"' : ''}><button class="oph" data-act="opopen" data-v="${k}" aria-expanded="${on}">${pic(k, q)}<span><small>${n}</small><b>${q.n}</b></span><i>${q.s}</i>${I('right')}</button>
    ${on ? `<div class="opg">${shown(k).map(o => OP.open(k, o.id) ? `<button class="opt" style="--c:${o.c}" data-act="opset" data-v="${k}" data-id="${o.id}" aria-pressed="${o.id === q.id}">${pic(k, o)}<b>${o.n}</b><small>${o.s}</small></button>` : `<div class="opt shut" data-tip="${o.n}\n${o.d}">${I('lock')}<b>${o.n}</b><small>${need(o)}</small></div>`).join('')}</div><p class="opd">${info(k, q)}</p>${k === 't' ? forms(q.id) : ''}` : ''}</section>`; };
  const gift = p => [p.packs ? `${p.packs} pack${p.packs > 1 ? 's' : ''}` : '', p.gems ? `${p.gems} gems` : ''].filter(Boolean).join(' + ');
  /* de week: wat het is, de regel en de drie doelen */
  const week = on => { const W = WK(); if (!W) return ''; const s = W.now(), w = W.of(s.d), u = W.RULE[w.u], l = W.left(), t = l > 172800 ? `${Math.floor(l / 86400)} days left` : l > 7200 ? `${Math.floor(l / 3600)} hours left` : 'Ends soon';
    return `<section class="opw${on ? ' on' : ''}"><button data-act="opweek" aria-pressed="${on}"><canvas data-opcv="a.${w.a}"></canvas><canvas data-opcv="t.${w.t}"></canvas><span><small>Weekly Operation, ${t}</small><b>${OP.T[w.t].n} \u00b7 ${OP.M[w.m].n} \u00b7 ${OP.A[w.a].n}</b><i>${u.n}: ${u.d}</i></span></button>
    <div class="opgoal">${s.g.map((g, i) => `<div class="${s.c > i ? 'got' : ''}">${s.c > i ? I('check') : ''}<b>Wave ${g}</b><small>${gift(W.K.pay[i])}</small></div>`).join('')}</div>${on ? `<p class="opd">${OP.M[w.m].d} ${OP.A[w.a].d} ${OP.T[w.t].d}</p>` : ''}</section>`; };
  /* voor level 11 (Operations) valt er soms al iets te kiezen, zoals een tweede Charge: dan alleen die regels, onder de naam Loadout */
  const some = k => list(k).filter(q => OP.open(k, q.id)).length > 1, early = LKUI.opsEarly = () => !OP.has() && PART.some(p => some(p[0]));
  const load = () => { const run = !!G.run && !G.run.trial, pick = OP.pick(); return `<h2>Loadout</h2><p>${run ? 'Your choice counts from your next battle.' : 'Choose what you take into your next battle.'}</p><div class="ops">${PART.filter(p => some(p[0])).map(p => row(...p, pick)).join('')}</div>
    <div class="acts">${run ? '<button class="btn" data-act="opnow">Start over now</button><button class="btn go" data-act="close">Done</button>' : '<button class="btn" data-act="close">Close</button><button class="btn go" data-act="again">Battle</button>'}</div>`; };
  const html = () => { if (early()) return load();  const n = OP.total(), m = OP.K.mark, run = !!G.run && !G.run.trial, pick = OP.pick(), wk = !!pick.u;
    return `<h2>Operations</h2><p>${run ? 'Your choice counts from your next battle.' : 'Choose how you want to play your next battle.'}</p><div class="ops">${week(wk)}${PART.filter(p => list(p[0]).length > 1 && !(p[0] === 't' && pick.m === 'shuffle') && (!wk || p[0] === 'b' || p[0] === 'c' || p[0] === 'wi')).map(p => row(...p, pick)).join('')}${wk ? '<button class="btn quiet" data-act="opweek">Choose my own battle instead</button>' : ''}</div>
    <p class="opt0" data-tip="Marks\nEvery mode, battlefield and tower has its own row of marks. You earn them by going deeper.\nDepth is your wave, plus ${OP.K.TIER} for every tier above the first.\nFrom mark ${OP.K.full + 1} on, each mark gives half as much.">${I('trophy')}<span>${n ? `<b>${n} mark${n > 1 ? 's' : ''}</b> Damage and health ${pc(OP.power(n) * m.dmg)}, coins ${pc(OP.power(n) * m.coins)}` : 'Go deeper with a mode or battlefield to earn marks. They make your tower permanently stronger and open new towers.'}</span></p>
    <div class="acts">${run ? '<button class="btn" data-act="opnow">Start over now</button><button class="btn go" data-act="close">Done</button>' : '<button class="btn" data-act="close">Close</button><button class="btn go" data-act="again">Battle</button>'}</div>`; };
  LKUI.opsDlg = v => { if (v === null) open = early() ? PART.find(p => some(p[0]))[0] : null; else if (v) open = open === v ? null : v; const m = document.querySelector('#modal .dlg'), y = m && m.querySelector('.ops') ? m.scrollTop : 0; LKUI.modal(html(), { w: 760 }); const e = document.querySelector('#modal .dlg'); e.scrollTop = y; paint(); if (v) { const s = e.querySelector('section.on:not(.opw)'); if (s) s.scrollIntoView({ block: 'nearest' }); } };
  function paint() { const d = Math.min(3, devicePixelRatio || 1); for (const c of document.querySelectorAll('[data-opcv]')) { const [k, id] = c.dataset.opcv.split('.'), w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d'); if (!w) continue; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, w * d / 2, h * d / 2); g.lineJoin = 'miter'; const R = Math.min(w, h) * .47;
      if (k === 'a') { g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = '#0b111b'; g.fill(); g.lineWidth = 1; g.strokeStyle = '#2c4a5c'; g.stroke(); OP.map[id](g, R, R / 60, OP.sample(id), 0, .8); g.globalAlpha = 1; g.fillStyle = '#62c9f2'; g.fillRect(-2.5, -2.5, 5, 5); }
      else if (k === 'wi') { g.rotate(-Math.PI / 4); LK.WM.ship(g, id, R * .5, OP.W[id].c, .4, 0); g.globalAlpha = 1; }
      else LKUI.drawTower(g, 0, 0, R * .62, 0, 0, id); } }
  /* knop op het startscherm en in de vensters: wat er nu gekozen is */
  LKUI.opsBtn = () => { if (early()) { const k = PART.filter(p => some(p[0])), q = OP.SETS[k[0][0]][OP.pick()[k[0][0]]]; return `<button class="opb" style="--c:${q.c}" data-act="ops">${icon(k[0][0]) ? I(q.i) : I('targets')}<span><small>Loadout</small><b>${q.n}</b></span>${I('right')}</button>`; } if (!OP.has()) return ''; const o = OP.pick(), q = OP.M[o.m], t = OP.title({ op: o }); return `<button class="opb" style="--c:${q.c}" data-act="ops">${I(q.i)}<span><small>Operations</small><b>${t || 'Standard'}</b></span>${I('right')}</button>`; };
  LKUI.opsLabel = r => r.op ? OP.title(r) : '';
  /* de regel naast de wave: op een smal scherm alleen wat past, de rest als aantal; alles staat bij Battle info */
  const small = window.matchMedia('(max-width: 520px)');
  LKUI.opsShort = t => { if (t.startsWith('Shuffle')) return 'Shuffle'; if (t.length <= 15) return t; if (t === 'Weekly Operation') return 'Weekly'; const l = t.split(' \u00b7 '); return l[0] + (l.length > 1 ? ' +' + (l.length - 1) : ''); };
  LKUI.opsLine = r => { const t = LKUI.opsLabel(r), k = 'Tier ' + r.tier; return !t ? k : small.matches ? (k.length + t.length <= 11 ? k + ' \u00b7 ' + t : LKUI.opsShort(t)) : k + ' \u00b7 ' + t; };
  LKUI.burstText = r => { const b = OP.burst ? OP.burst(r) : null; return b ? `${b.n}. ${b.d}` : ''; };
  G.listeners.push((t, d) => { if (LK.quiet || LK.botting || !LK.ui) return; const m = OP.K.mark;
    if (t === 'mark') { const q = OP.SETS[d.k][d.id]; LK.ui.toast('trophy', `${q.n}: mark ${d.n}`, `Damage and health ${pc(m.dmg * d.p)}, coins ${pc(m.coins * d.p)}. Permanent.`, q.c); }
    else if (t === 'weekly') LK.ui.toast('check', `Weekly goal ${d.n} of 3`, `+${gift(d.p)}`, 'var(--utility)');
    else if (t === 'burstnew') LK.ui.toast(d.i, `New Core Burst: ${d.n}`, `${d.s}. Choose it under Operations.`, d.c); });
})();
