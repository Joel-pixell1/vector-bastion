/* VECTOR BASTION - Openings: hoe begint dit gevecht? Laden na assault.js. Alleen regels; de keuze en het beeld staan in openings-draw.js.
   In de eerste waves van elk gewoon gevecht liggen er drie openings klaar; je kiest er een, of geen. Het gevecht loopt door. Niet kiezen kost niets: na een paar waves verdwijnt de keuze.
   Niet in Pact, Draft en Expedition, die hebben hun eigen keuzes. Met Auto perks aan kiest het spel zelf. Stand: r.st0 = {off: [3 ids] of 0, id: gekozen, n: laatste wave van een tijdelijke opening, a: hoek van Gold Vein}. Opslag: snap.st0. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,OP=LK.OP,FL=LK.FL,CH=LK.CH,TR=LK.TR,ON=LK.ON={};
const K=ON.K={lv:4,until:3,part:.3,min:12,not:['pact','draft','voyage'],cash:70,rush:1.3,shell:1.5,big:.3,reach:1.1,crew:.6,demo:1,core:1.4,vein:{w:.62,coin:1.5},heavy:{hp:1.35,coins:1.15}};
/* until = zoveel waves na het begin vervalt de keuze; part = een tijdelijke opening duurt tot dit deel van je beste wave; cash = gewone kills; vein.w = halve breedte van het vak */
const kill=r=>D.EC*(1+r.wave*.06)*r.s.cash;
ON.L={
 cash:{n:'Head Start',c:'#7dffb0',d:r=>`${G.fmt(Math.round(kill(r)*K.cash))} cash right away.`},
 rush:{n:'Fast Hands',c:'#ffb347',t:1,d:(r,n)=>`Attack speed +30% until wave ${n}.`},
 shell:{n:'Iron Shell',c:'#ff8fa3',t:1,d:(r,n)=>`Health +50% until wave ${n}.`},
 big:{n:'Big Game',c:'#ff6b7d',d:()=>'Bosses take 30% more damage.'},
 reach:{n:'Long Reach',c:'#62c9f2',d:()=>'Range +10%.'},
 vein:{n:'Gold Vein',c:'#ffd166',d:()=>'Enemies destroyed in one marked zone drop 50% more coins.'},
 heavy:{n:'Heavy Traffic',c:'#c79bff',d:()=>'Coins +15%, but enemies have 35% more health.'},
 core:{n:'Full Core',c:'#a9e6ff',need:r=>FL.open(r),d:()=>'Core Burst starts ready and charges 40% faster.'},
 demo:{n:'Demolition',c:'#ffb86b',need:r=>CH.on(r),d:()=>'New charges come twice as fast.'},
 crew:{n:'Work Crew',c:'#8fd8ff',need:r=>TR.on(r),d:()=>'Turrets cost 40% less.'}
};
for(const k in ON.L)ON.L[k].id=k;
ON.can=r=>!!(r&&!r.trial&&!r.over&&G.S.lv>=K.lv&&!(r.op&&K.not.includes(r.op.m)));
const is=(r,k)=>!!(r&&r.st0&&r.st0.id===k&&(!ON.L[k].t||r.wave<=r.st0.n));ON.is=is;
ON.offer=r=>{const l=Object.values(ON.L).filter(q=>!q.need||q.need(r)).map(q=>q.id),o=[];while(o.length<3&&l.length)o.push(l.splice(Math.floor(G.rnd()*l.length),1)[0]);r.st0={off:o,id:0,e:r.wave+K.until,n:Math.max(r.wave+K.min-1,Math.round((G.S.best[r.tier]||0)*K.part/5)*5),a:G.rnd()*Math.PI*2};G.emit('opening',r);};
ON.take=(r,i)=>{const o=r&&r.st0;if(!o||!o.off||i!==-1&&!o.off[i])return false;const id=i<0?0:o.off[i];o.off=0;o.id=id;if(!id)return true;
  if(id==='cash')r.cash+=Math.round(kill(r)*K.cash);if(id==='core'&&!(r.cbT>0))r.cb=Math.max(r.cb||0,.999);
  const h=r.hp/r.s.hp;r.dirty=true;r.s=G.stats(r);r.hp=Math.min(r.s.hp,h*r.s.hp);G.emit('opened',ON.L[id]);return true;};
{const f=G.mods;G.mods=function(run){const M=f(run);if(run&&run.st0&&run.st0.id){if(is(run,'rush'))M.aspd*=K.rush;if(is(run,'shell'))M.hp*=K.shell;if(is(run,'big'))M.bossD+=K.big;if(is(run,'reach'))M.range*=K.reach;if(is(run,'heavy')){M.eHp*=K.heavy.hp;M.coins*=K.heavy.coins;}}return M;};}
{const f=TR.cost;TR.cost=(r,i)=>{const c=f(r,i);return is(r,'crew')?Math.ceil(c*K.crew):c;};}
{const f=G.step;G.step=function(r,dt){f(r,dt);if(r.over||G.run!==r||r.trial)return;const o=r.st0;
  if(!o){if(!(r.wave>0))return;if(ON.can(r))ON.offer(r);else r.st0={off:0,id:0,n:0,a:0};return;}
  if(o.off){if(r.wave>o.e)o.off=0;else if(G.M.aPerk&&G.S.auto.perk)ON.take(r,0);return;}
  if(!o.id)return;const q=ON.L[o.id];if(q.t&&!o.end&&r.wave>o.n){o.end=1;const h=r.hp/r.s.hp;r.dirty=true;r.s=G.stats(r);r.hp=Math.min(r.s.hp,h*r.s.hp);}
  if(o.id==='core'&&!(r.cbT>0)&&r.cb<1&&r.e.length)r.cb=Math.min(.999,(r.cb||0)+dt*(K.core-1)/(FL.K.charge*FL.pace()));
  if(o.id==='demo'&&r.ch&&CH.on(r)&&r.ch.n<CH.max())r.ch.q+=dt*K.demo/(CH.K.every*FL.pace());};}
/* Gold Vein: wie binnen bereik in het vak valt, telt voor meer coins */
const T=new Map(),rich=t=>{let q=T.get(t);if(!q)T.set(t,q={...t,coin:t.coin*K.vein.coin});return q;};
ON.inVein=(r,e)=>{let d=Math.abs(e.a-r.st0.a)%(Math.PI*2);if(d>Math.PI)d=Math.PI*2-d;return d<K.vein.w&&e.d<=r.s.range;};
{const f=G.hurt;G.hurt=(r,e,d,k,...a)=>{if(d>=e.hp&&!e.dead&&!e.evt&&e.T.coin>0&&is(r,'vein')&&!e.vn&&ON.inVein(r,e)){e.vn=1;const t=e.T;e.T=rich(t);const o=f(r,e,d,k,...a);if(!e.dead){e.T=t;e.vn=0;}return o;}return f(r,e,d,k,...a);};}
{const f=OP.routeSig;OP.routeSig=r=>f(r)+(r&&r.st0&&r.st0.off?'o'+r.st0.off.join():'');}
{const f=OP.route;OP.route=(r,i)=>r&&r.st0&&r.st0.off?ON.take(r,i):f(r,i);}
{const f=G.opens;G.opens=l=>{const o=f(l);if(l===K.lv)o.push({n:'Openings',d:'Choose one of three advantages at the start of every battle.',i:'blessing'});return o;};}
{const f=G.snap;G.snap=r=>{const o=f(r),q=r.st0;if(q&&(q.off||q.id))o.st0=[q.off||0,q.id||0,q.n,+q.a.toFixed(2),q.e||0];return o;};}
{const f=G.resume;G.resume=o=>{const r=f(o),v=o.st0;if(!r||r.trial)return r;const ok=Array.isArray(v)&&Number.isFinite(v[2]+v[3]);r.st0={off:ok&&Array.isArray(v[0])&&v[0].length&&v[0].every(k=>ON.L[k])?v[0]:0,id:ok&&ON.L[v[1]]?v[1]:0,n:ok?v[2]:0,a:ok?v[3]:0,e:ok&&v[4]>0?v[4]:0};if(r.st0.id){r.dirty=true;r.s=G.stats(r);r.hp=Math.min(r.s.hp,Math.max(0,o.hpP)*r.s.hp);}return r;};}
if(typeof module!=='undefined'&&module.exports)module.exports=ON;
})(typeof window!=='undefined'?window:globalThis);
