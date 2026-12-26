/* VECTOR BASTION - de modus Pact en twee speciale torens: Solaris en Reprisal. Laden na area-events.js. Alleen regels; beeld in pacts-draw.js.
   Pact: aan het begin en na elke boss krijg je drie afspraken aangeboden: iets wordt zwaarder, iets anders levert meer op, tot het einde van het gevecht. Je mag er een nemen, of geen.
   Niets kiezen = geen pact; het aanbod vervalt na een paar waves. Stand: r.op.pc = {l: {id: aantal}, off: drie ids of 0, s: het hoeveelste aanbod}. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,WK=LK.WK,FM=OP.FM,{fx,adiff}=OP.x,PC=LK.PC={};
/* ---------- PACT ---------- c = maal per pact (telt door), g = erbij per pact (telt op) */
const K=PC.K={every:10,stay:6,week:2974};
OP.M.pact={id:'pact',n:'Pact',lv:31,c:'#ff9d6b',i:'c_transfer',wk:K.week,d:'After every boss you may accept one of three pacts. Each makes the battle harder and pays you for it, until the battle ends.',s:'Risk for reward',coin:.75};
PC.L={
 armor:{n:'Thick Armor',bad:'Enemies have 25% more health',good:'+10% coins',c:{eHp:1.25},g:{coins:.1}},
 fangs:{n:'Sharp Edges',bad:'Enemies hit 40% harder',good:'+8% coins',c:{eAtk:1.4},g:{coins:.08}},
 haste:{n:'Open Road',bad:'Enemies move 12% faster',good:'+8% coins',c:{eSpd:1.12},g:{coins:.08}},
 glass:{n:'Thin Walls',bad:'You have 20% less health',good:'+12% damage',c:{hp:.8},g:{dmg:.12}},
 focus:{n:'Close Quarters',bad:'You have 6% less range',good:'+12% attack speed',c:{range:.94},g:{aspd:.12}},
 tax:{n:'War Tax',bad:'You earn 20% less cash',good:'+6% coins',c:{cash:.8},g:{coins:.06}},
 blunt:{n:'Heavy Rounds',bad:'You fire 10% slower',good:'+22% damage',c:{aspd:.9},g:{dmg:.22}},
 horde:{n:'Blood Price',bad:'Enemies have 15% more health and hit 20% harder',good:'+30% cash',c:{eHp:1.15,eAtk:1.2},g:{cash:.3}}
};
const on=r=>!!(r&&r.op&&r.op.m==='pact'&&!r.trial),fresh=()=>({l:{},off:0,s:-1});
PC.count=r=>on(r)&&r.op.pc?Object.values(r.op.pc.l).reduce((a,b)=>a+b,0):0;
{const f=G.mods;G.mods=function(run){const M=f(run);if(on(run)&&run.op.pc){const g={};for(const id in run.op.pc.l){const n=run.op.pc.l[id],p=PC.L[id];for(const k in p.c)M[k]*=Math.pow(p.c[k],n);for(const k in p.g)g[k]=(g[k]||0)+p.g[k]*n;}for(const k in g)M[k]*=1+g[k];}return M;};}
{const f=OP.routeSig;OP.routeSig=r=>on(r)?'p'+(r.op.pc&&r.op.pc.off?r.op.pc.off.join():''):f(r);}
/* i = 0 tot 2, of -1 voor geen */
{const f=OP.route;OP.route=(r,i)=>{if(!on(r))return f(r,i);const p=r.op.pc;if(!p||!p.off||i!==-1&&!p.off[i])return false;if(i>=0){const id=p.off[i];p.l[id]=(p.l[id]||0)+1;const h=r.hp/r.s.hp;r.dirty=true;r.s=G.stats(r);r.hp=Math.min(r.s.hp,h*r.s.hp);G.emit('pact',{id,n:p.l[id]});}p.off=0;return true;};}
function offer(r){const l=Object.keys(PC.L),o=[];while(o.length<3)o.push(l.splice(Math.floor(G.rnd()*l.length),1)[0]);
  /* altijd minstens een die coins geeft */
  if(!o.some(k=>PC.L[k].g.coins)){const c=l.filter(k=>PC.L[k].g.coins);o[Math.floor(G.rnd()*3)]=c[Math.floor(G.rnd()*c.length)];}
  return o;}
{const f=G.step;G.step=function(r,dt){f(r,dt);if(!on(r)||r.over||G.run!==r)return;const p=r.op.pc||(r.op.pc=fresh()),w=r.wave-1,s=Math.floor(w/K.every);if(s>p.s){p.s=s;p.off=offer(r);}else if(p.off&&w%K.every>=K.stay)p.off=0;};}
/* opslag: samen met de stand van de toren */
{const f=OP.keep;OP.keep=r=>{const o=f(r);return on(r)&&r.op.pc?{...o,pc:r.op.pc}:o;};}
{const f=OP.back;OP.back=(r,x)=>{f(r,x);const v=x.pc;if(!on(r)||!v||typeof v!=='object')return;const p=r.op.pc=fresh();p.s=Math.max(-1,v.s|0);for(const id in PC.L){const n=Math.floor(+(v.l||{})[id]);if(n>0)p.l[id]=Math.min(n,999);}if(Array.isArray(v.off)&&v.off.length===3&&v.off.every(k=>PC.L[k]))p.off=v.off.slice();r.dirty=true;};}
/* de operatie van een week die al bezig is, mag door iets nieuws niet veranderen */
{const f=WK.of;WK.of=w=>{const hid=[];for(const k of ['M','T','A'])for(const id in OP[k])if(OP[k][id].wk>w)hid.push([k,id,OP[k][id]]);if(!hid.length)return f(w);for(const [k,id] of hid)delete OP[k][id];try{return f(w);}finally{for(const [k,id,q] of hid)OP[k][id]=q;}};}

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
