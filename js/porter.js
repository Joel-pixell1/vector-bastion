/* VECTOR BASTION - de Porter: een losse vijand die een pantser naar de volgende boss brengt. Laden na volcano.js. Alleen regels; beeld in porter-draw.js.
   Hij loopt in rechte stukken van hoek naar hoek om de toren heen, staat op elke hoek even stil en gaat er dan vandoor. Hij valt niet aan.
   Vernietig je hem, dan betaalt hij goed. Ontkomt hij, dan draagt de volgende gewone boss het pantser: dat vangt een deel van de schade op tot er genoeg leven af is.
   Hij komt hoogstens een keer per boss, en niet voor een Titan. Stand: r.pt = 1 (pantser onderweg, blijft bij hervatten), r.ptd = tiental waves waarover al beslist is, e.arm = leven van de boss waarbij het pantser breekt. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,OP=LK.OP,X=BT.x,PO=LK.PO={},{fx}=OP.x;
const K=PO.K={w:46,share:.5,from:3,to:6,p:.12,R:.76,corners:4,step:Math.PI/3,v:10,stand:.55,out:1.15,arm:.15,soak:.6};      /* from en to = laatste cijfer van de wave; share = kans per boss; R = afstand tot de toren; arm = zoveel leven moet eraf voor het pantser breekt; soak = schade die er dan nog doorkomt */
D.EN.porter={sides:6,no:1,nw:1,cap:.1,early:1,n:'Porter',hp:1.5,atk:.5,spd:10,size:2.7,col:'#e6e1d2',w:K.w,cash:3,coin:3,d:'Brings armor to the next boss. Destroy it before it gets away.'};
LK.AA.solo.add('porter');
{const f=BT.early;BT.early=(r,w)=>{const m=w%10,t=Math.floor(w/10);
  if(r.trial||w<K.w||m<K.from||m>K.to||(t+1)%5===0||r.ptd===t||r.pt||r.sv&&r.sv.k||LK.IN&&!LK.IN.ok('porter')||G.rnd()>=K.p||LK.SO&&LK.SO.busy(r))return f(r,w);
  r.ptd=t;const first=!(G.S.foe&&'porter' in G.S.foe);if(!first&&G.rnd()>=K.share)return f(r,w);
  const e=X.add(r,r.bt,'porter',G.rnd()*Math.PI*2,X.born(r),1);if(e){e.bo=1;e.bt=1;e.st=0;e.q=0;e.elc=1;}return f(r,w);};}      /* hij komt er als extra bij */
X.ACT.porter=(r,e,dt)=>{const c=K,R=r.s.range*c.R,u=dt*(e.sl>0?.6:1);e.cd=9;
  if(e.st===0){e.st=5;e.sd=G.rnd()<.5?-1:1;e.n=0;e.ta=e.a;e.tr=R;e.q=0;X.speed(e,0);}
  if(e.q>0){e.q-=u;return;}
  const last=e.n>c.corners,tr=last?r.s.range*(c.out+.1):R,x=Math.cos(e.ta)*tr,y=Math.sin(e.ta)*tr,l=Math.hypot(x-e.x,y-e.y),m=c.v*u;e.face=Math.atan2(y-e.y,x-e.x);
  if(l>m){const a=e.x+(x-e.x)/l*m,b=e.y+(y-e.y)/l*m;e.d=Math.max(9,Math.hypot(a,b));X.turn(e,Math.atan2(b,a));if(last&&e.d>r.s.range*c.out){e.dead=e.done=true;r.pt=1;}return;}
  e.d=tr;X.turn(e,e.ta);if(last){e.dead=e.done=true;r.pt=1;return;}
  e.n++;e.q=c.stand;if(e.n<=c.corners)e.ta+=e.sd*c.step;};
/* de volgende gewone boss trekt het aan */
{const f=G.step;G.step=function(r,dt){f(r,dt);if(!r.pt&&!r.pta)return;let on=0;for(const e of r.e){if(e.dead||e.k!=='boss'||e.evt||!e.bs)continue;
  if(r.pt&&e.arm===undefined){e.arm=e.hp-e.max*K.arm;r.pt=0;r.pta=1;fx({k:'poon',x:e.x,y:e.y});}
  if(e.arm>0){if(e.hp<=e.arm){e.arm=0;fx({k:'pooff',x:e.x,y:e.y});}else on=1;}}if(!on)r.pta=0;};}
{const f=OP.mul;OP.mul=(r,e)=>f(r,e)*(e.arm>0?K.soak:1);}
{const f=G.snap;G.snap=r=>{const o=f(r);if(r.pt||r.pta)o.pt=1;return o;};}{const f=G.resume;G.resume=o=>{const r=f(o);if(r&&o.pt)r.pt=1;return r;};}
if(typeof module!=='undefined'&&module.exports)module.exports=PO;
})(typeof window!=='undefined'?window:globalThis);
