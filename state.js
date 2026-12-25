/* One line under the name on the title screen: is the progress kept online or not. For all web versions; LK.saved comes from boot.js. */
(() => {
  const look = () => {
    const h = document.querySelector('.home.on h1'), s = h && LK.saved && LK.saved(); if (!h) return; let e = document.getElementById('vbstate');
    if (!s) { if (e) e.remove(); return; }
    if (!e || e.previousElementSibling !== h) { if (e) e.remove(); e = document.createElement(s.go ? 'button' : 'div'); e.id = 'vbstate'; h.after(e); }
    if (e.dataset.t === s.t + s.go) return; if ((e.tagName === 'BUTTON') !== !!s.go) { const n = document.createElement(s.go ? 'button' : 'div'); n.id = 'vbstate'; e.replaceWith(n); e = n; }
    e.dataset.t = s.t + s.go; e.className = s.ok ? 'ok' : s.bad ? 'bad' : ''; e.replaceChildren(document.createElement('i'), Object.assign(document.createElement('span'), { textContent: s.t })); e.setAttribute('role', s.go ? 'button' : 'status');
    if (s.go) { e.dataset.act = s.go[0]; if (s.go[1]) e.dataset.v = s.go[1]; e.append(Object.assign(document.createElement('b'), { textContent: s.go[2] })); }
  };
  look(); setInterval(look, 300);
})();
