/* VECTOR BASTION - het scherm van een torenboom, in het Loadout-venster. Gebruikt de stijl van de wapenbomen (css/weapon-cards.css). Laden na operations-ui.js. Regels in tower-tree.js. */
(() => {
  const { G, OP } = LK, TR = OP.tree;
  let sel = null;
  const hex = (x, y, r) => Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3 + Math.PI / 6; return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`; }).join(' ');
  const path = (X, Y, x, y) => { const m = (Y + y) / 2; return X === x ? `M${X} ${Y}L${x} ${y}` : `M${X} ${Y}C${X} ${m} ${x} ${m} ${x} ${y}`; };
  const glyph = (d, x, y, k) => `<g transform="translate(${x - 12 * k} ${y - 12 * k}) scale(${k})"><path class="g" style="stroke-width:${1.7 / k}" d="${d}"/></g>`;
  const svg = t => { const T = OP.TREE[t], [W, H] = T.size, [cx, cy] = T.core; let a = '', b = '', c = '', btn = '';
    c += `<g class="n has"><polygon points="${hex(cx, cy, 30)}"/>${glyph(T.g, cx, cy, 1.3)}</g>`;
    for (const n of T.nodes) { const l = TR.lv(t, n.id), R = 25, end = n.max > 99;
      for (const f of n.from.length ? n.from : [null]) { const F = f ? TR.node(t, f) : { x: cx, y: cy }, has = !f || TR.lv(t, f) > 0, on = has && l, d = path(F.x, F.y, n.x, n.y); a += `<path class="stem ${on ? 'on' : has ? 'near' : ''}" style="stroke-width:${3 + Math.min(l, 5) * .8}" d="${d}"/>`; if (on) b += `<path class="vein" d="${d}"/><path class="flow" d="${d}"/>`; }
      if (l) b += `<polygon class="pud" points="${hex(n.x, n.y, R * (1.12 + .09 * Math.min(l, 5)))}"/>`;
      c += `<g class="n ${l ? 'has' : TR.can(t, n.id) ? 'can' : TR.open(t, n) ? 'open' : 'shut'} ${sel === n.id ? 'sel' : ''}"><polygon points="${hex(n.x, n.y, end ? 30 : R)}"/>${glyph(n.g, n.x, n.y, 1.1)}<text x="${n.x}" y="${n.y + R + 18}">${n.n}</text>${end ? `<text class="lv8" x="${n.x}" y="${n.y + R + 34}">${l ? 'Level ' + l : 'No maximum'}</text>` : Array.from({ length: n.max }, (_, i) => `<circle class="pip ${i < l ? 'on' : ''}" cx="${n.x + (i - (n.max - 1) / 2) * 9}" cy="${n.y + R + 27}" r="2.6"/>`).join('')}</g>`;
      btn += `<button data-act="ttnode" data-v="${n.id}" aria-label="${n.n}" aria-pressed="${sel === n.id}" style="left:${n.x / W * 100}%;top:${(n.y + 12) / H * 100}%;height:${90 / H * 100}%"></button>`; }
    return `<div class="wtree wgrow" style="--c:${T.col};--r:${W / H}"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${a}${b}${c}</svg>${btn}</div>`; };
  const foot = t => { const n = TR.node(t, sel), l = TR.lv(t, n.id), mx = l >= n.max, open = TR.open(t, n), can = TR.can(t, n.id);
    return `<div class="wnode" style="--c:${OP.TREE[t].col}"><div><b>${n.n}${n.max < 99 ? ` <i>${l} / ${n.max}</i>` : l ? ` <i>Level ${l}</i>` : ''}</b><p>${n.d}</p><p class="num">${open ? `${l ? `<b>${n.v(l)}</b>` : ''}${mx ? '' : `${l ? ' to ' : ''}<b></b><b>${n.v(l + 1)}</b>`}` : 'Grows from ' + n.from.map(f => TR.node(t, f).n).join(' or ')}</p></div><button class="btn ${can ? 'go' : ''}" data-act="ttbuy" ${can ? '' : 'disabled'}>${mx ? 'Maximum' : !open ? 'Locked' : '1 point'}</button></div>`; };
  const html = t => { const L = TR.level(t), p = TR.points(t), T = OP.TREE[t];
    return `<div class="ttree" style="--c:${T.col}"><h2>${OP.T[t].n} Skill Tree</h2><p>${T.note}</p><div class="wthd"><b>Level ${L.l}</b><span class="line" data-tip="Tower experience\nEvery wave you clear with this tower counts. Waves below half of your best count half. Higher arenas give more."><i style="transform:scaleX(${(L.x / L.n).toFixed(3)})"></i></span><span class="num">${p} ${p === 1 ? 'point' : 'points'}</span><button class="btn quiet" data-act="ttreset" ${TR.spent(t) ? '' : 'disabled'}>Reset</button></div>${svg(t)}<div class="ft">${foot(t)}</div><div class="acts"><button class="btn go" data-act="ttback">Back</button></div></div>`; };
  let cur = null;
  const draw = () => { const m = document.querySelector('#modal .dlg'), y = m && m.querySelector('.ttree') ? m.scrollTop : 0; LKUI.modal(html(cur), { w: 520 }); document.querySelector('#modal .dlg').scrollTop = y; };
  LKUI.treeDlg = t => { cur = t; const T = OP.TREE[t]; sel = (T.nodes.find(n => TR.can(t, n.id)) || T.nodes[0]).id; const m = document.querySelector('#modal .dlg'); if (m) m.scrollTop = 0; draw(); };
  LKUI.treeAct = (a, v) => { if (a === 'node') sel = v; else if (a === 'reset') TR.reset(cur); else if (a === 'buy' && !TR.buy(cur, sel)) return false; draw(); return true; };
  LKUI.treeBtn = t => { if (!OP.TREE[t]) return ''; const p = TR.points(t); return `<div class="opf ttb"><button data-act="ttopen" data-id="${t}" style="--c:${OP.TREE[t].col}"><b>Skill Tree</b><small>Level ${TR.level(t).l}. ${p ? `<em>${p} ${p === 1 ? 'point' : 'points'} to spend</em>` : 'Grows while you battle with this tower.'}</small></button></div>`; };
  G.listeners.push((t, d) => { if (t === 'treelv' && LK.ui && !LK.quiet && !LK.botting) LKUI.hush({ i: 'tree', t: `${OP.T[d.t].n}: tree level ${d.l}`, s: 'One new point for its Skill Tree, under Loadout.', c: OP.TREE[d.t].col, key: 'treelv' + d.t }); });
})();
