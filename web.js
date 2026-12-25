/* The installable version (build.py ... offline): works without internet, has its own icon. Loaded before boot.js. */
(() => {
  window.VB_APP = true; const R = document.documentElement;
  /* the player's private bookmark: the key for sync stands after #, which a browser never sends to a server. It leaves the address bar at once,
     except while the player is making the bookmark (js/sync.js sets vb_mark) */
  const parts = () => /^#k=(\w{20,200})(?:\.(\w{1,64}))?$/.exec(location.hash) || [], key = () => parts()[1], mem = f => { try { return f(); } catch (e) { return null; } };
  if (key()) {
    window.VB_KEY = key(); window.VB_GIST = parts()[2] || ''; const mine = mem(() => JSON.parse(localStorage.getItem('vb_sync')).tok) === VB_KEY, at = +mem(() => localStorage.getItem('vb_mark')) || 0;
    if (mine && Date.now() - at < 18e5) window.VB_MARK = true; else history.replaceState(null, '', location.pathname); mem(() => sessionStorage.setItem('vb_link', 1));
  }
  addEventListener('hashchange', () => { if (key() && !window.VB_MARK) location.reload(); });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  const app = () => ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode: ${m})`).matches) || navigator.standalone;
  let ask = null, el = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
  /* in a browser tab on a phone: offer to install, once per visit. In the installed app this never shows */
  addEventListener('DOMContentLoaded', () => {
    if (app() || !matchMedia('(pointer: coarse)').matches || mem(() => sessionStorage.getItem('vb_link'))) return; el = document.createElement('div'); el.id = 'inst'; el.innerHTML = '<img src="icons/icon-192.png" alt="" width="96" height="96"><h1>Vector Bastion</h1><p>Install the game to play full screen, with its own icon and without internet.</p><button id="inst-go">Install</button><button id="inst-no">Play here</button>'; document.body.append(el);
    const p = el.querySelector('p'), go = el.querySelector('#inst-go'), done = () => { p.textContent = 'Installed. Open Vector Bastion from your home screen.'; go.hidden = true; };
    addEventListener('appinstalled', done); el.querySelector('#inst-no').onclick = () => el.remove();
    go.onclick = async () => { if (ask) { const a = ask; ask = null; a.prompt(); } else p.textContent = /iPhone|iPad/.test(navigator.userAgent) ? 'Tap Share in Safari and choose "Add to Home Screen".' : 'Open the browser menu and choose "Add to Home screen", then "Install".'; };
  });
})();
