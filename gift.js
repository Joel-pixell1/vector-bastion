/* Phone link: three gift packs, each with one special weapon the player does not own yet. Once per player.
   State in the save: S.giftW = { n: packs opened, got: [card ids] }. It stays in the save when it moves to another version, so nobody gets it twice.
   An imported save (the computer's) that never had the gift takes it over: closed packs stay closed, weapons already drawn come along. */
(() => {
  const G = LK.G, D = LK.D, WP = LK.WP, N = 3, st = () => G.S.giftW = G.S.giftW || { n: 0, got: [] }, left = () => N - st().n, own = () => WP.LIST.filter(w => G.cardLv(w.card));
  const add = id => { const S = G.S, b = G.cardLv(id); S.cards[id] = (S.cards[id] || 0) + 1; const l = G.cardLv(id); return { id, r: D.CARD[id].r, nw: b === 0, up: b > 0 && l > b, l, c: S.cards[id] }; };
  
  function draw() {
    const g = st(); if (!left()) return null; const no = WP.LIST.filter(w => !G.S.cards[w.card]), pool = [no.filter(w => w.name !== 'Inferno'), no, WP.LIST].find(l => l.length);
    const id = pool[Math.floor(Math.random() * pool.length)].card; g.n++; g.got.push(id); const o = add(id); G.S.st.packs++; G.recalc(); return [o];
  }
  const imp = G.imp; G.imp = t => { const old = JSON.parse(JSON.stringify(st())); imp(t); if (!G.S.giftW) { G.S.giftW = old; old.got.forEach(add); G.recalc(); } };
  /* two packs of the player's own level with the update of 26 December: S.giftU = 1 given, 2 told. An imported save without them gets those that were still closed. */
  const two = G.imp; G.imp = t => { const u = G.S.giftU, n = Math.min(2, G.S.lvp.length); two(t); if (u && !G.S.giftU) { G.S.giftU = u; for (let i = 0; i < n; i++) G.S.lvp.push(G.S.lv); } };
  const tell = () => { const S = G.S; S.giftU = 2; G.save(true); if (S.lvp.length) LK.ui.modal(`<h2 data-swipe>2 card packs for you</h2><p>A gift with this update: two packs of your own level. You can also open them later under Cards.</p><div class="acts"><button class="btn" data-act="close">Later</button><button class="btn go" data-act="giftU">Open</button></div>`); };
  const words = () => left() === 1 ? '1 gift pack' : left() + ' gift packs';
  /* asked once by itself; after that the button on the title screen and the Cards screen is enough */
  function offer() { st().asked = 1; G.save(true); LK.ui.modal(`<h2 data-swipe>${words()} for you</h2><p>Each pack holds one special weapon: a rare card that becomes the core of your tower.</p><div class="acts"><button class="btn" data-act="close">Later</button><button class="btn go" data-act="gift">Open</button></div>`); }
  function choose() { LK.ui.modal(`<h2>Your special weapons</h2><p>Choose one to put in your tower. You can switch at any time.</p><div class="gpick">${own().map(w => `<button class="btn" style="--c:${w.col}" data-act="card" data-id="${w.card}">${w.name}</button>`).join('')}</div><div class="acts"><button class="btn" data-act="close">Close</button></div>`); }
  LK.gift = { left, draw, done: () => { G.save(true); if (!left()) choose(); } };
  LK.ui.act.giftU = () => { LK.ui.close(); LK.ui.act.packL(); };
  LK.ui.act.gift = () => { LK.ui.close(); if (left()) LK.ui.pack(1, 'gift'); else choose(); };

  /* the button: on the title screen, and on the Cards screen above the shop. Until Cards opens it also leads to the weapons. */
  const btn = document.createElement('button'); btn.id = 'vbgift'; btn.className = 'btn go'; btn.dataset.act = 'gift'; let asked = 0; const t0 = Date.now();
  setInterval(() => {
    const free = document.getElementById('modal').hidden && !document.querySelector('.opening,.fusing') && !document.getElementById('vbmsg'), pick = !left() && !G.has('cards') && own().length, home = document.querySelector('.home.on'), shop = left() && document.querySelector('.cardpage .shop'), at = (left() || pick) && (home || shop);
    if (!at) btn.remove(); else { if (btn.parentNode !== at) { if (at === home) at.append(btn); else at.firstElementChild.after(btn); } btn.classList.toggle('fix', at === home); const t = left() ? `Open ${words()}` : 'Special weapons'; if (btn.textContent !== t) btn.textContent = t; }
    if (!G.S.giftU && G.S.st.runs > 0 && !document.getElementById('vbmsg') && Date.now() - t0 > 1500) { G.S.giftU = 1; G.S.lvp.push(G.S.lv, G.S.lv); G.save(true); }
    /* the offline version first asks where to keep the progress (boot.js) */
    const first = window.VB_APP && LK.sync && !LK.sync.on() && !localStorage.getItem('vectorbastion_phone_told');
    if (!asked && !st().asked && !first && left() && LK.ui.scr === 'home' && free && Date.now() - t0 > 1500) { asked = 1; offer(); }
    else if (G.S.giftU === 1 && !first && G.has('cards') && LK.ui.scr === 'home' && free && Date.now() - t0 > 2500) tell();
  }, 250);
})();
