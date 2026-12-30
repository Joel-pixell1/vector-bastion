/* Vector Bastion — combines: twee wapens smelten samen tot één nieuw wapen. Laden na weapon-cards.js.
   Alle 55 paren. Het basiswapen vecht door zoals altijd; de combine voegt daar een eigen aanval aan toe
   met de tegels (u.D, u.R, u.N, ...) en de skill tree van het tweede wapen. Elke gekochte knoop daarvan maakt die aanval 5% sterker (u.pw).
   Stand van de combine: w.f, verdwijnt met het gevecht. Niets hiervan wordt opgeslagen. */
(function(){
const WP=LK.WP,G=LK.G,TAU=Math.PI*2,{fx,hit,best,nearest,area,around,freeze,slow,patch,every,rndE,onLine,open,near,drag,charge}=WP.lib;
const F=(base,met,n,col,d,x)=>{const key=WP.fuseKey(base,met);WP.FUSE[key]=Object.assign({key,base,met,n,col,d,m:1},x);};
/* m = afstelling van de schade van de eigen aanval */
F('drone','tesla','Storm Swarm','#b79bff','Every drone carries a coil. Their shots jump from enemy to enemy, and the core sends lightning through the whole swarm.');
F('drone','inferno','Phoenix Wing','#ff9a4a','Drones draw trails of fire. Every 8 seconds a phoenix flies out of the core and burns everything on its way.');
F('drone','prism','Mirror Swarm','#ff8ae6','The core sends a laser to every drone. The drone bends it onto its target, hotter the longer it holds.');
F('drone','cryo','Frost Wing','#a4f0ff','Every drone shot adds frost to an enemy. At 6 layers it freezes solid and the ice bursts.');
F('drone','mortar','Air Strike','#e6e07a','Drones mark their targets from above. A shell lands on every mark one second later.',{m:1.2});
F('inferno','tesla','Plasma Storm','#c07bff','The flame turns to plasma. Lightning keeps jumping between all burning enemies.',{hot:['#f6eaff','#b06bff','#5a3cff']});
F('prism','tesla','Ion Beam','#d58cff','The laser charges its target. Fully charged, it discharges as lightning into the enemies around it.',{m:1.5});
F('cryo','tesla','Superconductor','#a9c4ff','Every ice surge leaves a conductor on the ground. Lightning runs through all of them and hits frozen enemies twice as hard.',{m:3});
F('mortar','tesla','Thunder Battery','#e0c8ff','Lightning strikes where a shell lands and leaves a dome that shocks everything inside.');
F('inferno','prism','Solar Forge','#ffb86b','A small sun circles the tower. It burns enemies near it and aims its rays at everything that is on fire.');
F('inferno','cryo','Frostfire','#ffc9a0','A flame and an ice stream turn around the tower. Enemies touched by both explode from thermal shock.',{set:v=>{v.ring=v.ring||1;v.spin=1;v.twin=0;}});
F('mortar','inferno','Meteor Battery','#ff9d3c','Burning meteors fall between the shells. Their molten pools flow together and grow.');
F('cryo','prism','Aurora','#a8ffe6','Frozen enemies turn into prisms. They split the light of the core into rays that hit the enemies around them.',{m:2.4});
F('mortar','prism','Orbital Strike','#ffb0e0','A laser from orbit comes down and follows the enemies across the field.');
F('mortar','cryo','Whiteout','#cfeeff','A snow vortex pulls enemies together, then collapses and freezes them.');
const wet=v=>{v.splash=Math.max(1,v.splash||0);};
F('venom','drone','Hornet Nest','#8dff7a','Hornets hatch from every pool. They hunt infected enemies and sting a new layer into them.',{set:wet});
F('venom','tesla','Galvanic Swamp','#d0c4ff','The pools are charged. Lightning keeps running between them and strikes every infected enemy on its way.',{set:wet,m:1.2});
F('venom','inferno','Volatile Fumes','#ffc93c','The core sets a pool on fire. It burns in green flames, lights every pool it touches and explodes.',{set:wet});
F('venom','prism','Acid Ray','#f6a0ff','A laser looks for the sickest enemy. It splits into one more ray for every layer of poison.',{set:wet,m:1.4});
F('venom','cryo','Frozen Blight','#a6ffd8','Pools freeze solid, hold everything inside and then burst into ice needles.',{set:wet});
F('venom','mortar','Blight Battery','#ffe45c','Heavy venom shells land far away and break open into a ring of puddles.',{set:wet});
F('magnet','tesla','Dynamo','#a68cff','Every collision winds up the coil. When it is full, a ring of lightning rolls out over the field.',{m:1.6});
F('magnet','inferno','Solar Flare','#ff9270','Loops of fire follow the field of the core. They leave on one side of the tower and come back on the other.');
F('magnet','prism','Bent Light','#d77dff','The field bends the laser. One beam curves from enemy to enemy and burns all of them at once.');
F('magnet','cryo','Ice Breaker','#8fc4ff','Every collision freezes into a block of ice. The field shoots the block through the next group.');
F('magnet','venom','Ferrofluid','#a4d86a','Collisions spill a black, magnetic venom. The pools crawl together and stab at everything above them.',{m:1.7});
F('magnet','mortar','Coil Battery','#ffc27d','Shells hang in a magnetic ring around the tower. When the ring is full, they all fire straight through the field.',{m:1.2});
F('drone','magnet','Round-Up','#7fe0d8','The pack drives its prey together. Every enemy that a drone hunts gets a pole, and they all collide.',{m:1.2});
F('hydra','tesla','Electric Eel','#8fb8ff','Current runs through the body from head to tail. Every link it passes strikes the nearest enemy.',{m:1.8});
F('hydra','inferno','Fire Drake','#ff9468','The snake breathes fire. A cone of flames sweeps along with its head.',{m:1.8});
F('hydra','prism','Basilisk','#c98cff','Its gaze is a beam of light. An enemy that is looked at for too long turns to glass and shatters.',{m:2.3});
F('hydra','cryo','Frost Wyrm','#8fe4f4','Wherever it crawls, a ridge of ice rises behind it. Enemies that cross the ridge freeze.',{m:1.5});
F('hydra','venom','Cobra','#9be85c','The hood opens and a fan of venom flies out. It leaves pools across the whole row.',{m:2.6});
F('hydra','mortar','Siege Serpent','#f0cf6a','Every third link carries a mortar. The whole body fires at once.',{m:2});
F('hydra','magnet','Iron Maw','#6fb4ff','The jaws are a magnet. Prey is dragged toward the head, and when the poles close it all collides.',{m:2.3});
F('drone','hydra','Sky Serpent','#5ff0c0','A serpent of light flies with the pack. It is one link longer for every drone and swoops straight through the field.');
F('ironwood','tesla','Living Wire','#a9b4ff','The roots carry current. Every squeeze sends a shock into the prey, and it jumps on to the enemies nearby.',{m:1});
F('ironwood','inferno','Wildfire','#ff8f4a','The splinters glow. An enemy burns for as long as there is one stuck in it, and sparks light up its neighbors.',{m:.75});
F('ironwood','prism','Crystal Grove','#f09cff','The leaves turn to crystal. Beams from the crown burn the enemies with the most splinters.',{m:1});
F('ironwood','cryo','Winter Oak','#b4f0ff','Frost creeps along the roots. Enemies near them slow down, and prey in the grip freezes solid.',{m:1});
F('ironwood','venom','Nightshade','#b8e04a','Dark flowers open on the roots. They burst when an enemy comes near and leave a cloud of poison.',{m:1});
F('ironwood','mortar','Siege Oak','#e8c25a','The crown fires heavy acorns. Where one lands, a ring of spikes comes out of the ground.',{m:1});
F('ironwood','drone','Winged Seeds','#7df0a0','Spinning seeds leave the crown. They drill into an enemy, and fly on to the next one when it falls.',{m:1});
F('ironwood','magnet','Lodestone','#93a8ff','Prey in the grip turns magnetic. Everything around it is dragged in and collides.',{m:1});
F('ironwood','hydra','Serpent Roots','#5fe0b0','Every root ends in a head with jaws. The roots bite while they search and while they squeeze.',{m:1});

F('constel','tesla','Thunder Sky','#b9b0ff','Glowing stars are charged. Lightning keeps running from star to star and strikes the enemies around them.',{m:1});
F('constel','inferno','Starfire','#ffa45c','Every figure that closes leaves its outline behind in fire. The burning figure turns and grows.',{m:1});
F('constel','prism','Celestial Lens','#f3a6ff','Every figure that closes is a lens. A beam from the core goes through it and fans out behind it.',{m:1});
F('constel','cryo','Snow Crystal','#a9ecff','A snow crystal grows where a figure closes. It slows everything it touches, then it shatters and freezes.',{m:1});
F('constel','venom','Dark Nebula','#b2e86a','Figures that close leave a poisonous nebula. It drifts after the enemies, and clouds that meet become one.',{m:1});
F('constel','mortar','Falling Sky','#f2cf7a','Every star of a closing figure calls down a shell on its own corner.',{m:1});
F('constel','drone','Comet Wing','#8ff0d0','Every star that lights up launches a comet. It dives through one enemy after another and burns out.',{m:4});
F('constel','magnet','Gravity Well','#9db0ff','Figures close as a plus or a minus. Two opposite ones pull everything between them together, and it all collides.',{m:1});
F('constel','hydra','Draco','#7cf0d6','A dragon of stars hunts through the field. Every figure that closes gives it another star.',{m:1});
F('constel','ironwood','World Tree','#b6f0a0','Branches of light shoot out of a closing figure. They hold the enemies around it and pull them in.',{m:1});

const S=WP.FS={},H=WP.FH={},E=WP.FE={};
/* treffer van de combine, met de kritieke kans en kracht van het tweede wapen */
const Z=(r,e,m)=>{const u=r.s.w2;if(u.id==='tesla')charge(r,e);return hit(r,e,u.D*m*u.pw*r.s.fuse.m*(r.s.fuse.lm||1),u);};WP.lib.Z=Z;
const live=(r,R)=>r.e.filter(e=>open(e)&&e.d<=(R||r.s.range));
const dense=(r,R,q)=>best(r,R,e=>{let n=0;for(const o of r.e)if((o.x-e.x)**2+(o.y-e.y)**2<q*q)n++;return n-e.d*.01;});
const tick=(f,k,s,dt)=>{f[k]=(f[k]||0)-dt;if(f[k]>0)return false;f[k]=Math.max(0,f[k]+s);return true;};
const seg=(k,p,l,cap)=>fx({k,p,l,cap,s:G.rnd()*99});

/* ---------- DRONE SWARM ---------- */
H['drone+tesla']=(r,e,d,q)=>{const u=r.s.w2,seen=new Set([e.id]),p=[q.x,q.y,e.x,e.y];let c=e;for(let i=0;i<u.N;i++){const n=around(r,c.x,c.y,u.J*.7,1,o=>seen.has(o.id))[0];if(!n)break;seen.add(n.id);p.push(c.x,c.y,n.x,n.y);charge(r,n);if(u.static)slow(r,n,2);hit(r,n,d*.5*u.pw*r.s.fuse.m*(r.s.fuse.lm||1));c=n;}seg('arc',p,.16,14);};
/* het web: de kern jaagt een bliksem door alle drones; alles wat de draden raken krijgt schade */
S['drone+tesla']=(r,w,u,dt)=>{w.wb=(w.wb===undefined?1:w.wb)-dt;if(w.web>0){w.web-=dt;const p=w.wp=[0,0];for(const q of w.wq)if(!q.off)p.push(q.x,q.y);if(p.length>2)p.push(p[2],p[3]);}if(w.wb>0)return;const l=w.d.filter(q=>!(q.off>0));if(!l.length||!nearest(r,r.s.range)){w.wb=0;return;}
  w.wb=u.R;w.wn=(w.wn||0)+1;w.web=.45;w.ws=G.rnd()*99;const o=w.wq=l.slice().sort((a,b)=>Math.atan2(a.y,a.x)-Math.atan2(b.y,b.x)),p=w.wp=[0,0];for(const q of o)p.push(q.x,q.y);p.push(o[0].x,o[0].y);
  const m=(u.over&&w.wn%4===0?1.5+.5*u.over:1)*(1+.1*Math.min(10,l.length)),done=new Set();for(let i=0;i<p.length-2;i+=2)onLine(r,p[i],p[i+1],p[i+2],p[i+3],5,e=>{if(done.has(e))return;done.add(e);if(u.static)slow(r,e,2);Z(r,e,m);});};
S['drone+inferno']=(r,w,u,dt,f)=>{f.tr=f.tr||[];for(const q of f.tr)q.t-=dt;f.tr=f.tr.filter(q=>q.t>0);
  for(const q of w.d){if(q.off>0||!q.e)continue;if(q.lx===undefined||(q.x-q.lx)**2+(q.y-q.ly)**2>9){q.lx=q.x;q.ly=q.y;if(f.tr.length<220)f.tr.push({x:q.x,y:q.y,t:1.3,id:G.rnd()*99});}}
  if(tick(f,'k',.25,dt)){const s=new Set();for(const q of f.tr)area(r,q.x,q.y,2.5,e=>s.add(e));for(const e of s){e.brn=Math.max(e.brn||0,u.B*.5);e.fxb=1;Z(r,e,.22);}}
  every(r,f,'pc',8,dt,()=>{const e=dense(r,r.s.range,16);f.ph={a:e.a,d:0,h:new Set(),k:0};});
  if(f.ph){const p=f.ph;p.d+=38*dt;p.x=Math.cos(p.a)*p.d;p.y=Math.sin(p.a)*p.d;area(r,p.x,p.y,11,e=>{if(p.h.has(e.id))return;p.h.add(e.id);Z(r,e,4);});if((p.k-=dt)<=0){p.k=.22;patch(r,'fire',p.x,p.y,8,3,.3);}if(p.d>r.s.range*1.15)f.ph=null;}};
S['drone+prism']=(r,w,u,dt,f)=>{const go=tick(f,'k',.25,dt);for(const q of w.d){const e=q.off>0?null:q.e;if(e!==q.me){q.me=e;q.mh=0;}q.lit=0;if(!e||!open(e)||(e.x-q.x)**2+(e.y-q.y)**2>30*30)continue;q.lit=1;q.mh=Math.min(1,q.mh+dt/u.H);if(go)Z(r,e,.25*.45*(1+(u.F-1)*q.mh));}};
H['cryo+drone']=(r,e)=>{const u=r.s.w2;if(e.dead)return;e.fs=(e.fs||0)+1;slow(r,e,1.2);if(e.fs>=6){e.fs=0;freeze(r,e,u.F,1);fx({k:'ice',x:e.x,y:e.y,r:u.S*.8,l:.55,cap:10});fx({k:'shatter',x:e.x,y:e.y,l:.45,cap:10,s:e.x});area(r,e.x,e.y,u.S*.8,o=>{Z(r,o,1.2);if(o!==e)o.fs=(o.fs||0)+1;});}};
S['drone+mortar']=(r,w,u,dt,f)=>{f.mk=f.mk||[];if(tick(f,'t',u.R*.6,dt)){const s=new Set();for(const q of w.d)if(q.e&&open(q.e)&&s.size<u.N+2&&!s.has(q.e)){s.add(q.e);f.mk.push({e:q.e,q,x:q.e.x,y:q.e.y,t:0});}if(!s.size)f.t=0;}
  for(const m of f.mk){if(open(m.e)){m.x=m.e.x;m.y=m.e.y;}m.t+=dt;if(m.t>=1){fx({k:'blast',x:m.x,y:m.y,r:u.S,l:.5,cap:14});area(r,m.x,m.y,u.S,e=>{Z(r,e,1.3);});if(u.napalm)patch(r,'fire',m.x,m.y,u.S*.8,3,.2);}}f.mk=f.mk.filter(m=>m.t<1);};

/* ---------- TESLA COIL ---------- */
S['inferno+tesla']=(r,w,u,dt,f)=>{if(!tick(f,'k',.4,dt))return;const l=r.e.filter(e=>open(e)&&e.brn>0).sort((a,b)=>a.a-b.a).slice(0,30);if(!l.length)return;const p=[],J=(u.J*1.7)**2;
  for(let i=0;i<l.length;i++){const e=l[i];let b=null,bn=J;for(let j=1;j<=4&&j<l.length;j++){const o=l[(i+j)%l.length],d=(o.x-e.x)**2+(o.y-e.y)**2;if(d<bn){bn=d;b=o;}}if(b)p.push(e.x,e.y,b.x,b.y);if(u.static)slow(r,e,1);Z(r,e,1.2);}
  const n=l[Math.floor(G.rnd()*l.length)];p.push(0,0,n.x,n.y);seg('arc',p,.3,3);};
S['prism+tesla']=(r,w,u,dt)=>{for(const b of w.b){b.c=(b.c||0)+dt*(1+b.h)/1.6;if(b.c<1||!open(b.e))continue;b.c=0;const seen=new Set([b.e.id]),p=[],q=[b.e];let left=u.N+2;Z(r,b.e,1);while(q.length&&left>0){const c=q.shift();for(const n of around(r,c.x,c.y,u.J,Math.min(2,left),o=>seen.has(o.id))){seen.add(n.id);left--;p.push(c.x,c.y,n.x,n.y);q.push(n);if(u.static)slow(r,n,2);Z(r,n,1);}}fx({k:'ring',x:b.e.x,y:b.e.y,r:14,l:.4,c:'#d58cff',cap:8});if(p.length)seg('tesla',p,.34,6);}};
E['cryo+tesla']=(r,w,u,x,y,R,f)=>{f.pd=f.pd||[];const o=f.pd.find(q=>(q.x-x)**2+(q.y-y)**2<100);if(o){o.t=8;return;}if(f.pd.length>=6)f.pd.shift();f.pd.push({x,y,r:7,t:8,l:8});};
S['cryo+tesla']=(r,w,u,dt,f)=>{f.pd=f.pd||[];for(const q of f.pd)q.t-=dt;f.pd=f.pd.filter(q=>q.t>0);if(f.on>0)f.on-=dt;if(!tick(f,'k',u.R*.65,dt))return;const n0=nearest(r,r.s.range+6);if(!n0){f.k=0;return;}
  if(f.pd.length<2&&!f.pd.some(q=>(q.x-n0.x)**2+(q.y-n0.y)**2<400))f.pd.push({x:n0.x,y:n0.y,r:5,t:3,l:3});/* zonder geleiders slaat de bliksem er zelf een in de grond */
  const l=f.pd.slice().sort((a,b)=>Math.atan2(a.y,a.x)-Math.atan2(b.y,b.x)),p=[0,0,l[0].x,l[0].y],done=new Set(),z=e=>{if(done.has(e))return;done.add(e);if(u.static)slow(r,e,2);Z(r,e,e.fz>0?2.4:1.2);};
  for(let i=1;i<l.length;i++)p.push(l[i-1].x,l[i-1].y,l[i].x,l[i].y);for(let i=0;i<p.length;i+=4)onLine(r,p[i],p[i+1],p[i+2],p[i+3],3,z);
  for(const q of l){area(r,q.x,q.y,q.r+4,z);for(const e of around(r,q.x,q.y,u.J*1.2,Math.max(3,u.N-1),e=>done.has(e))){p.push(q.x,q.y,e.x,e.y);z(e);}}f.on=.3;seg('tesla',p,.38,4);};
E['mortar+tesla']=(r,w,u,x,y,R,f)=>{f.dm=f.dm||[];if(f.dm.length>=9)return;f.dm.push({x,y,r:Math.min(16,R*1.3),t:2.2,l:2.2,k:0});fx({k:'column',x,y,l:.3,c:'#c79bff',cap:8,s:G.rnd()*99});};
S['mortar+tesla']=(r,w,u,dt,f)=>{f.dm=f.dm||[];for(const q of f.dm){q.t-=dt;q.k-=dt;if(q.k>0)continue;q.k=.35;const p=[];for(const e of around(r,q.x,q.y,q.r+2,Math.min(6,u.N),()=>false)){p.push(q.x,q.y,e.x,e.y);if(u.static)slow(r,e,1);Z(r,e,.3);}if(p.length)seg('arc',p,.16,14);}f.dm=f.dm.filter(q=>q.t>0);};

/* ---------- INFERNO ---------- */
S['inferno+prism']=(r,w,u,dt,f)=>{const R=r.s.range;f.a=(f.a||0)+.55*dt;f.x=Math.cos(f.a)*R*.52;f.y=Math.sin(f.a)*R*.52;f.ry=(f.ry||[]).filter(e=>open(e));
  if(tick(f,'k',.25,dt)){area(r,f.x,f.y,13,e=>{e.brn=Math.max(e.brn||0,r.s.w.B);Z(r,e,.3);});f.ry=r.e.filter(e=>open(e)&&e.brn>0&&e.d<=R+3).sort((a,b)=>b.hp-a.hp).slice(0,u.N+2);for(const e of f.ry)Z(r,e,.25*.8);}
  every(r,f,'fl',10,dt,()=>{f.fr={d:0,h:new Set(),x:f.x,y:f.y};});if(f.fr){const q=f.fr;q.d+=70*dt;area(r,q.x,q.y,q.d,e=>{if(q.h.has(e.id))return;q.h.add(e.id);e.brn=Math.max(e.brn||0,r.s.w.B);Z(r,e,2);});if(q.d>R*1.1)f.fr=null;}};
S['cryo+inferno']=(r,w,u,dt,f,v)=>{f.a=w.a+Math.PI;f.up=w.up;const L=r.s.range*v.L,h=v.A*Math.PI/360;for(const e of r.e){if(!open(e))continue;if(e.shk>0)e.shk-=dt;const hot=e.brn>0,cold=e.d<=L*w.up&&Math.abs(near(e.a,f.a))<=h+Math.min(.6,e.sz*.5/Math.max(4,e.d));if(cold){if(!(e.cld>0))Z(r,e,.35);e.cld=3;slow(r,e,2);if(!hot&&!(e.fz>0))freeze(r,e,Math.min(1.2,u.F),1);}else if(e.cld>0)e.cld-=dt;
    if(hot&&e.cld>0&&!(e.shk>0)){e.shk=2;e.cld=0;(f.q=f.q||[]).push([e.x,e.y]);}}
  if(f.q)for(const [x,y] of f.q.splice(0)){fx({k:'blast',x,y,r:u.S,l:.5,cap:10,c:'#ffb070'});fx({k:'shatter',x,y,l:.45,cap:10,s:x});area(r,x,y,u.S,e=>{Z(r,e,2);});}};
S['inferno+mortar']=(r,w,u,dt,f)=>{f.mt=f.mt||[];f.pl=f.pl||[];every(r,f,'t',2,dt,()=>{const e=G.rnd()<.6?dense(r,r.s.range*1.2,14):rndE(r,r.s.range*1.2);if(e)f.mt.push({x:e.x,y:e.y,t:0,s:G.rnd()*99});});
  for(const q of f.mt){q.t+=dt/.9;if(q.t<1)continue;const R=12;fx({k:'blast',x:q.x,y:q.y,r:R,l:.5,cap:10,c:'#ff9d3c'});area(r,q.x,q.y,R,e=>{e.brn=u.B;Z(r,e,2.6);});const o=f.pl.find(p=>(p.x-q.x)**2+(p.y-q.y)**2<(p.r+8)**2);if(o){o.r=Math.min(20,Math.hypot(o.r,6));o.x+=(q.x-o.x)*.3;o.y+=(q.y-o.y)*.3;o.t=6;}else{if(f.pl.length>=7)f.pl.shift();f.pl.push({x:q.x,y:q.y,r:10,t:6,l:6,k:0,id:q.s});}}f.mt=f.mt.filter(q=>q.t<1);
  for(const q of f.pl){q.t-=dt;q.k-=dt;if(q.k<=0){q.k=.5;area(r,q.x,q.y,q.r,e=>{e.brn=Math.max(e.brn||0,1);slow(r,e,.7);Z(r,e,.35);});}}f.pl=f.pl.filter(q=>q.t>0);
  };

/* ---------- PRISM LASER ---------- */
S['cryo+prism']=(r,w,u,dt,f)=>{if(!tick(f,'k',.3,dt))return;const R=r.s.range,p=f.ry=[],l=r.e.filter(e=>open(e)&&e.fz>0&&e.d<=R+3).sort((a,b)=>b.hp-a.hp).slice(0,5);
  if(!l.length){const e=best(r,R,e=>e.hp);if(e){p.push([0,0,e,0]);Z(r,e,.3);}return;}
  for(const c of l){p.push([0,0,c,0]);Z(r,c,.3);for(const e of around(r,c.x,c.y,46,Math.min(5,u.N+1),o=>o===c)){p.push([c.x,c.y,e,p.length%5+1]);Z(r,e,.3*(1+(u.F-1)*.25));}}};
S['mortar+prism']=(r,w,u,dt,f)=>{f.b=f.b||[];every(r,f,'t',6,dt,()=>{const n=Math.min(3,1+Math.floor(u.N/2)),l=live(r).sort(()=>G.rnd()-.5);for(let i=0;i<n;i++){const e=i?l[i%l.length]:dense(r,r.s.range,14);f.b.push({x:e.x,y:e.y,t:0,k:0,e,h:0});}});
  for(const q of f.b){q.t+=dt;if(q.t<.5)continue;if(!q.e||!open(q.e))q.e=around(r,q.x,q.y,80,1,()=>false)[0]||null;if(q.e){const dx=q.e.x-q.x,dy=q.e.y-q.y,l=Math.hypot(dx,dy),m=Math.min(l,22*dt);if(l>.1){q.x+=dx/l*m;q.y+=dy/l*m;}}q.h=Math.min(1,q.h+dt/u.H);q.k-=dt;if(q.k<=0){q.k=.25;area(r,q.x,q.y,7,e=>{Z(r,e,.7*(1+(u.F-1)*.5*q.h));});}if((q.p=(q.p||0)-dt)<=0){q.p=.5;patch(r,'fire',q.x,q.y,6,2,.2);}}f.b=f.b.filter(q=>q.t<4);};

/* ---------- CRYO CANNON EN VENOM ---------- */
S['cryo+mortar']=(r,w,u,dt,f)=>{f.v=f.v||[];every(r,f,'t',Math.max(3.5,u.R*1.3),dt,()=>{const e=dense(r,r.s.range,24);f.v.push({x:e.x,y:e.y,t:0,s:G.rnd()*9});});
  for(const q of f.v){q.t+=dt;area(r,q.x,q.y,30,e=>{slow(r,e,.4);drag(e,q.x,q.y,dt*1.9);});if(q.t>=2){fx({k:'ice',x:q.x,y:q.y,r:u.S*1.7,l:.8});fx({k:'shatter',x:q.x,y:q.y,l:.5,cap:12,s:q.s});area(r,q.x,q.y,u.S*1.7,e=>{freeze(r,e,u.F,1);Z(r,e,3);});if(u.icy)patch(r,'ice',q.x,q.y,u.S,5,0);}}f.v=f.v.filter(q=>q.t<2);};
/* ---------- VENOM ---------- */
S['drone+venom']=(r,w,u,dt,f)=>{f.h=f.h||[];const mx=Math.min(18,u.N*3);if(w.po.length&&f.h.length<mx&&tick(f,'t',.45,dt)){const q=w.po[Math.floor(G.rnd()*w.po.length)];f.h.push({x:q.x,y:q.y,a:G.rnd()*TAU,e:null,cd:.3,t:9,o:G.rnd()*TAU});}
  const n=new Map();for(const h of f.h)if(h.e)n.set(h.e,(n.get(h.e)||0)+1);
  for(const h of f.h){h.t-=dt;h.cd-=dt;h.o+=4*dt;if(!h.e||!open(h.e)||h.e.d>r.s.range*1.2){h.e=best(r,r.s.range*1.15,e=>-(Math.hypot(e.x-h.x,e.y-h.y)+(n.get(e)||0)*40-(e.vt>0?25:0)));if(h.e)n.set(h.e,(n.get(h.e)||0)+1);}const e=h.e,back=h.cd>.35,X=e?e.x+Math.cos(h.o)*(back?13:1):Math.cos(h.o*.4)*20,Y=e?e.y+Math.sin(h.o)*(back?13:1):Math.sin(h.o*.4)*20,dx=X-h.x,dy=Y-h.y,l=Math.hypot(dx,dy),m=Math.min(l,u.V*1.1*dt);if(l>.1){h.x+=dx/l*m;h.y+=dy/l*m;h.a=Math.atan2(dy,dx);}
    if(e&&h.cd<=0&&(e.x-h.x)**2+(e.y-h.y)**2<(4+e.sz*.5)**2){h.cd=u.R*1.1;if(w.dose)w.dose(e,1);Z(r,e,1.5);}}f.h=f.h.filter(h=>h.t>0);};
S['tesla+venom']=(r,w,u,dt,f)=>{if(!w.po.length||!tick(f,'k',u.R*.7,dt))return;const l=w.po.slice().sort((a,b)=>Math.atan2(a.y,a.x)-Math.atan2(b.y,b.x)),p=[0,0,l[0].x,l[0].y],done=new Set(),z=(e,m)=>{if(done.has(e))return;done.add(e);if(u.static)slow(r,e,2);Z(r,e,m);};for(let i=1;i<l.length;i++)p.push(l[i-1].x,l[i-1].y,l[i].x,l[i].y);
  for(const q of l){q.el=.5;area(r,q.x,q.y,q.r,e=>z(e,1));let c=q;for(let i=0;i<Math.min(4,u.N);i++){const e=around(r,c.x,c.y,u.J,1,o=>done.has(o)||!(o.vt>0))[0];if(!e)break;p.push(c.x,c.y,e.x,e.y);z(e,1);c=e;}}for(let i=0;i<Math.min(p.length,l.length*4);i+=4)onLine(r,p[i],p[i+1],p[i+2],p[i+3],3,e=>z(e,.8));seg('tesla',p.slice(0,200),.36,4);};
S['inferno+venom']=(r,w,u,dt,f)=>{const lit=q=>{if(!(q.fire>0)){q.fire=2.2;q.fk=0;}};if(tick(f,'t',4,dt)){const q=w.po.filter(q=>!(q.fire>0)).sort((a,b)=>b.r-a.r)[0];if(q)f.j={x:q.x,y:q.y,t:0,q};else f.t=.4;}if(f.j&&(f.j.t+=dt/.4)>=1){lit(f.j.q);f.j=null;}
  for(const q of w.po){if(!(q.fire>0))continue;q.t=Math.max(q.t,.3);q.fire-=dt;if((q.fk-=dt)<=0){q.fk=.25;area(r,q.x,q.y,q.r*1.1,e=>{Z(r,e,.32);});for(const o of w.po)if(o!==q&&q.fire<1.7&&(o.x-q.x)**2+(o.y-q.y)**2<(o.r+q.r+4)**2)lit(o);}if(q.fire<=0){q.t=0;q.dead=1;fx({k:'blast',x:q.x,y:q.y,r:q.r*1.5,l:.55,cap:10,c:'#ffc93c'});area(r,q.x,q.y,q.r*1.5,e=>{Z(r,e,2.5);if(w.dose)w.dose(e,1);});}}};
S['prism+venom']=(r,w,u,dt,f)=>{const R=r.s.range;if(!f.e||!open(f.e)||f.e.d>R+3){f.e=best(r,R,e=>(e.vt>0?e.vl*1e3:0)-e.d);f.h=0;}const e=f.e;f.ry=(f.ry||[]).filter(open);if(!e)return;f.h=Math.min(1,f.h+dt/u.H);if(!tick(f,'k',.25,dt))return;const m=.25*(1+(u.F-1)*f.h);f.ry=around(r,e.x,e.y,42,Math.min(8,1+(e.vl||0)),o=>o===e);Z(r,e,m);for(const o of f.ry){if(w.dose)w.dose(o,1);Z(r,o,m*.7);}};
S['cryo+venom']=(r,w,u,dt,f)=>{f.nd=f.nd||[];if(tick(f,'t',u.R*.8,dt)){const q=w.po.filter(q=>!(q.ice>0)&&q.r>3).sort((a,b)=>b.r-a.r)[0];if(q){q.ice=1.6;q.t=Math.max(q.t,1.8);area(r,q.x,q.y,q.r,e=>{freeze(r,e,u.F,1);Z(r,e,1);});}else f.t=.4;}
  for(const q of w.po){if(!(q.ice>0))continue;q.ice-=dt;if(q.ice<=0){q.t=0;fx({k:'ice',x:q.x,y:q.y,r:q.r*1.2,l:.5});for(let i=0;i<10&&f.nd.length<50;i++){const a=q.id+i*TAU/10;f.nd.push({x:q.x+Math.cos(a)*q.r*.6,y:q.y+Math.sin(a)*q.r*.6,a,t:.55,h:new Set()});}}}
  for(const b of f.nd){b.t-=dt;b.x+=Math.cos(b.a)*80*dt;b.y+=Math.sin(b.a)*80*dt;area(r,b.x,b.y,3,e=>{if(b.h.has(e.id))return;b.h.add(e.id);if(w.dose)w.dose(e,1);freeze(r,e,.5,1);Z(r,e,.9);});}f.nd=f.nd.filter(b=>b.t>0);};
S['mortar+venom']=(r,w,u,dt,f)=>{f.s=f.s||[];if(tick(f,'t',u.R*.8,dt)){const l=live(r,r.s.range*1.33);if(!l.length)f.t=0;for(let i=0;i<Math.min(3,Math.ceil(u.N/2))&&l.length;i++){const e=l[Math.floor(G.rnd()*l.length)];f.s.push({x:e.x,y:e.y,t:-i*.2});}}
  for(const q of f.s){q.t+=dt/1.1;if(q.t<1)continue;fx({k:'venom',x:q.x,y:q.y,r:u.S*1.4,l:.55,cap:12});area(r,q.x,q.y,u.S*1.4,e=>{if(w.dose)w.dose(e,1);Z(r,e,2);});for(let i=0;i<5;i++){const a=q.x+i*TAU/5;w.sh.push({x0:q.x,y0:q.y,x:q.x+Math.cos(a)*u.S*1.7,y:q.y+Math.sin(a)*u.S*1.7,t:0,s:.7});}}f.s=f.s.filter(q=>q.t<1);};
if(typeof module!=='undefined'&&module.exports)module.exports=WP;

/* ---------- MAGNETAR ---------- */
/* de ring van de Dynamo: raakt elke vijand één keer als hij voorbijkomt */
const need=f=>Math.round(8-.8*((f.c||[])[1]||0));WP.lib.need=need;
E['magnet+tesla']=(r,w,u,x,y,R,f)=>{f.ch=(f.ch||0)+1;f.cx=x;f.cy=y;f.hit=(f.hit||0)+1;};
S['magnet+tesla']=(r,w,u,dt,f)=>{f.rg=f.rg||[];f.c=r.s.fuse.c;if(f.ch>=need(f)){f.ch=0;f.rg.push({d:8,h:new Set(),m:1,s:G.rnd()*99});}for(const q of f.rg){q.d+=(q.b?-48:48)*dt;for(const e of r.e.slice())if(open(e)&&!q.h.has(e.id)&&Math.abs(e.d-q.d)<3+e.sz*.5){q.h.add(e.id);if(u.static)slow(r,e,2);Z(r,e,2.4*q.m);if(f.on)f.on(e);}}f.dn=f.rg.filter(q=>!q.b&&q.d>=r.s.range*1.1);f.rg=f.rg.filter(q=>q.b?q.d>6:q.d<r.s.range*1.1);};
/* een lus van de zon: punt p (0..1) op de lus onder hoek a, met hoogte H */
const loop=WP.lib.loop=(a,H,p)=>{const d=H*Math.sin(p*Math.PI),b=a+(p-.5)*1.5;return [Math.cos(b)*d,Math.sin(b)*d];};
S['inferno+magnet']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;f.a=(f.a||0)+.5*dt;f.H=r.s.range*(.8+.05*c[2]);if(!tick(f,'k',.25,dt))return;const s=new Set();for(let i=0;i<3;i++)for(let j=1;j<14;j++){const [x,y]=loop(f.a+i*TAU/3,f.H,j/14);area(r,x,y,4,e=>s.add(e));}for(const e of s){e.brn=Math.max(e.brn||0,u.B*.5);e.brk=Math.max(1,e.brk||0);Z(r,e,.5);}f.on=s;};
/* één straal die van vijand naar vijand buigt */
const chain=WP.lib.chain=(r,e,n,J)=>{const l=[e],s=new Set([e]);while(l.length<n){const q=l[l.length-1],o=around(r,q.x,q.y,J,1,o=>s.has(o))[0];if(!o)break;s.add(o);l.push(o);}return l;};
S['magnet+prism']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;if(f.l&&(f.l=f.l.filter(e=>open(e))).length)f.h=Math.min(1,(f.h||0)+dt/u.H);else f.h=Math.max(0,(f.h||0)-dt*.5);if(!tick(f,'k',.25,dt))return;const e=nearest(r,r.s.range);if(!e){f.l=[];return;}f.l=chain(r,e,3+u.N+c[2],r.s.w.J);for(const o of f.l.slice())Z(r,o,.25*1.7*(1+(u.F-1)*.6*f.h));};
E['cryo+magnet']=(r,w,u,x,y,R,f)=>{f.bl=f.bl||[];if(f.bl.length>=7)return;const e=around(r,x,y,46,12,e=>(e.x-x)**2+(e.y-y)**2<64).pop();f.bl.push({x,y,a:e?Math.atan2(e.y-y,e.x-x):Math.atan2(y,x),t:.9,k:1,h:new Set(),s:G.rnd()*6});for(const o of around(r,x,y,R,6,()=>false))freeze(r,o,u.F*.5,1);};
S['cryo+magnet']=(r,w,u,dt,f)=>{f.bl=f.bl||[];const c=r.s.fuse.c;f.br=[];for(const q of f.bl){q.t-=dt;const X=q.x+Math.cos(q.a)*46*dt,Y=q.y+Math.sin(q.a)*46*dt;onLine(r,q.x,q.y,X,Y,4*q.k,e=>{if(q.h.has(e.id))return;q.h.add(e.id);if(c[3])q.k=Math.min(2,q.k*(1+.04*c[3]));Z(r,e,(.45+(c[1]?.1+.06*c[1]:0))*q.k);freeze(r,e,.4,1);});q.x=X;q.y=Y;if(q.t<=0){const R=u.S*.75*q.k;fx({k:'ice',x:X,y:Y,r:R,l:.6,cap:10});fx({k:'shatter',x:X,y:Y,l:.45,cap:10,s:q.s});area(r,X,Y,R,e=>{Z(r,e,.7*q.k);freeze(r,e,u.F*.6,1);});f.br.push([X,Y]);}}f.bl=f.bl.filter(q=>q.t>0);};
E['magnet+venom']=(r,w,u,x,y,R,f)=>{f.po=f.po||[];const c=r.s.fuse.c,t=8+(c[3]||0);const o=f.po.find(q=>(q.x-x)**2+(q.y-y)**2<q.r*q.r);if(o){o.t=t;o.r=Math.min(12,Math.hypot(o.r,3));return;}if(f.po.length>=7)f.po.shift();f.po.push({x,y,r:6,t,l:t,i:G.rnd()*99});};
S['magnet+venom']=(r,w,u,dt,f)=>{f.po=f.po||[];const c=r.s.fuse.c,l=f.po;f.mg=[];for(const q of l){q.t-=dt;let b=null,n=45*45;for(const o of l)if(o!==q&&o.t>0&&q.t>0){const d=(o.x-q.x)**2+(o.y-q.y)**2;if(d<n){n=d;b=o;}}if(b){const d=Math.sqrt(n);if(d<(q.r+b.r)*.6){if(b.r>=q.r){b.r=Math.min(12,Math.hypot(b.r,q.r*.7));b.t=Math.max(b.t,q.t);q.t=0;f.mg.push(b);}}else{q.x+=(b.x-q.x)/d*7*dt;q.y+=(b.y-q.y)/d*7*dt;}}}
  if(tick(f,'k',.4,dt)){f.up=.4;for(const q of l)if(q.t>0)area(r,q.x,q.y,q.r+2+.8*c[1],e=>{slow(r,e,.6);Z(r,e,.55);});}if(f.up>0)f.up-=dt;f.po=l.filter(q=>q.t>0);};
/* de batterij: granaten hangen in de ring en gaan in één keer af, dwars door alles heen */
const shell=WP.lib.shell=(r,f,a,m,g)=>{const L=r.s.range*1.2,c=Math.cos(a),s=Math.sin(a);f.sl.push({a,t:.28,L});onLine(r,0,0,c*L,s*L,3,e=>{Z(r,e,m);if(g)g(e);});};
S['magnet+mortar']=(r,w,u,dt,f)=>{f.sl=f.sl||[];const c=r.s.fuse.c,mx=f.mx=6+c[1];f.n=f.n||0;f.a=(f.a||0)+.7*dt;for(const q of f.sl)q.t-=dt;f.sl=f.sl.filter(q=>q.t>0);f.v=0;if(f.n<mx&&tick(f,'k',u.R*.8/6/(1+.08*c[3]),dt))f.n++;if(f.n<mx)return;const l=live(r).sort((a,b)=>b.hp-a.hp);if(!l.length)return;f.n=0;f.vn=(f.vn||0)+1;f.v=1;f.hs=[];const seen=[];for(const e of l){if(seen.length>=mx)break;if(seen.some(a=>Math.abs(near(a,e.a))<.12))continue;seen.push(e.a);}for(let i=0;i<mx;i++){const a=seen.length>i?seen[i]:seen[i%seen.length]+(G.rnd()-.5)*.2;shell(r,f,a,.95,e=>f.hs.push(e));}};
/* de roedel drijft zijn prooi bij elkaar */
WP.lib.round=(r,f,l,x,y,m)=>{f.ru=f.ru||[];f.ru.push({l,x,y,t:0,m});};
S['drone+magnet']=(r,w,u,dt,f)=>{f.ru=f.ru||[];f.cl=[];const c=r.s.fuse.c;if(tick(f,'k',u.R*.85,dt)){const s=new Set();for(const q of w.d)if(!(q.off>0)&&q.e&&open(q.e)&&q.e.d<=r.s.range*1.1)s.add(q.e);if(c[2])for(const e of [...s])for(const o of around(r,e.x,e.y,4+1.2*c[2],3,()=>false))s.add(o);const l=[...s].slice(0,16);if(!l.length)f.k=.2;else{const h=l.reduce((a,b)=>b.hp>a.hp?b:a);WP.lib.round(r,f,l,h.x,h.y,1);}}
  for(const q of f.ru){q.t+=dt;if(q.t<.6)for(const e of q.l){if(!open(e))continue;const d=Math.hypot(e.x-q.x,e.y-q.y);if(d>2)drag(e,q.x,q.y,Math.min(1,(d*3+22)*dt/d));}else{fx({k:'clash',x:q.x,y:q.y,r:u.S+3,a:q.x,l:.5,cap:14});area(r,q.x,q.y,u.S+4,e=>Z(r,e,(1.5+(c[1]?.1+.1*c[1]:0))*q.m));f.cl.push(q);}}f.ru=f.ru.filter(q=>q.t<.6);};

/* ---------- HYDRA ---------- w.hd = koppen, w.B = schakels van het lijf */
const heads=w=>w.dg>0?[]:w.hd.filter(q=>q.x!==undefined);WP.lib.heads=heads;
/* stroom door het lijf: f.p = bij welke schakel hij is */
S['hydra+tesla']=(r,w,u,dt,f)=>{const B=w.B,n=B.length/2,c=r.s.fuse.c;if(f.p===undefined){if(!n||!nearest(r,r.s.range)||!tick(f,'k',u.R*.8,dt))return;f.p=0;f.q=0;f.go=1;}
  f.q+=dt*34;while(f.p!==undefined&&f.q>=1){f.q--;const i=f.p++;if(i>=n){f.p=undefined;f.end=1;break;}const x=B[i*2],y=B[i*2+1],p=[];for(const e of around(r,x,y,u.J*(.5+.04*c[1]),1,()=>false)){p.push(x,y,e.x,e.y);if(u.static)slow(r,e,2);Z(r,e,.62);}if(p.length)seg('arc',p,.18,16);}};
S['hydra+inferno']=(r,w,u,dt,f)=>{const c=r.s.fuse.c,L=f.L=19+1.6*c[1],h=f.h=.42;f.l=[];for(const [i,q] of heads(w).entries())if(!i||c[4])f.l.push([q,i?.2+.1*c[4]:1]);if(!tick(f,'k',.25,dt))return;f.bn=[];for(const [q,m] of f.l)area(r,q.x,q.y,L,e=>{const d=Math.hypot(e.x-q.x,e.y-q.y);if(d>5&&Math.abs(near(Math.atan2(e.y-q.y,e.x-q.x),q.a))>h+.25)return;e.brn=Math.max(e.brn||0,u.B);e.brk=Math.max(1,e.brk||0);Z(r,e,.5*m);f.bn.push(e);});};
S['hydra+prism']=(r,w,u,dt,f)=>{const c=r.s.fuse.c,go=tick(f,'k',.25,dt),need=f.nd=2.4-.2*c[1];f.l=[];f.sh=[];for(const [i,q] of heads(w).entries()){if(i&&!c[4])break;let e=q.ge;if(!e||!open(e)||Math.hypot(e.x-q.x,e.y-q.y)>48)e=q.ge=best(r,r.s.range*1.1,o=>Math.hypot(o.x-q.x,o.y-q.y)>44||f.l.some(p=>p[1]===o)?-1e300:o.hp);if(!e||Math.hypot(e.x-q.x,e.y-q.y)>48){q.ge=null;continue;}f.l.push([q,e]);e.gz=(e.gz||0)+dt*(i?.5:1);if(go)Z(r,e,.25*(1.1+.5*(u.F-1)*Math.min(1,e.gz/need))*(i?.2+.1*c[4]:1));if(e.gz>=need&&!e.dead){e.gz=0;f.sh.push(e);fx({k:'shatter',x:e.x,y:e.y,l:.5,cap:10,s:e.id});freeze(r,e,.8);Z(r,e,2.2);}}};
S['cryo+hydra']=(r,w,u,dt,f)=>{const c=r.s.fuse.c,B=w.B,l=f.ic=f.ic||[],T=4+.5*c[1];for(const q of l)q.t-=dt;f.ic=l.filter(q=>q.t>0);if(B.length>5){const x=B[B.length-2],y=B[B.length-1],o=f.ic[f.ic.length-1];if(!o||(o.x-x)**2+(o.y-y)**2>16){if(f.ic.length>=60)f.ic.shift();f.ic.push({x,y,t:T,l:T,s:G.rnd()*TAU});}}
  if(tick(f,'k',.3,dt)){const s=f.on=new Set();for(const q of f.ic)area(r,q.x,q.y,3.2,e=>s.add(e));for(const e of s){slow(r,e,.8);if(!(e.rdg>r.t)){e.rdg=r.t+3;freeze(r,e,u.F*.6,1);Z(r,e,1.1);}else Z(r,e,.16);}}};
S['hydra+venom']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;f.dr=f.dr||[];f.po=f.po||[];const q=heads(w)[0];if(q&&tick(f,'k',u.R*.9,dt)){const e=q.e&&open(q.e)?q.e:nearest(r,r.s.range);if(e){const a=Math.atan2(e.y-q.y,e.x-q.x),n=5+c[1];f.hd=.6;for(let i=0;i<n;i++){const b=a+(i/(n-1)-.5)*1.5,d=20+6*G.rnd();f.dr.push({x:q.x,y:q.y,X:q.x+Math.cos(b)*d,Y:q.y+Math.sin(b)*d,t:0});}}else f.k=.2;}if(f.hd>0)f.hd-=dt;f.sp=[];
  for(const d of f.dr){d.t+=dt/.4;if(d.t<1)continue;const R=u.S*.75;f.sp.push([d.X,d.Y]);area(r,d.X,d.Y,R,e=>Z(r,e,1.5));const o=f.po.find(p=>(p.x-d.X)**2+(p.y-d.Y)**2<20);if(o)o.t=o.l;else{if(f.po.length>=24)f.po.shift();const l=3.5+.5*c[2];f.po.push({x:d.X,y:d.Y,r:R,t:l,l,i:G.rnd()*9});}}f.dr=f.dr.filter(d=>d.t<1);for(const p of f.po)p.t-=dt;f.po=f.po.filter(p=>p.t>0);
  if(tick(f,'pk',.5,dt)){const s=f.on=new Set();for(const p of f.po)area(r,p.x,p.y,p.r,e=>s.add(e));for(const e of s){slow(r,e,.7);Z(r,e,.55);}}};
S['hydra+mortar']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;f.sh=f.sh||[];f.bl=[];const B=w.B;if(B.length&&tick(f,'k',u.R*.55,dt)){let n=0;f.fl=.25;for(let i=2;i<B.length;i+=6){const e=around(r,B[i],B[i+1],34,1,e=>f.sh.some(q=>q.e===e))[0]||around(r,B[i],B[i+1],34,1,()=>false)[0];if(!e||f.sh.length>30)continue;n++;f.sh.push({e,x:B[i],y:B[i+1],X:e.x,Y:e.y,t:-.04*n,m:1});}if(!n)f.k=.3;else f.vn=(f.vn||0)+1;}if(f.fl>0)f.fl-=dt;
  for(const q of f.sh){q.t+=dt/.6;if(q.t<.7&&open(q.e)){q.X=q.e.x;q.Y=q.e.y;}if(q.t<1)continue;const R=u.S*.8*(1+.06*c[1]);fx({k:'blast',x:q.X,y:q.Y,r:R,l:.45,cap:14,c:'#f0cf6a'});area(r,q.X,q.Y,R,e=>Z(r,e,.85*q.m));f.bl.push(q);}f.sh=f.sh.filter(q=>q.t<1);};
S['hydra+magnet']=(r,w,u,dt,f)=>{const c=r.s.fuse.c,q=heads(w)[0];f.cl=null;if(!q){f.l=[];return;}const R=f.R=17+1.5*c[1];f.l=around(r,q.x,q.y,R,14,far=>false);for(const e of f.l){const d=Math.hypot(e.x-q.x,e.y-q.y);if(d>4)drag(e,q.x,q.y,Math.min(1,(17+2*c[1])*dt/d));}if(!tick(f,'k',u.R*.55,dt))return;if(!f.l.length){f.k=.15;return;}const s=f.l.slice(),n=Math.min(10,s.length);fx({k:'clash',x:q.x,y:q.y,r:9,a:q.a,l:.5,cap:14});for(const e of s)if(Math.hypot(e.x-q.x,e.y-q.y)<11+e.sz*.5)Z(r,e,1.1*(1+(.05+.02*c[2])*n));f.cl={x:q.x,y:q.y,l:s};};
/* de slang van licht: een baan dwars over het veld, langs de grootste groep */
S['drone+hydra']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;f.hit=[];f.sv=f.sv||[];const fly=WP.lib.swoop=(m,e)=>{const a=e.a+Math.PI/2+(G.rnd()-.5)*.8,D=r.s.range*1.35;f.sv.push({x0:e.x-Math.cos(a)*D,y0:e.y-Math.sin(a)*D,a,L:D*2,p:0,m,h:new Set(),n:6+w.d.length+c[1],s:G.rnd()*6});};
  every(r,f,'k',u.R*4.6,dt,()=>{const e=dense(r,r.s.range,14);if(e)fly(1,e);});for(const q of f.sv){q.p+=62*dt;const at=WP.lib.sky(q,q.p);q.x=at[0];q.y=at[1];for(let i=0;i<q.n;i+=2){const d=q.p-i*3.4;if(d<0)break;const [x,y]=WP.lib.sky(q,d);area(r,x,y,4.5,e=>{if(q.h.has(e.id))return;q.h.add(e.id);f.hit.push(e);Z(r,e,2.3*q.m);});}}f.sv=f.sv.filter(q=>q.p<q.L+q.n*3.4);};
WP.lib.sky=(q,d)=>{const o=Math.sin(d*.11+q.s)*6;return [q.x0+Math.cos(q.a)*d-Math.sin(q.a)*o,q.y0+Math.sin(q.a)*d+Math.cos(q.a)*o];};

/* ---------- IRONWOOD ---------- w.rt = wortels, w.qz = wortels die nu knijpen, w.bu = splinters die nu barsten */
const held=w=>w.rt.filter(q=>q.st===1&&q.e&&open(q.e)),vine=(q,r,n)=>WP.vine(q,r.t,n),hot=(r,n)=>r.e.filter(e=>open(e)&&e.spl>0&&e.d<=r.s.range*1.1).sort((a,b)=>b.spl-a.spl).slice(0,n);WP.lib.held=held;WP.lib.vine=vine;WP.lib.hot=hot;
S['ironwood+tesla']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;f.zp=[];for(const q of w.qz){const e=q.e;if(!e)continue;const p=[],l=vine(q,r,6);for(let i=0;i<6;i++)p.push(l[i][0],l[i][1],l[i+1][0],l[i+1][1]);const x=q.x,y=q.y;Z(r,e,.55);for(const o of around(r,x,y,u.J*.7,u.N+c[1]-1,o=>o===e)){p.push(x,y,o.x,o.y);f.zp.push(o);Z(r,o,.4);if(u.static)slow(r,o,1);}seg('arc',p,.2,8);}};
S['inferno+ironwood']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;if(!tick(f,'k',.3,dt))return;f.on=hot(r,30);for(const e of f.on){e.brn=Math.max(e.brn||0,1.5);e.brk=Math.max(1,e.brk||0);Z(r,e,.2+(.03+.015*c[1])*e.spl);}if(f.on.length&&(f.n=(f.n||0)+1)%3===0){const e=f.on[Math.floor(G.rnd()*f.on.length)];if(!e.dead)for(const o of around(r,e.x,e.y,16,2,o=>o===e)){o.brn=Math.max(o.brn||0,3);o.brk=Math.max(1,o.brk||0);fx({k:'zap',x:e.x,y:e.y,x2:o.x,y2:o.y,l:.25,cap:14,c:'#ff8f4a',w:1.6});Z(r,o,.3);}}};
S['ironwood+prism']=(r,w,u,dt,f)=>{const c=r.s.fuse.c,n=3+Math.ceil(c[1]/2),R=r.s.range;f.l=(f.l||[]).filter(q=>open(q.e)&&q.e.d<=R*1.1);for(const q of f.l)q.h=Math.min(1,q.h+dt/u.H);if(f.l.length<n&&tick(f,'nk',.2,dt)){const e=hot(r,12).find(e=>!f.l.some(q=>q.e===e))||best(r,R,e=>f.l.some(q=>q.e===e)?-1e300:-e.d);if(e&&!f.l.some(q=>q.e===e))f.l.push({e,h:0,i:G.rnd()*7});}if(f.l.length>n)f.l.length=n;if(tick(f,'k',.25,dt))for(const q of f.l)Z(r,q.e,.3*(1+(u.F-1)*.5*q.h)*(1+.1*(q.e.spl||0)));};
S['cryo+ironwood']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;f.R=3.5+.8*c[1];for(const q of w.rt){const on=q.st===1;if(on&&!q.fr&&q.e&&open(q.e)){q.fr=1;fx({k:'ice',x:q.x,y:q.y,r:7,l:.6,cap:10});area(r,q.x,q.y,7,e=>{freeze(r,e,u.F*.7,1);Z(r,e,1);});}else if(!on)q.fr=0;}if(!tick(f,'k',.35,dt))return;const s=f.on=new Set();for(const q of w.rt)for(const p of vine(q,r,7))area(r,p[0],p[1],f.R,e=>s.add(e));for(const e of s){slow(r,e,.8);Z(r,e,.2);}};
/* bloemen op de wortels: f.fl {q = wortel, u = plek erop, g = groei}; f.po = wolken */
S['ironwood+venom']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;f.fl=f.fl||[];f.po=f.po||[];f.op=[];const pop=WP.lib.pop=(x,y,m)=>{const R=u.S*1.15;fx({k:'venom',x,y,r:R,l:.5,cap:12});area(r,x,y,R,e=>Z(r,e,1.2*m));if(f.po.length>=14)f.po.shift();f.po.push({x,y,r:R,t:3,l:3,i:G.rnd()*9});f.op.push([x,y]);};
  if(f.fl.length<5+c[1]&&w.rt.length&&tick(f,'k',u.R*.6,dt))f.fl.push({q:Math.floor(G.rnd()*w.rt.length),u:3+Math.floor(G.rnd()*5),g:0,x:0,y:0});for(const q of f.fl){const o=w.rt[q.q];if(!o){q.z=1;continue;}const p=vine(o,r,8)[q.u];q.x=p[0];q.y=p[1];q.g=Math.min(1,q.g+dt/.8);if(q.g>=1&&around(r,q.x,q.y,7,1,()=>false).length){q.z=1;pop(q.x,q.y,1);}}f.fl=f.fl.filter(q=>!q.z);
  for(const p of f.po)p.t-=dt;f.po=f.po.filter(p=>p.t>0);if(tick(f,'pk',.5,dt)){const s=f.on=new Set();for(const p of f.po)area(r,p.x,p.y,p.r,e=>s.add(e));for(const e of s){slow(r,e,.6+.1*c[4]);Z(r,e,.35);}}};
S['ironwood+mortar']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;f.sh=f.sh||[];f.sk=f.sk||[];f.bl=[];if(tick(f,'k',u.R*.7,dt)){f.vn=(f.vn||0)+1;const l=live(r,r.s.range*1.1);if(!l.length)f.k=.2;for(let i=0;i<u.N&&l.length&&f.sh.length<24;i++){const e=i?l[Math.floor(G.rnd()*l.length)]:dense(r,r.s.range*1.1,12)||l[0],a=e.a+(G.rnd()-.5);f.sh.push({e,x:Math.cos(a)*10,y:Math.sin(a)*10,X:e.x,Y:e.y,t:-.08*i,m:1});}}
  for(const q of f.sh){q.t+=dt/.65;if(q.t<.7&&q.e&&open(q.e)){q.X=q.e.x;q.Y=q.e.y;}if(q.t<1)continue;const R=u.S*.85*(1+.06*c[1])*(q.m<1?.7:1);fx({k:'blast',x:q.X,y:q.Y,r:R,l:.45,cap:14,c:'#e8c25a'});area(r,q.X,q.Y,R,e=>Z(r,e,.9*q.m));f.bl.push(q);if(q.m>=1){const l=2.2+.4*c[2];if(f.sk.length>=14)f.sk.shift();f.sk.push({x:q.X,y:q.Y,r:R,t:l,l,s:G.rnd()*9});}}f.sh=f.sh.filter(q=>q.t<1);for(const q of f.sk)q.t-=dt;f.sk=f.sk.filter(q=>q.t>0);
  if(tick(f,'pk',.5,dt)){const s=new Set();for(const q of f.sk)area(r,q.x,q.y,q.r,e=>s.add(e));for(const e of s){slow(r,e,.7);Z(r,e,.18+.03*c[2]);}}};
/* zaden: ze vliegen van vijand naar vijand en zonder vijand wachten ze in de kroon */
S['drone+ironwood']=(r,w,u,dt,f)=>{const c=r.s.fuse.c,l=f.sd=f.sd||[];f.kl=[];const n=Math.min(14,3+Math.floor(u.N*.6)+c[1])+(f.st>0?8:0);if(l.length<n&&nearest(r,r.s.range)&&tick(f,'nk',.3,dt)){const a=G.rnd()*TAU;l.push({x:Math.cos(a)*10,y:Math.sin(a)*10,a,k:0,h:0,s:G.rnd()*9});}
  for(const q of l){if(!q.e||!open(q.e)||q.e.d>r.s.range*1.15){if(q.e&&q.on)f.kl.push(q);q.on=0;q.h=0;q.e=hot(r,30).find(e=>!l.some(o=>o!==q&&o.e===e))||rndE(r,r.s.range);if(!q.e){q.z=1;continue;}}const dx=q.e.x-q.x,dy=q.e.y-q.y,d=Math.hypot(dx,dy),m=Math.min(d,u.V*.8*dt);q.a=Math.atan2(dy,dx);if(d>0){q.x+=dx/d*m;q.y+=dy/d*m;}q.on=d-m<2?1:0;if(q.on){q.h+=dt;if((q.k-=dt)<=0){q.k=.3;Z(r,q.e,.36*(1+(.04+.03*c[2])*Math.min(5,q.h))*(q.e.T.boss?1+.15*c[5]:1));}}}f.sd=l.filter(q=>!q.z);if(f.sd.length>n)f.sd.length=n;};
S['ironwood+magnet']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;f.pl=f.pl||[];f.cl=[];const R=f.R=u.J*.5+2*c[1];if(tick(f,'k',u.R*.7,dt)){let n=0;for(const q of held(w))if(!f.pl.some(p=>p.e===q.e)){const l=around(r,q.x,q.y,R,10,o=>o===q.e||f.pl.some(p=>p.l.includes(o)));if(!l.length)continue;n++;f.pl.push({e:q.e,x:q.x,y:q.y,l,t:.45});}if(!n)f.k=.2;}
  for(const p of f.pl){p.t-=dt;if(open(p.e)){p.x=p.e.x;p.y=p.e.y;}for(const e of p.l)if(open(e))drag(e,p.x,p.y,Math.min(1,dt/Math.max(dt,p.t+.05)));if(p.t<=0){const n=p.l.length;fx({k:'clash',x:p.x,y:p.y,r:u.S,a:G.rnd()*TAU,l:.5,cap:10});area(r,p.x,p.y,u.S,e=>Z(r,e,1.4*(1+(.05+.02*c[2])*n)));f.cl.push(p);}}f.pl=f.pl.filter(p=>p.t>0);};
S['hydra+ironwood']=(r,w,u,dt,f)=>{const c=r.s.fuse.c,go=7+c[1];f.bt=[];f.ml=f.ml||0;for(const q of w.rt){if(q.jt>0)q.jt-=dt;if((q.jk=(q.jk===undefined?G.rnd()*u.R:q.jk)-dt)>0)continue;const e=q.st===1&&q.e&&open(q.e)?q.e:around(r,q.x,q.y,go,1,()=>false)[0];if(!e){q.jk=.1;continue;}q.jk=u.R*.85;q.jt=.22;fx({k:'snap',x:e.x,y:e.y,a:Math.atan2(q.y,q.x),r:u.S,l:.3,cap:16});let m=.95*(1+(.02+.01*c[2])*Math.min(10,f.ml));if(c[4]&&!e.T.boss&&!e.T.heavy&&e.hp<e.max*(.06+.03*c[4])){G.hurt(r,e,e.hp*1.01,'weapon',0);}else Z(r,e,m);if(e.dead)f.ml++;f.bt.push([q,e]);}};

/* ---------- CONSTELLATION ---------- w.ev = wat de figuren deze stap deden: cl gesloten, br bruggen, co klikken, end grote figuur klaar */
const age=(l,dt)=>{for(const q of l)q.t+=dt;return l.filter(q=>q.t<q.l);},room=(l,n)=>{while(l.length>n)l.shift();};
S['constel+tesla']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;if(!tick(f,'k',u.R*.8,dt))return;const l=w.sr.filter(q=>q.c);if(!l.length||!nearest(r,r.s.range*1.1)){f.k=.1;return;}l.sort((a,b)=>Math.atan2(a.y,a.x)-Math.atan2(b.y,b.x));const p=[],h=new Set();
  if(l.length>1)for(let i=0;i<l.length-(l.length<3);i++){const a=l[i],b=l[(i+1)%l.length];p.push(a.x,a.y,b.x,b.y);onLine(r,a.x,a.y,b.x,b.y,2.5,e=>{if(!h.has(e)){h.add(e);Z(r,e,.8);}});}if(p.length)seg('arc',p,.3,6);
  const z=[],n=1+Math.ceil(c[1]/2);for(const q of l.slice(0,10))for(const e of around(r,q.x,q.y,u.J*.9,n,o=>h.has(o))){h.add(e);z.push(q.x,q.y,e.x,e.y);if(u.static)slow(r,e,2);Z(r,e,.7);}if(z.length)seg('arc',z,.24,8);f.hit=[...h];};
S['constel+inferno']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;f.sf=f.sf||[];f.off=f.sf.filter(q=>q.t+dt>=q.l);f.sf=age(f.sf,dt);for(const q of w.ev.cl)f.sf.push({x:q.x,y:q.y,P:q.P.map(([x,y])=>[x-q.x,y-q.y]),t:0,l:1.8+.35*c[1],R:Math.max(8,u.A*.05+5),i:G.rnd()*99});room(f.sf,12);
  if(tick(f,'k',.3,dt)){const s=new Set();for(const q of f.sf)area(r,q.x,q.y,q.R*(.7+.5*q.t/q.l),e=>s.add(e));for(const e of s){e.brn=Math.max(e.brn||0,1.5);e.brk=Math.max(1,e.brk||0);Z(r,e,.4);}f.on=s;}};
/* lenzen: q.x,y = de figuur, a = richting van de straal, n = stralen erachter */
S['constel+prism']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;f.bm=age(f.bm||[],dt);for(const q of w.ev.cl)f.bm.push({x:q.x,y:q.y,P:q.P,a:Math.atan2(q.y,q.x),n:3+Math.ceil(c[1]/2),t:0,l:.6+.12*c[2]});room(f.bm,6);f.go=tick(f,'k',.15,dt);
  if(f.go)for(const q of f.bm){const s=new Set();onLine(r,0,0,q.x,q.y,2,e=>s.add(e));for(const e of s)Z(r,e,.3);const h=new Set(),L=r.s.range*.8,o=.55+.25*q.t/q.l;for(let i=0;i<q.n;i++){const a=q.a+(i/(q.n-1)*2-1)*o;onLine(r,q.x,q.y,q.x+Math.cos(a)*L,q.y+Math.sin(a)*L,1.8,e=>h.add(e));}for(const e of h)Z(r,e,.3*(1+.1*c[5]*Math.min(1,q.t/q.l)));}};
S['constel+cryo']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;f.cy=f.cy||[];f.br=[];const add=f.add=null;for(const q of w.ev.cl)f.cy.push({x:q.x,y:q.y,t:0,l:.9,k:1,a:G.rnd()*TAU});room(f.cy,14);
  for(const q of f.cy){q.t+=dt;q.R=u.S*.85*(1+.07*c[1])*q.k*Math.min(1,.2+.8*q.t/q.l);area(r,q.x,q.y,q.R,e=>slow(r,e,.6));if(q.t>=q.l){q.z=1;f.br.push(q);fx({k:'ice',x:q.x,y:q.y,r:q.R,l:.5,cap:10});fx({k:'shatter',x:q.x,y:q.y,l:.45,cap:10,s:q.x});area(r,q.x,q.y,q.R,e=>{freeze(r,e,u.F*.45*q.k,1);Z(r,e,1.7*q.k);});}}f.cy=f.cy.filter(q=>!q.z);};
S['constel+venom']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;f.po=f.po||[];f.mg=[];for(const q of w.ev.cl)f.po.push({x:q.x,y:q.y,r:u.S*1.1,t:0,l:3+.4*c[1],i:G.rnd()*9});room(f.po,9);f.end=f.po.filter(q=>q.t+dt>=q.l);f.po=age(f.po,dt);
  for(const q of f.po){const e=around(r,q.x,q.y,40,1,o=>(o.x-q.x)**2+(o.y-q.y)**2<9)[0];if(e){const dx=e.x-q.x,dy=e.y-q.y,d=Math.hypot(dx,dy)||1;q.x+=dx/d*9*dt;q.y+=dy/d*9*dt;}}
  for(const a of f.po)for(const b of f.po)if(a!==b&&!a.z&&!b.z&&a.r>=b.r&&(a.x-b.x)**2+(a.y-b.y)**2<(a.r*.75)**2){b.z=1;a.r=Math.min(u.S*2.2,Math.sqrt(a.r*a.r+b.r*b.r*.5));a.t=Math.max(0,a.t-1);a.m=(a.m||0)+1;f.mg.push(a);}f.po=f.po.filter(q=>!q.z);
  if(tick(f,'k',.4,dt)){const m=new Map();for(const q of f.po)area(r,q.x,q.y,q.r,e=>m.set(e,Math.max(m.get(e)||0,1+(.08+.05*c[2])*Math.min(6,q.m||0))));for(const [e,k] of m){slow(r,e,.6);Z(r,e,.42*k);}}};
S['constel+mortar']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;f.sh=f.sh||[];f.bl=[];for(const q of w.ev.cl)q.P.forEach(([x,y],i)=>f.sh.push({x,y,t:-.09*i,m:.75,R:u.S*.62}));room(f.sh,48);
  for(const q of f.sh){q.t+=dt/.55;if(q.t<1)continue;const R=q.R*(1+.07*c[1]);fx({k:'blast',x:q.x,y:q.y,r:R,l:.45,cap:14,c:'#f2cf7a'});area(r,q.x,q.y,R,e=>Z(r,e,q.m));f.bl.push({x:q.x,y:q.y,R});}f.sh=f.sh.filter(q=>q.t<1);};
S['constel+drone']=(r,w,u,dt,f)=>{const c=r.s.fuse.c,l=f.cm=f.cm||[];f.dn=[];const launch=f.launch=(x,y,n,m)=>{if(l.length<26){const a=Math.atan2(y,x)+(G.rnd()-.5)*2;l.push({x,y,a,n,m,h:new Set(),t:0,tr:[]});}};
  for(const q of w.sr){if(q.c&&!q.lc)launch(q.x,q.y,4+c[1],1);q.lc=q.c;}
  for(const q of l){q.t+=dt;if(!q.e||!open(q.e)||q.h.has(q.e.id)){q.e=c[5]&&r.e.find(e=>e.T.boss&&open(e)&&!far2(e)&&!q.h.has(e.id))||around(r,q.x,q.y,55,1,o=>q.h.has(o.id))[0];if(!q.e&&q.h.size&&q.n>0&&!q.b){q.h.clear();q.b=1;}}
    if(q.e)q.a+=Math.max(-9*dt,Math.min(9*dt,near(Math.atan2(q.e.y-q.y,q.e.x-q.x),q.a)));const v=Math.min(1.1,.5+q.t)*(70+u.V*.5)*dt,X=q.x+Math.cos(q.a)*v,Y=q.y+Math.sin(q.a)*v;
    onLine(r,q.x,q.y,X,Y,2.5,e=>{if(q.n<=0||q.h.has(e.id))return;q.h.add(e.id);q.b=0;q.n--;fx({k:'cclick',x:e.x,y:e.y,r:4,b:1,l:.3,cap:16});Z(r,e,1.15*q.m*(e.T.boss?1+.15*c[5]:1)*(1+(.02+.01*c[4])*(c[4]?l.length:0)));});q.x=X;q.y=Y;q.tr.push(X,Y);if(q.tr.length>28)q.tr.splice(0,2);if(q.n<=0||q.t>3.2||Math.hypot(X,Y)>r.s.range*1.5){q.z=1;f.dn.push(q);}}f.cm=l.filter(q=>!q.z);};
const far2=e=>e.d>LK.G.run.s.range*1.15;
S['constel+magnet']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;f.pl=age(f.pl||[],dt);f.pr=f.pr||[];f.cl=[];const J=f.R=u.J*.55+2*c[1];for(const q of w.ev.cl){f.sg=-(f.sg||-1);const p={x:q.x,y:q.y,s:f.sg,t:0,l:2.6},o=f.pl.filter(o=>o.s!==p.s&&!o.u&&(o.x-p.x)**2+(o.y-p.y)**2<(r.s.range*1.4)**2).sort((a,b)=>(a.x-p.x)**2+(a.y-p.y)**2-(b.x-p.x)**2-(b.y-p.y)**2)[0];f.pl.push(p);
    if(o){o.u=p.u=1;o.t=p.t=Math.max(0,p.l-.6);const s=new Set();onLine(r,o.x,o.y,p.x,p.y,J,e=>s.add(e));f.pr.push({a:o,b:p,x:(o.x+p.x)/2,y:(o.y+p.y)/2,l:[...s].slice(0,24),t:.55,m:1});}}room(f.pl,10);
  for(const q of f.pr){q.t-=dt;if(q.x**2+q.y**2<196){const k=14/(Math.hypot(q.x,q.y)||1);q.x=(q.x||1)*k;q.y*=k;}for(const e of q.l)if(open(e))drag(e,q.x,q.y,Math.min(1,dt/Math.max(dt,q.t+.05)));if(q.t<=0){const R=u.S*1.15,n=q.l.length;fx({k:'clash',x:q.x,y:q.y,r:R,a:G.rnd()*TAU,l:.5,cap:10});area(r,q.x,q.y,R,e=>Z(r,e,2.6*q.m*(1+(.04+.02*c[2])*n)));f.cl.push(q);}}f.pr=f.pr.filter(q=>q.t>0);};
/* de draak: f.dr = koppen {x, y, a, tr: spoor, n: sterren, k: wachttijd van de beet}; f.g = gegroeid */
S['constel+hydra']=(r,w,u,dt,f)=>{const c=r.s.fuse.c,mx=6+2*c[1]+Math.min(6,u.N*.3|0);f.g=Math.min(mx,(f.g||0)+w.ev.cl.length);f.bt=[];const l=f.dr=f.dr||[];if(!l.length){const e=nearest(r,r.s.range);if(!e)return;l.push({x:e.x*.4,y:e.y*.4,a:e.a,tr:[],k:0,s:0});}
  for(const q of l){q.n=q.sm?5:5+f.g;if(!(q.ds>0)&&(!q.e||!open(q.e)||far2(q.e)||q.rt>0&&(q.rt-=dt)<=0)){q.e=best(r,r.s.range*1.05,e=>-Math.hypot(e.x-q.x,e.y-q.y)-(l.some(o=>o!==q&&o.e===e)?30:0)-(e===q.e?15:0));q.rt=1.2;}
    const v=(24+u.V*.35)*(1+(.01+.005*c[5])*(c[5]?w.lit:0))*(q.ds>0?3.2:1);if(q.ds>0)q.ds-=dt;else if(q.e){const d=near(Math.atan2(q.e.y-q.y,q.e.x-q.x),q.a);q.a+=Math.max(-5*dt,Math.min(5*dt,d))+Math.sin(r.t*5+(q.sm?2:0))*1.1*dt;}else q.a+=2.2*dt;
    const o=[q.x,q.y];q.x+=Math.cos(q.a)*v*dt;q.y+=Math.sin(q.a)*v*dt;const R=Math.hypot(q.x,q.y);if(R<13){const a=Math.atan2(q.y,q.x);q.x=Math.cos(a)*13;q.y=Math.sin(a)*13;}q.tr.unshift([q.x,q.y]);let L=0,i=1;q.B=[[q.x,q.y]];for(;i<q.tr.length&&q.B.length<q.n;i++){L+=Math.hypot(q.tr[i][0]-q.tr[i-1][0],q.tr[i][1]-q.tr[i-1][1]);if(L>=4.6){L=0;q.B.push(q.tr[i]);}}q.tr.length=Math.min(q.tr.length,i+1);
    if(q.jt>0)q.jt-=dt;if((q.k-=dt)<=0){const e=around(r,q.x+Math.cos(q.a)*3,q.y+Math.sin(q.a)*3,7,1,()=>false)[0];if(e){q.k=.34;q.jt=.2;Z(r,e,(1.3+.07*f.g)*(q.sm?.6:1));f.bt.push([q,e]);}}
    if((q.bk=(q.bk||0)-dt)<=0){q.bk=.3;const h=new Set();for(let j=1;j<q.B.length;j++)onLine(r,...q.B[j-1],...q.B[j],1.8,e=>h.add(e));for(const e of h)Z(r,e,.35+.07*c[3]);}}};
/* takken: f.tk {x, y, l: vijanden, t} */
S['constel+ironwood']=(r,w,u,dt,f)=>{const c=r.s.fuse.c;f.tk=f.tk||[];f.sn=[];const grow=f.grow=(x,y,n,R,m)=>{const l=around(r,x,y,R,n,o=>o.T.boss?0:o.tkk>r.t).map(e=>({e,x:e.x,y:e.y}));for(const q of l)q.e.tkk=r.t+1.2;if(l.length)f.tk.push({x,y,l,t:0,l0:1.2,m,s:G.rnd()*99});};for(const q of w.ev.cl)grow(q.x,q.y,4+c[1],17+u.S*.5,1);room(f.tk,14);
  const go=tick(f,'k',.25,dt);for(const q of f.tk){q.t+=dt;for(const o of q.l){if(!open(o.e))continue;if(q.t>.15){slow(r,o.e,.5);drag(o.e,q.x,q.y,Math.min(.5,1.3*dt));if(go)Z(r,o.e,.4*q.m);}o.x=o.e.x;o.y=o.e.y;}if(q.t>=q.l0){q.z=1;f.sn.push(q);}}f.tk=f.tk.filter(q=>!q.z);};
})();
