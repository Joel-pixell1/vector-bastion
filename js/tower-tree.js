/* VECTOR BASTION - torenbomen: elke speciale toren kan een eigen skill tree krijgen. Laden na tower-traits.js, voor de torens. Scherm in tower-tree-ui.js.
   Een boom is data plus effecten:
     OP.TREE[toren] = {col, size:[390,h], core:[x,y], note, nodes:[{id, n, d, x, y, from:[ids, leeg = aan de toren], max, g: teken (24x24 pad), v: l => tekst}]}
     de toren zelf leest in zijn step en tekening OP.tl(r,id): het niveau van die stap (0 = niet).
   Punten: een per boomniveau van die toren. Het niveau groeit door met die toren waves te halen, zonder eind. Terugzetten kost niets.
   Opslag: S.op.tt = {toren: {xp, n: {id: niveau}}}. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP;
const K={need:[30,8],tier:.25,half:.5,perMark:2};   /* niveau l kost need[0]+need[1]*l waves; hogere arena telt meer; ver onder je beste wave telt half; per mark die je al had begin je zoveel niveaus hoger */
const T=OP.TREE={};
const cost=l=>K.need[0]+K.need[1]*l,total=l=>K.need[0]*l+K.need[1]*l*(l+1)/2;
const st=t=>{const o=G.S.op,a=o.tt||(o.tt={});return a[t]||(a[t]={xp:total(OP.marks('t',t)*K.perMark),n:{}});};
const level=t=>{let x=st(t).xp,l=0;while(x>=cost(l+1)){x-=cost(l+1);l++;}return {l,x,n:cost(l+1)};};
const spent=t=>{const n=st(t).n,q=T[t];let s=0;for(const v of q.nodes)s+=n[v.id]|0;return s;};
const node=(t,id)=>T[t].nodes.find(v=>v.id===id);
const lv=(t,id)=>st(t).n[id]|0,open=(t,v)=>!v.from.length||v.from.some(f=>lv(t,f)>0);
const points=t=>level(t).l-spent(t),can=(t,id)=>{const v=node(t,id);return !!v&&open(t,v)&&lv(t,id)<v.max&&points(t)>0;};
OP.tree={K,st,level,spent,points,lv,node,open,can,total,
  buy(t,id){if(!can(t,id))return false;st(t).n[id]=lv(t,id)+1;return true;},
  reset(t){st(t).n={};}};
OP.tl=(r,id)=>{if(r.trial||!r.op)return 0;if(r.op.tt)return r.op.tt[id]|0;const a=G.S.op&&G.S.op.tt,q=a&&a[r.op.t];return q?q.n[id]|0:0;};
{const f=G.onWave;G.onWave=function(r,w){const o=f(r,w);const t=!r.trial&&r.op&&r.op.t;if(t&&T[t]){const s=st(t),a=level(t).l;s.xp+=(1+K.tier*(r.tier-1))*(w<(G.S.best[r.tier]||0)/2?K.half:1);const b=level(t).l;if(b>a)G.emit('treelv',{t,l:b});}return o;};}
if(typeof module!=='undefined'&&module.exports)module.exports=OP.tree;
})(typeof window!=='undefined'?window:globalThis);
