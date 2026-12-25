/* VECTOR BASTION - het gebied Rail Yard: vier sporen in een vierkant om de toren. Laden na countdown.js. Alleen regels; beeld in rail-draw.js.
   Om de paar seconden rijdt er een trein over een van de sporen; een sein knippert eerst. De trein raakt alles op het spoor en gooit het terug.
   Eigen vijand: Roadblock, die de trein laat stoppen. Eigen event: Signal Jammer, zolang die er staat rijdt er niets.
   Stand: r.op.tr = {i: spoor, n: hoeveelste trein, t: seconden tot de volgende, y: kop van de trein (undefined = geen trein)}. Afstanden zijn langs en dwars op het spoor. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,X=BT.x,OP=LK.OP,FL=LK.FL,AE=LK.AE,{fx,free}=OP.x;
const P=OP.P.rail={f:.5,min:19,every:9,warn:1.8,v:75,len:30,half:3,hit:.45,boss:.012,push:7,fast:.3};     /* hit = deel van het leven dat de trein kost, fast = maal de wachttijd na een gewonnen event */
OP.A.rail={id:'rail',n:'Rail Yard',lv:18,c:'#ff8f6b',wk:LK.PC.K.week,d:'Four tracks surround your tower. Trains run down everything on their track and throw it back. A blinking signal shows which track is next.',s:'Trains',coin:.95,foe:'block',mod:{eHp:1.3,eAtk:1.15}};
/* spoor i: 0 en 1 staan rechtop (rechts, links), 2 en 3 liggen (onder, boven); dir = rijrichting */
OP.track=(r,i)=>{const w=Math.max(P.min,r.s.range*P.f);return {v:i<2,o:i%2?-w:w,dir:i===0||i===3?1:-1,L:r.s.range*1.5+P.len};};
const next=(r,o)=>{let i=Math.floor(G.rnd()*3);if(o.i!==undefined&&i>=o.i)i++;return i;};
OP.AR.rail={step(r,dt){const q=r.op,o=q.tr||(q.tr={t:P.every*.6,n:0,i:Math.floor(G.rnd()*4)});
  if(q.jm>0)q.jm-=dt;
  if(o.y===undefined){if(q.jm>0){o.t=Math.max(o.t,P.warn);return;}o.t-=dt*(q.ab>0?1/P.fast:1);if(o.t<=0){o.n++;o.y=-OP.track(r,o.i).L;}return;}
  const T=OP.track(r,o.i),a=o.y;o.y+=P.v*r.s.range/50*dt;let stop=0;
  for(const e of r.e){if(e.dead||e.evt||e.gh>0||e.tn===o.n)continue;const s=(T.v?e.y:e.x)*T.dir,c=T.v?e.x:e.y,u=e.sz*.5;
    if(Math.abs(c-T.o)>P.half+u||s<a-P.len-u||s>o.y+u)continue;e.tn=o.n;fx({k:'trainhit',x:e.x,y:e.y,a:e.a});
    if(e.k==='block'){stop=1;G.hurt(r,e,e.max*.25,'dot');break;}
    if(!e.T.boss&&free(e)){e.d+=P.push;X.turn(e,e.a);}G.hurt(r,e,e.max*(e.T.boss?P.boss:P.hit),'dot');}
  if(stop){const k=T.dir*o.y;fx({k:'trainstop',x:T.v?T.o:k,y:T.v?k:T.o});}
  if(stop||o.y-P.len>T.L){o.y=undefined;o.t=P.every;o.i=next(r,o);}}};

D.EN.block={sides:4,cash:2,coin:3,no:1,nw:1,w:Infinity,cap:.1,n:'Roadblock',hp:2.6,atk:1.3,spd:7,size:3.1,col:'#ffc2a8',max:2,area:'rail',d:'Stops the train that hits it. Destroy it before the next one comes.'};
X.ACT.block=()=>{};
AE.add('rail',{k:'sigjam',n:'Signal Jammer',at:.66,c:'#ff5d73',d:'No train runs while it stands. Destroy it and the trains come twice as often for a while.',won:'Tracks open',end:'The jammer moved on',
  hold(r){r.op.jm=.3;},win(r){r.op.jm=0;if(r.op.tr)r.op.tr.t=Math.min(r.op.tr.t,P.warn*P.fast);r.op.ab=AE.K.boost*FL.pace();}});
{const f=OP.enter;OP.enter=(r,a)=>{f(r,a);r.op.tr=undefined;r.op.jm=0;};}
})(typeof window!=='undefined'?window:globalThis);
