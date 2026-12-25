/* VECTOR BASTION - beeld bij supply.js. Laden na early-draw.js, voor ui.js. Tekent alleen. */
(() => {
  const TAU = Math.PI * 2, S = Math.sin, { BT, SP } = LK, { ART, COL, SIDES, poly, path, line } = BT.d;
  COL.pod = ['#d6e2f2', '#0d131c', '#ffffff']; SIDES.pod = 6;
  /* zeshoekige kist met een band; de inhoud tekent de laag hieronder, die weet welke het is */
  ART.pod = (g, c) => { poly(g, 6, 1.35, 0); g.fillStyle = c[1]; g.fill(); g.strokeStyle = c[0]; g.lineWidth = .13; g.stroke(); path(g, [-1.35, 0, -.8, 0]); g.stroke(); path(g, [1.35, 0, .8, 0]); g.stroke(); };
  const SIGN = {
    cash(g, x, y, q) { g.beginPath(); g.rect(x - q * .6, y - q * .38, q * 1.2, q * .76); g.moveTo(x + q * .18, y); g.arc(x, y, q * .18, 0, TAU); },
    coins(g, x, y, q) { g.beginPath(); g.arc(x, y, q * .55, 0, TAU); g.moveTo(x, y - q * .28); g.lineTo(x + q * .2, y); g.lineTo(x, y + q * .28); g.lineTo(x - q * .2, y); g.closePath(); },
    burst(g, x, y, q) { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.moveTo(x + Math.cos(a) * q * .28, y + S(a) * q * .28); g.lineTo(x + Math.cos(a) * q * .68, y + S(a) * q * .68); } },
    fix(g, x, y, q) { g.beginPath(); g.moveTo(x - q * .5, y); g.lineTo(x + q * .5, y); g.moveTo(x, y - q * .5); g.lineTo(x, y + q * .5); }
  };
  const f0 = LKUI.drawBattle;
  LKUI.drawBattle = (view, r, time, dt, speed) => {
    f0(view, r, time, dt, speed); const o = view.w && r && r.s && r.evs && r.evs.on; if (!o || o.k !== 'drop') return;
    const { g, w, h, d } = view, z = Math.min(w, h) * .43 / r.s.range; g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const e of o.list) { if (e.dead) continue; const k = SP.KIND[e.pod], x = e.x * z, y = e.y * z, q = Math.max(9, e.sz * z); SIGN[e.pod](g, x, y, q); line(g, k.c, 2, 1);
      g.font = '600 14px ' + (getComputedStyle(document.documentElement).getPropertyValue('--cond') || 'sans-serif'); g.globalAlpha = 1; const Y = y - q * 2 - 13; g.lineWidth = 4; g.strokeStyle = '#05060f'; g.strokeText(k.n, x, Y); g.fillStyle = k.c; g.fillText(k.n, x, Y); }
    g.globalAlpha = 1; g.restore();
  };
})();
