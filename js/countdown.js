/* VECTOR BASTION - de modus Countdown. Laden na mirror.js. Alleen regels; beeld in countdown-draw.js.
   Een klok loopt af; elke boss en Titan die je vernietigt geeft tijd terug. Een leeg veld laat de volgende wave meteen komen, dus snel spelen loont. Klok op nul = gevecht voorbij.
   De klok loopt in speltijd, dus een hogere spelsnelheid maakt het niet makkelijker of moeilijker. Stand: r.op.ct. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,BT=LK.BT,OP=LK.OP,CD=LK.CD={};
const K=CD.K={start:180,boss:120,titan:150,max:300,low:20};
OP.M.countdown={id:'countdown',n:'Countdown',lv:14,c:'#7df0ff',i:'clock',wk:LK.PC.K.week,rush:.6,d:'A clock runs down. Every boss you destroy adds time. The next wave comes as soon as the field is clear.',s:'Beat the clock',coin:.75};
const on=CD.on=r=>!!(r&&r.op&&r.op.m==='countdown'&&!r.trial);
{const f=G.stats;G.stats=function(run){const s=f(run);if(on(run)&&s.M)s.M.rush=1;return s;};}
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(!on(r)||r.over||r.op.ct===undefined||e.k!=='boss'&&e.k!=='titan')return;const n=K[e.k],a=r.op.ct;r.op.ct=Math.min(K.max,a+n);if(G.fx&&r.op.ct>a)G.fx('clock',{add:Math.round(r.op.ct-a),x:e.x,y:e.y});};}
{const f=G.step;G.step=function(r,dt){
  if(!on(r)||r.over||G.run!==r){f(r,dt);return;}
  if(r.op.ct===undefined)r.op.ct=K.start;f(r,dt);if(r.over)return;
  r.op.ct-=dt;if(r.op.ct>0)return;r.op.ct=0;r.killer='time';{const b=r.e.find(e=>e.T.boss&&!e.dead);r.timeUp=b?{n:b.tn||b.T.n,p:Math.max(0,Math.min(1,b.hp/b.max))}:{};}G.endRun(false);
};}
{const f=OP.keep;OP.keep=r=>{const o=f(r);return on(r)&&r.op.ct!==undefined?{...o,ct:+r.op.ct.toFixed(1)}:o;};}
{const f=OP.back;OP.back=(r,x)=>{f(r,x);if(on(r)&&x.ct>0)r.op.ct=Math.min(K.max,+x.ct);};}
if(typeof module!=='undefined'&&module.exports)module.exports=CD;
})(typeof window!=='undefined'?window:globalThis);
