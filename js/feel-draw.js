/* VECTOR BASTION - beeld en geluid bij feel.js. Laden na battle-sound.js, dus als laatste van het gevecht. Alles recht en geometrisch, en rustig:
   elk effect hoort bij een moment en is daarna weg. Kleuren: wit-blauw is de toren, goud is een record, groen is een onderbroken aanval. */
(() => {
  const TAU = Math.PI * 2, C = Math.cos, S = Math.sin, LK = window.LK, { G, D, BT, FL } = LK, L = LK.sndLib, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const rnd = (i, s = 0) => { const v = S(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
  const poly = (g, n, r, a = 0, x = 0, y = 0) => { g.beginPath(); for (let i = 0; i < n; i++) { const q = a + i / n * TAU; g[i ? 'lineTo' : 'moveTo'](x + C(q) * r, y + S(q) * r); } g.closePath(); };
  const line = (g, c, w, a = 1) => { g.globalAlpha = Math.max(0, a); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  const POW = '#bfe9ff', GOLD = '#ffd166', FALL = 1.7, BREAK = .55;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), T0 = R => Math.max(20, R * .125), now = () => performance.now() / 1000;

  /* ---------- GELUID ---------- */
  const tone = (f, f2, t, type, v, at = 0) => { const ac = L.ac(), n = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), n + t); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .012); g.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(g); g.connect(L.out()); o.start(n); o.stop(n + t + .02); };
  const SND = {
    charged: () => { tone(440, 440, .14, 'triangle', .07); tone(660, 660, .28, 'triangle', .07, .1); },
    burst: () => { tone(150, 34, .6, 'sine', .34); tone(330, 990, .22, 'triangle', .1); tone(990, 660, .4, 'sine', .05, .16); },
    broke: () => { tone(880, 440, .12, 'triangle', .1); tone(1319, 1319, .3, 'sine', .06, .08); },
    record: () => [392, 523, 659, 784].forEach((f, i) => tone(f, f, .5, 'triangle', .08, i * .1)),
    beat: () => { tone(62, 40, .2, 'sine', .3); tone(56, 38, .22, 'sine', .22, .19); },
    crack: () => { tone(740, 240, .1, 'square', .04); tone(110, 60, .2, 'sine', .2); },
    fall: () => { tone(130, 24, 1.3, 'sine', .42); tone(294, 73, 1, 'triangle', .1); tone(220, 55, 1.2, 'triangle', .08, .08); }
  };
  const play = n => { if (document.hidden || LK.botting || LK.quiet || !L || !L.ready()) return; try { SND[n](); } catch (e) { } };

  /* ---------- LUISTEREN ---------- */
  const live = () => LK.ui && LK.ui.scr === 'battle' && !document.hidden && !LK.botting;
  let noteT = 0; const note = (t, s, c) => { noteT = now() + 3; BT.fx.push({ k: 'note', t, s, c, big: 1 }); };
  LKUI.bigNote = note;   /* ook voor events-draw.js */
  const secs = t => t < 60 ? t.toFixed(1) + ' s' : Math.floor(t / 60) + ' min ' + Math.floor(t % 60) + ' s';
  let hitR = null, readyT = 9, later = [];
  { const f = G.fx; G.fx = (t, a, b, c, d, e) => {
    f && f(t, a, b, c, d, e); const r = G.run; if (!r) return;
    if (t === 'ouch') { if (r.duel) r.duel.hurt += a; return; } if (!live()) return;
    if (t === 'charged') { readyT = 0; play('charged'); const z = G.S.btSeen || (G.S.btSeen = {}); if (!z.burst) { z.burst = 1; note('Core Burst is ready', `Click or tap your tower to throw enemies back and deal double damage for ${FL.K.dur} seconds.`, POW); } }
    else if (t === 'burst') { hitR = { t: 0, r: a.r }; play('burst'); BT.d.shake(.42); BT.d.push(0, 0, 1.8, POW, a.r); }
    else if (t === 'broke') { play('broke'); BT.d.pop({ k: 'ring', x: a.x, y: a.y, r: 16, n: 8, c: '#8dffb8', l: .55, w: 2 }); }
    else if (t === 'record') { play('record'); later.push({ r, at: now() + (a.wave % 10 ? 0 : 3.4), t: 'New best wave', s: '', c: GOLD }); /* op een bosswave eerst de naam van de boss */ BT.d.pop({ k: 'ring', x: 0, y: 0, r: r.s.range, n: 6, a: TAU / 12, c: GOLD, l: 1.1, w: 1.6 }); }
    else if (t === 'duel') later.push({ r, at: now() + (a.titan ? 1.1 : .5), t: a.titan ? `${a.n} defeated` : `${a.n} destroyed`, s: a.titan ? a.first ? `First victory in ${secs(a.t)}` : a.fast ? `New fastest time: ${secs(a.t)}` : a.best ? `${secs(a.t)}. Fastest: ${secs(a.best)}` : secs(a.t) : secs(a.t) + (a.clean ? ', no damage taken' : ''), c: a.fast || a.first ? GOLD : a.c });
  }; }

  /* ---------- CORE BURST BEDIENEN ---------- klik op de toren gaat voor het kiezen van een doel, maar alleen als hij klaar is */
  const fire = () => { const r = G.run; return live() && !fall && G.S.set.speed > 0 && FL.ready(r) && FL.burst(r); };
  document.addEventListener('click', e => { if (e.target.id !== 'cv' || !FL.ready(G.run)) return; const q = e.target.getBoundingClientRect(), R = Math.min(q.width, q.height) * .43; if (Math.hypot(e.clientX - q.left - q.width / 2, e.clientY - q.top - q.height / 2) <= Math.max(34, T0(R) * 1.6) && fire()) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('keydown', e => { if (e.key.toLowerCase() !== 'e' || e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.target.matches('input,textarea,select') || !document.querySelector('#modal').hidden) return; fire(); });

  /* ---------- HET EINDE ---------- de toren breekt voordat het scherm wisselt. done komt altijd precies een keer */
  let fall = null;
  LKUI.fall = (d, done) => {
    const r = d.r; if (d.win || fall || !(r.hp <= 0) || !live() || still.matches || LK.dev && LK.dev.speed > 1) return false;
    fall = { r, t: 0, s: 0 }; r.b.length = 0; r.eb.length = 0; document.body.classList.add('falling'); play('crack');
    setTimeout(() => { fall = null; document.body.classList.remove('falling'); done(); }, FALL * 1000); return true;
  };
  const gone = () => fall && fall.t >= BREAK;
  { const f = LKUI.drawTower; LKUI.drawTower = (g, x, y, r, t, hit, id) => { if (gone() && !x && !y && !id && LK.ui.scr === 'battle') return; f(g, x, y, r, t, hit, id); }; }
  { const f = LKUI.drawWeapons; LKUI.drawWeapons = (view, r, t, dt) => { if (gone()) return; f(view, r, t, fall ? 0 : dt); }; }
  function drawFall(g, w, h, R, dt) {
    const T = T0(R); fall.t += dt; const t = fall.t;
    if (t < BREAK) { const k = t / BREAK; g.lineCap = 'butt'; for (let i = 0; i < 6; i++) { if (k < i / 7) continue; const a = i * 2.4 + .5; g.beginPath(); g.moveTo(C(a) * T * .15, S(a) * T * .15); g.lineTo(C(a + .25) * T * .55, S(a + .25) * T * .55); g.lineTo(C(a - .05) * T * 1.02, S(a - .05) * T * 1.02); line(g, '#ffffff', 1.8, .95); } poly(g, 6, T * (1.05 + .1 * S(t * 70)), TAU / 12); line(g, '#e25d74', 2.2, k); return; }
    if (!fall.s) { fall.s = 1; play('fall'); BT.d.shake(1); BT.d.push(0, 0, 2.6, '#62c9f2', 118); }
    const u = clamp((t - BREAK) / (FALL - BREAK)), o = 1 - (1 - u) ** 3; g.globalAlpha = .72 * clamp(u * 1.6); g.fillStyle = '#07080d'; g.fillRect(-w / 2, -h / 2, w, h);
    if (u < .16) { poly(g, 6, T * (1.2 + u * 6), TAU / 12); g.globalAlpha = .9 * (1 - u / .16); g.fillStyle = '#ffffff'; g.fill(); }
    poly(g, 6, T + R * .95 * o, TAU / 12); line(g, '#62c9f2', 2.4 * (1 - u) + .3, .8 * (1 - u));
    /* de drie ramen van de toren, zijde voor zijde */
    let i = 0; for (const [n, q, c, lw] of [[6, 1, '#62c9f2', 2.6], [6, .7, '#62c9f2', 1.8], [4, .46, '#a9dff5', 1.8], [6, .22, '#e8f6fc', 2.6]]) for (let j = 0; j < n; j++, i++) { const a = TAU / 12 + (j + .5) / n * TAU, l = T * q * S(Math.PI / n), D = T * q * .87 + T * (1.1 + 3.4 * rnd(i, 1)) * o, A = a + Math.PI / 2 + (rnd(i, 2) - .5) * 7 * o, x = C(a + (rnd(i, 3) - .5) * .5 * o) * D, y = S(a + (rnd(i, 3) - .5) * .5 * o) * D; g.beginPath(); g.moveTo(x - C(A) * l, y - S(A) * l); g.lineTo(x + C(A) * l, y + S(A) * l); line(g, c, lw, 1 - u * u * u * .9); }
  }

  /* ---------- HET VELD ---------- */
  /* de lading: een zeshoek om de toren die zijde voor zijde vol loopt */
  const hexPart = (g, r, k) => { const p = i => [C(-TAU / 4 + i * TAU / 6) * r, S(-TAU / 4 + i * TAU / 6) * r]; g.beginPath(); g.moveTo(...p(0)); for (let i = 0; i < 6 && k * 6 > i; i++) { const q = Math.min(1, k * 6 - i), a = p(i), b = p(i + 1); g.lineTo(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q); } };
  function drawBurst(g, r, R, z, t, dt) {
    const Q = T0(R) * 1.42; readyT += dt;
    if (r.cbT > 0) { const k = r.cbT / (r.cbD || FL.K.dur); hexPart(g, Q, 1); line(g, POW, 6, .14 + .08 * S(t * 12)); hexPart(g, Q, k); line(g, '#ffffff', 2.6, .95); }
    else if (r.cb >= 1) { const p = .5 + .5 * S(t * 3.4), e = 1 - clamp(readyT / .5); hexPart(g, Q, 1); line(g, POW, 7, .1 + .12 * p); hexPart(g, Q + Q * .5 * e * e, 1); line(g, '#ffffff', 2, .65 + .35 * p); g.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const a = -TAU / 4 + i * TAU / 6, q = Q + 4 + 3 * p; g.beginPath(); g.moveTo(C(a) * (q + 6), S(a) * (q + 6)); g.lineTo(C(a + .1) * q, S(a + .1) * q); g.lineTo(C(a - .1) * q, S(a - .1) * q); g.closePath(); g.globalAlpha = .9; g.fill(); } }
    else if (r.cb > 0) { hexPart(g, Q, 1); line(g, '#62c9f2', 1, .16); hexPart(g, Q, r.cb); line(g, '#62c9f2', 1.6, .6); }
    if (hitR) { hitR.t += dt; const k = hitR.t / .5; if (k >= 1) hitR = null; else { const q = Math.max(T0(R), hitR.r * z * (1 - (1 - k) ** 3)); poly(g, 6, q, TAU / 12); line(g, POW, 12 * (1 - k), .22 * (1 - k)); line(g, '#ffffff', 3.2 * (1 - k) + .4, 1 - k); } }
  }
  /* de wave voor een Titan: zijn kader schuift dicht en een lage hartslag gaat steeds sneller */
  let beatT = 0, told = null;
  function drawDread(g, r, w, h, dt, spd) {
    if (r.trial || r.wave % 50 !== 49) return; const k = clamp(r.wt / (D.WAVE_T + D.WAVE_CD)), q = BT.titanOf(r.wave + 1); if (told !== r.id0 + '|' + r.wave) { told = r.id0 + '|' + r.wave; later.push({ r, at: 0, t: q.n, s: 'Arrives in the next wave', c: q.k.c }); beatT = 0; }
    const o = 26 * (1 - k), X = w / 2 - 7 + o, Y = h / 2 - 7 + o, L = 46; g.beginPath(); for (const a of [-1, 1]) for (const b of [-1, 1]) { g.moveTo(a * X, b * (Y - L)); g.lineTo(a * X, b * (Y - 14)); g.lineTo(a * (X - 14), b * Y); g.lineTo(a * (X - L), b * Y); } line(g, q.k.c, 2, .75 * k);
    if (spd > 0 && k > .35) { beatT -= dt; if (beatT <= 0) { beatT = 1.7 - .9 * k; play('beat'); } }
  }
  let N = 0; { const f = G.newRun; G.newRun = (...a) => { const r = f(...a); if (r) r.id0 = ++N; later = []; hitR = null; return r; }; }
  { const f = LKUI.drawBattle; LKUI.drawBattle = (view, r, time, dt, speed = 1) => {
    const { g, w, h, d } = view; if (!w || !r || !r.s) return f(view, r, time, dt, speed); const R = Math.min(w, h) * .43, z = R / r.s.range, wrap = q => { g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.translate(w / 2, h / 2); g.lineJoin = 'miter'; g.lineCap = 'butt'; q(); g.restore(); };
    if (!fall && FL.open(r)) wrap(() => { drawBurst(g, r, R, z, time, dt); drawDread(g, r, w, h, dt, speed); });
    if (fall && fall.r === r) wrap(() => drawFall(g, w, h, R, dt)); f(view, r, time, dt, speed);
    /* na f: die maakt BT.fx leeg bij een nieuw gevecht */
    for (let i = later.length - 1; i >= 0; i--) if (later[i].r !== r) later.splice(i, 1); else if (now() >= later[i].at && !fall) { const q = later.splice(i, 1)[0]; note(q.t, q.s, q.c); }
    const s = view.c.closest('.screen'); if (s) { s.classList.toggle('rec', !!r.rec); s.classList.toggle('noting', now() < noteT); }
  }; }

  /* ---------- NA HET GEVECHT ---------- wie je versloeg en hoe ver je kwam */
  LKUI.overHTML = r => {
    const o = r.end, W = Math.max(r.wave, r.best0, 1), top = W * 1.06, rec = r.wave > r.best0, p = v => (v / top * 100).toFixed(2) + '%'; let s = '';
    if (o) { const l = o.left; s += `<div class="foeby"><canvas width="112" height="112" data-by="${o.k}|${o.id || ''}|${o.c || ''}" aria-hidden="true"></canvas><div><small>Destroyed by</small><b>${o.n}</b>${l ? `<span>${l.same ? 'It' : l.n} had ${l.p < .01 ? 'less than 1' : Math.round(l.p * 100)}% health left</span>` : ''}</div></div>`; requestAnimationFrame(paint); }
    if (!r.trial) { const m = []; for (let i = 50, n = Math.ceil(top / 50 / 12) * 50; n && (i = Math.max(i, n)) < top; i += n) m.push(`<u style="left:${p(i)}"></u>`); s += `<div class="reach${rec && r.best0 ? ' rec' : ''}" role="img" aria-label="Wave ${r.wave}, best before this battle ${r.best0}"><i style="width:${p(r.wave)}"></i>${m.join('')}${r.best0 ? `<em style="left:${p(r.best0)}"></em>` : ''}</div>`; }
    return s;
  };
  function paint() { const c = document.querySelector('[data-by]'); if (!c) return; const [k, id, col] = c.dataset.by.split('|'), g = c.getContext('2d'), B = LKUI.bossBody && LKUI.bossBody[id]; g.translate(56, 56); if (B) { g.rotate(-TAU / 4); g.scale(28, 28); g.lineJoin = 'miter'; B(g, col, 1, .0001, 0, { sh: 0, ph: 0 }, 0); } else LKUI.drawEnemy(g, k, 0, 0, 30, -TAU / 4, .2, 10); }
})();
