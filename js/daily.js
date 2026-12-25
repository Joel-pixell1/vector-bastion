/* VECTOR BASTION - Daily Contracts: elke dag drie taken. Laden na pack-battles.js. Een dag missen kost niets; wat al gehaald was wordt alsnog uitbetaald. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G;
const DC=G.DC={gems:8,packs:1};
/* per plek een soort; elke taak kost ongeveer een kwartier gewoon spelen */
D.DAILY=[
 [{id:'kills',n:'Destroy {0} enemies',v:800},{id:'waves',n:'Clear {0} waves',v:50},{id:'swarmW',n:'Clear {0} swarm waves',v:8}],
 [{id:'bosses',n:'Destroy {0} bosses',v:5},{id:'runUps',n:'Buy {0} battle upgrades',v:150},{id:'perksGot',n:'Choose {0} perks',v:2,on:S=>S.st.bestWave>=60}],
 [{id:'comets',n:'Collect the Gem Courier {0} times',v:2},{id:'packF',n:'Fight {0} Pack Battles',v:2,on:()=>G.PB.open()},{id:'kills',n:'Destroy {0} enemies',v:1500}]
];
const today=()=>{const d=new Date(G.now());return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate();};
G.dayLeft=()=>{const d=new Date(G.now());return Math.max(0,(new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d)/1000);};
G.dayOpen=()=>G.has('daily');
G.dayText=(m,f)=>m.n.replace('{0}',(f||String)(m.goal));
const def=m=>{for(const l of D.DAILY)for(const q of l)if(q.id===m.id&&q.v===m.goal)return q;return null;};
const pay=m=>{m.c=1;G.S.gems+=DC.gems;};
G.tickDay=function(){
  if(!G.dayOpen())return;const S=G.S,t=today(),o=S.day;
  /* klok teruggezet: gewoon wachten tot de volgende echte dag, tenzij de datum onzin was */
  if(o&&o.l.length&&(t===o.d||t<o.d&&o.d-t<200))return;
  if(o)for(const m of o.l)if(m.n>=m.goal&&!m.c)pay(m);
  if(o&&o.l.length&&!o.all&&o.l.every(m=>m.c)){o.all=1;S.packs+=DC.packs;}
  const used=[];S.day={d:t,all:0,l:D.DAILY.map(l=>{const p=l.filter(q=>!used.includes(q.id)&&(!q.on||q.on(S))),q=p[Math.floor(G.rnd()*p.length)];used.push(q.id);return {id:q.id,goal:q.v,n:0,c:0};})};
};
G.dayAdd=function(id,n){const o=G.S.day;if(!o||!G.dayOpen())return;for(const m of o.l)if(m.id===id&&m.n<m.goal){m.n=Math.min(m.goal,m.n+n);if(m.n>=m.goal)G.emit('daily',m);}};
G.claimDay=function(i){const o=G.S.day,m=o&&o.l[i];if(!m||m.c||m.n<m.goal)return null;pay(m);return {g:DC.gems};};
G.claimDayAll=function(){const o=G.S.day;if(!o||o.all||!o.l.every(m=>m.c))return false;o.all=1;G.S.packs+=DC.packs;return {p:DC.packs};};
G.dayReady=()=>{const o=G.S.day;return !!o&&G.dayOpen()&&(o.l.some(m=>!m.c&&m.n>=m.goal)||!o.all&&o.l.every(m=>m.c));};
G.dayDef=def;
{const f=G.misAdd;G.misAdd=function(id,n){f(id,n);G.dayAdd(id,n);};}
{const f=G.packEnd;G.packEnd=function(win,silent){const on=G.PB.on(G.run)&&!G.run.over,t=on?G.run.t:0;f(win,silent);if(on&&(win||t>=5))G.dayAdd('packF',1);};}
{const f=G.checkDay;G.checkDay=function(){f();G.tickDay();};}
if(typeof module!=='undefined'&&module.exports)module.exports=DC;
})(typeof window!=='undefined'?window:globalThis);
