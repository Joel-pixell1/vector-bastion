/* Card faces and the pack opening.
   LKUI.cardHTML(card)      card = { id, name, text, icon, rarity: 'common'|'rare'|'epic'|'legendary', level, max, copies, need, owned, lock }   lock = player level it needs, when the player is still below it
   LKUI.openPack({ cards, onDone, onAgain, againLabel, level, unlocked, note })   cards: the pulled cards, each may carry isNew, or tag = the line under the card.
     level: show it as the level-up moment with a Level Up Pack; unlocked = [{ icon, name, what }], what = one or two short sentences; note = what is in the pack */
window.LKUI = window.LKUI || {};
(() => {
  const RAR = LKUI.rarity = { common: { name: 'Common', hi: '#b4bdce' }, rare: { name: 'Rare', hi: '#3d8dff' }, epic: { name: 'Epic', hi: '#a34dff' }, legendary: { name: 'Legendary', hi: '#ffb42b' } };
  const hex = (r, x = 100, y = 76, a = 30) => Array.from({ length: 6 }, (_, i) => { const q = (a + i * 60) * Math.PI / 180; return `${(x + Math.cos(q) * r).toFixed(1)} ${(y + Math.sin(q) * r).toFixed(1)}`; }).join(' ');
  let uid = 0;
  LKUI.cardArt = c => {                                    // emblem in a hexagon; rarer cards get more frames
    const r = RAR[c.rarity], i = LKUI.icons[c.icon] || LKUI.icons.ultimate, n = { common: 0, rare: 1, epic: 2, legendary: 3 }[c.rarity];
    let fr = ''; for (let q = 1; q <= n; q++) fr += `<polygon points="${hex(46 + q * 9, 100, 80, 30)}" fill="none" stroke="${r.hi}" opacity="${.6 - q * .14}"/>`;
    return `<svg class="art" viewBox="0 0 200 160" aria-hidden="true">${fr}<polygon points="${hex(46, 100, 80)}" fill="${r.hi}" fill-opacity=".07" stroke="${r.hi}" stroke-width="1.500"/>
<g transform="translate(74 54) scale(2.17)" ><path d="${i.f}" fill="${r.hi}" opacity=".16"/><path d="${i.s}" fill="none" stroke="#e8ebf2" stroke-width="1"/></g></svg>`;
  };
  /* licht, glans en vonken voor Epic en Legendary; --t houdt de fase gelijk met de klok, zodat opnieuw opbouwen niets laat beginnen */
  const phase = (id = '') => { let h = 0; for (const q of id) h = (h * 31 + q.charCodeAt(0)) % 97; return `--t:${(-performance.now() / 1000 % 1e4).toFixed(2)};--o:${-(h / 97 * 8).toFixed(2)}`; };
  const extras = c => c.rarity !== 'epic' && c.rarity !== 'legendary' ? '' : `<span class="rim" style="${phase(c.id)}"><i></i></span>` + (c.rarity === 'legendary' ? `<span class="shine" style="${phase(c.id)}">${[[14, 40, 0], [82, 46, 1.7], [24, 66, 3.1], [74, 26, 2.4], [52, 72, 4.2]].map(([x, y, d]) => `<i style="--x:${x}%;--y:${y}%;--d:${-d}"></i>`).join('')}</span>` : '');
  /* kaart kantelt een klein beetje mee met de muis */
  document.addEventListener('pointermove', e => { const o = e.target.closest && e.target.closest('.own'); if (!o) return; const q = o.getBoundingClientRect(), x = (e.clientX - q.left) / q.width - .5, y = (e.clientY - q.top) / q.height - .5; o.style.setProperty('--ry', (x * 9).toFixed(1) + 'deg'); o.style.setProperty('--rx', (y * -7).toFixed(1) + 'deg'); }, { passive: true });
  LKUI.cardHTML = c => c.lock ? `<div class="card unowned locked"><div class="in">${LKUI.lockHTML(c.lock)}</div></div>` : c.owned === false ? `<div class="card unowned ${c.rarity}"><div class="in"><svg class="art" viewBox="0 0 200 160" aria-hidden="true"><polygon points="${hex(46, 100, 80)}" fill="none" stroke="${RAR[c.rarity].hi}"/></svg></div></div>` : `<div class="card ${c.rarity}">${extras(c)}<div class="in"><b class="nm">${c.name}</b><div class="pic">${LKUI.cardArt(c)}</div><p>${c.text}</p><div class="pips" aria-label="Level ${c.level} of ${c.max}">${Array.from({ length: c.max }, (_, i) => `<i class="${i < c.level ? 'on' : ''}"></i>`).join('')}</div></div></div>`;
  // module emblem: a cut square with the icon and six marks, one lit per rarity step. Colour comes from [data-r] on a parent.
  LKUI.moduleArt = (icon, rarity) => { const i = LKUI.icons[icon] || LKUI.icons.module; return `<svg class="modart" viewBox="0 0 64 64" aria-hidden="true"><path d="M9 1h46l8 8v46l-8 8H9l-8-8V9z" class="fr"/><g transform="translate(14 9) scale(1.5)"><path d="${i.f}" class="f"/><path d="${i.s}" class="s"/></g>${Array.from({ length: 6 }, (_, q) => `<path d="M${13.5 + q * 6.5} 54.500h4.500" class="${q <= rarity ? 'on' : 'pip'}"/>`).join('')}</svg>`; };
  LKUI.gameName = LKUI.gameName ?? 'Vector Bastion';                      // printed on the card pack
  // Level Up Pack: one more layer of line work and a rarer colour per step. After the last step only the printed level keeps rising.
  LKUI.packSteps = [1, 10, 25, 50, 100, 200];                              // level at which each look starts
  LKUI.packStep = level => LKUI.packSteps.filter(l => level >= l).length - 1;
  const PACK_COL = LKUI.packColors = ['#b4bdce', '#3d8dff', '#a34dff', '#ffb42b', '#ff4f6e', '#3ddfb0'];
  // packSVG() = card pack, packSVG(level) = Level Up Pack of that level
  LKUI.packSVG = level => {
    const lv = level != null, st = lv ? LKUI.packStep(level) : 0, k = lv ? PACK_COL[st] : '#62c9f2', id = 'pk' + ++uid, mix = lv ? st * .035 : 0;
    const h = (r, a, w, o = 1, f = 'none') => `<polygon points="${hex(r, 110, 178, a)}" fill="${f}" stroke="${k}" stroke-width="${w}" opacity="${o}"/>`, seal = (y, n) => { let d = ''; for (let i = 0; i < n; i++) d += `M0 ${y + i * 4}H220`; return `<path d="${d}" stroke="#343b4d"/>`; };
    const spokes = (n, a, b, o, off = 0) => { let d = ''; for (let i = 0; i < n; i++) { const q = off + i * 2 * Math.PI / n, c = Math.cos(q), s = Math.sin(q); d += `M${(110 + c * a).toFixed(1)} ${(178 + s * a).toFixed(1)}L${(110 + c * b).toFixed(1)} ${(178 + s * b).toFixed(1)}`; } return `<path d="${d}" stroke="${k}" opacity="${o}"/>`; };
    const defs = `<defs><linearGradient id="${id}" x2="1"><stop offset="0" stop-color="#0b0d14"/><stop offset=".3" stop-color="#1a1f2c"/><stop offset=".55" stop-color="#11141d"/><stop offset="1" stop-color="#0b0d14"/></linearGradient><clipPath id="${id}c"><path d="M1 41H219V290H1z"/></clipPath></defs>`, edge = st > 1 ? k : '#343b4d';
    let art;
    if (!lv) art = `${h(84, 30, 1, .22)}${h(70, 30, 1, .4)}${h(56, 30, 2, 1, '#090d14')}${h(39, 10, 1.2, .8)}<path d="M92 160h36v36H92z" transform="rotate(20 110 178)" fill="none" stroke="#a9dff5" stroke-width="1.200"/>${h(8, 30, 0, 1, '#e8f6fc')}`;
    else {
      const n = String(level), size = n.length < 3 ? 52 : n.length < 4 ? 42 : n.length < 5 ? 33 : 26; art = `<g clip-path="url(#${id}c)">`;
      if (mix) art += `<path d="M0 40H220V310H0z" fill="${k}" opacity="${mix.toFixed(3)}"/>`;
      if (st > 4) art += spokes(48, 92, 230, .3) + h(130, 30, 1, .35) + h(150, 0, 1, .25);
      if (st > 2) art += spokes(12, 92, 230, st > 3 ? .5 : .32, Math.PI / 12);
      if (st > 3) art += h(100, 0, 1, .55) + h(114, 30, 1, .4);
      art += '</g>';
      if (st > 1) art += `<path d="M10 74V50H34M186 50h24v24M210 258v24h-24M34 282H10v-24" fill="none" stroke="${k}" stroke-width="1.500"/>`;
      if (st > 0) art += h(84, 30, 1, .45); if (st > 1) art += h(84, 0, 1, .45);
      if (st > 3) art += spokes(24, 72, 80, .9);
      art += h(68, 30, st > 2 ? 2 : 1.5, 1, '#090b11') + (st > 0 ? h(60, 30, 1, .4) : '');
      art += `<text x="110" y="${178 + size * .35}" text-anchor="middle" fill="#e8ebf2" style="font-size:${size}px">${n}</text>`;
    }
    return `<svg class="pack-body" viewBox="0 0 220 310" aria-hidden="true">${defs}<path fill="url(#${id})" stroke="${edge}" d="M.5 40V309.500H219.500V40"/>${art}${seal(292, 4)}<text x="110" y="78" text-anchor="middle" fill="#e8ebf2">${lv ? 'Level Up' : LKUI.gameName}</text></svg>
<svg class="pack-top" viewBox="0 0 220 48" aria-hidden="true"><path fill="url(#${id})" stroke="${edge}" d="M.5 40V.5H219.500V40"/>${seal(7, 4)}<path d="M0 40H220" stroke="#5d6679" stroke-dasharray="5 4"/></svg>`;
  };
  LKUI.openPack = ({ cards, onDone, onAgain, againLabel, level, unlocked = [], note }) => {
    document.querySelector('.opening')?.remove();
    const o = document.createElement('section'); o.className = 'opening'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', level ? `Level ${level}` : 'Open card pack'); if (level) { o.classList.add('levelup'); o.style.setProperty('--k', PACK_COL[LKUI.packStep(level)]); }
    o.innerHTML = `<div class="glow"></div>${level ? `<div class="lvhead"><h2>Level ${level.toLocaleString('en-US')}</h2>${unlocked.length ? `<ul>${unlocked.slice(0, 3).map(u => `<li>${LKUI.icon(u.icon)}<div><b>${u.name}</b>${u.what ? `<p>${u.what}</p>` : ''}</div></li>`).join('')}</ul>${unlocked.length > 3 ? `<p>${unlocked.length - 3} more unlocked</p>` : ''}` : ''}</div>` : ''}<button class="pack" aria-label="Tear the pack open">${LKUI.packSVG(level)}</button><p class="hint">${note ? `${note}<br>` : ''}Click to open</p><div class="deal n${cards.length}" hidden></div><footer hidden><button class="btn quiet" data-a="all">Reveal all</button></footer>`;
    document.body.append(o);
    const $ = s => o.querySelector(s), deal = $('.deal'), foot = $('footer'), back = document.activeElement; let left = cards.length, timers = [];
    const later = (f, t) => timers.push(setTimeout(f, t));
    const close = () => { timers.forEach(clearTimeout); removeEventListener('keydown', key, true); o.remove(); back?.focus?.(); };
    const boom = b => { const L = b.classList.contains('legendary'), n = L ? 26 : 12, x = document.createElement('span'), pg = '<svg viewBox="0 0 100 100"><polygon points="' + hex(46, 50, 50) + '" fill="none" stroke="currentColor" stroke-width=".7"/></svg>'; x.className = 'boom'; x.innerHTML = pg + (L ? pg : '') + Array.from({ length: n }, (_, i) => '<i style="--a:' + (i * 360 / n + Math.random() * 12).toFixed(0) + 'deg;--r:' + ((L ? 170 : 110) + Math.random() * (L ? 150 : 60)).toFixed(0) + 'px;--l:' + ((L ? 1 : .7) + Math.random() * .4).toFixed(2) + 's"></i>').join(''); b.append(x); later(() => x.remove(), 1700); if (L) { const w = document.createElement('div'); w.className = 'wash'; w.style.setProperty('--k', 'var(--legendary)'); o.prepend(w); later(() => w.remove(), 1500); } };
    const flip = b => { if (b.classList.contains('shown') || b.classList.contains('charge')) return; const big = b.classList.contains('epic') || b.classList.contains('legendary'); if (!big || matchMedia('(prefers-reduced-motion: reduce)').matches) return turn(b); b.classList.add('charge'); later(() => { b.classList.remove('charge'); turn(b); later(() => boom(b), 170); }, b.classList.contains('legendary') ? 800 : 360); };
    const turn = b => { if (b.classList.contains('shown')) return; b.classList.add('shown'); b.setAttribute('aria-label', cards[b.dataset.i].name); if (!--left) later(done, 500); };
    const done = () => { foot.innerHTML = `${onAgain ? `<button class="btn quiet" data-a="again">${againLabel}</button>` : ''}<button class="btn go" data-a="done">Continue</button>`; foot.querySelector('.go').focus(); };
    const tear = () => {
      if (o.classList.contains('torn')) return; o.classList.add('torn'); $('.pack').disabled = true;
      later(() => {
        $('.pack').hidden = true; $('.hint').hidden = true; if (level) $('.lvhead').hidden = true; deal.hidden = foot.hidden = false;
        deal.innerHTML = cards.map((c, i) => `<button class="slot ${c.rarity}${c.isNew || c.up ? ' hot' : ''}" data-i="${i}" style="--i:${i}" aria-label="Reveal card ${i + 1}"><span class="rays"></span><span class="flip"><span class="back"><svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#62c9f2"><polygon points="${hex(44, 50, 50)}" opacity=".3"/><polygon points="${hex(32, 50, 50)}" stroke-width="1.500"/><polygon points="${hex(20, 50, 50, 12)}" opacity=".7"/></g><polygon points="${hex(4, 50, 50)}" fill="#e8f6fc"/></svg></span><span class="front">${LKUI.cardHTML(c)}</span></span><span class="tag">${c.tag || (c.isNew ? 'New' : c.need ? `${c.copies} / ${c.need}` : 'Max level')}</span></button>`).join('');
        deal.querySelector('.slot').focus();
      }, 720);
    };
    const key = e => { if (e.key === ' ' && !o.classList.contains('torn')) { e.preventDefault(); tear(); } else if (e.key === 'Escape') { close(); onDone?.(); } };
    addEventListener('keydown', key, true);
    o.addEventListener('click', e => {
      const s = e.target.closest('.slot'), a = e.target.closest('[data-a]')?.dataset.a;
      if (e.target.closest('.pack')) tear(); else if (s) flip(s);
      else if (a === 'all') o.querySelectorAll('.slot').forEach((b, i) => later(() => flip(b), i * 110));
      else if (a === 'done') { close(); onDone?.(); } else if (a === 'again') { close(); onAgain(); }
    });
    $('.pack').focus();
  };
})();
