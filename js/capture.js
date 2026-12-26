/* VECTOR BASTION - Captured: een verslagen boss vecht daarna voor jou, tot je een andere soort verslaat. Laden na power-grid.js. Alleen regels; beeld in capture-draw.js.
   De buit draait zichtbaar om de toren en doet om de paar seconden iets dat past bij wat die boss zelf deed. Een Elite levert twee krachten, om en om. Nooit in een Pack Battle of Challenge.
   Stand: r.cap = {k: soort, e: tweede soort of 0, i: hoeveelste keer, t: seconden tot de volgende, l: wat er onderweg is}. Opslag: snap.cap (zonder l). */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,BT=LK.BT,X=BT.x,OP=LK.OP,L=LK.WP.lib,CAP=LK.CAP={},{fx,free}=OP.x,TAU=Math.PI*2;
const K=CAP.K={every:10,first:3,orbit:15,spin:.35,boss:.6,      /* boss = deel van de schade dat een boss voelt */
  ram:{v:70,w:4,dmg:1.1,push:7},salvo:{n:5,v:62,dmg:.8},brood:{n:4,v:48,dmg:.35,hold:1.6},guard:{n:2},twin:{r:.5,w:1.5,t:5,dmg:.35,gap:.6,near:4.5},phase:{n:4,to:.92,in:.6}};
/* dmg = seconden vuur van de toren */
CAP.P={
 ram:'It rams through your enemies.',salvo:'It fires salvos at your enemies.',brood:'Its Swarmlings hold your enemies.',
 guard:'It blocks two hits at a time.',twin:'Its fragments circle and cut.',phase:'It throws close enemies back.'};
const fire=r=>{const s=r.s;return s.dmg*(1+s.critC*(s.critD-1))*s.aspd;};
const ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&!e.evt&&e.d<=r.s.range+4;
const hit=(r,e,m)=>G.hurt(r,e,fire(r)*m*(e.T.boss?K.boss:1),'twr');
CAP.pos=r=>{const a=r.t*K.spin;return {x:Math.cos(a)*K.orbit,y:Math.sin(a)*K.orbit};};
/* n doelen, de dichtstbijzijnde eerst; zijn er minder, dan komen ze vaker aan de beurt */
const aims=(r,n)=>{const l=r.e.filter(e=>ok(r,e)).sort((a,b)=>a.d-b.d);return l.length?Array.from({length:n},(_,i)=>l[i%l.length]):[];};
const DO={
 ram(r,o,p){let b=null,m=0;for(const e of r.e)if(ok(r,e)){let n=0;for(const q of r.e)if(ok(r,q)&&Math.abs(OP.x.adiff(q.a,e.a))*q.d<6)n++;if(n>m){m=n;b=e;}}if(!b)return false;o.l.push({k:'ram',a:b.a,d:10,x:b.c*10,y:b.s*10,h:[]});return true;},
 salvo(r,o,p){const l=aims(r,K.salvo.n);l.forEach((e,i)=>o.l.push({k:'salvo',x:p.x,y:p.y,e,w:i*.12,t:4}));return !!l.length;},
 brood(r,o,p){const l=aims(r,K.brood.n);l.forEach((e,i)=>o.l.push({k:'brood',x:p.x,y:p.y,e,w:i*.1,t:5,a:i*TAU/4}));return !!l.length;},
 guard(r){if(r.block>=K.guard.n)return false;r.block=K.guard.n;fx({k:'capguard'});return true;},
 twin(r,o,p){if(!aims(r,1).length)return false;for(const m of [0,Math.PI])o.l.push({k:'twin',a:r.t*K.spin+m,x:p.x,y:p.y,d:K.orbit,t:K.twin.t,h:new Map()});return true;},
 pend(r,o,p){if(!aims(r,1).length)return false;const a=r.t*K.spin;o.l.push({k:'pend',a,a0:a,x:p.x,y:p.y,d:K.orbit,h:[]});return true;},
 phase(r){const R=r.s.range,l=r.e.filter(e=>ok(r,e)&&!e.T.boss&&!e.T.heavy&&!e.T.stop&&free(e)&&e.d<R*K.phase.in).sort((a,b)=>a.d-b.d).slice(0,K.phase.n);
  for(const e of l){const x=e.x,y=e.y;e.d=R*K.phase.to;X.turn(e,e.a);fx({k:'blink',x,y,x2:e.x,y2:e.y});}return !!l.length;}};
/* elk ding onderweg: false = klaar */
const MOVE={
 ram(r,q,dt){q.d+=K.ram.v*dt;q.x=Math.cos(q.a)*q.d;q.y=Math.sin(q.a)*q.d;for(const e of r.e.slice())if(ok(r,e)&&!q.h.includes(e.id)&&(e.x-q.x)**2+(e.y-q.y)**2<(K.ram.w+e.sz*.5)**2){q.h.push(e.id);if(!e.T.boss&&!e.T.heavy&&!e.T.stop&&free(e)){e.d+=K.ram.push;X.turn(e,e.a);}hit(r,e,K.ram.dmg);if(r.over)return false;}return q.d<r.s.range;},
 pend(r,q,dt){const c=K.pend;q.a+=c.v*dt;q.d+=(r.s.range*c.r-q.d)*Math.min(1,dt*4);q.x=Math.cos(q.a)*q.d;q.y=Math.sin(q.a)*q.d;for(const e of r.e.slice())if(ok(r,e)&&!q.h.includes(e.id)&&(e.x-q.x)**2+(e.y-q.y)**2<(c.w+e.sz*.5)**2){q.h.push(e.id);if(!e.T.boss&&!e.T.heavy&&!e.T.stop&&free(e)){e.d+=c.push;X.turn(e,e.a);}hit(r,e,c.dmg);if(r.over)return false;}return q.a-q.a0<TAU;},
 fly(r,q,dt,v,f){if(q.w>0){q.w-=dt;return true;}q.t-=dt;if(q.e.dead||!ok(r,q.e)){const n=aims(r,1)[0];if(!n)return false;q.e=n;}const X=q.e.x-q.x,Y=q.e.y-q.y,l=Math.hypot(X,Y),m=v*dt;q.a=Math.atan2(Y,X);if(l<=m+q.e.sz*.4){f(q.e);return false;}q.x+=X/l*m;q.y+=Y/l*m;return q.t>0;},
 salvo(r,q,dt){return MOVE.fly(r,q,dt,K.salvo.v,e=>{fx({k:'capx',x:e.x,y:e.y,id:'salvo'});hit(r,e,K.salvo.dmg);});},
 brood(r,q,dt){return MOVE.fly(r,q,dt,K.brood.v,e=>{fx({k:'capx',x:e.x,y:e.y,id:'brood'});if(!e.T.boss)L.freeze(r,e,K.brood.hold);hit(r,e,K.brood.dmg);});},
 twin(r,q,dt){const c=K.twin;q.t-=dt;q.a+=c.w*dt;q.d+=(r.s.range*c.r-q.d)*Math.min(1,dt*3);q.x=Math.cos(q.a)*q.d;q.y=Math.sin(q.a)*q.d;for(const e of r.e.slice())if(ok(r,e)&&(e.x-q.x)**2+(e.y-q.y)**2<(c.near+e.sz*.5)**2&&!(q.h.get(e.id)>r.t)){q.h.set(e.id,r.t+c.gap);hit(r,e,c.dmg);if(r.over)return false;}return q.t>0;}};
CAP.DO=DO;CAP.MOVE=MOVE;      /* duelist.js voegt er een toe */
CAP.kind=r=>{const o=r&&r.cap;return o?(o.e&&o.i%2?o.e:o.k):null;};
CAP.take=(r,k,e)=>{if(!CAP.P[k])return false;const same=r.cap&&r.cap.k===k&&r.cap.e===(e||0);r.cap={k,e:CAP.P[e]?e:0,i:0,t:K.first,l:[]};if(!same&&G.run===r)fx({k:'capture',id:k,e:r.cap.e});return true;};
{const f=G.onKill;G.onKill=(r,e,src)=>{if(e.k==='boss'&&e.bs&&!e.evt&&!r.trial&&!r.over)CAP.take(r,e.bid,e.el);return f&&f(r,e,src);};}
{const f=G.step;G.step=function(r,dt){f(r,dt);const o=r.cap;if(!o||r.over||r.trial)return;
  o.l=o.l.filter(q=>!r.over&&MOVE[q.k](r,q,dt));if(r.over)return;
  o.t-=dt;if(o.t<=0){if(DO[CAP.kind(r)](r,o,CAP.pos(r))){o.i++;o.t=K.every;}else o.t=.5;}};}
{const f=G.snap;G.snap=r=>{const o=f(r),q=r.cap;if(q)o.cap=[q.k,q.e,q.i,+q.t.toFixed(1)];return o;};}
{const f=G.resume;G.resume=o=>{const r=f(o),v=o.cap;if(r&&!r.trial&&Array.isArray(v)&&CAP.P[v[0]])r.cap={k:v[0],e:CAP.P[v[1]]?v[1]:0,i:v[2]>0?Math.floor(v[2]):0,t:v[3]>=0?Math.min(K.every,v[3]):K.first,l:[]};return r;};}
if(typeof module!=='undefined'&&module.exports)module.exports=CAP;
})(typeof window!=='undefined'?window:globalThis);
