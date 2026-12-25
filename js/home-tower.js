/* VECTOR BASTION - het beginscherm: jouw eigen toren zoals hij nu is uitgerust.
   Laden na battle-draw.js. Vervangt LKUI.drawTitleScene(canvas, time); ui.js roept hem al elk beeld aan.
   De toren wordt getekend door dezelfde code als het gevecht (FieldView, overlay, drawWeapons), dus nieuwe kaarten en wapens verschijnen hier vanzelf.
   Alles draait op een eigen oefenstand (H). Die raakt G.run, G.S, coins en quests nooit aan. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, { G, D, WP } = LK, ZOOM = 1.3, STEP = 1 / 31;
  const rnd = (i, s) => { const v = S(i * 127.1 + s * 311.7) * 43758.5; return v - Math.floor(v); };

  /* het veld van het gevecht, iets dichterbij en met de toren net boven het midden */
  class HomeView extends LKUI.FieldView {
    resize() {
      const d = Math.min(2, devicePixelRatio || 1), W = this.c.clientWidth, h = this.c.clientHeight; if (!W || !h) return;
      this.c.width = W * d; this.c.height = h * d; this.sprites.clear(); Object.assign(this, { W, H: h, w: W * ZOOM, h: h * ZOOM, d, key: '', home: true });
      const g = this.g, ox = Math.round((W - this.w) / 2 * d), oy = Math.round((h * .47 - this.h / 2) * d); g.setTransform = (a, b, c, e, x, y) => CanvasRenderingContext2D.prototype.setTransform.call(g, a, b, c, e, x + ox, y + oy);
    }
  }

  /* ---------- de oefenstand ---------- dezelfde velden als een gevecht, voor zover het tekenen ze leest */
  const H = { e: [], b: [], eb: [], mines: [], fl: [], cc: [], uw: {}, bar: null, t: 0, hp: 1, wallHp: 0, dome: 0, shots: 0, anger: 0, surge: 0, inv: 0, railT: 10, spotA: 0, orbA: 0, fire: 0, block: 0, tgt: null, wave: 1, tier: 1, s: null, wp: null, id: 0, perks: {}, lv: {}, rev: 0, pgUsed: -999, sinceHit: 9, aeg: 0, aegT: 0, rapid: 0 };
  const own = [], quiet = () => {}; let demo = 0, sig = '', next = 2.5, cool = 0, statT = 0;
  const equipped = () => G.S.eq.join() + '|' + WP.active().map(w => w.id).join() + '|' + Object.values(G.S.modEq || {}).join();
  function stats() {
    const s = H.s = G.stats(null); H.hp = s.hp; H.wallHp = s.wall; H.aeg = s.hp * (s.M.xAegis || 0);
    const n = Math.min(9, Math.floor(s.M.xBarrier || 0)); if ((H.bar ? H.bar.length : 0) !== n) H.bar = n ? Array.from({ length: n }, (_, i) => ({ a: -TAU / 4 + i / n * TAU, hp: G.BAR.HP })) : null;
    const m = s.mineC > 0 ? 3 : 0; if (H.mines.length !== m) H.mines = Array.from({ length: m }, (_, i) => ({ x: C(i * 2.1 + .5) * 38, y: S(i * 2.1 + .5) * 38 }));
  }
  /* vijanden die de speler al kan kennen */
  const KIND = [['basic', 0], ['fast', 3], ['tank', 6], ['ranged', 9], ['charger', 12], ['split', 15], ['shield', 20], ['volatile', 25], ['raider', 45], ['carrier', 70], ['blinker', 95], ['warden', 125], ['disruptor', 160]];
  const kinds = () => { const S0 = G.S, b = S0.maxTier > 1 ? 1e9 : Math.max(0, ...Object.values(S0.best || {})), l = KIND.filter(([k, w]) => w <= b && D.EN[k]).map(q => q[0]); return l.length ? l : ['basic']; };
  /* af en toe waagt één vijand zich binnen bereik; de toren rekent met hem af. Schade is hier alleen beeld */
  function visitor(view) {
    const l = kinds(), k = l[Math.floor(Math.random() * l.length)], T = D.EN[k], wide = view.W > view.H, a = wide ? (Math.random() < .5 ? 0 : Math.PI) + (Math.random() - .5) * .8 : -TAU / 4 + (Math.random() < .5 ? -1 : 1) * (.6 + Math.random() * .3), R = H.s.range;
    H.e.push({ k, T, id: ++H.id, a, c: C(a), s: S(a), d: R * 1.75, x: C(a) * R * 1.75, y: S(a) * R * 1.75, hp: 1, max: 1, sp: R * .11, sw: 0, sz: T.size, cd: 9, atk: 0, gh: 0, hit: 0, sh: 0, kr: 1, rend: 0, age: 0, dead: false });
  }
  const harm = (r, e, dmg, src) => { if (e.dead) return; e.hp -= src === 'weapon' ? .05 : .1; e.hit = .12; if (e.hp <= 0) e.dead = true; };
  function step(view, dt) {
    const s = H.s, R = s.range; H.t += dt; H.orbA = (H.orbA + dt * .9 * s.M.orbSpd) % TAU;
    if ((next -= dt) <= 0 && H.e.length < (demo === 1 ? 4 : demo ? 0 : 1)) { visitor(view); next = 9 + Math.random() * 6; if (demo === 1) { const e = H.e[H.e.length - 1]; e.d = R * 1.1; e.sp = R * .14; e.a = Math.random() * TAU; next = .9; } }
    for (const e of H.e) { e.d -= e.sp * dt; e.a += e.sw * dt; e.c = C(e.a); e.s = S(e.a); e.x = e.c * e.d; e.y = e.s * e.d; e.hit = Math.max(0, e.hit - dt); if (e.d < R * .45) e.dead = true; }
    /* gewone schoten */
    const e = H.e.find(q => !q.dead && q.d <= R); cool -= dt; if (e && cool <= 0) { cool = 1 / Math.min(2.5, Math.max(.8, s.aspd)); const a = Math.atan2(e.y, e.x); H.b.push({ x: C(a) * 5, y: S(a) * 5, a, e }); H.shots++; view.aim = a; }
    for (let i = H.b.length - 1; i >= 0; i--) { const b = H.b[i], q = b.e, v = R * 2.4 * dt; b.a = Math.atan2(q.y - b.y, q.x - b.x); b.x += C(b.a) * v; b.y += S(b.a) * v; if (q.dead || Math.hypot(q.x - b.x, q.y - b.y) < q.sz + v) { if (!q.dead) harm(H, q, 0, 'shot'); H.b.splice(i, 1); } }
    /* het wapen draait zijn eigen code; schade en meldingen gaan zolang naar de oefenstand */
    const f = G.fx, h = G.hurt; G.fx = quiet; G.hurt = harm; try { for (const q of H.e) if (q.dead && !q.off) { q.off = 1; view.burst(q.x, q.y, q.k, 14); } WP.step(H, dt); for (const q of H.e) if (q.dead && !q.off) { q.off = 1; view.burst(q.x, q.y, q.k, 14); } } finally { G.fx = f; G.hurt = h; }
    H.e = H.e.filter(q => !q.dead);
  }

  /* ---------- omgeving ---------- */
  /* een golf die vanaf de toren door het raster loopt; alleen de lijnen bij de golf worden getekend */
  function pulse(g, view, R, t, col) {
    const p = (t % 8) / 5; if (p >= 1) return; const s = Math.max(26, R / 7), X = view.W / 2, f = R * .2 + p * Math.max(R * 1.6, X * 1.15), nx = Math.ceil(X / s), ny = Math.ceil(view.H * .55 / s), at = (i, j) => { const x = i * s, y = j * s, d = Math.hypot(x, y) || 1, k = Math.max(0, 1 - Math.abs(d - f) / (s * 1.5)); return [x + x / d * k * 7, y + y / d * k * 7, k]; };
    const row = []; g.lineWidth = 1; g.strokeStyle = col; g.globalAlpha = .34 * (1 - p) * Math.min(1, p * 6); g.beginPath();
    for (let j = -ny; j <= ny; j++) { let l = null; for (let i = -nx; i <= nx; i++) { const q = at(i, j), u = row[i + nx]; if (l && l[2] + q[2] > .1) { g.moveTo(l[0], l[1]); g.lineTo(q[0], q[1]); } if (u && u[2] + q[2] > .1) { g.moveTo(u[0], u[1]); g.lineTo(q[0], q[1]); } l = row[i + nx] = q; } }
    g.stroke(); g.globalAlpha = 1;
  }
  /* verre vijanden aan de rand, gedimd, zodat het menu leesbaar blijft */
  function distance(g, view, R, t) {
    const l = kinds(), X = view.W / 2, Y = view.H * .47, n = view.W > view.H ? 8 : 5;
    for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, near = Math.min(R * 1.12, X * .8), x = side * (near + (X - near) * (.12 + .8 * rnd(i, 1)) + S(t * .11 + i * 2) * 12), m = Math.ceil(n / 2), y = (((i >> 1) + .25 + .5 * rnd(i, 2)) / m * 1.4 - .75) * Y + S(t * .17 + i) * 16, k = l[i % l.length], q = (D.EN[k].size || 2.6) * R / 52 * .8;
      const s = view.sprite(k, Math.max(7, q), ((t * .4 + i * .37) % 1 * 12) | 0); g.globalAlpha = .4; g.save(); g.translate(x, y); g.rotate(Math.atan2(-y, -x) + S(t * .3 + i) * .15); g.drawImage(s, -s.sz / 2, -s.sz / 2, s.sz, s.sz); g.restore(); }
    g.globalAlpha = 1;
  }

  LKUI.drawTitleScene = (canvas, time = 0) => {
    const now = performance.now(); let view = LKUI.homeView;
    if (!view || view.c !== canvas) { if (view) view.ro.disconnect(); view = LKUI.homeView = new HomeView(canvas); view.last = 0; H.e = []; H.b = []; next = 2.5; statT = 0; H.wp = null; view.extra = []; view.extra.red = 0; }
    if (!view.w) { view.resize(); if (!view.w) return; }
    const gone = (now - view.last) / 1000; if (gone < STEP - .004) return; view.last = now; const dt = Math.min(.05, gone);   /* hoogstens 30 beelden per seconde */
    if ((statT -= dt) <= 0) { statT = .5; stats(); const q = equipped(); if (sig && q !== sig) view.ring(H.s.range); sig = q; }
    const keep = WP.fx; WP.fx = own;                                              /* een gevecht op de achtergrond houdt zijn eigen effecten */
    try {
      step(view, dt); const s = H.s, R = Math.min(view.w, view.h) * .43, g = view.g, W = WP.active()[0], orbs = [];
      for (let i = 0; i < s.orbs; i++) { const a = H.orbA + i / s.orbs * TAU; orbs.push({ x: C(a) * 30, y: S(a) * 30 }); }
      view.draw({ range: s.range, tower: { hp: 1, maxHp: 1, hit: 0 }, enemies: H.e.map(e => ({ id: e.id, type: e.k, x: e.x, y: e.y, r: e.sz, hp: e.hp, maxHp: 1, hit: e.hit * 8 })), shots: H.b.map(b => ({ x: b.x, y: b.y, px: b.x - C(b.a), py: b.y - S(b.a) })), orbs, time }, dt);
      g.setTransform(view.d, 0, 0, view.d, 0, 0); g.save(); g.translate(view.w / 2, view.h / 2); pulse(g, view, R, time, W ? W.col : '#62c9f2'); if (!demo) distance(g, view, R, time); g.restore();
      LKUI.overlay(view, H, time, view.extra, dt); LKUI.drawWeapons(view, H, time, dt);
    } finally { WP.fx = keep; }
  };
  /* je eigen toren met een wapen naar keuze (id, of null = zonder), voor de uitleg en het fuseren. De opslag verandert niet: het wapen staat er alleen tijdens het tekenen in */
  let shown;
  LKUI.weaponDemo = (canvas, id, time, o = {}) => { const S0 = G.S, a = S0.wpn, b = S0.wpn2; demo = o.calm ? 2 : 1; if (shown !== id || !LKUI.homeView || LKUI.homeView.c !== canvas) { shown = id; statT = 0; own.length = 0; if (demo === 1) next = .2; } S0.wpn = id; S0.wpn2 = null; try { LKUI.drawTitleScene(canvas, time); } finally { S0.wpn = a; S0.wpn2 = b; demo = 0; } };
  LKUI.homeState = H;
})();
