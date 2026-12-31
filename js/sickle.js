/* VECTOR BASTION - speciale toren Sickle: messen die in een wijde bocht uitvliegen en terugkomen. Laden na howitzer.js. Alleen regels; beeld in sickle-draw.js.
   De baan is een lus vanaf de toren: hoek a + dir*turn*k, afstand reach*sin(pi*k). Elke vijand wordt op de heenweg en op de terugweg een keer geraakt. Hij gooit waar de lus de meeste vijanden pakt. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,{fx}=OP.x,TT=OP.TT,TAU=Math.PI*2;
const K=OP.TW.sickle={gun:.6,every:1.8,fly:2.1,turn:1.5,reach:.94,r:4.2,part:.61,boss:1.25,week:LK.PC.K.week+1,      /* part = deel van de schade per seconde per keer raken; boss = extra tegen bosses, want daar pakt hij er maar een */
  twin:{part:.72},grow:{add:.14,max:1.4},
  fan:{every:3,apart:.55,part:.55},hover:{t:.5,tick:.17,part:.16},bleed:{t:2,tick:.4,part:.4},moon:{every:9,at:.6,t:2.8,r:8,part:1.5}};                                                               /* vormen */
/* ---------- DE SKILL TREE ---------- data; effecten hieronder, beeld in tower-trees-draw.js */
const ST=K.tree={wb:.05,ke:.03,qt:.03,tb:{r:10,part:.06},rc:.07,hc:{r:.3,part:.05},ce:.3,dc:{at:.7,add:.08},sb:{every:4,part:.25,add:.08},mw:.03};
const tl=(r,id)=>OP.tl(r,id),node=(id,n,x,y,from,g,d,v,max=5)=>({id,n,x,y,from,g,d,v,max}),pc=v=>+(v*100).toFixed(1);
OP.TREE.sickle={col:'#5fe3c0',size:[390,580],core:[195,42],g:'M19 8C13 1 3 5 4 15c2-6 8-9 15-7zM4 15l3 6',note:'Every step changes what you see on the field. Reset is free.',nodes:[
 node('wb','Wide Blade',75,140,[],'M5 17C3 7 13 2 21 7c-7-1-11 3-12 11zM2 21l3-4','The blade is bigger and catches more.',l=>`+${l*5}% width`),
 node('ke','Keen Edge',195,140,[],'M4 20L20 4M14 4h6v6M4 14l6 6','Blades cut deeper.',l=>`+${l*3}% cut`),
 node('qt','Quick Throw',315,140,[],'M20 12a8 8 0 11-3-6M17 2v5h5','Less time between two throws.',l=>`${l*3}% sooner`),
 node('tb','Tip Burst',75,255,['wb'],'M12 9a3 3 0 110 6 3 3 0 010-6M12 2v4M12 18v4M2 12h4M18 12h4','At its farthest point the blade sends out a ring.',l=>`${pc(ST.tb.part*l)}% ring`),
 node('rc','Return Cut',195,255,['ke'],'M9 5L4 10l5 5M4 10h10a5 5 0 010 10H9','Cuts on the way back hit harder.',l=>`+${pc(ST.rc*l)}% back`),
 node('hc','Homecoming',315,255,['qt'],'M12 8a4 4 0 110 8 4 4 0 010-8M12 3a9 9 0 110 18 9 9 0 010-18','A returning blade lands with a pulse around your tower.',l=>`${pc(ST.hc.part*l)}% pulse`),
 node('ce','Chill Edge',75,370,['tb'],'M12 3v18M4 7l16 10M20 7L4 17','Enemies cut by a blade are slowed.',l=>`${(ST.ce*l).toFixed(1)} s`),
 node('dc','Deep Cut',195,370,['rc'],'M12 3l7 9-7 9-7-9zM8 16l8-8','Enemies that still have most of their health are cut harder.',l=>`+${pc(ST.dc.add*l)}%`),
 node('sb','Spare Blade',315,370,['hc'],'M3 8c5-5 11-3 13 2-5-2-8 0-9 3zM21 16c-5 5-11 3-13-2 5 2 8 0 9-3z','Every fourth throw adds a blade to the other side.',l=>`${pc(ST.sb.part+ST.sb.add*l)}% blade`),
 node('mw','Master Sickle',195,485,['ce','dc','sb'],'M4 16C3 7 12 2 20 6c-7 0-11 3-12 10zM6 21h12','Blade damage grows without end.',l=>`+${l*3}%`,999)]};
const dps=s=>s.dmg*(1+s.critC*(s.critD-1))*s.aspd,ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&e.d<=r.s.range;
const at=K.at=(q,k)=>{const a=q.a+q.dir*K.turn*k,d=q.R*Math.sin(Math.PI*k);return {x:Math.cos(a)*d,y:Math.sin(a)*d,a};};
/* voor elke vijand de lus die op de heenweg door hem heen gaat; de lus met de meeste vijanden wint, een aangeklikte vijand gaat voor */
const aim=r=>{const R=r.s.range*K.reach,l=r.e.filter(e=>ok(r,e)).slice(0,50);let b=null,bn=0;if(!l.length)return null;const L=r.tgt&&ok(r,r.tgt)?[r.tgt]:l.length>24?l.filter((e,i)=>i%2===0):l;
  for(const e of L)for(const dir of [1,-1]){const k=Math.asin(Math.min(1,e.d/R))/Math.PI,q={a:e.a-dir*K.turn*k,dir,R};let n=0;const P=[];for(let i=1;i<14;i++)P.push(at(q,i/14));
    for(const o of l){const m=K.r+o.sz*.5+1.5;for(const p of P)if((p.x-o.x)**2+(p.y-o.y)**2<m*m){n+=o.T.boss?4:o.k==='swarm'?.4:1;break;}}n+=1-e.d/r.s.range;if(n>bn){bn=n;b=q;}}
  return b;};
OP.T.sickle={id:'sickle',n:'Sickle',marks:14,c:'#5fe3c0',wk:K.week,d:'Fires fewer shots. Instead, blades fly out in a wide curve and return. They cut every enemy on the way out and again on the way back. Every third throw is a fan of three.',s:'Returning blades',
 step(r,dt){const o=r.op,c=K,f=o.f|0,L=o.bl||(o.bl=[]),tn=OP.tr(r),W=c.r*(1+ST.wb*tl(r,'wb')),rc=tl(r,'rc'),ce=tl(r,'ce'),dc=tl(r,'dc'),tb=tl(r,'tb'),hc=tl(r,'hc'),E=c.every*(1-ST.qt*tl(r,'qt'));r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*(c.gun-1);
  for(let i=L.length-1;i>=0;i--){const q=L[i];if(tn>=1&&q.t>=c.fly/2&&!(q.hg>=c.hover.t)){if(q.hg===undefined)q.hg=q.hc=0;q.hg+=dt;if((q.hc-=dt)<=0){q.hc=c.hover.tick;TT.disc(r,q.x,q.y,W+1.5,e=>G.hurt(r,e,q.d*c.hover.part,'twr'));if(r.over)return;}continue;}
   q.t+=dt;const k=q.t/c.fly;
   /* thuis: een puls rond de toren */
   if(k>=1){L.splice(i,1);if(hc&&!q.sp){const R=r.s.range*ST.hc.r;fx({k:'t2wave',x:0,y:0,r:R});TT.disc(r,0,0,R,e=>G.hurt(r,e,q.d*ST.hc.part*hc,'twr'));if(r.over)return;}continue;}const p=at(q,k),leg=k<.5?1:2;q.x=p.x;q.y=p.y;
   if(leg===2&&tb&&!q.tip&&!q.sp){q.tip=1;fx({k:'t2burst',x:p.x,y:p.y,r:ST.tb.r,c:'#5fe3c0'});TT.disc(r,p.x,p.y,ST.tb.r,e=>G.hurt(r,e,q.d*ST.tb.part*tb,'twr'));if(r.over)return;}
   for(const e of r.e.slice()){if(e.dead||e.gh>0||e.po>0||q.hit[e.id]>=leg)continue;const m=W+e.sz*.5;if((e.x-p.x)**2+(e.y-p.y)**2>m*m)continue;const twice=leg===2&&q.hit[e.id]===1;q.hit[e.id]=leg;if(twice&&tn>=2){const l=o.kb||(o.kb=[]);if(l.length<40)l.push({e,t:c.bleed.t,c:c.bleed.tick,d:q.d*c.bleed.part*c.bleed.tick/c.bleed.t});}
    if(ce&&!e.T.boss){LK.WP.lib.slow(r,e,ST.ce*ce);e.sch=r.t+ST.ce*ce;}G.hurt(r,e,q.d*q.m*(e.T.boss?c.boss:1)*(leg===2?1+ST.rc*rc:1)*(dc&&e.hp>e.max*ST.dc.at?1+ST.dc.add*dc:1),'twr');if(q.g)q.m=Math.min(c.grow.max,q.m+c.grow.add);fx({k:'sick',x:e.x,y:e.y,a:p.a+(leg===1?0:Math.PI)});if(r.over)return;}}
  if(o.kb)for(let i=o.kb.length-1;i>=0;i--){const q=o.kb[i];q.t-=dt;if(q.e.dead||q.t<=0){o.kb.splice(i,1);continue;}if((q.c-=dt)<=0){q.c+=c.bleed.tick;G.hurt(r,q.e,q.d,'twr');if(r.over)return;}}
  /* de grote maan: een keer rond de toren */
  if(o.km){const q=o.km;q.t+=dt;if(q.t>=c.moon.t)o.km=null;else{const a=q.a+TAU*q.t/c.moon.t,D=r.s.range*c.moon.at;q.x=Math.cos(a)*D;q.y=Math.sin(a)*D;q.an=a;TT.disc(r,q.x,q.y,c.moon.r,e=>{if(q.hit[e.id])return;q.hit[e.id]=1;fx({k:'sick',x:e.x,y:e.y,a:a+Math.PI/2});G.hurt(r,e,q.d,'twr');});if(r.over)return;}}
  o.t2=Math.min(E,(o.t2||0)+dt);if(o.t2<E)return;const b=aim(r);if(!b)return;
  o.t2=0;o.a2=b.a;const M=(1+ST.ke*tl(r,'ke'))*(1+ST.mw*tl(r,'mw')),d=dps(r.s)*c.every*c.part*(f===1?c.twin.part:1)*M;const n=o.kn=(o.kn||0)+1,F=n%c.fan.every===0?[0,c.fan.apart,-c.fan.apart]:[0];if(tn>=3&&n%c.moon.every===0&&!o.km)o.km={a:b.a,t:0,d:dps(r.s)*c.every*c.part*c.moon.part*M,hit:{}};
  const sb=tl(r,'sb');if(sb&&n%ST.sb.every===0)L.push({a:b.a+(f===1?Math.PI/2:Math.PI),dir:b.dir,R:b.R,t:0,x:0,y:0,d:d*(ST.sb.part+ST.sb.add*sb),m:1,g:f===2?1:0,hit:{},sp:1});
  for(let j=0;j<(f===1?2:1);j++)for(const u of F)L.push({a:b.a+j*Math.PI+u,dir:b.dir,R:b.R*(u?.9:1),t:0,x:0,y:0,d:d*(F.length>1?c.fan.part:1),m:1,g:f===2?1:0,hit:{}});}};
OP.TRAIT.sickle=[{n:'Hover',d:'At its farthest point the blade hangs in the air for a moment and keeps cutting.'},{n:'Open Cut',d:'An enemy cut on the way out and on the way back keeps losing health for 2 seconds.'},{n:'Harvest Moon',d:'Every ninth throw a huge blade also circles the tower once.'}];
OP.FORM.sickle=[{n:'Twin Blades',d:'Throws two lighter blades at once, in opposite directions.'},{n:'Whetted Blade',d:'Every enemy it cuts makes the blade stronger until it returns, up to 40%.'}];
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
