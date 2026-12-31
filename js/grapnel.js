/* VECTOR BASTION - speciale toren Grapnel: grijpt een vijand met een ketting en slaat hem in een boog door de rest. Laden na perimeter.js. Alleen regels; beeld in grapnel-draw.js.
   Om de paar seconden vliegt de haak naar de vijand waarmee hij onderweg de meeste anderen raakt. Bosses en andere zware lichamen krijgt hij niet van hun plek: die krijgen alleen een harde klap. Sneuvelt de gevangene, dan zwaait het wrak de boog af.
   Stand: r.op.gp = null of {s: 0 uit, 1 zwaai, 2 terug, t: tijd in dit deel, e: gevangene, a, d: begin, dir, to: afstand aan het eind, x, y: de haak}. Gaat niet mee in de opslag. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,X=LK.BT.x,{fx,free}=OP.x,TT=OP.TT;
const K=OP.TW.grapnel={gun:.6,every:2.6,out:.24,swing:1.15,home:.3,arc:2.3,r:4.6,near:.35,first:.3,part:.56,big:.95,boss:1.3,to:[.5,.75],week:LK.PC.K.week+1,      /* part = deel van de schade per seconde voor wie geraakt wordt; first = de gevangene zelf, bij elke klap de helft daarvan; big = klap op wie te zwaar is; to = mogelijke eindafstanden */
  full:{arc:5.4,swing:2,part:.88},slam:{r:13,part:.4},
  fling:{t:.3,by:34,part:.3},chain:{part:.14},reel:{t:1.3,part:.4,tick:.13},whirl:{every:5,arc:12.2,t:2.6,to:.9,part:.8}};                                                                 /* vormen */
/* ---------- DE SKILL TREE ---------- data; effecten hieronder, beeld in tower-trees-draw.js */
const GT=K.tree={hh:.03,wh:.06,qw:.03,sk:{r:10,part:.06},mo:{up:.012,n:8},dz:.3,hl:{r:11,part:.08},sh:.1,mk:{t:3,up:.012},mw:.03};
const tl=(r,id)=>OP.tl(r,id),node=(id,n,x,y,from,g,d,v,max=5)=>({id,n,x,y,from,g,d,v,max}),pc=v=>+(v*100).toFixed(1);
OP.TREE.grapnel={col:'#ff9db0',size:[390,580],core:[195,42],g:'M12 2v9M12 11l-5 3v5M12 11l5 3v5M9 5h6',note:'Every step changes what you see on the field. Reset is free.',nodes:[
 node('hh','Heavy Hook',75,140,[],'M12 3v10a5 5 0 01-9 2M12 13a5 5 0 009 2M9 6h6','Everything the hook does hits harder.',l=>`+${l*3}% damage`),
 node('wh','Wide Sweep',195,140,[],'M4 17a9 9 0 0116 0M7 17a5 5 0 0110 0M12 17v3','The swung enemy sweeps a wider path.',l=>`+${l*6}% width`),
 node('qw','Quick Winch',315,140,[],'M20 12a8 8 0 11-3-6M17 2v5h5','Less time between two catches.',l=>`${l*3}% sooner`),
 node('sk','Shock Catch',75,255,['hh'],'M12 8a4 4 0 110 8 4 4 0 010-8M12 2v3M12 19v3M2 12h3M19 12h3','The catch itself jolts everything around the hooked enemy.',l=>`${pc(GT.sk.part*l)}% jolt`),
 node('mo','Momentum',195,255,['wh'],'M3 17l6-6 4 3 8-9M15 5h6v6','Each enemy struck during a swing makes the next blow stronger.',l=>`up to +${pc(GT.mo.up*GT.mo.n*l)}%`),
 node('dz','Dazed',315,255,['qw'],'M5 8l3 3-3 3M19 8l-3 3 3 3M9 4h6M9 20h6M12 9v6','Enemies struck by the swing are slowed.',l=>`${(GT.dz*l).toFixed(2)} s`),
 node('hl','Hard Landing',75,370,['sk'],'M12 3v10M8 9l4 5 4-5M4 18h16M6 21h12','Where a catch ends, it bursts.',l=>`${pc(GT.hl.part*l)}% burst`),
 node('sh','Second Hook',195,370,['mo'],'M5 19L19 5M13 5h6v6M5 13v6h6','When a swing ends, a second hook strikes the toughest enemy in range.',l=>`${pc(GT.sh*l)}% strike`),
 node('mk','Marked',315,370,['dz'],'M4 9l8-5 8 5M4 15l8 5 8-5M12 10v4','Enemies struck by the swing take more damage from everything for 3 seconds.',l=>`+${pc(GT.mk.up*l)}%`),
 node('mw','Master Chain',195,485,['hl','sh','mk'],'M9 8a4 4 0 100 8h2M15 8a4 4 0 110 8h-2M9 12h6','Hook damage grows without end.',l=>`+${l*3}%`,999)]};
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
/* een klap rond een plek */
const burst=(r,x,y,R,d)=>{fx({k:'t2wave',x,y,r:R});TT.disc(r,x,y,R,v=>G.hurt(r,v,d,'twr'));};
/* het einde van een vangst: waar hij neerkomt, en de tweede haak */
const land=(r,q)=>{const hl=tl(r,'hl'),sh=tl(r,'sh');if(hl){const e=q.e,x=e.dead?q.x:e.x,y=e.dead?q.y:e.y;burst(r,x,y,GT.hl.r,q.p*GT.hl.part*hl);if(r.over)return;}
  if(sh){let b=null;for(const e of r.e)if(ok(r,e)&&e!==q.e&&(!b||(e.T.boss?1e30:0)+e.hp>(b.T.boss?1e30:0)+b.hp))b=e;if(b){fx({k:'t2link',x:b.x,y:b.y});G.hurt(r,b,q.p*GT.sh*sh,'twr');}}};
OP.T.grapnel={id:'grapnel',n:'Grapnel',marks:12,c:'#ff9db0',wk:K.week,d:'Fires fewer shots. Instead, a hook catches an enemy and swings it through the others, then flings it away. Bosses are too heavy to swing and take one hard blow.',s:'Swings enemies around',
 step(r,dt){const o=r.op,f=o.f|0,q=o.gp;r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*(K.gun-1);const E=K.every*(1-GT.qw*tl(r,'qw'));o.t2=Math.min(E,(o.t2||0)+dt);
  if(!q){if(o.t2<E)return;const b=aim(r);if(!b)return;const W=OP.tr(r)>=3&&!b.big&&(o.gn=(o.gn||0)+1)%K.whirl.every===0;o.t2=0;o.gp={s:0,A:W?K.whirl.arc:arc(r),T:W?K.whirl.t:time(r),W:W?1:0,t:0,e:b.e,big:b.big?1:0,dir:b.dir||1,to:W?r.s.range*K.whirl.to:b.to||0,x:0,y:0,p:dps(r.s)*K.every*(f===1?K.full.part:1)*(W?K.whirl.part:1)*(1+GT.hh*tl(r,'hh'))*(1+GT.mw*tl(r,'mw')),hit:{},cut:{},n:0};return;}
  q.t+=dt;const e=q.e;
  if(q.s===0){if(e.dead||e.gh>0){q.s=2;q.t=0;q.bx=q.x;q.by=q.y;return;}const k=Math.min(1,q.t/K.out);q.x=e.x*k;q.y=e.y*k;if(k<1)return;q.t=0;const big=q.big||!K.can(e);fx({k:'gphit',x:e.x,y:e.y,a:e.a,b:big?1:0});
   const sk=tl(r,'sk');if(sk){fx({k:'t2burst',x:e.x,y:e.y,r:GT.sk.r,c:'#ff9db0'});TT.disc(r,e.x,e.y,GT.sk.r,v=>{if(v!==e)G.hurt(r,v,q.p*GT.sk.part*sk,'twr');});if(r.over)return;if(e.dead){q.s=2;q.t=0;q.bx=q.x;q.by=q.y;return;}}
   if(big&&OP.tr(r)>=2){q.s=4;q.c=0;G.hurt(r,e,q.p*K.big*(e.T.boss?K.boss:1),'twr');return;}
   if(big){q.s=2;q.bx=e.x;q.by=e.y;G.hurt(r,e,q.p*K.big*(e.T.boss?K.boss:1),'twr');if(!r.over)land(r,q);return;}
   q.s=1;q.a=e.a;q.d=e.d;q.sz=e.sz;G.hurt(r,e,q.p*K.first,'twr');return;}
  if(q.s===1){const k=Math.min(1,q.t/q.T),p=at(q,k,q.A);if(q.W&&k>.5&&!q.w2){q.w2=1;q.hit={};}q.x=p.x;q.y=p.y;q.an=p.a;if(!e.dead&&!K.can(e))q.off=1;
   if(!e.dead&&!q.off){e.d=p.d;X.turn(e,p.a);e.cd=Math.max(e.cd||0,.5);}
   for(const v of r.e.slice()){if(v===e||v.dead||v.gh>0||v.po>0||q.hit[v.id])continue;const m=K.r*(1+GT.wh*tl(r,'wh'))+v.sz*.5;if((v.x-p.x)**2+(v.y-p.y)**2>m*m)continue;q.hit[v.id]=1;q.n++;
    const mk=tl(r,'mk'),dz=tl(r,'dz'),mo=1+GT.mo.up*tl(r,'mo')*Math.min(GT.mo.n,q.n-1);if(mk){v.gmk=r.t+GT.mk.t;v.gmv=GT.mk.up*mk;}if(dz&&!v.T.boss){LK.WP.lib.slow(r,v,GT.dz*dz);v.gdz=r.t+GT.dz*dz;}fx({k:'gphit',x:v.x,y:v.y,a:p.a+q.dir*Math.PI/2,b:0});
    G.hurt(r,v,q.p*K.part*mo*(v.T.boss?K.boss:1),'twr');if(r.over)return;if(!e.dead&&!q.off)G.hurt(r,e,q.p*K.first*.5,'twr');if(r.over)return;}
   if(OP.tr(r)>=1){TT.seg(r,0,0,p.x,p.y,1.2,v=>{if(v===e||q.cut[v.id])return;q.cut[v.id]=1;G.hurt(r,v,q.p*K.chain.part,'twr');});if(r.over)return;}
   if(k<1)return;q.t=0;q.bx=q.x;q.by=q.y;if(f!==2){q.s=3;q.fa=p.a;q.fd=p.d;q.hit={};fx({k:'gphit',x:q.x,y:q.y,a:p.a,b:1});return;}q.s=2;
   if(f===2){fx({k:'gpslam',x:q.x,y:q.y,r:K.slam.r});for(const v of r.e.slice())if(!v.dead&&!(v.gh>0)&&!(v.po>0)&&(v.x-q.x)**2+(v.y-q.y)**2<(K.slam.r+v.sz*.5)**2){G.hurt(r,v,q.p*K.slam.part,'twr');if(r.over)return;}land(r,q);}
   return;}
  /* wegslingeren: recht naar buiten, dwars door wie daar loopt */
  if(q.s===3){const c=K.fling,k=Math.min(1,q.t/c.t),d=Math.max(q.fd,Math.min(r.s.range*.98,q.fd+c.by*k)),x=Math.cos(q.fa)*d,y=Math.sin(q.fa)*d;if(!e.dead&&!q.off&&K.can(e)){e.d=d;X.turn(e,q.fa);}
   TT.disc(r,x,y,K.r+1,v=>{if(v===e||q.hit[v.id])return;q.hit[v.id]=1;fx({k:'gphit',x:v.x,y:v.y,a:q.fa,b:0});G.hurt(r,v,q.p*c.part,'twr');});if(r.over)return;if(k>=1){q.s=2;q.t=0;q.x=q.bx=x;q.y=q.by=y;land(r,q);}return;}
  /* vast blijven zitten in wie te zwaar is, en zagen */
  if(q.s===4){const c=K.reel;if(e.dead||e.gh>0||q.t>=c.t){q.s=2;q.t=0;q.bx=q.x;q.by=q.y;land(r,q);return;}q.x=e.x;q.y=e.y;if((q.c-=dt)<=0){q.c+=c.tick;fx({k:'gphit',x:e.x,y:e.y,a:e.a+q.t*9,b:0});G.hurt(r,e,q.p*c.part*c.tick/c.t*(e.T.boss?K.boss:1),'twr');}return;}
  const k=Math.min(1,q.t/K.home);q.x=q.bx*(1-k);q.y=q.by*(1-k);if(k>=1)o.gp=null;}};
{const f=OP.mul;OP.mul=(r,e)=>f(r,e)*(r.op&&r.op.t==='grapnel'&&e.gmk>r.t?1+e.gmv:1);}
OP.TRAIT.grapnel=[{n:'Razor Chain',d:'The chain itself cuts every enemy it sweeps over.'},{n:'Hold Fast',d:'The hook stays stuck in enemies too heavy to swing and saws into them.'},{n:'Whirlwind',d:'Every fifth catch swings around the tower twice, wider and wider.'}];
OP.FORM.grapnel=[{n:'Full Circle',d:'Swings almost all the way around your tower, with a little less damage per hit.'},{n:'Slam',d:'Smashes the enemy down at the end of the swing and damages everything near it.'}];
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
