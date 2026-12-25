/* VECTOR BASTION - momenten in het gevecht: Core Burst, duels met bosses, een nieuw record en hoe een gevecht eindigt.
   Laden na swarms.js en voor pack-battles.js. Alleen regels; beeld en geluid staan in feel-draw.js. ALLE sterktes staan in K.
   Core Burst: laadt op zolang er vijanden zijn. Klik op de toren: alles dichtbij vliegt terug, een gewone boss die een aanval laadt raakt hem kwijt,
   en de toren doet even dubbele schade (ook het wapen, en dus ook tegen de aanval van een Titan). Hij gaat nooit vanzelf af. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,FL=LK.FL={};
const K=FL.K={on:true,
  charge:70,        /* seconden speltijd om op te laden */
  dur:5,mul:2,      /* seconden dubbele schade; mul staat ook in combat.js via FL.mul */
  r:44,push:15,     /* bereik en kracht van de klap; r is hoogstens het bereik van de toren */
  rest:2.2,         /* rust van een boss nadat zijn aanval is onderbroken */
  record:10,        /* pas melden vanaf dit record, zodat de eerste gevechten niet vol meldingen staan */
  duel:4};          /* een boss die sneller valt dan dit aantal echte seconden krijgt geen melding */
const say=(n,o)=>{if(G.fx)G.fx(n,o);};
/* hoe veel trager iets in speltijd loopt, zodat het bij een hoge snelheid in echte tijd te volgen blijft: vanaf x2 even lang als op x2 */
FL.pace=()=>Math.max(1,((G.S.set&&G.S.set.speed)||1)/2);
/* niet in Challenges en Pack Battles: die zijn zonder Core Burst afgesteld */
FL.open=r=>!!(K.on&&r&&!r.over&&!r.trial);
FL.ready=r=>FL.open(r)&&(r.cb||0)>=1&&!(r.cbT>0);
FL.mul=r=>r.cbT>0?K.mul:1;
FL.burst=r=>{
  if(!FL.ready(r))return false;r.cb=0;r.cbT=r.cbD=K.dur*FL.pace();const R=Math.min(K.r,r.s.range);let broke=null;
  say('burst',{r:R});
  for(const e of r.e){if(e.dead||e.gh>0)continue;
    if(e.bs&&e.bs.cast&&e.d<=r.s.range){const s=e.bs;s.cast=0;s.t=0;s.cd=K.rest;e.st=0;e.rm=0;BT.api.speed(e,e.v0);broke=e;continue;}
    if(e.d>R||e.T.boss||e.T.heavy||e.sub||e.T.sub)continue;
    e.d=Math.min(118,e.d+K.push*e.kr*(1.25-.5*e.d/R));e.kr*=.75;BT.api.turn(e,e.a);}
  if(broke){say('broke',broke);BT.api.note('Attack broken','','#8dffb8');}
  const z=G.S.btSeen||(G.S.btSeen={});z.burst=2;return true;
};
/* elke stap: opladen, het nieuwe record en het duel met de boss */
{const f=G.step;G.step=function(r,dt){
  f(r,dt);if(!FL.open(r)||G.run!==r)return;
  if(r.cbT>0)r.cbT=Math.max(0,r.cbT-dt);
  else if((r.cb||0)<1&&r.e.length){r.cb=Math.min(1,(r.cb||0)+dt/(K.charge*FL.pace()));if(r.cb>=1)say('charged',r);}
  if(!r.rec&&r.best0>=K.record&&r.wave>r.best0){r.rec=1;say('record',r);}
  if(r.duel&&r.duel.e.dead){const q=r.duel;r.duel=null;end(r,q);}
  if(!r.duel)for(const e of r.e)if(e.T.boss&&!e.dead&&!(e.po>0)){r.duel={e,t:r.t,real:r.real,hurt:0,w:e.bw||r.wave};break;}
};}
/* gewonnen: een Titan krijgt zijn beste tijd in de opslag (S.duel, sleutel tier.wave) */
function end(r,q){
  const e=q.e,t=r.t-q.t,o={n:e.tn||e.T.n,t,titan:e.k==='titan',c:(e.ti||e.bs||{}).c||e.T.col,clean:q.hurt<.005,x:e.x,y:e.y};
  if(o.titan){const S=G.S,z=S.duel||(S.duel={}),k=r.tier+'.'+q.w,b=z[k];o.first=!b&&!(r.best0>q.w);o.best=b||0;o.fast=!!b&&t<b;if(!b||t<b)z[k]=+t.toFixed(1);}
  else if(r.real-q.real<K.duel)return;
  say('duel',o);
}
/* hoe het eindigde, voor het scherm na het gevecht. Voor G.endRun zelf, want daarna is de toestand weg */
{const f=G.endRun;G.endRun=function(win,silent){const r=G.run;
  if(r&&!r.over&&!win&&!silent&&r.hp<=0&&!(r.trial&&r.trial.pk)){const b=r.e.find(e=>e.T.boss&&!e.dead&&!(e.po>0)),k=r.killer,by=b&&(b.k===k||b.T.boss&&D.EN[k]&&D.EN[k].boss);
    r.end=by?{k:b.k,n:b.tn||b.T.n,id:b.tid||b.bid,c:(b.ti||b.bs||{}).c}:{k,n:(D.EN[k]||{}).n||'Enemy'};
    if(b)r.end.left={n:b.tn||b.T.n,p:Math.max(0,Math.min(1,b.hp/b.max)),same:!!by};}
  return f(win,silent);};}
/* de lading blijft bewaard als het spel dicht gaat */
{const f=G.snap;G.snap=r=>{const o=f(r);if(!r.trial)o.cb=+(r.cb||0).toFixed(3);return o;};}
{const f=G.resume;G.resume=o=>{const r=f(o);if(r&&o.cb>0)r.cb=Math.min(1,o.cb);return r;};}
if(typeof module!=='undefined'&&module.exports)module.exports=FL;
})(typeof window!=='undefined'?window:globalThis);
