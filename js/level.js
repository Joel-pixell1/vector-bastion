/* Player level: the XP line, the notice after a level-up, the list of what comes next, and one look for everything that needs a higher level.
   Rules (XP per level, what unlocks when, what is in a pack) belong to the game. Load after icons.js.
   LKUI.lockHTML(level)                         the locked label: a lock and "Level 25"
   LKUI.lockTip(name, level, text)              tooltip text for a locked thing
   LKUI.levelHTML({ level, xp, need, packs, next })   the XP line; packs = Level Up Packs still closed; next = { name, level }
   LKUI.levelNotice({ level, unlocked, onOpen })      small notice, does not stop the battle. Call again to replace it
   LKUI.levelSheet({ level, xp, need, next })   next = [{ icon, name, level }], the nearest first */
window.LKUI = window.LKUI || {};
(() => {
  const n = v => Math.floor(v).toLocaleString('en-US');
  LKUI.lockHTML = level => `<span class="lk">${LKUI.icon('lock')}Level ${n(level)}</span>`;
  LKUI.lockTip = (name, level, text) => `${name}\n${text ? text + '\n' : ''}Unlocks at level ${n(level)}`;
  LKUI.levelHTML = p => `<button class="plv ${p.packs ? 'ready' : ''}" data-level data-tip="${p.packs ? `Level Up Pack\n${p.packs > 1 ? `${p.packs} packs are` : 'One pack is'} ready to open.` : `Level ${n(p.level)}\n${n(p.xp)} / ${n(p.need)} XP${p.next ? `\n${p.next.name} at level ${n(p.next.level)}` : ''}`}"><span><b>Level ${n(p.level)}</b>${p.packs ? `<em>${LKUI.icon('pack')}${p.packs}</em>` : ''}</span><i style="--p:${Math.min(1, p.xp / p.need).toFixed(3)}"></i></button>`;
  let timer;
  LKUI.levelNotice = ({ level, unlocked = [], onOpen }) => {
    let e = document.querySelector('.lvnote'); if (!e) { e = document.createElement('div'); e.className = 'lvnote'; e.setAttribute('role', 'status'); document.body.append(e); }
    const more = unlocked.length - 1; e.innerHTML = `<div><b>Level ${n(level)}</b><span>${unlocked.length ? `${unlocked[0].name}${more ? ` and ${more} more` : ''} unlocked` : 'Level Up Pack ready'}</span></div><button class="btn go">Open pack</button>`;
    e.querySelector('button').onclick = () => { LKUI.closeNotice(); onOpen(); };
    clearTimeout(timer); timer = setTimeout(LKUI.closeNotice, 9000);
  };
  LKUI.closeNotice = () => { clearTimeout(timer); document.querySelector('.lvnote')?.remove(); };
  LKUI.levelSheet = p => {
    document.querySelector('.sheet')?.remove(); const o = document.createElement('section'), back = document.activeElement, st = LKUI.packStep(p.level); o.className = 'sheet'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Player level');
    o.innerHTML = `<div class="box"><header><h2>Level ${n(p.level)}</h2><span class="num">${n(p.xp)} / ${n(p.need)} XP</span><button class="icon" aria-label="Close">${LKUI.icon('close')}</button></header><span class="line"><i style="transform:scaleX(${Math.min(1, p.xp / p.need)})"></i></span>
      <h3>Next unlocks</h3><ul>${p.next.map(u => `<li>${LKUI.icon(u.icon)}<span>${u.name}</span>${LKUI.lockHTML(u.level)}</li>`).join('')}</ul>
      <h3>Level Up Pack</h3><p class="note">Every level gives a pack. Higher levels give better packs.</p><div class="packs">${LKUI.packSteps.map((l, i) => `<div class="${i === st ? 'now' : i > st ? 'far' : ''}"><div class="mini">${LKUI.packSVG(l)}</div><span class="num">Level ${l}</span></div>`).join('')}</div></div>`;
    const close = () => { o.remove(); removeEventListener('keydown', key, true); back?.focus?.(); }, key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    o.addEventListener('click', e => { if (e.target === o || e.target.closest('.icon')) close(); }); addEventListener('keydown', key, true); document.body.append(o); o.querySelector('.icon').focus();
  };
})();
