/* VECTOR BASTION - twee speciale torens: Solaris en Reprisal. Laden na area-events.js. Alleen regels; beeld in pacts-draw.js. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,FM=OP.FM,{fx,adiff,near}=OP.x,TT=OP.TT,PC=LK.PC={};
const K=PC.K={week:2974};
/* ---------- TORENS ---------- */
const T=PC.T={
 solaris:{gun:.65,tick:.25,part:.68,max:2.2,up:5,keep:.6,split:.5,line:.45,w:2.6,flare:{from:.75,hold:3.5,arc:1.6,t:.9,part:1.5,left:.45,w:2.2},glow:{r:11,part:.9,keep:.85},prism:{n:2,r:24,part:.3},noon:1.7},   /* part = schade van de straal bij het begin, max = maal op volle hitte, up = seconden tot heet */
 reprisal:{gun:.7,hp:1.35,hit:.09,idle:.055,part:3.2,r:1,push:14,mend:.07,plate:{part:.8,w:7},thorn:{every:.5,part:.35},steady:.008,ret:{lose:.25,over:4,cd:30,m:1.6}}};            /* hit = lading per klap, idle = lading per seconde zolang er vijanden in bereik zijn */
const dps=s=>s.dmg*(1+s.critC*(s.critD-1))*s.aspd,gun=(r,dt,k)=>{r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*(k-1);},ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&e.d<=r.s.range;
/* waar de straal naartoe gaat: je eigen keuze, dan het sterkste lichaam dichtbij */
const aim=(r,no)=>{if(r.tgt&&r.tgt!==no&&ok(r,r.tgt))return r.tgt;let b=null,v=0;for(const e of r.e){if(e===no||!ok(r,e))continue;const q=(e.T.boss?1e6:0)+(e.k==='swarm'?0:40)+200-e.d;if(q>v){v=q;b=e;}}return b;};
const TAU=Math.PI*2;
/* Solaris: op volle hitte zwaait de straal over het veld. o.fl = {t, T, a: begin, A: hoek, h: geraakt, an: nu}, o.fh = seconden op volle hitte, o.pr = waar het prisma heen gaat */
OP.TRAIT.solaris=[{n:'Afterglow',d:'When its target falls it bursts and burns whoever is near. The beam also keeps more heat.'},{n:'Prism',d:'At its target the beam splits towards two enemies nearby.'},{n:'High Noon',d:'The flare goes all the way around the tower.'}];
function flare(r,dt){const o=r.op,c=T.solaris.flare,q=o.fl,a0=q.a+q.A*Math.min(1,q.t/q.T);q.t+=dt;const k=Math.min(1,q.t/q.T),a1=q.a+q.A*k,d=dps(r.s)*c.part;q.an=o.a2=a1;o.bm=null;
  const M=(a0+a1)/2,H=Math.abs(a1-a0)/2;for(const e of r.e.slice()){if(!ok(r,e)||q.h[e.id])continue;if(Math.max(0,Math.abs(adiff(e.a,M))-H)*e.d>c.w+e.sz*.5)continue;q.h[e.id]=1;G.hurt(r,e,d,'twr');if(r.over)return;}
  if(k>=1){o.fl=null;o.q=c.left;}}
/* Reprisal: elke volle plaat slaat een keer toe, vier samen raken alles. o.rp = platen die al sloegen, o.rt = tot de volgende doorn, o.rw = verlies van de laatste seconden, o.rc = wachttijd van Retribution */
OP.TRAIT.reprisal=[{n:'Thorns',d:'Whoever stands closest is struck when the tower takes a hit.'},{n:'Steady',d:'With three plates charged, the tower repairs 0.8% health per second.'},{n:'Retribution',d:'Losing a quarter of its health in a few seconds sets off a full strike at once, much harder. Once every 30 seconds.'}];
function plates(r,dt){const o=r.op,c=T.reprisal,tn=OP.tr(r),hp=r.hp/r.s.hp;let now=0;
  if(tn>=1){o.rt=Math.max(0,(o.rt||0)-dt);if(r.sinceHit<dt*.5&&!(o.rt>0)){let b=null;for(const e of r.e)if(ok(r,e)&&(!b||e.d<b.d))b=e;if(b){o.rt=c.thorn.every;fx({k:'rthorn',x:b.x,y:b.y});G.hurt(r,b,dps(r.s)*c.thorn.part,'twr');if(r.over)return 0;}}}
  if(tn>=2&&o.q>=.75)r.hp=Math.min(r.s.hp,r.hp+r.s.hp*c.steady*dt);
  if(tn>=3){o.rc=Math.max(0,(o.rc||0)-dt);o.rw=Math.max(0,(o.rw||0)*(1-dt/c.ret.over)+Math.max(0,(o.rq===undefined?hp:o.rq)-hp));o.rq=hp;if(o.rw>=c.ret.lose&&!(o.rc>0)){o.rw=0;o.rc=c.ret.cd;now=c.ret.m;}}
  const n=Math.floor((o.q||0)*4+1e-6);if(n<(o.rp||0))o.rp=n;if(n>(o.rp||0)&&n<4){o.rp=n;const a=TT.line(r,0,0,r.s.range,c.plate.w);if(a!==null){const R=r.s.range;fx({k:'rplate',a,r:R,w:c.plate.w});TT.seg(r,0,0,Math.cos(a)*R,Math.sin(a)*R,c.plate.w,e=>G.hurt(r,e,dps(r.s)*c.plate.part,'twr'));if(r.over)return 0;}}
  return now;}
Object.assign(OP.T,{
solaris:{n:'Solaris',marks:54,c:'#ffd84d',wk:K.week,d:'Fires fewer shots. A steady beam locks on to one enemy and burns hotter the longer it burns. Once hot enough it flares and sweeps across the field.',s:'Growing beam',
 step(r,dt){const o=r.op,c=T.solaris,tn=OP.tr(r);gun(r,dt,c.gun);if(o.fl){flare(r,dt);return;}if(tn>=1&&o.bm&&o.bm.dead&&!o.bm.gl){const m=o.bm;m.gl=1;fx({k:'sglow',x:m.x,y:m.y,r:c.glow.r});TT.disc(r,m.x,m.y,c.glow.r,e=>G.hurt(r,e,dps(r.s)*c.glow.part*(.4+.6*(o.q||0)),'twr'));if(r.over)return;}
  if(!o.bm||!ok(r,o.bm)||r.tgt&&r.tgt!==o.bm&&ok(r,r.tgt)){const n=aim(r);if(n!==o.bm){if(o.bm)o.q=(o.q||0)*(tn>=1?c.glow.keep:c.keep);o.bm=n;}}
  if(!o.bm){o.b2=null;o.q=Math.max(0,(o.q||0)-dt/c.up);return;}
  o.q=Math.min(1,(o.q||0)+dt/c.up);o.a2=o.bm.a;if(o.q>=c.flare.from)o.fh=(o.fh||0)+dt;if(o.fh>=c.flare.hold){const full=tn>=3,A=full?TAU:c.flare.arc;let n=0;for(const e of r.e)if(ok(r,e))n+=adiff(e.a,o.a2)>0?1:-1;o.fh=0;o.fl={t:0,T:full?c.noon:c.flare.t,a:o.a2-(full?0:A*.25*(n<0?-1:1)),A:A*(n<0?-1:1),h:{}};return;}if(o.f===1&&(!o.b2||o.b2===o.bm||!ok(r,o.b2)))o.b2=aim(r,o.bm);
  o.t2=(o.t2||0)+dt;if(o.t2<c.tick)return;const d=dps(r.s)*o.t2*c.part*(1+(c.max-1)*o.q),m=o.bm,x=m.c,y=m.s,md=m.d;o.t2=0;G.hurt(r,m,d,'twr');
  if(o.f===1&&o.b2&&!o.b2.dead)G.hurt(r,o.b2,d*c.split,'twr');
  if(tn>=2&&!r.over){o.pr=r.e.filter(e=>e!==m&&e!==o.b2&&ok(r,e)&&near(m,e,c.prism.r)).slice(0,c.prism.n);for(const e of o.pr){G.hurt(r,e,d*c.prism.part,'twr');if(r.over)return;}}
  if(o.f===2)for(const e of r.e.slice())if(e!==m&&ok(r,e)&&e.d>md&&e.x*x+e.y*y>0&&Math.abs(e.x*y-e.y*x)<c.w+e.sz*.5)G.hurt(r,e,d*c.line,'twr');}},
reprisal:{n:'Reprisal',marks:70,c:'#ff8fd0',wk:K.week,d:'Every hit it takes charges its four plates. Each full plate strikes once, and all four together hit everything in range. 35% more health, fewer shots.',s:'Strikes back',
 stats(s){s.hp*=T.reprisal.hp;},
 step(r,dt){const o=r.op,c=T.reprisal;gun(r,dt,c.gun);let any=0;for(const e of r.e)if(ok(r,e)){any=1;break;}
  if(r.sinceHit<dt*.5)o.q=(o.q||0)+c.hit;if(any)o.q=(o.q||0)+dt*c.idle;o.q=Math.min(1,o.q||0);const now=plates(r,dt);if(r.over||o.q<1&&!now||!any)return;
  if(!now)o.q=0;const d=dps(r.s)*c.part*(now||1);fx({k:'form',r:r.s.range*c.r,c:'#ff8fd0'});let n=0;
  for(const e of r.e.slice())if(ok(r,e)){n++;G.hurt(r,e,d,'twr');if(o.f===1&&!e.dead&&!e.T.heavy&&OP.x.free(e)){e.d=Math.min(r.s.range,e.d+c.push);LK.BT.x.turn(e,e.a);}}
  if(o.f===2&&n)r.hp=Math.min(r.s.hp,r.hp+r.s.hp*c.mend);}}
});
for(const id in T)OP.T[id].id=id;
Object.assign(OP.FORM,{
 solaris:[{n:'Split Beam',d:'A second, weaker beam burns another enemy.'},{n:'Burn Through',d:'The beam also burns everything behind its target.'}],
 reprisal:[{n:'Hammer',d:'Every strike throws enemies back.'},{n:'Mending Strike',d:'Every strike also repairs 7% of your health.'}]
});
if(typeof module!=='undefined'&&module.exports)module.exports=PC;
})(typeof window!=='undefined'?window:globalThis);
