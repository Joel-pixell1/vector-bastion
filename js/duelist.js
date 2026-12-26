/* VECTOR BASTION - de boss Duelist: slaat een energiebal naar de toren, en jij slaat hem terug door erop te klikken. Laden na cipher.js. Alleen regels; beeld en klikken in duelist-draw.js.
   Uithalen (een aanval: Core Burst of een verdoving breekt hem af), dan vliegt de bal naar de toren. Klik erop en hij gaat terug; de Duelist slaat hem weer, elke keer sneller. Na genoeg keren mist hij: schade en een verdoving. Raakt de bal de toren, dan doet dat pijn; een muur van Barrier vangt hem op.
   De bal vliegt in echte tijd, dus ook bij x10 is hij te raken. Stand: e.du = {m: rest|wind|out|back, q, n: keren teruggeslagen, need, b: bal of null}. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,BT=LK.BT,FL=LK.FL,CAP=LK.CAP,OP=LK.OP,X=BT.x,{fx,speed}=BT.api,{DO:BO,shot}=BT.BX;
const K=LK.DU={slot:4,every:10,late:8,at:.74,turn:.13,hp:1.2,first:2.5,rest:4.5,wind:1.4,fly:[3.4,2.9,2.5,2.2],back:1,need:[2,3,4],hurt:.1,stun:4,atk:1.25,cap:.22,near:7,fan:3,fanCap:.011};
/* slot = de hoeveelste boss (4 = wave 60, of 70 als daar al een ander nieuw soort staat); at = plek als deel van het bereik; fly = seconden naar de toren per slag, back = terug (op x2 de helft in echte tijd); need = zo vaak terugslaan, per fase; hurt = deel van zijn leven bij een misser */
BT.DUEL={id:'duel',n:'Duelist',c:'#ff7ad1',d:'Tap the ball to strike it back'};
const nth=w=>Math.floor(w/10)-1-Math.floor(w/50),special=k=>k===BT.PEND||k===BT.SERP||k&&k.id==='serp';
{const f=BT.bossOf;const is=w=>{if(w%10||w%50===0||G.run&&G.run.trial)return false;const i=nth(w);if(special(f(w)))return false;return i>10?i%K.every===K.late:i===K.slot||i===K.slot+1&&special(f(w-10));};
 BT.bossOf=w=>is(w)?BT.DUEL:f(w);const g=BT.eliteOf;BT.eliteOf=(w,...a)=>is(w)?null:g(w,...a);}
BO.duel={A(){},B(){},C(){}};
const rest=(s,B,q)=>{s.m='rest';s.q=q;s.b=null;s.n=0;B.cast=0;};
BT.OWN.duel=(r,e,dt)=>{
  const B=e.bs,R=r.s.range,s=e.du||(e.hp*=K.hp,e.max*=K.hp,e.du={m:'rest',q:K.first,n:0,need:K.need[0],b:null,v:1,g:0,w:0}),u=dt*(e.sl>0?.7:1),p=FL.pace(),to=R*K.at;
  speed(e,0);e.cd=9;e.st=0;B.hold=0;s.w=Math.max(0,s.w-dt*3);
  if(e.ph<2&&e.hp<=e.max*[.66,.33][e.ph]){e.ph++;fx({k:'phase',x:e.x,y:e.y,c:B.c});}
  e.d+=Math.max(-22*u,Math.min(22*u,to-e.d));s.o=(s.o||0)+u;{const m=Math.PI/2+1.2*Math.sin(s.o*K.turn),v=Math.atan2(Math.sin(m-e.a),Math.cos(m-e.a)),q=(s.m==='rest'?.8:.15)*u;X.turn(e,e.a+Math.max(-q,Math.min(q,v)));}      /* opzij en onder de toren: boven liggen op een telefoon de cijfers en meldingen */
  if(Math.abs(e.d-to)>2)return;
  if(s.m==='rest'){s.q-=u;if(!s.g&&s.q<K.rest*.5&&(e.bw||r.wave)>=20){s.g=1;for(let i=0;i<K.fan;i++)shot(r,e,e.a+(i-(K.fan-1)/2)*.14,e.d-3,BT.BK.salvo.atk,K.fanCap);}
    if(s.q<=0){s.m='wind';s.q=K.wind*p;s.g=0;s.need=K.need[e.ph];B.cast=1;B.t=0;B.n++;B.at=['duel','A'];}return;}
  if(s.m==='wind'){if(!B.cast){rest(s,B,K.rest);return;}B.t+=u;s.q-=u;if(s.q<=0){B.cast=0;serve(r,e,s);}return;}
  const b=s.b;if(!b){rest(s,B,K.rest);return;}b.t+=dt/p;
  if(s.m==='out'){const T=K.fly[Math.min(K.fly.length-1,s.n)],q=Math.min(1,b.t/T),D=b.d0+(K.near-b.d0)*q;b.a=b.a0;b.x=Math.cos(b.a)*D;b.y=Math.sin(b.a)*D;b.d=D;
    if(q>=1){const z=r.bar&&G.barAt(r,b.a);fx({k:'slam',x:b.x,y:b.y});rest(s,B,K.rest);if(z)G.hitBar(r,z,e.atk,1);else shot(r,e,b.a,5.5,K.atk,K.cap);}return;}
  const q=Math.min(1,b.t/K.back);b.x=b.x0+(e.x-b.x0)*q;b.y=b.y0+(e.y-b.y0)*q;b.d=Math.hypot(b.x,b.y);
  if(q>=1){if(s.n>=s.need){fx({k:'dumiss',x:e.x,y:e.y});rest(s,B,K.rest);e.wkT=e.wkD=K.stun;G.hurt(r,e,e.max*K.hurt,'dot');}else serve(r,e,s);}
};
function serve(r,e,s){s.m='out';s.w=1;s.b={x:e.x,y:e.y,a:e.a,a0:e.a,d:e.d,d0:e.d,t:0};fx({k:'duhit',x:e.x,y:e.y,by:0});}
/* de bal het dichtst bij x,y die te raken is; er kunnen twee Duelists tegelijk zijn (Boss Rush) */
LK.DUEL={ball:(r,x,y)=>{let o=null,m=1e9;if(r)for(const e of r.e){const s=e.du;if(!s||e.dead||!s.b||s.m!=='out')continue;const d=x===undefined?0:(s.b.x-x)**2+(s.b.y-y)**2;if(d<m){m=d;o={e,s,b:s.b};}}return o;},
 tap(r,x,y){const o=LK.DUEL.ball(r,x,y);if(!o||o.s.m!=='out'||o.b.t<.12)return false;o.s.n++;o.s.m='back';Object.assign(o.b,{x0:o.b.x,y0:o.b.y,t:0});fx({k:'duhit',x:o.b.x,y:o.b.y,by:1,n:o.s.n});return true;}};
/* buitgemaakt slaat hij een bal die langs vijanden stuitert */
{const c=CAP.K.duel={n:6,v:75,dmg:.8};CAP.P.duel='It strikes a ball that bounces between enemies.';
const ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&!e.evt&&e.d<=r.s.range+4,dps=r=>{const s=r.s;return s.dmg*(1+s.critC*(s.critD-1))*s.aspd;};
const next=(r,q)=>{let b=null,m=1e9;for(const e of r.e)if(ok(r,e)&&e.id!==q.no){const d=(e.x-q.x)**2+(e.y-q.y)**2+(q.h[e.id]||0)*4e3;if(d<m){m=d;b=e;}}return b;};
CAP.DO.duel=(r,o,p)=>{const q={k:'duel',x:p.x,y:p.y,h:{},no:-1,n:c.n,l:[]};q.e=next(r,q);if(!q.e)return false;o.l.push(q);return true;};
CAP.MOVE.duel=(r,q,dt)=>{if(!ok(r,q.e)){q.e=next(r,q);if(!q.e)return false;}const x=q.e.x-q.x,y=q.e.y-q.y,l=Math.hypot(x,y),m=c.v*dt;q.a=Math.atan2(y,x);if(l>m+q.e.sz*.4){q.x+=x/l*m;q.y+=y/l*m;return true;}
  const e=q.e;q.h[e.id]=(q.h[e.id]||0)+1;q.no=e.id;fx({k:'capx',x:e.x,y:e.y,id:'duel'});G.hurt(r,e,dps(r)*c.dmg*(e.T.boss?CAP.K.boss:1),'twr');if(r.over||--q.n<=0)return false;q.e=next(r,q)||(ok(r,e)?e:null);return !!q.e;};}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
