/* VECTOR BASTION - Stakes, vanaf level 11: tot drie nadelen die je zelf kiest voor het volgende gevecht, elk voor een vast deel meer coins. Laden na deflector.js. Alleen regels; de regel in het keuzescherm staat in stakes-draw.js.
   Ze werken in elke modus, elk gebied en met elke toren, behalve in de Weekly Operation (die ligt vast), uitdagingen en Pack Battles.
   Keuze: S.op.sk = lijst ids. Een gevecht onthoudt zijn eigen keuze in r.op.sk, ook in de opslag. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,OP=LK.OP,FL=LK.FL,SK=LK.SK={};
const K=SK.K={lv:11,max:3,boss:1.5,shot:{m:.5,cap:.012,p:1}};      /* boss = health van bosses en Titans maal; shot = klap van een vijand die valt: m = deel van zijn aanval, cap = hooguit dit deel van je leven */
/* m = maal in G.mods, coin = erbij; de coins zijn gemeten zodat elk nadeel net iets meer oplevert dan het kost (tools/stakes.test.js bewaakt alleen de regels) */
const L=SK.L={
 swift:{n:'Swift',i:'speed',s:'Enemies 25% faster',m:{eSpd:1.25},coin:.12},
 plated:{n:'Plated',i:'armor',s:'Enemies +50% health',m:{eHp:1.5},coin:.2},
 fierce:{n:'Fierce',i:'damage',s:'Enemies hit 60% harder',m:{eAtk:1.6},coin:.15},
 fragile:{n:'Fragile',i:'health',s:'Half your health',m:{hp:.5},coin:.2},
 narrow:{n:'Narrow',i:'range',s:'20% less range',m:{range:.8},coin:.12},
 silent:{n:'Silent Core',i:'moon',s:'No Core Burst',coin:.08},
 tyrant:{n:'Tyrant',i:'crown',s:'Bosses +50% health',coin:.15},
 parting:{n:'Parting Shot',i:'missile',s:'Fallen enemies shoot back',coin:.1}};
for(const id in L)L[id].id=id;
D.SYS.push({id:'stakes',lv:K.lv,n:'Stakes',i:'thorns',d:'Make a battle harder in up to three ways and earn more coins for it. Choose them under Operations.'});D.SYSL.stakes=K.lv;
const clean=l=>Array.isArray(l)?[...new Set(l)].filter(id=>L[id]).slice(0,K.max):[];
SK.open=()=>G.S.lv>=K.lv;SK.list=()=>SK.open()?clean((G.S.op||{}).sk):[];
SK.toggle=id=>{if(!SK.open()||!L[id])return false;const l=clean(G.S.op.sk),i=l.indexOf(id);if(i>=0)l.splice(i,1);else if(l.length>=K.max)return false;else l.push(id);G.S.op.sk=l;return true;};
SK.coin=l=>l.reduce((a,id)=>a+L[id].coin,0);
const has=SK.has=(r,id)=>!!(r&&!r.trial&&r.op&&r.op.sk&&r.op.sk.includes(id));
{const f=OP.pick;OP.pick=()=>{const o=f(),l=o.u||o.wk?[]:SK.list();return l.length?{...o,sk:l}:o;};}
{const f=OP.title;OP.title=r=>{const t=f(r),n=r.op&&r.op.sk?r.op.sk.length:0;return n?(t?t+' \u00b7 ':'')+n+' stake'+(n>1?'s':''):t;};}
{const f=G.mods;G.mods=function(run){const M=f(run);if(run&&!run.trial&&run.op&&run.op.sk&&run.op.sk.length){for(const id of run.op.sk)for(const k in L[id].m||{})M[k]*=L[id].m[k];M.coins*=1+SK.coin(run.op.sk);}return M;};}
{const f=FL.open;FL.open=r=>f(r)&&!has(r,'silent');}
{const f=G.step;G.step=function(r,dt){f(r,dt);if(r.over||!has(r,'tyrant'))return;for(const e of r.e)if(e.T.boss&&!e.dead&&!e.skB&&(e.bs||e.ti)){e.skB=1;e.max*=K.boss;e.hp*=K.boss;}};}
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(r.over||!has(r,'parting')||e.T.boss||e.T.sub||e.evt||e.k==='swarm'||!(e.T.cash>0)||e.d<14||e.d>r.s.range*1.1)return;BT.api.shotAt(r,e,e.a,e.d,K.shot.m,K.shot.cap);};}
{const f=G.snap;G.snap=r=>{const o=f(r);if(o.op&&r.op.sk&&r.op.sk.length)o.op.sk=r.op.sk.slice();return o;};}
{const f=G.resume;G.resume=o=>{const r=f(o),l=clean(o.op&&o.op.sk);if(r&&r.op&&!r.trial){delete r.op.sk;if(l.length){const h=r.s.hp?r.hp/r.s.hp:1;r.op.sk=l;r.s=G.stats(r);r.hp=Math.min(r.s.hp,h*r.s.hp);}}return r;};}
if(typeof module!=='undefined'&&module.exports)module.exports=SK;
})(typeof window!=='undefined'?window:globalThis);
