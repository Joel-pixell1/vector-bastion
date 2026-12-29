/* VECTOR BASTION - Trophies: een verzameling van elke soort boss en elk event. Laden na loom.js. Alleen regels; beeld in trophies-ui.js.
   Per soort telt hoe vaak je hem versloeg of won; bij 1, 10 en 40 keer krijg je gems. Vanaf level 3, want dan pas zijn er gems en het scherm Quests. Titans doen niet mee, die geven al Relics. Niet in Pack Battles en Challenges.
   Nieuwe bosses en events doen vanzelf mee. Opslag: S.tr = {'b.ram': aantal, 'e.bounty': aantal}. Wat je voor deze versie versloeg telt niet, want dat is per soort nooit bijgehouden. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,BT=LK.BT,EV=LK.EV,TP=LK.TP={};
const K=TP.K={at:[1,10,40],b:[3,5,10],e:[2,4,8]};      /* een pack kost 20 gems */
const book=TP.book=()=>{const S=G.S;if(!S.tr||typeof S.tr!=='object'||Array.isArray(S.tr))S.tr={};return S.tr;};
let L=null;
/* alle soorten, op volgorde van waar je ze voor het eerst tegenkomt */
TP.list=()=>{if(L)return L;const run=G.run;G.run=null;const o=[],seen={};for(let w=10;w<=600;w+=10){if(w%50===0)continue;const b=BT.bossOf(w);if(b&&!seen[b.id]){seen[b.id]=1;o.push({k:'b.'+b.id,id:b.id,t:'b',n:b.n,c:b.c,d:b.d,w});}}G.run=run;for(const q of BT.HOME||[])o.push({k:'b.'+q.b.id,id:q.b.id,t:'b',n:q.b.n,c:q.b.c,d:q.b.d,w:q.w});
  for(const id of Object.keys(EV.INFO).filter(k=>EV.K[k]&&EV.K[k].w).sort((a,b)=>EV.K[a].w-EV.K[b].w)){const q=EV.INFO[id];o.push({k:'e.'+id,id,t:'e',n:q.n,c:q.c,d:q.d,w:EV.K[id].w,foe:q.k});}
  return L=o;};
TP.n=k=>{const v=book()[k];return v>0?Math.floor(v):0;};
TP.rank=k=>{const n=TP.n(k);let r=0;while(r<K.at.length&&n>=K.at[r])r++;return r;};
TP.add=(r,k)=>{if(!r||r.trial||!G.has('quests'))return;const q=TP.list().find(q=>q.k===k);if(!q)return;const B=book(),i=K.at.indexOf(B[k]=TP.n(k)+1);if(i<0)return;const g=K[q.t][i];G.S.gems+=g;G.emit('trophy',{q,i,g});};
{const f=G.onKill;G.onKill=(r,e,src)=>{if(e.k==='boss'&&e.bid&&!e.evt)TP.add(r,'b.'+e.bid);return f&&f(r,e,src);};}
EV.won=(r,k)=>TP.add(r,'e.'+k);      /* events.js */
if(typeof module!=='undefined'&&module.exports)module.exports=TP;
})(typeof window!=='undefined'?window:globalThis);
