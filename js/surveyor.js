/* VECTOR BASTION - de Surveyor: een losse vijand die drie plekken om de toren markeert en er dan een zwerm heen roept. Laden na porter.js. Alleen regels; beeld in surveyor-draw.js.
   Hij vliegt recht van plek naar plek, dus hij komt onderweg telkens dichter langs de toren. Hij valt zelf niet aan.
   Vernietig je hem, dan verdwijnen zijn merktekens en betaalt hij goed. Staan ze alle drie, dan komt uit elk merkteken een groep Swarmlings en gaat hij ervandoor.
   Hoogstens een keer per tien waves. Stand: r.syv = {e: de Surveyor, l: [{x, y}] merktekens, go: seconden tot de zwerm komt}, r.syd = tiental waves waarover al beslist is. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,X=BT.x,SU=LK.SU={},{fx}=LK.OP.x;
const K=SU.K={w:125,share:.4,p:.1,R:.8,v:11,place:1.3,wait:1,n:8,out:1.15};      /* share = kans per tien waves; place = seconden om te markeren; wait = seconden tussen het laatste merkteken en de zwerm; n = Swarmlings per merkteken */
D.EN.surveyor={sides:3,no:1,nw:1,cap:.1,early:1,n:'Surveyor',hp:1.8,atk:.5,spd:11,size:2.6,col:'#6be0ff',w:K.w,cash:3,coin:3,d:'Marks three spots around your tower, then calls a swarm to each one. Destroy it before the third mark.'};
LK.AA.solo.add('surveyor');
{const f=BT.early;BT.early=(r,w)=>{const m=w%10,t=Math.floor(w/10);
  if(r.trial||w<K.w||m<1||m>7||r.syd===t||r.syv||r.sv&&r.sv.k||LK.IN&&!LK.IN.ok('surveyor')||G.rnd()>=K.p||r.e.some(e=>e.k==='porter'&&!e.dead)||LK.SO&&LK.SO.busy(r))return f(r,w);
  r.syd=t;const first=!(G.S.foe&&'surveyor' in G.S.foe);if(!first&&G.rnd()>=K.share)return f(r,w);
  const e=X.add(r,r.bt,'surveyor',G.rnd()*Math.PI*2,X.born(r),1);if(e){e.bo=1;e.bt=1;e.st=0;e.q=0;e.elc=1;}return f(r,w);};}
X.ACT.surveyor=(r,e,dt)=>{const R=r.s.range,u=dt*(e.sl>0?.6:1);e.cd=9;
  if(e.st===0){e.st=5;e.sd=G.rnd()<.5?-1:1;e.ta=e.a;e.q=0;e.n=0;X.speed(e,0);r.syv={e,l:[],go:0};}
  const s=r.syv&&r.syv.e===e?r.syv:null,last=e.n>=3;
  if(e.q>0){e.q-=u;if(e.q>0)return;e.n++;if(s)s.l.push({x:Math.cos(e.a)*K.R,y:Math.sin(e.a)*K.R});fx({k:'symark',x:e.x,y:e.y});if(e.n>=3){if(s)s.go=K.wait;}else e.ta+=e.sd*Math.PI*2/3;return;}
  const tr=last?R*(K.out+.1):R*K.R,x=Math.cos(e.ta)*tr,y=Math.sin(e.ta)*tr,l=Math.hypot(x-e.x,y-e.y),m=K.v*u;if(l>.01)e.face=Math.atan2(y-e.y,x-e.x);
  if(l>m){const a=e.x+(x-e.x)/l*m,b=e.y+(y-e.y)/l*m;e.d=Math.max(9,Math.hypot(a,b));X.turn(e,Math.atan2(b,a));}else{e.d=tr;X.turn(e,e.ta);if(!last)e.q=K.place;}
  if(last&&e.d>R*K.out)e.dead=e.done=true;};
/* de zwerm komt ook als hij na het derde merkteken nog geraakt wordt: dan was je te laat */
{const f=G.step;G.step=function(r,dt){f(r,dt);const s=r.syv;if(!s)return;
  if(s.go>0){if((s.go-=dt)>0)return;const R=r.s.range;for(const q of s.l){const a=Math.atan2(q.y,q.x),d=Math.hypot(q.x,q.y)*R;for(let i=0;i<K.n;i++)X.add(r,r.bt,'swarm',a+(i%2?.09:-.09),d+(i>>1)*3.2,1);fx({k:'sygo',x:q.x*R,y:q.y*R});}r.syv=null;return;}
  if(s.e.dead){for(const q of s.l)fx({k:'sygone',x:q.x*r.s.range,y:q.y*r.s.range});r.syv=null;}};}
if(typeof module!=='undefined'&&module.exports)module.exports=SU;
})(typeof window!=='undefined'?window:globalThis);
