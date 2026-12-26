/* VECTOR BASTION - event Dreadnought, vanaf wave 44. Laden na momentum.js. Alleen regels; beeld in dreadnought-draw.js.
   Een enorm schip trekt langs de toren. Vier kanonnen op de romp schieten; elk kanon dat je vernietigt levert iets op. Zijn ze alle vier weg, dan gaat de kern open: vernietig die voordat het schip weg is.
   De romp zelf is geen doel. Alles beweegt samen: de plek van het schip staat in r.evs.on (q = 0..1), de lichamen hebben alleen een vaste plek op de romp (ox, oy). */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,FL=LK.FL,EV=LK.EV,X=BT.x,A=BT.api.ACT,DN=LK.DN={};
const K=EV.K.dread=DN.K={w:44,t:27,near:.7,gun:[2.6,4.2],hp:[2.6,4.5],every:3.4,atk:.9,cap:.014,spots:[-16,-6,6,16],cash:6,coin:2.5,core:{cash:30,coin:22},burst:.5};   /* gun = seconden gewoon vuur per kanon en voor de kern; t = echte seconden */
EV.INFO.dread={n:'Dreadnought',k:'dcore',c:'#a9b4ff',d:'Tap its guns. When all four are gone, its core opens.',won:'Dreadnought destroyed',end:'The Dreadnought passed'};
const base={sides:4,no:1,nw:1,sub:1,heavy:1,atk:1,spd:0,col:'#a9b4ff'};
Object.assign(D.EN,{dgun:{...base,n:'Dreadnought Gun',hp:K.hp[0],size:3,cash:K.cash,coin:K.coin,d:'One of four guns on the hull.'},dcore:{...base,sides:6,n:'Dreadnought Core',hp:K.hp[1],size:3.8,cash:K.core.cash,coin:K.core.coin,d:'Opens when all guns are gone.'}});
const say=(k,o)=>{if(G.fx)G.fx('event',{k,ev:'dread',...o});},fire=r=>{const s=r.s;return Math.max(s.dmg*s.aspd*(1+s.critC*(s.critD-1)),(r.evs&&r.evs.dps)||0);};
/* plek van het schip: in het midden vaart het langzamer dan aan de randen */
DN.at=(r,o)=>{const u=2*o.q-1,m=o.h*(.4*u+.6*u*u*u),c=Math.cos(o.A),s=Math.sin(o.A),n=o.near;return {x:c*n-s*m*o.dir,y:s*n+c*m*o.dir,a:Math.atan2(c*o.dir,-s*o.dir)};};
const place=(r,o)=>{const p=DN.at(r,o),c=Math.cos(p.a),s=Math.sin(p.a);for(const e of o.list)if(!e.dead){const x=p.x+c*e.ox,y=p.y+s*e.ox;e.d=Math.max(.1,Math.hypot(x,y));X.turn(e,Math.atan2(y,x));if(e.gi===4)e.left=1-o.q;}};
{const f=EV.start;EV.start=(r,k)=>{if(k!=='dread')return f(r,k);
  const p=FL.pace(),B=X.born(r)+14,s=r.evs,z=G.S.btSeen||(G.S.btSeen={}),first=!z.ev_dread,near=r.s.range*K.near,l=[],g=fire(r);
  const o={k,p,list:l,A:.4+G.rnd()*(Math.PI-.8),dir:G.rnd()<.5?-1:1,q:0,near,h:Math.sqrt(B*B-near*near)+18};
  for(let i=0;i<5;i++){const c=i===4,e=X.add(r,r.bt,c?'dcore':'dgun',o.A,B,1);if(!e)break;e.hp=e.max=Math.max(e.max,g*K.gun[c?1:0])*p;Object.assign(e,{evt:k,late:true,p,cd:9,q:0,sp:0,bo:1,opn:1,elc:1,ox:c?0:K.spots[i],gi:i,f:K.every*(.4+.2*i),gh:c?1:0});l.push(e);}
  s.last=k;s.clock=0;if(l.length<5){for(const e of l)e.dead=e.done=true;s.on=null;return false;}
  s.on=o;place(r,o);z.ev_dread=1;say('start',{first,a:o.A,p});return true;};}
A.dgun=(r,e,dt)=>{e.cd=9;if(e.d>r.s.range*.98)return;e.f-=dt/e.p;if(e.f>0)return;e.f+=K.every;for(const m of [-.03,.03])X.shotAt(r,e,e.a+m,e.d-3,K.atk,K.cap);};
A.dcore=(r,e)=>{e.cd=9;};
/* dicht: gh loopt in de gewone regels terug, dus elke stap opnieuw */
{const f=G.step;G.step=function(r,dt){const o=r.evs&&r.evs.on;if(o&&o.k==='dread'&&!r.over){o.q+=dt/(K.t*o.p);const core=o.list[4],shut=o.list.some((e,i)=>i<4&&!e.dead);if(!core.dead){core.gh=shut?1:0;core.shut=shut;}if(shut&&r.tgt===core)r.tgt=o.list.filter((e,i)=>i<4&&!e.dead).sort((a,b)=>a.d-b.d)[0];      /* klik op de dichte kern: het dichtstbijzijnde kanon */if(o.q>=1){for(const e of o.list)if(!e.dead)e.dead=e.done=true;if(!o.fin){o.fin=1;say('end',{});}}else place(r,o);}f(r,dt);if(o&&o.k==='dread'&&!r.over&&o.q<1)place(r,o);};}
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);const o=r.evs&&r.evs.on;if(!o||o.k!=='dread'||e.evt!=='dread')return;
  if(e.k==='dgun'){const n=o.list.find((q,i)=>i<4&&!q.dead);say('dgun',{x:e.x,y:e.y});if(!n){o.list[4].gh=0;say('dopen',{x:o.list[4].x,y:o.list[4].y});}if(r.tgt===e)r.tgt=n||o.list[4];return;}
  const p=DN.at(r,o);say('dwreck',{x:p.x,y:p.y,a:p.a});if(!(r.cbT>0)&&FL.open(r))r.cb=Math.min(.999,(r.cb||0)+K.burst);};}
if(typeof module!=='undefined'&&module.exports)module.exports=DN;
})(typeof window!=='undefined'?window:globalThis);
