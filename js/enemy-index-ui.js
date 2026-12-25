/* VECTOR BASTION - het vijandenoverzicht en de melding bij een nieuwe vijand. Laden na ui.js; regels in enemy-index.js.
   ui.js zet LKUI.foesHTML() neer in een scherm of venster. De lus hieronder tekent en werkt bij zolang dat vak er staat. */
window.LKUI = window.LKUI || {};
(() => {
  'use strict';
  const { D, G, EI } = LK, FR = 12, PX = 60, TAU = Math.PI * 2, F = n => n < 1e5 ? Math.floor(n).toLocaleString('en-US') : G.fmt(n);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const text = e => { const t = e.d || ''; return G.has('uw') ? t : t.replace(' and drops Power Cells', ''); };
  const tip = k => { const e = D.EN[k], r = G.run; return `${e.n}\n${F(EI.book()[k])} destroyed${r && !r.over && r.eHp ? `\nHealth this wave ${G.fmt(r.eHp * e.hp)}\nAttack this wave ${G.fmt(r.eAtk * e.atk)}` : ''}\n${e.coin ? 'Can give coins' : 'Gives no coins'}`; };
  const sig = () => EI.met().length + '|' + EI.next().join() + G.has('uw');
  const inner = () => EI.met().map(k => `<div class="foe" data-foe="${k}" data-tip="${esc(tip(k))}"><canvas></canvas><div><p class="fh"><b>${D.EN[k].n}</b><span class="num" data-foen>${LKUI.icon('skull')}<em>${F(EI.book()[k])}</em></span></p><p>${text(D.EN[k])}</p><div data-mst>${LKUI.masteryBar(k)}</div></div></div>`).join('') + EI.next().map(k => `<div class="foe unmet" data-foe="${k}" data-unmet><canvas></canvas><div><p>Not met yet</p></div></div>`).join('');
  LKUI.foesHTML = () => { requestAnimationFrame(run); return `${LKUI.masteryHTML()}<p class="note">Every enemy you have met and how many you destroyed.${G.S.foeOld ? ' Earlier kills are not included.' : ''}</p><div class="foes" data-foes="${sig()}">${inner()}</div>`; };

  /* ---------- beeld ---------- elk frame van een vijand wordt een keer getekend en daarna hergebruikt */
  const cache = new Map();
  const sheet = (k, f, un, d) => {
    const id = `${k}|${f}|${un}|${d}`; let c = cache.get(id); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = PX * d; const g = c.getContext('2d'), m = PX * d / 2, r = 15 * d;
    if (!un) LKUI.drawEnemy(g, k, m, m, r, 0, f / FR, 7 * d);
    else { const tint = col => { const o = document.createElement('canvas'); o.width = o.height = PX * d; const q = o.getContext('2d'); LKUI.drawEnemy(q, k, m, m, r, 0, .2, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, o.width, o.height); return o; };
      const e = tint('#3d465b'), b = tint('#0a0c12'); for (let i = 0; i < 12; i++) g.drawImage(e, Math.cos(i / 12 * TAU) * 1.2 * d, Math.sin(i / 12 * TAU) * 1.2 * d); for (let i = 0; i < 3; i++) g.drawImage(b, 0, 0); }
    cache.set(id, c); return c;
  };
  const paint = (c, k, t, un, i) => {
    const d = Math.min(2, Math.ceil(devicePixelRatio || 1)); if (c.width !== PX * d) c.width = c.height = PX * d; const g = c.getContext('2d'), m = still.matches || un ? 0 : 1, s = sheet(k, m ? ((t * .8 + i * .37) % 1 * FR) | 0 : 2, un, d), h = PX * d / 2;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.translate(h + m * Math.sin(t * 1.1 + i) * 2.5 * d, h + m * Math.sin(t * .8 + i * 2) * 1.5 * d); g.rotate(m * Math.sin(t * .9 + i * 1.7) * .16); g.drawImage(s, -h, -h);
  };
  let on = false, lastT = 0, lastN = 0;
  function run() { if (!on) { on = true; loop(performance.now()); } }
  function loop(now) {
    const box = document.querySelectorAll('[data-foes]'), n = document.querySelector('.foenote canvas'); if (!box.length && !n) { on = false; return; }
    requestAnimationFrame(loop); if (now - lastT < 30) return; lastT = now; const t = now / 1000, slow = now - lastN > 250; if (slow) lastN = now;
    if (n) paint(n, n.dataset.k, t, false, 0);
    for (const b of box) { if (slow && b.dataset.foes !== sig()) { b.dataset.foes = sig(); b.innerHTML = inner(); }
      let i = 0; for (const e of b.children) { i++; const q = e.getBoundingClientRect(); if (q.bottom < 0 || q.top > innerHeight) continue; const k = e.dataset.foe, un = 'unmet' in e.dataset, c = e.firstChild; if (!un || !c.done) { paint(c, k, t, un, i); c.done = 1; }
        if (slow && !un) { const m = e.querySelector('em'), v = F(EI.book()[k]); if (m.textContent !== v) m.textContent = v; e.dataset.tip = tip(k); const q = e.querySelector('[data-mst]'), h = LKUI.masteryBar(k); if (q.h !== h) q.innerHTML = q.h = h; } } }
  }

  /* ---------- melding ---------- klein, rechtsboven, een tegelijk; het gevecht loopt door. Zit je op een ander scherm, dan wacht hij */
  setInterval(() => {
    if (LK.quiet || LK.botting) { EI.fresh.length = 0; return; } if (!EI.fresh.length || document.hidden || LK.ui.scr !== 'battle' || document.querySelector('.foenote')) return;
    const k = EI.fresh.shift(), e = D.EN[k], o = document.createElement('div'); o.className = 'toast foenote'; o.style.setProperty('--c', (LKUI.enemyColors[k] || [e.col])[0]);
    o.innerHTML = `<canvas data-k="${k}"></canvas><div><small>New enemy</small><b>${e.n}</b>${text(e)}</div>`; document.querySelector('#toasts').append(o); run(); setTimeout(() => o.classList.add('out'), 4600); setTimeout(() => o.remove(), 5000);
  }, 400);
})();
