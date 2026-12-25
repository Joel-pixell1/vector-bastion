/* VECTOR BASTION - Titan-aanval Mirror Image. Laden na weekly-more.js. Alleen regels; beeld in mirror-draw.js.
   De Titan splitst zich in drieen en wisselt van plek. Alle drie schieten. Klik de echte aan (die heeft een gevulde kern) of gebruik een Core Burst: de beelden vallen weg en de Titan staat even stil.
   Niets doen kost alleen tijd: na t seconden lossen de beelden vanzelf op. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,FL=LK.FL,{add,note,turn,shotAt,ACT}=BT.api,{DO,NAME,TIP,TELL,sfx}=BT.TX;
const K=BT.MI={at:100,again:350,step:200,t:9,off:.8,hp:.01,every:1.1,n:5,atk:.16,cap:.018,stun:2.5,tell:1.4,side:1.45};   /* t en every in echte seconden; at = diepte van de eerste keer, daarna vanaf again elke step */
D.EN.mirror={n:'Mirror Image',hp:1,atk:1,spd:0,size:5,sides:6,col:'#c9d6ff',cash:0,coin:0,no:1,nw:1,sub:1,heavy:1,stop:1,d:'A copy of a Titan. It breaks when you target the real one.'};
NAME.mir='Mirror Image';TIP.mir='Tap the one with the solid core';TELL.mir=()=>K.tell;
{const f=BT.extra;BT.extra=n=>{const l=f(n),q=Math.floor(n/50)*50;return q===K.at?[...l,'mir']:q>=K.again&&(q-K.again)%K.step===0?['mir',...l.slice(0,1)]:l;};}
/* hij opent ermee, anders is de Titan vaak al verslagen voor je het ziet */
{const f=BT.titan;BT.titan=(r,e,dt,b)=>{const n=!e.ti;f(r,e,dt,b);if(n&&e.ti&&e.ti.list.includes('mir'))e.ti.list=['mir',...e.ti.list.filter(k=>k!=='mir')];};}
const live=(r,e)=>r.e.filter(o=>o.k==='mirror'&&!o.dead&&o.own===e),gone=(r,e)=>{for(const o of live(r,e)){o.dead=true;sfx({k:'mirror',x:o.x,y:o.y,c:e.ti.c});}};
function crack(r,e){gone(r,e);e.ti.run=null;e.ti.cd=BT.TK.rest*.8;e.wkT=e.wkD=K.stun;if(r.tgt&&r.tgt.k==='mirror')r.tgt=null;sfx({k:'broken',x:e.x,y:e.y,c:e.ti.c});note('Illusion broken','','#8dffb8');}
DO.mir=(r,e)=>{
  const p=FL.pace(),slot=Math.floor(G.rnd()*3)-1,dn=x=>Math.atan2(Math.sin(x-Math.PI/2),Math.cos(x-Math.PI/2));   /* dn = hoek vanaf recht onder */
  /* boven zitten de boss bar en de knoppen: alle drie blijven daar vandaan */
  const b=Math.PI/2+Math.max(-K.side,Math.min(K.side,dn(e.a)));turn(e,b+slot*K.off);if(r.tgt===e)r.tgt=null;
  for(let i=-1;i<=1;i++){if(i===slot)continue;const o=add(r,r.bt,'mirror',b+i*K.off,Math.max(8,e.d-.4),1);if(!o)break;o.hp=o.max=e.max*K.hp;o.own=e;o.off=(i-slot)*K.off;o.sz=e.sz;o.elc=1;o.sp=0;o.cd=9;sfx({k:'mirror',x:o.x,y:o.y,c:e.ti.c});}
  sfx({k:'mirror',x:e.x,y:e.y,c:e.ti.c});
  e.ti.run={k:'mir',t:K.t*p,q:.6*p,i:0,f:(r,e,dt,R)=>{
    if(r.tgt===e){crack(r,e);return false;}R.t-=dt;R.q-=dt;const l=live(r,e);if(!l.length)return true;if(R.t<=0){gone(r,e);return true;}
    if(R.q<=0){R.q=K.every*p;const s=[e,...l],o=s[R.i++%s.length],m=(K.n-1)/2;for(let j=-m;j<=m;j++)shotAt(r,e,o.a+j*.13,o.d+2,K.atk,K.cap);}
    return false;}};
};
ACT.mirror=(r,o)=>{const e=o.own;o.cd=9;if(!e||e.dead||!e.ti||!e.ti.run||e.ti.run.k!=='mir'){o.dead=true;return;}o.d=Math.max(8,e.d-.4);turn(o,e.a+o.off);};
{const f=FL.burst;FL.burst=r=>{if(!f(r))return false;for(const e of r.e)if(!e.dead&&e.ti&&e.ti.run&&e.ti.run.k==='mir')crack(r,e);return true;};}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
