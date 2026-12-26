/* VECTOR BASTION - events in het gevecht: Bounty, Meteor Storm en Rift. Laden na feel.js, voor pack-battles.js. Alleen regels; beeld en geluid staan in events-draw.js.
   Alles wat gebeurt is een lichaam op het veld dat je kunt raken: de speler kiest of hij erop afgaat door het aan te klikken (r.tgt, ook voor het wapen).
   Bounty      een Fugitive vliegt langs met coins en ontsnapt als je hem laat gaan.
   Meteor      rotsen vliegen dwars over het veld, raken ook vijanden, en ontploffen als je ze kapot schiet.
   Rift        een Rift Anchor zet zich vast aan de rand en houdt een portaal open waar vijanden uit komen, tot je het anker vernietigt.
   Hoge spelsnelheid: K.pace houdt een event in echte tijd even lang. Levens groeien mee, dus het blijft ook even moeilijk. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,FL=LK.FL,X=BT.x,TAU=Math.PI*2,EV=LK.EV={};
const K=EV.K={on:true,
  gap:62,chance:.65,TIER:25,     /* echte seconden tussen twee events; kans per geschikte wave; elke tier hoger telt als 25 waves voor de sterkte van het begin */
  bounty:{w:16,t:13,near:.62,hp:3.4,gun:6,coin:14,cash:10},     /* t: seconden op het veld; gun: seconden gewoon vuur dat hij minstens uithoudt */
  meteor:{w:28,n:7,every:1.3,v:24,hp:1.5,hit:.35,boss:.01,blast:13,burst:.3,cap:.045,atk:1.2},
  rift:{w:38,at:.8,hp:7,gun:14,n:16,every:1.7,first:1.6,foe:.7,cash:14,coin:3}};
const INFO=EV.INFO={
  bounty:{n:'Bounty',k:'fugitive',c:'#ffd166',d:'Tap it and destroy it for coins before it escapes.',end:'It got away'},
  meteor:{n:'Meteor Storm',k:'meteor',c:'#ff9d6b',d:'Rocks crush enemies. Tap one to blow it up between them.'},
  rift:{n:'Rift',k:'rift',c:'#8f9bff',d:'Tap its anchor. Enemies keep coming until it falls.',end:'The rift closed'}};
/* sub: hoort bij een event en staat dus niet in het vijandenoverzicht */
const base={sides:4,no:1,nw:1,sub:1,heavy:1,atk:1,spd:0};
Object.assign(D.EN,{
  fugitive:{...base,n:'Fugitive',hp:K.bounty.hp,size:3.1,col:'#ffd166',cash:K.bounty.cash,coin:K.bounty.coin,d:'Carries coins and tries to escape.'},
  meteor:{...base,n:'Meteor',hp:K.meteor.hp,size:3,col:'#ff9d6b',cash:.3,coin:0,d:'Hits everything on its way.'},
  rift:{...base,n:'Rift Anchor',hp:K.rift.hp,size:3.8,col:'#8f9bff',cash:K.rift.cash,coin:K.rift.coin,d:'Holds a portal open.'}});
/* zout per gevecht: elk gevecht wisselen de events anders af, en na hervatten blijft het gelijk */
const salt=EV.salt=r=>(r.trial?0:(G.S.st.runs||0)%997*13.7);
const hash=(w,s)=>{const v=Math.sin(w*77.3+s*193.7)*43758.5453;return v-Math.floor(v);};
const say=(k,o)=>{if(G.fx)G.fx('event',{k,...o});};
const put=(e,x,y)=>{e.d=Math.max(.1,Math.hypot(x,y));X.turn(e,Math.atan2(y,x));};
/* schade per seconde: het gewone vuur, of wat de toren de laatste tijd echt deed als dat meer is (wapen, kaarten) */
const gun=r=>{const s=r.s;return Math.max(s.dmg*s.aspd*(1+s.critC*(s.critD-1)),(r.evs&&r.evs.dps)||0);};
/* de eerste keer hoort elk event bij zijn eigen wave; daarna wisselen ze elkaar af */
EV.pick=r=>{const l=Object.keys(INFO).filter(k=>r.tier>1||r.wave>=K[k].w);if(!l.length)return null;const z=G.S.btSeen||{},n=l.find(k=>!z['ev_'+k]);if(n)return n;const o=l.filter(k=>k!==(r.evs||{}).last);return (o.length?o:l)[Math.floor(hash(r.wave+salt(r),r.tier+3)*(o.length||l.length))];};
EV.fits=r=>r.wave%5!==0&&r.wave%50!==49&&!(r.bt&&r.bt.p&&r.bt.p.tac)&&!r.e.some(e=>e.T.boss&&!e.dead);
/* een lichaam van een event; p = hoeveel trager het event in speltijd loopt */
function body(r,k,a,d,p,min){const e=X.add(r,r.bt,k,a,d,1);if(!e)return null;const m=min||0;e.hp=e.max=Math.max(e.max,m)*p;e.evt=k;e.late=k!=='meteor';e.p=p;   /* late: de toren schiet er uit zichzelf pas op als er niets anders is */
  e.cd=9;e.q=0;e.sp=0;return e;}
EV.start=(r,k)=>{
  /* Bounty en Rift komen niet van boven: daar staan de meldingen en knoppen, en je moet ze kunnen aanklikken */
  const p=FL.pace(),A=k==='meteor'?G.rnd()*TAU:-.25+G.rnd()*(Math.PI+.5),B=X.born(r),s=r.evs,z=G.S.btSeen||(G.S.btSeen={}),first=!z['ev_'+k];let ok=1;
  s.last=k;s.clock=0;s.on={k,p,list:[],A};
  if(k==='bounty'){const e=body(r,'fugitive',A,B,p,gun(r)*K.bounty.gun);if(e){const n=r.s.range*K.bounty.near,h=Math.sqrt(B*B-n*n);e.ux=-Math.sin(A);e.uy=Math.cos(A);e.px=Math.cos(A)*n;e.py=Math.sin(A)*n;e.h=h;e.T0=K.bounty.t*p;put(e,e.px-e.ux*h,e.py-e.uy*h);s.on.list.push(e);}else ok=0;}
  else if(k==='meteor'){s.on.left=K.meteor.n;s.on.t=.8*p;}
  else{const e=body(r,'rift',A,B,p,gun(r)*K.rift.gun);if(e){e.n=K.rift.n;s.on.list.push(e);}else ok=0;}
  if(!ok){s.on=null;return false;}
  z['ev_'+k]=1;say('start',{ev:k,first,a:A,p});return true;
};
/* ---------- GEDRAG ---------- battle.js roept dit elke stap aan, behalve als hij bevroren is */
const A=BT.api.ACT;
A.fugitive=(r,e,dt)=>{
  e.cd=9;e.q+=dt*(e.sl>0?.6:1);const k=e.q/e.T0;if(k>=1){e.dead=e.done=true;say('end',{ev:'bounty'});return;}
  const m=-e.h+2*e.h*k,w=Math.sin(k*Math.PI*4)*3.2;put(e,e.px+e.ux*m+e.px/Math.hypot(e.px,e.py)*w,e.py+e.uy*m+e.py/Math.hypot(e.px,e.py)*w);e.face=Math.atan2(e.uy,e.ux);e.left=1-k;};
A.meteor=(r,e,dt)=>{
  const M=K.meteor;e.cd=9;const v=M.v/e.p*(e.sl>0?.6:1)*dt;put(e,e.x+e.ux*v,e.y+e.uy*v);e.face=(e.face||0)+e.spin*dt/e.p;e.q+=v;
  for(const o of r.e){if(o===e||o.dead||o.evt||o.gh>0||e.hits.has(o.id))continue;const R=e.sz+o.sz*.5;if((o.x-e.x)**2+(o.y-e.y)**2>R*R)continue;e.hits.add(o.id);G.hurt(r,o,o.max*(o.T.boss?M.boss:M.hit),'dot');say('crush',{x:o.x,y:o.y});}
  const w=X.atWall(r,e);if(w){e.dead=e.done=true;G.hitBar(r,w,e.atk*M.atk);blast(r,e);return;}
  if(e.d<=7+e.sz*.5+(r.wallHp>0?4:0)){e.dead=e.done=true;X.shotAt(r,e,e.a,5.5,M.atk,M.cap);blast(r,e);return;}
  if(e.q>e.len){e.dead=e.done=true;}};
A.rift=(r,e,dt)=>{
  e.cd=9;const d=r.s.range*K.rift.at;if(!e.open){e.d=Math.max(d,e.d-15/e.p*dt*(e.sl>0?.6:1));X.turn(e,e.a);if(e.d<=d+.01){e.open=1e-6;e.t=K.rift.first*e.p;say('open',{ev:'rift',x:e.x,y:e.y});}return;}
  e.open+=dt/e.p;e.t-=dt;if(e.t>0)return;
  if(e.n<=0){e.dead=e.done=true;say('end',{ev:'rift',x:e.x,y:e.y});return;}
  e.t=K.rift.every*e.p;e.n--;const o=X.add(r,r.bt,e.n%3===2?'fast':'basic',e.a+(G.rnd()-.5)*.1,e.d+3,K.rift.foe);if(o){o.T=free(o.k);say('out',{ev:'rift',x:o.x,y:o.y});}};
/* wat uit een rift komt geeft geen cash en coins; de beloning zit in het anker */
const FT={},free=k=>FT[k]||(FT[k]={...D.EN[k],cash:0,coin:0,q:undefined});
function blast(r,e){const M=K.meteor;BT.api.fx({k:'boom',x:e.x,y:e.y,r:M.blast});for(const o of r.e.slice())if(!o.dead&&!o.evt&&!(o.gh>0)&&(o.x-e.x)**2+(o.y-e.y)**2<(M.blast+o.sz*.5)**2)G.hurt(r,o,o.max*(o.T.boss?M.boss:M.burst),'dot');}
function rock(r,s){
  const o=s.on,B=X.born(r)+4,n=K.meteor.n-o.left,off=n===3?0:(G.rnd()*2-1)*r.s.range*.85,a=o.A,ux=-Math.cos(a),uy=-Math.sin(a);o.left--;   /* de vierde gaat recht op de toren af */
  const h=Math.sqrt(Math.max(1,B*B-off*off)),e=body(r,'meteor',a,B,o.p);if(!e)return;
  e.sz*=.8+G.rnd()*.55;e.hits=new Set();e.ux=ux;e.uy=uy;e.len=h*2+6;e.spin=(G.rnd()<.5?-1:1)*(.8+G.rnd()*1.2);e.face=G.rnd()*TAU;put(e,-uy*off-ux*h,ux*off-uy*h);o.list.push(e);
}
/* ---------- EEN STAP ---------- */
{const f=G.step;G.step=function(r,dt){
  f(r,dt);if(!K.on||!BT.on||r.over||r.trial||G.run!==r||!r.bt)return;
  const s=r.evs||(r.evs={clock:K.gap*.5,w:r.wave,on:null,last:null}),o=s.on;s.pk=Math.max((s.pk||0)*Math.exp(-dt/30),0);s.dT=(s.dT||0)+dt;if(s.dT>=2){const q=((r.dd||0)-(s.d0||0))/s.dT;s.d0=r.dd||0;s.dT=0;s.pk=Math.max(s.pk,q);s.dps=s.pk;}   /* de drukste twee seconden van kort geleden */
  s.clock+=dt/Math.max(1,(G.S.set&&G.S.set.speed)||1);
  if(o){
    if(o.k==='meteor'&&o.left>0){o.t-=dt;if(o.t<=0){o.t+=K.meteor.every*o.p;rock(r,s);}}
    let n=0;for(const e of o.list){if(!e.dead){n++;continue;}if(e.done)continue;e.done=true;o.won=1;const Z=e.evt!=='meteor'&&(!EV.last||EV.last(o));if(e.evt==='meteor')blast(r,e);else if(Z)say('won',{ev:o.k,x:e.x,y:e.y});if(EV.won&&(Z||e.evt==='meteor'&&!o.tr)){o.tr=1;EV.won(r,o.k);}}      /* EV.won: trophies.js; bij Meteor Storm telt de eerste */
    if(!n&&!(o.left>0)){s.on=null;s.clock=0;}
    return;}
  if(s.w===r.wave)return;s.w=r.wave;
  if(s.clock<K.gap||!EV.fits(r))return;const k=EV.pick(r);if(!k)return;
  if((G.S.btSeen||{})['ev_'+k]&&hash(r.wave+salt(r),r.tier)>K.chance)return;EV.start(r,k);
};}
if(typeof module!=='undefined'&&module.exports)module.exports=EV;
})(typeof window!=='undefined'?window:globalThis);
