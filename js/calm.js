/* VECTOR BASTION - rust in het gevecht. Laden na field.js en voor neon.js. Alleen beeld: de regels veranderen niet.
   Er mag veel gebeuren, maar je ogen moeten kunnen rusten. Daarom:
   - load (0 tot 1) zegt hoe druk het is: vijanden in beeld, kills per seconde en speelsnelheid. Hij loopt langzaam op en nog langzamer af, zodat het beeld zelf niet gaat pompen.
   - elke laag heeft een eigen helderheid. Toren, bazen en gevaar blijven vol; gewone vijanden en wapeneffecten worden zachter als het druk is.
   - licht telt zacht op ('screen'): dat kan de grafische chip van een telefoon zelf, 'lighten' moet er per tekening het beeld voor teruglezen.
   Sterktes staan in K. */
(() => {
  const K = LKUI.CALM = {
    up: 1.6, down: .35,                                        /* hoe snel load op- en afloopt, per seconde */
    foes: 45, kills: 14, speed: 8,                             /* zoveel is 'vol' */
    layer: { foe: [.92, .34], over: [.95, .3], weapon: [.92, .37], tower: [1, 0], hud: [1, 0] },   /* [rustig, eraf als het vol is] */
    fx: [22, 12], shards: [170, 110], marks: [18, 12], pops: [16, 10], nums: [9, 5], drops: [5, 3],   /* hoogstens zoveel tegelijk: [rustig, eraf als het vol is] */
    wave: .7, shake: .8                                        /* echte seconden tussen twee golven in het raster en tussen twee schokken */
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, A = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'globalAlpha'), O = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'globalCompositeOperation');
  let rate = 0;
  const calm = LKUI.calm = {
    load: 0, fast: false, k: 1,
    n: id => Math.round(K[id][0] - K[id][1] * calm.load),
    foe: () => K.layer.foe[0] - K.layer.foe[1] * calm.load,
    kill() { rate++; },
    /* één keer per beeld, voor het tekenen. dt in echte seconden */
    begin(view, r, dt, speed) {
      if (!view.calm) { view.calm = 1; hook(view.g); }
      if (calm.r !== r) { calm.r = r; calm.load = rate = 0; }
      rate *= Math.pow(.37, dt); const lim = r.s.range * 1.25; let n = 0; for (const e of r.e) if (!e.dead && e.d < lim) n++;
      const to = clamp(.55 * clamp(n / K.foes) + .45 * clamp(rate / K.kills) + .5 * clamp((speed - 2) / K.speed)); calm.fast = speed > 4;
      calm.load += Math.max(-K.down * dt, Math.min(K.up * dt, to - calm.load));
      trim(LK.WP && LK.WP.fx, calm.n('fx')); trim(view.extra, calm.n('fx')); trim(view.cf, calm.n('fx')); calm.layer(view.g, 'hud');
    },
    layer(g, id) { const q = K.layer[id]; calm.k = q[0] - q[1] * calm.load; g.globalAlpha = 1; }
  };
  /* te veel tegelijk: de nieuwste korte effecten vervallen, wat er al staat dooft gewoon uit */
  function trim(l, max) { if (l) for (let i = l.length - 1; i >= 0 && l.length > max; i--) if (!(l[i].t > 0) && !(l[i].l > .7)) l.splice(i, 1); }
  /* alleen op het doek van het gevecht: elke doorzichtigheid gaat maal de helderheid van de laag, en optellend licht wordt zacht optellen */
  function hook(g) {
    Object.defineProperty(g, 'globalAlpha', { configurable: true, get() { return Math.min(1, A.get.call(this) / calm.k); }, set(v) { A.set.call(this, v * calm.k); } });
    Object.defineProperty(g, 'globalCompositeOperation', { configurable: true, get() { return O.get.call(this); }, set(v) { O.set.call(this, v === 'lighter' || v === 'lighten' ? 'screen' : v); } });
  }
})();
