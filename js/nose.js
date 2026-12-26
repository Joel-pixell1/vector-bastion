/* VECTOR BASTION - de neus van vijanden met een punt wijst waar ze echt heen vliegen. Laden na field.js. Tekent alleen; de regels veranderen niet.
   Gemeten aan de weg die een vijand tussen twee beelden aflegt, in speltijd, dus het klopt ook bij hoge snelheid, vertraging en bochten van welke regel dan ook.
   Staat hij stil of is hij bevroren, dan houdt hij zijn richting. Wordt hij weggeslagen of verplaatst, dan blijft hij naar de toren kijken.
   Alle andere soorten houden wat ze hadden: e.face als een regel die zet, anders naar de toren. */
(() => {
  const TAU = Math.PI * 2, M = new WeakMap(), K = LKUI.NOSE = { kinds: new Set(['swarm', 'fast', 'raider', 'weaver', 'convoy', 'smuggler', 'kindred', 'charger', 'blinker']), rate: 22, max: 14 };   /* rate = hoe strak hij volgt, max = hoogstens zoveel radialen per seconde speltijd */
  const diff = (a, b) => ((a - b) % TAU + TAU * 1.5) % TAU - Math.PI;
  /* zonder r: alleen opvragen */
  LKUI.nose = (e, r) => {
    const tower = Math.atan2(-e.y, -e.x), s = M.get(e); if (!K.kinds.has(e.k)) return e.face === undefined ? (r ? undefined : tower) : e.face;
    if (!r) return s ? s.f : tower; if (!s) { M.set(e, { x: e.x, y: e.y, t: r.t, f: tower, n: 0 }); return tower; }
    const dt = r.t - s.t; if (dt <= 0) return s.f; const dx = e.x - s.x, dy = e.y - s.y, l = Math.hypot(dx, dy), v = Math.max(e.sp, e.T.spd, 6) * dt; s.x = e.x; s.y = e.y; s.t = r.t;
    let to = s.f;
    if (dt > 1.5 || l > v * 6 + 2) to = tower;                                                            /* terug van een ander scherm, of versprongen */
    else if (l > v * .06) to = !e.fo && e.k !== 'smuggler' && dx * e.x + dy * e.y > .5 * l * e.d ? tower : Math.atan2(dy, dx);   /* naar buiten zonder eigen baan = weggeslagen */
    /* het eerste beeld dat hij beweegt staat hij meteen goed */
    const q = diff(to, s.f); if (!s.n && l > v * .06) s.f = to; else s.f += Math.max(-K.max * dt, Math.min(K.max * dt, q * (1 - Math.exp(-K.rate * dt)))); if (l > v * .06) s.n = 1; return s.f;
  };
})();
