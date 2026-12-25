/* Balk bovenin het veld zolang er een boss of titan leeft: naam, gezondheid en een lichter spoor dat na een treffer leegloopt.
   Alle animaties lopen in echte tijd, dus ook bij hoge spelsnelheid blijft de balk leesbaar. */
(() => {
  const K = LKUI, calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let el = null, P = null, cur = null, run = null, out = 0, trail = 1, wait = 0, flash = 0, txt = 0, seen = '';
  const make = host => { el = document.createElement('div'); el.className = 'bossbar'; el.setAttribute('role', 'img'); el.innerHTML = '<div class="bb"><b></b><em></em><span class="num"></span></div><div class="bt"><i class="tr"></i><i class="hp"></i><i class="fl"></i><u></u></div><div class="bs"></div>'; host.append(el);
    const q = s => el.querySelector(s); P = { n: q('b'), c: q('em'), v: q('span'), tr: q('.tr'), hp: q('.hp'), fl: q('.fl'), s: q('.bs') }; seen = ''; };
  const set = (n, v) => { if (n.textContent !== v) n.textContent = v; };
  const sx = (n, v) => { n.style.transform = `scaleX(${Math.max(0, Math.min(1, v)).toFixed(4)})`; };
  const hide = host => { if (el) el.classList.remove('on', 'dead'); if (host) host.classList.remove('hasboss'); cur = null; out = 0; };
  const burst = () => { if (calm()) return; let h = ''; for (let i = 0; i < 14; i++) { const x = (i + .5) / 14 * 100, d = (i % 2 ? 1 : -1) * (10 + i * 7 % 17); h += `<i style="left:${x.toFixed(1)}%;--x:${((x - 50) * .5).toFixed(0)}px;--y:${d}px;--r:${i * 47 % 160}deg"></i>`; } P.s.innerHTML = h; };
  const start = (host, e, D) => { cur = { id: e.id, p: Math.max(0, e.hp / e.max) }; trail = cur.p; wait = flash = 0; txt = 0; P.s.innerHTML = ''; el.style.setProperty('--c', (K.enemyColors[e.k] || K.enemyColors.boss)[0]); set(P.n, D.EN[e.k].n); el.classList.remove('dead'); void el.offsetWidth; el.classList.add('on'); host.classList.add('hasboss'); out = 0; };
  /* het scherm is opnieuw opgebouwd (ander tabje): dezelfde balk gaat mee, zonder opnieuw in te schuiven */
  let still = false;
  K.bossBarAttach = (host, r, away) => { if (!host || !el || run !== r) return; if (out || away && !(cur && r.e.some(e => e.id === cur.id && e.hp > 0))) hide(null); if (away) still = true; host.append(el); if (cur) host.classList.add('hasboss'); };
  K.bossBar = (host, r, dt, D, F) => {
    if (!host) return; if (!el || el.parentNode !== host) { make(host); cur = null; out = 0; } if (run !== r) { run = r; hide(host); }
    const all = r.e.filter(e => e.T.boss && e.hp > 0); let e = cur && all.find(x => x.id === cur.id);
    if (cur && !e && !out) { out = .55; trail = Math.max(trail, cur.p); sx(P.hp, 0); set(P.v, '0'); set(P.c, all.length > 1 ? 'x' + all.length : ''); el.classList.add('dead'); burst(); }   // net verslagen
    if (out) { out -= dt; trail = Math.max(0, trail - dt * 4); sx(P.tr, trail); sx(P.fl, 1); P.fl.style.opacity = Math.max(0, out / .55 * .8).toFixed(2); if (out > (all.length ? .25 : 0)) return; hide(host); e = null; }
    if (!all.length) { still = false; return; }
    if (!e) { e = all.reduce((a, b) => a.x * a.x + a.y * a.y <= b.x * b.x + b.y * b.y ? a : b); if (still) el.style.transition = 'none'; start(host, e, D); if (still) { void el.offsetWidth; el.style.transition = ''; } } still = false;
    const p = Math.max(0, e.hp / e.max), hit = cur.p - p; if (hit > .001) { if (hit > .06 && flash < .4) flash = 1; if (wait <= 0 && trail - p < .02) wait = .18; }
    cur.p = p; if (wait > 0) wait -= dt; else if (trail > p) trail = Math.max(p, trail - dt * Math.max(.25, (trail - p) * 3.5)); if (trail < p) trail = p; flash = Math.max(0, flash - dt * 4);
    { const x = r.s.M.xExec || 0; if (el._x !== x) { el._x = x; const u = el.querySelector('u'); u.hidden = !x; u.style.left = x * 100 + '%'; } }
    sx(P.hp, p); sx(P.tr, trail); sx(P.fl, p); P.fl.style.opacity = (flash * .75).toFixed(2);
    txt -= dt; if (txt <= 0) { txt = .1; set(P.v, F(Math.ceil(e.hp)) + ' / ' + F(Math.ceil(e.max))); set(P.c, all.length > 1 ? 'x' + all.length : ''); const s = D.EN[e.k].n + ' ' + Math.round(p * 20) * 5 + '%'; if (s !== seen) { seen = s; el.setAttribute('aria-label', s + ' health'); } }
  };
})();
