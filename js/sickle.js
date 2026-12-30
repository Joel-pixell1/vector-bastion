/* VECTOR BASTION - speciale toren Sickle: messen die in een wijde bocht uitvliegen en terugkomen. Laden na howitzer.js. Alleen regels; beeld in sickle-draw.js.
   De baan is een lus vanaf de toren: hoek a + dir*turn*k, afstand reach*sin(pi*k). Elke vijand wordt op de heenweg en op de terugweg een keer geraakt. Hij gooit waar de lus de meeste vijanden pakt. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,{fx}=OP.x,TT=OP.TT,TAU=Math.PI*2;
const K=OP.TW.sickle={gun:.6,every:1.8,fly:2.1,turn:1.5,reach:.94,r:4.2,part:.61,boss:1.25,week:LK.PC.K.week+1,      /* part = deel van de schade per seconde per keer raken; boss = extra tegen bosses, want daar pakt hij er maar een */
  twin:{part:.72},grow:{add:.14,max:1.4},
  fan:{every:3,apart:.55,part:.55},hover:{t:.5,tick:.17,part:.16},bleed:{t:2,tick:.4,part:.4},moon:{every:9,at:.6,t:2.8,r:8,part:1.5}};                                                               /* vormen */
const dps=s=>s.dmg*(1+s.critC*(s.critD-1))*s.aspd,ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&e.d<=r.s.range;
const at=K.at=(q,k)=>{const a=q.a+q.dir*K.turn*k,d=q.R*Math.sin(Math.PI*k);return {x:Math.cos(a)*d,y:Math.sin(a)*d,a};};
/* voor elke vijand de lus die op de heenweg door hem heen gaat; de lus met de meeste vijanden wint, een aangeklikte vijand gaat voor */
const aim=r=>{const R=r.s.range*K.reach,l=r.e.filter(e=>ok(r,e)).slice(0,50);let b=null,bn=0;if(!l.length)return null;const L=r.tgt&&ok(r,r.tgt)?[r.tgt]:l.length>24?l.filter((e,i)=>i%2===0):l;
  for(const e of L)for(const dir of [1,-1]){const k=Math.asin(Math.min(1,e.d/R))/Math.PI,q={a:e.a-dir*K.turn*k,dir,R};let n=0;const P=[];for(let i=1;i<14;i++)P.push(at(q,i/14));
    for(const o of l){const m=K.r+o.sz*.5+1.5;for(const p of P)if((p.x-o.x)**2+(p.y-o.y)**2<m*m){n+=o.T.boss?4:o.k==='swarm'?.4:1;break;}}n+=1-e.d/r.s.range;if(n>bn){bn=n;b=q;}}
  return b;};
OP.T.sickle={id:'sickle',n:'Sickle',marks:14,c:'#5fe3c0',wk:K.week,d:'Fires fewer shots. Instead, blades fly out in a wide curve and return. They cut every enemy on the way out and again on the way back. Every third throw is a fan of three.',s:'Returning blades',
 step(r,dt){const o=r.op,c=K,f=o.f|0,L=o.bl||(o.bl=[]),tn=OP.tr(r);r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*(c.gun-1);
  for(let i=L.length-1;i>=0;i--){const q=L[i];if(tn>=1&&q.t>=c.fly/2&&!(q.hg>=c.hover.t)){if(q.hg===undefined)q.hg=q.hc=0;q.hg+=dt;if((q.hc-=dt)<=0){q.hc=c.hover.tick;TT.disc(r,q.x,q.y,c.r+1.5,e=>G.hurt(r,e,q.d*c.hover.part,'twr'));if(r.over)return;}continue;}
   q.t+=dt;const k=q.t/c.fly;if(k>=1){L.splice(i,1);continue;}const p=at(q,k),leg=k<.5?1:2;q.x=p.x;q.y=p.y;
   for(const e of r.e.slice()){if(e.dead||e.gh>0||e.po>0||q.hit[e.id]>=leg)continue;const m=c.r+e.sz*.5;if((e.x-p.x)**2+(e.y-p.y)**2>m*m)continue;const twice=leg===2&&q.hit[e.id]===1;q.hit[e.id]=leg;if(twice&&tn>=2){const l=o.kb||(o.kb=[]);if(l.length<40)l.push({e,t:c.bleed.t,c:c.bleed.tick,d:q.d*c.bleed.part*c.bleed.tick/c.bleed.t});}
    G.hurt(r,e,q.d*q.m*(e.T.boss?c.boss:1),'twr');if(q.g)q.m=Math.min(c.grow.max,q.m+c.grow.add);fx({k:'sick',x:e.x,y:e.y,a:p.a+(leg===1?0:Math.PI)});if(r.over)return;}}
  if(o.kb)for(let i=o.kb.length-1;i>=0;i--){const q=o.kb[i];q.t-=dt;if(q.e.dead||q.t<=0){o.kb.splice(i,1);continue;}if((q.c-=dt)<=0){q.c+=c.bleed.tick;G.hurt(r,q.e,q.d,'twr');if(r.over)return;}}
  /* de grote maan: een keer rond de toren */
  if(o.km){const q=o.km;q.t+=dt;if(q.t>=c.moon.t)o.km=null;else{const a=q.a+TAU*q.t/c.moon.t,D=r.s.range*c.moon.at;q.x=Math.cos(a)*D;q.y=Math.sin(a)*D;q.an=a;TT.disc(r,q.x,q.y,c.moon.r,e=>{if(q.hit[e.id])return;q.hit[e.id]=1;fx({k:'sick',x:e.x,y:e.y,a:a+Math.PI/2});G.hurt(r,e,q.d,'twr');});if(r.over)return;}}
  o.t2=Math.min(c.every,(o.t2||0)+dt);if(o.t2<c.every)return;const b=aim(r);if(!b)return;
  o.t2=0;o.a2=b.a;const d=dps(r.s)*c.every*c.part*(f===1?c.twin.part:1);const n=o.kn=(o.kn||0)+1,F=n%c.fan.every===0?[0,c.fan.apart,-c.fan.apart]:[0];if(tn>=3&&n%c.moon.every===0&&!o.km)o.km={a:b.a,t:0,d:dps(r.s)*c.every*c.part*c.moon.part,hit:{}};
  for(let j=0;j<(f===1?2:1);j++)for(const u of F)L.push({a:b.a+j*Math.PI+u,dir:b.dir,R:b.R*(u?.9:1),t:0,x:0,y:0,d:d*(F.length>1?c.fan.part:1),m:1,g:f===2?1:0,hit:{}});}};
OP.TRAIT.sickle=[{n:'Hover',d:'At its farthest point the blade hangs in the air for a moment and keeps cutting.'},{n:'Open Cut',d:'An enemy cut on the way out and on the way back keeps losing health for 2 seconds.'},{n:'Harvest Moon',d:'Every ninth throw a huge blade also circles the tower once.'}];
OP.FORM.sickle=[{n:'Twin Blades',d:'Throws two lighter blades at once, in opposite directions.'},{n:'Whetted Blade',d:'Every enemy it cuts makes the blade stronger until it returns, up to 40%.'}];
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
