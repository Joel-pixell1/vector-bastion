/* VECTOR BASTION - het gebied Turntable: twee draaiende ringen in de vloer om de toren. Laden na clamp.js. Alleen regels; beeld in turntable-draw.js.
   Een ring voert iedereen die erop loopt mee opzij. Op elke ring staan twee Grinders: wie er doorheen gevoerd wordt raakt een deel van zijn leven kwijt. Een klik op een Grinder draait zijn ring om.
   Vliegers, bosses en events staan erboven. De turrets staan op de vaste strook tussen de ringen. Eigen vijand: Wedge, de ring waar hij op staat staat stil. Eigen event: Seizer, beide ringen staan stil; versla je hem, dan draaien ze een tijd drie keer zo snel.
   Stand: r.op.tt = {u: [draaiing buiten, binnen], b: [richting], c: [seconden tot hij weer om kan], s: [staat stil]}. Ring 0 = buiten, 1 = binnen. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,X=BT.x,OP=LK.OP,FL=LK.FL,AE=LK.AE,TAU=Math.PI*2,{fx,free,flies,adiff}=OP.x;
const P=OP.P.table={ring:[[.61,.97],[.29,.45]],v:[.5,.85],at:[[0,Math.PI],[Math.PI/2,-Math.PI/2]],hit:.32,boss:0,cool:.8,fast:3,run:8,size:5};      /* ring = binnen- en buitenrand als deel van het bereik; v = radialen per seconde; at = hoeken van de Grinders; hit = deel van het leven; size = straal om aan te klikken */
OP.A.table={id:'table',n:'Turntable',lv:16,c:'#ffb870',wk:LK.PC.K.week+1,d:'Two turning rings carry enemies around your tower and through the Grinders. Tap a Grinder to reverse its ring.',s:'Turning floor',coin:.92,foe:'wedge',mod:{eHp:1.25,eAtk:1.15}};
OP.table=r=>r.op.tt||(r.op.tt={u:[0,0],b:[G.rnd()<.5?-1:1,G.rnd()<.5?-1:1],c:[0,0],s:[0,0]});
OP.grinders=r=>P.at.flatMap((l,i)=>l.map(a=>{const d=r.s.range*(P.ring[i][0]+P.ring[i][1])/2;return {i,a,d,x:Math.cos(a)*d,y:Math.sin(a)*d};}));
OP.turnRing=(r,i)=>{if(!r||r.over||!r.op||r.op.a!=='table')return false;const o=OP.table(r);if(o.c[i]>0)return false;o.b[i]*=-1;o.c[i]=P.cool*FL.pace();fx({k:'ttflip',i});return true;};
const on=(r,e,i)=>e.d>=r.s.range*P.ring[i][0]&&e.d<=r.s.range*P.ring[i][1];
OP.AR.table={step(r,dt){const q=r.op,o=OP.table(r);for(const i of [0,1]){o.c[i]=Math.max(0,o.c[i]-dt);o.s[i]=q.sz>0?1:0;}
  for(const e of r.e)if(e.k==='wedge'&&!e.dead&&!(e.gh>0)&&!(e.po>0))for(const i of [0,1])if(on(r,e,i))o.s[i]=1;
  if(q.sz>0)q.sz-=dt;const m=q.ab>0?P.fast:1,w=[0,1].map(i=>o.s[i]?0:o.b[i]*P.v[i]*m*dt);for(const i of [0,1])o.u[i]=(o.u[i]+w[i])%TAU;
  for(const e of r.e.slice()){if(e.dead||e.T.boss||e.T.heavy||e.T.stop||e.evt||e.gh>0||e.po>0||flies(e)||e.k==='wedge'||!free(e))continue;
    for(const i of [0,1]){if(!w[i]||!on(r,e,i))continue;const a=e.a;X.turn(e,a+w[i]);
      for(const g of P.at[i]){const p=adiff(a,g),n=adiff(e.a,g);if(Math.abs(p)<1&&Math.abs(n)<1&&p*n<=0&&p!==n&&p!==0){fx({k:'ttgrind',x:e.x,y:e.y,a:g});G.hurt(r,e,e.max*P.hit,'dot');if(r.over)return;break;}}
      break;}}}};
D.EN.wedge={sides:4,cash:2,coin:3,no:1,nw:1,w:Infinity,cap:.1,n:'Wedge',hp:2.4,atk:1.3,spd:6,size:3,col:'#c8b6ff',max:2,area:'table',d:'The ring it stands on stops turning. Destroy it to start that ring again.'};
X.ACT.wedge=()=>{};
AE.add('table',{k:'seizer',n:'Seizer',at:.53,c:'#ff5d73',d:'Holds both rings. Destroy it to spin them fast.',won:'Rings released',end:'The Seizer let go',
  hold(r){r.op.sz=.3;},win(r){r.op.sz=0;r.op.ab=P.run*FL.pace();}});
{const f=OP.enter;OP.enter=(r,a)=>{f(r,a);r.op.tt=undefined;r.op.sz=0;};}
if(typeof module!=='undefined'&&module.exports)module.exports=P;
})(typeof window!=='undefined'?window:globalThis);
