/* VECTOR BASTION - de modus Momentum: hoe langer de toren niet geraakt wordt, hoe sterker hij wordt. Laden na capture.js. Alleen regels; beeld in momentum-draw.js.
   Een paar vernietigde vijanden geven een stap, tot tien. Elke stap geeft schade en coins; verliest de toren health door een klap, dan valt er een stap weg. Op de hoogste stap laadt Core Burst sneller.
   Stand: r.op.mo = {n: stappen 0..10, q: deel van de volgende, g: seconden rust na een verlies}. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,D=LK.D,OP=LK.OP,FL=LK.FL,MO=LK.MO={};
const K=MO.K={max:10,kills:[7,2],dmg:.07,coin:.04,grace:2.5,boss:1,burst:1};      /* kills = [voor de eerste stap, erbij per stap]; boss = stappen voor een boss; burst = zoveel sneller laadt Core Burst op de hoogste stap */
OP.M.momentum={id:'momentum',n:'Momentum',lv:15,c:'#ffd45e',i:'bolt',wk:LK.PC.K.week+1,d:'Every few enemies you destroy raise your momentum: more damage and more coins, up to ten steps. Each time your tower loses health, you lose a step. Enemies are faster.',s:'Do not get hit',coin:.75,mod:{eHp:1.15,eSpd:1.1}};
const on=MO.on=r=>!!(r&&r.op&&r.op.m==='momentum'&&!r.trial);
const st=MO.st=r=>r.op.mo||(r.op.mo={n:0,q:0,g:0});
const say=(r,k,n)=>{r.dirty=true;if(G.fx&&G.run===r)G.fx('momentum',{k,n});};
MO.need=n=>K.kills[0]+K.kills[1]*n;
const add=(r,q)=>{const o=st(r);if(o.n>=K.max)return;o.q+=q;while(o.q>1-1e-6&&o.n<K.max){o.q=Math.max(0,o.q-1);o.n++;say(r,'up',o.n);}if(o.n>=K.max)o.q=0;};
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(!on(r)||r.over)return;if(e.T.boss){add(r,K.boss);return;}const b=D.EN[e.k];if(!(e.T.cash>0)||e.k==='swarm'||e.evt||!b)return;add(r,Math.min(1,e.T.cash/(b.cash||1))/MO.need(st(r).n));};}
{const f=OP.mul;OP.mul=(r,e)=>f(r,e)*(on(r)&&r.op.mo?1+K.dmg*r.op.mo.n:1);}
{const f=G.mods;G.mods=function(run){const M=f(run);if(on(run)&&run.op.mo)M.coins*=1+K.coin*run.op.mo.n;return M;};}
{const f=G.step;G.step=function(r,dt){if(!on(r)||r.over||G.run!==r){f(r,dt);return;}
  const o=st(r),h=r.hp;f(r,dt);if(r.over)return;if(o.g>0)o.g-=dt;
  if(r.sinceHit<dt*.5&&r.hp<h-1e-9*r.s.hp&&!(o.g>0)&&(o.n>0||o.q>0)){o.g=K.grace;o.q=0;if(o.n>0){o.n--;say(r,'down',o.n);}}
  if(o.n>=K.max&&!(r.cbT>0)&&r.cb<1&&r.e.length)r.cb=Math.min(.999,(r.cb||0)+dt*K.burst/(FL.K.charge*FL.pace()));};}
{const f=OP.keep;OP.keep=r=>{const o=f(r);return on(r)&&r.op.mo?{...o,mo:[r.op.mo.n,+r.op.mo.q.toFixed(2)]}:o;};}
{const f=OP.back;OP.back=(r,x)=>{f(r,x);if(on(r)&&Array.isArray(x.mo)&&x.mo[0]>=0&&x.mo[1]>=0){r.op.mo={n:Math.min(K.max,Math.floor(x.mo[0])),q:Math.min(.99,x.mo[1]),g:0};r.dirty=true;}};}
if(typeof module!=='undefined'&&module.exports)module.exports=MO;
})(typeof window!=='undefined'?window:globalThis);
