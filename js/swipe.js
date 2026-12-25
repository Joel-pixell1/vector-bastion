/* VECTOR BASTION - swipe notices away, with a finger or the mouse. Load after ui.js.
   Small notices (.toast, .lvnote) and the notices in the field (LKUI.note, drawn by battle-draw.js): sideways or up.
   Windows that only say something and have one Close button: sideways. Windows that ask for a choice or show a text to copy stay.
   Once it moves, nothing underneath gets a tap. A plain tap keeps doing what it did. */
(() => {
  const START = 8, SIDE = 60, UP = 36, FAST = .35, $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let d = null, block = 0;
  const only = () => { const m = $('#modal'), q = m && !m.hidden && m.querySelector('.dlg'); if (!q || q.querySelector('#ag,textarea,input,select')) return null; if (q.querySelector('[data-swipe]')) return q; const b = q.querySelectorAll('button,[data-act]'); return b.length === 1 && b[0].dataset.act === 'close' ? q : null; };
  const dom = (el, up, done) => ({ up, move: (x, y, o) => { el.style.animation = 'none'; el.style.transition = 'none'; el.style.transform = `translate(${x}px,${y}px)`; el.style.opacity = o; },
    back: () => { el.style.transition = 'transform .18s, opacity .18s'; el.style.transform = ''; el.style.opacity = ''; }, out: (x, y) => { el.style.pointerEvents = 'none'; el.style.transition = 'transform .18s ease-in, opacity .18s'; el.style.transform = `translate(${x}px,${y}px)`; el.style.opacity = 0; setTimeout(done, calm.matches ? 0 : 180); } });
  function pick(e) {
    const t = e.target; if (!t.closest) return null; const s = t.closest('.toast'); if (s) return dom(s, true, () => s.remove());
    const l = t.closest('.lvnote'); if (l) return dom(l, true, () => { if (l.isConnected) LKUI.closeNotice(); });
    const w = only(); if (w && w.contains(t)) return dom(w, false, () => { if (only() === w) LK.ui.close(); });
    if (t.id === 'cv' && LKUI.note) { const r = t.getBoundingClientRect(), h = LKUI.note.at(e.clientX - r.left, e.clientY - r.top); if (h) return { up: true, ...h }; } return null;
  }
  addEventListener('pointerdown', e => { if (d || !e.isPrimary || e.button) return; const p = pick(e); if (p) d = { p, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: performance.now(), on: 0 }; }, true);
  addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return; d.dx = e.clientX - d.x; d.dy = d.p.up ? Math.min(0, e.clientY - d.y) : 0;
    if (!d.on) { const side = Math.abs(d.dx), up = -d.dy; if (Math.max(side, up) < START) { if (Math.abs(e.clientY - d.y) > START * 1.5) d = null; return; } d.on = up > side ? 2 : 1; d.t = performance.now(); }
    e.stopPropagation(); if (e.cancelable) e.preventDefault(); const x = d.on === 1 ? d.dx : 0, y = d.on === 2 ? d.dy : 0; d.p.move(x, y, Math.max(.25, 1 - Math.abs(x + y) / 260));
  }, { capture: true, passive: false });
  const end = (e, stop) => {
    if (!d || e.pointerId !== d.id) return; const q = d; d = null; if (!q.on) return; if (!stop) block = performance.now() + 350;
    const v = q.on === 1 ? q.dx : q.dy, s = Math.abs(v), quick = s / Math.max(16, performance.now() - q.t); if (!stop && (s > (q.on === 1 ? SIDE : UP) || s > 24 && quick > FAST)) q.p.out(q.on === 1 ? Math.sign(v) * innerWidth : 0, q.on === 2 ? -160 : 0); else q.p.back();
  };
  addEventListener('pointerup', e => end(e), true); addEventListener('pointercancel', e => end(e, true), true);
  addEventListener('click', e => { if (performance.now() < block) { block = 0; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  addEventListener('dragstart', e => { if (d) e.preventDefault(); }, true);
  /* a finger on the notice in the field must not scroll the page; elsewhere on the field nothing changes */
  addEventListener('touchmove', e => { if (d && d.on && e.cancelable) e.preventDefault(); }, { capture: true, passive: false });
})();
