/* VECTOR BASTION - speciale toren Howitzer: granaten die neerkomen waar de meeste vijanden lopen. Laden na rail.js. Alleen regels; beeld in howitzer-draw.js.
   Een granaat is onderweg en mikt op waar de groep dan is. Je ziet vooraf waar hij landt; een aangeklikte vijand gaat voor. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,{fx}=OP.x,TT=OP.TT,TAU=Math.PI*2;
const K=OP.TW.howitzer={gun:.35,every:2.4,fly:1.05,r:12,part:.62,edge:.55,week:2974,      /* part = deel van de schade per seconde in de granaten; edge = schade aan de rand van de ontploffing */
  cluster:{n:4,r:7,at:11,t:.4,part:.3},shock:{sl:1.6,r:1.25},
  heavy:{every:5,r:1.45,m:1.9},hop:{at:15,t:.55,part:.42,r:.75},pair:{every:2,part:.6},fire:{every:10,n:8,part:.42,gap:.16}};                              /* vormen */
/* ---------- DE SKILL TREE ---------- data; effecten hieronder, beeld in tower-trees-draw.js */
const HT=K.tree={wb:.03,hc:.06,ql:.015,cr:{t:1.5,add:.4,part:.006,every:.5,max:4,r:.8},sw:{r:1.8,part:.045,push:2.5},dh:{at:.4,up:.045},sr:{part:.07,far:22},cc:[.6,.4],mk:{t:3,up:.012},mw:.03};
const tl=(r,id)=>OP.tl(r,id),node=(id,n,x,y,from,g,d,v,max=5)=>({id,n,x,y,from,g,d,v,max});
OP.TREE.howitzer={col:'#ff9f6e',size:[390,580],core:[195,42],g:'M4 18h16M7 18l2-6h6l2 6M11 12l6-8 3 2-5 8',note:'Every step changes what you see on the field. Reset is free.',nodes:[
 node('wb','Wide Blast',75,140,[],'M12 4l8 8-8 8-8-8zM12 9l3 3-3 3-3-3z','Every explosion covers more ground.',l=>`+${l*3}% blast`),
 node('hc','Heavy Charge',195,140,[],'M8 4h8l2 6v10H6V10zM6 14h12','The heavy round hits even harder.',l=>`+${l*6}% heavy`),
 node('ql','Quick Loader',315,140,[],'M20 12a8 8 0 11-3-6M17 2v5h5','Less time between two shots.',l=>`${(l*1.5).toFixed(1)}% sooner`),
 node('cr','Aftershock',75,255,['wb'],'M12 8a4 4 0 110 8 4 4 0 010-8M12 3a9 9 0 110 18 9 9 0 010-18','For a moment after a blast, whoever is still there keeps burning.',l=>`${(HT.cr.t+HT.cr.add*(l-1)).toFixed(1)} s`),
 node('sw','Shockwave',195,255,['hc'],'M12 9a3 3 0 110 6 3 3 0 010-6M7 7a7 7 0 000 10M17 7a7 7 0 010 10M4 4a11 11 0 000 16M20 4a11 11 0 010 16','The heavy round sends a second wave far past the blast and pushes enemies back.',l=>`${(l*4.5).toFixed(1)}% wave`),
 node('dh','Direct Hit',315,255,['ql'],'M12 4a8 8 0 100 16 8 8 0 000-16zM12 1v6M12 17v6M1 12h6M17 12h6','Enemies in the middle of an explosion take more damage.',l=>`+${(l*4.5).toFixed(1)}%`),
 node('sr','Shrapnel',75,370,['cr'],'M12 12L4 5M12 12l8-6M12 12l5 9M12 12l-7 7','Explosions throw splinters at enemies just outside them.',l=>`${l} splinters`),
 node('cc','Concussion',195,370,['sw'],'M5 8l3 3-3 3M19 8l-3 3 3 3M9 4h6M9 20h6M12 9v6','The heavy round leaves small enemies dazed and slow.',l=>`${(HT.cc[0]+HT.cc[1]*l).toFixed(2)} s`),
 node('mk','Spotter',315,370,['dh'],'M4 9l8-5 8 5M4 15l8 5 8-5M12 10v4','Enemies hit by a shell take more damage from everything for 3 seconds.',l=>`+${(HT.mk.up*l*100).toFixed(1)}%`),
 node('mw','Master Gunnery',195,485,['sr','cc','mk'],'M3 19h18M5 15h14M8 11h8M10 7h4','Shell damage grows without end.',l=>`+${l*3}%`,999)]};
const dps=s=>s.dmg*(1+s.critC*(s.critD-1))*s.aspd,ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&e.d<=r.s.range;
/* plek van een vijand als de granaat landt */
const then=(e,t)=>{const d=Math.max(8,e.d-(e.fz>0||e.netT>0?0:e.sp||0)*t);return {x:e.c*d,y:e.s*d};};
const aim=(r,R)=>{if(r.tgt&&ok(r,r.tgt))return then(r.tgt,K.fly);const l=r.e.filter(e=>ok(r,e)).slice(0,60).map(e=>({e,p:then(e,K.fly)}));let b=null,bn=0;
  for(const q of l){let n=0;for(const o of l){const R2=R+o.e.sz*.5;if((o.p.x-q.p.x)**2+(o.p.y-q.p.y)**2<R2*R2)n+=o.e.T.boss?4:o.e.k==='swarm'?.4:1;}n+=(1-q.e.d/r.s.range)*.5;if(n>bn){bn=n;b=q;}}if(!b)return null;
  /* het midden van de groep, zolang de gekozen vijand er zelf ook in blijft */
  let x=0,y=0,m=0;for(const o of l){const R2=R+o.e.sz*.5;if((o.p.x-b.p.x)**2+(o.p.y-b.p.y)**2<R2*R2){const w=o===b?1.5:1;x+=o.p.x*w;y+=o.p.y*w;m+=w;}}return {x:x/m,y:y/m};};
const blast=(r,x,y,R,d,sl,hv,main)=>{fx({k:'howz',x,y,r:R});const dh=tl(r,'dh'),mk=tl(r,'mk'),cc=hv?tl(r,'cc'):0,got=new Set();
  for(const e of r.e.slice()){if(e.dead||e.gh>0||e.po>0)continue;const m=R+e.sz*.5,q=(e.x-x)**2+(e.y-y)**2;if(q>m*m)continue;got.add(e);const u=Math.sqrt(q)/m;if(mk){e.hmk=r.t+HT.mk.t;e.hmv=HT.mk.up*mk;}G.hurt(r,e,d*(1-(1-K.edge)*u)*(dh&&u<HT.dh.at?1+HT.dh.up*dh:1),'twr');if(r.over)return;if(e.dead)continue;if(sl&&!e.T.boss)LK.WP.lib.slow(r,e,sl);if(cc&&!e.T.boss&&!e.T.heavy&&!e.T.stop){LK.WP.lib.slow(r,e,HT.cc[0]+HT.cc[1]*cc);e.hcc=r.t+HT.cc[0]+HT.cc[1]*cc;}}
  const sw=hv?tl(r,'sw'):0;if(sw){const Q=R*HT.sw.r;fx({k:'t2wave',x,y,r:Q});for(const e of r.e.slice()){if(got.has(e)||e.dead||e.gh>0||e.po>0||Math.hypot(e.x-x,e.y-y)>Q+e.sz*.5)continue;G.hurt(r,e,d*HT.sw.part*sw,'twr');if(r.over)return;if(!e.dead&&!e.T.boss&&!e.T.heavy&&!e.T.stop&&!e.evt&&e.d+HT.sw.push<r.s.range*.97)LK.WP.lib.push(e,HT.sw.push);}}
  if(!main)return;
  const sr=tl(r,'sr');if(sr){const l=r.e.filter(e=>!got.has(e)&&ok(r,e)&&Math.hypot(e.x-x,e.y-y)<R+HT.sr.far).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,sr);if(l.length){fx({k:'t2splint',x,y,p:l.map(e=>[e.x,e.y])});for(const e of l){G.hurt(r,e,d*HT.sr.part,'twr');if(r.over)return;}}}
  const cr=tl(r,'cr');if(cr){const q=r.op.hc||(r.op.hc=[]),t=HT.cr.t+HT.cr.add*(cr-1);q.push({x,y,r:R*HT.cr.r,t,T:t,c:0});fx({k:'t2burst',x,y,r:R*HT.cr.r,c:'#ff9f6e'});if(q.length>HT.cr.max)q.shift();}};
function craters(r,dt){const l=r.op.hc;if(!l||!l.length)return;const c=HT.cr,d=dps(r.s)*c.part*tl(r,'cr')*(1+HT.mw*tl(r,'mw'));for(let i=l.length-1;i>=0;i--){const q=l[i];if((q.t-=dt)<=0){l.splice(i,1);continue;}if((q.c-=dt)>0)continue;q.c=c.every;TT.disc(r,q.x,q.y,q.r,e=>{fx({k:'t2cut',x:e.x,y:e.y,c:'#ff9f6e'});G.hurt(r,e,d,'twr');});if(r.over)return;}}
OP.T.howitzer={id:'howitzer',n:'Howitzer',marks:7,c:'#ff9f6e',wk:K.week,d:'Fires fewer shots. Instead, shells land where most enemies are. Every fifth one is a heavy round with a much bigger blast.',s:'Heavy shells',
 step(r,dt){const o=r.op,c=K,f=o.f|0,R=c.r*(f===2?c.shock.r:1)*(1+HT.wb*tl(r,'wb')),E=c.every*(1-HT.ql*tl(r,'ql')),L=o.sh||(o.sh=[]);r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*(c.gun-1);
  for(let i=L.length-1;i>=0;i--){const q=L[i];q.t+=dt;if(q.t<q.T)continue;L.splice(i,1);blast(r,q.x,q.y,q.r,q.d,q.sl,q.hv,!q.n0);if(r.over)return;if(q.hop){const u=Math.atan2(q.y-q.y0,q.x-q.x0),h=c.hop;L.push({x:q.x+Math.cos(u)*h.at,y:q.y+Math.sin(u)*h.at,x0:q.x,y0:q.y,t:0,T:h.t,r:q.r*h.r,d:q.d*h.part,sl:q.sl,a:q.a,n0:1});}
    if(q.n)for(let j=0;j<q.n;j++){const a=q.a+j*TAU/q.n;L.push({x:q.x+Math.cos(a)*c.cluster.at,y:q.y+Math.sin(a)*c.cluster.at,x0:q.x,y0:q.y,t:0,T:c.cluster.t,r:c.cluster.r,d:q.d*c.cluster.part,a,n0:1});}}
  craters(r,dt);if(r.over)return;
  o.t2=Math.min(E,(o.t2||0)+dt);if(o.t2<E)return;const p=aim(r,R);if(!p)return;
  const tn=OP.tr(r),n=o.hn=(o.hn||0)+1,H=n%c.heavy.every===0,D=dps(r.s)*c.every*c.part*(1+HT.mw*tl(r,'mw'))/(tn>=1?1.18:1)/(tn>=2?1.1:1);o.t2=0;o.a2=Math.atan2(p.y,p.x);
  const put=(x,y,k,m,w=0)=>L.push({x,y,x0:0,y0:0,t:-w,T:c.fly,r:R*k,d:D*m,a:Math.atan2(y,x)+TAU/8,n:f===1?c.cluster.n:0,sl:f===2?c.shock.sl:0,hv:k>1.2?1:0,hop:tn>=1&&!(k>1.2)?1:0});
  /* vuurstoot: acht granaten na elkaar, in een boog door de drukste kant */
  if(tn>=3&&n%c.fire.every===0){const d=Math.max(18,Math.hypot(p.x,p.y));for(let i=0;i<c.fire.n;i++){const u=o.a2+(i-(c.fire.n-1)/2)*.26,q=Math.min(r.s.range*.95,d+(i%2?8:-4));put(Math.cos(u)*q,Math.sin(u)*q,.8,c.fire.part,i*c.fire.gap);}fx({k:'howgun',a:o.a2});return;}
  put(p.x,p.y,H?c.heavy.r:1,H?c.heavy.m*(1+HT.hc*tl(r,'hc')):1);
  if(tn>=2&&n%c.pair.every===0){const e=TT.crowd(r,R,[p]);if(e){const q=then(e,c.fly+.2);put(q.x,q.y,.9,c.pair.part,.2);}}fx({k:'howgun',a:o.a2});}};
OP.TRAIT.howitzer=[{n:'Walking Fire',d:'After landing, a shell bounces on once and bursts again farther out.'},{n:'Second Barrel',d:'Every other shot also fires a lighter shell at a second group.'},{n:'Fire Mission',d:'Every tenth shot is a rolling barrage of eight shells across the busiest side.'}];
OP.FORM.howitzer=[{n:'Cluster Shell',d:'Every shell bursts into four smaller ones that land around it.'},{n:'Shock Shell',d:'A wider blast that also slows the enemies it hits.'}];
{const f=OP.mul;OP.mul=(r,e)=>f(r,e)*(r.op&&r.op.t==='howitzer'&&e.hmk>r.t?1+e.hmv:1);}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
