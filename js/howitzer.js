/* VECTOR BASTION - speciale toren Howitzer: granaten die neerkomen waar de meeste vijanden lopen. Laden na rail.js. Alleen regels; beeld in howitzer-draw.js.
   Een granaat is onderweg en mikt op waar de groep dan is. Je ziet vooraf waar hij landt; een aangeklikte vijand gaat voor. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,{fx}=OP.x,TT=OP.TT,TAU=Math.PI*2;
const K=OP.TW.howitzer={gun:.35,every:2.4,fly:1.05,r:12,part:.62,edge:.55,week:2974,      /* part = deel van de schade per seconde in de granaten; edge = schade aan de rand van de ontploffing */
  cluster:{n:4,r:7,at:11,t:.4,part:.3},shock:{sl:1.6,r:1.25},
  heavy:{every:5,r:1.45,m:1.9},hop:{at:15,t:.55,part:.42,r:.75},pair:{every:2,part:.6},fire:{every:10,n:8,part:.42,gap:.16}};                              /* vormen */
const dps=s=>s.dmg*(1+s.critC*(s.critD-1))*s.aspd,ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&e.d<=r.s.range;
/* plek van een vijand als de granaat landt */
const then=(e,t)=>{const d=Math.max(8,e.d-(e.fz>0||e.netT>0?0:e.sp||0)*t);return {x:e.c*d,y:e.s*d};};
const aim=(r,R)=>{if(r.tgt&&ok(r,r.tgt))return then(r.tgt,K.fly);const l=r.e.filter(e=>ok(r,e)).slice(0,60).map(e=>({e,p:then(e,K.fly)}));let b=null,bn=0;
  for(const q of l){let n=0;for(const o of l){const R2=R+o.e.sz*.5;if((o.p.x-q.p.x)**2+(o.p.y-q.p.y)**2<R2*R2)n+=o.e.T.boss?4:o.e.k==='swarm'?.4:1;}n+=(1-q.e.d/r.s.range)*.5;if(n>bn){bn=n;b=q;}}if(!b)return null;
  /* het midden van de groep, zolang de gekozen vijand er zelf ook in blijft */
  let x=0,y=0,m=0;for(const o of l){const R2=R+o.e.sz*.5;if((o.p.x-b.p.x)**2+(o.p.y-b.p.y)**2<R2*R2){const w=o===b?1.5:1;x+=o.p.x*w;y+=o.p.y*w;m+=w;}}return {x:x/m,y:y/m};};
const blast=(r,x,y,R,d,sl)=>{fx({k:'howz',x,y,r:R});for(const e of r.e.slice()){if(e.dead||e.gh>0||e.po>0)continue;const m=R+e.sz*.5,q=(e.x-x)**2+(e.y-y)**2;if(q>m*m)continue;G.hurt(r,e,d*(1-(1-K.edge)*Math.sqrt(q)/m),'twr');if(sl&&!e.dead&&!e.T.boss)LK.WP.lib.slow(r,e,sl);}};
OP.T.howitzer={id:'howitzer',n:'Howitzer',marks:7,c:'#ff9f6e',wk:K.week,d:'Fires fewer shots. Instead, shells land where most enemies are. Every fifth one is a heavy round with a much bigger blast.',s:'Heavy shells',
 step(r,dt){const o=r.op,c=K,f=o.f|0,R=c.r*(f===2?c.shock.r:1),L=o.sh||(o.sh=[]);r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*(c.gun-1);
  for(let i=L.length-1;i>=0;i--){const q=L[i];q.t+=dt;if(q.t<q.T)continue;L.splice(i,1);blast(r,q.x,q.y,q.r,q.d,q.sl);if(r.over)return;if(q.hop){const u=Math.atan2(q.y-q.y0,q.x-q.x0),h=c.hop;L.push({x:q.x+Math.cos(u)*h.at,y:q.y+Math.sin(u)*h.at,x0:q.x,y0:q.y,t:0,T:h.t,r:q.r*h.r,d:q.d*h.part,sl:q.sl,a:q.a});}
    if(q.n)for(let j=0;j<q.n;j++){const a=q.a+j*TAU/q.n;L.push({x:q.x+Math.cos(a)*c.cluster.at,y:q.y+Math.sin(a)*c.cluster.at,x0:q.x,y0:q.y,t:0,T:c.cluster.t,r:c.cluster.r,d:q.d*c.cluster.part,a});}}
  o.t2=Math.min(c.every,(o.t2||0)+dt);if(o.t2<c.every)return;const p=aim(r,R);if(!p)return;
  const tn=OP.tr(r),n=o.hn=(o.hn||0)+1,H=n%c.heavy.every===0,D=dps(r.s)*c.every*c.part/(tn>=1?1.18:1)/(tn>=2?1.1:1);o.t2=0;o.a2=Math.atan2(p.y,p.x);
  const put=(x,y,k,m,w=0)=>L.push({x,y,x0:0,y0:0,t:-w,T:c.fly,r:R*k,d:D*m,a:Math.atan2(y,x)+TAU/8,n:f===1?c.cluster.n:0,sl:f===2?c.shock.sl:0,hv:k>1.2?1:0,hop:tn>=1&&!(k>1.2)?1:0});
  /* vuurstoot: acht granaten na elkaar, in een boog door de drukste kant */
  if(tn>=3&&n%c.fire.every===0){const d=Math.max(18,Math.hypot(p.x,p.y));for(let i=0;i<c.fire.n;i++){const u=o.a2+(i-(c.fire.n-1)/2)*.26,q=Math.min(r.s.range*.95,d+(i%2?8:-4));put(Math.cos(u)*q,Math.sin(u)*q,.8,c.fire.part,i*c.fire.gap);}fx({k:'howgun',a:o.a2});return;}
  put(p.x,p.y,H?c.heavy.r:1,H?c.heavy.m:1);
  if(tn>=2&&n%c.pair.every===0){const e=TT.crowd(r,R,[p]);if(e){const q=then(e,c.fly+.2);put(q.x,q.y,.9,c.pair.part,.2);}}fx({k:'howgun',a:o.a2});}};
OP.TRAIT.howitzer=[{n:'Walking Fire',d:'After landing, a shell bounces on once and bursts again farther out.'},{n:'Second Barrel',d:'Every other shot also fires a lighter shell at a second group.'},{n:'Fire Mission',d:'Every tenth shot is a rolling barrage of eight shells across the busiest side.'}];
OP.FORM.howitzer=[{n:'Cluster Shell',d:'Every shell bursts into four smaller ones that land around it.'},{n:'Shock Shell',d:'A wider blast that also slows the enemies it hits.'}];
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
