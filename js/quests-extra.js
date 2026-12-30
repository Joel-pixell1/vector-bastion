/* VECTOR BASTION - meer en gevarieerdere quests. Laden na battle.js, voor ui.js. Alleen regels, dus ook voor de simulator.
   Een nieuwe quest verschijnt pas als de speler het onderwerp heeft (on) en er al genoeg van gedaan heeft om een eerlijk doel te kunnen meten.
   Beloning: dezelfde gems per uur als de oude quests (D.QG, D.QX), omgerekend naar hoe lang het doel echt duurt. nw = soort uit dit bestand, f = familie. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,WP=LK.WP,BT=LK.BT,Q=D.QK;
const FAM={kills:'fight',waves:'fight',bosses:'boss',runs:'fight',runUps:'build',wsUps:'build',coins:'fight',comets:'extra',labs:'extra',perksGot:'extra'};
for(const k in Q)Q[k].f=FAM[k]||(k.startsWith('k_')?'enemy':'rule');
const add=(id,f,n,o)=>{Q[id]={n,b:0,nw:1,f,...o};};

/* ---------- vijanden ---------- */
for(const k of (BT?BT.NEW:[]).concat('swarm')){const T=D.EN[k];add('n_'+k,'enemy','Destroy {0} '+(T.n==='Volatile'?'Volatiles':T.n+'s'),{one:'Destroy 1 '+T.n});}
add('swarmW','fight','Clear {0} swarm waves',{one:'Clear 1 swarm wave'});
add('topW','fight','Clear {0} waves in your highest tier',{of:'waves',on:S=>S.maxTier>1,ok:r=>!!r&&!r.trial&&r.tier===G.S.maxTier});
add('titans','boss','Destroy {0} Titans',{one:'Destroy 1 Titan'});

/* ---------- kopen in een gevecht ---------- */
for(const [c,n] of [['a','Attack'],['d','Defense'],['u','Utility']])add('up_'+c,'build',`Buy {0} ${n} upgrades in battle`);

/* ---------- speciale wapens en hun trees ---------- */
if(WP){
  add('wpKills','weapon','Destroy {0} enemies with a special weapon',{on:()=>!!WP.cur()});
  add('wpBoss','weapon','Destroy {0} bosses with a special weapon equipped',{of:'bosses',one:'Destroy 1 boss with a special weapon equipped',on:()=>!!WP.cur(),ok:r=>!!r&&!r.trial&&!!WP.live()});
  add('up_x','weapon','Buy {0} upgrades in the Weapon tab',{on:()=>!!WP.cur()});
  add('wpPts','weapon','Spend {0} points in weapon Skill Trees',{one:'Spend 1 point in a weapon Skill Tree',on:()=>!!WP.cur()});
  for(const w of WP.LIST)add('w_'+w.id,'weapon',`Clear {0} waves with ${D.CARD[w.card].n} equipped`,{of:'waves',on:()=>G.cardLv(w.card)>0,ok:r=>!!r&&!r.trial&&WP.active().some(x=>x.id===w.id)});
}
/* ---------- Ultimate Weapons ---------- */
const uw=S=>G.has('uw')&&G.uwCount()>0;
add('uwKills','uw','Destroy {0} enemies with Ultimate Weapons',{on:uw});
add('uwUps','uw','Upgrade Ultimate Weapons {0} times',{one:'Upgrade an Ultimate Weapon',on:uw});
/* ---------- met een voorwaarde (plek 3) en zwaar (plek 4) ---------- */
for(const [id,of,no,h,n,one] of [
 ['r_sd','swarmW','d',0,'Clear {0} swarm waves without buying Defense upgrades','Clear 1 swarm wave without buying Defense upgrades'],
 ['r_su','n_swarm','u',0,'Destroy {0} Swarmlings without buying Utility upgrades'],
 ['r_ca','n_charger','a',0,'Destroy {0} Chargers without buying Attack upgrades'],
 ['r_vd','n_volatile','d',0,'Destroy {0} Volatiles without buying Defense upgrades'],
 ['r_wa','wpKills','a',0,'Destroy {0} enemies with a special weapon, without buying Attack upgrades'],
 ['r_ua','uwKills','a',0,'Destroy {0} enemies with Ultimate Weapons, without buying Attack upgrades'],
 ['r_td','titans','d',1,'Destroy {0} Titans without buying Defense upgrades','Destroy 1 Titan without buying Defense upgrades'],
 ['r_tu','titans','au',1,'Destroy {0} Titans while buying only Defense upgrades','Destroy 1 Titan while buying only Defense upgrades'],
 ['r_ud','uwKills','ad',1,'Destroy {0} enemies with Ultimate Weapons while buying only Utility upgrades']])
  if(Q[of])add(id,'rule',n,{of,no,h,one:one||(Q[of].one&&n.replace('{0}','1')),on:Q[of].on});
/* tekst met enkelvoud als het doel 1 is */
G.qText=(id,goal,big)=>goal===1&&(Q[id].one||id==='bosses'&&'Destroy 1 boss')||Q[id].n.replace('{0}',big?big(goal):goal);

/* ---------- TELLEN ---------- */
{const f=G.qOk;G.qOk=(id,r)=>Q[id].ok?Q[id].ok(r):f(id,r);}
/* q.x = speeltijd waarop een nieuwe soort voor het eerst telde. Zonder dit lijkt het tempo in een bestaande opslag veel te laag, en de quest te makkelijk */
{const f=G.misAdd;G.misAdd=function(id,n){const S=G.S,q=S.q;if(q&&Q[id]&&Q[id].nw&&G.has('quests')&&!(id in q.c))(q.x=q.x||{})[id]=S.play;return f(id,n);};}
{const f=G.checkDay;G.checkDay=function(){const q0=G.S.q,t=q0&&q0.t;f();const S=G.S,q=S.q;if(q===q0&&q&&q.x&&q.t!==t)for(const k in q.x)q.x[k]=S.play-(S.play-Math.max(q.x[k],t))/2;};}
{const f=G.onKill;G.onKill=function(r,e,src){if(f)f(r,e,src);if(r.trial&&r.trial.pk)return;
  if(Q['n_'+e.k])G.misAdd('n_'+e.k,1);if(e.k==='titan')G.misAdd('titans',1);
  if(src==='uw'||src==='wave'||src==='tox')G.misAdd('uwKills',1);else if(src==='weapon')G.misAdd('wpKills',1);};}
{const f=G.onWave;G.onWave=function(r,w){const o=f(r,w);if(BT&&BT.on&&!r.trial&&w>0&&BT.plan(w,r.tier).swarm)G.misAdd('swarmW',1);return o;};}
{const f=G.buyRun;G.buyRun=function(r,id,want){const a=r.lv[id]||0,o=f(r,id,want);if(o)G.misAdd('up_'+D.UP[id].cat,(r.lv[id]||0)-a);return o;};}
{const f=G.upUw;G.upUw=function(id,t){const o=f(id,t);if(o)G.misAdd('uwUps',1);return o;};}
/* punten tellen één keer: een tree leegmaken en opnieuw vullen levert niets op. S.wpq = hoogste aantal ooit uitgegeven */
if(WP){const top=id=>{const S=G.S,m=S.wpq=S.wpq||{};return m[id]=Math.max(m[id]||0,WP.spent(id));};
  {const f=G.resetWNodes;G.resetWNodes=function(id){top(id);return f(id);};}
  {const f=G.buyWNode;G.buyWNode=function(id,n){const a=top(id),o=f(id,n);if(o){const b=top(id);if(b>a)G.misAdd('wpPts',b-a);}return o;};}}

/* ---------- KIEZEN ---------- */
{const f=G.qRate;G.qRate=function(id){const k=Q[id],b=k.of||id;if(!Q[b].nw)return f(id);const S=G.S,q=S.q,x=q.x&&q.x[b];if(x===undefined)return 0;const T=(S.play-Math.max(x,q.t))/3600;return T<.5?0:Math.max(0,(q.c[b]||0)-1)/T;};}
const pickOf=l=>l[Math.floor(G.rnd()*l.length)];

D.QH=[[1.25,1.75,2.5],[1.25,1.75,2.5],[1,1.25,1.5],[2]];
const PLAIN=['kills','coins','runUps','wsUps','runs','perksGot','comets','labs'],plain=id=>PLAIN.includes(id)||id.startsWith('k_')||id.startsWith('up_');
/* zo lang mogelijk niet geweest: laat pas de oudste namen los als er anders niets over is */
const rest=(l,past)=>{for(let i=0;i<past.length;i++){const p=past.slice(i),m=l.filter(x=>!p.includes(x.id));if(m.length)return m;}return l;};
G.newQuest=function(i){
  const S=G.S,q=S.q,pk=i===3,used=q.l.filter(Boolean).map(x=>x.id),h=pickOf(D.QH[i]);
  const past=pk?q.lastP||(q.lastP=[]):q.last||(q.last=[]),c=[];
  for(const id in Q){const k=Q[id];if(k.no||used.includes(id)||k.on&&!k.on(S,G))continue;
    const v=G.qRate(id),raw=v*h;if(!k.nw){if(raw>=3)c.push({id,k,goal:D.nice(raw),u:h});continue;}
    if(raw<.8)continue;const goal=D.nice(raw),u=goal/v;if(u<h*.8||u>h*1.35)continue;c.push({id,k,goal,u});}
  let l=c;if(pk){const m=l.filter(x=>!plain(x.id));if(m.length)l=m;}
  l=rest(l,past);
  const F=used.map(id=>Q[id]&&Q[id].f).concat(pk?past.slice(-2).map(id=>Q[id]&&Q[id].f):[]),m=l.filter(x=>!F.includes(x.k.f));if(m.length)l=m;
  const fam=pickOf([...new Set(l.map(x=>x.k.f))]),o=pickOf(l.filter(x=>x.k.f===fam));past.push(o.id);if(past.length>(pk?12:6))past.shift();
  q.l[i]={id:o.id,goal:o.goal,n:0,g:pk?0:Math.max(1,Math.round(D.QG*o.u)),p:pk?1:0};
};
/* een lopende quest met een voorwaarde waar nog niets voor gedaan is, wordt meteen vervangen */
{const f=G.checkDay;G.checkDay=function(){f();const q=G.S.q;if(q&&G.has('quests'))q.l.forEach((m,i)=>{if(m&&Q[m.id]&&Q[m.id].no&&!m.n)G.newQuest(i);});};}
/* Speed quest: dezelfde regels, altijd één actief; er komen soorten bij zodra je tempo ervan bekend is */
D.SPQ.more=['n_swarm','wpKills','uwKills','up_a','up_d','up_u','up_x'].filter(k=>Q[k]);
const spMin=Math.min(...D.SPQ.min);
G.newSpeed=function(){const S=G.S,q=S.q,o=q.sp&&q.sp.last,L=D.SPQ.ids.concat(D.SPQ.more.filter(k=>(!Q[k].on||Q[k].on(S,G))&&G.qRate(k)*spMin/60>=3)).filter(x=>x!==o),id=pickOf(L),m=pickOf(D.SPQ.min);
  q.sp={id,last:id,goal:Math.max(id==='waves'?2:1,D.nice(Math.floor(G.qRate(id)*m/60))),n:0,g:D.SPQ.g};};
{const f=G.tickSpeed;G.tickSpeed=function(){const q=G.S.q,p=q&&q.sp;if(p&&D.SPQ.more.includes(p.id)&&G.has('quests'))return;f();};}

/* ---------- HOOFDLIJN ---------- na de vaste reeks wisselen deze zich af met de tiers; elk één keer, en nooit iets wat al gehaald is. q.mx = gehaald */
const trees=S=>WP?WP.LIST.reduce((a,w)=>a+WP.nodes(w.id),0):0;
D.MAINX=[
 ...(WP?[{id:'tree5',n:'Own 5 steps in weapon Skill Trees',v:trees,goal:5,s:'cards',on:()=>!!WP.cur()},
  {id:'tree15',n:'Own 15 steps in weapon Skill Trees',v:trees,goal:15,s:'cards',on:S=>trees(S)>=5},
  {id:'wp3',n:'Collect 3 special weapons',v:()=>WP.LIST.filter(w=>G.cardLv(w.card)>0).length,goal:3,s:'cards',on:()=>!!WP.cur()}]:[]),
 {id:'uw3',n:'Unlock 3 Ultimate Weapons',v:()=>G.uwCount(),goal:3,s:'uw',on:uw},
 {id:'uw5',n:'Unlock 5 Ultimate Weapons',v:()=>G.uwCount(),goal:5,s:'uw',on:()=>G.uwCount()>=3}];
{const f=G.mainQ;G.mainQ=function(){const S=G.S,q=S.q;
  if(q.m>=D.MAIN.length&&!q.e&&q.m%2){const x=D.MAINX.find(x=>!(q.mx||[]).includes(x.id)&&x.on(S,G)&&x.v(S,G)<x.goal);if(x)q.e={x:x.id};}
  const x=q.m>=D.MAIN.length&&q.e&&q.e.x&&D.MAINX.find(x=>x.id===q.e.x);if(!x){if(q.e&&q.e.x)q.e=null;return f();}
  const v=Math.min(x.goal,x.v(S,G));return {n:x.n,v,goal:x.goal,g:0,p:1,s:x.s,ok:v>=x.goal&&G.has('quests')};};}
{const f=G.claimMain;G.claimMain=function(){const q=G.S.q,x=q.m>=D.MAIN.length&&q.e&&q.e.x,o=f();if(o&&x)(q.mx=q.mx||[]).push(x);return o;};}
})(typeof window!=='undefined'?window:globalThis);
