/* VECTOR BASTION - bosses houden stand tegen alles wat je hebt. Laden na alle bosses en towers.
   bosses.js schat hoe sterk je bent aan de gewone schoten van de toren. Een speciaal wapen met een grote skill tree doet veel meer, en dan smolt een boss in 2 seconden weg zonder ooit aan te vallen.
   Daarom telt hier wat er echt gebeurde: hoe snel ging de vorige boss van dit gevecht eraan? De volgende krijgt minstens zoveel health dat hij er op dat tempo K.boss seconden over doet, een Titan K.titan.
   Alleen een ondergrens: wie langer over een boss doet merkt er niets van. Opslag: r.bq = schade per seconde aan de vorige boss */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,BT=LK.BT,BK=BT.BK;
const K=BT.BQ={boss:[5,14],titan:15,wave:[30,120],soonest:.4};     /* [t/m wave 30, vanaf wave 120], elke hogere tier telt als BK.TIER waves */
const depth=(r,e)=>Math.max(0,Math.min(1,((e.bw||r.wave)+(r.tier-1)*BK.TIER-K.wave[0])/(K.wave[1]-K.wave[0])));
const least=(r,e,sec)=>{if(r.trial||r.pk||!(r.bq>0)||r.op&&r.op.ct!==undefined)return;      /* in Countdown is de klok de vijand */
  const h=r.bq*sec;if(h>e.max){e.hp*=h/e.max;e.max=h;}};
const seen=(r,e)=>{if(e.q1===undefined&&e.hp<e.max)e.q1=r.t;};
{const f=BT.boss;BT.boss=(r,e,dt,b)=>{const n=!e.bs;if(n)f(r,e,dt,b);if(n)least(r,e,K.boss[0]+(K.boss[1]-K.boss[0])*depth(r,e));seen(r,e);if(!n)f(r,e,dt,b);};}
{const f=BT.titan;BT.titan=(r,e,dt,b)=>{const n=!e.ti;f(r,e,dt,b);if(n&&e.ti)least(r,e,K.titan);};}
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(e.k==='boss'&&e.bs&&!r.trial&&!r.pk)r.bq=e.max/Math.max(K.soonest,e.q1===undefined?0:r.t-e.q1);};}
{const f=G.snap;G.snap=r=>r.bq>0?{...f(r),bq:r.bq}:f(r);}
{const f=G.resume;G.resume=o=>{const r=f(o);if(r&&o.bq>0)r.bq=o.bq;return r;};}
if(typeof module!=='undefined')module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
