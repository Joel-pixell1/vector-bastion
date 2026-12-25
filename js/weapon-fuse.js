/* VECTOR BASTION - een speciaal wapen in je toren zetten: de kaart breekt open en fuseert met je eigen toren. Laden na home-tower.js, voor ui.js. Alleen beeld.
   LKUI.fuseWeapon(id, {snd, done})   schermvullend; klik = overslaan, nog een klik = dicht */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, WP = LK.WP, clamp = v => Math.max(0, Math.min(1, v)), ease = q => 1 - (1 - q) ** 3, back = q => q * q * (2.6 * q - 1.6);
  const rnd = (i, s) => { const v = S(i * 127.1 + s * 311.7) * 43758.5; return v - Math.floor(v); };
  const T = { crack: .55, fly: 1, step: .075, trip: .5, flash: 2.25, end: 5.2 }, W = 200, H = 280;
  /* scherven: een raster met verschoven punten, elk vak in twee driehoeken. Vaste vorm, dus altijd sluitend */
  const shards = (() => { const nx = 3, ny = 4, P = (i, j) => [i / nx * W + (i % nx ? (rnd(i + j * 7, 1) - .5) * 34 : 0), j / ny * H + (j % ny ? (rnd(i + j * 7, 2) - .5) * 34 : 0)], l = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); for (const t of (i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) l.push(t); }
    return l.map((p, i) => ({ p, x: (p[0][0] + p[1][0] + p[2][0]) / 3, y: (p[0][1] + p[1][1] + p[2][1]) / 3, o: rnd(i, 5) })).sort((a, b) => a.o - b.o); })();
  /* de tekening van de kaart als plaatje */
  function face(w) { const d = document.createElement('div'); d.innerHTML = LKUI.cardHTML({ id: w.card, name: w.name, text: '', rarity: 'legendary', level: 1, max: 7, owned: true }); const s = d.querySelector('svg'); s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('width', W * 2); s.setAttribute('height', H * 2); s.querySelectorAll('.wfr,.wfr2').forEach(e => { e.setAttribute('fill', 'none'); e.setAttribute('stroke', w.col); e.setAttribute('stroke-width', 2); }); const m = new Image(); m.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.outerHTML); return m; }

  LKUI.fuseWeapon = (id, { snd = () => {}, done = () => {} } = {}) => {
    const w = WP.BY[id], old = document.querySelector('.fusing'); if (old) old.remove();
    const el = document.createElement('div'); el.className = 'fusing'; el.style.setProperty('--k', w.col); el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', w.name + ' is now the core of your tower');
    el.innerHTML = `<canvas class="tw"></canvas><canvas class="fx"></canvas><div class="nm"><b>${w.name}</b><span>The core of your tower</span></div>`; document.body.append(el); el.focus({ preventScroll: true });
    const tw = el.querySelector('.tw'), fx = el.querySelector('.fx'), g = fx.getContext('2d'), img = face(w), t0 = performance.now(); let t = matchMedia('(prefers-reduced-motion: reduce)').matches ? T.flash : 0, last = t0, locked = 0, hit = 0, over = false;
    const close = () => { if (over) return; over = true; removeEventListener('keydown', key, true); el.remove(); done(); };
    const next = () => { if (t < T.flash) t = T.flash; else if (t > T.flash + .35) close(); }, key = e => { e.stopPropagation(); if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); next(); } };
    el.addEventListener('click', e => { e.stopPropagation(); next(); }); addEventListener('keydown', key, true);
    const line = (c, l, a) => { g.globalAlpha = clamp(a); g.strokeStyle = c; g.lineWidth = l; g.stroke(); };
    const hex = (r, a, x, y) => { g.beginPath(); for (let i = 0; i < 6; i++) g[i ? 'lineTo' : 'moveTo'](x + C(a + i * TAU / 6) * r, y + S(a + i * TAU / 6) * r); g.closePath(); };
    const draw = now => {
      if (over || !el.isConnected) return; requestAnimationFrame(draw); const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; if (t > T.end) return close();
      LKUI.weaponDemo(tw, t >= T.flash ? id : null, t, { calm: 1 });
      const d = Math.min(2, devicePixelRatio || 1), cw = fx.clientWidth, ch = fx.clientHeight; if (fx.width !== Math.round(cw * d) || fx.height !== Math.round(ch * d)) { fx.width = Math.round(cw * d); fx.height = Math.round(ch * d); }
      g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, cw, ch); g.lineJoin = 'round';
      const X = cw / 2, Y = ch * .47, R = Math.min(cw, ch) * .13, k = Math.min(1.25, ch * .36 / H), cx = X, cy = Y;
      if (t < T.flash) {
        const show = ease(clamp(t / .4)), cr = clamp((t - .3) / (T.crack - .1)), q = (t - T.fly); el.style.setProperty('--dim', (.35 + .4 * show).toFixed(2));
        /* vakken rond de kern waarin de stukken vastklikken */
        hex(R * 1.5, TAU / 12, X, Y); line(w.col, 1.4, .5 * cr); let n = 0;
        shards.forEach((s, i) => {
          const u = clamp((q - i * T.step * .5) / T.trip), slot = i / shards.length * TAU - TAU / 4, tx = X + C(slot) * R * 1.5, ty = Y + S(slot) * R * 1.5, sp = 26 * ease(cr) * (t > T.crack ? 1 : .25), a0 = Math.atan2(s.y - H / 2, s.x - W / 2);
          const sx = cx + (s.x - W / 2) * k + C(a0) * sp, sy = cy + (s.y - H / 2) * k + S(a0) * sp, m = back(u), pull = clamp((t - (T.flash - .28)) / .26), e = u >= 1 ? 1 - ease(pull) : 1; if (u >= 1) n++;
          /* eerst naar buiten, dan met een bocht op zijn plek */
          const bx = X + C(slot) * R * 3.1, by = Y + S(slot) * R * 3.1, v = clamp(m), x = (1 - v) ** 2 * sx + 2 * v * (1 - v) * bx + v * v * (X + (tx - X) * e), y = (1 - v) ** 2 * sy + 2 * v * (1 - v) * by + v * v * (Y + (ty - Y) * e), z = k * show * (1 - .62 * v);
          g.save(); g.translate(x, y); g.rotate(v * (slot + TAU / 4 + (s.o > .5 ? TAU : -TAU))); g.scale(z, z); g.beginPath(); s.p.forEach((p, j) => g[j ? 'lineTo' : 'moveTo'](p[0] - s.x, p[1] - s.y)); g.closePath();
          g.globalAlpha = show; g.fillStyle = '#0a0c13'; g.fill(); g.save(); g.clip(); if (img.complete && img.naturalWidth) g.drawImage(img, -s.x, -s.y, W, H); g.restore(); line(w.col, 2 / z, .25 + .75 * cr); if (u >= 1) { g.fillStyle = w.col; g.globalAlpha = .35; g.fill(); } g.restore();
        });
        if (n > locked) { locked = n; if (n % 3 === 1) snd('tab'); }
      } else {
        if (!hit) { hit = 1; snd('epic'); el.classList.add('on'); } const q = clamp((t - T.flash) / .9), e = ease(q); el.style.setProperty('--dim', (.75 * (1 - e)).toFixed(2));
        if (q < 1) { g.globalAlpha = .5 * (1 - q) ** 2; const l = g.createRadialGradient(X, Y, 0, X, Y, R * 5); l.addColorStop(0, '#ffffff'); l.addColorStop(.25, w.col); l.addColorStop(1, w.col + '00'); g.fillStyle = l; g.fillRect(0, 0, cw, ch);
          for (let i = 0; i < 2; i++) { hex(R * (1 + 5 * e) * (1 - i * .18), TAU / 12 + e * .4, X, Y); line(i ? '#ffffff' : w.col, 5 * (1 - q) + .5, 1 - q); }
          g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r0 = R * (1.1 + 3.4 * e), r1 = r0 + R * (.9 + .8 * rnd(i, 9)) * (1 - q); g.moveTo(X + C(a) * r0, Y + S(a) * r0); g.lineTo(X + C(a) * r1, Y + S(a) * r1); } line(w.col, 2, 1 - q); }
      }
    };
    requestAnimationFrame(draw); return close;
  };
})();
