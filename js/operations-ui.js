/* VECTOR BASTION - het keuzescherm voor modus, gebied en toren, en de meldingen erbij. Laden na operations-draw.js en voor ui.js; regels in operations.js. */
(() => {
  'use strict';
  const { G, OP } = LK, I = n => LKUI.icon(n), pc = v => (v > 0 ? '+' : '\u2212') + Math.round(Math.abs(v) * 100) + '%', PART = [['t', 'Tower'], ['m', 'Mode'], ['a', 'Battlefield']];
  const list = k => Object.values(OP.SETS[k]);
  const need = (k, q) => q.marks ? `${q.marks} marks` : `Level ${q.lv}`;
  /* nog dichte onderdelen: alleen de eerstvolgende twee, de rest volgt vanzelf */
  const shown = k => { let n = 0; return list(k).filter(q => OP.open(k, q.id) || n++ < 2); };
  const cv = (k, id) => `<canvas data-opcv="${k}.${id}"></canvas>`;
  const row = (k, n) => { const c = OP.pick()[k], q = OP.SETS[k][c], l = shown(k), rec = (G.S.op.rec || {})[k + '.' + c] || 0, i = OP.marks(k, c);
    return `<section style="--c:${q.c}"><h3>${n}</h3><div class="opg">${l.map(o => OP.open(k, o.id) ? `<button class="opt" style="--c:${o.c}" data-act="opset" data-v="${k}" data-id="${o.id}" aria-pressed="${o.id === c}">${k === 'm' ? I(o.i) : cv(k, o.id)}<b>${o.n}</b><small>${o.s}</small></button>` : `<div class="opt shut" data-tip="${o.n}\n${o.d}">${I('lock')}<b>${o.n}</b><small>${need(k, o)}</small></div>`).join('')}</div>
    <p class="opd">${q.d}${q.coin && q.coin !== 1 ? ` <em>Coins ${pc(q.coin - 1)}</em>` : ''}${c === OP.DEF[k] ? '' : ` <span class="opm">${i ? `${i} mark${i > 1 ? 's' : ''}, next at depth ${OP.goal(i)}` : `First mark at depth ${OP.goal(0)}`}${rec ? `. Deepest ${rec}` : ''}</span>`}</p></section>`; };
  const html = () => { const n = OP.total(), m = OP.K.mark, run = !!G.run && !G.run.trial;
    return `<h2>Operations</h2><p>${run ? 'Your choice counts from your next battle.' : 'Choose how you want to play your next battle.'}</p><div class="ops">${PART.filter(p => list(p[0]).length > 1).map(p => row(...p)).join('')}</div>
    <p class="opt0" data-tip="Marks\nEvery mode, battlefield and tower has its own row of marks. You earn them by going deeper.\nDepth is your wave, plus ${OP.K.TIER} for every tier above the first.">${I('trophy')}<span>${n ? `<b>${n} mark${n > 1 ? 's' : ''}</b> Damage and health ${pc(n * m.dmg)}, coins ${pc(n * m.coins)}` : 'Go deeper with a mode or battlefield to earn marks. Every mark makes your tower permanently stronger.'}</span></p>
    <div class="acts">${run ? '<button class="btn" data-act="opnow">Start over now</button><button class="btn go" data-act="close">Done</button>' : '<button class="btn" data-act="close">Close</button><button class="btn go" data-act="again">Battle</button>'}</div>`; };
  LKUI.opsDlg = () => { const m = document.querySelector('#modal .dlg'), y = m && m.querySelector('.ops') ? m.scrollTop : 0; LKUI.modal(html(), { w: 860 }); document.querySelector('#modal .dlg').scrollTop = y; paint(); };
  function paint() { const d = Math.min(3, devicePixelRatio || 1); for (const c of document.querySelectorAll('[data-opcv]')) { const [k, id] = c.dataset.opcv.split('.'), w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d'); if (!w) continue; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, w * d / 2, h * d / 2); g.lineJoin = 'miter'; const R = Math.min(w, h) * .47;
      if (k === 'a') { g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = '#0b111b'; g.fill(); g.lineWidth = 1; g.strokeStyle = '#2c4a5c'; g.stroke(); OP.map[id](g, R, R / 60, OP.sample(id), 0, .8); g.globalAlpha = 1; g.fillStyle = '#62c9f2'; g.fillRect(-2.5, -2.5, 5, 5); }
      else LKUI.drawTower(g, 0, 0, R * .62, 0, 0, id); } }
  /* knop op het startscherm en in de vensters: wat er nu gekozen is */
  LKUI.opsBtn = () => { if (!OP.has()) return ''; const o = OP.pick(), q = OP.M[o.m], t = OP.title({ op: o }); return `<button class="opb" style="--c:${q.c}" data-act="ops">${I(q.i)}<span><small>Operations</small><b>${t || 'Standard'}</b></span>${I('right')}</button>`; };
  LKUI.opsLabel = r => r.op ? OP.title(r) : '';
  G.listeners.push((t, d) => { if (t !== 'mark' || LK.quiet || LK.botting || !LK.ui) return; const q = OP.SETS[d.k][d.id], m = OP.K.mark; LK.ui.toast('trophy', `${q.n}: mark ${d.n}`, `Damage and health ${pc(m.dmg * d.add)}, coins ${pc(m.coins * d.add)}. Permanent.`, q.c); });
})();
