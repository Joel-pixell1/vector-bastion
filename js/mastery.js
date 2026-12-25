/* VECTOR BASTION - Enemy Mastery en Titan Relics. Laden na towers.js. Alleen regels; beeld in mastery-ui.js.
   Mastery: elke soort vijand heeft rangen, naar hoeveel je er hebt vernietigd (S.foe). Een rang geeft schade tegen die soort en een beetje schade op alles.
   Relics: elke Titan die je voor het eerst verslaat (per tier en wave) maakt het relikwie van zijn soort een level hoger. Geen eigen opslag:
   alles volgt uit S.foe, S.duel en je beste waves, dus wat je al deed telt meteen mee. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,EI=LK.EI,OP=LK.OP;
const K={step:[100,400,1500,5000,15000,50000,150000,500000,1500000],next:3,kind:.04,all:.005,part:{swarm:12,boss:.04,titan:.01}};
const MS=LK.MS={K,
  R:{siege:{n:'Siege Core',t:'boss damage',k:'bossD',v:.05},hive:{n:'Hive Shell',t:'health',k:'hp',v:.04},storm:{n:'Storm Eye',t:'damage',k:'dmg',v:.04},grav:{n:'Gravity Anchor',t:'coins',k:'coins',v:.02}}};
/* bosses en Titans zijn zeldzaam, Swarmlings juist niet: hun drempels schuiven mee */
MS.goal=(k,i)=>{const l=K.step,b=i<l.length?l[i]:l[l.length-1]*Math.pow(K.next,i-l.length+1);return Math.max(i+1,Math.round(b*(K.part[k]||1)));};
MS.rank=k=>{const n=(G.S.foe||{})[k]||0;let i=0;while(n>=MS.goal(k,i))i++;return i;};
MS.part=k=>{const n=(G.S.foe||{})[k]||0,i=MS.rank(k),a=i?MS.goal(k,i-1):0;return (n-a)/(MS.goal(k,i)-a);};
MS.total=()=>{let n=0;for(const k in G.S.foe||{})if(D.EN[k])n+=MS.rank(k);return n;};
/* alle verslagen Titans: de tijden van je duels, en wat onder je beste wave ligt */
MS.titans=()=>{const S=G.S,z=new Set(Object.keys(S.duel||{}).filter(k=>+k.split('.')[1]%50===0));for(const t in S.best||{})for(let w=50;w<S.best[t]&&w<5e3;w+=50)z.add(t+'.'+w);return z;};
MS.relics=()=>{const o={siege:0,hive:0,storm:0,grav:0};for(const k of MS.titans())o[BT.titanOf(+k.split('.')[1]).k.id]++;return o;};
let rk={},rel=MS.relics0={siege:0,hive:0,storm:0,grav:0},tot=0;
const read=()=>{rk={};tot=0;for(const k in G.S.foe||{})if(D.EN[k])tot+=rk[k]=MS.rank(k);rel=MS.relics();};
MS.now=()=>({rk,rel,tot});
{const f=G.mods;G.mods=function(run){if(run===undefined||run===null||!rk.ok){read();rk.ok=1;}const M=f(run);M.dmg*=1+K.all*tot;for(const id in MS.R){const q=MS.R[id];if(rel[id]&&q.k in M&&q.k!=='bossD')M[q.k]*=1+q.v*rel[id];}return M;};}
{const f=G.stats;G.stats=function(run){const s=f(run);if(rel.siege)s.bossD*=1+MS.R.siege.v*rel.siege;return s;};}
{const f=OP.mul;OP.mul=(r,e)=>f(r,e)*(1+K.kind*(rk[e.k]||0));}
{const f=G.onKill;G.onKill=(r,e,src)=>{f(r,e,src);const k=e.k;if(!(k in rk)&&!(k in (G.S.foe||{})))return;const a=rk[k]||0,n=MS.rank(k);if(n>a){tot+=n-a;rk[k]=n;r.dirty=true;G.emit('mastery',{k,n});}
  if(k==='titan'&&!r.trial){const id=e.tid||BT.titanOf(e.bw||r.wave).k.id;MS.wait={r,id};}};}
/* S.duel wordt in feel.js bijgewerkt na de stap waarin de Titan valt */
{const f=G.step;G.step=function(r,dt){f(r,dt);const w=MS.wait;if(!w)return;MS.wait=null;if(w.r!==r)return;const a=rel[w.id];rel=MS.relics();if(rel[w.id]>a){r.dirty=true;G.emit('relic',{id:w.id,n:rel[w.id]});}};}
if(typeof module!=='undefined'&&module.exports)module.exports=MS;
})(typeof window!=='undefined'?window:globalThis);
