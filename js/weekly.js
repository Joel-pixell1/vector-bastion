/* VECTOR BASTION - de wekelijkse operatie. Laden na mastery.js. Alleen regels; beeld in operations-ui.js.
   Weekly Operation: elke week een vaste toren, modus en gebied met een extra regel. Ook wat je zelf nog niet hebt, dus je kunt het alvast proberen.
   Drie doelen, gemeten naar je eigen beste wave; gehaald is meteen uitbetaald. Een week overslaan kost niets. Opslag: S.op.wk = {d: week, g: doelen, n: beste, c: gehaald}, S.op.k = 1 als hij gekozen is. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,OP=LK.OP,EL=LK.EL,WK=LK.WK={};
const DAY=864e5,hash=(w,s)=>{const v=Math.sin(w*91.7+s*271.3)*43758.5453;return v-Math.floor(v);};
const K=WK.K={goal:[.3,.55,.8],min:[10,20,30],pay:[{gems:10},{packs:1},{packs:2,gems:15}]};
WK.RULE={
 glass:{n:'Glass Core',d:'Double damage, but 60% less health.',mod:{dmg:2,hp:.4}},
 heavy:{n:'Heavy Metal',d:'Enemies have 50% more health and move 25% slower.',mod:{eHp:1.5,eSpd:.75}},
 rich:{n:'Rich Field',d:'Double cash, but enemies hit 50% harder.',mod:{cash:2,eAtk:1.5}},
 elite:{n:'Elite Guard',d:'Elites appear four times as often.',mod:{}},
 rush:{n:'Overclocked',d:'Attack speed +40%, but enemies move 30% faster.',mod:{aspd:1.4,eSpd:1.3}},
 burst:{n:'Short Fuse',d:'Damage +25%, but enemies hit 30% harder.',mod:{dmg:1.25,eAtk:1.3}}
};
/* de week begint op maandag, op de klok van de speler */
WK.no=()=>{const d=new Date(G.now()),m=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());return Math.floor((m/DAY+3)/7);};
WK.left=()=>{const d=new Date(G.now()),q=(d.getDay()+6)%7;return Math.max(0,(new Date(d.getFullYear(),d.getMonth(),d.getDate()+7-q)-d)/1000);};
WK.of=w=>{const p=(o,s,no)=>{const l=Object.keys(o).filter(k=>k!==no);return l[Math.floor(hash(w,s)*l.length)];};return {t:p(OP.T,1,'bastion'),m:p(OP.M,2,'std'),a:p(OP.A,3,'grid'),u:p(WK.RULE,4)};};
WK.now=()=>{const o=G.S.op,w=WK.no();if(!o.wk||o.wk.d!==w&&!(o.wk.d>w&&o.wk.d-w<30)){const b=Math.min(400,(G.S.best||{})[G.S.tier]||0);o.wk={d:w,g:K.goal.map((q,i)=>Math.max(K.min[i],Math.round(b*q/5)*5)),n:0,c:0};}return o.wk;};
WK.on=()=>!!(G.S.op&&G.S.op.k)&&OP.has();
WK.choose=v=>{G.S.op.k=v?1:0;};
WK.is=(r,u)=>!!(r&&r.op&&r.op.u&&(!u||r.op.u===u));

/* ---------- HAAKJES ---------- */
{const f=OP.pick;OP.pick=()=>{if(!WK.on())return f();const w=WK.of(WK.now().d);return {...f(),t:w.t,m:w.m,a:w.a,u:w.u,wk:WK.now().d};};}
{const f=OP.title;OP.title=r=>r.op&&r.op.u?'Weekly Operation':f(r);}
{const f=G.mods;G.mods=function(run){const M=f(run);if(run&&run.op&&run.op.u){const m=(WK.RULE[run.op.u]||{}).mod;for(const k in m||{})if(k in M)M[k]*=m[k];}return M;};}
{const f=G.snap;G.snap=r=>{const o=f(r);if(o.op){if(r.op.u){o.op.u=r.op.u;o.op.wk=r.op.wk;}if(r.op.v)o.op.v=r.op.v;if(r.op.f)o.op.f=r.op.f;}return o;};}
{const f=G.resume;G.resume=o=>{const q=o.op||{};WK.back={...(WK.RULE[q.u]?{u:q.u,wk:q.wk}:{}),...(q.f===1||q.f===2?{f:q.f}:{}),...(q.v&&WK.route?{v:WK.route(q.v)}:{})};try{const r=f(o);if(r)r.dirty=true;return r;}finally{WK.back=null;}};}
/* operations.js zet r.op bij de eerste berekening; bij hervatten komen de extra velden er hier bij, voor er iets mee gerekend is */
{const d=Object.getOwnPropertyDescriptor(OP,'force');let v=d&&d.value;Object.defineProperty(OP,'force',{get:()=>v&&WK.back?{...v,...WK.back}:v,set:x=>{v=x;}});}
{const p0=EL.K.p,m0=EL.K.max,f=G.newRun;const set=r=>{const u=WK.is(r,'elite');EL.K.p=u?p0*4:p0;EL.K.max=u?4:m0;};G.newRun=function(...a){const r=f(...a);set(r);return r;};}
/* doelen van de week */
{const f=G.onWave;G.onWave=function(r,w){const o=f(r,w);if(!r.trial&&r.op&&r.op.u){const q=WK.now();if(q.d===r.op.wk){if(w>q.n)q.n=w;while(q.c<K.goal.length&&q.n>=q.g[q.c]){const p=K.pay[q.c++],S=G.S;S.gems+=p.gems||0;S.packs+=p.packs||0;G.emit('weekly',{n:q.c,p});}}}return o;};}
if(typeof module!=='undefined'&&module.exports)module.exports=WK;
})(typeof window!=='undefined'?window:globalThis);
