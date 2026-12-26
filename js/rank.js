/* VECTOR BASTION - level van het speciale wapen en marks van de speciale toren, boven in het gevecht: op een breed scherm links onder de coins, op een telefoon rechts onder de knoppen. Laden na swipe.js. Alleen beeld.
   Eén klein vast vak: symbool, level en een lijn naar het volgende. Niets om op te klikken; tikken gaat erdoorheen.
   Level omhoog: het vak licht kort op en de toren krijgt één ring. Een ruitje bij het symbool: er is een skill point dat je nu kunt uitgeven. */
(() => {
  const { G, WP, OP, BT } = LK, SHOW = 2600, calm = matchMedia('(prefers-reduced-motion: reduce)');
  let held = 0; const last = {}, done = {};                                  /* per wapen of toren: het laatst getoonde level, en wanneer het omhoog ging */
  /* wat er nu in de toren zit: [sleutel, symbool, naam, kleur, level, deel op weg, skill point klaar, uitleg] */
  const rows = r => {
    const l = [], w = WP.fusion() || WP.live(); if (r.pk) return l;
    if (w) { const q = WP.level(w.id || w.key), id = w.id || w.key, W = WP.BY[id] || w, p = !!W.node && Object.keys(W.node).some(n => WP.canBuy(id, n)); l.push(['w' + id, LKUI.icon(LKUI.iconFor(W.card || WP.live().card)), W.name, W.col, 'Lv ' + q.l, q.x / q.n, p, `${W.name}, level ${q.l}\nEvery wave brings the next level closer.${p ? '\nA skill point is ready in the Weapon tab.' : ''}`, q.l]); }
    const t = r.op && !r.trial && r.op.t !== OP.DEF.t && OP.T[r.op.t];
    if (t) { const n = OP.marks('t', t.id), to = OP.goal(n), at = OP.depth(r, r.wave - 1), w = to - OP.K.TIER * (r.tier - 1); l.push(['t' + t.id, HEX, t.n, t.c, 'Mark ' + n, at / to, false, `${t.n}, mark ${n}\nNext mark after wave ${Math.max(1, w)}.`, n]); }
    return l;
  };
  const HEX = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8.700 5v10L12 22l-8.700-5V7zM12 8l3.500 2v4L12 16l-3.500-2v-4z" fill="none" stroke="currentColor" stroke-width="1.800"/></svg>';
  const up = (k, c, now) => { done[k] = now; if (!calm.matches && BT.d) BT.d.pop({ k: 'ring', x: 0, y: 0, r: 17, n: 6, a: Math.PI / 6, c, l: 1.1, w: 1.8 }); if (!LK.quiet) LK.snd('good'); };
  function draw() {
    const r = G.run, hud = document.querySelector(innerWidth > 760 ? '#field > .hud .who' : '#field > .hud'); if (!hud || !r || !r.s) return;
    const l = rows(r), now = performance.now(), key = l.map(q => q[0]).join(); let box = document.querySelector('#field .rank'); if (box && box.parentNode !== hud) { box.remove(); box = null; }
    if (!l.length) { if (box) box.remove(); return; }
    if (!box || box.dataset.k !== key) { if (box) box.remove(); box = document.createElement('div'); box.className = 'rank'; box.dataset.k = key; box.innerHTML = l.map(q => `<div style="--c:${q[3]}">${q[1]}<u></u><b class="num"></b><i></i></div>`).join(''); const y = hud.querySelector(':scope > .spq'); if (y) y.before(box); else hud.append(box); }
    /* op een telefoon ligt een melding even over het vak: het moment wacht tot die weg is */
    const wait = innerWidth <= 760 && !!document.querySelector('#toasts .toast:not(.out)'); held = wait ? held || now : 0; const hold = wait && now - held < 8000;
    l.forEach((q, i) => { const e = box.children[i], n = hold && last[q[0]] !== undefined ? last[q[0]] : q[8], t = `${Math.min(1, Math.max(0, q[5])).toFixed(3)}`;
      if (last[q[0]] !== undefined && n > last[q[0]] && !document.hidden) up(q[0], q[3], now); last[q[0]] = n;
      const a = now - (done[q[0]] === undefined ? -1e9 : done[q[0]]), on = a < SHOW, s = q[4]; if (e.lastElementChild.style.getPropertyValue('--p') !== t) e.lastElementChild.style.setProperty('--p', t);
      const b = e.querySelector('b'); if (b.textContent !== s) b.textContent = s; if (e.dataset.tip !== q[7]) e.dataset.tip = q[7];
      if (e.classList.contains('lvup') !== on) { e.style.setProperty('--at', -Math.round(a) + 'ms'); e.classList.toggle('lvup', on); } e.classList.toggle('pt', q[6]); });
  }
  /* het scherm wordt soms opnieuw opgebouwd: dan staat het vak er weer voordat het beeld verschijnt */
  const main = document.querySelector('#main'); if (main) new MutationObserver(draw).observe(main, { childList: true, subtree: false });
  setInterval(draw, 200);
})();
