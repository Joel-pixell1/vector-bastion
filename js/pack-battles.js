/* VECTOR BASTION - Pack Battles: korte losse gevechten waar je een card pack mee wint. Laden na portals.js. Alleen regels.
   Je gewone gevecht staat zolang stil in r.held en gaat daarna precies zo verder; de opslag bewaart altijd dat gewone gevecht. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,TAU=Math.PI*2,{note,fx}=BT.x,add=BT.api.add;
/* hp en atk: stage 1; up en upA: per stage erbij; time: seconden voor een gewone stage */
const PB=G.PB={hp:3000,up:1.28,atk:5,upA:1.2,time:90,titan:180,wave:180};
/* m = deel van de kracht, zodat elke soort ongeveer even zwaar is; b = bosses, t = seconden */
const T=D.PBT={
 duel:{n:'Duel',d:'Destroy the boss.',m:1},
 swarm:{n:'Swarm',d:'Swarms keep coming until the boss falls.',m:.85},
 two:{n:'Twin Bosses',d:'Two bosses attack at the same time.',m:.45,b:2},
 clock:{n:'Countdown',d:'Destroy the boss within 40 seconds.',m:1,t:40},
 noreg:{n:'No Repairs',d:'Your Health Regen does not work.',m:1},
 wpn:{n:'Weapon Only',d:'Only your special weapon and your cards do damage.',m:.35,shut:1},
 bare:{n:'Bare Hands',d:'Your cards and modules do not work.',m:.35,am:.45,rule:'nocard'},
 rage:{n:'Berserk',d:'The boss grows stronger every second.',m:.9},
 blind:{n:'Blind Spot',d:'Your Range is halved.',m:.6,mod:{range:-.5}},
 three:{n:'Gauntlet',d:'Three bosses, one after another.',m:.45,b:3,t:130},
 titan:{n:'Titan',d:'Defeat a Titan for a better pack.',m:.8}
};
for(const k in T){const q=T[k];q.id=k;D.TRIAL['pk_'+k]={id:'pk_'+k,n:q.n,d:q.d,mod:q.mod,rule:q.rule,r:{}};}
const ORDER=['duel','swarm','two','clock','noreg','wpn','rage','blind','three','titan'];
PB.twist=n=>{let k=ORDER[(n-1)%10];if(k==='wpn'&&!LK.WP.cur())k='bare';return T[k];};
PB.stage=()=>(G.S.pb||0)+1;
PB.power=n=>({hp:PB.hp*Math.pow(PB.up,n-1),atk:PB.atk*Math.pow(PB.upA,n-1)});
PB.on=r=>!!(r&&r.trial&&r.trial.pk);
PB.open=()=>G.has('packb');
G.startPack=function(){
  if(!PB.open()||PB.on(G.run))return false;
  const n=PB.stage(),q=PB.twist(n),held=G.run&&!G.run.over?G.run:null,p=PB.power(n),S=G.S;
  const r=G.newRun(1,{id:'pk_'+q.id,pk:n,l:n,goal:1e9},true);S.st.runs--;
  r.held=held;r.wave=PB.wave;r.nextPerk=1e9;r.perkQ=0;r.cash=0;r.cometT=1e9;r.e=[];r.eHp=p.hp/75;r.eAtk=p.atk*(q.am||1);
  const A=G.rnd()*TAU;r.bt={w:r.wave,p:{k:'front',n:0,A,boss:true},c:0,sw:0,st:[],vol:[],l:[],jam:0,pd:0,main:1,more:0,po:[]};
  r.pk={q,T:q.t||(q.id==='titan'?PB.titan:PB.time),left:q.b||1,all:q.b||1,list:[],in:.6,A,sw:3,end:0};
  note('Stage '+n+': '+q.n,q.d,q.id==='titan'?'#ffffff':'#5ce0ff',1);
  return true;
};
function boss(r){
  const k=r.pk,q=k.q,i=k.all-k.left,ti=q.id==='titan',hp=PB.power(r.trial.pk).hp*q.m,a=k.A+i*(q.id==='two'?Math.PI:2.1);k.left--;
  const e=add(r,r.bt,ti?'titan':'boss',a,r.s.range,1);if(!e)return;
  e.bw=ti?50*(1+Math.floor((r.trial.pk/10-1)%4)):10*(1+(r.trial.pk*2+i)%4);e.hp=e.max=hp/(ti?BT.TK.hp:BT.BK.hp);k.list.push(e);
  if(!ti)BT.bossIn(r,e);
}
/* voor de gewone stap: de wave staat stil */
function before(r,dt){
  const k=r.pk;r.wt=0;r.phase=0;r.left=r.tot=1;r.cash=0;if(k.q.shut)r.fire=0;if(k.q.id==='noreg')r.s.regen=0;
  if(k.end>0)return;
  if((k.in-=dt)<=0&&k.left>0){if(k.q.id==='two')while(k.left>0)boss(r);else if(!k.list.length||k.list.every(e=>e.dead))boss(r);}
  if(k.q.id==='swarm'&&(k.sw-=dt)<=0){k.sw=6;const b=r.bt;b.sw=Math.min(30,10+Math.floor(r.trial.pk/2));b.swT=1.4;b.swA=G.rnd()*TAU;b.swW=0;}
  if(k.q.id==='rage')for(const e of k.list)if(!e.dead)e.atk*=1+.04*dt;
}
{const f=G.step;G.step=function(r,dt){
  if(!PB.on(r)||r.over)return f(r,dt);
  const k=r.pk;before(r,dt);f(r,dt);if(r.over||G.run!==r)return;
  if(k.end>0){if((k.end-=dt)<=0)G.packEnd(true);return;}
  if(!k.left&&k.list.every(e=>e.dead)){k.end=1;for(const e of r.e)e.dead=true;return;}
  if((k.T-=dt)<=0){k.late=1;G.packEnd(false);}
};}
G.packEnd=function(win,silent){
  const r=G.run;if(!PB.on(r)||r.over)return;r.over=true;const S=G.S,n=r.trial.pk,k=r.pk;let max=0,hp=0;
  for(const e of k.list){max+=e.max;hp+=e.dead?0:Math.max(0,e.hp);}
  G.run=r.held;if(r.held)r.held.dirty=true;
  let level=0;if(win){S.pb=n;if(n%10===0){level=S.lv;S.lvp.push(S.lv);}else S.packs++;}
  if(!silent)G.emit('packend',{n,win:!!win,level,late:!!k.late,q:k.q,left:max?hp/max*(1/k.all)*k.list.length+k.left/k.all:1});
};
/* alles wat een gevecht beeindigt ziet eerst de Pack Battle; bij een stille stop (Ascend) telt daarna het gewone gevecht */
{const f=G.endRun;G.endRun=function(win,silent){if(!PB.on(G.run))return f(win,silent);G.packEnd(false,silent);if(silent)return f(win,silent);};}
if(typeof module!=='undefined'&&module.exports)module.exports=PB;
})(typeof window!=='undefined'?window:globalThis);
