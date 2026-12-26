/* VECTOR BASTION - Field Perks: perks die niet een getal verhogen, maar iets op het veld veranderen. Laden na hatches.js. Alleen regels; beeld in field-perks-draw.js.
   Bij elke perkkeuze komt er een kaart bij met zo'n perk (zolang er een past). Hij komt erbij en vervangt niets: anders kwam Damage of Coins minder vaak langs en verdiende je 10% minder. De perk voor turrets komt pas langs als je die in dit gevecht gebruikt.
   Niet in uitdagingen en Pack Battles. Opslag: gewoon in r.perks. ALLE sterktes staan in FP.K. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,OP=LK.OP,FL=LK.FL,TR=LK.TR,{fx,free}=OP.x;
const FP=LK.FP={},K=FP.K={lv:9,
  turret:.5,
  shatter:{n:15,r:11,dmg:3},panic:{hp:.35,every:45,push:16,r:44}};
/* turret = zoveel sneller; dmg = seconden vuur van de toren */
const P=FP.P=[
 {id:'f_shatter',n:'Shatter',t:'every 15th enemy you destroy explodes',max:1},
 {id:'f_panic',n:'Panic Pulse',t:'below 35% health the tower pushes enemies away, once per 45 seconds',max:1},
 {id:'f_turret',n:'Rapid Turrets',t:'your turrets work 50% faster',max:1,on:r=>!!r.tu&&r.tu.some(q=>q&&q.k!=='cash')}];
for(const p of P){const k='x'+p.id[2].toUpperCase()+p.id.slice(3)+'F';D.EFF[k]={n:p.t,flag:1};const q={id:p.id,n:p.n,e:{[k]:1},max:p.max,f:1,on:p.on};D.PERKS.push(q);D.PERK[p.id]=q;}
D.SYS.push({id:'fieldperks',lv:K.lv,n:'Field Perks',i:'uw',d:'Every perk choice now has one extra option that changes the battlefield.'});D.SYSL.fieldperks=K.lv;
const has=FP.has=(r,id)=>!!(r&&r.perks&&r.perks[id]);
const open=r=>!r.trial&&G.S.lv>=K.lv,dps=r=>{const s=r.s;return s.dmg*(1+s.critC*(s.critD-1))*s.aspd;};
/* de keuze zelf: eerst de gewone, dan komt er een veldperk bij */
{const f=G.offerPerks;G.offerPerks=function(r){const all=D.PERKS;let n;
  D.PERKS=all.filter(p=>!p.f);const em=G.emit;let go=0;G.emit=(k,...a)=>{if(k==='perk'){go=1;return;}return em(k,...a);};
  try{n=f(r);}finally{D.PERKS=all;G.emit=em;}
  const l=open(r)?all.filter(p=>p.f&&(r.perks[p.id]||0)<p.max&&(!p.on||p.on(r))):[];
  if(l.length){const id=l[Math.floor(G.rnd()*l.length)].id;if(r.perkPick&&r.perkPick.length)r.perkPick.push(id);else if(r.perkQ>0||!go)r.perkPick=[id],r.perkQ=Math.max(1,r.perkQ),go=1;}
  if(go)G.emit('perk',r);return n;};}
/* een gevecht uit een oudere versie kan een perk hebben die niet meer bestaat (Second Wingman, Twin Burst, Double Charge): die valt weg, de rest blijft */
{const f=G.resume;G.resume=o=>{const p={};for(const id in o.perks||{})if(D.PERK[id])p[id]=o.perks[id];return f({...o,perks:p});};}
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(r.over||r.trial)return;
  if(has(r,'f_shatter')&&!e.evt&&!(e.T.cash<=0)){r.fpN=(r.fpN||0)+1;if(r.fpN>=K.shatter.n){r.fpN=0;(r.fpS||(r.fpS=[])).push({x:e.x,y:e.y});}}};}
{const f=G.step;G.step=function(r,dt){
  const w=has(r,'f_turret')&&TR.on(r)&&r.tu?r.tu.map(q=>q?q.cd:0):null;f(r,dt);if(r.over||r.trial||G.run!==r)return;
  if(w&&r.tu)for(let i=0;i<r.tu.length;i++){const q=r.tu[i];if(q&&q.cd>0&&q.cd<=w[i]&&!(q.off>0))q.cd-=dt*K.turret;}
  if(r.fpS&&r.fpS.length){const l=r.fpS;r.fpS=null;const c=K.shatter,d=dps(r)*c.dmg;for(const q of l){fx({k:'fpshat',x:q.x,y:q.y,r:c.r});for(const e of r.e.slice()){if(e.dead||e.gh>0||e.po>0||e.evt||e.late||(e.x-q.x)**2+(e.y-q.y)**2>(c.r+e.sz*.5)**2)continue;G.hurt(r,e,d,'twr');if(r.over)return;}}}
  if(has(r,'f_panic')){if(r.fpP>0)r.fpP-=dt;else if(r.hp>0&&r.hp<r.s.hp*K.panic.hp){const R=Math.min(K.panic.r,r.s.range);let n=0;for(const e of r.e){if(e.dead||e.gh>0||e.d>R||e.T.boss||e.T.heavy||e.T.stop||!free(e))continue;n++;e.d=Math.min(118,e.d+K.panic.push*(1.25-.5*e.d/R));LK.BT.api.turn(e,e.a);}
   if(n){r.fpP=K.panic.every;fx({k:'fppanic',x:0,y:0,r:R});}}}
};}
if(typeof module!=='undefined'&&module.exports)module.exports=FP;
})(typeof window!=='undefined'?window:globalThis);
