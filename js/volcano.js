/* VECTOR BASTION - het gebied Volcano: vakken in de vloer breken open. Laden na glacier.js. Alleen regels; beeld in volcano-draw.js.
   Lava kost een vijand leven zolang hij erop loopt, maar wie eraf komt is heet: sneller en harder. De vakken zelf staan in hex.js (r.op.hx).
   Strider     laat lava achter waar hij loopt.
   Furnace     maakt de vijanden om zich heen heet.
   Delver      zakt weg in het ene vak en komt uit een ander vak dichterbij omhoog.
   Eruptor     blijft op afstand, bouwt druk op en barst dan uit.
   Caldera     de boss: wordt steeds heter. Verliest hij op tijd genoeg leven, dan dooft hij en staat hij stil; anders barst hij uit.
   e.hot = 1 op lava, 2 = heet. Stand van de boss: e.ca = {m: walk|heat|blow, h: hitte 0-1, l: leven bij het begin van de hitte, q, n}. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,OP=LK.OP,HX=LK.HX,X=BT.x,{DO:BO,fan,shot}=BT.BX,VO=LK.VO={},{fx,free,flies}=OP.x;
const K=VO.K={p:.12,burn:.03,every:.5,spd:.3,atk:1.35,
  walk:{every:1.5},heat:{r:15},
  dive:{see:.7,t:.9,rest:3,near:12},
  blow:{at:.74,t:5,n:3,shots:3,cap:.02},
  boss:{first:20,step:30,at:.56,near:.36,late:30,rest:3,rows:3,fan:5,cap:.011,heat:6,need:.05,open:4,waves:3,ring:8,ringCap:.009}};
/* burn = deel van het leven per seconde; spd en atk = wat een hete vijand erbij krijgt; heat, need en open van de boss = seconden tot de uitbarsting, het deel van zijn leven dat hem dooft en hoe lang hij dan stilstaat */
OP.A.volcano={id:'volcano',n:'Volcano',lv:19,c:'#ff8f66',d:'Lava breaks through the floor. It burns the enemies on it, but they come off faster and hit harder.',s:'Lava floor',coin:1,foe:'furnace',mod:{eHp:1.1}};
HX.on.volcano=1;
const N=VO.N={
 strider:{n:'Strider',w0:5,hp:1.3,atk:1.2,spd:8,size:2.4,col:'#ffb45c',max:3,d:'Leaves lava behind wherever it walks.'},
 furnace:{n:'Furnace',hp:3,atk:1.3,spd:5.5,size:3,col:'#ff9a5a',max:2,d:'Heats the enemies around it. They move faster and hit harder.'},
 delver:{n:'Delver',w0:27,hp:1.6,atk:1.6,spd:7,size:2.6,col:'#ffd08a',max:2,d:'Sinks into one lava tile and comes up from another, closer to your tower.'},
 eruptor:{n:'Eruptor',w0:40,hp:2.4,atk:1.3,spd:7,size:3,col:'#ff8a4a',max:1,d:'Stops at a distance and builds up pressure. Destroy it before it erupts.'}
};
for(const k in N)D.EN[k]={sides:6,cash:2,coin:3,no:1,nw:1,w:Infinity,cap:.1,area:'volcano',...N[k]};
const here=r=>!!(r&&r.op&&r.op.a==='volcano'&&!r.trial);
{const f=BT.early;BT.early=(r,w)=>{if(here(r)&&G.rnd()<K.p){const l=Object.keys(N).filter(k=>w>=N[k].w0),k=l[Math.floor(G.rnd()*l.length)];if(k){let n=0;for(const e of r.e)if(e.k===k&&!e.dead)n++;if(n<N[k].max)return k;}}return f(r,w);};}
const cool=e=>e.T.boss||e.evt||N[e.k],heat=e=>{if(e.hot===2)return;e.hot=2;e.atk*=K.atk;};
OP.AR.volcano={step(r,dt){const S=HX.tick(r,dt),R=r.s.range,o=r.op;o.vb=(o.vb||0)+dt;const burn=o.vb>=K.every;if(burn)o.vb-=K.every;
  for(const e of r.e.slice()){if(e.dead||e.gh>0||cool(e)||flies(e))continue;const on=S&&HX.hit(S,e,R);
    if(on){if(!e.hot)e.hot=1;if(burn){G.hurt(r,e,e.max*K.burn*K.every,'dot');if(e.dead)continue;}}else if(e.hot===1)heat(e);
    if(e.hot===2&&free(e)&&!e.T.heavy&&e.d>13&&!(e.T.stop&&e.d<=e.T.stop+.5)){e.d-=(e.sp||0)*K.spd*dt;X.turn(e,e.a);}}}};
{const f=OP.enter;OP.enter=(r,a)=>{f(r,a);for(const e of r.e){if(e.hot===1)e.hot=0;if(e.k==='delver'&&e.st===5){e.gh=0;e.st=0;}}};}
Object.assign(X.ACT,{
strider(r,e,dt){if(e.st===0){e.st=5;e.q=0;}if(e.d>r.s.range*1.05||e.d<14||(e.q-=dt)>0)return;e.q=K.walk.every;HX.freeze(r,e.x/r.s.range,e.y/r.s.range,1);},
furnace(r,e,dt){if((e.q-=dt)>0)return;e.q=.4;for(const o of r.e)if(o!==e&&!o.dead&&!(o.gh>0)&&!cool(o)&&o.k!=='swarm'&&o.hot!==2&&Math.hypot(o.x-e.x,o.y-e.y)<=K.heat.r)heat(o);},
delver(r,e,dt){const c=K.dive,R=r.s.range;
  if(e.st===5){if((e.q-=dt)>0)return;e.gh=0;e.st=0;e.q=c.rest;e.d=Math.max(c.near,Math.hypot(e.gx,e.gy));X.turn(e,Math.atan2(e.gy,e.gx));X.speed(e,e.v0);fx({k:'vodive',x:e.x,y:e.y,up:1});return;}
  if((e.q-=dt)>0||!here(r)||!r.op.hx||!free(e)||e.d>R*1.05||e.d<c.near+4)return;e.q=.3;
  const L=r.op.hx.l.filter(z=>z.t>=HX.K.tell),h=HX.of(e.x/R,e.y/R);if(!L.some(z=>z.q===h[0]&&z.r===h[1]))return;let b=null,m=e.d-4;
  for(const z of L){const p=HX.at(z.q,z.r),x=p.x*R,y=p.y*R,d=Math.hypot(x,y);if(d<m&&d>=c.near&&Math.hypot(x-e.x,y-e.y)<R*c.see){m=d;b=[x,y];}}
  if(!b)return;e.v0=e.w0!==undefined?e.w0:e.sp;X.speed(e,0);e.st=5;e.q=c.t;e.gh=1;e.gx=b[0];e.gy=b[1];fx({k:'vodive',x:e.x,y:e.y});},
eruptor(r,e,dt){const c=K.blow,R=r.s.range;if(e.st===0){if(e.d>R*c.at)return;e.st=5;e.q=c.t;e.n=c.n;e.v0=e.w0!==undefined?e.w0:e.sp;X.speed(e,0);}if(e.st!==5||(e.q-=dt)>0)return;
  for(let i=0;i<c.shots;i++)X.shotAt(r,e,e.a+(i-(c.shots-1)/2)*.16,e.d,1,c.cap);HX.freeze(r,e.x/R*.6,e.y/R*.6,3);fx({k:'voblow',x:e.x,y:e.y,s:e.sz});
  if(--e.n<=0){e.st=3;X.speed(e,e.v0);}else e.q=c.t;}
});

/* ---------- CALDERA ---------- dezelfde waves als de boss van Glacier */
BT.CALD={id:'cald',n:'Caldera',c:'#ff8f66',d:'Builds up heat. Hurt it enough in time and the eruption fails'};
const B0=K.boss,is=(w,r=G.run)=>here(r)&&w%10===0&&w%50!==0&&(w>=B0.first&&(w-B0.first)%B0.step===0||!!LK.AN&&LK.AN.gate(w));
{const f=BT.bossOf;BT.bossOf=w=>is(w)?BT.CALD:f(w);const g=BT.eliteOf;BT.eliteOf=(w,...a)=>is(w)?null:g(w,...a);}
(BT.HOME=BT.HOME||[]).push({b:BT.CALD,w:B0.first,a:'volcano'});
BO.cald={A(){},B(){},C(){}};
BT.OWN.cald=(r,e,dt)=>{const c=K.boss,B=e.bs,R=r.s.range,s=e.ca||(e.ca={m:'walk',h:0,l:0,q:2,n:0,t:0}),u=dt*(e.sl>0?.7:1);
  e.cd=9;e.st=0;B.hold=0;s.t+=dt;
  if(e.ph<2&&e.hp<=e.max*[.66,.33][e.ph]){e.ph++;X.fx({k:'phase',x:e.x,y:e.y,c:B.c});}
  const to=R*(s.t<c.late?c.at:c.near);X.speed(e,s.m==='walk'&&!B.cast&&e.d>to?e.v0:0);
  if(s.m==='heat'){s.h=Math.min(1,s.h+u/c.heat);
    if(s.l-e.hp>=e.max*c.need){s.m='walk';s.h=0;s.q=c.rest;e.wkT=e.wkD=c.open;fx({k:'vostop',x:e.x,y:e.y});return;}
    if(s.h>=1){s.m='blow';s.w=0;s.q=0;HX.freeze(r,e.x/R*.55,e.y/R*.55,8);fx({k:'voblow',x:e.x,y:e.y,s:6});}return;}
  if(s.m==='blow'){s.h=Math.max(0,s.h-u/1.6);if((s.q-=u)>0)return;if(s.w>=c.waves+(e.ph>1?1:0)){s.m='walk';s.h=0;s.q=c.rest;return;}
    s.q=.55;const n=c.ring;for(let i=0;i<n;i++)shot(r,e,e.a+(i+(s.w%2)*.5)*Math.PI*2/n,e.d+2,BT.BK.salvo.atk,c.ringCap);s.w++;return;}
  if(B.cast){B.t+=u;if(B.t<BT.BK.tell)return;B.cast=0;s.q=c.rest;for(let j=0;j<c.rows;j++)fan(r,e,c.fan+e.ph,.13,c.cap,(j-1)*.05);return;}
  if(e.d>R)return;s.q-=u;if(s.q>0)return;s.n++;B.n++;
  if(s.n%2){B.cast=1;B.t=0;B.at=['cald','A'];s.q=c.rest;}else{s.m='heat';s.h=0;s.l=e.hp;B.at=['cald','B'];}};
if(typeof module!=='undefined'&&module.exports)module.exports=VO;
})(typeof window!=='undefined'?window:globalThis);
