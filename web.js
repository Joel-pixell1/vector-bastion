/* The installable version (build.py ... offline): works without internet, has its own icon. Loaded before boot.js. */
(() => {
  window.VB_APP = true; const R = document.documentElement;
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  const app = () => ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode: ${m})`).matches) || navigator.standalone;
  let ask = null, el = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
  /* in a browser tab: offer to install, once per visit. In the installed app this never shows */
  addEventListener('DOMContentLoaded', () => {
    if (app()) return; el = document.createElement('div'); el.id = 'inst'; el.innerHTML = '<img src="icons/icon-192.png" alt="" width="96" height="96"><h1>Vector Bastion</h1><p>Install the game to play full screen, with its own icon and without internet.</p><button id="inst-go">Install</button><button id="inst-no">Play here</button>'; document.body.append(el);
    const p = el.querySelector('p'), go = el.querySelector('#inst-go'), done = () => { p.textContent = 'Installed. Open Vector Bastion from your home screen.'; go.hidden = true; };
    addEventListener('appinstalled', done); el.querySelector('#inst-no').onclick = () => el.remove();
    go.onclick = async () => { if (ask) { const a = ask; ask = null; a.prompt(); } else p.textContent = /iPhone|iPad/.test(navigator.userAgent) ? 'Tap Share in Safari and choose "Add to Home Screen".' : 'Open the browser menu and choose "Add to Home screen", then "Install".'; };
  });
})();
