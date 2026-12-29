
(() => {
  const { G } = LK, SHOW = 2800, REST = 12000, MAX = 60, LOW = 20, line = []; let cur = null, until = 0;
  const off = () => LK.quiet || LK.botting || !G.S, live = () => LK.ui && !document.hidden && document.getElementById('modal').hidden;
  LKUI.hush = q => {
    if (off() || !q.t) return; const S = G.S, l = Array.isArray(S.nl) ? S.nl : (S.nl = []), k = q.key || q.t, i = l.findIndex(o => (o.k || o.t) === k), old = i < 0 ? null : l.splice(i, 1)[0];
    const z = q.low ? 1 : undefined;
    l.unshift({ i: q.i, t: q.t, s: q.s || old && old.t === q.t && old.s || '', c: q.c, f: q.foe, k: q.key, n: (old ? old.n || 1 : 0) + 1, w: G.run && !G.run.over ? G.run.wave : 0, z });
    if (z) { let n = 0; for (let j = 0; j < l.length; j++) if (l[j].z && ++n > LOW) { l.splice(j, 1); break; } } else S.nu = 1; if (l.length > MAX) l.length = MAX; };
  LKUI.loud = q => { if (off()) return; LKUI.hush(q);
    const k = q.key || q.t, i = line.findIndex(o => o.k === k), o = { k, say: q.say || [q.t], c: q.c || 'var(--lamp)' }; if (i >= 0) { o.say = o.say.concat(line[i].say.slice(1)).slice(0, 4); line[i] = o; } else line.push(o); if (line.length > 6) line.shift(); };
  LKUI.saying = () => { const t = performance.now();
    if (cur) { const i = Math.floor((t - cur.at) / SHOW); if (i < cur.say.length && live()) return { t: cur.say[i], c: cur.c }; cur = null; until = t + REST; }
    if (line.length && t >= until && live()) { cur = line.shift(); cur.at = t; return { t: cur.say[0], c: cur.c }; } return null; };
  LKUI.note = { at: () => null };   /* er staan geen teksten meer op het veld; swipe- en taptests vragen hierom */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), F = n => G.fmt(n);
  LKUI.msgBtn = () => `<button class="btn quiet msgb" data-act="msgs">${LKUI.icon('message')}<span>Messages</span></button>`;
  LKUI.messages = () => { const l = Array.isArray(G.S.nl) ? G.S.nl : []; G.S.nu = 0;
    LKUI.modal(`<h2>Messages</h2>${l.length ? `<div class="msgs">${l.map(q => `<div style="--c:${esc(q.c || 'var(--lamp)')}">${q.f ? `<canvas data-mfoe="${esc(q.f)}"></canvas>` : LKUI.icon(q.i || 'message')}<span><b>${esc(q.t)}</b>${q.s ? `<small>${esc(q.s)}</small>` : ''}</span><em>${q.n > 1 ? `${F(q.n)}x` : ''}${q.w ? `<i>Wave ${F(q.w)}</i>` : ''}</em></div>`).join('')}</div>` : '<p>Nothing yet. News from your battles is kept here.</p>'}<div class="acts"><button class="btn go" data-act="close">Close</button></div>`, { w: 620 });
    for (const c of document.querySelectorAll('[data-mfoe]')) if (LKUI.foePic) LKUI.foePic(c, c.dataset.mfoe); };
})();
