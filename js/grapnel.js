/* VECTOR BASTION - speciale toren Grapnel: grijpt een vijand met een ketting en slaat hem in een boog door de rest. Laden na perimeter.js. Alleen regels; beeld in grapnel-draw.js.
   Om de paar seconden vliegt de haak naar de vijand waarmee hij onderweg de meeste anderen raakt. Bosses en andere zware lichamen krijgt hij niet van hun plek: die krijgen alleen een harde klap. Sneuvelt de gevangene, dan zwaait het wrak de boog af.
   Stand: r.op.gp = null of {s: 0 uit, 1 zwaai, 2 terug, t: tijd in dit deel, e: gevangene, a, d: begin, dir, to: afstand aan het eind, x, y: de haak}. Gaat niet mee in de opslag. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,X=LK.BT.x,{fx,free}=OP.x,TT=OP.TT;
const K=OP.TW.grapnel={gun:.6,every:2.6,out:.24,swing:1.15,home:.3,arc:2.3,r:4.6,near:.35,first:.3,part:.56,big:.95,boss:1.3,to:[.5,.75],week:LK.PC.K.week+1,      /* part = deel van de schade per seconde voor wie geraakt wordt; first = de gevangene zelf, bij elke klap de helft daarvan; big = klap op wie te zwaar is; to = mogelijke eindafstanden */
  full:{arc:5.4,swing:2,part:.88},slam:{r:13,part:.4},
  fling:{t:.3,by:34,part:.3},chain:{part:.14},reel:{t:1.3,part:.4,tick:.13},whirl:{every:5,arc:12.2,t:2.6,to:.9,part:.8}};                                                                 /* vormen */
const dps=s=>s.dmg*(1+s.critC*(s.critD-1))*s.aspd,ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&e.d<=r.s.range;
K.can=e=>free(e)&&!e.T.boss&&!e.T.heavy&&!e.T.stop&&!e.evt&&e.rd===undefined;
const ease=k=>k*k*(3-2*k),arc=r=>(r.op.f|0)===1?K.full.arc:K.arc,time=r=>(r.op.f|0)===1?K.full.swing:K.swing;
const at=K.at=(q,k,A)=>{const u=ease(k),a=q.a+q.dir*A*u,d=q.d+(q.to-q.d)*u;return {x:Math.cos(a)*d,y:Math.sin(a)*d,a,d};};
/* wie, welke kant op en hoe ver: de boog die de meeste anderen raakt; een aangeklikte vijand wordt zelf gegrepen, of geraakt als hij te zwaar is */
const aim=r=>{const R=r.s.range,l=r.e.filter(e=>ok(r,e)).slice(0,50),A=arc(r);if(!l.length)return null;let c=l.filter(e=>K.can(e)&&e.d>R*.22);const t=r.tgt&&l.includes(r.tgt)?r.tgt:null;
  if(!c.length){const b=t||l.reduce((p,e)=>(e.T.boss?1e3:0)-e.d>(p.T.boss?1e3:0)-p.d?e:p);return {e:b,big:1};}
  if(t&&c.includes(t))c=[t];else if(c.length>14)c=c.filter((e,i)=>i%Math.ceil(c.length/14)===0);let b=null,bn=-1;
  for(const e of c)for(const dir of [1,-1])for(const to of [e.d,R*K.to[0],R*K.to[1]]){const q={a:e.a,d:e.d,dir,to},P=[];for(let i=1;i<=12;i++)P.push(at(q,i/12,A));let n=(e.hp/e.max)*.3+(1-e.d/R)*.4;
    for(const o of l){if(o===e)continue;const m=K.r+o.sz*.5;for(const p of P)if((p.x-o.x)**2+(p.y-o.y)**2<m*m){n+=o===t?6:o.T.boss?3:o.k==='swarm'?.4:1;break;}}if(n>bn){bn=n;b={e,dir,to};}}
  return b;};
OP.T.grapnel={id:'grapnel',n:'Grapnel',marks:12,c:'#ff9db0',wk:K.week,d:'Fires fewer shots. Instead, a hook catches an enemy and swings it through the others, then flings it away. Bosses are too heavy to swing and take one hard blow.',s:'Swings enemies around',
 step(r,dt){const o=r.op,f=o.f|0,q=o.gp;r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*(K.gun-1);o.t2=Math.min(K.every,(o.t2||0)+dt);
  if(!q){if(o.t2<K.every)return;const b=aim(r);if(!b)return;const W=OP.tr(r)>=3&&!b.big&&(o.gn=(o.gn||0)+1)%K.whirl.every===0;o.t2=0;o.gp={s:0,A:W?K.whirl.arc:arc(r),T:W?K.whirl.t:time(r),W:W?1:0,t:0,e:b.e,big:b.big?1:0,dir:b.dir||1,to:W?r.s.range*K.whirl.to:b.to||0,x:0,y:0,p:dps(r.s)*K.every*(f===1?K.full.part:1)*(W?K.whirl.part:1),hit:{},cut:{},n:0};return;}
  q.t+=dt;const e=q.e;
  if(q.s===0){if(e.dead||e.gh>0){q.s=2;q.t=0;q.bx=q.x;q.by=q.y;return;}const k=Math.min(1,q.t/K.out);q.x=e.x*k;q.y=e.y*k;if(k<1)return;q.t=0;const big=q.big||!K.can(e);fx({k:'gphit',x:e.x,y:e.y,a:e.a,b:big?1:0});
   if(big&&OP.tr(r)>=2){q.s=4;q.c=0;G.hurt(r,e,q.p*K.big*(e.T.boss?K.boss:1),'twr');return;}
   if(big){q.s=2;q.bx=e.x;q.by=e.y;G.hurt(r,e,q.p*K.big*(e.T.boss?K.boss:1),'twr');return;}
   q.s=1;q.a=e.a;q.d=e.d;q.sz=e.sz;G.hurt(r,e,q.p*K.first,'twr');return;}
  if(q.s===1){const k=Math.min(1,q.t/q.T),p=at(q,k,q.A);if(q.W&&k>.5&&!q.w2){q.w2=1;q.hit={};}q.x=p.x;q.y=p.y;q.an=p.a;if(!e.dead&&!K.can(e))q.off=1;
   if(!e.dead&&!q.off){e.d=p.d;X.turn(e,p.a);e.cd=Math.max(e.cd||0,.5);}
   for(const v of r.e.slice()){if(v===e||v.dead||v.gh>0||v.po>0||q.hit[v.id])continue;const m=K.r+v.sz*.5;if((v.x-p.x)**2+(v.y-p.y)**2>m*m)continue;q.hit[v.id]=1;q.n++;fx({k:'gphit',x:v.x,y:v.y,a:p.a+q.dir*Math.PI/2,b:0});
    G.hurt(r,v,q.p*K.part*(v.T.boss?K.boss:1),'twr');if(r.over)return;if(!e.dead&&!q.off)G.hurt(r,e,q.p*K.first*.5,'twr');if(r.over)return;}
   if(OP.tr(r)>=1){TT.seg(r,0,0,p.x,p.y,1.2,v=>{if(v===e||q.cut[v.id])return;q.cut[v.id]=1;G.hurt(r,v,q.p*K.chain.part,'twr');});if(r.over)return;}
   if(k<1)return;q.t=0;q.bx=q.x;q.by=q.y;if(f!==2){q.s=3;q.fa=p.a;q.fd=p.d;q.hit={};fx({k:'gphit',x:q.x,y:q.y,a:p.a,b:1});return;}q.s=2;
   if(f===2){fx({k:'gpslam',x:q.x,y:q.y,r:K.slam.r});for(const v of r.e.slice())if(!v.dead&&!(v.gh>0)&&!(v.po>0)&&(v.x-q.x)**2+(v.y-q.y)**2<(K.slam.r+v.sz*.5)**2){G.hurt(r,v,q.p*K.slam.part,'twr');if(r.over)return;}}
   return;}
  /* wegslingeren: recht naar buiten, dwars door wie daar loopt */
  if(q.s===3){const c=K.fling,k=Math.min(1,q.t/c.t),d=Math.max(q.fd,Math.min(r.s.range*.98,q.fd+c.by*k)),x=Math.cos(q.fa)*d,y=Math.sin(q.fa)*d;if(!e.dead&&!q.off&&K.can(e)){e.d=d;X.turn(e,q.fa);}
   TT.disc(r,x,y,K.r+1,v=>{if(v===e||q.hit[v.id])return;q.hit[v.id]=1;fx({k:'gphit',x:v.x,y:v.y,a:q.fa,b:0});G.hurt(r,v,q.p*c.part,'twr');});if(r.over)return;if(k>=1){q.s=2;q.t=0;}return;}
  /* vast blijven zitten in wie te zwaar is, en zagen */
  if(q.s===4){const c=K.reel;if(e.dead||e.gh>0||q.t>=c.t){q.s=2;q.t=0;q.bx=q.x;q.by=q.y;return;}q.x=e.x;q.y=e.y;if((q.c-=dt)<=0){q.c+=c.tick;fx({k:'gphit',x:e.x,y:e.y,a:e.a+q.t*9,b:0});G.hurt(r,e,q.p*c.part*c.tick/c.t*(e.T.boss?K.boss:1),'twr');}return;}
  const k=Math.min(1,q.t/K.home);q.x=q.bx*(1-k);q.y=q.by*(1-k);if(k>=1)o.gp=null;}};
OP.TRAIT.grapnel=[{n:'Razor Chain',d:'The chain itself cuts every enemy it sweeps over.'},{n:'Hold Fast',d:'The hook stays stuck in enemies too heavy to swing and saws into them.'},{n:'Whirlwind',d:'Every fifth catch swings around the tower twice, wider and wider.'}];
OP.FORM.grapnel=[{n:'Full Circle',d:'Swings almost all the way around your tower, with a little less damage per hit.'},{n:'Slam',d:'Smashes the enemy down at the end of the swing and damages everything near it.'}];
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
