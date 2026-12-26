/* VECTOR BASTION - momenten in het gevecht: duels met bosses, een nieuw record en hoe een gevecht eindigt.
   Laden na swarms.js en voor pack-battles.js. Alleen regels; beeld en geluid staan in feel-draw.js. ALLE sterktes staan in K. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,FL=LK.FL={};
const K=FL.K={on:true,
  record:10,        /* pas melden vanaf dit record, zodat de eerste gevechten niet vol meldingen staan */
  duel:4};          /* een boss die sneller valt dan dit aantal echte seconden krijgt geen melding */
const say=(n,o)=>{if(G.fx)G.fx(n,o);};
/* hoe veel trager iets in speltijd loopt, zodat het bij een hoge snelheid in echte tijd te volgen blijft: vanaf x2 even lang als op x2 */
FL.pace=()=>Math.max(1,((G.S.set&&G.S.set.speed)||1)/2);
/* een gewoon gevecht, dus geen Challenge of Pack Battle */
FL.open=r=>!!(K.on&&r&&!r.over&&!r.trial);
/* elke stap: het nieuwe record en het duel met de boss */
{const f=G.step;G.step=function(r,dt){
  f(r,dt);if(!FL.open(r)||G.run!==r)return;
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
if(typeof module!=='undefined'&&module.exports)module.exports=FL;
})(typeof window!=='undefined'?window:globalThis);
