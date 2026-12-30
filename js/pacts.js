/* VECTOR BASTION - twee speciale torens: Solaris en Reprisal. Laden na area-events.js. Alleen regels; beeld in pacts-draw.js. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,FM=OP.FM,{fx,adiff}=OP.x,PC=LK.PC={};
const K=PC.K={week:2974};
/* ---------- TORENS ---------- */
const T=PC.T={
 solaris:{gun:.65,tick:.25,part:.62,max:2.2,up:5,keep:.4,split:.5,line:.45,w:2.6},   /* part = schade van de straal bij het begin, max = maal op volle hitte, up = seconden tot heet */
 reprisal:{gun:.7,hp:1.35,hit:.09,idle:.055,part:4,r:1,push:14,mend:.07}};            /* hit = lading per klap, idle = lading per seconde zolang er vijanden in bereik zijn */
const dps=s=>s.dmg*(1+s.critC*(s.critD-1))*s.aspd,gun=(r,dt,k)=>{r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*(k-1);},ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&e.d<=r.s.range;
/* waar de straal naartoe gaat: je eigen keuze, dan het sterkste lichaam dichtbij */
const aim=(r,no)=>{if(r.tgt&&r.tgt!==no&&ok(r,r.tgt))return r.tgt;let b=null,v=0;for(const e of r.e){if(e===no||!ok(r,e))continue;const q=(e.T.boss?1e6:0)+(e.k==='swarm'?0:40)+200-e.d;if(q>v){v=q;b=e;}}return b;};
Object.assign(OP.T,{
solaris:{n:'Solaris',marks:54,c:'#ffd84d',wk:K.week,d:'Fires fewer shots. A steady beam locks on to one enemy and burns hotter the longer it stays on it. Strongest against bosses.',s:'Growing beam',
 step(r,dt){const o=r.op,c=T.solaris;gun(r,dt,c.gun);
  if(!o.bm||!ok(r,o.bm)||r.tgt&&r.tgt!==o.bm&&ok(r,r.tgt)){const n=aim(r);if(n!==o.bm){if(o.bm)o.q=(o.q||0)*c.keep;o.bm=n;}}
  if(!o.bm){o.b2=null;o.q=Math.max(0,(o.q||0)-dt/c.up);return;}
  o.q=Math.min(1,(o.q||0)+dt/c.up);o.a2=o.bm.a;if(o.f===1&&(!o.b2||o.b2===o.bm||!ok(r,o.b2)))o.b2=aim(r,o.bm);
  o.t2=(o.t2||0)+dt;if(o.t2<c.tick)return;const d=dps(r.s)*o.t2*c.part*(1+(c.max-1)*o.q),m=o.bm,x=m.c,y=m.s,md=m.d;o.t2=0;G.hurt(r,m,d,'twr');
  if(o.f===1&&o.b2&&!o.b2.dead)G.hurt(r,o.b2,d*c.split,'twr');
  if(o.f===2)for(const e of r.e.slice())if(e!==m&&ok(r,e)&&e.d>md&&e.x*x+e.y*y>0&&Math.abs(e.x*y-e.y*x)<c.w+e.sz*.5)G.hurt(r,e,d*c.line,'twr');}},
reprisal:{n:'Reprisal',marks:70,c:'#ff8fd0',wk:K.week,d:'Every hit it takes charges its plates. Fully charged, it strikes everything in range. 35% more health, fewer shots.',s:'Strikes back',
 stats(s){s.hp*=T.reprisal.hp;},
 step(r,dt){const o=r.op,c=T.reprisal;gun(r,dt,c.gun);let any=0;for(const e of r.e)if(ok(r,e)){any=1;break;}
  if(r.sinceHit<dt*.5)o.q=(o.q||0)+c.hit;if(any)o.q=(o.q||0)+dt*c.idle;o.q=Math.min(1,o.q||0);if(o.q<1||!any)return;
  o.q=0;const d=dps(r.s)*c.part;fx({k:'form',r:r.s.range*c.r,c:'#ff8fd0'});let n=0;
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
