/* VECTOR BASTION - welke vijanden je bent tegengekomen en hoeveel je er per soort hebt vernietigd.
   Laden na battle.js (de laag om G.step moet na die van battle.js komen). Alleen regels; het beeld staat in enemy-index-ui.js.
   Alles komt uit D.EN: een nieuwe soort daar doet vanzelf mee. Verandert niets aan het gevecht en gebruikt geen toeval.
   Opslag: S.foe = {soort: vernietigd}, op volgorde van eerste ontmoeting. S.foeOld = 1 als er al gespeeld was voor het tellen begon. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,EI=LK.EI={fresh:[]};      /* fresh = net voor het eerst gezien, wacht op een melding */
/* wave waarop een soort voor het eerst komt; Infinity = komt alleen uit een andere vijand of staat niet in de gegevens */
EI.from=k=>{const e=D.EN[k];if(e.sub)return Infinity;if(e.w)return e.w;if(e.boss)return k==='titan'?50:10;return e.no&&!e.nw?Infinity:1;};
/* een save van voor deze versie: wat je al voorbij was telt stil als ontmoet, zonder meldingen achteraf */
function old(S){
  const seen=S.btSeen||{},met=k=>{const e=D.EN[k],w=EI.from(k);if(seen[k])return true;if(e.late)return false;if(e.t)for(const t in S.best)if(+t>=e.t&&S.best[t]>10)return true;return S.st.bestWave>=(w===1?10:w);};
  S.foeOld=1;for(const k of Object.keys(D.EN).filter(met).sort((a,b)=>EI.from(a)-EI.from(b)))S.foe[k]=0;
}
EI.book=()=>{const S=G.S;if(!S.foe||typeof S.foe!=='object'){S.foe={};if(S.st.kills>0||S.st.bestWave>0)old(S);}return S.foe;};
EI.met=()=>Object.keys(EI.book()).filter(k=>D.EN[k]);
/* de eerstvolgende onbekende soorten. Nooit een totaal: het spel is eindeloos */
EI.next=(n=3)=>{const F=EI.book();return Object.keys(D.EN).filter(k=>!(k in F)&&EI.from(k)<Infinity).sort((a,b)=>EI.from(a)-EI.from(b)).slice(0,n);};
function meet(k){const F=EI.book();if(k in F||!D.EN[k]||D.EN[k].sub)return;F[k]=0;if(EI.first)EI.first(k);if(G.fx){EI.fresh.push(k);if(EI.fresh.length>9)EI.fresh.shift();}}
/* combat.js roept dit aan bij elke vernietigde vijand. Een Swarmling die op de toren te pletter slaat telt niet */
G.onKill=(r,e)=>{meet(e.k);const F=EI.book();if(e.k in F)F[e.k]++;};
{const f=G.step;G.step=function(r,dt){f(r,dt);const E=r.e,m=r.foeId||0;if(r.id===m)return;r.foeId=r.id;for(let i=E.length-1;i>=0&&E[i].id>m;i--)meet(E[i].k);};}
if(typeof module!=='undefined'&&module.exports)module.exports=EI;
})(typeof window!=='undefined'?window:globalThis);
