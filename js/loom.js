/* VECTOR BASTION - speciale toren Loom: weeft vijanden aan elkaar. Laden na duelist.js. Alleen regels; beeld in loom-draw.js.
   Weven: om de beurt komt er een vijand bij het web, steeds dicht bij de vorige, zodat het een echt web aan een kant van de toren wordt. Valt er een, dan springt zijn draad meteen over. Het web krijgt gaandeweg het gevecht meer plaatsen.
   Delen: wat een van hen aan leven verliest, door wat dan ook, verliezen de anderen voor een deel ook. Dat wordt per stap aan hun leven gemeten, want de gewone schoten lopen niet via G.hurt. Gedeelde schade wordt niet nog eens gedeeld.
   Snijden: wie niet in het web zit en een draad kruist, wordt gesneden.
   Aantrekken: na een tijd trekken de draden strak en klapt de hele groep in een knoop op elkaar. Wie te zwaar is blijft staan en vangt de anderen op. Daarna begint het web opnieuw.
   Stand: r.op.lo = {l: [vijanden], t: tot de volgende draad, q: tot het aantrekken, k: seconden dat er getrokken wordt, x, y: de knoop, c: tot de volgende snee}. Elke verbonden vijand heeft e.lm = {h: leven na de vorige stap}. Gaat niet mee in de opslag: het web is er zo weer. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,X=LK.BT.x,{fx,free,adiff}=OP.x,TT=OP.TT;
const K=OP.TW.loom={gun:.78,n:6,grow:[30,3],share:.15,every:.3,reach:1.2,boss:.2,week:LK.PC.K.week+1,
  side:2.1,apart:7,cut:{every:.4,part:.16,w:1.6},pull:{every:6.5,min:3,t:.75,out:.5,part:.95,boss:.16,r:9,near:.5},
  wide:{n:4,share:.75},snare:{share:.65,slow:.35,tie:1.4},
  whip:{part:.3,every:.5,r:34},spin:{t:1.4,tick:.2,r:9,part:.5},grand:{every:4,n:18,side:1.5,part:.6}};      /* n = plaatsen aan het begin, grow = [waves per extra plaats, hoogstens zoveel]; share = deel dat ieder ander voelt bij n plaatsen; boss = een boss voelt daar zoveel van; side = zover opzij (radialen) reikt een web; apart = liever niet dichter op elkaar, dan blijft het een web; cut.part en pull.part = deel van de schade per seconde; pull.boss = per aangetrokken vijand op een boss; near = deel voor wie naast de knoop staat; snare.tie = seconden vast na het aantrekken */
const f=r=>r.op.f|0,num=K.num=r=>K.n+Math.min(K.grow[1],Math.floor((r.wave||0)/K.grow[0]))+(f(r)===1?K.wide.n:0),part=r=>K.share*K.n/num(r)*(f(r)===1?K.wide.share*(K.n+K.wide.n)/K.n:f(r)===2?K.snare.share:1);
const ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&!e.evt&&!e.late&&e.d<=r.s.range,dps=s=>s.dmg*(1+s.critC*(s.critD-1))*s.aspd;
/* het midden van het web, en de volgorde waarin de draden lopen: rond dat midden, dan kruisen ze elkaar niet */
const mid=K.mid=l=>{let x=0,y=0;for(const e of l){x+=e.x;y+=e.y;}return {x:x/l.length,y:y/l.length};};
K.loop=l=>{if(l.length<3)return l;const c=mid(l);return l.map(e=>[Math.atan2(e.y-c.y,e.x-c.x),e]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);};
OP.TRAIT.loom=[{n:'Loose Ends',d:'When a connected enemy falls, its thread whips the nearest enemy outside the web.'},{n:'Spindle',d:'After every slam the knot keeps spinning for a moment and grinds whoever is near it.'},{n:'Grand Weave',d:'Every fourth pull grabs the whole side of the field at once.'}];
const heavy=e=>e.T.boss||e.T.heavy||!free(e)||e.T.stop&&e.d<=e.T.stop+.5;
/* de draden reiken iets verder dan het bereik */
const far=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&!e.evt&&!e.late&&e.d<=r.s.range*K.reach;
const loose=w=>{for(const e of w.l)e.lm=null;w.l=[];w.k=0;};
function cut(r,w){const c=K.cut,l=K.loop(w.l),n=l.length;if(n<2)return;const d=dps(r.s)*c.part*c.every;let hit=0;
  for(const e of r.e.slice()){if(e.lm||!ok(r,e))continue;for(let i=0;i<(n>2?n:1);i++){const p=l[i],q=l[(i+1)%n],X=q.x-p.x,Y=q.y-p.y,L=X*X+Y*Y||1,u=Math.max(0,Math.min(1,((e.x-p.x)*X+(e.y-p.y)*Y)/L)),m=c.w+e.sz*.45;if((p.x+X*u-e.x)**2+(p.y+Y*u-e.y)**2<m*m){if(hit++<4)fx({k:'locut',x:e.x,y:e.y,a:Math.atan2(Y,X)});G.hurt(r,e,d,'twr');break;}}if(r.over)return;}}
function knot(r,w){const c=K.pull,l=w.l.filter(e=>!e.dead),n=l.length,d=dps(r.s)*c.every*c.part/3*(w.g?K.grand.part:1),x=w.x,y=w.y,big=w.g;loose(w);w.t=.6;w.q=c.every;w.g=0;fx({k:'loknot',x,y,n,big});if(OP.tr(r)>=2)w.sp={x,y,t:K.spin.t*(big?1.5:1),c:0};
  for(const e of r.e.slice()){if(!ok(r,e)||r.over)continue;const m=l.includes(e);if(!m&&Math.hypot(e.x-x,e.y-y)>c.r+e.sz*.5)continue;G.hurt(r,e,e.T.boss?m?d*c.boss*n*3:d*c.near:m?d:d*c.near,'twr');if(m&&!e.dead&&f(r)===2&&!heavy(e))LK.WP.lib.freeze(r,e,K.snare.tie);}}
OP.T.loom={id:'loom',n:'Loom',marks:6,c:'#c9a8ff',wk:K.week,d:'Its threads reach past your range and weave enemies together: when one loses health, the others do too. The threads cut whoever crosses them. Every few seconds they pull tight and slam the whole group together.',s:'Weaves enemies together',
 step(r,dt){const o=r.op,w=o.lo||(o.lo={l:[],t:0,q:K.pull.every,k:0,c:0});r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*(K.gun-1);
  /* verlies sinds de vorige stap, ook van wie net gesneuveld is */
  const loss=w.l.map(e=>Math.max(0,e.lm.h-Math.max(0,e.dead?0:e.hp)));let sum=0;for(const v of loss)sum+=v;if(w.wh>0)w.wh-=dt;if(w.sp){const q=w.sp,c=K.spin;q.t-=dt;if((q.c-=dt)<=0){q.c=c.tick;const d=dps(r.s)*c.part*c.tick;TT.disc(r,q.x,q.y,c.r,e=>G.hurt(r,e,d,'twr'));if(r.over)return;}if(q.t<=0)w.sp=null;}
  if(sum>0&&w.l.length>1){const p=part(r)*Math.min(1,num(r)/w.l.length);let sent=0;w.l.forEach((e,i)=>{if(e.dead||r.over)return;const d=(sum-loss[i])*p*(e.T.boss?K.boss:1);if(d>0){sent=1;G.hurt(r,e,d,'twr');}});if(r.over)return;
   if(sent&&!(w.p>0)){w.p=.3;let b=0;loss.forEach((v,i)=>{if(v>loss[b])b=i;});fx({k:'lopulse',x:w.l[b].x,y:w.l[b].y});}}
  w.p=Math.max(0,(w.p||0)-dt);
  /* wie valt geeft zijn draad door */
  let fell=null;w.l=w.l.filter(e=>{if(e.d<=r.s.range*K.reach*1.05&&!e.dead&&!(e.gh>0)&&!e.evt)return true;if(e.dead)fell=e;e.lm=null;return false;});if(fell){w.t=Math.min(w.t,.06);if(OP.tr(r)>=1&&!(w.wh>0)){let b=null,m=K.whip.r**2;for(const e of r.e){if(e.lm||!ok(r,e))continue;const q=(e.x-fell.x)**2+(e.y-fell.y)**2;if(q<m){m=q;b=e;}}if(b){w.wh=K.whip.every;fx({k:'lowhip',x:fell.x,y:fell.y,x2:b.x,y2:b.y});G.hurt(r,b,dps(r.s)*K.whip.part,'twr');if(r.over)return;}}}
  if(w.k>0){w.k-=dt;for(const e of w.l){if(heavy(e))continue;const k=Math.min(1,dt*(2+6*(1-w.k/K.pull.t))),x=e.x+(w.x-e.x)*k,y=e.y+(w.y-e.y)*k;e.d=Math.max(12,Math.hypot(x,y));X.turn(e,Math.atan2(y,x));}
   if(w.k<=0){if(w.l.length)knot(r,w);else loose(w);}}
  else{w.t-=dt;if(w.t<=0&&w.l.length<num(r)){const c=w.l.length?mid(w.l):null,A=c&&Math.atan2(c.y,c.x);let b=null,m=1e9;for(const e of r.e){if(e.lm||!far(r,e)||c&&!e.T.boss&&Math.abs(adiff(e.a,A))>K.side)continue;const v=e===r.tgt?-2:e.T.boss?-1:(c?e.d*.5+Math.hypot(e.x-c.x,e.y-c.y)*.5:e.d)+(e.k==='swarm'?14:0)+(w.l.some(o=>Math.hypot(o.x-e.x,o.y-e.y)<K.apart)?18:0);if(v<m){m=v;b=e;}}if(b){b.lm={h:b.hp};w.l.push(b);w.t=w.l.length<3?.12:K.every;fx({k:'lolink',x:b.x,y:b.y});}}
   if(w.l.length>=K.pull.min)w.q-=dt;if(w.q<=0&&w.l.length>=K.pull.min){if(OP.tr(r)>=3&&(w.pn=(w.pn||0)+1)%K.grand.every===0){w.g=1;const c=mid(w.l),A=Math.atan2(c.y,c.x);for(const e of r.e){if(w.l.length>=K.grand.n)break;if(e.lm||!far(r,e)||e.k==='swarm'||Math.abs(adiff(e.a,A))>K.grand.side)continue;e.lm={h:e.hp};w.l.push(e);}}const h=w.l.find(e=>e.T.boss)||w.l.find(heavy),c=h||mid(w.l),R=r.s.range*K.pull.out,d=Math.hypot(c.x,c.y)||1,k=h?1:Math.min(Math.max(1,R/d),r.s.range*.85/d);w.x=c.x*k;w.y=c.y*k;w.k=K.pull.t;}
   if((w.c-=dt)<=0){w.c=K.cut.every;cut(r,w);if(r.over)return;}}
  for(const e of w.l){e.lm.h=Math.max(0,e.hp);if(f(r)===2&&!e.T.boss)LK.WP.lib.slow(r,e,K.snare.slow);}}};
OP.FORM.loom=[{n:'Wide Web',d:'Connects four more enemies. Each feels a smaller part of the damage.'},{n:'Snare Web',d:'Connected enemies are slower, and stay tied up for a moment after every pull. They share less damage.'}];
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
