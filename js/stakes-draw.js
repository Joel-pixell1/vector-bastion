/* VECTOR BASTION - de regel Stakes in het keuzescherm: aan en uit tikken, hoogstens drie. Laden na deflector-draw.js; operations-ui.js zet de regel onderaan de lijst. */
(() => {
  const { G, SK } = LK, I = n => LKUI.icon(n), pc = v => `+${Math.round(v * 100)}%`, c = '#ff8f7a';
  LKUI.stakeRow = on => { if (!SK.open()) return ''; const l = SK.list(), full = l.length >= SK.K.max;
    return `<section style="--c:${c}"${on ? ' class="on"' : ''}><button class="oph" data-act="opopen" data-v="sk" aria-expanded="${on}">${I('thorns')}<span><small>Stakes</small><b>${l.length ? l.map(id => SK.L[id].n).join(', ') : 'None'}</b></span><i>${l.length ? `Coins ${pc(SK.coin(l))}` : 'Harder for more coins'}</i>${I('right')}</button>
    ${on ? `<div class="opg">${Object.values(SK.L).map(q => { const a = l.includes(q.id); return `<button class="opt${!a && full ? ' shut' : ''}" style="--c:${c}" data-stake="${q.id}" aria-pressed="${a}">${I(q.i)}<b>${q.n}</b><small>${q.s}</small><small class="skc">Coins ${pc(q.coin)}</small></button>`; }).join('')}</div><p class="opd">Choose up to three. They work in every mode and battlefield.</p>` : ''}</section>`; };
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-stake]'); if (!t) return; const ok = SK.toggle(t.dataset.stake); if (!LK.quiet && LK.snd) LK.snd(ok ? 'flip' : 'no'); if (!ok) return; G.save(); LKUI.opsDlg(); if (LK.ui.scr === 'home') LK.ui.build(); });
})();
