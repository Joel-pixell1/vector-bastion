/* VECTOR BASTION - de toren gaat zelf achter bijzondere doelen aan: events, de kanonnen van de Dreadnought, het fort van Assault en de Smuggler. Laden na old-saves.js, als laatste van de regels. Alleen regels.
   Heeft de speler zelf iets aangeklikt, dan blijft dat zo. Staat de toren er slecht voor of dringen er vijanden aan zijn voet, dan laat hij het doel los en schiet hij weer op wat het dichtstbij is, tot hij hersteld is.
   Een meteoor is alleen de moeite waard als hij op de toren af komt of als er vijanden omheen lopen die mee ontploffen.
   Stand: r.aa = het doel dat de toren zelf koos (r.tgt is hetzelfde lichaam), r.aw = 1 zolang hij zich verdedigt. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,AA=LK.AA={};
const K=AA.K={on:true,low:.4,back:.6,foot:14,many:4,near:9,crowd:3,far:.75};      /* low en back = deel van de health waaronder hij loslaat en waarboven hij weer begint; foot en many = zoveel vijanden zo dicht bij de toren gaan ook voor; near = zo dicht langs de toren telt als erop af; crowd = vijanden bij de meteoor; far = pas binnen dit deel van het bereik */
const can=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&!e.shut&&e.d<=r.s.range;
const rock=(r,e)=>{if(e.d>r.s.range*K.far)return false;const go=-(e.x*e.ux+e.y*e.uy);if(go>0&&Math.abs(e.x*e.uy-e.y*e.ux)<K.near)return true;const R=LK.EV.K.meteor.blast;let n=0;for(const o of r.e)if(!o.dead&&!o.evt&&!o.T.boss&&(o.x-e.x)**2+(o.y-e.y)**2<R*R&&++n>=K.crowd)return true;return false;};
AA.solo=new Set(['smuggler']);      /* losse vijanden die ervandoor gaan */
/* is dit een bijzonder doel? late: de toren laat het uit zichzelf voor het laatst liggen */
AA.want=(r,e)=>can(r,e)&&(e.k==='stronghold'||AA.solo.has(e.k)||!!e.evt&&(e.k==='meteor'?rock(r,e):e.late===true));
AA.pick=r=>{let b=null,m=1e9;for(const e of r.e){if(!e.evt&&e.k!=='stronghold'&&!AA.solo.has(e.k)||!AA.want(r,e))continue;const v=e.d+(e.k==='stronghold'?1e3:0);if(v<m){m=v;b=e;}}return b;};
AA.step=r=>{if(!K.on)return;const h=r.s&&r.s.hp?r.hp/r.s.hp:1;let n=0;for(const e of r.e)if(!e.dead&&!e.evt&&e.d<K.foot)n++;r.aw=r.aw?h<K.back||n>1:h<K.low||n>=K.many;
  if(r.aa&&(r.tgt!==r.aa||r.aw||!can(r,r.aa))){if(r.tgt===r.aa)r.tgt=null;r.aa=null;}
  if(r.aw||r.aa||r.tgt&&!r.tgt.dead)return;const e=AA.pick(r);if(e)r.tgt=r.aa=e;};
{const f=G.step;G.step=function(r,dt){if(!r.over&&r.s)AA.step(r);f(r,dt);};}
if(typeof module!=='undefined'&&module.exports)module.exports=AA;
})(typeof window!=='undefined'?window:globalThis);
