/* Phone version: runs before the game. Fetches the save, starts the game's own scripts in their own order,
   and gives the game window.LKFile, the same save interface as the Windows program (app/preload.js).
   A save lives in this browser (main, 3 recent copies, one per day for 14 days) and, for a signed-in player,
   in data/users/<id>/save, which only that player can read. */
(() => {
  const K = 'vectorbastion_phone', SID = Math.random().toString(36).slice(2), DAYS = 14, L = (() => { try { const l = localStorage; l.setItem('vb_t', 1); return l; } catch (e) { return null; } })();
  const get = k => { try { return L && L.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { if (!L) return false; L.setItem(k, v); return true; } catch (e) { return false; } };
  const read = t => { try { const o = JSON.parse(t); return o && o.st && o.ws && typeof o.coins === 'number' ? { t, last: +o.last || 0 } : null; } catch (e) { return null; } };
  const days = () => { try { return Object.keys(L || {}).filter(k => k.startsWith(K + '_day_')).sort().reverse(); } catch (e) { return []; } };
  let doc = null, live = false, stopped = false, base = 0, sent = 0, busy = false, next = null, now = null, bad = 0, why = '', checked = true, stored = 0, fail = 0, urgent = false, only = false, late = false, up; const ready = new Promise(f => { up = f; });

  function local() { const l = []; for (const k of [K, K + '_1', K + '_2', K + '_3', ...days()]) { const t = get(k); if (!t) continue; const o = read(t); if (o) l.push(o); else { bad++; put(K + '_damaged', t); } } return l; }
  function keep(t) {
    const old = get(K), at = +get(K + '_at') || 0, n = Date.now();
    if (old && read(old) && Math.abs(n - at) > 6e5) {
      for (const i of [3, 2]) { const p = get(K + '_' + (i - 1)); if (p) put(K + '_' + i, p); }
      put(K + '_1', old); put(K + '_at', n); put(K + '_day_' + new Date().toISOString().slice(0, 10), old); for (const k of days().slice(DAYS)) L.removeItem(k);
    }
    return put(K, t);
  }
  function send(force) {
    if (busy && force) urgent = true; if (!doc || busy || stopped || !checked || !next || !force && Date.now() - sent < 3e4) return;
    const o = next; next = null; busy = true; sent = Date.now();
    limit(doc.set({ t: o.last, s: o.t, by: SID, full: why }), 2e4).then(() => { stored = Date.now(); fail = 0; put(K + '_online', 1); }, e => { if (e && e.code === 'invalid_argument' && !get(K + '_online')) { only = true; doc = null; fail = 0; return; } next = next || o; fail = fail || Date.now(); }).then(() => { busy = false; if (urgent) { urgent = false; send(true); } });
  }
  function save(t, force) {
    if (stopped) return { ok: true }; const o = read(t); if (!o) return { ok: false, err: 'invalid data' };
    if (get(K + '_adopt')) L.removeItem(K + '_adopt'); const a = keep(t); next = o; send(force); return a || doc ? { ok: true } : { ok: false, err: 'This browser does not allow saving.' };
  }
  window.LKFile = {
    dev: false, load: () => ({ list: saves.map(o => o.t), bad }), saveSync: t => save(t, true), save: t => Promise.resolve(save(t, false)),
    /* the version of another device (js/sync.js): used at the next start, also when it is older than what is here */
    adopt: t => { if (!read(t)) return { ok: false, err: 'invalid data' }; const old = get(K); if (old) put(K + '_1', old); if (!put(K, t)) return { ok: false, err: 'This browser does not allow saving.' }; put(K + '_adopt', 1); return { ok: true }; },
    special: (n, t) => ({ ok: put(K + '_keep_' + String(n).replace(/[^a-z0-9-]/gi, ''), t) }), onSaveNow: f => { now = f; },
    folder: () => Promise.resolve(), quit: () => Promise.resolve(), full: () => document.fullscreenElement ? document.exitFullscreen() : full(),
  };
  const flush = () => { if (live && now) now(); };
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); else { awake(); recheck(); } });

  /* The same save open twice would overwrite itself: the one opened last goes on, the other stops saving and says so. */
  function stop() { if (stopped) return; stopped = true; screenMsg('Playing on another screen', 'Your game was opened somewhere else. This screen no longer saves.', [['Continue here', () => location.reload()]]); }
  addEventListener('storage', e => { if (e.key === K + '_by' && e.newValue && e.newValue !== SID) stop(); });
  const other = q => { const d = q.exists && !q.metadata.fromCache ? q.data() : null; return !!(d && d.by && d.by !== SID); };
  async function recheck() { if (!doc || !live) return; checked = false; try { if (other(await doc.get())) stop(); } catch (e) { /* offline: keep playing, the browser copy goes on */ } checked = true; }

  async function remote() {
    only = !get(K + '_online'); if (!window.claude || !claude.use) return null; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return null;
    const id = await user.id(); if (!id) return null; only = false; const r = db.doc('data/users/' + id + '/save'); let q = await r.get(); if (q.metadata.fromCache) { await new Promise(f => setTimeout(f, 1500)); q = await r.get(); if (q.metadata.fromCache) throw new Error('no answer'); }
    const d = q.exists ? q.data() : null, o = d && read(d.s);
    /* the answer came after the game had started loading without it: wait until the game runs, then compare as usual. Otherwise a newer online save would be passed over */
    if (late) await ready;
    if (live && o && o.last > base && Date.now() - began > 12e4 && !await choose(o)) { await r.update({ by: SID }); doc = r; watch(r); send(true); return null; }
    if (live && o && o.last > base) { put(K + '_keep_before-newer', get(K) || ''); stopped = true; put(K, o.t); location.reload(); return null; }
    if (d) await r.update({ by: SID }); if (late && !live) { await ready; if (o && o.last > base) { put(K + '_keep_before-newer', get(K) || ''); stopped = true; put(K, o.t); location.reload(); return null; } } doc = r; watch(r); if (o) stored = o.last; if (live) send(true); return o;
  }

  const watch = r => r.onSnapshot(s => { if (live && !s.metadata.hasPendingWrites && other(s)) stop(); }, () => {});
  /* this device was offline for a while and another one went on: the player picks, the other version is kept as a copy */
  const choose = o => new Promise(f => { const lv = t => { try { return JSON.parse(t).lv; } catch (e) { return '?'; } }, me = get(K) || ''; put(K + '_keep_online', o.t); const pick = v => () => { const m = document.getElementById('vbmsg'); if (m) m.remove(); f(v); };
    screenMsg('Two versions of your progress', 'You played on another device while this one was offline.', [['Online, level ' + lv(o.t), pick(true)], ['This device, level ' + lv(me), pick(false)]]); });
  /* the save online: where it stands, and a warning when it does not arrive */
  let began = 0, trying = false; const clock = t => new Date(t).toLocaleTimeString('en-GB');
  function status() {
    const cl = !!(window.claude && claude.use), bad = cl && !only && (fail || !doc && began && Date.now() - began > 3e4), el = document.getElementById('vbonline');
    if (el) { const t = doc && !fail ? `Your progress is online in your Claude account${stored ? `, last stored at ${clock(stored)}` : ''}. Open the same link on your phone or computer to continue there.` : bad ? `Saving online fails${stored ? ` since ${clock(stored)}` : ''}. Your progress is kept on this device and is sent as soon as it works again.` : cl && !only ? 'Connecting to your online save.' : (window.VB_APP ? LK.sync && LK.sync.on() ? 'It is kept on this device and in your GitHub account.' : 'It is kept on this device only.' : 'It is kept in this browser only. Always use the same browser, and use Export to keep a copy.'); if (el.textContent !== t) el.textContent = t; el.classList.toggle('bad', !!bad); }
    LK.saved = () => window.VB_APP ? LK.sync ? LK.sync.state() : null : bad ? { bad: 1, t: 'Not saved online right now. Kept on this device.' } : doc ? { ok: 1, go: window.VB_WIN && VB_WIN(), t: `Saved online in your Claude account${stored ? `, ${clock(stored).slice(0, 5)}` : ''}` } : cl && !only ? { t: 'Connecting to your online save' } : { bad: 1, t: 'Saved in this browser only' };
    let w = document.getElementById('vbwarn'); if (bad && !stopped && !(fail && Date.now() - fail < 15e3)) { if (!w) { w = document.createElement('div'); w.id = 'vbwarn'; w.setAttribute('role', 'status'); w.textContent = 'Not saved online. Progress is kept on this device.'; document.body.append(w); } } else if (w) w.remove();
    if (only && !get(K + '_told') && !(LK.sync && LK.sync.on()) && !document.getElementById('syncmsg') && Date.now() - began > (window.VB_APP ? 700 : 2500) && document.getElementById('modal').hidden && !document.querySelector('.opening')) { put(K + '_told', 1); LK.ui.modal(window.VB_APP ? '<h2>Save your progress online?</h2><p>Then you can go on anywhere: on your phone, your computer and in an incognito window. You set it up once.</p><p>Without it, your progress stays on this device, and an incognito window forgets everything when you close it.</p><div class="acts"><button class="btn" data-act="close">Not now</button><button class="btn go" data-act="sync" data-v="setup">Save online</button></div>' : '<h2>Your progress stays on this device</h2><p>The game saves in this browser only. Always open the link in the same browser, and do not clear its data.</p><p>To keep a copy or move to another device: Settings, Save data, Export.</p><div class="acts"><button class="btn go" data-act="close">Continue</button></div>'); }
    if (cl && !only && !doc && !trying && !document.getElementById('vbmsg') && began && Date.now() - began > 2e4 && !stopped) { trying = true; limit(remote(), 6e4).catch(() => {}).then(() => setTimeout(() => { trying = false; }, 2e4)); }
    if (fail && next) send(false);
  }
  let saves = [];
  const limit = (p, ms) => Promise.race([p, new Promise((_, f) => setTimeout(() => f(new Error('no answer')), ms))]);
  async function start() {
    screenMsg('Vector Bastion', 'Loading', []); saves = local(); let far = null, miss = false; const p = remote(); p.catch(() => {});
    try { far = await limit(p, saves.length ? 6000 : 12000); } catch (e) { miss = late = true; }
    if (miss && !saves.length) return screenMsg('No connection', 'Your saved progress could not be reached.', [['Try again', () => location.reload()], ['Start a new game', () => go()]]);
    if (far) saves.push(far); go();
  }
  async function go() {
    const pick = get(K + '_adopt') && get(K); saves = saves.sort((a, b) => (b.t === pick) - (a.t === pick) || b.last - a.last).filter((o, i, a) => !i || o.t !== a[i - 1].t); base = saves.length ? saves[0].last : 0; put(K + '_by', SID); window.LKDEV = false;
    for (const s of window.VB_SCRIPTS) await new Promise((ok, no) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = () => no(new Error(s)); document.body.append(e); }).catch(e => { screenMsg('Loading failed', 'Check your connection. Your progress is safe.', [['Try again', () => location.reload()]]); throw e; });
    live = true; began = Date.now(); up(); setInterval(status, 500); const m = document.getElementById('vbmsg'); if (m) m.remove(); touch();
  }
  function screenMsg(h, p, b) {
    let m = document.getElementById('vbmsg'); if (!m) { m = document.createElement('div'); m.id = 'vbmsg'; document.body.append(m); }
    m.replaceChildren(Object.assign(document.createElement('h1'), { textContent: h }), Object.assign(document.createElement('p'), { textContent: p }), ...b.map(([t, f]) => Object.assign(document.createElement('button'), { textContent: t, onclick: f })));
  }

  /* ---- full screen: the first tap on a phone, again after another app was open; leaving with Back stays left ---- */
  const R = document.documentElement, can = () => !!(document.fullscreenEnabled && R.requestFullscreen);
  let armed = matchMedia('(pointer: coarse)').matches, tries = 0, was = false;
  function full() {
    let q; try { q = R.requestFullscreen({ navigationUI: 'hide' }); } catch (e) { q = Promise.reject(e); }
    return Promise.resolve(q).then(() => { armed = false; tries = 0; why = ''; try { screen.orientation.lock('portrait').catch(() => {}); } catch (e) { /* follows the phone */ } }, e => { why = String(e); if (++tries > 4) armed = false; });
  }
  if (!can()) why = 'not allowed here'; else {
    R.classList.add('canfull'); addEventListener('click', e => { if (armed && !document.fullscreenElement && !(e.target.closest && e.target.closest('#vbfull,[data-act=full]'))) full(); }, true);
    document.addEventListener('fullscreenchange', () => { const on = !!document.fullscreenElement; R.classList.toggle('isfull', on); if (was && !on && document.hidden) armed = true; was = on; });
    document.addEventListener('visibilitychange', () => { if (document.hidden && was) armed = true; });
  }
  const awake = () => { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {}); } catch (e) { /* the screen may switch off */ } };

  /* ---- touch: hold anything that explains itself to read it; the buy tiles keep "hold to buy more" and use the ? button ---- */
  function touch() {
    awake(); const tip = document.getElementById('tip'), bar = document.createElement('div'); bar.id = 'vbtools'; bar.innerHTML = '<button id="vbhelp" aria-pressed="false" aria-label="Explain what I tap">?</button><button id="vbfull" aria-label="Full screen"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button>'; document.body.append(bar);
    const help = bar.firstChild; bar.lastChild.onclick = () => LK.goFull ? LK.goFull(full) : full(); let t = 0, ate = false;
    const show = el => el.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })), hide = () => document.body.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));
    /* a free spot: beside the x1 x10 row, or beside Settings on the title screen */
    const place = () => {
      /* on a small phone the quest box can lie over a Circuit node, the Dreadnought, the ship of Tug of War, the Cipher Lock, the block of Excavation, the bosses Pendulum and Duelist, a Clamp plate or a stronghold, so it makes room as long as that is there */
      const cr = window.LK && LK.G && LK.G.run, ce = cr && cr.evs && cr.evs.on; let sh = null; if (cr && cr.op && cr.op.m === 'assault' && LK.AS) { const e = LK.AS.of(cr), c = e && document.getElementById('cv'); if (c) { const b = c.getBoundingClientRect(), z = Math.min(b.width, b.height) * .43 / cr.s.range, x = b.left + b.width / 2 + e.x * z, y = b.top + b.height / 2 + e.y * z; sh = [...document.querySelectorAll('.battle .spq, .battle .goal')].some(q => { const k = q.getBoundingClientRect(); return x > k.left - 26 && x < k.right + 26 && y > k.top - 26 && y < k.bottom + 26; }); } }
      R.classList.toggle('vbroom', !!ce && (ce.k === 'circuit' || ce.k === 'dread' || ce.k === 'tug' || ce.k === 'cipher' || ce.k === 'quarry') || !!sh || !!cr && cr.e.some(e => (e.pn || e.du || e.k === 'jaw') && !e.dead));
      const m = document.getElementById('modal'), g = [...document.querySelectorAll('.seg button[data-act=mult]')].filter(e => e.offsetWidth)[0], row = g && !(innerWidth > 700 && document.querySelector('.battle.on')) && g.parentNode.getBoundingClientRect(), home = document.querySelector('.home.on [data-act=settings]'),
        hold = !!document.querySelector('.screen.on [data-hold]'), field = document.querySelector('.battle.on #field'), head = hold && document.querySelector('.screen.on .tabs'), show = m && m.hidden && (row || home || field || head) && !document.querySelector('.opening');
      bar.hidden = !show; if (R.classList.contains('explain') && (!show || !hold)) set(false); if (!show) return; bar.classList.toggle('buy', hold);
      const w = bar.offsetWidth, r = row || (home || field || head).getBoundingClientRect(); let x = innerWidth - w - 14, y = r.top + (r.height - 36) / 2;
      if (row) { if (innerWidth > 700) x = Math.max(8, r.left - w - 10); else if (row.left > w + 12) x = 8; } else if (home) x = r.left - w - 4; else if (field) y = r.top + 54; else { x -= 8; y = r.bottom + 19; }
      bar.style.left = x + 'px'; bar.style.top = y + 'px'; bar.style.visibility = y < 0 || row && y < 40 ? 'hidden' : '';
    };
    const set = on => { help.setAttribute('aria-pressed', on); R.classList.toggle('explain', on); hide(); };
    help.onclick = () => set(help.getAttribute('aria-pressed') !== 'true');
    setInterval(place, 150); place();
    /* the line beside the wave: when a tower with its form does not fit, only the tower; Battle info shows all of it */
    if (window.LKUI && LKUI.opsShort) { const f = LKUI.opsShort; LKUI.opsShort = t => { const s = f(t), r = LK.G.run, T = s.length > (innerWidth < 400 && r && r.wave > 999 ? 12 : 15) && Object.values(LK.OP.T).find(q => s.startsWith(q.n + ' ')); return T ? T.n + (/ \+\d+$/.exec(s) || [''])[0] : s; }; }
    addEventListener('pointerdown', e => {
      ate = false; clearTimeout(t); if (e.pointerType === 'mouse' || !e.target.closest) return; if (bar.contains(e.target)) return; const el = e.target.closest('[data-tip]'), on = R.classList.contains('explain');
      if (!tip.hidden) hide();
      if (on) { if (el) { e.stopPropagation(); ate = true; show(el); } else if (e.target.closest('button') && !e.target.closest('#bar,.tabs,[role=tab]')) { e.stopPropagation(); ate = true; } }
      else if (el && !el.closest('[data-hold]')) t = setTimeout(() => { ate = true; show(el); }, 350);
    }, true);
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => clearTimeout(t), true); addEventListener('scroll', () => clearTimeout(t), true);
    addEventListener('click', e => { if (ate && e.isTrusted) { ate = false; e.stopPropagation(); e.preventDefault(); return; }
      /* a short tap on a tile that is no button (Trophies, Relics) explains it as well */
      const el = e.isTrusted && e.pointerType !== 'mouse' && e.target.closest && e.target.closest('[data-tip]'); if (el && !el.closest('button,a,input,select,label,[data-act],[data-hold]')) show(el); }, true);
    addEventListener('contextmenu', e => { if (!e.target.closest('textarea,input')) e.preventDefault(); });
  }
  addEventListener('DOMContentLoaded', start);
})();
