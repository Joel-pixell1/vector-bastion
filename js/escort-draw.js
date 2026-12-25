/* VECTOR BASTION - beeld bij escort.js. Laden na events-more-draw.js: die zet LKUI.eventMore, en wat hier staat komt eroverheen. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, { G, BT, OP } = LK, { ART, COL, SIDES, poly, path, line } = BT.d, CY = '#7cf0ff', pop = o => BT.d.pop(o);
  COL.escort = ['#8fa9c0', '#0b1119', '#cfe0ee']; SIDES.escort = 4;
  const body = (g, c) => { const F = () => { g.fillStyle = c[1]; g.fill(); g.strokeStyle = c[0]; g.lineWidth = .13; g.stroke(); }; for (const m of [-1, 1]) { path(g, [.35, .45 * m, -.35, 1.35 * m, -1, 1.35 * m, -.75, .4 * m]); g.closePath(); F(); } path(g, [1.45, 0, .2, .62, -.95, .5, -.95, -.5, .2, -.62]); g.closePath(); F(); poly(g, 4, .3, 0, .1, 0); g.fillStyle = c[2]; g.fill(); };
  ART.escort = (g, c) => body(g, c);
  const { bigNote } = LKUI, old = LKUI.eventMore;
  LKUI.eventMore = a => {
    if (a.ev !== 'escort') return old ? old(a) : false;
    if (a.k === 'fire') { OP.show({ k: 'bolt', x: a.x, y: a.y, x2: a.x2, y2: a.y2 }, performance.now() / 1000); return true; }
    if (a.k === 'join') { bigNote('Escort online', '', CY); pop({ k: 'ring', x: a.x, y: a.y, r: 14, n: 4, c: CY, l: .6, w: 1.8 }); return true; }
    if (a.k === 'spent') { pop({ k: 'ring', x: a.x, y: a.y, r: 7, n: 4, c: '#8fa9c0', l: .5, w: 1.4 }); return true; }
    if (a.k === 'start') { old && old({ ...a, ev: 'drop' }); }
    return false;
  };
  /* de Escort bij je toren: de ring eromheen is zijn energie */
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed) => {
    f0(view, r, time, dt, speed); const o = view.w && r && r.s && r.esc; if (!o) return;
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range, q = Math.max(8, 2.6 * z), x = o.x * z, y = o.y * z; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2 + x, h / 2 + y); g.lineJoin = 'miter'; g.lineCap = 'butt';
    g.beginPath(); g.arc(0, 0, q * 1.95, 0, TAU); line(g, CY, 1, .2); g.beginPath(); g.arc(0, 0, q * 1.95, -TAU / 4, -TAU / 4 + TAU * Math.max(0, o.t / o.T0)); line(g, CY, 1.8, .85);
    g.globalAlpha = 1; g.rotate(o.f); g.scale(q, q); body(g, [CY, '#07141c', '#ffffff']); g.restore(); g.globalAlpha = 1;
  };
})();
