/* VECTOR BASTION - twee speciale torens: Solaris en Reprisal. Laden na area-events.js. Alleen regels; beeld in pacts-draw.js. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,FM=OP.FM,{fx,adiff,near}=OP.x,TT=OP.TT,PC=LK.PC={};
const K=PC.K={week:2974};
/* ---------- TORENS ---------- */
const T=PC.T={
 solaris:{gun:.65,tick:.25,part:.68,max:2.2,up:5,keep:.6,split:.5,line:.45,w:2.6,flare:{from:.75,hold:3.5,arc:1.6,t:.9,part:1.5,left:.45,w:2.2},glow:{r:11,part:.9,keep:.85},prism:{n:2,r:24,part:.3},noon:1.7},   /* part = schade van de straal bij het begin, max = maal op volle hitte, up = seconden tot heet */
 reprisal:{gun:.7,hp:1.35,hit:.09,idle:.055,part:3.2,r:1,push:14,mend:.07,plate:{part:.8,w:7},thorn:{every:.5,part:.35},steady:.008,ret:{lose:.25,over:4,cd:30,m:1.6}}};            /* hit = lading per klap, idle = lading per seconde zolang er vijanden in bereik zijn */
const dps=s=>s.dmg*(1+s.critC*(s.critD-1))*s.aspd,gun=(r,dt,k)=>{r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*(k-1);},ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&e.d<=r.s.range;
/* ---------- DE SKILL TREES van Solaris en Reprisal ---------- zelfde opzet als in towers.js; beeld in tower-trees-draw.js */
const ST=T.solaris.tree={hc:.05,fi:.08,sf:.12,wh:.09,kh:.06,fc:.07,ss:{r:12,part:.09,every:1},rf:{at:.5,part:.07},et:{t:2,part:.06,every:.5},mw:.03};
const RP=T.reprisal.tree={hs:.05,qc:.04,hp:.14,sr:{t:.6,part:.065},sp:{part:.04,every:1,at:.55},op:.2,gr:.14,cc:.04,mk:{add:.05,t:30},mw:.03};
const tl=(r,id)=>OP.tl(r,id),node=(id,n,x,y,from,g,d,v,max)=>({id,n,x,y,from,g,d,v,max});
const P=[[75,140],[195,140],[315,140],[75,255],[195,255],[315,255],[75,370],[195,370],[315,370],[195,485]];
const sheet=(col,g,l)=>({col,size:[390,580],core:[195,42],g,note:'Every step changes what you see on the field. Reset is free.',nodes:l.map(([id,n,g,d,v],i)=>node(id,n,P[i][0],P[i][1],i<3?[]:i<9?[l[i-3][0]]:[l[6][0],l[7][0],l[8][0]],g,d,v,i<9?5:999))});
OP.TREE.solaris=sheet('#ffd84d','M12 7a5 5 0 110 10 5 5 0 010-10zM12 2v3M12 19v3M2 12h3M19 12h3',[
 ['hc','Hot Core','M12 7a5 5 0 110 10 5 5 0 010-10z','The beam burns hotter.',l=>`+${l*5}% beam`],
 ['fi','Fast Ignition','M13 2L5 14h6l-1 8 8-12h-6z','The beam reaches full heat sooner.',l=>`${l*8}% faster`],
 ['sf','Strong Flare','M3 18C9 6 15 6 21 18M12 4v5','The sweeping flare hits harder and shows wider.',l=>`+${l*12}% flare`],
 ['wh','White Heat','M12 3c6 7 6 9 5 13a5 5 0 01-10 0c-1-4 1-6 5-13z','Full heat is worth more. The beam turns white.',l=>`+${l*9}% at full heat`],
 ['kh','Kept Heat','M7 4h10v16H7zM7 14h10M7 9h10','More heat stays when the beam moves to a new enemy.',l=>`+${l*6}% kept`],
 ['fc','Flare Charge','M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v4l3 2','Less time at full heat before the next flare.',l=>`${l*7}% sooner`],
 ['ss','Sunspot','M12 5l7 7-7 7-7-7zM12 10a2 2 0 110 4 2 2 0 010-4','At high heat, a ring bursts around the target every second.',l=>`${l*9}% burst`],
 ['rf','Side Ray','M3 12h9M12 12l9-6M12 12l9 6','While hot, a thin second ray burns another enemy.',l=>`${l*7}% of the beam`],
 ['et','Ember Trail','M3 9h18M3 15h18M7 5l-3 4M13 5l-3 4','Enemies swept by a flare keep burning.',l=>`${l*6}% burn`],
 ['mw','Master Lens','M12 3l9 9-9 9-9-9zM12 8v8M8 12h8','Beam and flare damage grow without end.',l=>`+${l*3}%`]]);
OP.TREE.reprisal=sheet('#ff8fd0','M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',[
 ['hs','Heavy Strike','M12 3l8 4.5v9L12 21l-8-4.5v-9z','The full strike hits harder.',l=>`+${l*7}% strike`],
 ['qc','Quick Charge','M13 2L5 14h6l-1 8 8-12h-6z','The plates fill sooner.',l=>`+${l*5}% charge`],
 ['hp','Hard Plates','M4 9h16M4 15h16','Each single plate strikes harder and wider.',l=>`+${l*14}% plate`],
 ['sr','Second Ring','M12 8a4 4 0 110 8 4 4 0 010-8zM12 3a9 9 0 110 18 9 9 0 010-18','A full strike is followed by a second, weaker ring.',l=>`${l*9}% ring`],
 ['sp','Spines','M12 12L4 6M12 12l8-6M12 12v9','Every second, short spines strike the two closest enemies.',l=>`${l*4}% spine`],
 ['op','Split Plate','M3 12h18M6 9l-3 3 3 3M18 9l3 3-3 3','A plate also strikes in the opposite direction.',l=>`${l*14}% of a plate`],
 ['gr','Grudge','M12 3l7 9-7 9-7-9zM8 12h8','Full strikes hit bosses and heavy enemies much harder.',l=>`+${l*14}%`],
 ['cc','Carried Charge','M7 4h10v16H7zM7 15h10','The plates keep some charge after a full strike.',l=>`${l*4}% kept`],
 ['mk','Marked','M9 4l3 4 3-4M12 10v10','Enemies struck by a plate take more from the next full strike.',l=>`+${l*5}%`],
 ['mw','Master Plates','M4 8h16M4 16h16M8 4v16M16 4v16','Strike damage grows without end.',l=>`+${l*3}%`]]);
/* waar de straal naartoe gaat: je eigen keuze, dan het sterkste lichaam dichtbij */
const aim=(r,no)=>{if(r.tgt&&r.tgt!==no&&ok(r,r.tgt))return r.tgt;let b=null,v=0;for(const e of r.e){if(e===no||!ok(r,e))continue;const q=(e.T.boss?1e6:0)+(e.k==='swarm'?0:40)+200-e.d;if(q>v){v=q;b=e;}}return b;};
const TAU=Math.PI*2;
/* Solaris: op volle hitte zwaait de straal over het veld. o.fl = {t, T, a: begin, A: hoek, h: geraakt, an: nu}, o.fh = seconden op volle hitte, o.pr = waar het prisma heen gaat */
OP.TRAIT.solaris=[{n:'Afterglow',d:'When its target falls it bursts and burns whoever is near. The beam also keeps more heat.'},{n:'Prism',d:'At its target the beam splits towards two enemies nearby.'},{n:'High Noon',d:'The flare goes all the way around the tower.'}];
function flare(r,dt){const o=r.op,c=T.solaris.flare,q=o.fl,a0=q.a+q.A*Math.min(1,q.t/q.T);q.t+=dt;const k=Math.min(1,q.t/q.T),a1=q.a+q.A*k,sf=tl(r,'sf'),et=tl(r,'et'),d=dps(r.s)*c.part*(1+ST.sf*sf)*(1+ST.mw*tl(r,'mw'));q.an=o.a2=a1;o.bm=null;
  const M=(a0+a1)/2,H=Math.abs(a1-a0)/2;for(const e of r.e.slice()){if(!ok(r,e)||q.h[e.id])continue;if(Math.max(0,Math.abs(adiff(e.a,M))-H)*e.d>c.w+e.sz*.5)continue;q.h[e.id]=1;if(et)e.set=r.t+ST.et.t;G.hurt(r,e,d,'twr');if(r.over)return;}
  if(k>=1){o.fl=null;o.q=c.left;}}
/* naast de straal: nagloeien van de flare */
function embers(r,dt){const o=r.op,et=tl(r,'et');if(!et||(o.se=(o.se||0)-dt)>0)return;o.se=ST.et.every;for(const e of r.e.slice())if(e.set>r.t&&ok(r,e)){G.hurt(r,e,dps(r.s)*ST.et.part*et*(1+ST.mw*tl(r,'mw')),'twr');if(r.over)return;}}
/* Reprisal: elke volle plaat slaat een keer toe, vier samen raken alles. o.rp = platen die al sloegen, o.rt = tot de volgende doorn, o.rw = verlies van de laatste seconden, o.rc = wachttijd van Retribution */
OP.TRAIT.reprisal=[{n:'Thorns',d:'Whoever stands closest is struck when the tower takes a hit.'},{n:'Steady',d:'With three plates charged, the tower repairs 0.8% health per second.'},{n:'Retribution',d:'Losing a quarter of its health in a few seconds sets off a full strike at once, much harder. Once every 30 seconds.'}];
function plates(r,dt){const o=r.op,c=T.reprisal,tn=OP.tr(r),hp=r.hp/r.s.hp;let now=0;
  if(tn>=1){o.rt=Math.max(0,(o.rt||0)-dt);if(r.sinceHit<dt*.5&&!(o.rt>0)){let b=null;for(const e of r.e)if(ok(r,e)&&(!b||e.d<b.d))b=e;if(b){o.rt=c.thorn.every;fx({k:'rthorn',x:b.x,y:b.y});G.hurt(r,b,dps(r.s)*c.thorn.part,'twr');if(r.over)return 0;}}}
  if(tn>=2&&o.q>=.75)r.hp=Math.min(r.s.hp,r.hp+r.s.hp*c.steady*dt);
  if(tn>=3){o.rc=Math.max(0,(o.rc||0)-dt);o.rw=Math.max(0,(o.rw||0)*(1-dt/c.ret.over)+Math.max(0,(o.rq===undefined?hp:o.rq)-hp));o.rq=hp;if(o.rw>=c.ret.lose&&!(o.rc>0)){o.rw=0;o.rc=c.ret.cd;now=c.ret.m;}}
  const n=Math.floor((o.q||0)*4+1e-6);if(n<(o.rp||0))o.rp=n;if(n>(o.rp||0)&&n<4){o.rp=n;const a=TT.line(r,0,0,r.s.range,c.plate.w);if(a!==null){const R=r.s.range,hp_=tl(r,'hp'),op=tl(r,'op'),mk=tl(r,'mk'),w=c.plate.w*(1+hp_*.08),d=dps(r.s)*c.plate.part*(1+RP.hp*hp_)*(1+RP.mw*tl(r,'mw'));
    for(const [a_,d_] of op?[[a,d],[a+Math.PI,d*RP.op*op]]:[[a,d]]){fx({k:'rplate',a:a_,r:R,w});TT.seg(r,0,0,Math.cos(a_)*R,Math.sin(a_)*R,w,e=>{if(mk)e.rmk=r.t+RP.mk.t;G.hurt(r,e,d_,'twr');});if(r.over)return 0;}}}
  return now;}
/* naast de platen: de tweede ring en de stekels */
function spines(r,dt){const o=r.op,c=T.reprisal,M=1+RP.mw*tl(r,'mw');if(o.sr>0&&(o.sr-=dt)<=0){fx({k:'t2wave',x:0,y:0,r:r.s.range*c.r});for(const e of r.e.slice())if(ok(r,e)){G.hurt(r,e,o.sd,'twr');if(r.over)return;}}
  const sp=tl(r,'sp');if(!sp||(o.sp=(o.sp||0)-dt)>0)return;const l=r.e.filter(e=>ok(r,e)&&e.d<=r.s.range*RP.sp.at).sort((a,b)=>a.d-b.d).slice(0,2);if(!l.length)return;o.sp=RP.sp.every;for(const e of l){fx({k:'t2link',x:e.x,y:e.y});fx({k:'t2cut',x:e.x,y:e.y,c:'#ffe3f3'});G.hurt(r,e,dps(r.s)*RP.sp.part*sp*M,'twr');if(r.over)return;}}
Object.assign(OP.T,{
solaris:{n:'Solaris',marks:54,c:'#ffd84d',wk:K.week,d:'Fires fewer shots. A steady beam locks on to one enemy and burns hotter the longer it burns. Once hot enough it flares and sweeps across the field.',s:'Growing beam',
 step(r,dt){const o=r.op,c=T.solaris,tn=OP.tr(r),up=c.up/(1+ST.fi*tl(r,'fi')),kh=ST.kh*tl(r,'kh');gun(r,dt,c.gun);embers(r,dt);if(r.over)return;if(o.fl){flare(r,dt);return;}if(tn>=1&&o.bm&&o.bm.dead&&!o.bm.gl){const m=o.bm;m.gl=1;fx({k:'sglow',x:m.x,y:m.y,r:c.glow.r});TT.disc(r,m.x,m.y,c.glow.r,e=>G.hurt(r,e,dps(r.s)*c.glow.part*(.4+.6*(o.q||0)),'twr'));if(r.over)return;}
  if(!o.bm||!ok(r,o.bm)||r.tgt&&r.tgt!==o.bm&&ok(r,r.tgt)){const n=aim(r);if(n!==o.bm){if(o.bm)o.q=(o.q||0)*Math.min(.97,(tn>=1?c.glow.keep:c.keep)+kh);o.bm=n;}}
  if(!o.bm){o.b2=null;o.q=Math.max(0,(o.q||0)-dt/up);return;}
  o.q=Math.min(1,(o.q||0)+dt/up);o.a2=o.bm.a;if(o.q>=c.flare.from)o.fh=(o.fh||0)+dt;if(o.fh>=c.flare.hold*(1-ST.fc*tl(r,'fc'))){const full=tn>=3,A=full?TAU:c.flare.arc;let n=0;for(const e of r.e)if(ok(r,e))n+=adiff(e.a,o.a2)>0?1:-1;o.fh=0;o.fl={t:0,T:full?c.noon:c.flare.t,a:o.a2-(full?0:A*.25*(n<0?-1:1)),A:A*(n<0?-1:1),h:{}};return;}if(o.f===1&&(!o.b2||o.b2===o.bm||!ok(r,o.b2)))o.b2=aim(r,o.bm);
  o.t2=(o.t2||0)+dt;if(o.t2<c.tick)return;const wh=ST.wh*tl(r,'wh')*Math.max(0,o.q*2-1),d=dps(r.s)*o.t2*c.part*(1+(c.max-1)*o.q)*(1+wh)*(1+ST.hc*tl(r,'hc'))*(1+ST.mw*tl(r,'mw')),m=o.bm,x=m.c,y=m.s,md=m.d;const el=o.t2;o.t2=0;G.hurt(r,m,d,'twr');
  const rf=tl(r,'rf');o.sr=null;if(rf&&o.q>=ST.rf.at&&!r.over){const e=aim(r,m);if(e&&e!==o.b2){o.sr=e;G.hurt(r,e,d*ST.rf.part*rf,'twr');}}
  const ss=tl(r,'ss');if(ss&&!r.over&&(o.ss=(o.ss||0)-el)<=0&&o.q>=.75){o.ss=ST.ss.every;fx({k:'t2burst',x:m.x,y:m.y,r:ST.ss.r,c:'#ffd84d'});TT.disc(r,m.x,m.y,ST.ss.r,e=>G.hurt(r,e,dps(r.s)*ST.ss.part*ss*(1+ST.mw*tl(r,'mw')),'twr'));}
  if(r.over)return;
  if(o.f===1&&o.b2&&!o.b2.dead)G.hurt(r,o.b2,d*c.split,'twr');
  if(tn>=2&&!r.over){o.pr=r.e.filter(e=>e!==m&&e!==o.b2&&ok(r,e)&&near(m,e,c.prism.r)).slice(0,c.prism.n);for(const e of o.pr){G.hurt(r,e,d*c.prism.part,'twr');if(r.over)return;}}
  if(o.f===2)for(const e of r.e.slice())if(e!==m&&ok(r,e)&&e.d>md&&e.x*x+e.y*y>0&&Math.abs(e.x*y-e.y*x)<c.w+e.sz*.5)G.hurt(r,e,d*c.line,'twr');}},
reprisal:{n:'Reprisal',marks:70,c:'#ff8fd0',wk:K.week,d:'Every hit it takes charges its four plates. Each full plate strikes once, and all four together hit everything in range. 35% more health, fewer shots.',s:'Strikes back',
 stats(s){s.hp*=T.reprisal.hp;},
 step(r,dt){const o=r.op,c=T.reprisal,cq=1+RP.qc*tl(r,'qc');gun(r,dt,c.gun);spines(r,dt);if(r.over)return;let any=0;for(const e of r.e)if(ok(r,e)){any=1;break;}
  if(r.sinceHit<dt*.5)o.q=(o.q||0)+c.hit*cq;if(any)o.q=(o.q||0)+dt*c.idle*cq;o.q=Math.min(1,o.q||0);const now=plates(r,dt);if(r.over||o.q<1&&!now||!any)return;
  if(!now)o.q=RP.cc*tl(r,'cc');const hs=tl(r,'hs'),gr=tl(r,'gr'),mk=tl(r,'mk'),sr=tl(r,'sr'),d=dps(r.s)*c.part*(now||1)*(1+RP.hs*hs)*(1+RP.mw*tl(r,'mw'));fx({k:'form',r:r.s.range*c.r,c:'#ff8fd0'});if(hs)fx({k:'t2wave',x:0,y:0,r:r.s.range*c.r*(1-hs*.02)});if(sr){o.sr=RP.sr.t;o.sd=d*RP.sr.part*sr;}let n=0;
  for(const e of r.e.slice())if(ok(r,e)){n++;const big=e.T.boss||e.T.heavy;if(gr&&big)fx({k:'t2point',x:e.x,y:e.y});G.hurt(r,e,d*(gr&&big?1+RP.gr*gr:1)*(mk&&e.rmk>r.t?1+RP.mk.add*mk:1),'twr');if(o.f===1&&!e.dead&&!e.T.heavy&&OP.x.free(e)){e.d=Math.min(r.s.range,e.d+c.push);LK.BT.x.turn(e,e.a);}}
  if(o.f===2&&n)r.hp=Math.min(r.s.hp,r.hp+r.s.hp*c.mend);}}
});
for(const id in T)OP.T[id].id=id;
Object.assign(OP.FORM,{
 solaris:[{n:'Split Beam',d:'A second, weaker beam burns another enemy.'},{n:'Burn Through',d:'The beam also burns everything behind its target.'}],
 reprisal:[{n:'Hammer',d:'Every strike throws enemies back.'},{n:'Mending Strike',d:'Every strike also repairs 7% of your health.'}]
});
if(typeof module!=='undefined'&&module.exports)module.exports=PC;
})(typeof window!=='undefined'?window:globalThis);
