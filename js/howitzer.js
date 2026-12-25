/* VECTOR BASTION - speciale toren Howitzer: granaten die neerkomen waar de meeste vijanden lopen. Laden na rail.js. Alleen regels; beeld in howitzer-draw.js.
   Een granaat is onderweg en mikt op waar de groep dan is. Je ziet vooraf waar hij landt; een aangeklikte vijand gaat voor. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,{fx}=OP.x,TAU=Math.PI*2;
const K=OP.TW.howitzer={gun:.35,every:2.4,fly:1.05,r:12,part:.55,edge:.55,week:2974,      /* part = deel van de schade per seconde in de granaten; edge = schade aan de rand van de ontploffing */
  cluster:{n:4,r:7,at:11,t:.4,part:.3},shock:{sl:1.6,r:1.25}};                              /* vormen */
const dps=s=>s.dmg*(1+s.critC*(s.critD-1))*s.aspd,ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&e.d<=r.s.range;
/* plek van een vijand als de granaat landt */
const then=(e,t)=>{const d=Math.max(8,e.d-(e.fz>0||e.netT>0?0:e.sp||0)*t);return {x:e.c*d,y:e.s*d};};
const aim=(r,R)=>{if(r.tgt&&ok(r,r.tgt))return then(r.tgt,K.fly);const l=r.e.filter(e=>ok(r,e)).slice(0,60).map(e=>({e,p:then(e,K.fly)}));let b=null,bn=0;
  for(const q of l){let n=0;for(const o of l){const R2=R+o.e.sz*.5;if((o.p.x-q.p.x)**2+(o.p.y-q.p.y)**2<R2*R2)n+=o.e.T.boss?4:o.e.k==='swarm'?.4:1;}n+=(1-q.e.d/r.s.range)*.5;if(n>bn){bn=n;b=q;}}if(!b)return null;
  /* het midden van de groep, zolang de gekozen vijand er zelf ook in blijft */
  let x=0,y=0,m=0;for(const o of l){const R2=R+o.e.sz*.5;if((o.p.x-b.p.x)**2+(o.p.y-b.p.y)**2<R2*R2){const w=o===b?1.5:1;x+=o.p.x*w;y+=o.p.y*w;m+=w;}}return {x:x/m,y:y/m};};
const blast=(r,x,y,R,d,sl)=>{fx({k:'howz',x,y,r:R});for(const e of r.e.slice()){if(e.dead||e.gh>0||e.po>0)continue;const m=R+e.sz*.5,q=(e.x-x)**2+(e.y-y)**2;if(q>m*m)continue;G.hurt(r,e,d*(1-(1-K.edge)*Math.sqrt(q)/m),'twr');if(sl&&!e.dead&&!e.T.boss)LK.WP.lib.slow(r,e,sl);}};
OP.T.howitzer={id:'howitzer',n:'Howitzer',marks:7,c:'#ff9f6e',wk:K.week,d:'Fires fewer shots. Instead, shells land where most enemies are and hit everything around them. Tap an enemy to aim there.',s:'Heavy shells',
 step(r,dt){const o=r.op,c=K,f=o.f|0,R=c.r*(f===2?c.shock.r:1),L=o.sh||(o.sh=[]);r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*(c.gun-1);
  for(let i=L.length-1;i>=0;i--){const q=L[i];q.t+=dt;if(q.t<q.T)continue;L.splice(i,1);blast(r,q.x,q.y,q.r,q.d,q.sl);if(r.over)return;
    if(q.n)for(let j=0;j<q.n;j++){const a=q.a+j*TAU/q.n;L.push({x:q.x+Math.cos(a)*c.cluster.at,y:q.y+Math.sin(a)*c.cluster.at,x0:q.x,y0:q.y,t:0,T:c.cluster.t,r:c.cluster.r,d:q.d*c.cluster.part,a});}}
  o.t2=Math.min(c.every,(o.t2||0)+dt);if(o.t2<c.every)return;const p=aim(r,R);if(!p)return;
  o.t2=0;o.a2=Math.atan2(p.y,p.x);L.push({x:p.x,y:p.y,x0:0,y0:0,t:0,T:c.fly,r:R,d:dps(r.s)*c.every*c.part,a:o.a2+TAU/8,n:f===1?c.cluster.n:0,sl:f===2?c.shock.sl:0});fx({k:'howgun',a:o.a2});}};
OP.FORM.howitzer=[{n:'Cluster Shell',d:'Every shell bursts into four smaller ones that land around it.'},{n:'Shock Shell',d:'A wider blast that also slows the enemies it hits.'}];
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
