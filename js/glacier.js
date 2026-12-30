/* VECTOR BASTION - wie er in het gebied Glacier woont: drie eigen vijanden naast Icebound, en de boss Cryolith. Laden na hex.js. Alleen regels; beeld in glacier-draw.js.
   Skater        glijdt van bevroren vak naar bevroren vak en heeft geen last van het ijs.
   Hailstone     groeit zolang hij rolt: hoe langer hij onderweg is, hoe zwaarder.
   Frostcaller   blijft op afstand en bevriest de vloer onder de voorste vijanden.
   Cryolith      zes ijsplaten vangen een deel van de schade op en breken een voor een. Zijn ze weg, dan staat hij even stil en is hij kwetsbaar; daarna groeien ze weer aan.
   Elke soort komt op een eigen wave, ruim na de vorige. Stand van de boss: e.cy = {p: platen, h: leven bij de vorige breuk, m: walk|cast, q: tot de volgende aanval}. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,OP=LK.OP,HX=LK.HX,FL=LK.FL,X=BT.x,{add}=BT.api,{DO:BO,fan}=BT.BX,GL=LK.GL={},{fx}=OP.x;
const K=GL.K={p:.12,
  skate:{v:26,see:.62,rest:.35},                      /* v = snelheid op het ijs; see = zo ver zoekt hij een vak, als deel van het bereik; rest = even stil op elk vak */
  hail:{t:16,hp:3,atk:1.9,sz:1.9},                    /* t = seconden tot hij is uitgegroeid; hp, atk en sz = maal het begin */
  call:{at:.74,every:5,n:3},                          /* n = zo vaak roept hij voordat hij zelf komt */
  boss:{first:20,step:30,plates:6,each:.05,soak:.62,open:4,at:.56,near:.36,late:30,rest:4.4,tell:1.1,fan:7,cap:.011,jam:1.2,burst:12}};
/* boss: each = leven dat een plaat meeneemt; soak = schade die nog doorkomt zolang er platen zijn; open = seconden kwetsbaar; at en near = plek, eerst en na late seconden; burst = scherven als de platen terugkomen */
const N=GL.N={
 skater:{n:'Skater',w0:5,hp:1.1,atk:1.2,spd:7,size:2.4,col:'#7fe0ff',max:4,d:'Glides from one frozen tile to the next. The ice does not slow it.'},
 hailstone:{n:'Hailstone',w0:26,hp:1.2,atk:1.1,spd:5.5,size:2,col:'#b9d2ff',max:2,d:'Grows as it rolls. The longer it lives, the harder it hits.'},
 frostcaller:{n:'Frostcaller',w0:39,hp:2.2,atk:1,spd:7,size:2.8,col:'#6fa8ff',max:1,d:'Stays at a distance and freezes the floor under the enemies in front of it.'}
};
for(const k in N)D.EN[k]={sides:6,cash:2,coin:3,no:1,nw:1,w:Infinity,cap:.1,area:'frost',...N[k]};
const here=r=>!!(r&&r.op&&r.op.a==='frost'&&!r.trial);
{const f=BT.early;BT.early=(r,w)=>{if(here(r)&&G.rnd()<K.p){const l=Object.keys(N).filter(k=>w>=N[k].w0),k=l[Math.floor(G.rnd()*l.length)];if(k){let n=0;for(const e of r.e)if(e.k===k&&!e.dead)n++;if(n<N[k].max)return k;}}return f(r,w);};}
const at=(r,z)=>{const p=HX.at(z.q,z.r),R=r.s.range;return {x:p.x*R,y:p.y*R,d:Math.hypot(p.x,p.y)*R};};
const go=(e,x,y)=>{e.d=Math.max(9,Math.hypot(x,y));X.turn(e,Math.atan2(y,x));};
Object.assign(X.ACT,{
skater(r,e,dt){const c=K.skate,R=r.s.range;e.skt=1;if(e.v0===undefined){e.v0=e.sp;e.q=0;}
  if(e.st===5){const m=c.v*(e.sl>0?.6:1)*dt,x=e.gx-e.x,y=e.gy-e.y,l=Math.hypot(x,y);if(l<=m||e.hold>r.t){if(l<=m)go(e,e.gx,e.gy);e.st=0;e.q=c.rest;X.speed(e,e.v0);return;}go(e,e.x+x/l*m,e.y+y/l*m);return;}
  if((e.q-=dt)>0||!here(r)||!r.op.hx||e.d<14||e.d>R*1.1)return;let b=null,m=e.d-2;for(const z of r.op.hx.l){if(z.t<HX.K.tell)continue;const p=at(r,z);if(p.d<m&&p.d>11&&Math.hypot(p.x-e.x,p.y-e.y)<R*c.see){m=p.d;b=p;}}
  if(!b){e.q=.25;return;}e.st=5;e.gx=b.x;e.gy=b.y;X.speed(e,0);fx({k:'glide',x:e.x,y:e.y,x2:b.x,y2:b.y});},
hailstone(r,e,dt){const c=K.hail;if(e.st===0){e.st=5;e.q=0;e.h0=e.max;e.a0=e.atk;e.z0=e.sz;}if(e.q>=1)return;const q=Math.min(1,e.q+dt/c.t),m=e.h0*(c.hp-1)*(q-e.q);e.q=q;e.max+=m;e.hp+=m;e.atk=e.a0*(1+(c.atk-1)*q);e.sz=e.z0*(1+(c.sz-1)*q);},
frostcaller(r,e,dt){const c=K.call,R=r.s.range;if(e.st===0){if(e.d>R*c.at)return;e.st=5;e.q=1.2;e.n=c.n;e.v0=e.w0!==undefined?e.w0:e.sp;X.speed(e,0);}if(e.st!==5)return;
  if((e.q-=dt)>0)return;if(e.n--<=0){e.st=3;X.speed(e,e.v0);return;}e.q=c.every;let b=null,m=e.d;for(const o of r.e)if(o!==e&&!o.dead&&!o.T.boss&&!o.evt&&!(o.gh>0)&&o.k!=='swarm'&&o.d<m&&o.d>R*.25){m=o.d;b=o;}
  if(!b)return;HX.freeze(r,b.x/R,b.y/R,4);fx({k:'glcall',x:e.x,y:e.y,x2:b.x,y2:b.y});}
});

/* ---------- CRYOLITH ---------- op wave 20 en daarna om de 30 waves de vaste boss van dit gebied; Titans gaan voor, en nooit een Elite */
BT.CRYO={id:'cryo',n:'Cryolith',c:'#8fe3ff',d:'Ice plates protect it. Break them all to stop it'};
const B0=K.boss,is=(w,r=G.run)=>here(r)&&w%10===0&&w%50!==0&&(w>=B0.first&&(w-B0.first)%B0.step===0||!!LK.AN&&LK.AN.gate(w));GL.is=is;
{const f=BT.bossOf;BT.bossOf=w=>is(w)?BT.CRYO:f(w);const g=BT.eliteOf;BT.eliteOf=(w,...a)=>is(w)?null:g(w,...a);}
BO.cryo={A(){},B(){},C(){}};
BT.OWN.cryo=(r,e,dt)=>{const c=K.boss,B=e.bs,R=r.s.range,s=e.cy||(e.cy={p:c.plates,h:e.hp,m:'walk',q:2,n:0,t:0,up:0}),u=dt*(e.sl>0?.7:1);
  e.cd=9;e.st=0;B.hold=0;s.t+=dt;
  if(e.ph<2&&e.hp<=e.max*[.66,.33][e.ph]){e.ph++;X.fx({k:'phase',x:e.x,y:e.y,c:B.c});}
  /* na het stilstaan komen de platen in een keer terug, met een krans van scherven */
  if(!s.p){s.p=c.plates;s.h=e.hp;s.up=1;s.m='walk';s.q=2.4;B.cast=0;fan(r,e,c.burst,Math.PI*2/c.burst,c.cap);fx({k:'glform',x:e.x,y:e.y});}
  while(s.p>0&&s.h-e.hp>=e.max*c.each){s.h-=e.max*c.each;s.p--;fx({k:'glplate',x:e.x,y:e.y,i:s.p});}
  if(!s.p){B.cast=0;s.m='walk';e.wkT=e.wkD=c.open;fx({k:'glopen',x:e.x,y:e.y});return;}
  const to=R*(s.t<c.late?c.at:c.near);X.speed(e,s.m==='walk'&&e.d>to?e.v0:0);
  if(s.m==='cast'){if(!B.cast){s.m='walk';s.q=c.rest;return;}B.t+=u;if(B.t<BT.BK.tell)return;B.cast=0;s.m='walk';s.q=c.rest*Math.pow(.85,e.ph);
    if(s.n%2)fan(r,e,c.fan+e.ph*2,.11,c.cap);
    else{HX.freeze(r,e.x/R*.55,e.y/R*.55,7);if(r.bt)r.bt.jam=Math.max(r.bt.jam||0,c.jam);fx({k:'glwave',x:e.x,y:e.y,a:e.a});}return;}
  if(e.d>R)return;s.q-=u;if(s.q<=0){s.n++;s.m='cast';B.cast=1;B.t=0;B.n++;B.at=['cryo',s.n%2?'A':'B'];}};
{const f=OP.mul;OP.mul=(r,e)=>f(r,e)*(e.cy&&e.cy.p>0?K.boss.soak:1);}
/* Trophies zoekt bosses zonder gevecht, dus de boss van een gebied staat hier */
(BT.HOME=BT.HOME||[]).push({b:BT.CRYO,w:B0.first,a:'frost'});
if(typeof module!=='undefined'&&module.exports)module.exports=GL;
})(typeof window!=='undefined'?window:globalThis);
