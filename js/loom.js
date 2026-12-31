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
/* ---------- DE SKILL TREE ---------- data; het scherm staat in tower-tree-ui.js, het beeld in loom-draw.js */
const tl=OP.tl,TK={lt:{reach:.04,n:1},ds:.06,sw:{n:2,side:1.9,dmg:.3},rz:{dmg:.1,w:.12},sh:{v:34,up:.1,part:.1,add:.015,r:3.2},sp:.03,tk:{r:.14,dmg:.05},cc:[.4,.25],ek:{t:2,add:.5,part:.025,max:4},wd:{at:.56,part:.05,add:.015,spin:.08},fr:{part:.07,r:30,every:.35},mw:.03};
K.tree=TK;
const node=(id,n,x,y,from,g,d,v,max=5)=>({id,n,x,y,from,g,d,v,max});
OP.TREE.loom={col:'#c9a8ff',size:[390,690],core:[195,42],g:'M12 2l9 5v10l-9 5-9-5V7zM3 7l18 10M21 7L3 17M12 2v20',note:'Every step changes what you see on the field. Reset is free.',nodes:[
 node('lt','Long Thread',75,140,[],'M3 21L21 3M15 3h6v6M3 15v6h6','Threads reach further past your range and the web holds more enemies.',l=>`+${l} places`),
 node('rz','Razor Thread',195,140,[],'M3 18L18 3l3 3L6 21zM9 9l6 6','Threads are wider and cut deeper. Cuts flash white.',l=>`+${l*10}% cut`),
 node('tk','Great Knot',315,140,[],'M12 8l4 4-4 4-4-4zM12 2v4M12 18v4M2 12h4M18 12h4','The slam reaches further and hits harder. Each level widens the shock ring.',l=>`+${l*14}% reach`),
 node('ds','Double Strand',75,255,['lt'],'M6 3c12 6 0 12 12 18M18 3C6 9 18 15 6 21','Threads are spun double. Connected enemies share more damage, seen as light running along the web.',l=>`+${l*6}% shared`),
 node('sh','Shuttle',195,255,['rz'],'M2 12l7-5 13 5-13 5zM9 9v6','A shuttle runs around the web and strikes whatever it passes. From level 3 there are two.',l=>`${Math.round((TK.sh.part+TK.sh.add*(l-1))*100)}% strike`),
 node('cc','Cocoon',315,255,['tk'],'M12 2c7 4 7 16 0 20C5 18 5 6 12 2zM6 8l12 5M6 14l12-6','Small enemies that survive a slam stay wrapped up and cannot move.',l=>`${(TK.cc[0]+TK.cc[1]*l).toFixed(2)} s`),
 node('sw','Second Web',75,370,['ds'],'M2 8l5-5 5 5-5 5zM12 16l5-5 5 5-5 5zM9 10l6 4','Weaves a second web on the other side of the field. It shares and slams on its own.',l=>`${TK.sw.n+l} places`),
 node('sp','Taut Spokes',195,370,['sh'],'M12 12L3 4M12 12l9-8M12 12v10M12 9a3 3 0 110 6 3 3 0 010-6','The threads from your tower to the web cut everything that crosses them.',l=>`${l*3}% per cut`),
 node('ek','Echo Web',315,370,['cc'],'M12 2v20M2 12h20M5 5l14 14M19 5L5 19M12 6l6 6-6 6-6-6z','Each slam leaves a web on the ground that slows and wears down enemies.',l=>`${(TK.ek.t+TK.ek.add*(l-1)).toFixed(1)} s`),
 node('wd','Ward Ring',135,485,['sw','sp'],'M12 3l8 5v8l-8 5-8-5V8zM12 1v4M20 6l-3 2M4 6l3 2','Fixed threads turn around your tower. Crossing one cuts and slows. Each level spins another side.',l=>`${l+1} of 6 sides`),
 node('fr','Fraying',255,485,['sp','ek'],'M12 12L4 6M12 12l8-7M12 12l7 8M12 12l-8 7M12 12V3','When a connected enemy falls, its threads snap loose and strike enemies nearby.',l=>`${l} threads`),
 node('mw','Master Weave',195,595,['wd','fr'],'M3 7h18M3 12h18M3 17h18M7 3v18M12 3v18M17 3v18','All thread damage grows without end. The web is woven tighter and the tower gains rings.',l=>`+${l*3}%`,999)]};
const f=r=>r.op.f|0,num=K.num=r=>K.n+Math.min(K.grow[1],Math.floor((r.wave||0)/K.grow[0]))+(f(r)===1?K.wide.n:0)+tl(r,'lt')*TK.lt.n,part=r=>K.share*K.n/num(r)*(f(r)===1?K.wide.share*(K.n+K.wide.n)/K.n:f(r)===2?K.snare.share:1)*(1+TK.ds*tl(r,'ds'));
const reach=r=>K.reach+TK.lt.reach*tl(r,'lt'),power=r=>1+TK.mw*tl(r,'mw');
const ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&!e.evt&&!e.late&&e.d<=r.s.range,dps=s=>s.dmg*(1+s.critC*(s.critD-1))*s.aspd;
/* het midden van het web, en de volgorde waarin de draden lopen: rond dat midden, dan kruisen ze elkaar niet */
const mid=K.mid=l=>{let x=0,y=0;for(const e of l){x+=e.x;y+=e.y;}return {x:x/l.length,y:y/l.length};};
K.loop=l=>{if(l.length<3)return l;const c=mid(l);return l.map(e=>[Math.atan2(e.y-c.y,e.x-c.x),e]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);};
OP.TRAIT.loom=[{n:'Loose Ends',d:'When a connected enemy falls, its thread whips the nearest enemy outside the web.'},{n:'Spindle',d:'After every slam the knot keeps spinning for a moment and grinds whoever is near it.'},{n:'Grand Weave',d:'Every fourth pull grabs the whole side of the field at once.'}];
const heavy=e=>e.T.boss||e.T.heavy||!free(e)||e.T.stop&&e.d<=e.T.stop+.5;
/* de draden reiken iets verder dan het bereik */
const far=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&!e.evt&&!e.late&&e.d<=r.s.range*reach(r);
const loose=w=>{for(const e of w.l)e.lm=null;w.l=[];w.k=0;};
/* zit (x,y) op het lijnstuk p-q, met speling m */
const near=(e,px,py,qx,qy,m)=>{const X=qx-px,Y=qy-py,L=X*X+Y*Y||1,u=Math.max(0,Math.min(1,((e.x-px)*X+(e.y-py)*Y)/L));return (px+X*u-e.x)**2+(py+Y*u-e.y)**2<m*m;};
function cut(r,w){const c=K.cut,l=K.loop(w.l),n=l.length,z=tl(r,'rz'),sp=tl(r,'sp');if(n<1)return;const d=dps(r.s)*c.part*c.every*(1+TK.rz.dmg*z)*power(r),ds=dps(r.s)*TK.sp*sp*c.every*power(r)*2;let hit=0,hs=0;
  for(const e of r.e.slice()){if(e.lm||!ok(r,e))continue;let got=0;if(n>1)for(let i=0;i<(n>2?n:1);i++){const p=l[i],q=l[(i+1)%n];if(near(e,p.x,p.y,q.x,q.y,c.w+TK.rz.w*z+e.sz*.45)){got=1;if(hit++<4)fx({k:'locut',x:e.x,y:e.y,a:Math.atan2(q.y-p.y,q.x-p.x),z});G.hurt(r,e,d,'twr');break;}}
    if(!got&&sp&&!e.dead&&!r.over)for(const p of l)if(near(e,0,0,p.x,p.y,c.w+e.sz*.45)){if(hs++<4)fx({k:'locut',x:e.x,y:e.y,a:Math.atan2(p.y,p.x),z});G.hurt(r,e,ds,'twr');break;}if(r.over)return;}}
/* de spoel die over de draden loopt: s = afgelegde weg */
function shuttle(r,w,dt){const lvl=tl(r,'sh'),l=K.loop(w.l),n=l.length;if(!lvl||n<2){w.sa=null;return;}const c=TK.sh;const seg=[];let T=0;for(let i=0;i<n;i++){const p=l[i],q=l[(i+1)%n],L=Math.hypot(q.x-p.x,q.y-p.y);seg.push([p,q,L]);T+=L;}if(!T)return;
  w.s=((w.s||0)+c.v*(1+c.up*lvl)*dt)%T;const at=[];for(let k=0;k<(lvl>=3?2:1);k++){let s=(w.s+k*T/2)%T;for(const [p,q,L] of seg){if(s<=L){const u=L?s/L:0;at.push({x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u,a:Math.atan2(q.y-p.y,q.x-p.x)});break;}s-=L;}}w.sa=at;
  const d=dps(r.s)*(c.part+c.add*(lvl-1))*power(r),now=r.t;for(const e of r.e.slice()){if(!ok(r,e)||e.lsh>now)continue;for(const a of at)if((e.x-a.x)**2+(e.y-a.y)**2<(c.r+e.sz*.5)**2){e.lsh=now+.6;fx({k:'locut',x:e.x,y:e.y,a:a.a+1.57,z:3});G.hurt(r,e,d,'twr');break;}if(r.over)return;}}
function knot(r,w,o){const c=K.pull,l=w.l.filter(e=>!e.dead),n=l.length,tk=tl(r,'tk'),R=c.r*(1+TK.tk.r*tk),d=dps(r.s)*c.every*c.part/3*(w.g?K.grand.part:1)*(1+TK.tk.dmg*tk)*power(r)*(w.two?TK.sw.dmg:1),x=w.x,y=w.y,big=w.g;loose(w);w.t=.6;w.q=c.every*(w.two?1.3:1);w.g=0;fx({k:'loknot',x,y,n,big,R,tk});if(OP.tr(r)>=2&&!w.two)o.sp={x,y,t:K.spin.t*(big?1.5:1),c:0};
  const ek=tl(r,'ek');if(ek){const q=o.ek||(o.ek=[]);const t=TK.ek.t+TK.ek.add*(ek-1);q.push({x,y,t,T:t,r:R+ek*.8,c:0,a:Math.atan2(y,x)});if(q.length>TK.ek.max)q.shift();}
  const cc=tl(r,'cc');for(const e of r.e.slice()){if(!ok(r,e)||r.over)continue;const m=l.includes(e);if(!m&&Math.hypot(e.x-x,e.y-y)>R+e.sz*.5)continue;G.hurt(r,e,e.T.boss?m?d*c.boss*n*3:d*c.near:m?d:d*c.near,'twr');
    if(e.dead||heavy(e))continue;let t=m&&f(r)===2?K.snare.tie:0;if(cc){const ct=TK.cc[0]+TK.cc[1]*cc;e.lcc=r.t+ct;t=Math.max(t,ct);}if(t)LK.WP.lib.freeze(r,e,t);}}
/* een web: delen, doorgeven, aantrekken, nieuwe draden en snijden. o = de hele stand, w = dit web */
function web(r,dt,o,w){const two=w.two,max=two?TK.sw.n+tl(r,'sw'):num(r),R=reach(r);
  /* verlies sinds de vorige stap, ook van wie net gesneuveld is */
  const loss=w.l.map(e=>Math.max(0,e.lm.h-Math.max(0,e.dead?0:e.hp)));let sum=0;for(const v of loss)sum+=v;if(w.wh>0)w.wh-=dt;if(w.fw>0)w.fw-=dt;
  if(sum>0&&w.l.length>1){const p=part(r)*Math.min(1,num(r)/w.l.length)*(two?TK.sw.dmg:1);let sent=0;w.l.forEach((e,i)=>{if(e.dead||r.over)return;const d=(sum-loss[i])*p*(e.T.boss?K.boss:1);if(d>0){sent=1;G.hurt(r,e,d,'twr');}});if(r.over)return;
   if(sent&&!(w.p>0)){w.p=.3;let b=0;loss.forEach((v,i)=>{if(v>loss[b])b=i;});w.from=w.l[b];fx({k:'lopulse',x:w.l[b].x,y:w.l[b].y});}}
  w.p=Math.max(0,(w.p||0)-dt);
  /* wie valt geeft zijn draad door */
  let fell=null;w.l=w.l.filter(e=>{if(e.d<=r.s.range*R*1.05&&!e.dead&&!(e.gh>0)&&!e.evt)return true;if(e.dead)fell=e;e.lm=null;return false;});
  if(fell){w.t=Math.min(w.t,.06);if(OP.tr(r)>=1&&!(w.wh>0)){let b=null,m=K.whip.r**2;for(const e of r.e){if(e.lm||!ok(r,e))continue;const q=(e.x-fell.x)**2+(e.y-fell.y)**2;if(q<m){m=q;b=e;}}if(b){w.wh=K.whip.every;fx({k:'lowhip',x:fell.x,y:fell.y,x2:b.x,y2:b.y});G.hurt(r,b,dps(r.s)*K.whip.part,'twr');if(r.over)return;}}
    const fr=tl(r,'fr');if(fr&&!(w.fw>0)){const c=TK.fr,l=r.e.filter(e=>!e.lm&&ok(r,e)&&(e.x-fell.x)**2+(e.y-fell.y)**2<c.r**2).sort((a,b)=>(a.x-fell.x)**2+(a.y-fell.y)**2-(b.x-fell.x)**2-(b.y-fell.y)**2).slice(0,fr);if(l.length){w.fw=c.every;fx({k:'lofray',x:fell.x,y:fell.y,p:l.map(e=>[e.x,e.y])});for(const e of l){G.hurt(r,e,dps(r.s)*c.part*power(r),'twr');if(r.over)return;}}}}
  if(w.k>0){w.k-=dt;for(const e of w.l){if(heavy(e))continue;const k=Math.min(1,dt*(2+6*(1-w.k/K.pull.t))),x=e.x+(w.x-e.x)*k,y=e.y+(w.y-e.y)*k;e.d=Math.max(12,Math.hypot(x,y));X.turn(e,Math.atan2(y,x));}
   if(w.k<=0){if(w.l.length)knot(r,w,o);else loose(w);}}
  else{w.t-=dt;if(w.t<=0&&w.l.length<max){const c=w.l.length?mid(w.l):null,A=c&&Math.atan2(c.y,c.x),o1=two&&o.l.length?mid(o.l):null,A1=o1&&Math.atan2(o1.y,o1.x);let b=null,m=1e9;for(const e of r.e){if(e.lm||!far(r,e)||c&&!e.T.boss&&Math.abs(adiff(e.a,A))>K.side)continue;if(two&&(e.T.boss||o1&&Math.abs(adiff(e.a,A1))<TK.sw.side))continue;const v=!two&&e===r.tgt?-2:e.T.boss?-1:(c?e.d*.5+Math.hypot(e.x-c.x,e.y-c.y)*.5:e.d)+(e.k==='swarm'?14:0)+(w.l.some(q=>Math.hypot(q.x-e.x,q.y-e.y)<K.apart)?18:0);if(v<m){m=v;b=e;}}if(b){b.lm={h:b.hp};w.l.push(b);w.t=w.l.length<3?.12:K.every;fx({k:'lolink',x:b.x,y:b.y});}}
   const min=two?2:K.pull.min;if(w.l.length>=min)w.q-=dt;if(w.q<=0&&w.l.length>=min){if(!two&&OP.tr(r)>=3&&(w.pn=(w.pn||0)+1)%K.grand.every===0){w.g=1;const c=mid(w.l),A=Math.atan2(c.y,c.x);for(const e of r.e){if(w.l.length>=K.grand.n)break;if(e.lm||!far(r,e)||e.k==='swarm'||Math.abs(adiff(e.a,A))>K.grand.side)continue;e.lm={h:e.hp};w.l.push(e);}}const h=w.l.find(e=>e.T.boss)||w.l.find(heavy),c=h||mid(w.l),Q=r.s.range*K.pull.out,d=Math.hypot(c.x,c.y)||1,k=h?1:Math.min(Math.max(1,Q/d),r.s.range*.85/d);w.x=c.x*k;w.y=c.y*k;w.k=K.pull.t;}
   if((w.c-=dt)<=0){w.c=K.cut.every;cut(r,w);if(r.over)return;}shuttle(r,w,dt);if(r.over)return;}
  for(const e of w.l){e.lm.h=Math.max(0,e.hp);if(f(r)===2&&!e.T.boss)LK.WP.lib.slow(r,e,K.snare.slow);}}
/* de vaste ring om de toren: elke vijand wordt er een keer door gesneden en even geremd */
function ward(r,dt,o){const l=tl(r,'wd');if(!l)return;const c=TK.wd,R=r.s.range*c.at;o.wa=((o.wa||0)+c.spin*dt)%(Math.PI*2);const d=dps(r.s)*(c.part+c.add*(l-1))*power(r);
  for(const e of r.e.slice()){if(e.lwd||!ok(r,e)||Math.abs(e.d-R)>2+e.sz*.5)continue;const a=((e.a-o.wa)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);if(Math.floor(a/(Math.PI/3))>l)continue;e.lwd=1;fx({k:'locut',x:e.x,y:e.y,a:e.a+1.57,z:2});if(!heavy(e))LK.WP.lib.slow(r,e,1);G.hurt(r,e,d,'twr');if(r.over)return;}}
function echoes(r,dt,o){const q=o.ek;if(!q||!q.length)return;const l=tl(r,'ek'),d=dps(r.s)*TK.ek.part*l*power(r)*.25;for(let i=q.length-1;i>=0;i--){const w=q[i];w.t-=dt;if(w.t<=0){q.splice(i,1);continue;}if((w.c-=dt)<=0){w.c=.25;TT.disc(r,w.x,w.y,w.r,e=>{if(!heavy(e))LK.WP.lib.slow(r,e,.3);G.hurt(r,e,d,'twr');});if(r.over)return;}}}
const fresh=two=>({l:[],t:0,q:K.pull.every,k:0,c:0,two});
OP.T.loom={id:'loom',n:'Loom',marks:6,c:'#c9a8ff',wk:K.week,d:'Its threads reach past your range and weave enemies together: when one loses health, the others do too. The threads cut whoever crosses them. Every few seconds they pull tight and slam the whole group together.',s:'Weaves enemies together',
 step(r,dt){const o=r.op,w=o.lo||(o.lo=fresh());r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*(K.gun-1);
  if(w.sp){const q=w.sp,c=K.spin;q.t-=dt;if((q.c-=dt)<=0){q.c=c.tick;const d=dps(r.s)*c.part*c.tick;TT.disc(r,q.x,q.y,c.r,e=>G.hurt(r,e,d,'twr'));if(r.over)return;}if(q.t<=0)w.sp=null;}
  web(r,dt,w,w);if(r.over)return;
  if(tl(r,'sw')){web(r,dt,w,w.b||(w.b=fresh(1)));if(r.over)return;}else if(w.b){loose(w.b);w.b=null;}
  ward(r,dt,w);if(r.over)return;echoes(r,dt,w);}};
OP.FORM.loom=[{n:'Wide Web',d:'Connects four more enemies. Each feels a smaller part of the damage.'},{n:'Snare Web',d:'Connected enemies are slower, and stay tied up for a moment after every pull. They share less damage.'}];
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
