/* VECTOR BASTION - beeld van Boss Rematch en Nemesis: het tabblad Bosses, de vensters en het merk van de Nemesis. Laden na rematch.js. */
(() => {
  const G = LK.G, D = LK.D, RM = G.RM, NM = G.NM, TAU = Math.PI * 2, C = Math.cos, S = Math.sin;
  /* een gewone vijand die Nemesis werd houdt zijn eigen vorm */
  LKUI.bossBody = { ...LKUI.bossBody, nemesis: (g, c, t, q, k, e) => { g.globalAlpha = 1; LKUI.drawEnemy(g, e.look, 0, 0, 1.05 + q * .12, 0, (t * .2) % 1, 0); g.globalAlpha = 1; } };
  /* het merk: drie haken die om hem draaien, een ruit per rang erboven en zijn naam. Weinig lijnen, geen gloed */
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed = 1) => {
    f0(view, r, time, dt, speed);
    const e = r && r.nmE, { g, w, h, d } = view; if (!e || e.dead || !w || !r.s || e.po > 0) return;
    const z = Math.min(w, h) * .43 / r.s.range, x = e.x * z, y = e.y * z, k = Math.max(18, e.sz * z) * 1.7;
    g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.strokeStyle = NM.c; g.fillStyle = NM.c; g.lineWidth = 2; g.lineJoin = 'miter';
    for (let i = 0; i < 3; i++) { const a = -time * .8 + i * TAU / 3; g.beginPath(); g.moveTo(x + C(a) * k * .82, y + S(a) * k * .82); g.lineTo(x + C(a) * k, y + S(a) * k); g.arc(x, y, k, a, a + .9); g.stroke(); }
    for (let i = 0; i < e.rank; i++) { const px = x + (i - (e.rank - 1) / 2) * 11, py = y - k - 9; g.beginPath(); g.moveTo(px, py - 5); g.lineTo(px + 4, py); g.lineTo(px, py + 5); g.lineTo(px - 4, py); g.closePath(); g.fill(); }
    const n = NM.cur(); if (n) { g.font = '600 14px "Saira Condensed",sans-serif'; g.textAlign = 'center'; g.fillText(n.n.toUpperCase(), x, y + k + 16); }
    g.restore();
  };
  const bonus = (id, l) => `+${+(RM.B[id].v * l * 100).toFixed(1)}% ${RM.B[id].n}`;
  const gain = w => `<span class="gain">${w.packs ? LKUI.icon('pack') + 'Card Pack' : LKUI.icon('gem') + w.gems}</span>`;
  const nmCard = () => {
    const n = NM.cur(), o = RM.data(), won = o.nmW ? `<p class="rule">Nemesis bonus: +${+(o.nmW * .5).toFixed(1)}% damage and health</p>` : '';
    if (!n) return `<div class="quest next pkr"><div><p class="kind" style="color:${NM.c}">Nemesis</p><p class="note">Whatever ends your next battle will remember you.</p>${won}</div><span class="gain wide">None yet</span></div>`;
    return `<div class="quest main pkb"><div><p class="kind" style="color:${NM.c}">Nemesis · Rank ${n.rank}</p><div class="q"><span>${n.n} the ${NM.shape(n)}</span></div><p class="note">${n.learn.length ? 'Learned: ' + n.learn.map(k => NM.L[k].n + ' (' + NM.L[k].d.replace(/\.$/, '').toLowerCase() + ')').join(', ') + '.' : 'It has not learned anything yet.'}</p>${won}</div>${gain(n.rank >= 2 ? { packs: 1 } : { gems: 8 + 6 * n.rank })}<span class="gain wide">${n.rest ? 'Resting' : 'Wave ' + NM.waveFor(n, G.S.tier)}</span></div>`;
  };
  LKUI.bossesHTML = () => {
    const busy = G.PB.on(G.run), rm = RM.on(G.run) ? G.run.trial.rm.id : '';
    return nmCard() + '<h2>Boss Rematch</h2>' + Object.keys(RM.KIND).map(id => {
      const b = RM.KIND[id], l = RM.level(id), nx = RM.next(l), head = `<p class="kind" style="color:${b.c}">${b.n}${l > 1 ? ' · ' + bonus(id, l - 1) : ''}</p>`;
      if (!RM.seen(id)) return `<div class="quest next pkr"><div>${head}<p class="note">Defeat this boss in a battle first.</p></div><span class="gain wide">Locked</span></div>`;
      return `<div class="quest main pkb"><div>${head}<div class="q"><span>Level ${l}</span></div><p class="note">${RM.traits(l).map(t => t[2]).join(' · ') || b.d}</p><p class="rule">Each level: ${bonus(id, 1)}${nx ? `. Level ${nx[0]} adds: ${nx[2]}` : ''}</p></div>${gain(RM.rew(id, l))}<button class="btn ${busy && rm !== id ? '' : 'go'}" data-act="rmfight" data-v="${id}" ${busy && rm !== id ? 'disabled' : ''}>${rm === id ? 'Back to battle' : 'Fight'}</button></div>`;
    }).join('');
  };
  LKUI.rmEndHTML = d => d.win
    ? `<h2>${d.n} ${d.l} defeated</h2><p>${d.packs ? 'You won a card pack' : 'You won ' + d.gems + ' gems'}, and your ${d.bonus} bonus is now +${+(d.v * 100).toFixed(1)}%.</p>${d.new ? `<p>Level ${d.l + 1} brings: ${d.new[2]}.</p>` : ''}<div class="acts">${d.packs ? '<button class="btn go" data-act="packopen" data-v="">Open pack</button>' : '<button class="btn" data-act="close">Done</button>'}<button class="btn ${d.packs ? '' : 'go'}" data-act="rmfight" data-v="${d.id}">Level ${d.l + 1}</button></div>`
    : `<h2>${d.n} ${d.l} holds</h2><p>${d.late ? 'Time ran out' : 'The rematch ended'} with ${Math.max(1, Math.round(d.left * 100))}% of its health left. Nothing is lost.</p><div class="acts"><button class="btn" data-act="close">Done</button><button class="btn go" data-act="rmfight" data-v="${d.id}">Try again</button></div>`;
  /* op Battle over: wat je Nemesis deed */
  { const f = LKUI.overHTML; LKUI.overHTML = r => { const n = r.nmNews; return (f ? f(r) : '') + (!n ? '' : `<p style="color:${NM.c}">${n.born ? `${n.n} the ${n.shape} is now your Nemesis. Beat it in a later battle.` : `${n.n} beat you again and grew to rank ${n.grew}.${n.learned ? ' Learned: ' + n.learned + '.' : ''}`}</p>`); }; }
  /* een rematch die liep toen het spel dichtging gaat verder */
  if (RM.restore()) { G.recalc(); if (LK.ui && LK.ui.show) LK.ui.show('battle', true); }
})();
