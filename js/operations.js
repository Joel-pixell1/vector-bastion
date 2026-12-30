/* VECTOR BASTION - Loadout: voor elk gevecht kies je een gebied en (in towers.js) een toren.
   Laden na enemy-index.js, zodat G.onKill hier als laatste komt. Alleen regels; het veld staat in operations-draw.js, het keuzescherm in operations-ui.js.
   Een gevecht onthoudt zijn keuze in r.op = {m, a, t, f}; die gaat mee in de opslag (G.snap), dus halverwege wisselen kan niet. m is altijd std: de andere modi zijn er op 30 december uitgehaald.
   Opslag: S.op = {a, t = keuze voor het volgende gevecht, rec: {soort.id: diepste wave}, f: vorm per toren, to: torens die nog met marks verdiend zijn} */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,X=BT.x,TAU=Math.PI*2,OP=LK.OP={fx:[]};
const K=OP.K={lv:11,TIER:100,           /* vanaf level 11; een hogere tier telt als 100 waves voor de marks */
  mark:{dmg:.02,hp:.02,coins:.01},      /* vaste bonus per mark */
  full:20,rest:.5,                      /* na zoveel marks telt elke volgende voor de helft: overal kort spelen mag je niet meteen drie keer zo rijk maken */
  foe:{w:15,p:.16}};                    /* eigen vijand van een gebied: vanaf deze wave, en dit deel van de bijzondere vijanden */

/* ---------- MODI ---------- lv = level waarop hij opengaat, coin = coins maal, mod = effecten op het gevecht */
OP.M={
 std:{n:'Standard',lv:1,c:'#62c9f2',i:'battle',d:'The normal battle. Your tier goes up here.',s:'Tier progress'}
};
/* ---------- GEBIEDEN ---------- foe = vijand die alleen hier komt */
OP.A={
 grid:{n:'Open Grid',lv:1,c:'#62c9f2',d:'Enemies come from every direction.',s:'All directions'},
 frost:{n:'Glacier',lv:14,c:'#9fe8ff',d:'A floor of ice. Tiles freeze over and slow the enemies on them, but they come off with a shell that absorbs two hits.',s:'Freezing floor',coin:1,foe:'icebound',mod:{eAtk:1.1}}
};
OP.T={bastion:{n:'Bastion',lv:1,c:'#62c9f2',d:'Your normal tower.',s:'Balanced'}};      /* towers.js vult aan */
const SETS=OP.SETS={m:OP.M,a:OP.A,t:OP.T},DEF=OP.DEF={m:'std',a:'grid',t:'bastion'};
for(const k in SETS)for(const id in SETS[k])SETS[k][id].id=id;

/* ---------- KEUZE EN OPSLAG ---------- */
{const f=G.fresh;G.fresh=()=>{const S=f();S.op={...DEF,rec:{},best:{}};return S;};}
{const f=G.clean;G.clean=()=>{f();const o=G.S.op=Object.assign({...DEF,rec:{},best:{}},G.S.op);for(const k in DEF)if(!SETS[k][o[k]])o[k]=DEF[k];};}
const st=()=>G.S.op||(G.S.op={...DEF,rec:{},best:{}});
OP.has=()=>G.S.lv>=K.lv;
OP.open=(k,id)=>{const q=SETS[k][id];return !!q&&(id===DEF[k]||(q.marks?OP.has()&&OP.total()>=q.marks:G.reach?G.reach(q.lv,q.lv0):G.S.lv>=q.lv));};
OP.set=(k,id)=>{if(!OP.open(k,id))return false;st()[k]=id;return true;};
OP.pick=()=>{const o=st(),r={};for(const k in DEF)r[k]=OP.open(k,o[k])?o[k]:DEF[k];return r;};
OP.is=(r,k,id)=>!!(r&&r.op&&r.op[k]===id);
OP.title=r=>{const o=r.op;return !o?'':[o.m!=='std'&&OP.M[o.m].n,(LK.AN?o.a!==LK.AN.area(r.tier):o.a!=='grid')&&OP.A[o.a].n,o.t!=='bastion'&&OP.T[o.t].n].filter(Boolean).join(' \u00b7 ');};

/* ---------- MARKS ---------- diepte = wave + 100 per hogere tier. Elke modus, elk gebied en elke toren heeft een eigen reeks */
const M0=[25,50,75,100,150,200,250,300,400,500,650,800,1000];
OP.goal=i=>i<M0.length?M0[i]:1000+250*(i-M0.length+1);
OP.marks=(k,id)=>{if(id===DEF[k])return 0;const d=(st().rec||{})[k+'.'+id]||0;let i=0;while(d>=OP.goal(i))i++;return i;};
OP.GONE=[['m','garrison'],['m','rover'],['m','deflect'],['m','shuffle'],['a','yard'],['a','bay'],...['onslaught','bossrush','draft','attrition','blitz','fission','countdown','momentum','collapse','assault','perimeter','voyage','pact'].map(m=>['m',m]),...['cross','reactor','storm','dark','wells','lens','gate','rail','power','table','rampart'].map(a=>['a',a])];     /* modi en gebieden die eruit zijn: hun marks blijven tellen */
OP.total=()=>{let n=0;for(const [k,id] of OP.GONE)n+=OP.marks(k,id);for(const k in SETS)for(const id in SETS[k])n+=OP.marks(k,id);return n;};
OP.power=n=>Math.min(n,K.full)+Math.max(0,n-K.full)*K.rest;
OP.depth=(r,w)=>w+K.TIER*(r.tier-1);
{const f=G.onWave;G.onWave=function(r,w){
  const o=f(r,w);if(r.trial||!r.op)return o;const s=st();
  const d=OP.depth(r,w);let up=0;
  for(const k in DEF){const id=r.op[k];if(id===DEF[k]||k==='a')continue;      /* gebieden zijn arena's: hun oude marks tellen, nieuwe komen er niet bij */const q=k+'.'+id,a=OP.marks(k,id);if(d>(s.rec[q]||0))s.rec[q]=d;const b=OP.marks(k,id);if(b>a){up=1;{const t=OP.total();G.emit('mark',{k,id,n:b,add:b-a,p:OP.power(t)-OP.power(t-b+a)});}}}
  if(up)G.recalc();return o;};}
{const f=G.opens;G.opens=l=>f(l).concat(...[['t','tower']].map(([k,t])=>Object.values(SETS[k]).filter(q=>q.lv===l&&l>1&&l!==K.lv).map(q=>({n:q.n+' '+t,d:q.d+' Choose it on the home screen, under Loadout.',id:k+'.'+q.id,i:q.i||'range'}))));}

/* ---------- EFFECTEN ---------- */
{const f=G.mods;G.mods=function(run){
  const M=f(run),n=G.S.op?OP.power(OP.total()):0;if(n)for(const k in K.mark)M[k]*=1+K.mark[k]*n;
  if(run&&!run.trial){if(!run.op)run.op={...(OP.force||OP.pick(run))};
    for(const k in DEF){const q=SETS[k][run.op[k]];if(!q)continue;if(q.coin)M.coins*=q.coin;for(const e in q.mod||{})M[e]*=q.mod[e];}}
  return M;};}
{const f=G.stats;G.stats=function(run){const s=f(run),o=run&&run.op;if(!o)return s;
  const t=OP.T[o.t];if(t&&t.stats)t.stats(s,run);return s;};}
{const f=G.snap;G.snap=r=>{const o=f(r);if(r.op)o.op={m:r.op.m,a:r.op.a,t:r.op.t,f:r.op.f,x:OP.keep?OP.keep(r):undefined};return o;};}
{const f=G.resume;G.resume=o=>{const q=o.op;OP.force=q?{m:DEF.m,a:OP.A[q.a]?q.a:DEF.a,t:OP.T[q.t]?q.t:DEF.t,...(OP.T[q.t]&&(q.f===1||q.f===2)?{f:q.f}:{})}:{...DEF};let r;try{r=f(o);}finally{OP.force=null;}if(q&&q.x&&OP.back)OP.back(r,q.x);return r;};}

/* ---------- HULP ---------- */
const fx=o=>{if(!G.fx)return;if(OP.fx.length>40)OP.fx.shift();OP.fx.push(o);};
const near=(q,o,R)=>(o.x-q.x)**2+(o.y-q.y)**2<R*R,adiff=(a,b)=>((a-b)%TAU+TAU*1.5)%TAU-Math.PI;
const flies=e=>e.k==='swarm'||e.fo||e.fly||e.evt||e.gid||e.k==='tether';           /* volgt een eigen baan */
const free=e=>!e.dead&&!X.frozen(e)&&!e.pk&&!flies(e)&&e.st!==1&&e.st!==2&&e.hold===undefined;
const shift=(e,d)=>{e.d=Math.max(12,e.d+d);X.turn(e,e.a);};
OP.x={fx,near,adiff,flies,free};

/* ---------- DE GEBIEDEN ZELF ---------- in = een nieuw lichaam op het veld, step = elke stap, kill = een vijand is vernietigd */
OP.AR={};      /* wat een gebied elke stap doet: hex.js en volcano.js vullen aan */
/* extra schade in combat.js, voor elke soort schade behalve naschade */
OP.mul=()=>1;

/* ---------- VIJAND DIE BIJ EEN GEBIED HOORT ---------- */
const N={
 icebound:{n:'Icebound',hp:2.6,atk:1.5,spd:6,size:3,col:'#c4f2ff',max:3,area:'frost',d:'When its thick ice shell breaks, the cold slows your weapons for a moment.'}
};
for(const k in N)D.EN[k]={sides:4,cash:2,coin:3,no:1,nw:1,w:Infinity,cap:.1,...N[k]};
{const f=BT.listed;if(f)BT.listed=(k,r)=>D.EN[k].area?!!(G.S.foe&&k in G.S.foe):f(k,r);}
{const f=BT.choose;BT.choose=(r,w)=>{const k=r.op&&OP.A[r.op.a].foe;if(k&&w>=K.foe.w&&G.rnd()<K.foe.p){let n=0;for(const e of r.e)if(e.k===k&&!e.dead)n++;if(n<D.EN[k].max)return k;}return f(r,w);};}
X.ACT.icebound=(r,e)=>{if(e.st===0){e.st=5;e.sh=9;}else if(e.st===5&&!(e.sh>0)){e.st=3;if(e.d<=r.s.range&&r.bt)r.bt.jam=Math.max(r.bt.jam||0,2.2);fx({k:'break',x:e.x,y:e.y});}};

/* ---------- EEN STAP ---------- */
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);const o=r.op;if(!o||r.trial)return;const t=OP.T[o.t];if(t&&t.kill)t.kill(r,e,src);};}
{const f=G.step;G.step=function(r,dt){
  f(r,dt);if(r.over||r.trial||G.run!==r||!r.op)return;
  const q=r.op,a=OP.AR[q.a],t=OP.T[q.t];if(a&&a.step)a.step(r,dt);if(t&&t.step&&!r.over)t.step(r,dt);
};}
/* een keuze tijdens het gevecht op de plek van de perks; openings.js vult aan */
OP.routeSig=()=>'';OP.route=()=>false;
if(typeof module!=='undefined'&&module.exports)module.exports=OP;
})(typeof window!=='undefined'?window:globalThis);
