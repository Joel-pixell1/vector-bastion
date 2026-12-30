/* VECTOR BASTION - eigen kaartbeeld voor elke wapenkaart. Laden na cards.js en weapon-cards.js, met css/weapon-cards.css.
   Vervangt alleen de voorkant van deze zeven kaarten; de buitenrand en streepjes houden de kleur van de zeldzaamheid. */
(() => {
  const C = Math.cos, S = Math.sin, TAU = Math.PI * 2, f = v => (+v.toFixed(1)), f_ = f;
  const rnd = i => { const v = S(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  const pts = (n, r, x, y, a = 0) => Array.from({ length: n }, (_, i) => `${f(x + C(a + i / n * TAU) * r)} ${f(y + S(a + i / n * TAU) * r)}`).join(' ');
  const poly = (n, r, x, y, a, at) => `<polygon points="${pts(n, r, x, y, a)}" ${at}/>`;
  const P = (d, at) => `<path d="${d}" ${at}/>`, L = (c, w, o = 1) => `fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"`;
  const neon = (d, c, w) => P(d, L(c, w * 5, .14)) + P(d, L(c, w * 2.2, .45)) + P(d, L('#fff', w, .95));
  const zig = (x, y, X, Y, s, m) => { const n = Math.max(3, Math.round(Math.hypot(X - x, Y - y) / 13)), l = Math.hypot(X - x, Y - y), nx = -(Y - y) / l, ny = (X - x) / l; let d = `M${x} ${y}`; for (let i = 1; i < n; i++) { const q = i / n, o = (rnd(i * 3 + s) - .5) * m * 2; d += `L${f(x + (X - x) * q + nx * o)} ${f(y + (Y - y) * q + ny * o)}`; } return d + `L${X} ${Y}`; };
  const foe = (x, y, r, a, c = '#e25d74') => poly(4, r, x, y, a, `fill="#170c12" stroke="${c}" stroke-width="1.4"`) + poly(4, r * .32, x, y, a, `fill="${c}"`);
  const saw = (x, y, r, n) => { let d = ''; for (let i = 0; i < n; i++) { const a = i / n * TAU; d += `${i ? 'L' : 'M'}${f(x + C(a) * r)} ${f(y + S(a) * r)}L${f(x + C(a + .06) * r * .8)} ${f(y + S(a + .06) * r * .8)}`; } return d + 'Z'; };
  const grad = (id, c, a, b, box = 'cx=".5" cy=".5" r=".5"') => `<radialGradient id="${id}" ${box}><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="${b}"/></radialGradient>`;

  /* fr = binnenrand in de kleur van de zeldzaamheid, elke kaart een eigen vorm */
  const ART = {
    constel: { fr: 'M8 16L16 8H184L192 16V264L184 272H16L8 264Z', a: u => {
      const c = '#dfe7ff', b = '#7fb2ff', y = '#ffd98a'; let s = `<defs>${grad(u, b, .4, 0)}</defs><circle cx="100" cy="90" r="92" fill="url(#${u})"/>`;
      const st = (X, Y, k) => { let d = ''; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? k * .24 : k * (i % 4 ? 1.15 : .75); d += (i ? 'L' : 'M') + (X + Math.sin(a) * r).toFixed(1) + ' ' + (Y - Math.cos(a) * r).toFixed(1); } return P(d + 'Z', `fill="#fff" stroke="${c}" stroke-width="1.2"`); };
      for (let i = 0; i < 26; i++) { const X = 18 + (i * 73.3) % 164, Y = 18 + (i * 47.7) % 144; s += `<rect x="${X}" y="${Y}" width="1.6" height="1.6" fill="${c}" opacity="${.3 + (i % 4) * .15}"/>`; }
      s += `<circle cx="100" cy="92" r="66" ${L(b, 1, .3)}/>` + foe(42, 56, 10, .5) + foe(148, 140, 9, .9) + foe(118, 98, 9, .3);
      const Q = [[34, 150], [70, 144], [106, 128], [138, 100], [158, 64], [164, 26]], G2 = [], d = `M${Q.map(q => q.join(' ')).join('L')}`; s += P(d, L(y, 9, .16)) + P(d, L(y, 3.4, .85)) + P(d, L('#fffbe9', 1.3));
      return s + Q.map((q, i) => st(q[0], q[1], i === 5 ? 14 : 10)).join('') + G2.map(q => st(q[0], q[1], 9)).join('') + st(96, 70, 8) + st(34, 34, 7); } },
    ironwood: { fr: 'M8 40L36 8H164L192 40V272H8Z', a: u => {
      const G = '#46d95f', B = '#e0a870', wd = `fill="#1c1209" stroke="${B}" stroke-width="1.8" stroke-linejoin="round"`, lf = `fill="#0c2a14" stroke="${G}" stroke-width="1.6" stroke-linejoin="round"`; let s = `<defs>${grad(u, G, .42, 0)}</defs><circle cx="100" cy="74" r="100" fill="url(#${u})"/>`;
      const leaf = (x, y, a, k) => `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})" d="M0 0L${k * .5} ${k * .36}L${k * 1.3} 0L${k * .5} ${-k * .36}ZM0 0H${k * .8}" ${lf}/>`;
      for (const e of [-1, 1]) { const X = v => 100 + e * v;
        s += P(`M${X(6)} 122L${X(30)} 132L${X(52)} 126L${X(74)} 140L${X(84)} 128L${X(80)} 144L${X(68)} 150L${X(50)} 136L${X(30)} 144L${X(8)} 140Z`, wd) + P(`M${X(4)} 132L${X(20)} 148L${X(38)} 152L${X(48)} 168L${X(34)} 160L${X(16)} 158L${X(2)} 144Z`, wd);
        s += P(`M${X(4)} 92L${X(30)} 66L${X(56)} 58L${X(32)} 74L${X(8)} 106Z`, wd) + P(`M${X(3)} 70L${X(22)} 42L${X(18)} 60L${X(4)} 82Z`, wd);
        for (const [x, y, a, k] of [[54, 58, -10, 20], [50, 58, -62, 20], [46, 62, 42, 18], [34, 64, -100, 18], [36, 70, 70, 16], [22, 42, -40, 20], [20, 44, -95, 20], [20, 46, 12, 17]]) s += leaf(X(x), y, e > 0 ? a : 180 - a, k); }
      s += P('M88 136L92 84L97 44H103L108 84L112 136L100 150Z', wd) + P('M97 128L99 70M104 122L102 86', L('#ffe9cf', 1, .5)) + leaf(100, 46, -90, 22) + leaf(98, 50, -128, 19) + leaf(102, 50, -52, 19);
      for (const [x, y, a] of [[34, 104, 158], [22, 88, 176], [166, 104, 22], [178, 88, 4], [150, 118, 34]]) s += `<path transform="translate(${x} ${y}) rotate(${a})" d="M12 0L0 2L-8 0L0 -2ZM-10 0H-20" fill="#ffe9cf" stroke="${B}"/>`;
      return s + foe(22, 134, 9, .4) + foe(180, 134, 9, .8) + foe(46, 172, 6, .2); } },
    hydra: { fr: 'M8 24L30 8H70L84 20H116L130 8H170L192 24V272H8Z', a: u => {
      const c = '#2fe0cf', at = `fill="#06201f" stroke="${c}" stroke-width="1.8"`; let s = `<defs>${grad(u, c, .4, 0)}</defs><circle cx="100" cy="104" r="100" fill="url(#${u})"/>`;
      const ln = (x, y, a, k) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a * 57.3)})"><path d="M${k * 1.15} 0L0 ${k * .9}L${-k * .75} ${k * .35}V${-k * .35}L0 ${-k * .9}Z" ${at}/><path d="M${k * .5} 0H${-k * .4}" stroke="#d8fff9" stroke-width="1.2"/></g>`;
      const hd = (x, y, a, k) => `<g transform="translate(${x} ${y}) rotate(${a})">` + [-1, 1].map(e => `<g transform="rotate(${e * 20})"><path d="M${k * 2} ${e * k * .12}L${k * .9} ${e * k * .95}L${-k * .5} ${e * k * 1.15}L${-k * 1.1} ${e * k * .5}L${-k * .5} 0L${k * .8} ${e * k * .1}Z" ${at}/><path d="M${k * .45} ${e * k * .62}L${-k * .05} ${e * k * .55}" stroke="#d8fff9" stroke-width="2.4"/><path d="M${k * 1.5} ${e * k * .22}L${k * 1.38} ${-e * k * .18}M${k * 1.05} ${e * k * .2}L${k * .93} ${-e * k * .15}" stroke="#d8fff9" stroke-width="1.4"/></g>`).join('') + '</g>';
      const neck = (X, Y, cx, cy, x, y, k) => { let o = '', px = X, py = Y; for (let i = 0; i <= 9; i++) { const p = i / 9.6, qx = (1 - p) ** 2 * X + 2 * p * (1 - p) * cx + p * p * x, qy = (1 - p) ** 2 * Y + 2 * p * (1 - p) * cy + p * p * y; o += ln(qx, qy, Math.atan2(qy - py, qx - px), k * (1.15 - .35 * p)); px = qx; py = qy; } return o; };
      s += neck(100, 176, 20, 140, 48, 72, 8) + neck(100, 176, 180, 140, 152, 72, 8) + neck(100, 176, 72, 110, 100, 56, 9.500);
      return s + foe(30, 30, 8, .4) + foe(168, 28, 8, .9) + hd(48, 66, -112, 13) + hd(152, 66, -68, 13) + hd(100, 50, -90, 16); } },
    magnet: { fr: 'M8 8H92L100 18L108 8H192V130L184 140L192 150V272H108L100 262L92 272H8V150L16 140L8 130Z', a: u => {
      const R = '#ff5f73', B = '#6f9bff'; let s = `<defs>${grad(u, '#7d95ff', .5, 0)}</defs><circle cx="100" cy="98" r="92" fill="url(#${u})"/>`;
      for (let i = 0; i < 3; i++) { const h = 26 + i * 20, y = 98; for (const e of [-1, 1]) s += P(`M${40 + i * 3} ${y}Q100 ${y + e * h * 1.5} 100 ${f(y + e * h * .75)}`, L(R, 1.3, .8 - i * .2)) + P(`M100 ${f(y + e * h * .75)}Q100 ${y + e * h * 1.5} ${160 - i * 3} ${y}`, L(B, 1.3, .8 - i * .2)); }
      s += P('M48 98H86', L(R, 7, .25)) + P('M114 98H152', L(B, 7, .25)) + neon('M100 66V130', '#aebcff', 1.6);
      for (const [x, y] of [[84, 44], [116, 40], [76, 154], [124, 158], [100, 28]]) s += P(`M100 ${y > 98 ? 130 : 66}L${x} ${y}`, L('#dfe6ff', 1, .6)) + poly(4, 3, x, y, .4, 'fill="#dfe6ff"');
      s += foe(74, 98, 17, 0) + foe(126, 98, 17, 0) + poly(8, 26, 72, 98, TAU / 16, L(R, 1.8)) + poly(8, 26, 128, 98, TAU / 16, L(B, 1.8));
      return s + P('M26 98H38M32 92V104', L(R, 3)) + P('M162 98H174', L(B, 3)); } },
    tesla: { fr: 'M8 8H192V96L186 104L192 112V192L186 200L192 208V272H8V208L14 200L8 192V112L14 104L8 96Z', a: u => {
      let s = `<defs>${grad(u, '#c79bff', .55, 0)}</defs><circle cx="100" cy="104" r="104" fill="url(#${u})"/>`;
      s += neon(zig(100, 96, 40, 62, 4, 7), '#c79bff', 1.7) + neon(zig(40, 62, 74, 24, 9, 6), '#c79bff', 1.3) + neon(zig(100, 96, 164, 58, 13, 7), '#c79bff', 1.7) + neon(zig(164, 58, 126, 26, 21, 6), '#c79bff', 1.3) + P(zig(100, 96, 22, 122, 31, 6) + zig(100, 96, 178, 126, 37, 6), L('#e6d5ff', .9, .7));
      s += foe(40, 62, 11, .5) + foe(74, 24, 8, .2) + foe(164, 58, 11, .9) + foe(126, 26, 8, 1.2);
      for (let i = 0; i < 6; i++) s += P(`M${74 - i * 1.5} ${122 + i * 9}H${126 + i * 1.5}`, L('#c79bff', 2, .95 - i * .09));
      return s + P('M84 116H116L122 178H78Z', 'fill="#0d0a14" stroke="#c79bff" stroke-width="1.3" opacity=".85"') + poly(6, 22, 100, 98, 0, 'fill="#0d0a14" stroke="#c79bff" stroke-width="2"') + poly(6, 9, 100, 98, 0, 'fill="#f1e6ff"'); } },
    inferno: { fr: 'M8 8H192V272H8ZM8 150L30 8M192 150L170 8', a: u => {
      let s = `<defs>${grad(u + 'a', '#ff7a26', .8, 0)}${grad(u + 'b', '#ffdc96', .95, 0)}</defs>`;
      for (let i = 0; i < 46; i++) { const q = (i * .618) % 1, p = i / 46, y = 166 - p * 140, w = 8 + p * 74, x = 100 + (q - .5) * 2 * w; s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(13 + p * 26)}" fill="url(#${u}${p < .34 ? 'b' : 'a'})" opacity="${f(.75 - p * .5)}"/>`; }
      for (let i = 0; i < 26; i++) { const p = rnd(i), w = 10 + p * 80; s += poly(4, 1.4 + 3 * (1 - p), 100 + (rnd(i + 40) - .5) * 2 * w, 160 - p * 145, i, `fill="${i % 3 ? '#ffb45e' : '#fff0c8'}" opacity="${f(.95 - p * .5)}"`); }
      s += foe(66, 66, 12, .4, '#ffb45e') + foe(134, 54, 12, 1, '#ffb45e') + foe(104, 34, 9, .1, '#ffb45e');
      return s + P('M78 158H122L112 180H88Z', 'fill="#160d08" stroke="#ff7a3c" stroke-width="2"') + P('M84 166H116', L('#ff7a3c', 1.2)) + poly(6, 10, 100, 180, 0, 'fill="#160d08" stroke="#ff7a3c" stroke-width="2"'); } },
    prism: { fr: 'M8 8H140L192 60V272H60L8 220Z', a: u => {
      let s = `<defs>${grad(u, '#ff6be0', .5, 0)}</defs><circle cx="92" cy="116" r="92" fill="url(#${u})"/>`; const col = ['#ff6be0', '#ffb3ef', '#b98cff'];
      s += neon('M0 150L74 122', '#ffd6f6', 1.8); [[200, 74], [200, 112], [200, 150]].forEach(([x, y], i) => s += neon(`M112 ${112 + i * 7}L${x} ${y}`, col[i], 1.9));
      s += P('M92 54L142 158H42Z', 'fill="#1a0a18" stroke="#ff6be0" stroke-width="2.2"') + P('M92 54L104 140L142 158M104 140L42 158', L('#ffb3ef', 1, .75)) + P('M92 84L118 144H66Z', L('#ff6be0', 1, .5));
      return s + foe(174, 83, 9, .3) + foe(180, 114, 9, .9) + foe(174, 142, 9, .6); } },
    cryo: { fr: 'M8 40L40 8H160L192 40V240L160 272H40L8 240Z', a: u => {
      let s = `<defs>${grad(u, '#9fe8ff', .5, 0)}</defs><circle cx="100" cy="112" r="96" fill="url(#${u})"/>`;
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + .1, r = 128 + rnd(i) * 20, q = 74 + rnd(i + 9) * 22, w = .11 + rnd(i + 5) * .06; s += P(`M${f(100 + C(a - w) * r)} ${f(116 + S(a - w) * r)}L${f(100 + C(a) * q)} ${f(116 + S(a) * q)}L${f(100 + C(a + w) * r)} ${f(116 + S(a + w) * r)}`, `fill="#0c1c24" stroke="#9fe8ff" stroke-width="1" opacity=".75"`); }
      s += poly(6, 52, 100, 112, .52, 'fill="#9fe8ff" fill-opacity=".14" stroke="#dff7ff" stroke-width="2"'); let d = ''; for (let i = 0; i < 6; i++) { const a = .52 + i * TAU / 6; d += `M100 112L${f(100 + C(a) * 52)} ${f(112 + S(a) * 52)}`; for (const e of [-.5, .5]) d += `M${f(100 + C(a) * 30)} ${f(112 + S(a) * 30)}L${f(100 + C(a) * 30 + C(a + e) * 13)} ${f(112 + S(a) * 30 + S(a + e) * 13)}`; }
      return s + P(d, L('#dff7ff', 1.3, .85)) + foe(100, 112, 17, .78, '#e6faff'); } },
    venom: { fr: 'M8 8H192V150L184 166L192 182V272H8V182L16 166L8 150Z', a: u => {
      const c = '#b4f03c', dr = (x, y, k, f) => P(`M${x} ${f_(y - 1.7 * k)}L${f_(x + .8 * k)} ${f_(y - .1 * k)}L${f_(x + .62 * k)} ${f_(y + .7 * k)}L${x} ${f_(y + k)}L${f_(x - .62 * k)} ${f_(y + .7 * k)}L${f_(x - .8 * k)} ${f_(y - .1 * k)}Z`, `fill="${f}" stroke="${c}" stroke-width="2"`);
      let s = `<defs>${grad(u, '#8fc42a', .6, 0)}</defs><circle cx="100" cy="150" r="118" fill="url(#${u})"/>`;
      s += P('M22 150L46 132L78 138L104 126L140 134L176 128L188 150L170 168L128 164L96 172L52 166Z', `fill="#16230a" stroke="${c}" stroke-width="2.2"`);
      for (const [x, y, k] of [[56, 149, 9], [82, 152, 6], [142, 148, 11], [165, 146, 6], [118, 154, 5]]) s += poly(6, k, x, y, 0, `fill="#24380e" stroke="${c}" stroke-width="1.4"`) + poly(6, k * .4, x, y, 0, 'fill="#eaffb0"');
      s += P('M100 96V120M56 132V96M146 128V88', L(c, 1.1, .5)); s += foe(56, 82, 13, .5, '#d6f28a') + foe(146, 74, 13, .9, '#d6f28a') + poly(6, 24, 56, 82, .3, L(c, 1.2, .7)) + poly(6, 24, 146, 74, .1, L(c, 1.2, .7));
      s += neon('M76 80L104 66L126 76', c, 1) + dr(100, 74, 23, '#1c2b0b') + poly(6, 9, 100, 77, 0, 'fill="#eaffb0"') + dr(76, 34, 8, '#1c2b0b') + dr(126, 28, 6, '#1c2b0b');
      return s; } },
    mortar: { fr: 'M8 8H70V14H130V8H192V272H130V266H70V272H8Z', a: u => {
      let s = `<defs>${grad(u, '#ffb84a', .85, 0)}</defs>`; for (let i = 1; i < 10; i++) s += P(`M${i * 20} 8V196M8 ${i * 20}H192`, L('#ffd166', .5, .16));
      s += `<circle cx="146" cy="84" r="46" fill="url(#${u})"/><circle cx="146" cy="84" r="34" ${L('#ffd166', 1.5)}/><circle cx="146" cy="84" r="20" ${L('#fff0c4', 1)}/>` + P('M146 40V66M146 102V128M102 84H128M164 84H190', L('#ffd166', 1.5)) + foe(146, 84, 10, .8);
      s += P('M46 146C54 50 104 34 140 74', 'fill="none" stroke="#ffe9b0" stroke-width="1.6" stroke-dasharray="6 5"') + poly(4, 7, 66, 97, .4, 'fill="#1a1408" stroke="#ffe9b0" stroke-width="1.8"') + poly(4, 6, 98, 61, 1, 'fill="#1a1408" stroke="#ffe9b0" stroke-width="1.6"');
      return s + P('M20 176L32 142L60 150L50 176Z', 'fill="#141008" stroke="#ffd166" stroke-width="2"') + P('M14 178H72', L('#ffd166', 2)) + P('M33 146L58 154', L('#ffd166', 1.2)); } },
    drone: { fr: 'M8 60Q100 -34 192 60V272H8Z', a: u => {
      let s = `<defs>${grad(u, '#6dffb0', .35, 0)}</defs><circle cx="100" cy="196" r="150" fill="url(#${u})"/>`; for (const r of [50, 88, 126]) s += `<circle cx="100" cy="196" r="${r}" ${L('#6dffb0', 1, .3)}/>`;
      const dr = (x, y, k) => neon(`M${x} ${y + k * .5}L${100 + (x - 100) * .45} 190`, '#6dffb0', .8) + P(`M${x} ${y - k}L${x + k * .8} ${y + k * .7}L${x} ${y + k * .28}L${x - k * .8} ${y + k * .7}Z`, 'fill="#08140e" stroke="#6dffb0" stroke-width="2"') + `<circle cx="${x}" cy="${y}" r="${f(k * .13)}" fill="#fff"/>`;
      return s + foe(52, 56, 8, .4) + foe(148, 60, 8, .9) + dr(44, 124, 20) + dr(156, 124, 20) + dr(100, 84, 28); } }
  };
  let uid = 0; const old = LKUI.cardHTML;
  LKUI.cardHTML = c => {
    const w = c.owned !== false && /^c_w/.test(c.id || '') && ART[c.id.slice(3)]; if (!w) return old(c); const k = c.id.slice(3), u = 'wf' + uid++;
    return `<div class="card ${c.rarity} wcard w-${k}"><div class="in"><svg viewBox="0 0 200 280" preserveAspectRatio="none" aria-hidden="true">${w.a(u)}<path class="wfr2" d="${w.fr}"/><path class="wfr" d="${w.fr}"/></svg><b class="nm">${c.name}</b><p>${c.text}<em>Tower ${LK.WP.towerText(k)}</em></p><div class="pips" aria-label="Level ${c.level} of ${c.max}">${Array.from({ length: c.max }, (_, i) => `<i class="${i < c.level ? 'on' : ''}"></i>`).join('')}</div></div></div>`;
  };
})();
