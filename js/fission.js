/* VECTOR BASTION - de modus Fission, open vanaf level 6: elke gewone vijand breekt in twee helften. Laden na special-waves-early.js. Alleen regels; beeld in fission-draw.js.
   Blijft er een helft alleen over, dan groeit die na een paar seconden weer heel. Een hele uit een helft breekt niet nog eens, dus het houdt altijd op.
   Per helft: pr = de andere, q = seconden alleen, wh = weer heel. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,OP=LK.OP,X=LK.BT.x,{fx}=OP.x,FS=LK.FS={};
const K=FS.K={hp:[.1,.42,70],atk:[.2,.5],sz:.82,spd:1.1,apart:3.4,out:.6,t:4,back:1.6,near:18,max:110,cash:.5,many:[.45,1],coin:[1.55,.95],push:7};
/* hp en atk = deel van de hele vijand per helft, van wave 1 tot wave 70 (hogere tier telt als meer waves): een toren die nog maar een ding tegelijk raakt moet het ook aankunnen; apart = zo ver gaan ze opzij, in out seconden; t = seconden tot een helft weer heel is; back = health daarna, in helften; max = meer lichamen niet; many = aantal vijanden, ook van wave 1 tot 70; coin = coins maal, omdat er in het begin minder vijanden zijn; push = zo ver vliegen de helften terug */
OP.M.fission={id:'fission',n:'Fission',lv:6,c:'#8affc1',i:'fission',wk:LK.PC.K.week+1,d:'Enemies break into two halves. Destroy both quickly: a half left alone grows whole again after 4 seconds.',s:'Enemies split in two',coin:1,mod:{eHp:.88}};
/* in het begin minder vijanden: elke vijand kost dan drie schoten */
Object.defineProperty(OP.M.fission,'many',{enumerable:true,get:()=>G.run&&G.run.op?FS.part(G.run,K.many):1});
const KIND=FS.KIND=['fisa','fisb'];
for(const k of KIND)D.EN[k]={n:'Half',hp:1,atk:1,spd:7,size:2,sides:4,col:'#8affc1',cash:K.cash,coin:0,no:1,nw:1,sub:1,w:Infinity,cap:.1,d:'One half of an enemy. Left alone, it grows whole again.'};
const on=FS.on=r=>!!(r&&r.op&&r.op.m==='fission'&&!r.trial);
FS.part=(r,l)=>l[0]+(l[1]-l[0])*Math.min(1,(OP.depth(r,r.wave)-1)/K.hp[2]);
{const f=G.mods;G.mods=function(run){const M=f(run);if(on(run))M.coins*=FS.part(run,K.coin);return M;};}
{const f=G.onWave;G.onWave=function(r,w){if(on(r))r.dirty=true;return f(r,w);};}
const can=FS.can=e=>!(e.T.boss||e.T.sub||e.evt||e.gid||e.gr||e.pk||e.k==='swarm'||e.k==='mini'||e.k==='split'||!(e.T.cash>0));
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(!on(r)||r.over||!can(e)||r.e.length>K.max)return;
  const l=KIND.map((k,i)=>{const o=X.add(r,r.bt,k,e.a,e.d+(e.d>K.near?K.push*(1-.6*FS.part(r,[0,1])):0));if(!o)return null;o.hp=o.max=e.max*FS.part(r,K.hp);o.atk=e.atk*FS.part(r,K.atk);o.sz=Math.max(1.5,e.sz*K.sz);o.cap=e.cap;X.speed(o,Math.max(3,Math.min(12,e.T.spd*r.s.M.eSpd*K.spd)));o.elc=1;o.sd=i?1:-1;o.go=K.out;o.q=0;return o;});
  if(l[0]&&l[1]){l[0].pr=l[1];l[1].pr=l[0];}};}
for(const k of KIND)X.ACT[k]=(r,e,dt)=>{
  if(e.go>0){const n=Math.min(dt,e.go);e.go-=n;if(e.d>K.near)X.turn(e,e.a+e.sd*K.apart/Math.max(20,e.d)*n/K.out);}
  if(e.wh||!e.pr||!e.pr.dead)return;e.q+=dt;if(e.q<K.t)return;
  e.wh=1;const h=e.hp/e.max;e.max*=K.back;e.hp=e.max*h;e.atk*=K.back;fx({k:'fuse2',x:e.x,y:e.y,r:e.sz});};
if(typeof module!=='undefined'&&module.exports)module.exports=FS;
})(typeof window!=='undefined'?window:globalThis);
