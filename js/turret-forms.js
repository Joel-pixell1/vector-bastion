/* VECTOR BASTION - vormen van turrets, vanaf level 16. Laden na circuit.js en turrets-more.js. Alleen regels; het beeld staat in turrets-draw.js en turret-forms-draw.js.
   Een turret op zijn hoogste level kan nog een stap: een van twee vormen (q.fo = 1 of 2), met cash uit het gevecht. Wisselen kan door hem weg te halen en opnieuw te bouwen. Per soort onthoudt S.tf je laatste keuze, voor automatisch upgraden. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,TR=LK.TR,FL=LK.FL,D=LK.D,{fx,near}=OP.x;
const K=TR.F={lv:16,cost:160,gar:300,                                         /* cost = gewone kills, zoals in turrets.js; gar = in Garrison */
  gun1:{reach:1.4,dmg:1.5},gun2:{dmg:.85},frost1:{every:7,t:1.3},frost2:{more:.18},cash1:{burst:.007},cash2:{reach:1.45},
  mend1:{hot:.6},mend2:{at:.5,heal:.12,cd:25},arc1:{hits:3},arc2:{last:3.5},amp1:{reach:1.4},amp2:{boss:1.4}};
const FORM=TR.FORM={
 gun:[{n:'Long Barrel',d:'Reaches further, hits harder'},{n:'Twin Barrel',d:'Fires at two enemies at once'}],
 frost:[{n:'Deep Freeze',d:'Freezes all near it now and then'},{n:'Brittle',d:'Slowed enemies take more damage'}],
 cash:[{n:'Dynamo',d:'Kills near it charge Core Burst'},{n:'Wide Net',d:'Collects from much further away'}],
 mend:[{n:'Field Medic',d:'Also repairs with enemies close'},{n:'Lifeline',d:'Large repair below half health'}],
 arc:[{n:'Long Chain',d:'Jumps to three more enemies'},{n:'Overload',d:'The last enemy is hit much harder'}],
 amp:[{n:'Wide Field',d:'Works in a larger area'},{n:'Boss Focus',d:'Works at full strength on bosses'}]};
{const f=G.opens;G.opens=l=>{const o=f(l);if(l===K.lv)o.push({n:'Turret forms',d:'A turret at its highest level can take one of two forms. Tap it to choose.',i:'uw'});return o;};}
const kill=r=>D.EC*(1+r.wave*.06)*r.s.cash,round=v=>{const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(v))-1));return Math.ceil(v/p)*p;};
const spot=(r,i)=>TR.on(r)&&r.tu&&r.tu[i]||null;
/* prijs van een vorm op plek i, 0 = nu niet te kiezen */
TR.formCost=(r,i)=>{const q=spot(r,i);return !q||q.fo||G.S.lv<K.lv||q.l<TR.max(r)?0:round(kill(r)*(OP.is(r,'m','garrison')?K.gar:K.cost));};
TR.setForm=(r,i,v)=>{const c=TR.formCost(r,i);if(!c||(v!==1&&v!==2)||r.cash<c)return false;const q=r.tu[i],p=TR.at(r,i);r.cash-=c;q.pay=(q.pay||0)+c;q.fo=v;q.ft=0;const z=G.S.tf&&typeof G.S.tf==='object'?G.S.tf:(G.S.tf={});z[q.k]=v;fx({k:'tbuild',x:p.x,y:p.y,c:TR.KIND[q.k].c});return true;};
const RE={gun1:K.gun1,cash2:K.cash2,amp1:K.amp1};
{const f=TR.reach;TR.reach=(r,q)=>f(r,q)*(q.fo&&RE[q.k+q.fo]?RE[q.k+q.fo].reach:1);}
const ok=e=>!e.dead&&!(e.gh>0)&&!(e.po>0);
/* turrets.js: elk schot van een Gunner */
TR.shot=(r,q,p,R,b,d)=>{if(q.fo===1){G.hurt(r,b,d*K.gun1.dmg,'twr');return;}
  if(q.fo===2){let c=null,cd=R*R;for(const e of r.e){if(e===b||!ok(e)||e.d>r.s.range||e.late)continue;const v=(e.x-p.x)**2+(e.y-p.y)**2;if(v<cd){cd=v;c=e;}}G.hurt(r,b,d*(c?K.gun2.dmg:1),'twr');if(c&&!c.dead&&!r.over){fx({k:'tgun',x:p.x,y:p.y,x2:c.x,y2:c.y});G.hurt(r,c,d*K.gun2.dmg,'twr');}return;}
  G.hurt(r,b,d,'twr');};
{const f=TR.ACT.mend;TR.ACT.mend=(r,q,p,R,dt)=>{const h=r.hp;f(r,q,p,R,dt);if(q.fo===1&&q.hot&&r.hp>0&&r.hp<r.s.hp){const l=TR.K.mend.part;r.hp=Math.min(r.s.hp,r.hp+r.s.hp*l[Math.min(q.l,l.length)-1]*K.mend1.hot*dt);q.hot=0;q.on=1;}
  if(q.fo===2){q.ft=Math.max(0,(q.ft||0)-dt);if(q.ft<=0&&r.hp>0&&r.hp<r.s.hp*K.mend2.at){q.ft=K.mend2.cd;r.hp=Math.min(r.s.hp,r.hp+r.s.hp*K.mend2.heal);fx({k:'tform',x:p.x,y:p.y,x2:0,y2:0,r:0,c:TR.KIND.mend.c});}}};}
{const f=G.step;G.step=function(r,dt){f(r,dt);if(!r.tu||r.over||r.trial||G.run!==r)return;
  for(let i=0;i<r.tu.length;i++){const q=r.tu[i];if(!q||q.k!=='frost'||!q.fo||q.off>0)continue;const p=TR.at(r,i),R=TR.reach(r,q);
   if(q.fo===2){for(const e of r.e)if(ok(e)&&(e.sl>0||e.T.boss)&&near(p,e,R))e.tfB=r.t+.15;continue;}
   q.ft=Math.max(0,(q.ft||0)-dt);if(q.ft>0)continue;let n=0;for(const e of r.e)if(ok(e)&&!e.T.boss&&!e.T.heavy&&!e.evt&&near(p,e,R)){LK.WP.lib.freeze(r,e,K.frost1.t);n++;}if(n){q.ft=K.frost1.every;fx({k:'tform',x:p.x,y:p.y,x2:p.x,y2:p.y,r:R,c:TR.KIND.frost.c});}else q.ft=.3;}};}
{const f=OP.mul;OP.mul=(r,e)=>f(r,e)*(e.tfB>r.t?1+K.frost2.more:1);}
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(!r.tu||r.trial||r.over||r.cbT>0||!FL.open(r)||!(e.T.cash>0)||(r.cb||0)>=.999)return;
  for(let i=0;i<r.tu.length;i++){const q=r.tu[i];if(q&&q.k==='cash'&&q.fo===1&&!(q.off>0)&&near(TR.at(r,i),e,TR.reach(r,q))){r.cb=Math.min(.999,(r.cb||0)+K.cash1.burst*(e.k==='swarm'?.2:1));break;}}};}
{const f=G.snap;G.snap=r=>{const o=f(r);if(o.tu)r.tu.forEach((q,i)=>{if(q&&q.fo&&o.tu[i])o.tu[i][3]=q.fo;});return o;};}
{const f=G.resume;G.resume=o=>{const r=f(o);if(r&&r.tu&&Array.isArray(o.tu))r.tu.forEach((q,i)=>{const v=o.tu[i];if(q&&Array.isArray(v)&&(v[3]===1||v[3]===2))q.fo=v[3];});return r;};}
{const f=G.autoRun;G.autoRun=function(r){const z=G.S.tf;if(z&&TR.on(r)&&r.tu)for(let i=0;i<TR.n(r);i++){const c=TR.formCost(r,i);if(c&&z[r.tu[i].k]&&c<r.cash*.3){TR.setForm(r,i,z[r.tu[i].k]);break;}}return f(r);};}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
