/* Skill tree renderer: pan, zoom, hover, select, search. It only draws; the game owns levels and costs.
   const view = new LKUI.TreeView(canvas, { nodes, branches, onSelect, onHover, canBuy });
   node   = { id, x, y, kind: 'core'|'small'|'major'|'keystone', branch, icon, name, links: [id], level, max }
   onHover(node | null, x, y)   x, y = the node's centre in canvas pixels; show the explanation there. The tree itself draws no text except branch names.
   Owned paths carry a slow pulse of light: the view redraws itself at 30 fps while it is on screen, not with prefers-reduced-motion.
   branch = { id: { name, color, angle } }         angle in degrees, used for the branch name and glow
   LKUI.treeFromData(D.TREES.nova, levels) builds both from data.js. */
window.LKUI = window.LKUI || {};
(() => {
  const TAU = Math.PI * 2, SIZE = { core: 46, small: 19, major: 27, keystone: 37, step: 34 };
  /* Turns one tree from D.TREES into nodes and branches for TreeView. levels = { nodeId: level } */
  LKUI.treeFromData = (tree, levels = {}, spread = 1.15) => {
    const soft = h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * .82 + [22, 26, 34][(i - 1) / 2]).toString(16).padStart(2, '0')).join('');   // calmer than the raw data colour
    const iconOf = e => window.LK?.D?.EFF[e]?.as || e;             // rules borrow the icon of the stat they belong to
    const branches = {}, S = tree.specs; S.forEach((b, i) => branches[b.id] = { name: b.n, color: soft(b.col), angle: -90 + i * 360 / S.length });
    const nodes = [{ id: 'kern', x: 0, y: 0, kind: 'core', name: 'Core', icon: 'battle', links: [], level: 1, max: 1 }];
    for (const n of tree.nodes) nodes.push({ id: n.id, x: n.x * spread, y: n.y * spread, branch: S[n.b].id, kind: n.step ? 'step' : n.k ? 'keystone' : n.big || n.max > 1e6 || (!n.extra && n.dep % 3 === 1) ? 'major' : 'small', icon: LKUI.iconFor(iconOf(Object.keys(n.eff)[0])), own: n.bridge ? soft(n.col) : '', name: n.n, links: n.nolink ? [] : n.par.length ? n.par : ['kern'], level: levels[n.id] || 0, max: n.max, src: n });
    return { nodes, branches };
  };
  class TreeView {
    constructor(canvas, o) {
      Object.assign(this, { c: canvas, g: canvas.getContext('2d'), z: .8, x: 0, y: 0, hits: null, sel: null, hov: null, canBuy: () => true, isOpen: null, onSelect() {}, onHover() {} }, o);
      this.setNodes(o.nodes); this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas);
      const P = new Map(); let moved = 0, pinch = 0;
      const pos = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); P.set(e.pointerId, pos(e)); moved = 0; pinch = 0; this.anim = null; });
      canvas.addEventListener('pointermove', e => {
        const p = pos(e), o = P.get(e.pointerId);
        if (!o) { const n = this.at(...p); if (n !== this.hov) { this.hov = n; this.tell(); canvas.style.cursor = n ? 'pointer' : 'grab'; this.paint(); } return; }
        if (this.hov && moved > 4) { this.hov = null; this.tell(); }
        if (P.size === 1) { this.x -= (p[0] - o[0]) / this.z; this.y -= (p[1] - o[1]) / this.z; }
        moved += Math.abs(p[0] - o[0]) + Math.abs(p[1] - o[1]); P.set(e.pointerId, p);
        if (P.size === 2) { const [a, b] = [...P.values()], D = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.zoom(D / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = D; }
        this.clamp(); this.paint();
      });
      const up = e => { if (P.delete(e.pointerId) && moved < 6 && e.type === 'pointerup') { const n = this.at(...pos(e)); this.select(n && n.kind !== 'core' ? n.id : null); } };
      canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
      canvas.addEventListener('pointerleave', () => { if (this.hov) { this.hov = null; this.tell(); this.paint(); } });
      canvas.addEventListener('wheel', e => { e.preventDefault(); this.anim = null; this.hov = null; this.tell(); this.zoom(Math.exp(-e.deltaY * (e.deltaMode ? .04 : .0014)), ...pos(e)); }, { passive: false });
      canvas.addEventListener('keydown', e => {
        const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (k) { e.preventDefault(); this.step(...k); } else if (e.key === '+' || e.key === '=') this.zoom(1.25); else if (e.key === '-') this.zoom(.8); else if (e.key === '0') this.fit();
      });
      this.resize();
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { let last = 0; const f = t => { if (t - last > 32 && canvas.offsetParent) { last = t; this.t = t / 1000; if (!this.q) this.draw(); } requestAnimationFrame(f); }; requestAnimationFrame(f); }
    }
    tell() { const n = this.hov; n ? this.onHover(n, (n.x - this.x) * this.z + this.w / 2, (n.y - this.y) * this.z + this.h / 2, SIZE[n.kind] * this.z) : this.onHover(null); }
    setNodes(nodes) {
      this.nodes = nodes; this.by = new Map(nodes.map(n => [n.id, n])); this.adj = new Map(nodes.map(n => [n.id, new Set()])); this.edges = [];
      for (const n of nodes) for (const l of n.links || []) { const m = this.by.get(l); if (m && !this.adj.get(n.id).has(l)) { this.adj.get(n.id).add(l); this.adj.get(l).add(n.id); this.edges.push([m, n]); } }
      this.R = Math.max(...nodes.map(n => Math.hypot(n.x, n.y))) + 90;
    }
    state(n) { return n.level >= n.max ? 'max' : n.level > 0 ? 'owned' : this.isOpen ? (this.isOpen(n) ? 'open' : 'locked') : n.kind === 'core' || [...this.adj.get(n.id)].some(i => this.by.get(i).level > 0) ? 'open' : 'locked'; }
    resize() { const d = Math.min(2, devicePixelRatio || 1), w = this.c.clientWidth, h = this.c.clientHeight; if (!w || !h) return; const first = !this.w; Object.assign(this, { w, h, d }); this.c.width = w * d; this.c.height = h * d; if (first) this.home(); this.paint(); }
    home() { this.x = this.y = 0; this.z = Math.max(.42, Math.min(1, Math.min(this.w, this.h) / 1050)); this.paint(); }
    fit() { this.go(0, 0, this.full()); }
    full() { return (Math.min(this.w - 120, this.h) / 2 - 44) / (this.R * 1.085); }
    clamp() { this.x = Math.max(-this.R, Math.min(this.R, this.x)); this.y = Math.max(-this.R, Math.min(this.R, this.y)); }
    zoom(f, px = this.w / 2, py = this.h / 2) { const z = Math.max(Math.min(.25, this.full()), Math.min(2, this.z * f)), wx = this.x + (px - this.w / 2) / this.z, wy = this.y + (py - this.h / 2) / this.z; this.z = z; this.x = wx - (px - this.w / 2) / z; this.y = wy - (py - this.h / 2) / z; this.clamp(); this.paint(); }
    go(x, y, z = this.z) { const s = [this.x, this.y, this.z], t0 = performance.now(), id = this.anim = {}; const f = t => { if (this.anim !== id) return; const k = Math.min(1, (t - t0) / 380), e = 1 - (1 - k) ** 3; this.x = s[0] + (x - s[0]) * e; this.y = s[1] + (y - s[1]) * e; this.z = s[2] + (z - s[2]) * e; this.paint(); k < 1 && requestAnimationFrame(f); }; requestAnimationFrame(f); }
    select(id, center) { this.sel = this.by.get(id) || null; if (center && this.sel) this.go(this.sel.x, this.sel.y, Math.max(this.z, .85)); this.onSelect(this.sel); this.paint(); }
    step(dx, dy) { const s = this.sel || this.nodes[0]; let best, b = 1e9; for (const n of this.nodes) { const X = n.x - s.x, Y = n.y - s.y, D = Math.hypot(X, Y), c = (X * dx + Y * dy) / (D || 1); if (n.kind !== 'core' && D && c > .6 && D / c < b) { b = D / c; best = n; } } if (best) this.select(best.id, true); }
    search(q) { q = q.trim().toLowerCase(); this.hits = q ? new Set(this.nodes.filter(n => (n.name + ' ' + (n.desc || '')).toLowerCase().includes(q)).map(n => n.id)) : null; this.paint(); return this.hits ? [...this.hits] : []; }
    at(px, py) { const x = this.x + (px - this.w / 2) / this.z, y = this.y + (py - this.h / 2) / this.z; let best = null, b = 1e9; for (const n of this.nodes) { const D = Math.hypot(n.x - x, n.y - y), r = Math.max(SIZE[n.kind] + 5, 13 / this.z); if (D < r && D < b) { b = D; best = n; } } return best; }
    paint() { if (this.q) return; this.q = requestAnimationFrame(() => { this.q = 0; this.draw(); }); }
    shape(n, r) {
      const g = this.g; g.beginPath();
      if (n.kind === 'keystone') for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + TAU / 16; g[i ? 'lineTo' : 'moveTo'](n.x + Math.cos(a) * r, n.y + Math.sin(a) * r); }
      else if (n.kind === 'major') { const k = r * 1.12; g.moveTo(n.x, n.y - k); g.lineTo(n.x + k, n.y); g.lineTo(n.x, n.y + k); g.lineTo(n.x - k, n.y); }
      else if (n.kind === 'step') g.arc(n.x, n.y, r, 0, TAU);
      else if (n.kind === 'core') for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + TAU / 12; g[i ? 'lineTo' : 'moveTo'](n.x + Math.cos(a) * r, n.y + Math.sin(a) * r); }
      else { const k = r * .94; g.roundRect(n.x - k, n.y - k, k * 2, k * 2, r * .16); }
      g.closePath();
    }
    // soft round light, drawn once per colour
    halo(c) { const M = this.halos || (this.halos = new Map()); let s = M.get(c); if (!s) { s = document.createElement('canvas'); s.width = s.height = 128; const g = s.getContext('2d'), G = g.createRadialGradient(64, 64, 0, 64, 64, 64); G.addColorStop(0, c + '90'); G.addColorStop(.35, c + '38'); G.addColorStop(1, c + '00'); g.fillStyle = G; g.fillRect(0, 0, 128, 128); M.set(c, s); } return s; }
    ngon(k, r, a0) { const g = this.g; g.beginPath(); for (let i = 0; i < k; i++) { const a = a0 + i / k * TAU; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }
    draw() {
      const { g, w, h, d, z } = this, T = this.t || 0; if (!w) return;
      const B = Object.values(this.branches), K = B.length < 5 ? B.length * 2 : B.length, col = n => n.kind === 'core' ? '#62c9f2' : n.own || this.branches[n.branch].color;
      g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.fillStyle = '#06070b'; g.fillRect(0, 0, w, h);
      // far layer: small squares that move slower than the tree
      if (!this.dust) { let s = 7; const q = () => (s = s * 16807 % 2147483647) / 2147483647; this.dust = Array.from({ length: 170 }, () => [q(), q(), .6 + q() * 1.4, .1 + q() * .3, q()]); }
      g.fillStyle = '#9fb6d6'; for (const [x, y, s, a, f] of this.dust) { const D = .1 + f * .2, X = ((x * w - this.x * z * D) % w + w) % w, Y = ((y * h - this.y * z * D) % h + h) % h; g.globalAlpha = a * (.75 + .25 * Math.sin(T * .7 + f * 40)); g.fillRect(X, Y, s, s); }
      g.globalAlpha = 1; g.translate(w / 2, h / 2); g.scale(z, z); g.translate(-this.x, -this.y);
      // coloured light behind each branch, stronger where the player has invested
      const lit = {}; for (const n of this.nodes) if (n.level && n.branch) { const l = lit[n.branch] || (lit[n.branch] = [0, 0]); l[0]++; l[1] = Math.max(l[1], Math.hypot(n.x, n.y)); }
      g.globalCompositeOperation = 'lighter';
      for (const id in this.branches) { const b = this.branches[id], a = b.angle * Math.PI / 180, l = lit[id], r = Math.max(420, (l ? l[1] : 0) * 1.1), q = r * .55; g.globalAlpha = l ? .2 : .1; g.drawImage(this.halo(b.color), Math.cos(a) * q - r, Math.sin(a) * q - r, r * 2, r * 2); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      g.lineJoin = 'miter'; g.lineWidth = 1 / z; const a0 = B[0].angle * Math.PI / 180;   // polygon rings with a corner on every branch
      for (let r = 240, i = 0; r < this.R * 1.03; r += 240, i++) { g.strokeStyle = `rgba(150,180,220,${i % 2 ? .05 : .09})`; this.ngon(K, r, a0); g.stroke(); }
      g.strokeStyle = 'rgba(150,180,220,.22)'; this.ngon(K, this.R * 1.06, a0); g.stroke(); g.strokeStyle = 'rgba(150,180,220,.1)'; this.ngon(K, this.R * 1.085, a0); g.stroke();
      const st = new Map(this.nodes.map(n => [n.id, this.state(n)])), focus = this.hov || this.sel;
      const X0 = this.x - w / 2 / z - 60, X1 = this.x + w / 2 / z + 60, Y0 = this.y - h / 2 / z - 60, Y1 = this.y + h / 2 / z + 60, vis = n => n.x > X0 && n.x < X1 && n.y > Y0 && n.y < Y1;
      g.lineCap = 'round'; const live = [], k = Math.max(1, .75 / z);          // k keeps thin lines visible when zoomed out
      for (const e of this.edges) {
        const [a, b] = e; if (!vis(a) && !vis(b)) continue;
        const both = a.level > 0 && b.level > 0, one = a.level > 0 || b.level > 0, c = col(b);
        if (both) live.push(e); g.globalAlpha = this.hits ? .25 : 1;
        g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y);
        if (both) { g.strokeStyle = c + '1c'; g.lineWidth = 16; g.stroke(); g.strokeStyle = c + '40'; g.lineWidth = 7; g.stroke(); g.strokeStyle = c; g.lineWidth = 2.2 * k; g.stroke(); }
        else { const near = focus && (a === focus || b === focus); g.strokeStyle = near ? '#c9d4e6' : one ? c + '99' : c + '4a'; g.lineWidth = (one || near ? 1.6 : 1.1) * k; g.stroke(); }
      }
      if (this.t && !this.hits) { g.globalCompositeOperation = 'lighter'; live.forEach(([a, b], i) => { const q = (T * .22 + (i * .618) % 1) % 1.9; if (q > 1) return; const x = a.x + (b.x - a.x) * q, y = a.y + (b.y - a.y) * q; g.globalAlpha = Math.sin(q * Math.PI); g.drawImage(this.halo(col(b)), x - 17, y - 17, 34, 34); g.fillStyle = '#fff'; g.fillRect(x - 1.6, y - 1.6, 3.2, 3.2); }); g.globalCompositeOperation = 'source-over'; }
      for (const n of this.nodes) {
        if (!vis(n)) continue;
        const s = st.get(n.id), c = col(n), mark = n === this.sel || n === this.hov || this.hits?.has(n.id), shut = s === 'locked' && !mark, own = s === 'owned' || s === 'max', buy = s === 'open' && this.canBuy(n), r = SIZE[n.kind];
        g.globalAlpha = this.hits && !this.hits.has(n.id) ? .18 : 1;
        if (n.kind === 'core') { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(this.halo(c), n.x - 150, n.y - 150, 300, 300); g.restore(); if (LKUI.drawTower) LKUI.drawTower(g, n.x, n.y, r * 1.15, T * .6); continue; }
        if (shut) {                                                       // not reachable yet: only a small outline, so the shape of the tree stays readable
          const q = n.kind === 'keystone' || n.kind === 'step' ? r * .62 : n.kind === 'major' ? r * .5 : r * .36; this.shape(n, q); g.fillStyle = '#06070b'; g.fill(); g.lineWidth = 1.3 * k; g.strokeStyle = c + '9a'; g.stroke(); continue;
        }
        if (own || buy || mark) { const q = r * (own ? 2.7 : 2.2) * (buy ? 1 + .1 * Math.sin(T * 2.4 + n.x) : 1), A = g.globalAlpha; g.globalCompositeOperation = 'lighter'; g.globalAlpha = A * (own ? .75 : .6); g.drawImage(this.halo(c), n.x - q, n.y - q, q * 2, q * 2); g.globalAlpha = A; g.globalCompositeOperation = 'source-over'; }
        this.shape(n, r); g.fillStyle = '#090b11'; g.fill(); if (own) { g.fillStyle = c + '40'; g.fill(); }
        g.lineWidth = (own ? 2.2 : 1.5) * k; g.strokeStyle = own || buy ? c : c + '90'; g.stroke();
        if (n.kind === 'step' && !own) { this.shape(n, r * 1.24); g.lineWidth = 1.4 * k; g.strokeStyle = c + (buy ? 'cc' : '80'); g.stroke(); }
        if (own && n.kind !== 'small') { this.shape(n, r * 1.24); g.lineWidth = 1 * k; g.strokeStyle = c + '66'; g.stroke(); }
        if (mark) { this.shape(n, r * 1.24 + 5); g.lineWidth = 1.6 * k; g.strokeStyle = '#f0f4fa'; g.stroke(); }
        if (z > .42) LKUI.drawIcon(g, n.icon, n.x, n.y, r * (n.kind === 'major' ? 1 : 1.12), own ? '#fff' : buy ? '#dfe6f0' : '#8d95a8', '');
        if (n.level && n.level < n.max && z > .5) { const W = r * 1.88, X = n.x - W / 2, Y = n.y + r * (n.kind === 'major' ? 1.24 : 1) + 6; g.fillStyle = '#232936'; g.fillRect(X, Y, W, 2.5); g.fillStyle = c; g.fillRect(X, Y, W * Math.min(1, n.level / (n.max > 1e6 ? 100 : n.max)), 2.5); }   // progress
      }
      g.globalAlpha = 1; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#c9d0dd';           // branch names, outside the outer ring or beside the branch
      if (z < .62) for (const b of B) { const a = b.angle * Math.PI / 180, f = 15 / z, q = this.R * 1.085 + 22 / z; g.font = `550 ${f}px "Saira",sans-serif`; g.textAlign = Math.cos(a) > .2 ? 'left' : Math.cos(a) < -.2 ? 'right' : 'center'; g.fillText(b.name, Math.cos(a) * q, Math.sin(a) * q); }
      g.textBaseline = 'alphabetic';
    }
  }
  LKUI.TreeView = TreeView;
})();
