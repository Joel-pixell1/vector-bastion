/* VECTOR BASTION - event Lost Escort, voor de eerste waves. Laden na supply.js. Alleen regels; beeld in escort-draw.js.
   Een stuurloze Escort drijft langs. Klik hem aan en hij is van jou: hij vliegt naar je toren, draait eromheen en schiet mee tot zijn energie op is.
   Tot je hem aanklikt vangt hij geen schoten op (gh). Laten gaan kost niets. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,FL=LK.FL,EV=LK.EV,X=BT.x,A=BT.api.ACT,ES=LK.ES={};
const K=EV.K.escort={w:12,t:12,near:.6,live:25,share:.4,every:.4,orbit:.44,turn:.55,boss:.6};   /* t en live in echte seconden; share = deel van je eigen schade per seconde */
ES.K=K;
EV.INFO.escort={n:'Lost Escort',k:'escort',c:'#7cf0ff',d:'Tap it to take control. It will fight for you.',end:'The escort drifted away'};
D.EN.escort={sides:4,no:1,nw:1,sub:1,heavy:1,atk:1,spd:0,n:'Lost Escort',hp:1,size:3,col:'#7cf0ff',cash:0,coin:0,d:'Drifts without a pilot.'};
const say=(k,o)=>{if(G.fx)G.fx('event',{ev:'escort',k,...o});},put=(e,x,y)=>{e.d=Math.max(.1,Math.hypot(x,y));X.turn(e,Math.atan2(y,x));};
{const f=EV.start;EV.start=(r,k)=>{if(k!=='escort')return f(r,k);
  const p=FL.pace(),a=.2+G.rnd()*(Math.PI-.4),B=X.born(r),s=r.evs,z=G.S.btSeen||(G.S.btSeen={}),first=!z.ev_escort;s.last=k;s.clock=0;
  const e=X.add(r,r.bt,'escort',a,B,1);if(!e){s.on=null;return false;}
  const n=r.s.range*K.near,h=Math.sqrt(B*B-n*n),c=Math.cos(a),q=Math.sin(a);
  Object.assign(e,{evt:'escort',late:true,p,cd:9,q:0,sp:0,bo:1,opn:1,elc:1,gh:1,T0:K.t*p,ux:-q,uy:c,px:c*n,py:q*n,h});put(e,e.px-e.ux*h,e.py-e.uy*h);
  s.on={k,p,list:[e],A:a};z.ev_escort=1;say('start',{first,a,p});return true;};}
/* aangeklikt: van een lichaam op het veld naar een helper van de toren */
ES.take=(r,e)=>{if(r.tgt===e)r.tgt=null;e.dead=e.done=true;r.esc={x:e.x,y:e.y,a:Math.atan2(e.y,e.x),f:e.face||0,t:K.live*e.p,T0:K.live*e.p,cd:.5};say('join',{x:e.x,y:e.y});};
A.escort=(r,e,dt)=>{e.cd=9;e.gh=1;if(r.tgt===e){ES.take(r,e);return;}
  e.q+=dt;const k=e.q/e.T0;if(k>=1){e.dead=e.done=true;say('end',{});return;}
  const m=-e.h+2*e.h*k;put(e,e.px+e.ux*m,e.py+e.uy*m);e.face=Math.atan2(e.uy,e.ux)+Math.sin(k*17)*.5;e.left=1-k;};
{const f=G.step;G.step=function(r,dt){f(r,dt);const o=r.esc;if(!o||r.over)return;
  o.t-=dt;if(o.t<=0){r.esc=null;say('spent',{x:o.x,y:o.y});return;}
  /* baan om de toren; van ver weg vliegt hij er eerst rustig heen */
  o.a+=K.turn*dt;const R=r.s.range*K.orbit,x=Math.cos(o.a)*R,y=Math.sin(o.a)*R,m=Math.min(1,dt*2.2);o.x+=(x-o.x)*m;o.y+=(y-o.y)*m;
  let b=null,bd=1e9;for(const e of r.e){if(e.dead||e.gh>0||e.late||e.d>r.s.range)continue;const q=(e.x-o.x)**2+(e.y-o.y)**2;if(q<bd){bd=q;b=e;}}
  const w=b?Math.atan2(b.y-o.y,b.x-o.x):o.a+Math.PI/2;o.f+=Math.atan2(Math.sin(w-o.f),Math.cos(w-o.f))*Math.min(1,dt*9);
  o.cd-=dt;if(o.cd>0||!b)return;o.cd=K.every;
  const s=r.s;say('fire',{x:o.x,y:o.y,x2:b.x,y2:b.y});G.hurt(r,b,s.dmg*s.aspd*(1+s.critC*(s.critD-1))*K.share*K.every*(b.T.boss?K.boss:1),'uw');};}
if(typeof module!=='undefined'&&module.exports)module.exports=ES;
})(typeof window!=='undefined'?window:globalThis);
