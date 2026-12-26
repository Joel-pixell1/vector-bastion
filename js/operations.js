/* VECTOR BASTION - operaties: voor elk gevecht kies je vrij een spelmodus en een gebied (en in towers.js een toren).
   Laden na enemy-index.js, zodat G.onKill hier als laatste komt. Alleen regels; het veld staat in operations-draw.js, het keuzescherm in operations-ui.js.
   Een gevecht onthoudt zijn keuze in r.op = {m, a, t}; die gaat mee in de opslag (G.snap), dus halverwege wisselen kan niet.
   Tiers en het gewone record horen bij Standard. Elke andere modus heeft een eigen record en betaalt gewoon coins en XP.
   Alles wat in een gebied op het veld staat, staat er vanaf het begin van het gevecht: het is het gebied zelf.
   Opslag: S.op = {m, a, t = keuze voor het volgende gevecht, rec: {soort.id: diepste wave}, best: {modus.tier: wave}} */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,X=BT.x,TAU=Math.PI*2,OP=LK.OP={fx:[]};
const K=OP.K={lv:11,TIER:100,           /* vanaf level 11; een hogere tier telt als 100 waves voor de marks */
  mark:{dmg:.02,hp:.02,coins:.01},      /* vaste bonus per mark */
  full:20,rest:.5,                      /* na zoveel marks telt elke volgende voor de helft: overal kort spelen mag je niet meteen drie keer zo rijk maken */
  draft:{n:3,mul:1.35},                  /* zoveel meer levels levert cash op in Draft dan bij gewoon kopen */
  foe:{w:15,p:.16}};                    /* eigen vijand van een gebied: vanaf deze wave, en dit deel van de bijzondere vijanden */

/* ---------- MODI ---------- lv = level waarop hij opengaat, coin = coins maal, mod = effecten op het gevecht */
OP.M={
 std:{n:'Standard',lv:1,c:'#62c9f2',i:'battle',d:'The normal battle. Your tier goes up here.',s:'Tier progress'},
 onslaught:{n:'Onslaught',lv:11,c:'#ff7d95',i:'multishot',d:'Almost twice as many enemies, each a little weaker.',s:'More enemies',coin:.9,many:1.8,mod:{eHp:.88,eAtk:.85}},
 bossrush:{n:'Boss Rush',lv:13,c:'#ff3d5a',i:'crown',d:'A boss every third wave. Fewer enemies in between.',s:'Many bosses',coin:1.3,many:.5,boss:3},
 draft:{n:'Draft',lv:16,c:'#c79bff',i:'blessing',d:'You cannot buy upgrades. Every wave you choose one of three, and all your cash goes into it.',s:'Choose upgrades',coin:1.35},
 attrition:{n:'Attrition',lv:19,c:'#ffb347',i:'health',d:'Your tower does not repair itself. Destroying a boss restores 40% of its health.',s:'No repairs',coin:1.2,heal:.4},
 blitz:{n:'Blitz',lv:22,c:'#6dffb0',i:'speed',d:'Waves follow each other much faster and enemies move quicker.',s:'Fast waves',coin:.8,rush:.6,mod:{eSpd:1.15}}
};
/* ---------- GEBIEDEN ---------- foe = vijand die alleen hier komt */
OP.A={
 grid:{n:'Open Grid',lv:1,c:'#62c9f2',d:'Enemies come from every direction.',s:'All directions'},
 cross:{n:'Crossroads',lv:11,c:'#ffb347',d:'Enemies follow four roads. A destroyed enemy damages the ones right behind it.',s:'Four roads',coin:.9,foe:'vanguard',mod:{eHp:1.2}},
 reactor:{n:'Reactor Yard',lv:12,c:'#ffe27a',d:'Four reactors charge when enemies fall near them, then blast everything around. Enemies hit harder.',s:'Reactors',coin:1.1,foe:'leech',mod:{eHp:1.1,eAtk:1.2}},
 storm:{n:'Maelstrom',lv:17,c:'#9b8cff',d:'Enemies spiral inward at high speed. The arms of the storm cut everything they pass.',s:'Spiral paths',coin:.95,foe:'slinger',mod:{eHp:1.2,eSpd:1.25}},
 frost:{n:'Frost Basin',lv:21,c:'#9fe8ff',d:'A ring of ice slows enemies, but they leave it with a shell that absorbs two hits.',s:'Ice ring',coin:1,foe:'icebound',mod:{eAtk:1.15}},
 dark:{n:'Dark Sector',lv:26,c:'#8fa3c8',d:'You only see enemies close to the tower or found by your scanner. Scanned enemies take 50% more damage.',s:'Limited sight',coin:1,foe:'lurker'},
 wells:{n:'Twin Wells',lv:23,c:'#ff9ad5',d:'Two gravity wells catch passing enemies and hold them together. After a few seconds they throw them all at the tower.',s:'Gravity wells',coin:1.05,foe:'breaker',mod:{eHp:1.1,eAtk:1.1}},
 lens:{n:'Focus Field',lv:28,c:'#7df0d8',d:'Three lenses circle your tower. Enemies under a lens take twice the damage, but all enemies are tougher.',s:'Lenses',coin:1,foe:'eclipse',mod:{eHp:1.3}}
};
OP.T={bastion:{n:'Bastion',lv:1,c:'#62c9f2',d:'Your normal tower.',s:'Balanced'}};      /* towers.js vult aan */
const SETS=OP.SETS={m:OP.M,a:OP.A,t:OP.T},DEF=OP.DEF={m:'std',a:'grid',t:'bastion'};
for(const k in SETS)for(const id in SETS[k])SETS[k][id].id=id;

/* ---------- KEUZE EN OPSLAG ---------- */
{const f=G.fresh;G.fresh=()=>{const S=f();S.op={...DEF,rec:{},best:{}};return S;};}
{const f=G.clean;G.clean=()=>{f();const o=G.S.op=Object.assign({...DEF,rec:{},best:{}},G.S.op);for(const k in DEF)if(!SETS[k][o[k]])o[k]=DEF[k];};}
const st=()=>G.S.op||(G.S.op={...DEF,rec:{},best:{}});
OP.has=()=>G.S.lv>=K.lv;
OP.open=(k,id)=>{const q=SETS[k][id];return !!q&&(id===DEF[k]||(q.marks?OP.has()&&OP.total()>=q.marks:G.S.lv>=q.lv));};
OP.set=(k,id)=>{if(!OP.open(k,id))return false;st()[k]=id;return true;};
OP.pick=()=>{const o=st(),r={};for(const k in DEF)r[k]=OP.open(k,o[k])?o[k]:DEF[k];return r;};
/* is dit een gevecht met een eigen record, los van de tiers? */
OP.own=r=>!!(r&&r.op&&r.op.m!=='std');
OP.is=(r,k,id)=>!!(r&&r.op&&r.op[k]===id);
OP.title=r=>{const o=r.op;return !o?'':[o.m!=='std'&&OP.M[o.m].n,o.a!=='grid'&&OP.A[o.a].n,o.t!=='bastion'&&OP.T[o.t].n].filter(Boolean).join(' \u00b7 ');};

/* ---------- MARKS ---------- diepte = wave + 100 per hogere tier. Elke modus, elk gebied en elke toren heeft een eigen reeks */
const M0=[25,50,75,100,150,200,250,300,400,500,650,800,1000];
OP.goal=i=>i<M0.length?M0[i]:1000+250*(i-M0.length+1);
OP.marks=(k,id)=>{if(id===DEF[k])return 0;const d=(st().rec||{})[k+'.'+id]||0;let i=0;while(d>=OP.goal(i))i++;return i;};
OP.GONE=[['m','garrison'],['m','rover'],['m','deflect'],['m','shuffle'],['a','yard'],['a','bay']];     /* modi en gebieden die eruit zijn: hun marks blijven tellen */
OP.total=()=>{let n=0;for(const [k,id] of OP.GONE)n+=OP.marks(k,id);for(const k in SETS)for(const id in SETS[k])n+=OP.marks(k,id);return n;};
OP.power=n=>Math.min(n,K.full)+Math.max(0,n-K.full)*K.rest;
OP.depth=(r,w)=>w+K.TIER*(r.tier-1);
{const f=G.onWave;G.onWave=function(r,w){
  const o=f(r,w);if(r.trial||!r.op)return o;const s=st();
  if(OP.own(r)){const k=r.op.m+'.'+r.tier;if(w>(s.best[k]||0))s.best[k]=w;}
  const d=OP.depth(r,w);let up=0;
  for(const k in DEF){const id=r.op[k];if(id===DEF[k]||k==='a'&&r.op.v)continue;const q=k+'.'+id,a=OP.marks(k,id);if(d>(s.rec[q]||0))s.rec[q]=d;const b=OP.marks(k,id);if(b>a){up=1;{const t=OP.total();G.emit('mark',{k,id,n:b,add:b-a,p:OP.power(t)-OP.power(t-b+a)});}}}
  if(up)G.recalc();return o;};}
{const f=G.opens;G.opens=l=>f(l).concat(...[['m','mode'],['a','area']].map(([k,t])=>Object.values(SETS[k]).filter(q=>q.lv===l&&l>1&&l!==K.lv).map(q=>({n:q.n+' '+t,d:q.d+(l<K.lv?' Choose it on the home screen, under Loadout.':''),i:q.i||'range'}))));}

/* ---------- EFFECTEN ---------- */
{const f=G.mods;G.mods=function(run){
  const M=f(run),n=G.S.op?OP.power(OP.total()):0;if(n)for(const k in K.mark)M[k]*=1+K.mark[k]*n;
  if(run&&!run.trial){if(!run.op)run.op={...(OP.force||OP.pick())};
    for(const k in DEF){const q=SETS[k][run.op[k]];if(!q)continue;if(q.coin)M.coins*=q.coin;for(const e in q.mod||{})M[e]*=q.mod[e];}}
  return M;};}
{const f=G.stats;G.stats=function(run){const s=f(run),o=run&&run.op;if(!o)return s;
  if(OP.M[o.m].heal){s.regen=0;s.steal=0;s.wallR=0;}const t=OP.T[o.t];if(t&&t.stats)t.stats(s,run);return s;};}
{const f=G.newRun;G.newRun=function(...a){const r=f(...a);if(OP.own(r))r.best0=st().best[r.op.m+'.'+r.tier]||0;return r;};}
{const f=G.snap;G.snap=r=>{const o=f(r);if(r.op)o.op={m:r.op.m,a:r.op.a,t:r.op.t,x:OP.keep?OP.keep(r):undefined};return o;};}
{const f=G.resume;G.resume=o=>{const q=o.op;OP.force=q&&OP.M[q.m]&&OP.T[q.t]?{m:q.m,a:OP.A[q.a]?q.a:DEF.a,t:q.t}:{...DEF};let r;try{r=f(o);}finally{OP.force=null;}if(q&&q.x&&OP.back)OP.back(r,q.x);return r;};}

/* ---------- HULP ---------- */
const fx=o=>{if(!G.fx)return;if(OP.fx.length>40)OP.fx.shift();OP.fx.push(o);};
const near=(q,o,R)=>(o.x-q.x)**2+(o.y-q.y)**2<R*R,adiff=(a,b)=>((a-b)%TAU+TAU*1.5)%TAU-Math.PI;
const flies=e=>e.k==='swarm'||e.fo||e.fly||e.evt||e.gid||e.k==='tether';           /* volgt een eigen baan */
const free=e=>!e.dead&&!X.frozen(e)&&!e.pk&&!flies(e)&&e.st!==1&&e.st!==2&&e.hold===undefined;
const shift=(e,d)=>{e.d=Math.max(12,e.d+d);X.turn(e,e.a);};
OP.x={fx,near,adiff,flies,free};

/* ---------- DE GEBIEDEN ZELF ---------- in = een nieuw lichaam op het veld, step = elke stap, kill = een vijand is vernietigd */
const P=OP.P={
 cross:{roads:[.62,Math.PI-.62,Math.PI+.62,TAU-.62],w:6,back:15,hit:.3},
 reactor:{f:.56,min:25,near:18,full:10,r:27,hit:.3,boss:.012,wind:.6},
 storm:{arms:3,from:.42,to:1.02,spin:.6,hit:.09,boss:.004,turn:.22,pull:8},
 frost:{a:.42,b:.76,slow:.4,sh:2},
 dark:{see:.6,min:27,w:.3,spin:.95,keep:4},
 wells:{f:.58,r:14,n:8,hold:6,rest:4,fling:.9,v:26,spin:.05},
 lens:{n:3,f:.55,r:.2,spin:.16,mul:2}};
const AREA={
 cross:{in(r,e){if(flies(e))return;const b=P.cross.roads.reduce((b,a)=>Math.abs(adiff(a,e.a))<Math.abs(adiff(b,e.a))?a:b);e.rd=b;e.sw=0;if(e.w1!==undefined)e.w1=0;X.turn(e,b+(G.rnd()-.5)*.09);},
  kill(r,e){if(!e.rd)return;let n=2;for(const o of r.e){if(o===e||o.dead||o.rd!==e.rd||o.d<e.d||o.d>e.d+P.cross.back)continue;fx({k:'chain',x:e.x,y:e.y,x2:o.x,y2:o.y});G.hurt(r,o,e.max*P.cross.hit,'dot');if(!--n)break;}}},
 reactor:{step(r,dt){const c=P.reactor,o=r.op,d=Math.max(c.min,r.s.range*c.f);
   if(!o.re)o.re=[0,1,2,3].map(i=>({q:0,t:0,a:TAU/8+i*TAU/4}));
   for(const q of o.re){q.x=Math.cos(q.a)*d;q.y=Math.sin(q.a)*d;if(q.t>0){q.t-=dt;if(q.t<=0){q.q=0;fx({k:'blast',x:q.x,y:q.y,r:c.r});for(const e of r.e.slice())if(!e.dead&&near(q,e,c.r+e.sz*.5))G.hurt(r,e,e.max*(e.T.boss?c.boss:c.hit),'dot');}}else if(q.q>=c.full)q.t=c.wind;}},
  kill(r,e){for(const q of r.op.re||[])if(!(q.t>0)&&near(q,e,P.reactor.near)){q.q=Math.min(P.reactor.full,q.q+(e.k==='swarm'?.25:e.k==='leech'?3:1));break;}}},
 storm:{step(r,dt){const c=P.storm,o=r.op,R=r.s.range;o.A=((o.A||0)-c.spin*(o.ab>0?2.5:1)*dt+TAU)%TAU;
   for(const e of r.e){if(e.dead)continue;
     if(!e.T.boss&&free(e)&&e.d>13&&!(e.T.stop&&e.d<=e.T.stop+.5))X.turn(e,e.a+(c.turn+c.pull/Math.max(20,e.d))*dt*(e.sl>0?.6:1));
     if(e.gh>0||e.evt||e.amT>r.t||e.d<R*c.from||e.d>R*c.to)continue;
     for(let i=0;i<c.arms;i++)if(Math.abs(adiff(o.A+i*TAU/c.arms,e.a))*e.d<2.2+e.sz*.4){e.amT=r.t+1;fx({k:'cut',x:e.x,y:e.y});G.hurt(r,e,e.max*(e.T.boss?c.boss:c.hit*(o.ab>0?3:1)),'dot');break;}}}},
 frost:{step(r,dt){const c=P.frost,a=r.s.range*c.a,b=r.s.range*c.b;
   for(const e of r.e){if(e.dead||e.T.boss||flies(e))continue;if(e.d<b&&e.d>a){e.icy=1;if(free(e)&&!e.T.heavy&&!(e.T.stop&&e.d<=e.T.stop+.5))shift(e,e.sp*c.slow*dt);}
     else if(e.icy===1&&e.d<=a){e.icy=2;e.sh=Math.max(e.sh,0)+c.sh;fx({k:'shell',x:e.x,y:e.y});}}}},
 dark:{step(r,dt){const c=P.dark,o=r.op,see=o.see=o.ab>0?r.s.range*1.05:Math.max(c.min,r.s.range*c.see)*(o.ae?.6:1);o.A=((o.A||0)+c.spin*dt)%TAU;
   for(const e of r.e){if(e.dead)continue;if(!o.ae&&e.d>see&&e.d<=r.s.range*1.05&&!e.T.lurk&&Math.abs(adiff(o.A,e.a))<c.w){if(!(e.rv>r.t))fx({k:'found',x:e.x,y:e.y,r:e.sz});e.rv=r.t+c.keep;}
     const hide=!e.T.boss&&!e.evt&&e.d>see&&!(e.rv>r.t);
     if(hide){if(!(e.gh>0)){e.gh=1;e.dk=1;}}else if(e.dk){e.dk=0;e.gh=0;}}}},
 wells:{step(r,dt){const c=P.wells,o=r.op,N=c.n*(o.ae?2:1),R=r.s.range*c.f;if(!o.we)o.we=[0,1].map(i=>({a:.5+i*Math.PI,t:0,n:0,z:0}));
   for(const w of o.we){w.a+=c.spin*dt;w.x=Math.cos(w.a)*R;w.y=Math.sin(w.a)*R;w.n=0;if(w.z>0)w.z-=dt;}
   for(const e of r.e){if(e.dead)continue;
     if(e.gw!==undefined){const w=o.we[e.gw];if(!w||!free(e)){e.gw=undefined;continue;}w.n++;e.go+=2.4*dt;const q=Math.min(3.5+w.n*.9,c.r*.75);go(e,w.x+Math.cos(e.go)*q,w.y+Math.sin(e.go)*q);e.cd=Math.max(e.cd,.5);}
     else if(e.fl>0){e.fl-=dt;if(free(e)&&e.d>14&&!(e.T.stop&&e.d<=e.T.stop+.5))shift(e,-c.v*dt);}
     else if(!e.gq&&!e.T.boss&&!e.T.heavy&&e.k!=='breaker'&&free(e))for(let i=0;i<2;i++){const w=o.we[i];if(!(w.z>0)&&w.n<N&&near(w,e,c.r)){e.gw=i;e.go=Math.atan2(e.y-w.y,e.x-w.x);w.n++;break;}}}
   o.we.forEach((w,i)=>{if(!w.n){w.t=0;return;}w.t+=dt;if(w.t>=c.hold||w.n>=N&&w.t>1.5)OP.fling(r,i,o.ae);});}},
 lens:{step(r,dt){const c=P.lens,o=r.op,R=r.s.range,Q=R*c.r*(o.ab>0?1.7:1);o.A=((o.A||0)+c.spin*dt)%TAU;if(!o.le)o.le=[0,1,2].map(()=>({z:0}));
   o.le.forEach((l,i)=>{const a=o.A+i*TAU/c.n;l.x=Math.cos(a)*R*c.f;l.y=Math.sin(a)*R*c.f;if(o.ae)l.z=.15;if(l.z>0)l.z-=dt;});
   for(const e of r.e)if(!e.dead)e.ln=o.le.some(l=>!(l.z>0)&&near(l,e,Q))?1:0;}}
};
OP.AR=AREA;      /* rampart.js vult aan */
/* een put laat alles los; over = overbelast door een Breaker */
OP.fling=(r,i,over)=>{const w=r.op.we[i];for(const e of r.e)if(e.gw===i){e.gw=undefined;e.gq=1;if(e.dead)continue;e.fl=P.wells.fling*(over?1.4:1);if(over)e.atk*=1.3;}w.t=0;w.n=0;w.z=P.wells.rest;fx({k:'fling',x:w.x,y:w.y,r:P.wells.r});};
/* een ander gebied tijdens het gevecht (Expedition): alles van het oude gebied gaat van de vijanden af */
OP.enter=(r,a)=>{const o=r.op;o.a=a;o.re=o.we=o.le=o.ra=o.see=undefined;o.A=o.ab=0;o.ae=null;for(const e of r.e){if(e.dk){e.dk=0;e.gh=0;}e.rd=e.gw=e.icy=undefined;e.rv=e.ln=e.fl=e.opn=0;if(e.on||e.st===4&&(e.k==='leech'||e.k==='eclipse')){e.on=e.lk=0;e.st=3;e.face=undefined;if(e.v0)X.speed(e,e.v0);}}r.dirty=true;};
/* extra schade in combat.js, voor elke soort schade behalve naschade */
OP.mul=(r,e)=>e.rv>r.t?1.5:e.ln?P.lens.mul:1;

/* ---------- VIJF VIJANDEN DIE BIJ EEN GEBIED HOREN ---------- */
const N={
 vanguard:{n:'Vanguard',hp:3.4,atk:1.6,spd:5,size:3.3,col:'#ffc27a',max:3,area:'cross',d:'Leads the way and keeps shielding the enemies behind it on the road.'},
 leech:{n:'Leech',hp:2.8,atk:1.3,spd:8,size:2.7,col:'#ff8a5c',max:2,area:'reactor',d:'Drains a charged reactor and grows stronger from it.'},
 slinger:{n:'Slinger',hp:2.4,atk:2.2,spd:9,size:2.6,col:'#b7a8ff',max:3,area:'storm',d:'Gains speed with every lap around the tower, then dives at it.'},
 icebound:{n:'Icebound',hp:2.6,atk:1.5,spd:6,size:3,col:'#c4f2ff',max:3,area:'frost',d:'When its thick ice shell breaks, the cold slows your weapons for a moment.'},
 lurker:{n:'Lurker',hp:2.2,atk:2,spd:11,size:2.5,col:'#b9c7e6',max:3,area:'dark',lurk:1,d:'Your scanner cannot find it. It strikes, slips away and comes back.'},
 breaker:{n:'Breaker',hp:3.6,atk:1.7,spd:6,size:3.1,col:'#ffb0de',max:2,area:'wells',d:'Overloads the first gravity well it passes. Everything held in it comes out faster and hits harder.'},
 eclipse:{n:'Eclipse',hp:3,atk:1.4,spd:9,size:2.8,col:'#a5f5e4',max:2,area:'lens',d:'Flies to a lens and closes it for as long as it stays there.'}
};
for(const k in N)D.EN[k]={sides:4,cash:2,coin:3,no:1,nw:1,w:Infinity,cap:.1,...N[k]};
{const f=BT.listed;if(f)BT.listed=(k,r)=>D.EN[k].area?!!(G.S.foe&&k in G.S.foe):f(k,r);}
{const f=BT.choose;BT.choose=(r,w)=>{const k=r.op&&OP.A[r.op.a].foe;if(k&&w>=K.foe.w&&G.rnd()<K.foe.p){let n=0;for(const e of r.e)if(e.k===k&&!e.dead)n++;if(n<D.EN[k].max)return k;}return f(r,w);};}
const go=(e,x,y)=>{e.d=Math.max(1,Math.hypot(x,y));X.turn(e,Math.atan2(y,x));};
Object.assign(X.ACT,{
vanguard(r,e,dt){e.q-=dt;if(e.q>0)return;e.q=1.7;let n=0;for(const o of r.e){if(o===e||o.dead||o.T.boss||o.k==='vanguard'||o.sh>1||n>4||o.d<e.d||o.d>e.d+18||Math.abs(adiff(o.a,e.a))*o.d>8)continue;o.sh=2;n++;}if(n)X.fx({k:'ward',x:e.x,y:e.y,r:9});},
leech(r,e,dt){
  if(e.st===3||!r.op||!r.op.re)return;
  if(e.st===0){let b=null;for(const q of r.op.re)if(q.q>=2&&!(q.t>0)&&(!b||(q.x-e.x)**2+(q.y-e.y)**2<(b.x-e.x)**2+(b.y-e.y)**2))b=q;if(b&&e.d<r.s.range*1.1){e.st=4;e.to=b;e.v0=e.w0!==undefined?e.w0:e.sp;X.speed(e,0);}return;}
  const q=e.to;e.cd=1;const dx=q.x-e.x,dy=q.y-e.y,l=Math.hypot(dx,dy);
  if(l>5){const m=Math.min(l-4.5,16*dt*(e.sl>0?.6:1));go(e,e.x+dx/l*m,e.y+dy/l*m);e.face=Math.atan2(dy,dx);return;}
  e.on=1;e.q+=dt;const m=Math.min(q.q,1.3*dt);q.q-=m;e.atk*=1+.05*m;e.hp=Math.min(e.max,e.hp+e.max*.05*m);
  if(q.q<=0||q.t>0||e.q>7){e.st=3;e.on=0;e.face=undefined;e.q=0;X.speed(e,e.v0*1.25);}},
slinger(r,e,dt){
  if(e.st===2){if(e.d<=10||e.hold>r.t){e.st=3;e.face=undefined;X.speed(e,e.T.spd);X.fx({k:'slam',x:e.x,y:e.y});}return;}if(e.st===3)return;
  if(e.st===0){if(e.d>r.s.range*.8)return;e.st=1;e.v0=e.w0!==undefined?e.w0:e.sp;X.speed(e,0);e.av=.5;}
  e.cd=.3;e.av=Math.min(2.6,e.av+dt*.3);e.q+=dt;e.d=Math.max(22,e.d-dt*1.6);X.turn(e,e.a+e.av*dt*(e.sl>0?.6:1));e.face=e.a+Math.PI/2;
  if(e.q>7){e.st=2;e.face=undefined;X.speed(e,54);X.fx({k:'dash',x:e.x,y:e.y,a:e.a});}},
icebound(r,e){if(e.st===0){e.st=5;e.sh=9;}else if(e.st===5&&!(e.sh>0)){e.st=3;if(e.d<=r.s.range&&r.bt)r.bt.jam=Math.max(r.bt.jam||0,2.2);fx({k:'break',x:e.x,y:e.y});}},
breaker(r,e){if(e.st!==0||!r.op.we)return;for(let i=0;i<2;i++){const w=r.op.we[i];if(w.n>0&&near(w,e,P.wells.r+3)){e.st=3;OP.fling(r,i,1);return;}}},
eclipse(r,e,dt){const L=r.op.le;if(!L||e.st===3)return;
  if(e.st===0){if(e.d>r.s.range)return;let b=0;L.forEach((l,i)=>{if((l.x-e.x)**2+(l.y-e.y)**2<(L[b].x-e.x)**2+(L[b].y-e.y)**2)b=i;});e.st=4;e.to=b;e.v0=e.w0!==undefined?e.w0:e.sp;X.speed(e,0);return;}
  const l=L[e.to];if(!l){e.st=0;return;}const dx=l.x-e.x,dy=l.y-e.y,q=Math.hypot(dx,dy);e.cd=1;if(!e.lk&&q>1){const m=Math.min(q,18*dt*(e.sl>0?.6:1));go(e,e.x+dx/q*m,e.y+dy/q*m);return;}
  e.lk=1;go(e,l.x,l.y);l.z=.2;e.q+=dt;if(e.q>14){e.st=3;e.lk=0;X.speed(e,e.v0);}},
lurker(r,e,dt){if(e.pc!==undefined&&e.cd>e.pc+.2&&e.st!==6){e.st=6;e.q=2.2;}e.pc=e.cd;if(e.st===6){e.q-=dt;e.cd=1;if(e.d<r.s.range*.85){e.d+=26*dt;X.turn(e,e.a+.5*dt);}e.pc=e.cd;if(e.q<=0)e.st=3;}}
});

/* ---------- DE MODI ZELF ---------- bij het begin van elke wave */
function wave(r){
  const o=r.op,m=OP.M[o.m];o.w=r.wave;
  if(m.many&&r.phase===0){const n=Math.max(3,Math.round(r.tot*m.many)),used=r.tot-r.left;r.tot=n;r.left=Math.max(0,n-used);}
  if(m.boss&&r.wave>1&&r.wave%m.boss===0&&r.wave%10){const e=G.probe.spawn(r,'boss');if(e)e.bw=10*(1+Math.floor(r.wave/m.boss));}
  if(o.m==='draft'&&r.wave>1)deal(r);
}
/* Draft: drie keuzes, altijd een aanval en een verdediging. De beste volgens de automaat is gemarkeerd en wordt genomen als je niet kiest */
function deal(r){
  const o=r.op;if(o.deal)OP.take(r,o.deal[o.top]);
  const l=D.UPS.filter(u=>G.unlocked(u.id)&&!G.full(u.id,r)&&!['coins','coinW','xp'].includes(u.id)),c=[],put=q=>{if(q.length&&c.length<K.draft.n){const u=q[Math.floor(G.rnd()*q.length)];c.push(u.id);l.splice(l.indexOf(u),1);}};
  put(l.filter(u=>u.cat==='a'||u.card));put(l.filter(u=>u.cat==='d'));while(l.length&&c.length<K.draft.n)put(l);
  if(!c.length){o.deal=null;return;}
  o.deal=c;let b=0,bc=Infinity;c.forEach((id,i)=>{const u=D.UP[id],x=G.runCost(r,id)*u.w*(id==='dmg'||id==='hp'?.6:1);if(x<bc){bc=x;b=i;}});o.top=b;G.emit('draft',r);
}
OP.gives=(r,id)=>{const c=r.cash;r.cash*=K.draft.mul;const n=G.bulk(id,'max',r),k=G.runCost(r,id,n)<=r.cash?n:0;r.cash=c;return k;};
OP.take=(r,id)=>{const o=r.op;if(!o||!o.deal||!o.deal.includes(id))return false;const n=OP.gives(r,id);o.deal=null;if(n>0){r.cash=Math.max(0,r.cash-G.runCost(r,id,n)/K.draft.mul);r.lv[id]=(r.lv[id]||0)+n;r.dirty=true;G.S.st.runUps+=n;G.misAdd('runUps',n);(r.bc=r.bc||{})[D.UP[id].cat]=1;}G.emit('drafted',{id,n});return true;};
{const f=G.buyRun;G.buyRun=function(r,id,want){return OP.is(r,'m','draft')?false:f(r,id,want);};}
{const f=G.autoRun;G.autoRun=function(r){if(!OP.is(r,'m','draft'))return f(r);};}

/* ---------- EEN STAP ---------- */
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);const o=r.op;if(!o||r.trial)return;const a=AREA[o.a];if(a&&a.kill)a.kill(r,e);if(e.T.boss&&OP.M[o.m].heal&&!r.over)r.hp=Math.min(r.s.hp,r.hp+r.s.hp*OP.M[o.m].heal);const t=OP.T[o.t];if(t&&t.kill)t.kill(r,e,src);};}
{const f=G.step;G.step=function(r,dt){
  const o=r.op;if(o&&!r.trial&&!r.over){const m=OP.M[o.m];if(m.rush)r.wt+=dt*m.rush;}
  f(r,dt);if(r.over||r.trial||G.run!==r||!r.op)return;
  const q=r.op;if(q.w!==r.wave)wave(r);
  const a=AREA[q.a];if(a){if(a.in)for(const e of r.e)if(!e.dead&&!e.opn){if(!e.bt)continue;e.opn=1;a.in(r,e);}if(a.step)a.step(r,dt);}
  const t=OP.T[q.t];if(t&&t.step&&!r.over)t.step(r,dt);
};}
if(typeof module!=='undefined'&&module.exports)module.exports=OP;
})(typeof window!=='undefined'?window:globalThis);
