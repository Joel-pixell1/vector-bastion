/* VECTOR BASTION - gereedschap voor de arena's 4 en hoger: vijanden en een boss per gebied. Laden na arenas.js; arenas-mid.js en arenas-high.js gebruiken het. Alleen regels; beeld in arena-foes-draw.js.
   AN.land(id, {n, c, d, s, foes, boss}) zet een gebied achteraan de ladder.
   Een vijand: {n, w0 = eerste wave, hp, atk, spd, size, col, max, d, act(r,e,dt)}. e.sok = deel van de schade dat nog doorkomt, e.cp = een kopie die niets oplevert.
   Een boss wisselt twee gewone aanvallen (A, B) af met een eigen kunst (X), die op tijd gebroken kan worden: dan staat hij stil en krijgt hij meer schade.
   Stand van de boss: e.ab = {t, q: tot de volgende aanval, n: aantal, m: bezig met X, w: hoelang al, l: leven bij het begin, k: kinderen}. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,OP=LK.OP,AN=LK.AN,X=BT.x,TAU=Math.PI*2,{DO,fan,shot}=BT.BX,{fx,free}=OP.x;
const K=AN.B={p:.13,first:20,step:30,at:.56,near:.36,late:30,rest:2.1,tell:1,tough:2,cap:.011,ring:.009,open:3.5,need:.05,kids:14};
const HOME={},TINY={};
AN.kid=(r,k,a,d,hpM)=>{const e=X.add(r,r.bt,k,a,d,hpM);if(e){e.cp=1;e.st=0;e.q=0;e.T=TINY[k]||(TINY[k]={...D.EN[k],cash:0,coin:0});}return e;};
AN.base=e=>e.w0!==undefined?e.w0:e.sp;
AN.halt=(e)=>{if(e.v0===undefined)e.v0=AN.base(e);X.speed(e,0);};
AN.on=e=>X.speed(e,e.v0===undefined?AN.base(e):e.v0);
const here=r=>r&&r.op&&!r.trial?r.op.a:null;
AN.land=(id,o)=>{
  OP.A[id]={id,n:o.n,lv:Infinity,c:o.c,d:o.d,s:o.s,coin:1,mod:o.mod||{}};
  const FO={};for(const k in o.foes){const q=o.foes[k];if(D.EN[k]&&k!=='swarm')throw new Error('arena-foes: soort bestaat al '+k);if(q.act)X.ACT[k]=q.act;if(q.die)AN.DIE[k]=q.die;const T=D.EN[k]={sides:q.sides||6,cash:2,coin:3,no:1,nw:1,w:Infinity,cap:.1,area:id,...q};delete T.act;delete T.die;delete T.w0;if(!q.sub)FO[k]=q;}
  {const f=BT.early;BT.early=(r,w)=>{if(here(r)===id&&G.rnd()<K.p){const l=Object.keys(FO).filter(k=>w>=FO[k].w0),k=l[Math.floor(G.rnd()*l.length)];if(k){let n=0;for(const e of r.e)if(e.k===k&&!e.dead)n++;if(n<FO[k].max)return k;}}return f(r,w);};}
  const b=o.boss,B={id:b.id,n:b.n,c:b.c||o.c,d:b.d};HOME[id]=B;DO[b.id]={A(){},B(){},C(){}};BT.OWN[b.id]=(r,e,dt)=>act(r,e,dt,b);
  (BT.HOME=BT.HOME||[]).push({b:B,w:K.first,a:id});AN.L.push(id);
};
const is=(w,r=G.run)=>!!HOME[here(r)]&&w%10===0&&w%50!==0&&(w>=K.first&&(w-K.first)%K.step===0||AN.gate(w));
{const f=BT.bossOf;BT.bossOf=w=>is(w)?HOME[here(G.run)]:f(w);const g=BT.eliteOf;BT.eliteOf=(w,...a)=>is(w)?null:g(w,...a);}

/* ---------- DE BOSS ---------- */
const stop=(e,s,rest)=>{s.m=0;s.q=rest===undefined?K.rest:rest;e.sok=0;e.gh=0;};
AN.broke=(r,e,s)=>{stop(e,s);e.wkT=e.wkD=K.open;fx({k:'arstop',x:e.x,y:e.y,c:e.bs.c});};
AN.ring=(r,e,n,o=0,cap=K.ring)=>{for(let i=0;i<n;i++)shot(r,e,e.a+(i+o)*TAU/n,e.d+2,BT.BK.salvo.atk,cap);};
AN.fan=(r,e,n,w=.13,o=0)=>fan(r,e,n,w,K.cap,o);
AN.rows=(r,e,m,n)=>{for(let j=0;j<m;j++)fan(r,e,n,.13,K.cap,(j-(m-1)/2)*.05);};
/* elke kunst: begin(r,e,s) en step(r,e,s,u) -> true als hij klaar is; s.w = seconden bezig, s.p = eigen klokje */
AN.ART={
/* spiegel: bijna dicht, schoten draaien rond; daarna staat hij open */
 mirror:{step(r,e,s,u){e.sok=.3;X.speed(e,0);if((s.p-=u)<=0){s.p=.45;s.o=(s.o||0)+.37;for(let i=0;i<3;i++)shot(r,e,e.a+s.o+i*TAU/3,e.d+2,BT.BK.salvo.atk,K.ring);}if(s.w>=4){AN.broke(r,e,s);}}},
/* rondje om de toren; genoeg schade onderweg breekt het af */
 circle:{step(r,e,s,u){X.speed(e,0);X.turn(e,e.a+(s.dir||(s.dir=G.rnd()<.5?-1:1))*u*1.15);if((s.p-=u)<=0){s.p=.5;AN.fan(r,e,2,.16);}if(s.l-e.hp>=e.max*K.need){s.dir=0;AN.broke(r,e,s);}else if(s.w>=4.5){s.dir=0;stop(e,s);}}},
/* helpers: zolang ze leven geneest hij of is hij beschermd */
 kids:{start(r,e,s,b){s.k=[];for(const a of [-.42,.42]){const o=AN.kid(r,b.kid,e.a+a,e.d,b.kidHp||3);if(o){o.par=e;s.k.push(o);}}},step(r,e,s,u,b){X.speed(e,0);e.sok=b.soak||.45;if(b.heal)e.hp=Math.min(e.max,Math.max(e.hp,Math.min(s.l,e.hp+e.max*b.heal*u)));if((s.p-=u)<=0){s.p=1.5;AN.fan(r,e,3);}if(!s.k.some(o=>!o.dead))AN.broke(r,e,s);else if(s.w>=K.kids){for(const o of s.k)o.dead=true;stop(e,s);}}},
/* drie sprongen met een salvo */
 jump:{step(r,e,s,u){X.speed(e,0);if((s.p-=u)>0)return;if(s.i>=3){stop(e,s);if(r.bt)r.bt.jam=Math.max(r.bt.jam||0,1);return;}s.i++;s.p=.8;const x=e.x,y=e.y;X.turn(e,e.a+(G.rnd()<.5?-1:1)*(.8+G.rnd()*1.2));fx({k:'arjump',x,y,x2:e.x,y2:e.y,c:e.bs.c});AN.fan(r,e,5);}},
/* onder water: niet te raken, komt ergens anders boven met een krans */
 dive:{start(r,e){e.gh=1;fx({k:'arsink',x:e.x,y:e.y,c:e.bs.c});},step(r,e,s,u){X.speed(e,0);e.gh=1;if(s.w<1.8)return;stop(e,s);X.turn(e,e.a+(G.rnd()<.5?-1:1)*(1+G.rnd()*1.6));fx({k:'arsink',x:e.x,y:e.y,c:e.bs.c,up:1});AN.ring(r,e,12);}}
};
function act(r,e,dt,b){const B=e.bs,R=r.s.range,s=e.ab||(e.hp*=K.tough,e.max*=K.tough,e.ab={t:0,q:2,n:0,m:0}),u=dt*(e.sl>0?.7:1);
  e.cd=9;e.st=0;B.hold=0;s.t+=dt;
  if(e.ph<2&&e.hp<=e.max*[.66,.33][e.ph]){e.ph++;X.fx({k:'phase',x:e.x,y:e.y,c:B.c});}
  if(s.m){s.w+=u;AN.ART[s.m].step(r,e,s,u,b);return;}
  X.speed(e,!B.cast&&e.d>R*(s.t<K.late?K.at:K.near)?e.v0:0);
  if(B.cast){B.t+=u;if(B.t<K.tell)return;B.cast=0;s.q=K.rest*Math.pow(.85,e.ph);const j=(s.n-1)%3;
    if(j<2)b[j?'B':'A'](r,e);else{s.m=Array.isArray(b.X)?b.X[Math.floor(s.n/3-1)%b.X.length]:b.X;s.w=0;s.p=0;s.i=0;s.l=e.hp;const S=AN.ART[s.m].start;if(S)S(r,e,s,b);}return;}
  if(e.d>R)return;s.q-=u;if(s.q<=0){s.n++;B.cast=1;B.t=0;B.n++;B.at=[e.bid,s.n%3===0?'C':s.n%3===1?'A':'B'];}}
/* na hervatten bestaan de kinderen niet meer: de boss van die wave komt dan toch opnieuw */
if(typeof module!=='undefined'&&module.exports)module.exports=AN;
})(typeof window!=='undefined'?window:globalThis);
