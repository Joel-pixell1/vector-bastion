/* VECTOR BASTION - eigenschappen (Traits): elke speciale toren krijgt er drie, bij 1, 4 en 8 marks van die toren zelf. Ze werken vanzelf en horen bij elke vorm. Laden na operations.js, voor towers.js.
   Alleen regels; beeld in tower-traits-draw.js. Teksten staan in OP.TRAIT, het gedrag in het bestand van de toren zelf, achter OP.tr(r)>=1, 2 of 3.
   Een lopend gevecht rekent met r.op.tn; verdien je er halverwege een, dan doet hij meteen mee. Gaat niet mee in de opslag: hij volgt uit de marks. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,TAU=Math.PI*2,K={marks:[1,4,8]};
const L=OP.TRAIT={};
OP.traits=t=>{if(!L[t])return 0;const m=OP.marks('t',t);let n=0;for(const v of K.marks)if(m>=v)n++;return n;};
OP.tr=r=>r.op.tn===undefined?(r.op.tn=OP.traits(r.op.t)):r.op.tn;
G.listeners.push((t,d)=>{if(t!=='mark'||d.k!=='t'||!L[d.id])return;const r=G.run;if(r&&r.op&&r.op.t===d.id)r.op.tn=OP.traits(d.id);K.marks.forEach((m,i)=>{if(d.n>=m&&d.n-d.add<m)G.emit('trait',{t:d.id,i});});});
/* ---------- GEDEELD GEREEDSCHAP VOOR DE TORENS ---------- */
const ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&e.d<=r.s.range;
const dps=s=>s.dmg*(1+s.critC*(s.critD-1))*s.aspd;
/* alles binnen w van het lijnstuk */
const seg=(r,x0,y0,x1,y1,w,f)=>{const X=x1-x0,Y=y1-y0,Q=X*X+Y*Y||1e-6;for(const e of r.e.slice()){if(!ok(r,e))continue;const u=Math.max(0,Math.min(1,((e.x-x0)*X+(e.y-y0)*Y)/Q)),m=w+e.sz*.5;if((x0+X*u-e.x)**2+(y0+Y*u-e.y)**2<m*m){f(e,u);if(r.over)return;}}};
/* alles binnen R van een punt */
const disc=(r,x,y,R,f)=>{for(const e of r.e.slice()){if(!ok(r,e))continue;const m=R+e.sz*.5;if((e.x-x)**2+(e.y-y)**2<m*m){f(e);if(r.over)return;}}};
/* de vijand met de meeste anderen om zich heen; no = plekken die al bezet zijn */
const crowd=(r,R,no)=>{let b=null,v=0;const l=r.e.filter(e=>ok(r,e)).slice(0,50);if(!no&&r.tgt&&ok(r,r.tgt))return r.tgt;for(const e of l){if(no&&no.some(q=>(q.x-e.x)**2+(q.y-e.y)**2<R*R*2.2))continue;let n=(1-e.d/r.s.range)*.5;for(const o of l)if((o.x-e.x)**2+(o.y-e.y)**2<R*R)n+=o.T.boss?4:o.k==='swarm'?.4:1;if(n>v){v=n;b=e;}}return b;};
/* de richting vanaf (x,y) waarin een baan van lengte R de meeste vijanden raakt */
const line=(r,x,y,R,w,no)=>{const l=r.e.filter(e=>ok(r,e)&&e!==no).slice(0,40);let b=null,v=0;for(const e of l){const a=Math.atan2(e.y-y,e.x-x),c=Math.cos(a),s=Math.sin(a);if((e.x-x)**2+(e.y-y)**2<9)continue;let n=0;for(const o of l){const X=o.x-x,Y=o.y-y,u=X*c+Y*s;if(u>0&&u<R&&Math.abs(X*s-Y*c)<w+o.sz*.5)n+=o.T.boss?3:o.k==='swarm'?.4:1;}if(n>v){v=n;b=a;}}return b;};
/* kogels die overal doorheen gaan: q = {x,y,a,v,w,d: schade, h: geraakt, b: keren kaatsen}. Kaatst aan de rand van het bereik naar de volgende vijand */
const shots=(r,l,dt)=>{for(let i=l.length-1;i>=0;i--){const q=l[i],x=q.x,y=q.y;q.x+=Math.cos(q.a)*q.v*dt;q.y+=Math.sin(q.a)*q.v*dt;seg(r,x,y,q.x,q.y,q.w,e=>{if(q.h[e.id])return;q.h[e.id]=1;if(q.burn)e.vb=r.t+q.burn;G.hurt(r,e,q.d,'twr');});if(r.over)return;
  const D=Math.hypot(q.x,q.y);if(D<r.s.range||q.x*Math.cos(q.a)+q.y*Math.sin(q.a)<0)continue;if(!(q.b>0)){l.splice(i,1);continue;}q.b--;q.x*=r.s.range/D;q.y*=r.s.range/D;q.h={};const a=line(r,q.x,q.y,r.s.range*1.6,q.w);q.a=a===null?q.a+Math.PI:a;q.d*=.6;}};
const gun=(r,dt,k)=>{r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*(k-1);};
OP.TT={K,ok,dps,seg,disc,crowd,line,shots,gun};
if(typeof module!=='undefined'&&module.exports)module.exports=OP.TT;
})(typeof window!=='undefined'?window:globalThis);
