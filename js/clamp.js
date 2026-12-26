/* VECTOR BASTION - Titans verschillen per gevecht, met de nieuwe aanval Clamp. Laden na pendulum.js. Alleen regels; beeld in clamp-draw.js.
   Clamp: de Titan schiet twee zware platen naar weerszijden van de toren. Die schuiven samen dicht. Is er een kapot, dan valt de ander ook weg en is de aanval voorbij; een Core Burst duwt ze een stuk terug. Halen ze het allebei, dan is het een zware klap.
   Een Titan die je al eens hebt gezien begint elk gevecht met een andere aanval, en om en om heeft hij Clamp erbij. De eerste ontmoeting blijft zoals hij was. De volgorde van de Titans zelf verandert niet: daar hangen de relics aan. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,FL=LK.FL,{add,note,turn,ACT}=BT.api,{DO,NAME,TIP,TELL,strike,sfx}=BT.TX;
const K=BT.CL={tell:1.2,out:.9,t:6.5,from:.94,to:9,hp:.03,atk:4,min:.11,max:.34,back:.45,stun:2};      /* out = seconden heen, t = seconden dicht; hp = deel van het leven van de Titan per plaat; min/max = deel van het leven van de toren; back = zoveel van de weg terug bij een Core Burst */
D.EN.jaw={n:'Clamp Plate',hp:1,atk:1,spd:0,size:4,sides:4,col:'#ff8f6b',cash:0,coin:0,no:1,nw:1,sub:1,heavy:1,stop:1,d:'One half of a clamp. Destroy one of the two to stop it.'};
NAME.clamp='Clamp';TIP.clamp='Destroy one plate before they close';TELL.clamp=()=>K.tell;
const ours=(r,e)=>r.e.filter(o=>o.k==='jaw'&&!o.dead&&o.own===e),drop=(r,e)=>{for(const o of ours(r,e)){o.dead=true;sfx({k:'jawx',x:o.x,y:o.y,a:o.a,c:e.ti.c});}};
DO.clamp=(r,e)=>{
  const l=[];for(const m of [-1,1]){const o=add(r,r.bt,'jaw',e.a,e.d,1);if(!o)break;o.hp=o.max=e.max*K.hp;o.own=e;o.elc=1;o.sp=0;o.cd=9;o.ja=e.a+m*Math.PI/2;l.push(o);}
  if(l.length<2){for(const o of l)o.dead=true;return;}
  const x=e.x,y=e.y,p=FL.pace();sfx({k:'plant',x,y,x2:l[0].x,y2:l[0].y,c:e.ti.c});
  e.ti.run={k:'clamp',q:0,u:0,l,f:(r,e,dt,R)=>{
    if(R.l.some(o=>o.dead)){drop(r,e);e.ti.cd=BT.TK.rest*.8;e.wkT=e.wkD=K.stun;note('Clamp broken','','#8dffb8');return true;}
    const far=Math.max(20,r.s.range*K.from);
    if(R.q<1){R.q=Math.min(1,R.q+dt/(K.out*p));const q=R.q*R.q*(3-2*R.q);for(const o of R.l){const X=x+(Math.cos(o.ja)*far-x)*q,Y=y+(Math.sin(o.ja)*far-y)*q;o.d=Math.max(7,Math.hypot(X,Y));turn(o,Math.atan2(Y,X));}return false;}
    R.u=Math.min(1,R.u+dt/(K.t*p));for(const o of R.l){o.d=far+(K.to-far)*Math.pow(R.u,1.25);turn(o,o.ja);}
    if(R.u>=1){strike(r,e,K);sfx({k:'jawhit',x:0,y:0,a:R.l[0].ja,c:e.ti.c});for(const o of R.l)o.dead=true;return true;}
    return false;}};
};
ACT.jaw=(r,o)=>{const e=o.own;o.cd=9;if(!e||e.dead||!e.ti||!e.ti.run||e.ti.run.k!=='clamp'){o.dead=true;if(e&&e.ti)sfx({k:'jawx',x:o.x,y:o.y,a:o.a,c:e.ti.c});}};
{const f=FL.burst;FL.burst=r=>{if(!f(r))return false;for(const e of r.e)if(!e.dead&&e.ti&&e.ti.run&&e.ti.run.k==='clamp')e.ti.run.u=Math.max(0,e.ti.run.u-K.back);return true;};}
BT.vary=(l,w,n)=>{const m=l.filter(k=>k==='mir'),a=l.filter(k=>k!=='mir'),i=n%a.length,o=a.slice(i).concat(a.slice(0,i));if((n+Math.floor(w/50))%2===0)o.splice(m.length?0:1,0,'clamp');return m.concat(o);};
{const f=BT.titan;BT.titan=(r,e,dt,b)=>{const n=!e.ti;f(r,e,dt,b);const w=e.bw||r.wave;if(n&&e.ti&&!r.trial&&!r.pk&&(r.best0||0)>=w)e.ti.list=BT.vary(e.ti.list,w,BT.salt());};}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
