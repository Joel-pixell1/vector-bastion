/* VECTOR BASTION - speciale torens: dezelfde upgrades, kaarten en wapens, maar een andere manier van vechten. Laden na operations.js.
   Gekozen per gevecht, net als de modus en het gebied (OP.T). Ze gaan open met marks. Alleen regels; het beeld staat in towers-draw.js.
   Een toren verandert de gewone schoten (gun = deel dat overblijft) en krijgt er iets eigens voor terug. Alles groeit mee met Damage en Attack Speed. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,{fx,near}=OP.x,TT=OP.TT,TAU=Math.PI*2;
const K=OP.TW={
 vulcan:{lo:-.3,hi:.6,up:14,down:9,salvo:{n:6,part:.8,left:.7,spool:.85,v:70,w:1.8},second:.3,melt:{every:4,t:2.4,n:22,part:.42}},                       /* vuursnelheid koud en heet, seconden tot heet en weer koud */
 lancer:{gun:.4,every:1.2,part:.5,w:3.2,range:1.15},       /* part = deel van de schade per seconde dat in de lans zit */
 citadel:{gun:.5,every:3,part:.3,range:.72,hp:1.6},
 nexus:{gun:.7,n:4,at:.42,see:.62,part:.36,rate:3},
 reaver:{hp:.7,add:.02,max:1.2,fade:.12,heal:.003}};
/* gemiddelde schade per seconde van de gewone schoten op een doel */
const dps=s=>s.dmg*(1+s.critC*(s.critD-1))*s.aspd;
const gun=(r,dt,k)=>{r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*(k-1);};
const ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&e.d<=r.s.range;
const any=r=>{for(const e of r.e)if(ok(r,e))return true;return false;};
/* salvo: zes kogels tegelijk uit de zes lopen, zo gedraaid dat ze de meeste vijanden raken. Stand: o.zb = kogels, o.zn = zoveelste salvo, o.z2 = tot het tweede, o.zm = {t, n, a} de Meltdown */
OP.TRAIT.vulcan=[{n:'Ricochet',d:'Salvo rounds bounce off the edge of your range once and come back for another enemy.'},{n:'Second Salvo',d:'Every salvo is followed at once by another, between the first six lines.'},{n:'Meltdown',d:'Every fourth salvo becomes a spiral of fire, all the way around the tower.'}];
function salvo(r,dt){const o=r.op,c=K.vulcan,q=c.salvo,l=o.zb||(o.zb=[]),tn=OP.tr(r);
  const D=dps(r.s)*q.part,put=(a,d)=>l.push({x:Math.cos(a)*6,y:Math.sin(a)*6,a,v:q.v,w:q.w,d,h:{},b:tn>=1?1:0}),ring=a=>{for(let i=0;i<q.n;i++)put(a+i*TAU/q.n,D*(tn>=2?.72:1));fx({k:'vsalvo',a});};
  TT.shots(r,l,dt);if(r.over)return;
  if(o.z2>0&&(o.z2-=dt)<=0)ring(o.za+TAU/q.n/2);
  if(o.zm){const m=o.zm,N=c.melt.n;m.t+=dt;while(m.n<N&&m.t>=m.n*c.melt.t/N){put(m.a+m.n*TAU*2/N*1.045,D*c.melt.part);put(m.a+Math.PI+m.n*TAU*2/N*1.045,D*c.melt.part);m.n++;}if(m.n>=N)o.zm=null;return;}
  if(o.q<1||!any(r))return;
  let b=0,bn=-1;const S=TAU/q.n,es=r.e.filter(e=>ok(r,e)).slice(0,30);for(const e of es){let n=0;for(const u of es){const k=((u.a-e.a)%S+S*1.5)%S-S/2;if(Math.abs(k)*u.d<q.w+u.sz*.5)n+=u.T.boss?4:1;}if(e===r.tgt)n+=9;if(n>bn){bn=n;b=e.a;}}
  o.q=o.f===2?q.spool:q.left;o.za=b;o.zn=(o.zn||0)+1;o.zf=1;if(tn>=3&&o.zn%c.melt.every===0)o.zm={t:0,n:0,a:b};else{ring(b);if(tn>=2)o.z2=c.second;}}
Object.assign(OP.T,{
vulcan:{n:'Vulcan',marks:4,c:'#ffb347',d:'Starts slow and fires faster as its barrels heat up. At full heat all six barrels fire a salvo that goes through everything, and the heat builds up again.',s:'Heats up to a salvo',
 step(r,dt){const o=r.op,c=K.vulcan;o.q=Math.max(0,Math.min(1,(o.q||0)+(any(r)?dt/c.up:-dt/c.down)));gun(r,dt,1+c.lo+(c.hi-c.lo)*o.q);salvo(r,dt);}},
lancer:{n:'Lancer',marks:10,c:'#7fd4ff',d:'Fires fewer shots. Instead, a lance goes straight through every enemy in line. Longer range.',s:'Piercing lance',
 stats(s){s.range=Math.min(120,s.range*K.lancer.range);},
 step(r,dt){const o=r.op,c=K.lancer,s=r.s,E=c.every*(o.f===2?OP.FM.heavy.every:1);gun(r,dt,c.gun);o.t2=Math.min(E,(o.t2||0)+dt);if(o.t2<E)return;
  /* de richting die de meeste vijanden raakt; een aangeklikte vijand gaat voor */
  let b=null,bn=0;const l=r.e.filter(e=>ok(r,e)&&e.k!=='swarm').slice(0,40);if(r.tgt&&ok(r,r.tgt))b=r.tgt;else for(const e of l){let n=e.T.boss?3:0;for(const q of l)if(q.x*e.c+q.y*e.s>0&&Math.abs(q.x*e.s-q.y*e.c)<c.w+q.sz*.5)n++;if(n>bn){bn=n;b=e;}}
  if(!b){for(const e of r.e)if(ok(r,e)&&(!b||e.d<b.d))b=e;if(!b)return;}
  o.t2=0;o.a2=b.a;const x=b.c,y=b.s,d=dps(s)*E*c.part;fx({k:'lance',a:b.a,r:s.range});for(const e of r.e.slice())if(ok(r,e)&&e.x*x+e.y*y>0&&Math.abs(e.x*y-e.y*x)<c.w+e.sz*.5)G.hurt(r,e,d*(o.f===2&&OP.FM.heavy[e.T.boss?'boss':'all']||1),'twr');}},
citadel:{n:'Citadel',marks:18,c:'#6dffb0',d:'Short range and fewer shots, but 60% more health and a shockwave every 3 seconds that hits everything in range.',s:'Shockwaves',
 stats(s){s.range*=K.citadel.range;s.hp*=K.citadel.hp;},
 step(r,dt){const o=r.op,c=K.citadel;gun(r,dt,c.gun);o.t2=Math.min(c.every,(o.t2||0)+dt);if(o.t2<c.every||!any(r))return;o.t2=0;const d=dps(r.s)*c.every*c.part;fx({k:'pulse',r:r.s.range});for(const e of r.e.slice())if(ok(r,e))G.hurt(r,e,d,'twr');}},
nexus:{n:'Nexus',marks:28,c:'#c79bff',d:'Four outposts stand around the tower and fire at whatever comes near them. The tower itself fires less.',s:'Four outposts',
 step(r,dt){const o=r.op,c=K.nexus,s=r.s;gun(r,dt,c.gun);if(!o.ps){const n=o.f===1?OP.FM.six.n:c.n;o.ps=Array.from({length:n},(q,i)=>({a:i*TAU/n,cd:i*.1,f:i*TAU/n}));}
  const D=s.range*c.at,see=s.range*c.see,rate=Math.min(c.rate,Math.max(.5,s.aspd)),d=dps(s)*c.part*(o.f===1?OP.FM.six.part:1)/rate;
  for(const p of o.ps){p.x=Math.cos(p.a)*D;p.y=Math.sin(p.a)*D;p.cd-=dt;if(p.cd>0)continue;let b=null,bd=1e9;for(const e of r.e){if(!ok(r,e)||!near(p,e,see))continue;const q=(e.x-p.x)**2+(e.y-p.y)**2-(e===r.tgt?1e6:0);if(q<bd){bd=q;b=e;}}
   if(!b){p.cd=.15;continue;}p.cd=1/rate;p.f=Math.atan2(b.y-p.y,b.x-p.x);fx({k:'bolt',x:p.x,y:p.y,x2:b.x,y2:b.y});G.hurt(r,b,d,'twr');}}},
reaver:{n:'Reaver',marks:40,c:'#ff5d73',d:'Every kill repairs the tower and adds damage that slowly fades. It has 30% less health and does not regenerate.',s:'Feeds on kills',
 stats(s){s.hp*=K.reaver.hp;s.regen=0;},
 step(r,dt){const o=r.op;if(o.q)o.q*=Math.pow(1-K.reaver.fade,dt);},
 kill(r,e){const c=K.reaver,m=e.T.boss?10:e.k==='swarm'||e.ex?.3:1;r.op.q=Math.min(c.max,(r.op.q||0)+c.add*m);if(!r.over)r.hp=Math.min(r.s.hp,r.hp+r.s.hp*c.heal*m);}}
});
for(const id in OP.T)OP.T[id].id=id;
{const f=OP.mul;OP.mul=(r,e)=>f(r,e)*(r.op.t==='reaver'?1+(r.op.q||0):1);}
OP.keep=r=>r.op.q?{q:+r.op.q.toFixed(3)}:undefined;OP.back=(r,x)=>{if(x.q>0)r.op.q=Math.min(2,x.q);};
})(typeof window!=='undefined'?window:globalThis);
