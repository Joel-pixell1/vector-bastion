/* VECTOR BASTION - drie extra regels voor de Weekly Operation. Laden na supply.js. Alleen regels.
   wk = eerste week waarin een regel getrokken mag worden, zodat een lopende week nooit verandert. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,BT=LK.BT,EV=LK.EV,WK=LK.WK,R=WK.RULE;
const K=WK.K2={chain:{r:13,dmg:.2,max:6},sky:{clock:3,chance:.9}};   /* max = ontploffingen per stap; clock = hoeveel sneller het volgende event komt */
Object.assign(R,{
 chain:{n:'Chain Reaction',d:'Destroyed enemies blast the ones close to them. All enemies have 80% more health.',wk:2974,mod:{eHp:1.8}},
 long:{n:'Long Watch',d:'Your tower reaches 30% further, but enemies hit 40% harder.',wk:2974,mod:{range:1.3,eAtk:1.4}},
 sky:{n:'Open Sky',d:'Events come much more often. Enemies have 15% more health.',wk:2974,mod:{eHp:1.15}}});
{const f=WK.of;WK.of=w=>{const all={...R},hid=Object.keys(R).filter(k=>R[k].wk>w);if(!hid.length)return f(w);for(const k of hid)delete R[k];try{return f(w);}finally{for(const k in all){delete R[k];R[k]=all[k];}}};}
/* ontploffingen gaan via een rij, zodat een grote groep niet in een keer alles meesleept */
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(WK.is(r,'chain')&&!e.evt&&!e.T.boss&&!e.T.sub&&e.d<=r.s.range){const q=r.chq||(r.chq=[]);if(q.length<40)q.push({x:e.x,y:e.y,m:e.max});}};}
{const f=G.step;G.step=function(r,dt){
  if(!WK.is(r)||r.over){f(r,dt);return;}
  if(r.op.u==='sky'){const c=EV.K.chance,s=r.evs;if(s&&!s.on)s.clock+=(K.sky.clock-1)*dt/Math.max(1,(G.S.set&&G.S.set.speed)||1);EV.K.chance=K.sky.chance;try{f(r,dt);}finally{EV.K.chance=c;}return;}
  f(r,dt);const q=r.chq;if(!q||!q.length)return;const c=K.chain;
  for(const o of q.splice(0,c.max)){BT.api.fx({k:'boom',x:o.x,y:o.y,r:c.r*.7});for(const e of r.e.slice())if(!e.dead&&!e.evt&&!(e.gh>0)&&(e.x-o.x)**2+(e.y-o.y)**2<(c.r+e.sz*.5)**2)G.hurt(r,e,e.T.boss?Math.min(o.m*c.dmg,e.max*.01):o.m*c.dmg,'dot');}
};}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
