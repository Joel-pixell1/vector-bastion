/* VECTOR BASTION - the same progress on every device of one player. Loaded last. Only the offline web version and the Windows program load it.
   The save goes to a secret gist in the player's own GitHub account. The key (a token that may only use gists) is typed in once per device and stays on that device:
   it is never in the code, in the save or in an export. GitHub is asked directly; without internet the game goes on and syncs later.
   Rules:
   - un = seconds played on this device that are not online yet, seen = the online version this device knows.
   - the other device went on and this one has next to nothing new (un <= SMALL): take the online version.
   - the other device was only opened on top of what we sent (base, add): send ours.
   - both went on: the player picks. The version that is not used is always kept: on this device, and online in a second file. */
(() => {
  const A = 'https://api.github.com/gists', FILE = 'vector-bastion-save.json', OTHER = 'vector-bastion-other-version.json', K = 'vb_sync', KB = 'vb_sync_other', SMALL = 240, { G } = LK;
  const NEW = 'https://github.com/settings/personal-access-tokens/new?name=Vector%20Bastion%20sync&description=Keeps%20the%20progress%20of%20Vector%20Bastion%20the%20same%20on%20your%20devices.&expires_in=none&gists=write';
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const st = { tok: '', id: '', seen: '', un: 0, base: '', add: 0, dev: Math.random().toString(36).slice(2, 10), ok: 0, ...(read(K) || {}) }; let busy = null, halt = false, err = '', wait = 0, since = 0, box = null; const began = Date.now();
  const again = () => window.LKFile && LKFile.reload ? LKFile.reload() : location.reload();   /* the Windows window refuses to navigate by itself */
  /* opened with the private bookmark in a browser that is not connected yet, such as an incognito window: connect at once and sync more often, because closing erases what is here */
  const link = window.VB_KEY && window.VB_KEY !== st.tok ? window.VB_KEY : ''; if (link) { if (!st.tok) st.temp = 1; Object.assign(st, { tok: link, id: '' }); }
  const every = () => st.temp ? 60 : 180, least = () => st.temp ? 20 : 60;
  const store = () => put(K, st), on = () => !!st.tok, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), time = t => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const blank = () => !G.S.st.runs && G.S.lv <= 1 && !G.run, name = /Windows/.test(navigator.userAgent) ? 'Computer' : /Android|iPhone|iPad/.test(navigator.userAgent) ? 'Phone' : 'Computer';

  /* ---------- GitHub ---------- */
  async function api(method, path, body, last) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 15e3), b = body && JSON.stringify(body);
    try {
      const r = await fetch(A + path, { method, body: b, cache: 'no-store', signal: c.signal, keepalive: !!(last && b && b.length < 6e4), headers: { Authorization: 'Bearer ' + st.tok, Accept: 'application/vnd.github+json', ...(b ? { 'Content-Type': 'application/json' } : {}) } });
      if (!r.ok) throw Object.assign(new Error('GitHub ' + r.status), { code: r.status }); return await r.json();
    } finally { clearTimeout(t); }
  }
  const empty = t => { const o = JSON.parse(t); return !o.st.runs && (o.lv || 1) <= 1 && !o.run; };
  const good = t => { try { G.parse(t); return true; } catch (e) { return false; } };
  function open(g) {   /* what is online: the version, who wrote it and the save itself */
    const f = g.files && g.files[FILE], q = { ver: g.history && g.history[0] ? g.history[0].version : g.updated_at, bad: true }; if (!f) return q;
    try { if (f.truncated) return q; const o = JSON.parse(f.content); if (good(o.save)) Object.assign(q, { bad: false, by: o.by, name: o.name, at: o.at, base: o.base, add: +o.add || 0, save: o.save }); } catch (e) { /* bad */ } return q;
  }
  async function find() {   /* two devices that start together both make one: the oldest counts */
    const l = []; for (let p = 1; p < 11; p++) { const a = await api('GET', `?per_page=100&page=${p}`); l.push(...a.filter(g => g.files && g.files[FILE])); if (a.length < 100) break; }
    l.sort((a, b) => a.created_at < b.created_at ? -1 : 1); return l.length ? l[0].id : '';
  }
  const pack = () => JSON.stringify({ by: st.dev, name, at: Date.now(), base: st.base, add: st.add, save: G.ser() });
  async function push(other, last, over) {   /* over: the version of another device that this one goes on from */
    const un = st.un; if (over !== undefined) { st.base = over; st.add = 0; } st.add += un; const files = { [FILE]: { content: pack() } }; if (other) files[OTHER] = { content: other };
    let g; try { g = st.id ? await api('PATCH', '/' + st.id, { files }, last) : await api('POST', '', { description: 'Vector Bastion: saved progress, kept by the game', public: false, files }); } catch (e) { st.add -= un; throw e; }
    st.id = g.id; st.seen = open(g).ver; st.un = Math.max(0, st.un - un); done();
  }
  const done = () => { st.ok = Date.now(); err = ''; wait = 0; since = 0; store(); };

  /* ---------- one round: look, then take or send. Never two at a time ---------- */
  function round(o = {}) { if (!on() || halt) return Promise.resolve(); if (busy) return busy; busy = work(o).catch(fail).then(() => { busy = null; draw(); }); return busy; }
  async function work({ first, last, force }) {
    let r = null; if (!st.id) { st.id = await find(); store(); }
    if (st.id) try { r = open(await api('GET', '/' + st.id)); } catch (e) { if (e.code !== 404) throw e; st.id = st.seen = ''; st.id = await find(); if (st.id) r = open(await api('GET', '/' + st.id)); }
    if (r && r.bad) { if (r.ver !== st.seen) throw Object.assign(new Error('unreadable'), { code: 'bad' }); r = null; }
    if (r && first && blank() && !empty(r.save)) return adopt(r);   /* the save of this device is gone: never send an empty game over the real one */
    if (r && r.ver !== st.seen && r.by !== st.dev) {
      if (st.seen ? st.un <= SMALL : blank()) { if (first || force || blank()) return adopt(r); return away(r); }
      if (st.seen && r.base === st.seen && r.add <= SMALL) { keep(r.save, r.name, true); return push(null, last, r.ver); }
      return ask(r);
    }
    if (r) st.seen = r.ver; if (!r || st.un >= (last ? 1 : least()) || force || r.by !== st.dev) await push(null, last, r && r.by !== st.dev ? r.ver : undefined); else done();
  }
  function fail(e) { err = e.code === 401 ? 'key' : e.code === 'bad' ? 'bad' : e.code === 403 || e.code === 404 || e.code === 422 ? 'no' : 'net'; wait = Math.min(900, wait ? wait * 2 : 30); since = 0; }

  /* ---------- taking the online version ---------- */
  const freeze = () => { if (halt) return; G.save(true); halt = true; G.noSave = true; store(); }, thaw = () => { halt = false; G.noSave = false; };
  function keep(t, from, auto) { const o = read(KB); if (!(auto && o && !o.auto && Date.now() - o.at < 6048e5)) put(KB, { t, from, auto, at: Date.now() }); if (window.LKFile && LKFile.special) LKFile.special('before-sync', t); }
  function use(t) { const f = window.LKFile, r = f ? (f.adopt || f.saveSync)(t) : null; if (r && r.ok === false) throw new Error(r.err || 'not saved'); }
  function adopt(r, asked) {
    freeze(); const mine = G.ser(), had = !blank(); if (had) keep(mine, name, !asked); st.seen = r.ver; st.un = 0; const old = { ...st };
    try { use(r.save); } catch (e) { thaw(); st.seen = ''; throw e; } Object.assign(st, old, { ok: Date.now() }); store(); again(); return new Promise(() => {});
  }
  function away(r) { freeze(); screen('Playing on another device', `Your game went on on your other device (${r.name || 'online'}, ${time(r.at)}).`, [['Continue here', () => { screen('Vector Bastion', 'Fetching your progress', []); halt = false; round({ force: true }).then(() => { if (!err) { thaw(); hide(); } else { halt = true; screen('No connection', 'Your progress on the other device could not be reached.', [['Try again', () => again()]]); } }); }]]); }
  function ask(r) {
    freeze(); const mine = G.ser(), d = t => { const o = JSON.parse(t); return `level ${o.lv}, tier ${o.maxTier}, best wave ${(o.best || {})[o.maxTier] || 0}`; };
    screen('Two versions of your progress', 'Both devices went on without each other. Pick the one to continue with. The other one is kept as a copy.', [
      [`Other device (${r.name || 'online'}, ${time(r.at)}): ${d(r.save)}`, () => { screen('Vector Bastion', 'Fetching your progress', []); try { adopt(r, 1); } catch (e) { hide(); fail(e); } }],
      [`This device: ${d(mine)}`, () => { screen('Vector Bastion', 'Saving online', []); keep(r.save, r.name || 'Other device'); st.seen = r.ver; thaw(); st.un = Math.max(1, st.un); busy = push(r.save, false, r.ver).catch(e => { st.seen = ''; fail(e); }).then(() => { busy = null; hide(); draw(); }); }]]);
  }
  function back() { const o = read(KB); if (!o || !good(o.t)) return; freeze(); const mine = G.ser(); try { use(o.t); } catch (e) { thaw(); return; } keep(mine, name); st.un += SMALL + 1; store(); again(); }

  /* ---------- screen ---------- */
  function screen(h, p, b) { if (!box) { box = document.createElement('div'); box.id = 'syncmsg'; box.setAttribute('role', 'dialog'); document.body.append(box); } const el = (t, x, o) => Object.assign(document.createElement(t), { textContent: x }, o); box.replaceChildren(el('h1', h), el('p', p), ...b.map(([t, f]) => el('button', t, { className: 'btn', onclick: f }))); if (b.length) box.querySelector('button').focus(); }
  function hide() { if (box) box.remove(); box = null; }
  const line = () => !on() ? 'Play on your phone and your computer with the same progress. It is kept in your own free GitHub account.' : err === 'key' ? 'GitHub no longer accepts the key of this device. Turn sync off and set it up again.' : err === 'no' ? 'GitHub refuses to store your progress. Set sync up again and leave Gists on Read and write.' : err === 'bad' ? 'The progress online could not be read. Update the game on this device. Nothing was overwritten.' : err === 'net' ? `No connection. The game goes on and syncs by itself later.${st.ok ? ` Last synced ${time(st.ok)}.` : ''}` : busy ? 'Syncing.' : `Sync is on. Last synced ${time(st.ok || Date.now())}.`;
  const html = () => { const o = read(KB); return `<h3>Sync between devices</h3><p id="syncline">${esc(line())}</p><div class="acts">${on() && web ? '<button class="btn" data-act="sync" data-v="mark">Private bookmark</button>' : ''}${on() ? '<button class="btn" data-act="sync" data-v="now">Sync now</button><button class="btn" data-act="sync" data-v="off">Turn off</button>' : '<button class="btn" data-act="sync" data-v="setup">Set up sync</button>'}${o && o.t ? `<button class="btn" data-act="sync" data-v="other">Use the other version (${esc(time(o.at))})</button>` : ''}</div>`; };
  const draw = () => { const e = document.getElementById('syncline'); if (e && e.textContent !== line()) e.textContent = line(); };
  /* the private bookmark: the address with the key behind #, only shown in the address bar while this window is open */
  const web = !!window.VB_APP && /^https?:$/.test(location.protocol), inApp = ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode: ${m})`).matches), addr = () => location.origin + location.pathname + '#k=' + st.tok;
  function mark(m) {
    const tab = !inApp; try { localStorage.setItem('vb_mark', Date.now()); } catch (e) { /* then only here */ } if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (tab) { window.VB_MARK = true; history.replaceState(null, '', '#k=' + st.tok); }
    m(`<h2>Private bookmark</h2><p>Opens the game with your own progress, also in an incognito window.</p>${tab ? '<p>1. Open the browser menu and tap the star, now, while this window is open.</p><p>2. In an incognito window, open that bookmark. You can play at once.</p>' : '<p>1. Press Copy link, open Chrome, paste it in the address bar and go there.</p><p>2. The game then shows how to make the bookmark.</p>'}<p>Keep this bookmark to yourself: anyone who has it can use and change your progress. With friends you share the ordinary address, ${esc(location.host + location.pathname)}</p><p id="syncerr" role="status"></p><div class="acts"><button class="btn" data-act="sync" data-v="copy">Copy link</button><button class="btn go" data-act="sync" data-v="marked">Done</button></div>`);
  }
  const unmark = () => { window.VB_MARK = false; if (/^#k=/.test(location.hash)) history.replaceState(null, '', location.pathname); };
  async function copy() { const e = document.getElementById('syncerr'); try { await navigator.clipboard.writeText(addr()); e.textContent = 'Copied. Do not send it to anyone.'; } catch (x) { e.textContent = 'Copying is not allowed here. Use the star in the browser menu.'; } }
  const setup = m => m(`<h2>Set up sync</h2><p>Do this once on every device, with the same GitHub account.</p><p>1. <a href="${esc(NEW)}" target="_blank" rel="noopener">Open GitHub</a>, scroll down and press Generate token. Everything is filled in already.</p><p>2. Copy the key that GitHub shows. It starts with github_pat_</p><p>3. Paste it here. Do not share it with anyone.</p><input id="synckey" type="password" autocomplete="off" spellcheck="false" aria-label="Key from GitHub" placeholder="github_pat_"><p id="syncerr" role="status"></p><div class="acts"><button class="btn" data-act="savedlg">Back</button><button class="btn go" data-act="sync" data-v="connect">Connect</button></div>`);
  async function connect() {
    const i = document.getElementById('synckey'), say = t => { const e = document.getElementById('syncerr'); if (e) e.textContent = t; }, tok = i.value.trim(); if (!/^(github_pat_|ghp_)\w{20,}$/.test(tok)) return say('This is not a complete key. Copy it again on GitHub.');
    say('Connecting.'); if (busy) await busy; Object.assign(st, { tok, id: '', seen: '', un: Math.max(1, st.un), ok: 0 }); err = ''; await round();
    if (err) { const t = err === 'key' ? 'GitHub does not accept this key. Copy it again.' : err === 'net' ? 'No connection. Try again when you have internet.' : line(); st.tok = ''; store(); say(t); return; }
    if (!halt) { store(); say('Connected. Your progress is online.'); i.value = ''; const b = document.querySelector('[data-v=connect]'); if (b) b.remove(); }
  }
  const act = (v, modal) => { if (v === 'setup') setup(modal); else if (v === 'mark') mark(modal); else if (v === 'copy') copy(); else if (v === 'marked') { unmark(); try { localStorage.removeItem('vb_mark'); } catch (e) { /* no storage */ } LK.sync.dlg(); } else if (v === 'connect') connect(); else if (v === 'now') { wait = 0; round({ force: true }); draw(); } else if (v === 'off') { Object.assign(st, { tok: '', id: '', seen: '', temp: 0 }); err = ''; store(); LK.sync.dlg(); } else if (v === 'other') modal('<h2>Use the other version?</h2><p>The game restarts with the version that was set aside. What you have now is kept as a copy.</p><div class="acts"><button class="btn" data-act="savedlg">Back</button><button class="btn go" data-act="sync" data-v="back">Use it</button></div>'); else if (v === 'back') back(); };
  LK.sync = { html, act, on, round, last: () => on() && !halt && st.un > 0 ? round({ last: true }) : Promise.resolve(), st, dlg: () => {} };

  /* ---------- by itself ---------- */
  if (on()) {
    const again1 = () => { const k = link; Object.assign(st, { tok: '', id: '', temp: 0 }); store(); try { history.replaceState(null, '', '#k=' + k); } catch (e) { /* same page */ } again(); };
    if (link) { screen('Vector Bastion', 'Fetching your progress', []); round({ first: true }).then(() => { if (halt) return; if (!err) { hide(); return; } const k = err === 'key'; const off = () => { Object.assign(st, { tok: '', id: '', temp: 0 }); err = ''; store(); hide(); }; screen(k ? 'This bookmark no longer works' : 'No connection', k ? 'GitHub does not accept its key any more. Make a new bookmark on a device where sync is on.' : 'Your progress could not be reached.', [...(k ? [] : [['Try again', again1]]), ['Play without your progress', off]]); }); }
    else if (navigator.onLine === false) { err = 'net'; } else { screen('Vector Bastion', 'Checking your progress', []); const t = setTimeout(() => { if (box && !halt) hide(); }, 5e3); round({ first: true }).then(() => { clearTimeout(t); if (!halt) hide(); }); }
  }
  if (window.VB_MARK && on()) setTimeout(() => mark(LK.ui.modal), 1200);
  setInterval(() => { if (window.VB_MARK && document.getElementById('modal').hidden && Date.now() - began > 4e3) unmark(); if (!on() || halt) return; st.un++; since++; if (st.un % 5 === 0) store(); if (!busy && since >= (err ? wait : every()) && navigator.onLine !== false) round(); }, 1000);
  addEventListener('online', () => { if (err === 'net') { wait = 0; round(); } });
  document.addEventListener('visibilitychange', () => { store(); if (document.hidden) { if (st.un > 5) round({ last: true }); } else if (since > 15) round(); });
  addEventListener('focus', () => { if (since > 60) round(); }); addEventListener('pagehide', store);
  if (window.LKFile && LKFile.onQuit) LKFile.onQuit(() => Promise.race([LK.sync.last(), new Promise(f => setTimeout(f, 2500))]));
})();
