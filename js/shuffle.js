/* VECTOR BASTION - de modus Shuffle: om de vijf waves wordt je toren een andere speciale toren, ook soorten die nog dicht zijn. Laden na trophies.js. Alleen regels; beeld in shuffle-draw.js.
   De volgorde ligt vast bij het begin van het gevecht. Bij een wissel blijft het deel van je health gelijk en verdwijnt alles wat bij de vorige toren hoorde. De marks van de torens zelf gaan niet omhoog, wel die van de modus.
   Stand: r.op.shf = {l: volgorde, i: hoeveelste, at: wave van de volgende wissel}. Nooit in de Weekly Operation, want die kiest zelf een toren. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,SF=LK.SF={};
const K=SF.K={every:5,skip:['bastion','monolith']};      /* skip = Monolith groeit over een heel gevecht, dat past hier niet */
/* alles wat torens in r.op bewaren; shuffle.test.js controleert of er iets ontbreekt */
const OWN=SF.OWN=['f','q','t2','t3','a2','ps','bm','b2','sh','bl','mn','mw','gp','lo'];
OP.M.shuffle={id:'shuffle',n:'Shuffle',lv:13,c:'#ff9de1',i:'shuffle',wk:1e9,d:'Every 5 waves your tower turns into a different special tower, even ones you have not unlocked yet. You do not choose a tower yourself.',s:'Changing towers',coin:.9};
const on=SF.on=r=>!!(r&&r.op&&r.op.m==='shuffle'&&!r.trial);
const all=()=>Object.keys(OP.T).filter(t=>!K.skip.includes(t));
const mix=last=>{const l=all();for(let i=l.length-1;i>0;i--){const j=Math.floor(G.rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]];}if(l[0]===last)l.push(l.shift());return l;};
SF.st=r=>r.op.shf||(r.op.shf={l:mix(),i:0,at:Math.floor((Math.max(1,r.wave)-1)/K.every)*K.every+K.every+1});
SF.next=r=>{const o=SF.st(r);return o.l[(o.i+1)%o.l.length];};
SF.left=r=>Math.max(0,SF.st(r).at-r.wave);
const wear=(r,t,quiet)=>{const h=r.s&&r.s.hp?r.hp/r.s.hp:1;for(const k of OWN)delete r.op[k];for(const e of r.e)e.lm=null;r.op.t=t;r.s=G.stats(r);r.hp=Math.max(1e-6,h*r.s.hp);r.dirty=true;if(!quiet&&G.fx&&G.run===r)G.fx('shuffle',{t});};
{const f=G.step;G.step=function(r,dt){if(on(r)&&!r.over&&G.run===r){const o=SF.st(r);
  if(r.op.t!==o.l[o.i])wear(r,o.l[o.i],!!o.b);o.b=0;
  if(r.wave>=o.at){o.at=Math.floor((r.wave-1)/K.every)*K.every+K.every+1;o.i++;if(o.i>=o.l.length){o.l=mix(o.l[o.l.length-1]);o.i=0;}wear(r,o.l[o.i]);}}
 f(r,dt);};}
/* bij het kiezen telt je eigen toren niet mee in de naam */
{const f=OP.title;OP.title=r=>f(r.op&&r.op.m==='shuffle'&&!r.op.shf?{...r,op:{...r.op,t:OP.DEF.t,f:0}}:r);}
/* de marks van de toren tellen hier niet mee */
{const f=G.onWave;G.onWave=function(r,w){if(!on(r))return f(r,w);const t=r.op.t;r.op.t=OP.DEF.t;try{return f(r,w);}finally{r.op.t=t;}};}
{const f=OP.keep;OP.keep=r=>{const o=f(r);return on(r)&&r.op.shf?{...o,shf:[r.op.shf.l,r.op.shf.i,r.op.shf.at]}:o;};}
{const f=OP.back;OP.back=(r,x)=>{f(r,x);if(!on(r)||!Array.isArray(x.shf))return;const [l,i,at]=x.shf;if(Array.isArray(l)&&l.length&&l.every(t=>OP.T[t])&&l[i]&&at>0)r.op.shf={l:l.slice(),i,at,b:1};};}
if(typeof module!=='undefined'&&module.exports)module.exports=SF;
})(typeof window!=='undefined'?window:globalThis);
