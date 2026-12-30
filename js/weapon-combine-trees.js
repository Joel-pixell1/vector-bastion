/* VECTOR BASTION - de gezamenlijke skill tree van elke combine. Laden na weapon-combines.js.
   De twee trees van de wapens blijven gewoon bestaan. Hieronder groeien ze samen in zes knopen die alleen dit paar heeft.
   Vorm: linkerknopen in de vorm van het basiswapen, rechterknopen in die van het tweede wapen, het midden in allebei.
   Punten komen uit waves die je mét de combine vecht (S.wpx['drone+tesla']), los van de punten van de twee wapens.
   T('basis','tweede', [zes keer: naam, uitleg, wat het getal is, getal op niveau L], stap)
   stap(r,w,u,dt,f,c,v): elke stap van het gevecht, na de aanval van de combine zelf. w = stand van het basiswapen, u = tweede wapen,
   f = stand van de combine, c = [,niveau van knoop 1 .. 6], v = basiswapen. */
(function(){
const WP=LK.WP,G=LK.G,TAU=Math.PI*2,{fx,best,nearest,area,around,freeze,slow,patch,every,rndE,onLine,open,near,drag,push,hit,Z}=WP.lib;
const pc=x=>Math.round(x*100)+'%',x1=n=>(Math.round(n*100)/100)+'x',s1=n=>n.toFixed(1)+' s',dm=(a,b)=>L=>x1(a+b*L)+' damage';
/* drie opstellingen; samen met de vormen van de twee wapens ziet geen paar er hetzelfde uit */
const MAPS=[
 {n:[[195,0,[]],[70,110,[1]],[320,110,[1]],[120,235,[2]],[270,235,[3]],[195,360,[4,5]]],h:592},
 {n:[[195,0,[]],[90,105,[1]],[300,165,[2]],[90,235,[3]],[300,300,[4]],[195,400,[5]]],h:632},
 {n:[[195,0,[]],[62,130,[1]],[328,130,[1]],[195,185,[2,3]],[195,300,[4]],[195,415,[5]]],h:647}];
const X=WP.FT={},ids=['drone','tesla','inferno','prism','cryo','venom','mortar','magnet','hydra','ironwood','constel'];
const T=(base,met,l,step)=>{const key=WP.fuseKey(base,met),F=WP.FUSE[key],M=MAPS[(ids.indexOf(base)*2+ids.indexOf(met))%3],w=WP.BY[key]={id:key,fuse:F,name:F.n,col:F.col,c:[F.n,0,'',0,0,F.d],node:{},at:[],t:[],card:null,map:M};
    l.forEach(([n,d,wh,val],i)=>{w.node['c'+(i+1)]={id:'c'+(i+1),flag:'c'+(i+1),n,d,wh,val,max:5,c:[2,3,3,4,5,5][i],from:M.n[i][2].map(q=>'c'+q)};});
  w.node.end={id:'end',n:'Endless '+F.n,d:'Two weapons, one storm. The whole combine speeds up, up to twice as fast. No maximum.',wh:'Damage',val:L=>'+'+3*L+'%, speed +'+Math.min(100,3*L)+'%',max:1e9,c:5,from:['c6']};X[key]=step;};
/* vijanden in de gaten houden tot ze sterven, ook als een gewoon schot het afmaakt */
const watch=(f,e)=>{const l=f.ws=f.ws||[];if(!e.wt&&!e.dead){e.wt=1;l.push(e);}};
const died=(f,g)=>{const l=f.ws;if(!l)return;let j=0;for(const e of l){if(e.dead)g(e);else if(e.wt)l[j++]=e;}l.length=j;};
const inR=(r,k)=>r.e.filter(e=>open(e)&&e.d<=r.s.range*(k||1));
const boom=(r,x,y,R,m,c,g)=>{fx({k:'blast',x,y,r:R,l:.5,cap:14,c});area(r,x,y,R,e=>{Z(r,e,m);if(g)g(e);});};
const arc=(p,k,cap)=>{if(p.length)fx({k:k||'arc',p,l:.28,cap:cap||8,s:G.rnd()*99});};
const once=(f,k,v)=>{if(f[k]===v)return false;const o=f[k];f[k]=v;return o!==undefined;};
const tk=(f,k,s,dt)=>{f[k]=(f[k]===undefined?s:f[k])-dt;if(f[k]>0)return false;f[k]=s;return true;};
const thick=(r,q,R)=>best(r,R||r.s.range,e=>{let n=0;for(const o of r.e)if((o.x-e.x)**2+(o.y-e.y)**2<q*q)n++;return n-e.d*.01;});

/* ---------- DRONE SWARM ---------- */
T('drone','tesla',[
 ['Live Wire','The threads of the web also strike the target of every drone.','Each target',dm(.05,.05)],
 ['Closed Hunt','Enemies caught between the threads cannot run. They slow down.','Slowed for',L=>s1(.4+.3*L)],
 ['Spare Current','What the web does not use, it sends around once more.','Second round',dm(.1,.06)],
 ['Lightning Claws','Charged drones discharge into enemies that touch them.','Discharge',dm(.1,.06)],
 ['Capacitor','The web stores every hit. After 40 hits lightning falls on every enemy in range.','Lightning',dm(.6,.25)],
 ['Storm Without End','The web never goes out. Its threads keep burning between two pulses.','Threads',L=>x1(.06+.04*L)+' damage / 0.5 s']],
(r,w,u,dt,f,c)=>{const pulse=once(f,'n',w.wn),D=w.d.filter(q=>!(q.off>0));const web=m=>{const o=D.slice().sort((a,b)=>Math.atan2(a.y,a.x)-Math.atan2(b.y,b.x)),s=new Set();let n=0;for(let i=0;i<o.length;i++){const a=o[i],b=o[(i+1)%o.length];onLine(r,a.x,a.y,b.x,b.y,3,e=>{if(s.has(e))return;s.add(e);n++;Z(r,e,m);});}return [o,n];};
  if(pulse){f.hits=(f.hits||0)+D.length;const p=[];for(const q of D)if(q.e&&open(q.e)){p.push(q.x,q.y,q.e.x,q.e.y);if(c[1])Z(r,q.e,.05+.05*c[1]);}if(c[1])arc(p);if(c[2]&&D.length>2){let R=0;for(const q of D)R+=Math.hypot(q.x,q.y)/D.length;area(r,0,0,R,e=>slow(r,e,.4+.3*c[2]));}if(c[3])f.sec=.45;}
  if(f.sec>0&&(f.sec-=dt)<=0){const [o]=web(.1+.06*c[3]),p=[];for(let i=0;i<o.length;i++){const b=o[(i+1)%o.length];p.push(o[i].x,o[i].y,b.x,b.y);}arc(p);}
  if(c[4]&&tk(f,'cl',.6,dt))for(const q of D){const e=around(r,q.x,q.y,7,1,()=>false)[0];if(e){arc([q.x,q.y,e.x,e.y]);Z(r,e,.1+.06*c[4]);}}
  if(c[5]&&f.hits>=40){f.hits=0;const p=[];for(const e of inR(r)){if(p.length<120)p.push(e.x,e.y-26,e.x,e.y);Z(r,e,.6+.25*c[5]);}arc(p,'tesla',6);}
  if(c[6]&&tk(f,'pm',.5,dt)){const [o]=web(.06+.04*c[6]),p=[];for(let i=0;i<o.length;i++)if((i+Math.floor(r.t*2))%2){const b=o[(i+1)%o.length];p.push(o[i].x,o[i].y,b.x,b.y);}arc(p);}});

T('drone','inferno',[
 ['Burning Wings','Trails burn hotter where drones cross them again.','Trail',L=>'+'+pc(.03+.02*L)+' damage / 0.25 s'],
 ['Fire Hunters','The pack knows where it burns. A burning enemy that dies lights the enemies around it.','Reach',L=>(5+1.2*L).toFixed(1)+' m'],
 ['Ashes','The phoenix sheds feathers of fire along its way.','Each feather',dm(.3,.12)],
 ['Second Wing','A phoenix rarely flies alone. Another one flies the other way.','Chance',L=>12*L+'%'],
 ['Rebirth','Every 30 burned enemies call the phoenix at once.','Phoenix power',dm(1,.4)],
 ['Eternal Flame','Where the phoenix leaves the field, its nest burns on.','Nest',L=>x1(.15+.08*L)+' damage / 0.5 s']],
(r,w,u,dt,f,c)=>{for(const e of r.e)if(e.brn>0)watch(f,e);died(f,e=>{f.b=(f.b||0)+1;if(c[2]&&e.brn>0){const R=5+1.2*c[2];fx({k:'blast',x:e.x,y:e.y,r:R,l:.45,cap:10,c:'#ff9a4a'});area(r,e.x,e.y,R,o=>{o.brn=Math.max(o.brn||0,2);});}});
  if(c[1]&&tk(f,'wt',.25,dt)){const s=new Set();for(const q of f.tr||[])area(r,q.x,q.y,2.5,e=>s.add(e));for(const e of s)Z(r,e,.03+.02*c[1]);}
  f.p2=f.p2||[];const fly=(a,m)=>f.p2.push({a,d:0,m,h:new Set()});if(f.ph&&f.ph!==f.lp){f.lp=f.ph;if(c[4]&&G.rnd()<.12*c[4])fly(f.ph.a+Math.PI,3);}if(!f.ph&&f.lp&&f.lp.x!==undefined){if(c[6])(f.ne=f.ne||[]).push({x:f.lp.x*.85,y:f.lp.y*.85,t:7});f.lp=null;}
  if(c[5]&&f.b>=30){f.b=0;const e=thick(r,16);if(e)fly(e.a,1+.4*c[5]);}
  for(const q of f.p2){q.d+=40*dt;const x=Math.cos(q.a)*q.d,y=Math.sin(q.a)*q.d;area(r,x,y,10,e=>{if(q.h.has(e.id))return;q.h.add(e.id);e.brn=Math.max(e.brn||0,2);Z(r,e,q.m);});if((q.k=(q.k||0)-dt)<=0){q.k=.12;fx({k:'cut',x,y,a:q.a+.6,l:.35,cap:14,c:'#ffb870'});fx({k:'cut',x,y,a:q.a-.6,l:.35,cap:14,c:'#ff7a3c'});patch(r,'fire',x,y,6,2,.2);}}f.p2=f.p2.filter(q=>q.d<r.s.range*1.15);
  if(c[3]&&f.ph&&tk(f,'fe',.25,dt)){const e=around(r,f.ph.x||0,f.ph.y||0,30,1,()=>false)[0];if(e){fx({k:'zap',x:f.ph.x,y:f.ph.y,x2:e.x,y2:e.y,l:.25,cap:12,c:'#ffb870',w:2});e.brn=Math.max(e.brn||0,2);Z(r,e,.3+.12*c[3]);}}
  if(f.ne){const go=tk(f,'nk',.5,dt);for(const q of f.ne){q.t-=dt;if(go){patch(r,'fire',q.x,q.y,11,1,0);area(r,q.x,q.y,11,e=>Z(r,e,.15+.08*c[6]));}}f.ne=f.ne.filter(q=>q.t>0);}});

T('drone','prism',[
 ['Double Mirror','A drone passes its beam on to one more enemy.','Second target',L=>pc(.15+.08*L)+' damage'],
 ['Polished Hulls','Drones hold their heat when they change targets.','Heat kept',L=>pc(.16*L)],
 ['Light Signals','A beam at full heat calls the others. More beams on one target burn hotter.','For each beam',L=>'+'+4*L+'%'],
 ['Prism Formation','Every 10 seconds the swarm lines up and fires one wide beam.','Beam',dm(1.2,.4)],
 ['Glare','Enemies held by two or more beams cannot see. They slow down.','Slowed for',L=>s1(.3+.2*L)],
 ['Hall of Mirrors','The light keeps bouncing. Beams run from drone to drone and cut what is between them.','Between drones',L=>x1(.04+.03*L)+' damage / 0.25 s']],
(r,w,u,dt,f,c)=>{const go=tk(f,'kk',.25,dt),n=new Map(),L=w.d.filter(q=>q.lit&&q.e&&open(q.e));for(const q of L)n.set(q.e,(n.get(q.e)||0)+1);
  for(const q of w.d){if(c[2]){if(q.me!==q.xm){if(q.xh&&q.me)q.mh=Math.max(q.mh||0,q.xh*.16*c[2]);q.xm=q.me;}q.xh=q.mh||0;}}
  if(go){for(const q of L){const h=1+(u.F-1)*(q.mh||0);if(c[3]&&q.mh>=1)Z(r,q.e,.1*h*.04*c[3]*(n.get(q.e)-1));if(c[1]){const o=around(r,q.e.x,q.e.y,30,1,o=>o===q.e)[0];if(o){fx({k:'zap',x:q.e.x,y:q.e.y,x2:o.x,y2:o.y,l:.25,cap:24,c:'#ff8ae6',w:.8});Z(r,o,.11*h*(.15+.08*c[1]));}}}if(c[5])for(const [e,k] of n)if(k>1)slow(r,e,.3+.2*c[5]);
    if(c[6]){const o=w.d.filter(q=>!(q.off>0));for(let i=0;i<o.length;i++){const a=o[i],b=o[(i+1)%o.length];if((a.x-b.x)**2+(a.y-b.y)**2>60*60)continue;if((i+Math.floor(r.t*4))%3===0)fx({k:'zap',x:a.x,y:a.y,x2:b.x,y2:b.y,l:.25,cap:24,c:'#d58cff',w:.6});onLine(r,a.x,a.y,b.x,b.y,2,e=>Z(r,e,.04+.03*c[6]));}}}
  if(c[4])every(r,f,'pf',10,dt,()=>{const e=thick(r,16),R=r.s.range*1.1,x=Math.cos(e.a)*R,y=Math.sin(e.a)*R;for(const k of [0,1,2])fx({k:'zap',x:0,y:0,x2:x,y2:y,l:.5+.1*k,cap:24,c:k?'#ffd6f6':'#ff8ae6',w:6-2*k});onLine(r,0,0,x,y,7,o=>Z(r,o,1.2+.4*c[4]));});});

T('drone','cryo',[
 ['Cold Trail','Frost sticks. Enemies with frost on them stay slow for longer.','Slowed for',L=>s1(1+.3*L)],
 ['Ice Claws','The pack breaks what it freezes. Drones hit frozen enemies harder.','Extra hit',dm(.08,.06)],
 ['Falling Shards','A burst throws shards at enemies nearby. Each one adds 2 layers of frost.','Shards',L=>''+(1+L)],
 ['White Wings','Every 9 seconds the drones shake off their ice and frost everything around them.','Layers of frost',L=>''+Math.ceil(1+L/2)],
 ['Deep Bite','Frost gets under the armor. A burst takes part of the health of ordinary enemies.','Health lost',L=>2*L+'%'],
 ['Winter Hunt','A burst freezes the ground. The drones hunt faster while ice lies on the field.','Fire rate',L=>'+'+6*L+'%']],
(r,w,u,dt,f,c)=>{for(const e of r.e){if(!open(e))continue;if(e.fs>0){e.fp=1;if(c[1]&&e.sl>0&&!(e.ct>r.t)){e.ct=r.t+1;slow(r,e,1+.3*c[1]);}}
    if(e.fp&&e.fs===0){e.fp=0;if(c[3]){for(const o of around(r,e.x,e.y,28,1+c[3],o=>o===e)){fx({k:'zap',x:e.x,y:e.y,x2:o.x,y2:o.y,l:.2,cap:24,c:'#dff7ff',w:1.6});o.fs=Math.min(5,(o.fs||0)+2);}}if(c[5]&&!e.T.boss&&!e.T.heavy)Z(r,e,Math.min(8,e.max*.02*c[5]/(r.s.dmg*u.D*u.pw)));if(c[6])patch(r,'ice',e.x,e.y,8,5,0);}}
  if(c[2]&&tk(f,'ic',.5,dt))for(const q of w.d)if(q.e&&q.e.fz>0&&open(q.e)){fx({k:'cut',x:q.e.x,y:q.e.y,a:q.a+1,l:.2,cap:14,c:'#dff7ff'});Z(r,q.e,.08+.06*c[2]);}
  if(c[4])every(r,f,'ww',9,dt,()=>{for(const q of w.d)if(!(q.off>0)){fx({k:'ice',x:q.x,y:q.y,r:9,l:.5,cap:14});area(r,q.x,q.y,9,e=>{e.fs=Math.min(5,(e.fs||0)+Math.ceil(1+c[4]/2));slow(r,e,1);});}});
  if(c[6]&&r.fl.some(q=>q.k==='ice'))for(const q of w.d)q.cd-=dt*.06*c[6];});

T('drone','mortar',[
 ['Laser Marks','Marked enemies are easy to hit. They take more damage from drones.','Extra hit',dm(.05,.05)],
 ['Follow-up','The drone that placed the mark dives in right behind the shell.','Dive',dm(.3,.12)],
 ['Bracketing','Two more shells land left and right of the mark.','Each shell',L=>x1(.2+.1*L)+' damage'],
 ['Priority Target','A mark on a boss calls the whole battery.','Extra shells',L=>''+(1+L)],
 ['Smoke Trail','Shells leave a line of fire from the drone to the mark.','Line',dm(.2,.1)],
 ['Danger Close','Every 14 seconds the swarm marks everything it sees.','Shells',L=>''+(6+2*L)]],
(r,w,u,dt,f,c)=>{const sh=f.sx=f.sx||[],l=f.mw=f.mw||[];for(const m of f.mk||[])if(!m.x0){m.x0=1;l.push(m);}f.mw=l.filter(m=>m.t<1);/* de inslag ruimt het merk op, daarom een eigen lijst */for(const m of l){if(!m.x1){m.x1=1;m.ox=m.q?m.q.x:0;m.oy=m.q?m.q.y:0;if(c[4]&&m.e.T.boss)for(let i=0;i<=c[4];i++)sh.push({x:m.x+(G.rnd()-.5)*16,y:m.y+(G.rnd()-.5)*16,t:1.1+i*.12,m:1});}
    if(c[1]&&open(m.e)&&(m.k1=(m.k1||.3)-dt)<=0){m.k1=.3;Z(r,m.e,.05+.05*c[1]);}
    if(m.t>=1&&!m.x2){m.x2=1;const a=Math.atan2(m.y-m.oy,m.x-m.ox);if(c[3])for(const s of [-1,1])sh.push({x:m.x+Math.cos(a+s*1.57)*u.S*1.4,y:m.y+Math.sin(a+s*1.57)*u.S*1.4,t:.12,m:.2+.1*c[3]});if(c[2]&&m.q){fx({k:'zap',x:m.q.x,y:m.q.y,x2:m.x,y2:m.y,l:.25,cap:24,w:2.4});if(open(m.e))Z(r,m.e,.3+.12*c[2]);}if(c[5]){fx({k:'zap',x:m.ox,y:m.oy,x2:m.x,y2:m.y,l:.45,cap:24,c:'#ffb84a',w:3});onLine(r,m.ox,m.oy,m.x,m.y,3,e=>Z(r,e,.2+.1*c[5]));}}}
  for(const q of sh)if((q.t-=dt)<=0)boom(r,q.x,q.y,u.S*.9,q.m,'#e6e07a');f.sx=sh.filter(q=>q.t>0);
  if(c[6])every(r,f,'dc',14,dt,()=>{const l=inR(r);for(let i=0;i<6+2*c[6]&&l.length;i++){const e=l[i%l.length];f.sx.push({x:e.x+(G.rnd()-.5)*6,y:e.y+(G.rnd()-.5)*6,t:.3+i*.09,m:.9});fx({k:'ring',x:e.x,y:e.y,r:8,l:.5,c:'#e6e07a',cap:14});}});});

/* ---------- INFERNO EN TESLA ---------- */
T('inferno','tesla',[
 ['Ionized Air','The flame charges the air. Enemies inside it are slower.','Slowed for',L=>s1(.3+.2*L)],
 ['Plasma Pools','Burning ground turns to plasma and strikes enemies nearby.','Strike',dm(.12,.06)],
 ['Arc Flash','The last enemy in the chain gets everything that is left.','Flash',dm(.4,.2)],
 ['Plasma Balls','The chain grows round. A ball of plasma breaks off and drifts along the row.','A ball every',L=>s1(8-.7*L)],
 ['Fusion','Enemies that burn close together melt into one target. All of them feel every hit.','Shared',dm(.06,.04)],
 ['Star Core','The core ignites. Every 15 seconds a shell of plasma rolls over the field.','Shell',dm(1.5,.5)]],
(r,w,u,dt,f,c)=>{const b=r.e.filter(e=>open(e)&&e.brn>0);if(tk(f,'kk',.5,dt)){if(c[1])for(const e of b)slow(r,e,.3+.2*c[1]);if(c[5]&&b.length>2)for(const e of b.slice(0,24)){const n=around(r,e.x,e.y,12,4,o=>o===e||!(o.brn>0)).length;if(n)Z(r,e,(.06+.04*c[5])*n*.5);}}
  if(c[2]&&tk(f,'pp',.8,dt)){const p=[];for(const q of r.fl)if(q.k==='fire'){const e=around(r,q.x,q.y,q.r+10,1,()=>false)[0];if(e){p.push(q.x,q.y,e.x,e.y);Z(r,e,.12+.06*c[2]);}}arc(p.slice(0,80));}
  if(c[3]&&b.length&&tk(f,'af',1.6,dt)){const e=b.reduce((a,o)=>o.d>a.d?o:a);fx({k:'ring',x:e.x,y:e.y,r:11,l:.4,c:'#e6d0ff',cap:8});area(r,e.x,e.y,8,o=>Z(r,o,.4+.2*c[3]));}
  f.bl=f.bl||[];if(c[4])every(r,f,'pb',8-.7*c[4],dt,()=>{const e=b[0]||nearest(r,r.s.range);f.bl.push({x:e.x*.4,y:e.y*.4,a:e.a,t:6,k:0});});for(const q of f.bl){q.t-=dt;q.x+=Math.cos(q.a)*13*dt;q.y+=Math.sin(q.a)*13*dt;if((q.k-=dt)<=0){q.k=.35;fx({k:'ring',x:q.x,y:q.y,r:7,l:.35,c:'#c07bff',cap:14});const p=[];for(const e of around(r,q.x,q.y,18,3,()=>false)){p.push(q.x,q.y,e.x,e.y);e.brn=Math.max(e.brn||0,1.5);Z(r,e,.35);}arc(p);}}f.bl=f.bl.filter(q=>q.t>0);
  if(c[6])every(r,f,'sc',15,dt,()=>{f.sh={d:4,h:new Set()};});if(f.sh){const q=f.sh;q.d+=55*dt;if((q.k=(q.k||0)-dt)<=0){q.k=.08;fx({k:'ring',x:0,y:0,r:q.d,l:.25,c:'#d9a8ff',cap:8});}for(const e of r.e.slice())if(open(e)&&e.d<=q.d&&!q.h.has(e.id)){q.h.add(e.id);e.brn=Math.max(e.brn||0,2);Z(r,e,1.5+.5*c[6]);}if(q.d>r.s.range*1.15)f.sh=null;}});

T('prism','tesla',[
 ['Charged Light','The beam itself carries current and jumps to one more enemy.','Jump',dm(.05,.03)],
 ['Quick Charge','A hot beam charges its target faster.','Charge',L=>'+'+7*L+'% speed'],
 ['Ground Current','Each discharge leaves the spot charged.','Ground',L=>pc(.08+.05*L)+' damage / s'],
 ['Resonant Discharge','A discharge that hits the same enemy again hits harder, up to 5 times.','Each time',dm(.05,.05)],
 ['Orbiting Ions','Ions break loose and circle the target. They strike what comes near.','Ions',L=>''+(1+Math.ceil(L/2))],
 ['Particle Beam','Every 12 seconds all charge leaves at once, in a straight line through the field.','Beam',dm(2,.6)]],
(r,w,u,dt,f,c)=>{for(const b of w.b){if(!open(b.e))continue;const e=b.e;if(c[2])b.c=(b.c||0)+dt*.07*c[2]*(1+b.h)/1.6;const was=b.lc||0;b.lc=b.c||0;if(was>b.lc+.3){if(c[3])patch(r,'volt',e.x,e.y,8,4,.08+.05*c[3]);if(c[4]){e.rd=Math.min(5,(e.rd||0)+1);Z(r,e,(.05+.05*c[4])*e.rd*2);}}
    if(c[1]&&(b.jk=(b.jk||0)-dt)<=0){b.jk=.3;const o=around(r,e.x,e.y,u.J,1,o=>o===e)[0];if(o){arc([e.x,e.y,o.x,o.y]);Z(r,o,(.05+.03*c[1])*(1+b.h));}}}
  const t=w.b[0];if(c[5]&&t&&open(t.e)){f.io=(f.io||0)+dt*3;const n=1+Math.ceil(c[5]/2);if(tk(f,'ik',.3,dt))for(let i=0;i<n;i++){const a=f.io+i*TAU/n,x=t.e.x+Math.cos(a)*12,y=t.e.y+Math.sin(a)*12,o=around(r,x,y,9,1,()=>false)[0];fx({k:'ring',x,y,r:3,l:.3,c:'#e6b8ff',cap:14});if(o){arc([x,y,o.x,o.y]);Z(r,o,.18);}}}
  if(c[6])every(r,f,'pb',12,dt,()=>{const e=best(r,r.s.range,e=>e.hp),x=Math.cos(e.a)*112,y=Math.sin(e.a)*112;for(const k of [0,1])fx({k:'zap',x:0,y:0,x2:x,y2:y,l:.55,cap:24,c:k?'#ffffff':'#d58cff',w:k?2:7});arc([0,0,x,y],'tesla',6);onLine(r,0,0,x,y,5,o=>Z(r,o,2+.6*c[6]));});});

T('cryo','tesla',[
 ['Cold Wires','The colder the wire, the better it conducts. Conductors last longer.','Extra time',L=>s1(L)],
 ['Ice Lightning','A bolt that hits a frozen enemy splits off to one that is not.','Split',dm(.2,.12)],
 ['Superfluid','Enemies between two conductors lose their footing and slide back.','Slide',L=>(1+.5*L).toFixed(1)+' m'],
 ['Levitation','The field lifts what it freezes. Frozen enemies next to a conductor hang in the air and stay frozen.','Longer frozen',L=>s1(.15*L)],
 ['Persistent Current','The current never stops running between the conductors.','Current',L=>x1(.06+.04*L)+' damage / 0.5 s'],
 ['Critical Point','With four conductors on the field the circuit collapses and freezes everything inside.','Collapse',dm(2,.7)]],
(r,w,u,dt,f,c)=>{const l=f.pd||[];if(c[1])for(const q of l)if(!q.x1){q.x1=1;q.t+=c[1];q.l+=c[1];}const o=l.slice().sort((a,b)=>Math.atan2(a.y,a.x)-Math.atan2(b.y,b.x));
  const pulse=f.on>0&&!(f.was>0);f.was=f.on;if(pulse){if(c[2]){const p=[];for(const e of inR(r).filter(e=>e.fz>0).slice(0,8)){const q=around(r,e.x,e.y,u.J,1,q=>q===e||q.fz>0)[0];if(q){p.push(e.x,e.y,q.x,q.y);Z(r,q,.2+.12*c[2]);}}arc(p);}if(c[4])for(const q of l)area(r,q.x,q.y,q.r+8,e=>{if(e.fz>0)freeze(r,e,Math.min(4,e.fz+.15*c[4]),1);});}
  if(o.length>1&&(c[3]||c[5])&&tk(f,'pc',.5,dt)){const p=[];for(let i=0;i<o.length-(o.length===2?1:0);i++){const a=o[i],b=o[(i+1)%o.length];if(c[5])p.push(a.x,a.y,b.x,b.y);onLine(r,a.x,a.y,b.x,b.y,3,e=>{if(c[5])Z(r,e,.06+.04*c[5]);if(c[3]&&!(e.sf>r.t)){e.sf=r.t+4;push(e,1+.5*c[3]);}});}arc(p,'arc',4);}
  f.cp=(f.cp===undefined?10:f.cp)-dt;if(c[6]&&l.length>=4&&f.cp<=0){f.cp=10;let x=0,y=0;for(const q of l){x+=q.x/l.length;y+=q.y/l.length;}let R=0;for(const q of l)R=Math.max(R,Math.hypot(q.x-x,q.y-y));R=Math.min(45,R+6);fx({k:'ice',x,y,r:R,l:.9});arc(l.flatMap(q=>[q.x,q.y,x,y]),'tesla',6);area(r,x,y,R,e=>{freeze(r,e,u.F||1.5,1);Z(r,e,2+.7*c[6]);});l.length=0;}});

T('mortar','tesla',[
 ['Heavy Thunder','Lightning hits harder where the shell lands.','Strike',dm(.25,.12)],
 ['Loud and Clear','Thunder follows lightning. Enemies inside a dome are stunned for a moment.','Stun',L=>s1(.1+.07*L)],
 ['Linked Domes','Domes that see each other pass their current on.','Between domes',dm(.1,.05)],
 ['Storm Shells','Every 5th shell brings its own cloud. Lightning strikes there three more times.','Each strike',dm(.35,.15)],
 ['Dome Burst','A dome does not fade. It bursts.','Burst',dm(.4,.2)],
 ['Thunder Front','Every 16 seconds a front of lightning walks over the field, away from the tower.','Front',dm(.8,.3)]],
(r,w,u,dt,f,c)=>{f.cl=f.cl||[];f.fr=f.fr||[];const strike=(x,y,m,R)=>{fx({k:'column',x,y,l:.3,c:'#e0c8ff',cap:14,s:G.rnd()*99});area(r,x,y,R||7,e=>Z(r,e,m));};
  for(const q of f.dm||[]){if(!q.x1){q.x1=1;if(c[1])strike(q.x,q.y,.25+.12*c[1]);if(c[2])area(r,q.x,q.y,q.r,e=>freeze(r,e,.1+.07*c[2]));if(c[4]&&(f.n=(f.n||0)+1)%5===0)f.cl.push({x:q.x,y:q.y,t:.6,n:3});if(c[5])f.fr.push({q,x:q.x,y:q.y,r:q.r});}}
  if(c[3]&&tk(f,'ld',.6,dt)){const l=f.dm||[],p=[];for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i];if((a.x-b.x)**2+(a.y-b.y)**2>55*55)continue;p.push(a.x,a.y,b.x,b.y);onLine(r,a.x,a.y,b.x,b.y,3,e=>Z(r,e,.1+.05*c[3]));}arc(p);}
  for(const q of f.cl){if((q.t-=dt)<=0){q.t=.5;q.n--;const e=around(r,q.x,q.y,18,1,()=>false)[0];strike(e?e.x:q.x,e?e.y:q.y,.35+.15*c[4]);}}f.cl=f.cl.filter(q=>q.n>0);
  f.fr=f.fr.filter(q=>{if(q.q.t>0)return true;fx({k:'ring',x:q.x,y:q.y,r:q.r*1.3,l:.45,c:'#e0c8ff',cap:10});area(r,q.x,q.y,q.r*1.2,e=>Z(r,e,.4+.2*c[5]));return false;});
  if(c[6])every(r,f,'tf',16,dt,()=>{f.tw={a:thick(r,16).a,d:14,k:0};});if(f.tw){const q=f.tw;if((q.k-=dt)<=0){q.k=.22;for(const i of [-1,0,1])strike(Math.cos(q.a+i*.32)*q.d,Math.sin(q.a+i*.32)*q.d,.8+.3*c[6],9);q.d+=11;}if(q.d>r.s.range*1.2)f.tw=null;}});

/* ---------- INFERNO ---------- */
T('inferno','prism',[
 ['Sunspots','Dark spots break open on the sun. Each one spits a flare at an enemy.','Flare',dm(.25,.12)],
 ['Gravity','The sun has mass. It draws enemies closer.','Pull',L=>(.6+.4*L).toFixed(1)+' m / s'],
 ['Focused Rays','Rays that hit the same enemy melt its armor.','Each ray',L=>'+'+pc(.03+.02*L)+' damage'],
 ['Corona','The edge of the sun grows and burns what passes by.','Corona',dm(.06,.04)],
 ['Red Giant','The sun swells for 5 seconds before every flare ring. Everything it touches keeps burning.','Swollen sun',dm(.1,.06)],
 ['Second Sun','The forge is ready. Another sun rises on the other side of the tower.','Second sun',L=>pc(.25+.12*L)+' power']],
(r,w,u,dt,f,c)=>{if(f.x===undefined)return;const sun=(x,y,k)=>{if(c[1]&&tk(f,'s'+k,1.1,dt)){const e=around(r,x,y,45,1,()=>false)[0];if(e){fx({k:'zap',x,y,x2:e.x,y2:e.y,l:.3,cap:12,c:'#ffd08a',w:2.6});area(r,e.x,e.y,5,o=>{o.brn=Math.max(o.brn||0,2);Z(r,o,(.25+.12*c[1])*k);});}}
    if(c[2])for(const e of around(r,x,y,32,14,()=>false)){const d=Math.hypot(e.x-x,e.y-y);if(d>6)drag(e,x,y,Math.min(1,(.6+.4*c[2])*dt/d));}
    if(c[4]&&tk(f,'c'+k,.25,dt))area(r,x,y,18,e=>{e.brn=Math.max(e.brn||0,1);Z(r,e,(.06+.04*c[4])*k);});};
  sun(f.x,f.y,1);if(c[3]&&tk(f,'fr',.25,dt))for(const e of f.ry||[])Z(r,e,.2*(.03+.02*c[3])*Math.min(6,f.ry.length));
  if(c[5]&&f.fl<5){if(tk(f,'rg',.25,dt)){fx({k:'ring',x:f.x,y:f.y,r:16+10*(1-f.fl/5),l:.3,c:'#ff8a4a',cap:8});area(r,f.x,f.y,16+10*(1-f.fl/5),e=>{e.brn=Math.max(e.brn||0,3);Z(r,e,.1+.06*c[5]);});}}
  if(c[6]){const k=.25+.12*c[6],x=-f.x,y=-f.y;sun(x,y,k);if(tk(f,'ss',.25,dt)){fx({k:'blast',x,y,r:6,l:.4,cap:14,c:'#ffb86b'});fx({k:'ring',x,y,r:11,l:.3,c:'#ffd08a',cap:8});area(r,x,y,12,e=>{e.brn=Math.max(e.brn||0,2);Z(r,e,.3*k);});for(const e of (f.ry||[]).slice(0,3)){fx({k:'zap',x,y,x2:e.x,y2:e.y,l:.25,cap:24,c:'#ffd08a',w:1});if(open(e))Z(r,e,.2*k);}}}});

T('inferno','cryo',[
 ['Hot and Cold','Metal hates change. Enemies that were just shocked stay weak.','Extra hit',dm(.2,.12)],
 ['Steam','Every shock leaves steam. Enemies inside it burn and slow down.','Steam',L=>pc(.08+.05*L)+' damage / s'],
 ['Hoarfrost','The cold stream covers the ground with ice.','Ice lasts',L=>s1(2+.6*L)],
 ['Shatterpoint','A shock at the edge of a frozen group runs through all of it.','Shock',dm(.3,.15)],
 ['Pressure','Steam wants out. After 12 shocks it blows away from the tower.','Blast',dm(1,.4)],
 ['Balance','Fire and ice turn together. The two streams leave a ring that shocks whoever crosses it.','Ring',dm(.5,.2)]],
(r,w,u,dt,f,c)=>{for(const e of r.e){if(!open(e))continue;if(e.shk>1.9&&!(e.sx>r.t)){e.sx=r.t+1;f.n=(f.n||0)+1;if(c[1])e.hc=1.5;if(c[2])patch(r,'smoke',e.x,e.y,8,3,.08+.05*c[2]);if(c[4]&&e.fz!==undefined){const l=around(r,e.x,e.y,20,6,o=>o===e||!(o.fz>0));for(const o of l){fx({k:'zap',x:e.x,y:e.y,x2:o.x,y2:o.y,l:.25,cap:24,c:'#dff7ff',w:1.4});Z(r,o,.3+.15*c[4]);}}}
    if(e.hc>0){e.hc-=dt;if((e.hk=(e.hk||0)-dt)<=0){e.hk=.5;Z(r,e,(.2+.12*c[1])/3);}}}
  if(c[3]&&f.up>.5&&tk(f,'hf',.5,dt)){const d=r.s.range*(.35+.5*G.rnd()),a=f.a+(G.rnd()-.5)*.5;patch(r,'ice',Math.cos(a)*d,Math.sin(a)*d,8,2+.6*c[3],0);}
  if(c[5]&&f.n>=12){f.n=0;f.pr={d:6,h:new Set()};}if(f.pr){const q=f.pr;q.d+=60*dt;if((q.k=(q.k||0)-dt)<=0){q.k=.07;fx({k:'ring',x:0,y:0,r:q.d,l:.25,c:'#eef6ff',cap:8});}for(const e of r.e.slice())if(open(e)&&e.d<=q.d&&!q.h.has(e.id)){q.h.add(e.id);push(e,3);Z(r,e,1+.4*c[5]);}if(q.d>r.s.range*.8)f.pr=null;}
  if(c[6]){const R=r.s.range*.6;if(tk(f,'bl',.3,dt)){for(let i=0;i<4;i++){const a=r.t*1.7+i*TAU/4;fx({k:i%2?'ice':'blast',x:Math.cos(a)*R,y:Math.sin(a)*R,r:4,l:.6,cap:14,c:'#ff9a4a'});}}for(const e of r.e)if(open(e)&&Math.abs(e.d-R)<2&&!(e.bx>r.t)){e.bx=r.t+2;fx({k:'shatter',x:e.x,y:e.y,l:.4,cap:10,s:e.id});Z(r,e,.5+.2*c[6]);}}});

T('mortar','inferno',[
 ['Burning Tails','Meteors burn on the way down. They light everything under their path.','Path',dm(.15,.08)],
 ['Fragments','A meteor breaks into pieces that fly on.','Each piece',dm(.2,.1)],
 ['Deep Pools','Pools eat into the ground. The larger they are, the hotter they burn.','At full size',L=>'+'+pc(.02*L)+' damage / 0.5 s'],
 ['Magma Bubbles','Bubbles rise in the pools and burst.','Bubble',dm(.3,.12)],
 ['Meteor Shower','Every 7th meteor opens the sky. A shower of small ones follows.','Meteors',L=>''+(3+L)],
 ['Extinction','Once every 40 seconds a meteor falls that nobody survives.','Impact',dm(5,2)]],
(r,w,u,dt,f,c)=>{const fall=(x,y,m,R)=>{fx({k:'zap',x:x+22,y:y-34,x2:x,y2:y,l:.35,cap:24,c:'#ffb84a',w:R/3});boom(r,x,y,R,m,'#ff9d3c',e=>{e.brn=Math.max(e.brn||0,3);});};
  for(const q of f.mt||[]){if(!q.x0){q.x0=1;f.nm=(f.nm||0)+1;}if(c[1]&&q.t>.5&&!q.x1){q.x1=1;onLine(r,q.x+20,q.y-20,q.x,q.y,4,e=>{e.brn=Math.max(e.brn||0,3);Z(r,e,.15+.08*c[1]);});}if(c[2]&&q.t+dt/.9>=1&&!q.x2){q.x2=1;(f.fg=f.fg||[]).push({x:q.x,y:q.y,t:.35});}}
  if(f.fg)f.fg=f.fg.filter(q=>{if((q.t-=dt)>0)return true;for(let i=0;i<3;i++){const a=q.x+i*TAU/3;fall(q.x+Math.cos(a)*13,q.y+Math.sin(a)*13,.2+.1*c[2],5);}return false;});
  const P=f.pl||[];if(c[3]&&tk(f,'dp',.5,dt))for(const q of P)area(r,q.x,q.y,q.r,e=>Z(r,e,.02*c[3]*Math.min(1,q.r/20)));if(c[4]&&P.length&&tk(f,'mb',.7,dt)){const q=P[Math.floor(G.rnd()*P.length)],a=G.rnd()*TAU,d=q.r*.7*G.rnd();boom(r,q.x+Math.cos(a)*d,q.y+Math.sin(a)*d,7,.3+.12*c[4],'#ff7a26');}
  if(c[5]&&f.nm>=7){f.nm=0;f.sw=3+c[5];}if(f.sw>0&&tk(f,'sk',.18,dt)){f.sw--;const e=rndE(r,r.s.range);if(e)fall(e.x,e.y,1,8);}
  if(c[6])every(r,f,'ex',40,dt,()=>{const e=thick(r,25);f.big={x:e.x,y:e.y,t:1.4};});if(f.big){if(tk(f,'bw',.2,dt))fx({k:'ring',x:f.big.x,y:f.big.y,r:30*f.big.t,l:.3,c:'#ff7a26',cap:8});if((f.big.t-=dt)<=0){const q=f.big;f.big=null;fall(q.x,q.y,5+2*c[6],30);patch(r,'fire',q.x,q.y,19,6,.4);}}});

/* ---------- PRISM LASER ---------- */
T('cryo','prism',[
 ['Clear Ice','The purer the ice, the farther the light goes.','Extra ray',dm(.08,.05)],
 ['Cold Light','Rays bring frost. An enemy in the light long enough freezes.','Freezes after',L=>s1(3.2-.3*L)],
 ['Hanging Prisms','Frozen enemies that die leave a prism in the air for 6 seconds.','Prism ray',dm(.12,.06)],
 ['Curtain','The rays weave a curtain across the field. It moves with the wind.','Curtain',L=>x1(.08+.04*L)+' damage / 0.3 s'],
 ['Midnight Sun','When everything glows, the light turns inward. Prisms burst after their time.','Burst',dm(.8,.3)],
 ['Polar Night','Every 18 seconds the sky lights up. Every ray hits every frozen enemy.','Polar light',dm(1,.4)]],
(r,w,u,dt,f,c)=>{for(const e of r.e)if(e.fz>0)watch(f,e);f.pr=f.pr||[];died(f,e=>{if(c[3]&&f.pr.length<8)f.pr.push({x:e.x,y:e.y,t:6});});const R=r.s.range;
  if(tk(f,'kk',.3,dt)){const hitBy=new Set();for(const q of f.ry||[])if(q[2])hitBy.add(q[2]);if(c[2])for(const e of hitBy){e.cl=(e.cl||0)+.3;if(e.cl>=3.2-.3*c[2]){e.cl=0;freeze(r,e,u.F?1.2:1,1);}}
    if(c[1]){const l=[...hitBy].slice(0,3);for(const e of l){const o=around(r,e.x,e.y,50,1,o=>hitBy.has(o))[0];if(o){fx({k:'zap',x:e.x,y:e.y,x2:o.x,y2:o.y,l:.3,cap:24,c:'#b8ffe9',w:1.2});Z(r,o,.08+.05*c[1]);}}}
    for(const q of f.pr){fx({k:'ring',x:q.x,y:q.y,r:4,l:.35,c:'#a8ffe6',cap:14});const e=around(r,q.x,q.y,40,1,()=>false)[0];if(e){fx({k:'zap',x:q.x,y:q.y,x2:e.x,y2:e.y,l:.3,cap:24,c:'#a8ffe6',w:1});Z(r,e,.12+.06*c[3]);}}
    if(c[4]){const a=r.t*.25,d=R*(.5+.25*Math.sin(r.t*.4)),n=6;let px,py;for(let i=0;i<=n;i++){const b=a+(i/n-.5)*1.8,k=d+Math.sin(r.t*1.3+i)*6,x=Math.cos(b)*k,y=Math.sin(b)*k;if(i){fx({k:'zap',x:px,y:py,x2:x,y2:y,l:.45,cap:24,c:i%2?'#a8ffe6':'#c9a8ff',w:2.2});onLine(r,px,py,x,y,3,e=>Z(r,e,.08+.04*c[4]));}px=x;py=y;}}}
  f.pr=f.pr.filter(q=>{if((q.t-=dt)>0)return true;if(c[5]){fx({k:'shatter',x:q.x,y:q.y,l:.5,cap:12,s:q.x});boom(r,q.x,q.y,12,.8+.3*c[5],'#a8ffe6');}return false;});
  if(c[6])every(r,f,'pn',18,dt,()=>{const l=inR(r).filter(e=>e.fz>0).slice(0,14);for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length];fx({k:'zap',x:a.x,y:a.y,x2:b.x,y2:b.y,l:.6,cap:24,c:i%2?'#a8ffe6':'#c9a8ff',w:3});fx({k:'column',x:a.x,y:a.y,l:.5,c:'#a8ffe6',cap:14,s:i});Z(r,a,1+.4*c[6]);}});});

T('mortar','prism',[
 ['Impact Point','The laser arrives with a blow.','Blow',dm(.6,.25)],
 ['Smart Targeting','Lasers no longer waste time. They move faster to the next enemy.','Speed',L=>'+'+15*L+'%'],
 ['Scorched Path','Where the laser went, the ground keeps burning.','Path',L=>pc(.1+.05*L)+' damage / s'],
 ['Crossfire','Two lasers near each other close the space between them.','Between lasers',L=>x1(.12+.06*L)+' damage / 0.25 s'],
 ['Second Satellite','Another satellite passes over.','Chance of one more laser',L=>14*L+'%'],
 ['Orbital Ring','Every 24 seconds the satellites join and draw a circle around the tower.','Circle',dm(.8,.3)]],
(r,w,u,dt,f,c)=>{const l=f.b||[],on=l.filter(q=>q.t>=.5);for(const q of l){if(!q.x0){q.x0=1;if(c[5]&&!q.cp&&G.rnd()<.14*c[5]){const e=rndE(r,r.s.range);if(e)l.push({x:e.x,y:e.y,t:0,k:0,e,h:0,cp:1,x0:1});}}if(q.t>=.5&&!q.x1){q.x1=1;if(c[1])boom(r,q.x,q.y,12,.6+.25*c[1],'#ffb0e0');}if(c[2]&&q.t>.5&&q.e&&open(q.e)){const dx=q.e.x-q.x,dy=q.e.y-q.y,d=Math.hypot(dx,dy);if(d>.5){const m=Math.min(d,22*.15*c[2]*dt);q.x+=dx/d*m;q.y+=dy/d*m;}}if(c[3]&&q.t>.5&&(q.pp=(q.pp||0)-dt)<=0){q.pp=.4;patch(r,'fire',q.x,q.y,6,4,.1+.05*c[3]);}}
  if(c[4]&&on.length>1&&tk(f,'xf',.25,dt))for(let i=1;i<on.length;i++){const a=on[i-1],b=on[i];if((a.x-b.x)**2+(a.y-b.y)**2>70*70)continue;fx({k:'zap',x:a.x,y:a.y,x2:b.x,y2:b.y,l:.26,cap:24,c:'#ffb0e0',w:1.8});onLine(r,a.x,a.y,b.x,b.y,3,e=>Z(r,e,.12+.06*c[4]));}
  if(c[6])every(r,f,'or',24,dt,()=>{f.oc={a:nearest(r,r.s.range).a,t:0,h:new Set()};});if(f.oc){const q=f.oc,R=r.s.range*.6;q.t+=dt/2.2;const a=q.a+q.t*TAU,x=Math.cos(a)*R,y=Math.sin(a)*R;if((q.k=(q.k||0)-dt)<=0){q.k=.06;fx({k:'column',x,y,l:.3,c:'#ffb0e0',cap:14,s:q.t});}area(r,x,y,11,e=>{if(q.h.has(e.id))return;q.h.add(e.id);e.fz=e.fz||0;Z(r,e,.8+.3*c[6]);});if((q.p=(q.p||0)-dt)<=0){q.p=.18;patch(r,'fire',x,y,7,4,.15);}if(q.t>=1)f.oc=null;}});

/* ---------- CRYO CANNON EN VENOM ---------- */
T('mortar','cryo',[
 ['Whirling Ice','Ice in the vortex cuts what it holds.','Cuts',L=>x1(.06+.03*L)+' damage / 0.3 s'],
 ['Long Reach','The storm pulls from farther away.','Reach',L=>'+'+3*L+' m'],
 ['Cold Shells','Shells that land in a vortex freeze and hit once more.','Extra blast',dm(.3,.15)],
 ['Collapse Ring','The collapse throws a ring of snow outward. It pushes the rest back.','Pushed back',L=>(2+L)+' m'],
 ['Twin Vortex','A collapsing vortex tears open a smaller one nearby.','Chance',L=>13*L+'%'],
 ['Snowed In','What stays behind is winter. The spot keeps freezing whoever walks in.','Lasts',L=>s1(2+L)]],
(r,w,u,dt,f,c)=>{const l=f.v||[];for(const q of l){if(c[1]&&(q.c1=(q.c1||0)-dt)<=0){q.c1=.3;area(r,q.x,q.y,16,e=>{Z(r,e,.06+.03*c[1]);});fx({k:'cut',x:q.x+(G.rnd()-.5)*18,y:q.y+(G.rnd()-.5)*18,a:G.rnd()*TAU,l:.3,cap:12,c:'#cfeeff'});}
    if(c[2])for(const e of around(r,q.x,q.y,30+3*c[2],20,o=>(o.x-q.x)**2+(o.y-q.y)**2<900))drag(e,q.x,q.y,dt*1.5);
    if(c[3])for(const b of w.sh)if(b.t>.95&&!b.cs&&(b.x-q.x)**2+(b.y-q.y)**2<30*30){b.cs=1;fx({k:'ice',x:b.x,y:b.y,r:9,l:.5,cap:10});area(r,b.x,b.y,9,e=>{freeze(r,e,.6,1);Z(r,e,.3+.15*c[3]);});}
    if(q.t+dt>=2&&!q.x1){q.x1=1;if(c[4]){fx({k:'ring',x:q.x,y:q.y,r:34,l:.6,c:'#ffffff',cap:8});for(const e of around(r,q.x,q.y,42,30,o=>(o.x-q.x)**2+(o.y-q.y)**2<(u.S*1.7)**2))push(e,2+c[4]);}
      if(c[5]&&!q.kid&&G.rnd()<.13*c[5]){const e=around(r,q.x,q.y,60,1,o=>(o.x-q.x)**2+(o.y-q.y)**2<900)[0];if(e)(f.nx=f.nx||[]).push({x:e.x,y:e.y,t:.6,s:G.rnd()*9,kid:1});}if(c[6])(f.wn=f.wn||[]).push({x:q.x,y:q.y,t:2+c[6],k:0});}}
  if(f.nx){l.push(...f.nx);f.nx=null;}if(f.wn){for(const q of f.wn){q.t-=dt;if((q.k-=dt)<=0){q.k=.8;patch(r,'storm',q.x,q.y,13,1,.05);patch(r,'ice',q.x,q.y,13,1,0);area(r,q.x,q.y,13,e=>{if(!(e.fz>0))freeze(r,e,.5,1);});}}f.wn=f.wn.filter(q=>q.t>0);}});

T('venom','drone',[
 ['Larger Nests','Bigger pools raise stronger hornets.','Each sting',dm(.15,.08)],
 ['Sting and Run','A hornet that lost its target returns to the tower and repairs it.','Repair',L=>(.03*L).toFixed(2)+'% / hornet / s'],
 ['Royal Venom','The 5th sting in the same enemy breaks through.','5th sting',dm(.8,.3)],
 ['Swarm Mind','When one hornet finds a boss, the others follow.','Damage to bosses',dm(.1,.08)],
 ['Hatching','An infected enemy that dies after a sting releases new hornets.','Chance',L=>8*L+'%'],
 ['The Queen','A queen rises from the largest pool. She drops eggs that burst into venom.','Egg',dm(.8,.3)]],
(r,w,u,dt,f,c)=>{const H=f.h||[];f.st=f.st||new Map();const b=r.e.find(e=>open(e)&&e.T.boss&&e.d<r.s.range*1.1);let idle=0;for(const h of H){if(c[4]&&b&&h.e!==b&&G.rnd()<dt*1.5)h.e=b;if(!h.e)idle++;const st=h.cd>(h.lc===undefined?9:h.lc)+.2&&h.e;h.lc=h.cd;if(st&&open(h.e)){const e=h.e;e.sg=(e.sg||0)+1;watch(f,e);if(c[1])Z(r,e,.15+.08*c[1]);if(c[4]&&e.T.boss)Z(r,e,.1+.08*c[4]);if(c[3]&&e.sg%5===0){fx({k:'venom',x:e.x,y:e.y,r:6,l:.4,cap:12});Z(r,e,.8+.3*c[3]);}}}
  if(c[2]&&idle)r.hp=Math.min(r.s.hp,r.hp+r.s.hp*.0003*c[2]*idle*dt);died(f,e=>{if(c[5]&&e.sg&&H.length<26&&G.rnd()<.08*c[5])for(let i=0;i<2;i++)H.push({x:e.x,y:e.y,a:G.rnd()*TAU,e:null,cd:.4,t:7,o:G.rnd()*TAU});});
  if(c[6]){const p=w.po.slice().sort((a,b)=>b.r-a.r)[0];if(!f.qn&&p)f.qn={x:p.x,y:p.y,k:2,a:0};const q=f.qn;if(q){q.a+=dt*.7;const R=r.s.range*.5,X=Math.cos(q.a)*R,Y=Math.sin(q.a)*R;q.x+=(X-q.x)*Math.min(1,dt);q.y+=(Y-q.y)*Math.min(1,dt);if((q.d=(q.d||0)-dt)<=0){q.d=.12;fx({k:'cut',x:q.x-3,y:q.y,a:q.a+2+Math.sin(r.t*30)*.5,l:.16,cap:14,c:'#8dff7a'});fx({k:'cut',x:q.x+3,y:q.y,a:q.a+1.1-Math.sin(r.t*30)*.5,l:.16,cap:14,c:'#dfff8a'});}if((q.k-=dt)<=0){q.k=2.6;const e=around(r,q.x,q.y,45,1,()=>false)[0];if(e){fx({k:'spore',x:q.x,y:q.y,x2:e.x,y2:e.y,l:.3,cap:14});fx({k:'venom',x:e.x,y:e.y,r:10,l:.6,cap:12});area(r,e.x,e.y,10,o=>{if(w.dose)w.dose(o,1);Z(r,o,.8+.3*c[6]);});}}}}});

T('venom','tesla',[
 ['Conductive Venom','Each layer of poison makes an enemy a better wire.','For each layer',dm(.03,.02)],
 ['Bubbling Current','Charged pools boil. They throw drops at enemies nearby.','A drop every',L=>s1(4-.4*L)],
 ['Shocked Awake','Lightning keeps the poison working longer.','Extra poison',L=>s1(.3+.2*L)],
 ['Charged Streams','Current runs down the creeping streams, all the way to the back.','Stream',dm(.12,.07)],
 ['Swamp Lights','Lights rise from the pools and drift to the enemy. They burst on contact.','Light',dm(.35,.15)],
 ['Living Circuit','Pools, streams and enemies form one circuit. It discharges every 12 seconds.','Discharge',dm(1,.4)]],
(r,w,u,dt,f,c)=>{const go=w.po.some(q=>q.el>.45);const pulse=go&&!f.g0;f.g0=go;for(const q of w.po)if(q.el>0)q.el-=dt*.5;
  if(pulse)for(const e of w.inf)if(open(e)){if(c[1])Z(r,e,(.03+.02*c[1])*e.vl);if(c[3])e.vt+=.3+.2*c[3];}
  if(c[2]&&w.po.length&&tk(f,'bc',4-.4*c[2],dt)){const q=w.po[Math.floor(G.rnd()*w.po.length)],e=around(r,q.x,q.y,38,1,()=>false)[0];if(e){w.sh.push({x0:q.x,y0:q.y,x:e.x,y:e.y,t:0,s:.7});arc([q.x,q.y,e.x,e.y]);}}
  if(c[4]&&tk(f,'cs',.8,dt)){const p=[];for(const q of w.st)for(let i=0;i+3<q.p.length;i+=2){if(p.length<80)p.push(q.p[i],q.p[i+1],q.p[i+2],q.p[i+3]);onLine(r,q.p[i],q.p[i+1],q.p[i+2],q.p[i+3],2.5,e=>Z(r,e,.12+.07*c[4]));}arc(p);}
  f.li=f.li||[];if(c[5]&&w.po.length&&f.li.length<8&&tk(f,'lt',1.3,dt)){const q=w.po[Math.floor(G.rnd()*w.po.length)];f.li.push({x:q.x,y:q.y,t:6,k:0});}for(const q of f.li){q.t-=dt;const e=around(r,q.x,q.y,60,1,()=>false)[0];if(e){const dx=e.x-q.x,dy=e.y-q.y,d=Math.hypot(dx,dy)||1;q.x+=dx/d*15*dt;q.y+=dy/d*15*dt;if(d<3+e.sz*.5){q.t=0;fx({k:'ring',x:q.x,y:q.y,r:9,l:.4,c:'#e2d9ff',cap:10});area(r,q.x,q.y,8,o=>Z(r,o,.35+.15*c[5]));}}if((q.k-=dt)<=0){q.k=.3;fx({k:'ring',x:q.x,y:q.y,r:3,l:.4,c:'#d0c4ff',cap:14});}}f.li=f.li.filter(q=>q.t>0);
  if(c[6])every(r,f,'lc',12,dt,()=>{const l=w.inf.filter(open).sort((a,b)=>a.a-b.a).slice(0,30),p=[];l.forEach((e,i)=>{const o=l[(i+1)%l.length];p.push(e.x,e.y,o.x,o.y);Z(r,e,1+.4*c[6]);});for(const q of w.po.slice(0,6))p.push(0,0,q.x,q.y);arc(p,'tesla',6);});});

T('venom','inferno',[
 ['Green Fire','The flames eat the poison. Every layer burns hotter.','For each layer',dm(.02,.015)],
 ['Fuse','A burning pool lights the streams that touch it. Fire races to the back of the row.','Fuse',dm(.3,.15)],
 ['Fumes','Smoke from a burned pool poisons whoever breathes it.','Fumes last',L=>s1(2+.6*L)],
 ['Firedamp','Gas collects under the ground. A pool that explodes near another sets off the gas in between.','Between pools',dm(.5,.2)],
 ['Fever','Burning and poisoned at once, an enemy carries the fire along.','Spread',L=>(4+L)+' m'],
 ['Swamp Fire','Every 20 seconds the whole swamp burns at once.','All pools',dm(.8,.3)]],
(r,w,u,dt,f,c)=>{const on=w.po.filter(q=>q.fire>0);if(on.length&&tk(f,'gf',.25,dt))for(const q of on){if(c[1]||c[5])area(r,q.x,q.y,q.r*1.1,e=>{if(c[1])Z(r,e,(.02+.015*c[1])*(e.vl||1));if(c[5])e.fv=2;});if(c[2])for(const s of w.st)if(!s.lit){for(let i=0;i<s.p.length;i+=2)if((s.p[i]-q.x)**2+(s.p[i+1]-q.y)**2<(q.r+4)**2){s.lit=1;(f.fu=f.fu||[]).push({p:s.p.slice(i),i:0,k:0});break;}}}
  if(f.fu){for(const q of f.fu){if((q.k-=dt)>0)continue;q.k=.05;const x=q.p[q.i*2],y=q.p[q.i*2+1];q.i++;fx({k:'blast',x,y,r:5,l:.35,cap:18,c:'#c8ff3c'});area(r,x,y,5,e=>{if(e.fz2>r.t)return;e.fz2=r.t+.5;Z(r,e,.3+.15*c[2]);});}f.fu=f.fu.filter(q=>q.i*2+1<q.p.length);}
  if(c[5]&&tk(f,'fv',.5,dt))for(const e of r.e)if(e.fv>0&&open(e)){e.fv-=.5;Z(r,e,.1);const o=around(r,e.x,e.y,4+c[5],1,o=>o===e||o.fv>0||!(o.vt>0))[0];if(o){o.fv=2;fx({k:'zap',x:e.x,y:e.y,x2:o.x,y2:o.y,l:.25,cap:24,c:'#ffc93c',w:1.4});}}
  const seen=f.pl||(f.pl=new Set());for(const q of on)seen.add(q);for(const q of seen)if(!(q.fire>0)){seen.delete(q);if(c[3])patch(r,'smoke',q.x,q.y,q.r*1.1,2+.6*c[3],.12);if(c[4]){const o=w.po.filter(o=>o!==q&&o.t>0).sort((a,b)=>(a.x-q.x)**2+(a.y-q.y)**2-(b.x-q.x)**2-(b.y-q.y)**2)[0];if(o){for(let i=1;i<4;i++)fx({k:'blast',x:q.x+(o.x-q.x)*i/4,y:q.y+(o.y-q.y)*i/4,r:7,l:.35+.08*i,cap:18,c:'#ffc93c'});onLine(r,q.x,q.y,o.x,o.y,6,e=>Z(r,e,.5+.2*c[4]));}}}
  if(c[6])every(r,f,'sf',20,dt,()=>{for(const q of w.po)boom(r,q.x,q.y,q.r*1.2,.8+.3*c[6],'#c8ff3c',e=>{e.fv=2;});});});

T('venom','prism',[
 ['Corrosive Light','The ray eats armor. Its main target takes a little more every second.','Each second, up to 10',dm(.01,.008)],
 ['Etched Ground','The ray cuts a groove in the ground. Venom fills it.','Groove',L=>s1(2+.5*L)],
 ['Bending Rays','Rays curve toward enemies that are not infected yet and infect them.','Extra rays',L=>''+Math.ceil(L/2)],
 ['Pool Lens','A pool under the ray works like a lens and sends light to the enemies around it.','Lens',dm(.12,.07)],
 ['Dissolve','Ordinary enemies with little health left dissolve in the light.','Below',L=>3*L+'% health'],
 ['Acid Star','The ray splits in every direction at once, every 10 seconds.','Star',dm(.8,.3)]],
(r,w,u,dt,f,c)=>{const e=f.e;if(!e||!open(e))return;if(f.le!==e){f.le=e;f.tm=0;}f.tm=Math.min(10,(f.tm||0)+dt);const go=tk(f,'kk',.25,dt);if(go){if(c[1])Z(r,e,(.01+.008*c[1])*f.tm);if(c[3])for(const o of around(r,e.x,e.y,50,Math.ceil(c[3]/2),o=>o===e||o.vt>0)){fx({k:'zap',x:e.x,y:e.y,x2:o.x,y2:o.y,l:.25,cap:24,c:'#f6a0ff',w:1.2});if(w.dose)w.dose(o,1);Z(r,o,.1);}
    if(c[4])for(const q of w.po)if((q.x-e.x)**2+(q.y-e.y)**2<(q.r+4)**2){const l=around(r,q.x,q.y,q.r+26,4,o=>o===e);for(const o of l){fx({k:'zap',x:q.x,y:q.y,x2:o.x,y2:o.y,l:.25,cap:24,c:'#e2ff8a',w:1});Z(r,o,.12+.07*c[4]);}break;}
    if(c[5])for(const o of [e,...(f.ry||[])])if(open(o)&&!o.T.boss&&!o.T.heavy&&o.hp<o.max*.03*c[5]){fx({k:'splat',x:o.x,y:o.y,r:8,l:.45,cap:14});hit(r,o,o.hp*50/r.s.dmg);}}
  if(c[2]&&tk(f,'eg',1.2,dt)&&w.st.length<14){const a=e.a,n=6,p=[];for(let i=1;i<=n;i++)p.push(Math.cos(a)*e.d*(.35+.65*i/n),Math.sin(a)*e.d*(.35+.65*i/n));w.st.push({x:e.x,y:e.y,a,L:0,sp:0,seen:new Set(),p,g:0,t:2+.5*c[2],k:.2,id:G.rnd()*99});}
  if(c[6])every(r,f,'as',10,dt,()=>{for(let i=0;i<8;i++){const a=i*TAU/8+r.t,x=e.x+Math.cos(a)*55,y=e.y+Math.sin(a)*55;fx({k:'zap',x:e.x,y:e.y,x2:x,y2:y,l:.5,cap:24,c:i%2?'#f6a0ff':'#e2ff8a',w:3});onLine(r,e.x,e.y,x,y,3,o=>{if(o===e)return;if(w.dose)w.dose(o,1);Z(r,o,.8+.3*c[6]);});}});});

T('venom','cryo',[
 ['Frozen Sap','Needles stick in what they hit and keep it cold.','Slowed for',L=>s1(.6+.3*L)],
 ['Thorns','Ice grows thorns while it is solid. Enemies that walk into it get hurt.','Thorns',dm(.15,.08)],
 ['Cold Storage','A frozen pool saves the poison. Enemies inside take it all when it bursts.','For each layer',dm(.1,.06)],
 ['Ice Roots','Frost runs from one pool to the next and freezes it as well.','Chance',L=>12*L+'%'],
 ['Splinter Seeds','Where a needle ends, a new puddle forms.','Chance',L=>6*L+'%'],
 ['Permafrost Blight','Every 18 seconds the streams freeze and burst from front to back.','Burst',dm(.8,.3)]],
(r,w,u,dt,f,c)=>{for(const b of f.nd||[]){if(c[1]&&b.h.size>(b.s||0)){b.s=b.h.size;area(r,b.x,b.y,4,e=>slow(r,e,.6+.3*c[1]));}if(c[5]&&b.t<=dt&&!b.x1){b.x1=1;if(G.rnd()<.06*c[5]&&w.sh.length<40)w.sh.push({x0:b.x,y0:b.y,x:b.x,y:b.y,t:.8,s:.6});}}
  const th=c[2]&&tk(f,'th',.4,dt);for(const q of w.po){if(q.ice>0){if(!q.x1){q.x1=1;q.hold=[];area(r,q.x,q.y,q.r,e=>q.hold.push(e));if(c[4]&&G.rnd()<.12*c[4]){const o=w.po.filter(o=>!(o.ice>0)&&o!==q&&o.r>3).sort((a,b)=>(a.x-q.x)**2+(a.y-q.y)**2-(b.x-q.x)**2-(b.y-q.y)**2)[0];if(o){o.ice=1.6;o.t=Math.max(o.t,1.8);fx({k:'zap',x:q.x,y:q.y,x2:o.x,y2:o.y,l:.5,cap:24,c:'#a6ffd8',w:2.4});area(r,o.x,o.y,o.r,e=>{freeze(r,e,u.F,1);Z(r,e,.6);});}}}if(th)area(r,q.x,q.y,q.r+3,e=>Z(r,e,.15+.08*c[2]));if(q.ice<=dt*1.5&&!q.x2){q.x2=1;if(c[3])for(const e of q.hold)if(open(e))Z(r,e,(.1+.06*c[3])*(e.vl||1)*2);}}}
  if(c[6])every(r,f,'pb',18,dt,()=>{f.pf=w.st.map(s=>({p:s.p.slice(),i:0,k:0}));});if(f.pf){for(const q of f.pf){if((q.k-=dt)>0)continue;q.k=.07;const x=q.p[q.i*2],y=q.p[q.i*2+1];q.i++;fx({k:'ice',x,y,r:7,l:.45,cap:14});area(r,x,y,7,e=>{if(e.pb>r.t)return;e.pb=r.t+.6;freeze(r,e,.8,1);Z(r,e,.8+.3*c[6]);});}f.pf=f.pf.filter(q=>q.i*2+1<q.p.length);}});

T('venom','mortar',[
 ['Heavy Drops','The shell pushes venom deep into the armor.','Extra layers',L=>''+Math.ceil(L/2)],
 ['Rolling Barrel','A shell that lands rolls on, away from the tower, and leaks.','Roll',dm(.2,.1)],
 ['Delayed Fuse','Puddles from a shell hide a charge that goes off later.','Charge',dm(.35,.15)],
 ['Toxic Cloud','Blasts leave a cloud. Enemies lose their way and get infected.','Cloud lasts',L=>s1(2+.6*L)],
 ['Saturation','Every 6th salvo falls on one spot.','Extra shells',L=>''+(1+L)],
 ['Plague Shell','Every 30 seconds one shell fills a quarter of the field.','Plague',dm(2,.8)]],
(r,w,u,dt,f,c)=>{f.rl=f.rl||[];f.ch=f.ch||[];for(const q of f.s||[]){if(q.t+dt/1.1>=1&&!q.x1){q.x1=1;f.n=(f.n||0)+1;if(c[1])area(r,q.x,q.y,u.S*1.4,e=>{for(let i=0;i<Math.ceil(c[1]/2);i++)if(w.dose)w.dose(e,1);});if(c[2])f.rl.push({x:q.x,y:q.y,a:Math.atan2(q.y,q.x),d:0,h:new Set(),k:0});if(c[3])for(let i=0;i<5;i++){const a=q.x+i*TAU/5;f.ch.push({x:q.x+Math.cos(a)*u.S*1.7,y:q.y+Math.sin(a)*u.S*1.7,t:1.6+i*.15});}if(c[4])patch(r,'smoke',q.x,q.y,u.S*1.5,2+.6*c[4],.1);if(c[5]&&f.n%6===0)f.sat={x:q.x,y:q.y,n:1+c[5],k:.3};}}
  for(const q of f.rl){const m=24*dt;q.x+=Math.cos(q.a)*m;q.y+=Math.sin(q.a)*m;q.d+=m;if((q.k-=dt)<=0){q.k=.18;fx({k:'splat',x:q.x,y:q.y,r:5,l:.35,cap:14});}area(r,q.x,q.y,4,e=>{if(q.h.has(e.id))return;q.h.add(e.id);if(w.dose)w.dose(e,1);Z(r,e,.2+.1*c[2]);});}f.rl=f.rl.filter(q=>q.d<40);
  f.ch=f.ch.filter(q=>{if((q.t-=dt)>0)return true;boom(r,q.x,q.y,7,.35+.15*c[3],'#ffe45c',e=>w.dose&&w.dose(e,1));return false;});
  if(f.sat&&(f.sat.k-=dt)<=0){const q=f.sat;q.k=.16;q.n--;fx({k:'venom',x:q.x,y:q.y,r:u.S*1.2,l:.5,cap:12});area(r,q.x+(G.rnd()-.5)*8,q.y+(G.rnd()-.5)*8,u.S*1.2,e=>Z(r,e,.8));if(q.n<=0)f.sat=null;}
  if(c[6])every(r,f,'pl',30,dt,()=>{const e=thick(r,30);f.pg={x:e.x*.9,y:e.y*.9,t:1};});if(f.pg){if(tk(f,'pw',.2,dt))fx({k:'ring',x:f.pg.x,y:f.pg.y,r:34,l:.35,c:'#ffe45c',cap:8});if((f.pg.t-=dt)<=0){const q=f.pg;f.pg=null;for(const [d,n] of [[0,1],[18,6]])for(let i=0;i<n;i++){const a=i*TAU/n;fx({k:'venom',x:q.x+Math.cos(a)*d,y:q.y+Math.sin(a)*d,r:16,l:.8,cap:14});if(w.sh.length<40)w.sh.push({x0:q.x,y0:q.y,x:q.x+Math.cos(a)*d,y:q.y+Math.sin(a)*d,t:.5,s:.95});}area(r,q.x,q.y,34,e=>{if(w.dose){w.dose(e,1);w.dose(e,1);}Z(r,e,2+.8*c[6]);});}}});
if(typeof module!=='undefined'&&module.exports)module.exports=WP;

/* ---------- MAGNETAR ---------- */
const {loop,chain,shell,round}=WP.lib;
T('magnet','tesla',[
 ['Tighter Winding','The coil needs fewer collisions to fill up.','Collisions',L=>''+Math.round(8-.8*L)],
 ['Eddy Currents','Magnetic enemies spark when the ring rolls over them.','Each spark',dm(.15,.07)],
 ['Induction','The ring slows every enemy that it passes.','Slowed for',L=>s1(.6+.4*L)],
 ['Return Current','At the edge the ring turns around and rolls back.','On the way back',L=>pc(.2+.1*L)+' damage'],
 ['Spark Gap','Every collision throws off a spark to three enemies nearby.','Spark',dm(.2,.09)],
 ['Perpetual Motion','The coil never stops. Two arms of lightning keep turning around the tower.','Arm',L=>x1(.12+.06*L)+' damage / 0.3 s']],
(r,w,u,dt,f,c)=>{f.on=c[3]?e=>slow(r,e,.6+.4*c[3]):null;if(c[2])for(const q of f.rg)for(const o of r.e)if(o.mag>0&&open(o)&&q.sk!==o&&Math.abs(Math.hypot(o.x,o.y)-q.d)<2&&!(o.esk>r.t)){o.esk=r.t+1;const e=around(r,o.x,o.y,20,1,p=>p===o)[0];if(e){arc([o.x,o.y,e.x,e.y],'arc',12);Z(r,e,.15+.07*c[2]);}}
  if(c[4]&&f.dn)for(const q of f.dn)f.rg.push({d:q.d-2,b:1,h:new Set(),m:.2+.1*c[4],s:q.s});
  if(c[5]&&f.hit){const p=[];for(const e of around(r,f.cx,f.cy,26,3,()=>false)){p.push(f.cx,f.cy,e.x,e.y);Z(r,e,.2+.09*c[5]);}arc(p,'arc',10);}f.hit=0;
  if(c[6]){f.ar=(f.ar||0)+1.1*dt;if(tk(f,'ak',.3,dt)){const L=r.s.range*.7,p=[];for(const o of [0,Math.PI]){const x=Math.cos(f.ar+o)*L,y=Math.sin(f.ar+o)*L;p.push(0,0,x,y);onLine(r,0,0,x,y,3.5,e=>Z(r,e,.12+.06*c[6]));}arc(p,'arc',10);}}});

T('magnet','inferno',[
 ['Brighter Loops','The loops burn hotter.','Extra damage',L=>x1(.05+.04*L)+' / 0.25 s'],
 ['Taller Loops','The field stretches. The loops reach farther out.','Reach',L=>pc(.8+.05*L)+' of your range'],
 ['Falling Fire','Drops of fire fall from the top of every loop and keep burning.','Fire',L=>x1(.15+.06*L)+' damage / s'],
 ['Hot Poles','Magnetic enemies inside a loop start to glow and burn whoever is near them.','Each pole',dm(.08,.05)],
 ['Eruption','Now and then a loop tears loose and bursts at its highest point.','Burst',dm(1.2,.5)],
 ['Corona','The tower wears a crown of fire. Enemies that come close burn in it.','Corona',L=>x1(.1+.06*L)+' damage / 0.25 s']],
(r,w,u,dt,f,c)=>{const top=i=>loop(f.a+i*TAU/3,f.H,.5);if(c[1]&&f.on&&f.on!==f.lo){f.lo=f.on;for(const e of f.on)Z(r,e,.05+.04*c[1]);}
  if(c[3]&&tk(f,'fk',1.1,dt)){f.fi=((f.fi||0)+1)%3;const [x,y]=top(f.fi);patch(r,'fire',x,y,8,4,.15+.06*c[3]);}
  if(c[4]&&tk(f,'hk',.5,dt)){let n=0;for(const q of r.e){if(n>=12)break;if(!(q.mag>0)||!open(q))continue;const a=Math.abs(near(Math.atan2(q.y,q.x),f.a)%(TAU/3));if(a>.7&&a<TAU/3-.7||Math.hypot(q.x,q.y)>f.H)continue;n++;fx({k:'burn',x:q.x,y:q.y,l:.4,cap:12});area(r,q.x,q.y,5,e=>Z(r,e,.08+.05*c[4]));}}
  if(c[5])every(r,f,'ek',11,dt,()=>{const i=Math.floor(G.rnd()*3),[x,y]=top(i);boom(r,x,y,14,1.2+.5*c[5],'#ff9270',e=>{e.brn=Math.max(e.brn||0,2);});patch(r,'fire',x,y,11,3,.2);});
  if(c[6]&&tk(f,'ck',.25,dt)){const R=f.cr=r.s.range*.36;for(const e of r.e.slice())if(open(e)&&e.d<R+2){e.brn=Math.max(e.brn||0,1);Z(r,e,.1+.06*c[6]);}}});

T('magnet','prism',[
 ['First Contact','The beam is brightest where it leaves the tower. The first enemy burns harder.','First enemy',L=>x1(.08+.05*L)+' damage / 0.25 s'],
 ['Longer Path','The field carries the light farther, to more enemies.','Extra enemies',L=>'+'+L],
 ['Hot Bends','Light spills out in every bend and burns the enemies beside it.','Each bend',L=>x1(.05+.03*L)+' damage / 0.25 s'],
 ['Second Path','A second beam looks for its own way, starting at the strongest enemy.','Second beam',L=>pc(.2+.1*L)+' damage'],
 ['Overexposure','An enemy that dies in the beam bursts into light.','Burst',dm(.7,.3)],
 ['Closed Loop','Every 15 seconds the beam bites its own tail. For 4 seconds it circles the tower.','Circle',L=>x1(.15+.08*L)+' damage / 0.25 s']],
(r,w,u,dt,f,c)=>{const l=f.l||[];for(const e of l)watch(f,e);died(f,e=>{if(c[5]&&e.d<=r.s.range*1.1)boom(r,e.x,e.y,11,.7+.3*c[5],'#e6a6ff');});
  if(tk(f,'bk',.25,dt)){const h=1+(f.h||0);if(c[1]&&l[0]&&open(l[0]))Z(r,l[0],(.08+.05*c[1])*h);if(c[3])for(const e of l.slice())area(r,e.x,e.y,8,o=>{if(!l.includes(o))Z(r,o,(.05+.03*c[3])*h);});
    if(c[4]){const e=best(r,r.s.range,e=>l.includes(e)?-1:e.hp);f.l2=e&&!l.includes(e)?chain(r,e,2+u.N,r.s.w.J):[];for(const o of f.l2.slice())Z(r,o,.42*(.2+.1*c[4])*(1+(u.F-1)*.6*(f.h||0)));}
    if(f.lp>0){const R=f.lr=r.s.range*.55;for(const e of r.e.slice())if(open(e)&&Math.abs(e.d-R)<3.5+e.sz*.5)Z(r,e,(.15+.08*c[6])*h);}}
  if(f.lp>0)f.lp-=dt;if(c[6])every(r,f,'ck',15,dt,()=>{f.lp=4;});});

T('magnet','cryo',[
 ['Harder Ice','The block hits like a rock.','Extra damage',dm(.1,.06)],
 ['Cold Trail','The block leaves a trail of ice behind it.','Ice lasts',L=>s1(1.5+.5*L)],
 ['Snowball','The block grows with every enemy that it runs over.','Growth',L=>'+'+4*L+'%'],
 ['Needles','When a block bursts, three needles of ice fly on.','Each needle',dm(.2,.09)],
 ['Aftershock','The burst can start a new block.','Chance',L=>8*L+'%'],
 ['Deep Winter','Every 18 seconds all frozen enemies burst at once.','Burst',dm(.9,.4)]],
(r,w,u,dt,f,c)=>{if(c[2]&&tk(f,'tk',.2,dt))for(const q of f.bl)patch(r,'ice',q.x,q.y,6,1.5+.5*c[2],0);
  for(const [x,y] of f.br||[]){if(c[4])for(const e of around(r,x,y,34,3,()=>false)){fx({k:'zap',x,y,x2:e.x,y2:e.y,l:.22,cap:16,c:'#cfeaff',w:1.6});Z(r,e,.2+.09*c[4]);}if(c[5]&&f.bl.length<7&&G.rnd()<.08*c[5])WP.FE['cryo+magnet'](r,w,u,x,y,6,f);}f.br=[];
  if(c[6])every(r,f,'dk',18,dt,()=>{for(const e of inR(r).filter(e=>e.fz>0).slice(0,16)){fx({k:'ice',x:e.x,y:e.y,r:9,l:.6,cap:16});area(r,e.x,e.y,9,o=>Z(r,o,(.9+.4*c[6])*(o===e?1:.35)));}});});

T('magnet','venom',[
 ['Longer Spikes','The spikes reach past the edge of the pool.','Extra reach',L=>(.8*L).toFixed(1)+' m'],
 ['Pull of the Deep','The fluid draws enemies into it.','Pull',L=>(2+1.2*L).toFixed(1)+' m / s'],
 ['Thick Fluid','The fluid dries up more slowly.','Pools last',L=>s1(8+L)],
 ['Clash of Pools','Two pools that meet throw their spikes out in every direction.','Spikes',dm(.8,.35)],
 ['Feeding','An enemy that dies in the fluid becomes part of it.','Pool size',L=>'+'+3*L+'%'],
 ['Black Tide','Every 18 seconds a spike of fluid rises under every enemy that touches a pool.','Black Tide',dm(1.2,.5)]],
(r,w,u,dt,f,c)=>{const l=f.po||[];for(const q of l){if(c[2])for(const e of around(r,q.x,q.y,q.r+10,10,()=>false)){const d=Math.hypot(e.x-q.x,e.y-q.y);if(d>2)drag(e,q.x,q.y,Math.min(1,(2+1.2*c[2])*dt/d));}if(c[5])area(r,q.x,q.y,q.r+2,e=>watch(f,e));}
  died(f,e=>{if(!c[5])return;const q=l.find(q=>(q.x-e.x)**2+(q.y-e.y)**2<(q.r+5)**2);if(q){q.r=Math.min(14,q.r*(1+.03*c[5]));q.t=Math.min(q.l,q.t+.5);}});
  if(c[4])for(const q of f.mg||[]){fx({k:'spike',x:q.x,y:q.y,r:q.r+9,l:.6,cap:8});area(r,q.x,q.y,q.r+9,e=>Z(r,e,.8+.35*c[4]));}f.mg=[];
  if(c[6])every(r,f,'tk',18,dt,()=>{const s=new Set();for(const q of l)area(r,q.x,q.y,q.r+4,e=>s.add(e));if(!s.size){f.tk=1;return;}for(const e of s){fx({k:'spike',x:e.x,y:e.y,r:7,l:.7,cap:16});Z(r,e,1.2+.5*c[6]);}});});

T('magnet','mortar',[
 ['Longer Ring','More shells fit in the ring.','Shells',L=>''+(6+L)],
 ['Shell Shock','Every shell goes off inside the first enemy that it hits.','Blast',dm(.25,.1)],
 ['Fast Loader','The ring fills up faster.','Loading speed',L=>'+'+8*L+'%'],
 ['Rebound','The field catches shells at the edge and sends them back.','Chance',L=>10*L+'%'],
 ['Recoil','Enemies that are hit are thrown back.','Thrown back',L=>(1+.8*L).toFixed(1)+' m'],
 ['Full Broadside','Every 4th volley fires in all directions at once.','Each shell',dm(.5,.2)]],
(r,w,u,dt,f,c)=>{if(f.rb&&(f.rt-=dt)<=0){for(const a of f.rb)shell(r,f,a,.6);f.rb=null;}if(!f.v)return;f.v=0;const s=new Set(f.hs);if(c[5])for(const e of s)push(e,1+.8*c[5]);
  if(c[2]){const d=[];for(const q of f.sl){const e=[...s].filter(e=>Math.abs(near(e.a,q.a))<.15).sort((a,b)=>a.d-b.d)[0];if(e&&!d.includes(e))d.push(e);}for(const e of d.slice(0,8))boom(r,e.x,e.y,8,.25+.1*c[2],'#ffc27d');}
  if(c[4]){const l=f.sl.filter(()=>G.rnd()<.1*c[4]).map(q=>q.a+(G.rnd()-.5)*.8);if(l.length){f.rb=l;f.rt=.35;}}
  if(c[6]&&f.vn%4===0)for(let i=0;i<14;i++)shell(r,f,f.a+i*TAU/14,.5+.2*c[6]);});

T('drone','magnet',[
 ['Harder Drive','The pack drives harder. The collision hurts more.','Extra damage',dm(.1,.1)],
 ['Flanks','The pack takes everything beside its prey along.','Reach',L=>(4+1.2*L).toFixed(1)+' m'],
 ['Held at Bay','Whoever survives the collision is surrounded and slowed.','Slowed for',L=>s1(.5+.4*L)],
 ['Iron Teeth','Each drone snaps up a piece of iron and spits it at its target.','Each piece',dm(.12,.07)],
 ['Second Drive','The pack does not let go. Sometimes it drives the same prey together again.','Chance',L=>10*L+'%'],
 ['The Great Hunt','Every 20 seconds the pack drives the whole field to one spot.','Collision',dm(1,.4)]],
(r,w,u,dt,f,c)=>{for(const q of f.cl||[]){const l=q.l.filter(e=>open(e));if(c[3])for(const e of l)slow(r,e,.5+.4*c[3]);if(c[5]&&!q.g&&l.length>1&&G.rnd()<.1*c[5]){round(r,f,l,q.x,q.y,.8);f.ru[f.ru.length-1].g=1;for(const e of l)push(e,5);}
    if(c[4]){let n=0;for(const d of w.d)if(!(d.off>0)&&d.e&&open(d.e)&&n++<14){fx({k:'nail',x:d.x,y:d.y,x2:d.e.x,y2:d.e.y,l:.22,cap:16});Z(r,d.e,.12+.07*c[4]);}}}f.cl=[];
  if(c[6])every(r,f,'gk',20,dt,()=>{const e=thick(r,20);round(r,f,inR(r,1.05).slice(0,40),e.x,e.y,(1+.4*c[6])/1.5);f.ru[f.ru.length-1].g=1;});});

/* ---------- HYDRA ---------- */
const {heads}=WP.lib;
T('hydra','tesla',[
 ['Long Sparks','The current jumps farther from the links.','Reach',L=>'+'+8*L+'%'],
 ['Shocking Bite','A bite passes current on to two enemies nearby.','Shock',dm(.12,.06)],
 ['Return Stroke','At the tail the current turns around and jumps to three enemies.','Each jump',dm(.4,.18)],
 ['Charged Coil','The body stays charged. It shocks enemies that are close to it.','Shock',L=>x1(.08+.04*L)+' damage / 0.4 s'],
 ['Discharge','After 25 meals the whole body discharges into every enemy in range.','Discharge',dm(1,.4)],
 ['Living Lightning','After each pulse a bolt keeps flashing between all heads and the tower.','Bolt',L=>x1(.12+.06*L)+' damage / 0.3 s']],
(r,w,u,dt,f,c)=>{const B=w.B,H=heads(w);if(c[2])for(const q of H)if(q.bt>.2&&q.e2!==q.e){q.e2=q.e;const p=[];for(const e of around(r,q.x,q.y,24,2,o=>o===q.e)){p.push(q.x,q.y,e.x,e.y);Z(r,e,.12+.06*c[2]);}arc(p,'arc',10);}else if(!(q.bt>0))q.e2=null;
  if(f.end){f.end=0;f.lv=1.5;if(c[3]&&B.length){const x=B[B.length-2],y=B[B.length-1],p=[];for(const e of around(r,x,y,40,3,()=>false)){p.push(x,y,e.x,e.y);Z(r,e,.4+.18*c[3]);}arc(p,'tesla',4);}}
  if(c[4]&&tk(f,'ck',.4,dt)){const s=new Set();for(let i=0;i<B.length;i+=4)area(r,B[i],B[i+1],6,e=>s.add(e));const p=[];for(const e of s){if(p.length<24){const i=Math.floor(G.rnd()*B.length/2)*2;p.push(B[i],B[i+1],e.x,e.y);}Z(r,e,.08+.04*c[4]);}}
  if(c[5]){const k=w.kl+(f.kb||0);if(f.lk!==undefined&&w.k!==f.lk)f.m=(f.m||0)+1;f.lk=w.k;if(f.m>=25){f.m=0;const p=[];for(const e of inR(r)){if(p.length<100&&B.length){const i=Math.floor(G.rnd()*B.length/2)*2;p.push(B[i],B[i+1],e.x,e.y);}Z(r,e,1+.4*c[5]);}arc(p,'tesla',4);}}
  if(c[6]&&f.lv>0){f.lv-=dt;if(tk(f,'vk',.3,dt)){const p=[];let x=0,y=0;for(const q of H){p.push(x,y,q.x,q.y);onLine(r,x,y,q.x,q.y,3.5,e=>Z(r,e,.12+.06*c[6]));x=q.x;y=q.y;}arc(p,'arc',10);}}});

T('hydra','inferno',[
 ['Deep Breath','The flames reach farther.','Reach',L=>(19+1.6*L).toFixed(1)+' m'],
 ['Embers','The breath sets the ground on fire.','Fire',L=>x1(.1+.05*L)+' damage / s'],
 ['Warm Meal','A burning enemy that is eaten bursts into flames.','Burst',dm(.3,.12)],
 ['Every Mouth','The other heads learn to breathe fire too.','Their breath',L=>pc(.2+.1*L)+' damage'],
 ['Fireball','Now and then the snake spits a ball of fire at the largest group.','Fireball',dm(1.2,.5)],
 ['Burning Skin','The body glows. Everything it touches catches fire.','Body',L=>x1(.1+.05*L)+' damage / 0.3 s']],
(r,w,u,dt,f,c)=>{const H=heads(w),q=H[0];if(c[2]&&q&&f.bn&&f.bn.length&&tk(f,'gk',.7,dt)){const e=f.bn[Math.floor(G.rnd()*f.bn.length)];patch(r,'fire',e.x,e.y,6,3,.1+.05*c[2]);}
  if(c[3]){for(const e of f.bn||[])watch(f,e);died(f,e=>{if(f.bs>4)return;f.bs=(f.bs||0)+1;boom(r,e.x,e.y,8,.3+.12*c[3],'#ff9468');});f.bs=Math.max(0,(f.bs||0)-dt*8);}
  f.fb=f.fb||[];if(c[5]&&q)every(r,f,'bk',5,dt,()=>{const e=thick(r,14);if(e)f.fb.push({x:q.x,y:q.y,X:e.x,Y:e.y,t:0});});for(const b of f.fb){b.t+=dt/.55;if(b.t>=1){boom(r,b.X,b.Y,12,1.2+.5*c[5],'#ff9468',e=>{e.brn=Math.max(e.brn||0,3);});patch(r,'fire',b.X,b.Y,9,4,.2);}}f.fb=f.fb.filter(b=>b.t<1);
  if(c[6]&&tk(f,'sk',.3,dt)){const s=new Set(),B=w.B;for(let i=0;i<B.length;i+=2)area(r,B[i],B[i+1],3.4,e=>s.add(e));for(const e of s){e.brn=Math.max(e.brn||0,2);e.brk=Math.max(1,e.brk||0);Z(r,e,.1+.05*c[6]);}}});

T('hydra','prism',[
 ['Hard Stare','Enemies turn to glass sooner.','Glass after',L=>s1(2.4-.2*L)],
 ['Splinters','Shattering glass flies into the enemies around it.','Splinters',dm(.4,.18)],
 ['Reflection','The beam bounces off its target to one more enemy.','Second enemy',dm(.06,.04)],
 ['Many Eyes','The other heads open their eyes too.','Their beam',L=>pc(.2+.1*L)+' damage'],
 ['Glass Scales','Light leaks out of the body and burns whoever is beside it.','Light',L=>x1(.06+.03*L)+' damage / 0.25 s'],
 ['Evil Eye','Every 16 seconds an eye opens above the tower. Everything it sees stands still.','Eye',dm(.8,.35)]],
(r,w,u,dt,f,c)=>{if(c[2])for(const e of f.sh||[])for(const o of around(r,e.x,e.y,16,5,o=>o===e)){fx({k:'zap',x:e.x,y:e.y,x2:o.x,y2:o.y,l:.25,cap:20,c:'#ead2ff',w:1.4});Z(r,o,.4+.18*c[2]);}f.sh=[];
  if(tk(f,'rk',.25,dt)){f.rf=[];if(c[3])for(const [,e] of f.l||[]){const o=around(r,e.x,e.y,36,1,o=>o===e)[0];if(o){f.rf.push([e,o]);Z(r,o,.06+.04*c[3]);}}if(c[5]){const s=new Set(),B=w.B;for(let i=0;i<B.length;i+=4)area(r,B[i],B[i+1],7,e=>s.add(e));for(const e of s)Z(r,e,.06+.03*c[5]);}}
  if(f.ey>0)f.ey-=dt;if(c[6])every(r,f,'ek',16,dt,()=>{f.ey=1.4;for(const e of inR(r)){freeze(r,e,1.2);Z(r,e,.8+.35*c[6]);}});});

T('hydra','cryo',[
 ['Thick Ice','The ridge stands longer.','Ridge lasts',L=>s1(4+.5*L)],
 ['Icicles','The ridge grows spikes that shoot out now and then.','Each spike',dm(.15,.08)],
 ['Cold Blood','A bite in a frozen enemy goes deeper.','Extra damage',dm(.25,.12)],
 ['Break Up','Where the ridge melts, it breaks and hits everything around it.','Break',dm(.12,.06)],
 ['Ice Fangs','Every bite can freeze its prey.','Chance',L=>10*L+'%'],
 ['Glacier','Every 18 seconds the whole ridge bursts at once.','Burst',dm(1,.4)]],
(r,w,u,dt,f,c)=>{const l=f.ic||[];if(c[2]&&l.length&&tk(f,'sk',.35,dt)){const q=l[Math.floor(G.rnd()*l.length)],e=around(r,q.x,q.y,18,1,()=>false)[0];if(e){fx({k:'zap',x:q.x,y:q.y,x2:e.x,y2:e.y,l:.22,cap:16,c:'#cfefff',w:2});Z(r,e,.15+.08*c[2]);}}
  for(const q of heads(w)){if(q.bt>.2&&!q.fd){q.fd=1;const e=q.e;if(e&&open(e)){if(c[3]&&e.fz>0)Z(r,e,.25+.12*c[3]);if(c[5]&&G.rnd()<.1*c[5])freeze(r,e,1,1);}}else if(!(q.bt>0))q.fd=0;}
  if(c[4]&&f.li)for(const q of f.li)if(q.t<=0&&!q.x2){q.x2=1;if(G.rnd()<.5){fx({k:'shatter',x:q.x,y:q.y,l:.4,cap:10,s:q.s});area(r,q.x,q.y,7,e=>Z(r,e,2*(.12+.06*c[4])));}}f.li=l.slice(0,8);
  if(c[6])every(r,f,'gk',18,dt,()=>{const s=new Set();l.forEach((q,i)=>{if(i%3===0)fx({k:'ice',x:q.x,y:q.y,r:8,l:.6,cap:20});area(r,q.x,q.y,9,e=>s.add(e));});for(const e of s){freeze(r,e,1,1);Z(r,e,1+.4*c[6]);}});});

T('hydra','venom',[
 ['Wide Hood','The fan gets wider.','Drops',L=>''+(5+L)],
 ['Sticky Venom','The pools stay longer.','Pools last',L=>s1(3.5+.5*L)],
 ['Paralysis','Whoever stands in a pool for too long can no longer move.','After',L=>s1(3.5-.3*L)],
 ['Feeding Grounds','The snake bites harder in its own venom.','Extra damage',dm(.2,.1)],
 ['Spitting Tail','The tail spits along, the other way.','Each drop',dm(.3,.12)],
 ['Dead Water','Every 18 seconds all pools boil over at once.','Boil',dm(.9,.4)]],
(r,w,u,dt,f,c)=>{if(c[3]&&f.on&&f.on!==f.lo){f.lo=f.on;for(const e of f.on){e.pz=(e.pz||0)+.5;if(e.pz>=3.5-.3*c[3]){e.pz=0;freeze(r,e,1.2);}}}
  const wet=e=>(f.po||[]).some(p=>(p.x-e.x)**2+(p.y-e.y)**2<(p.r+2)**2);if(c[4])for(const q of heads(w)){if(q.bt>.2&&!q.fd){q.fd=1;if(q.e&&open(q.e)&&wet(q.e))Z(r,q.e,.2+.1*c[4]);}else if(!(q.bt>0))q.fd=0;}
  if(c[5]&&w.B.length>6&&tk(f,'tk',2.4,dt)){const B=w.B,x=B[B.length-2],y=B[B.length-1],l=around(r,x,y,34,3,()=>false);for(const e of l){fx({k:'spore',x,y,x2:e.x,y2:e.y,l:.35,cap:16});Z(r,e,.3+.12*c[5]);}}
  if(c[6])every(r,f,'bk',18,dt,()=>{const s=new Set();for(const p of f.po||[]){fx({k:'venom',x:p.x,y:p.y,r:p.r*1.3,l:.6,cap:20});area(r,p.x,p.y,p.r*1.4,e=>s.add(e));}for(const e of s)Z(r,e,.9+.4*c[6]);});});

T('hydra','mortar',[
 ['Larger Shells','Every blast from the body covers more ground.','Blast size',L=>'+'+6*L+'%'],
 ['Scorched Belly','The guns run hot. Shells leave fire behind.','Fire',L=>x1(.08+.04*L)+' damage / s'],
 ['Shake','Blasts throw enemies back.','Thrown back',L=>(.8+.6*L).toFixed(1)+' m'],
 ['Tail Gun','The tail carries a gun of its own, twice as heavy.','Tail gun',dm(.6,.25)],
 ['Bait','Shells follow the bite. Where the snake bites, one falls after it.','Shell',dm(.25,.1)],
 ['Rolling Thunder','Every 5th volley repeats itself twice.','Repeats',dm(.3,.12)]],
(r,w,u,dt,f,c)=>{for(const q of f.bl||[]){if(c[2]&&G.rnd()<.4)patch(r,'fire',q.X,q.Y,6,2.5,.08+.04*c[2]);if(c[3])for(const e of around(r,q.X,q.Y,u.S,6,()=>false))push(e,.8+.6*c[3]);}f.bl=[];const B=w.B;
  if(c[4]&&B.length>6&&tk(f,'tk',3,dt)){const x=B[B.length-2],y=B[B.length-1],e=around(r,x,y,60,30,()=>false).sort((a,b)=>b.hp-a.hp)[0];if(e)f.sh.push({e,x,y,X:e.x,Y:e.y,t:0,m:(.6+.25*c[4])/.85,big:1});}
  if(c[5])for(const q of heads(w)){if(q.bt>.2&&!q.fd){q.fd=1;if(q.e&&f.sh.length<30)f.sh.push({e:q.e,x:0,y:0,X:q.x,Y:q.y,t:0,m:(.25+.1*c[5])/.85});}else if(!(q.bt>0))q.fd=0;}
  if(c[6]&&f.vn!==f.lv){f.lv=f.vn;if(f.vn%5===0)f.rp=[.35,.7];}if(f.rp){for(let i=0;i<f.rp.length;i++)f.rp[i]-=dt;if(f.rp[0]<=0){f.rp.shift();f.fl=.25;for(let i=2;i<B.length&&f.sh.length<30;i+=6){const e=around(r,B[i],B[i+1],34,3,()=>false).pop();if(e)f.sh.push({e,x:B[i],y:B[i+1],X:e.x,Y:e.y,t:0,m:(.3+.12*c[6])/.85});}}if(!f.rp.length)f.rp=null;}});

T('hydra','magnet',[
 ['Stronger Pull','The jaws pull harder and from farther away.','Reach',L=>(17+1.5*L).toFixed(1)+' m'],
 ['Full Mouth','The more prey, the harder the collision, up to 10.','For each enemy',L=>'+'+(5+2*L)+'% damage'],
 ['Iron Links','Every collision throws iron off the body.','Each piece',dm(.12,.06)],
 ['Held Tight','Whoever survives sticks to the jaws for a moment.','Stuck for',L=>s1(.2+.12*L)],
 ['Opposite Pole','The tail pulls as well and has a collision of its own.','Tail',dm(.3,.14)],
 ['Feeding Time','Every 18 seconds the whole field is dragged to the head.','Collision',dm(1,.4)]],
(r,w,u,dt,f,c)=>{const B=w.B,q=heads(w)[0];if(f.cl){if(c[3])for(let i=0;i<6&&B.length;i++){const j=Math.floor(G.rnd()*B.length/2)*2,e=around(r,B[j],B[j+1],24,1,()=>false)[0];if(e){fx({k:'nail',x:B[j],y:B[j+1],x2:e.x,y2:e.y,l:.24,cap:16});Z(r,e,.12+.06*c[3]);}}if(c[4])for(const e of f.cl.l)if(open(e))freeze(r,e,.2+.12*c[4]);
    if(c[5]&&B.length>6){const x=B[B.length-2],y=B[B.length-1],l=around(r,x,y,14,10,()=>false);if(l.length){fx({k:'clash',x,y,r:7,a:0,l:.45,cap:14});for(const e of l){drag(e,x,y,.7);Z(r,e,.3+.14*c[5]);}}}}
  if(f.ft>0&&q){f.ft-=dt;for(const e of inR(r,1.05)){const d=Math.hypot(e.x-q.x,e.y-q.y);if(d>5)drag(e,q.x,q.y,Math.min(1,42*dt/d));}if(f.ft<=0){fx({k:'burst',x:q.x,y:q.y,r:15,l:.7,cap:3});area(r,q.x,q.y,15,e=>Z(r,e,1+.4*c[6]));}}if(c[6])every(r,f,'fk',18,dt,()=>{f.ft=.8;});});

T('drone','hydra',[
 ['More Links','The serpent grows longer.','Extra links',L=>'+'+L],
 ['Slipstream','Drones fly along behind it and strike everything that it hits.','Strike',dm(.15,.08)],
 ['Shed Light','It drops links along the way. They burst after a second.','Each link',dm(.2,.1)],
 ['Loop','At the edge the serpent can turn around and come back.','Chance',L=>12*L+'%'],
 ['Fresh Prey','Every 20 enemies the serpent hits call a small one along.','Small serpent',dm(.7,.3)],
 ['Two Serpents','Every 20 seconds two serpents cross the field at the same time.','Each serpent',dm(1.2,.4)]],
(r,w,u,dt,f,c)=>{const fly=WP.lib.swoop;f.ds=f.ds||[];for(const e of f.hit){f.n=(f.n||0)+1;if(c[2]&&open(e)){const d=w.d[Math.floor(G.rnd()*w.d.length)];if(d&&!(d.off>0)){fx({k:'zap',x:d.x,y:d.y,x2:e.x,y2:e.y,l:.18,cap:16,c:'#5ff0c0',w:1.3});Z(r,e,.15+.08*c[2]);}}}
  for(const q of f.sv.slice()){if(c[3]&&q.p<q.L&&q.p-(q.lp||0)>13){q.lp=q.p;f.ds.push({x:q.x,y:q.y,t:1});}if(c[4]&&!q.bk&&q.p>=q.L){q.bk=1;if(q.m>=1&&!q.r2&&G.rnd()<.12*c[4]){const e=thick(r,14);if(e){fly(1,e);f.sv[f.sv.length-1].r2=1;}}}}
  for(const q of f.ds){q.t-=dt;if(q.t<=0)boom(r,q.x,q.y,8,.2+.1*c[3],'#5ff0c0');}f.ds=f.ds.filter(q=>q.t>0);
  if(c[5]&&f.n>=20){f.n=0;const e=thick(r,12);if(e&&f.sv.length<4)fly((.7+.3*c[5])/2.3,e);}
  if(c[6])every(r,f,'tk',20,dt,()=>{const e=thick(r,16);if(e){fly((1.2+.4*c[6])/2.3,e);fly((1.2+.4*c[6])/2.3,e);const q=f.sv[f.sv.length-1],D=r.s.range*1.35;q.a+=Math.PI/2;q.x0=e.x-Math.cos(q.a)*D;q.y0=e.y-Math.sin(q.a)*D;}});});

/* ---------- IRONWOOD ---------- */
const {held,vine,hot}=WP.lib;
T('ironwood','tesla',[
 ['More Branches','The shock jumps to more enemies around the prey.','Extra jumps',L=>'+'+L],
 ['Live Thorns','Current leaks out of the roots. It hurts everything beside them.','Current',L=>x1(.07+.03*L)+' damage / 0.4 s'],
 ['Lightning Rod','Lightning looks for the enemy with the most splinters.','Bolt every 2.5 s',dm(.5,.2)],
 ['Stiff With Fear','A jump can stun its target for a moment.','Chance',L=>7*L+'%'],
 ['Discharge','Bursting splinters are charged. They shock everyone they reach.','Shock',dm(.25,.12)],
 ['Struck Oak','Every 18 seconds lightning strikes the crown and runs through the roots into every enemy in range.','Strike',dm(1,.4)]],
(r,w,u,dt,f,c)=>{if(c[2]&&tk(f,'tk',.4,dt)){const s=new Set();for(const q of w.rt)for(const p of vine(q,r,6))area(r,p[0],p[1],5,e=>s.add(e));const p=[];for(const e of s){if(p.length<24)p.push(e.x*.9,e.y*.9,e.x,e.y);Z(r,e,.07+.03*c[2]);}}
  if(c[3]&&tk(f,'rk',2.5,dt)){const e=hot(r,1)[0]||nearest(r,r.s.range);if(e){fx({k:'column',x:e.x,y:e.y,c:'#a9b4ff',l:.35,cap:3,s:G.rnd()*99});Z(r,e,.5+.2*c[3]);}}
  if(c[4])for(const e of f.zp||[])if(G.rnd()<.07*c[4])freeze(r,e,.5);
  if(c[5])for(const b of w.bu){const p=[];for(const e of around(r,b.x,b.y,b.R+3,6,()=>false)){p.push(b.x,b.y,e.x,e.y);Z(r,e,.25+.12*c[5]);}arc(p,'arc',10);}
  if(c[6])every(r,f,'bk',18,dt,()=>{const p=[];fx({k:'column',x:0,y:0,c:'#a9b4ff',l:.5,cap:3,s:G.rnd()*99});for(const e of inR(r)){const q=w.rt.length?w.rt[Math.floor(G.rnd()*w.rt.length)]:e;if(p.length<100)p.push(q.x*.6,q.y*.6,e.x,e.y);Z(r,e,1+.4*c[6]);}arc(p,'tesla',4);});});

T('ironwood','inferno',[
 ['White Heat','Every extra splinter makes the fire hotter.','For each splinter',L=>'+'+x1(.03+.015*L)+' damage'],
 ['Flash Point','Where splinters burst, the ground catches fire.','Fire',L=>x1(.1+.05*L)+' damage / s'],
 ['Flying Embers','Burning bursts throw embers at more enemies.','Each ember',dm(.15,.08)],
 ['Burning Whip','A root that lashes out leaves a burst of fire at its tip.','Fire',dm(.4,.15)],
 ['Fire Cones','Every 6 seconds three burning cones fall from the crown.','Each cone',dm(.6,.25)],
 ['Forest Fire','Every 20 seconds a ring of fire rolls out from the tree over the whole field.','Ring',dm(1,.4)]],
(r,w,u,dt,f,c)=>{for(const b of w.bu){if(c[2])patch(r,'fire',b.x,b.y,7,3,.1+.05*c[2]);if(c[3])for(const e of around(r,b.x,b.y,24,4,()=>false)){fx({k:'zap',x:b.x,y:b.y,x2:e.x,y2:e.y,l:.25,cap:14,c:'#ff8f4a',w:1.6});e.brn=Math.max(e.brn||0,3);e.brk=Math.max(1,e.brk||0);Z(r,e,.15+.08*c[3]);}}
  if(c[4])for(const q of w.rt){if(q.st===2&&q.t<.12&&!q.bf){q.bf=1;boom(r,q.x,q.y,8,.4+.15*c[4],'#ff8f4a',e=>{e.brn=Math.max(e.brn||0,2);});}else if(q.st!==2)q.bf=0;}
  f.cn=f.cn||[];if(c[5])every(r,f,'ck',6,dt,()=>{for(let i=0;i<3;i++){const e=i?rndE(r,r.s.range):thick(r,12);if(e)f.cn.push({x:e.c*9,y:e.s*9,X:e.x,Y:e.y,t:-.12*i});}});for(const q of f.cn){q.t+=dt/.6;if(q.t>=1){boom(r,q.X,q.Y,9,.6+.25*c[5],'#ff8f4a',e=>{e.brn=Math.max(e.brn||0,3);e.spl=Math.min(6,(e.spl||0)+1);});patch(r,'fire',q.X,q.Y,7,3,.15);}}f.cn=f.cn.filter(q=>q.t<1);
  if(c[6])every(r,f,'rk',20,dt,()=>{f.rg={d:8,h:new Set()};});if(f.rg){const g=f.rg;g.d+=34*dt;for(const e of r.e.slice())if(open(e)&&Math.abs(e.d-g.d)<4&&!g.h.has(e.id)){g.h.add(e.id);e.brn=Math.max(e.brn||0,4);e.brk=Math.max(1,e.brk||0);Z(r,e,1+.4*c[6]);}if(g.d>r.s.range*1.1)f.rg=null;}});

T('ironwood','prism',[
 ['More Facets','More leaves turn to crystal. More beams leave the crown.','Beams',L=>''+(3+Math.ceil(L/2))],
 ['Refraction','A beam leaves its target and hits one more enemy.','Second enemy',dm(.07,.04)],
 ['Flash','Bursting splinters flash. Each burst sends rays at four enemies.','Each ray',dm(.2,.1)],
 ['Clear Grip','Light gathers in prey that a root is holding.','Extra damage',dm(.12,.06)],
 ['Rainbow','Every 8 seconds a wide beam sweeps around the tree once.','Beam',dm(.6,.25)],
 ['Midday','Every 18 seconds all crystals light up. Every enemy in range is hit by its own beam.','Each beam',dm(1,.4)]],
(r,w,u,dt,f,c)=>{if(tk(f,'fk',.25,dt)){f.rf=[];if(c[2])for(const q of f.l||[]){const o=around(r,q.e.x,q.e.y,32,1,o=>o===q.e)[0];if(o){f.rf.push([q.e,o]);Z(r,o,.07+.04*c[2]);}}if(c[4])for(const q of held(w))Z(r,q.e,.12+.06*c[4]);}
  if(c[3])for(const b of w.bu)for(const e of around(r,b.x,b.y,30,4,o=>o===b.e)){fx({k:'zap',x:b.x,y:b.y,x2:e.x,y2:e.y,l:.25,cap:16,c:'#f09cff',w:1.5});Z(r,e,.2+.1*c[3]);}
  if(c[5])every(r,f,'sk',8,dt,()=>{const e=nearest(r,r.s.range);f.sw={a:e?e.a-.6:0,p:0,h:new Set()};});if(f.sw){const s=f.sw,a0=s.a,d=TAU*dt/1.6;s.a+=d;s.p+=d;for(const e of r.e.slice())if(open(e)&&e.d<=r.s.range&&!s.h.has(e.id)&&Math.abs(near(e.a,a0+d/2))<d/2+.05){s.h.add(e.id);Z(r,e,.6+.25*c[5]);}if(s.p>=TAU)f.sw=null;}
  if(f.md>0)f.md-=dt;if(c[6])every(r,f,'mk',18,dt,()=>{f.md=.6;f.ml=inR(r);for(const e of f.ml.slice())Z(r,e,1+.4*c[6]);});});

T('ironwood','cryo',[
 ['Creeping Frost','The frost reaches farther from the roots.','Reach',L=>(3.5+.8*L).toFixed(1)+' m'],
 ['Ice Splinters','Bursting splinters can freeze whoever they hit.','Chance',L=>10*L+'%'],
 ['Brittle Bones','Squeezing a frozen enemy hurts far more.','Extra damage',dm(.3,.15)],
 ['Cold Sap','The crown throws icicles at enemies that are slowed.','Each icicle',dm(.25,.1)],
 ['Black Ice','A root that lets go leaves ice behind, which bursts.','Burst',dm(.5,.2)],
 ['Deep Winter','Every 18 seconds a cold wave freezes everything in range.','Wave',dm(1,.4)]],
(r,w,u,dt,f,c)=>{if(c[2])for(const b of w.bu)for(const e of around(r,b.x,b.y,b.R,8,()=>false))if(G.rnd()<.1*c[2])freeze(r,e,1,1);
  if(c[3])for(const q of w.qz)if(q.e&&open(q.e)&&(q.e.fz>0||q.e.T.boss))Z(r,q.e,.3+.15*c[3]);
  if(c[4]&&tk(f,'ik',.5,dt)){const l=[...(f.on||[])].filter(e=>open(e));if(l.length){const e=l[Math.floor(G.rnd()*l.length)];fx({k:'zap',x:e.c*10,y:e.s*10,x2:e.x,y2:e.y,l:.22,cap:12,c:'#cfefff',w:2.4});Z(r,e,.25+.1*c[4]);}}
  if(c[5])for(const q of w.rt){if(q.st===2&&!q.bi){q.bi=1;fx({k:'shatter',x:q.x,y:q.y,l:.45,cap:10,s:G.rnd()*99});area(r,q.x,q.y,9,e=>{slow(r,e,2);Z(r,e,.5+.2*c[5]);});}else if(q.st!==2)q.bi=0;}
  if(c[6])every(r,f,'wk',18,dt,()=>{fx({k:'ice',x:0,y:0,r:r.s.range*.9,l:.9,cap:3});for(const e of inR(r)){freeze(r,e,1.4,1);Z(r,e,1+.4*c[6]);}});});

T('ironwood','venom',[
 ['More Buds','More flowers can open at the same time.','Flowers',L=>'up to '+(5+L)],
 ['Bitter Sap','Prey in the grip is poisoned through the thorns.','Poison',dm(.15,.07)],
 ['Pollen','A cloud drifts on and can make a second one.','Chance',L=>8*L+'%'],
 ['Heavy Scent','Whoever breathes it in walks slowly for longer.','Slowed for',L=>s1(.6+.1*L)],
 ['Poisoned Splinters','Every splinter that is stuck keeps leaking poison.','For each splinter',L=>x1(.03+.015*L)+' damage / 0.5 s'],
 ['Full Bloom','Every 18 seconds flowers open along every root and burst at once.','Each flower',dm(.5,.2)]],
(r,w,u,dt,f,c)=>{if(c[2])for(const q of w.qz)if(q.e&&open(q.e))Z(r,q.e,.15+.07*c[2]);
  if(c[3])for(const [x,y] of f.op.slice())if(G.rnd()<.08*c[3]){const e=around(r,x,y,30,6,o=>(o.x-x)**2+(o.y-y)**2<80)[0];if(e){fx({k:'spore',x,y,x2:e.x,y2:e.y,l:.35,cap:12});WP.lib.pop(e.x,e.y,.6);}}
  if(c[5]&&tk(f,'sk',.5,dt))for(const e of hot(r,40))Z(r,e,(.03+.015*c[5])*e.spl);
  if(c[6])every(r,f,'bk',18,dt,()=>{for(const q of w.rt){const l=vine(q,r,8);for(const i of [4,8])WP.lib.pop(l[i][0],l[i][1],(.5+.2*c[6])/1.2);}});});

T('ironwood','mortar',[
 ['Larger Acorns','Every impact covers more ground.','Blast size',L=>'+'+6*L+'%'],
 ['Hard Spikes','The spikes stay up longer and hurt more.','Spikes',L=>x1(2*(.18+.03*L))+' damage / s for '+s1(2.2+.4*L)],
 ['Loaded Shells','An acorn leaves splinters in whoever it hits.','Chance',L=>18*L+'%'],
 ['Cracked Open','An acorn breaks into three small ones.','Each',dm(.15,.08)],
 ['Direct Hit','Prey in the grip cannot dodge. Now and then a heavy acorn falls right on top of it.','Heavy acorn',dm(.8,.35)],
 ['Mast Year','Every 5th volley all roots throw acorns as well.','Each',dm(.3,.12)]],
(r,w,u,dt,f,c)=>{for(const q of f.bl){if(q.m<1)continue;if(c[3])for(const e of around(r,q.X,q.Y,u.S,8,()=>false))if(G.rnd()<.18*c[3])e.spl=Math.min(6,(e.spl||0)+1);if(c[4]&&f.sh.length<24)for(let i=0;i<3;i++){const a=G.rnd()*TAU;f.sh.push({x:q.X,y:q.Y,X:q.X+Math.cos(a)*11,Y:q.Y+Math.sin(a)*11,t:.4,m:(.15+.08*c[4])/.9});}}
  if(c[5]&&tk(f,'hk',4,dt)){const q=held(w)[0];if(q)f.sh.push({e:q.e,x:0,y:0,X:q.x,Y:q.y,t:0,m:Math.max(1,(.8+.35*c[5])/.9),big:1});else f.hk=.3;}
  if(c[6]&&f.vn!==f.lv){f.lv=f.vn;if(f.vn%5===0)for(const q of w.rt){const e=around(r,q.x,q.y,50,8,()=>false).pop();if(e)f.sh.push({e,x:q.x,y:q.y,X:e.x,Y:e.y,t:-.1*G.rnd(),m:Math.min(.99,(.3+.12*c[6])/.9)});}}});

T('ironwood','drone',[
 ['More Seeds','More seeds can be on their way at the same time.','Extra seeds',L=>'+'+L],
 ['Deep Drill','The longer a seed drills, the harder it goes, for 5 seconds.','Each second',L=>'+'+(4+3*L)+'% damage'],
 ['Take Root','A drilling seed leaves splinters behind.','Chance',L=>6*L+'% each 0.3 s'],
 ['Seed Pod','When its target falls, the seed bursts before it flies on.','Burst',dm(.3,.12)],
 ['Tough Shell','Seeds drill better in bosses.','Damage to bosses',L=>'+'+15*L+'%'],
 ['Autumn Storm','Every 20 seconds the wind picks up. 8 extra seeds fly out.','Storm lasts',L=>s1(3+L)]],
(r,w,u,dt,f,c)=>{if(c[3]&&tk(f,'pk',.3,dt))for(const q of f.sd)if(q.on&&q.e&&open(q.e)&&G.rnd()<.06*c[3])q.e.spl=Math.min(6,(q.e.spl||0)+1);
  if(c[4])for(const q of f.kl)boom(r,q.x,q.y,8,.3+.12*c[4],'#7df0a0');if(f.st>0)f.st-=dt;if(c[6])every(r,f,'wk',20,dt,()=>{f.st=3+c[6];});});

T('ironwood','magnet',[
 ['Wide Field','Prey pulls in enemies from farther away.','Reach',L=>'+'+2*L+' m'],
 ['Pile-Up','The more enemies are dragged along, the harder the collision.','For each enemy',L=>'+'+(5+2*L)+'% damage'],
 ['Iron Splinters','Everyone in the collision gets a splinter.','Chance',L=>18*L+'%'],
 ['Recoil','After the collision iron flies on to four other enemies.','Each piece',dm(.2,.09)],
 ['Stuck Together','Whoever survives sticks together for a moment.','Stuck for',L=>s1(.2+.12*L)],
 ['Magnetic Storm','Every 18 seconds the strongest enemy pulls in the whole field.','Collision',dm(1,.4)]],
(r,w,u,dt,f,c)=>{for(const p of f.cl){if(c[3])for(const e of p.l)if(!e.dead&&G.rnd()<.18*c[3])e.spl=Math.min(6,(e.spl||0)+1);if(c[4])for(const e of around(r,p.x,p.y,40,4,o=>p.l.includes(o)||o===p.e)){fx({k:'nail',x:p.x,y:p.y,x2:e.x,y2:e.y,l:.24,cap:16});Z(r,e,.2+.09*c[4]);}if(c[5])for(const e of p.l)if(open(e))freeze(r,e,.2+.12*c[5]);}
  if(c[6])every(r,f,'gk',18,dt,()=>{const e=best(r,r.s.range*.9,e=>e.hp);if(e)f.ms={e,x:e.x,y:e.y,t:.9};});const m=f.ms;if(m){m.t-=dt;if(open(m.e)){m.x=m.e.x;m.y=m.e.y;}for(const e of inR(r,1.05)){const d=Math.hypot(e.x-m.x,e.y-m.y);if(e!==m.e&&d>4)drag(e,m.x,m.y,Math.min(1,44*dt/d));}if(m.t<=0){f.ms=null;fx({k:'burst',x:m.x,y:m.y,r:15,l:.7,cap:3});area(r,m.x,m.y,15,e=>Z(r,e,1+.4*c[6]));}}});

T('ironwood','hydra',[
 ['Long Necks','The heads reach farther for a bite.','Reach',L=>(7+L)+' m'],
 ['Taste for More','Every enemy a head finishes makes all bites stronger, up to 10 times.','Each',L=>'+'+(2+L)+'% damage'],
 ['Second Row','A bite also catches one enemy beside the target.','Second bite',dm(.25,.12)],
 ['Swallow Whole','A weak enemy is eaten in one bite. Not bosses.','Below',L=>(6+3*L)+'% health'],
 ['Ambush','Every 12th bite calls up a head from under the ground.','Ambush',dm(.8,.35)],
 ['World Serpent','Every 20 seconds a giant serpent root shoots out through the largest group.','Serpent',dm(1.4,.5)]],
(r,w,u,dt,f,c)=>{for(const [q,e] of f.bt){if(c[3]){const o=around(r,e.x,e.y,9,1,o=>o===e)[0];if(o)Z(r,o,.25+.12*c[3]);}if(c[5]&&(f.n=(f.n||0)+1)%12===0){const o=rndE(r,r.s.range);if(o){fx({k:'jaws',x:o.x,y:o.y,r:7,l:.45,cap:8});area(r,o.x,o.y,7,e=>Z(r,e,.8+.35*c[5]));}}}
  if(c[6])every(r,f,'wk',20,dt,()=>{const e=thick(r,14);if(e)f.ws2={a:e.a,p:0,h:new Set()};});const s=f.ws2;if(s){s.p+=dt/1.1;const d=Math.sin(Math.min(1,s.p)*Math.PI)*r.s.range*1.1,x=Math.cos(s.a)*d,y=Math.sin(s.a)*d;onLine(r,0,0,x,y,5,e=>{if(s.h.has(e.id))return;s.h.add(e.id);push(e,4);Z(r,e,1.4+.5*c[6]);});if(s.p>=1)f.ws2=null;}});

/* ---------- CONSTELLATION ---------- */
const big=(r,q,R)=>thick(r,q||14,R),fan=(r,x,y,n,L,m,c,a0)=>{for(let i=0;i<n;i++){const a=a0+i*TAU/n,X=x+Math.cos(a)*L,Y=y+Math.sin(a)*L;fx({k:'zap',x,y,x2:X,y2:Y,l:.3,cap:26,c,w:1.7});onLine(r,x,y,X,Y,1.8,e=>Z(r,e,m));}};
T('constel','tesla',[
 ['More Conductors','Every glowing star strikes more enemies.','Enemies for each star',L=>''+(1+Math.ceil(L/2))],
 ['Ball Lightning','A closing figure leaves a ball of lightning that shocks everything around it.','Ball',L=>x1(.15+.06*L)+' damage / 0.3 s'],
 ['Live Bridge','A bridge of light sparks to the enemies beside it.','Each spark',dm(.4,.18)],
 ['Overload','A struck enemy can pass the charge on.','Chance',L=>12*L+'%'],
 ['High Voltage','Every glowing star makes the lightning stronger.','For each star',L=>'+'+(1.5*L).toFixed(1)+'% damage'],
 ['Thunderclap','At the end of a large figure lightning strikes the ten nearest groups.','Each strike',dm(1,.4)]],
(r,w,u,dt,f,c)=>{r.s.fuse.lm=1+.015*c[5]*w.lit;f.ba=(f.ba||[]).filter(q=>(q.t+=dt)<1.8);if(c[2]){for(const q of w.ev.cl)if(f.ba.length<8)f.ba.push({x:q.x,y:q.y,t:0,s:G.rnd()*9});if(f.ba.length&&tk(f,'bk',.3,dt))for(const q of f.ba)area(r,q.x,q.y,9,e=>Z(r,e,.15+.06*c[2]));}
  if(c[3])for(const b of w.ev.br){const p=[];for(const t of [.2,.5,.8]){const x=b.x+(b.X-b.x)*t,y=b.y+(b.Y-b.y)*t;for(const e of around(r,x,y,22,3,()=>false)){p.push(x,y,e.x,e.y);Z(r,e,.4+.18*c[3]);}}arc(p,'arc',6);}
  if(c[4]&&f.hit){const p=[];for(const e of f.hit)if(p.length<48&&G.rnd()<.12*c[4]){const o=around(r,e.x,e.y,u.J,1,o=>o===e)[0];if(o){p.push(e.x,e.y,o.x,o.y);Z(r,o,.6);}}arc(p,'arc',6);}f.hit=null;
  if(c[6]&&w.ev.end)for(let i=0,l=inR(r,1.1).sort((a,b)=>b.hp-a.hp);i<10&&l.length;i++){const e=l[i%l.length];fx({k:'column',x:e.x,y:e.y,c:'#b9b0ff',l:.4,cap:10,s:G.rnd()*99});area(r,e.x,e.y,7,e=>Z(r,e,1+.4*c[6]));}});
T('constel','inferno',[
 ['Slow Burn','Burning figures last longer.','Burns for',L=>s1(1.8+.35*L)],
 ['Bridge on Fire','A bridge of light leaves a line of flames.','Flames',L=>x1(.2+.08*L)+' damage / 0.3 s'],
 ['Last Flare','A burning figure flares up when it goes out.','Flare',dm(.6,.25)],
 ['Sparks in the Sky','Now and then a burning enemy draws a falling star.','Falling star',dm(.4,.15)],
 ['Red Giant','Figures that burn over each other heat up everything between them.','For each fire',L=>'+'+4*L+'% damage'],
 ['Supernova','Every 18 seconds a small sun grows over the largest group and explodes.','Explosion',dm(3,1.1)]],
(r,w,u,dt,f,c)=>{r.s.fuse.lm=1+.04*c[5]*Math.min(8,f.sf.length);f.bl=(f.bl||[]).filter(q=>(q.t+=dt)<2.2);if(c[2]){for(const b of w.ev.br)f.bl.push({x:b.x,y:b.y,X:b.X,Y:b.Y,t:0,s:G.rnd()*9});if(f.bl.length&&tk(f,'bk',.3,dt)){const s=new Set();for(const q of f.bl)onLine(r,q.x,q.y,q.X,q.Y,3.5,e=>s.add(e));for(const e of s)Z(r,e,.2+.08*c[2]);}}
  if(c[3])for(const q of f.off)boom(r,q.x,q.y,q.R*1.3,.6+.25*c[3],'#ffa45c');
  if(c[4]&&f.on&&f.on.size&&tk(f,'sk',.5,dt)){const l=[...f.on].filter(open),e=l[Math.floor(G.rnd()*l.length)];if(e&&w.fall)w.fall(e,.4+.15*c[4]);}
  if(c[6]&&!f.su)every(r,f,'uk',18,dt,()=>{const e=big(r);if(e)f.su={x:e.x,y:e.y,t:0,e};});const s=f.su;if(s){s.t+=dt/1.3;if(open(s.e)){s.x=s.e.x;s.y=s.e.y;}if(s.t>=1){f.su=null;boom(r,s.x,s.y,24,3+1.1*c[6],'#ffd08a',e=>{e.brn=Math.max(e.brn||0,4);});fx({k:'cwave',x:s.x,y:s.y,r:30,l:.6,cap:3});}}});
T('constel','prism',[
 ['More Facets','The light fans out into more rays.','Rays',L=>''+(3+Math.ceil(L/2))],
 ['Afterglow','A lens stays bright for longer.','Shines for',L=>s1(.6+.12*L)],
 ['Focal Point','Light gathers inside the lens itself.','In the lens',L=>x1(.15+.07*L)+' damage / 0.15 s'],
 ['Hall of Mirrors','Lenses that shine at the same time send light to each other.','Link',L=>x1(.12+.06*L)+' damage / 0.15 s'],
 ['Growing Light','The rays get hotter while the lens shines.','Up to',L=>'+'+10*L+'% damage'],
 ['Polar Light','Every 18 seconds all stars shine at once and sweep the sky with their rays.','Rays',L=>x1(.4+.14*L)+' damage / 0.15 s']],
(r,w,u,dt,f,c)=>{if(c[6]&&!(f.pn>0))every(r,f,'pk',18,dt,()=>{f.pn=2.4;f.pa=0;});if(f.pn>0){f.pn-=dt;f.pa+=dt*1.1;}if(!f.go)return;if(c[3])for(const q of f.bm)area(r,q.x,q.y,7,e=>Z(r,e,.15+.07*c[3]));
  if(c[4])for(let i=1;i<f.bm.length;i++){const a=f.bm[i-1],b=f.bm[i];onLine(r,a.x,a.y,b.x,b.y,1.8,e=>Z(r,e,.12+.06*c[4]));}
  if(f.pn>0){const s=new Set(),n=Math.min(10,w.sr.length);for(let i=0;i<n;i++){const a=f.pa+i*TAU/n;onLine(r,Math.cos(a)*9,Math.sin(a)*9,Math.cos(a)*r.s.range*1.05,Math.sin(a)*r.s.range*1.05,2,e=>s.add(e));}for(const e of s)Z(r,e,.4+.14*c[6]);}});
T('constel','cryo',[
 ['Larger Crystals','Crystals grow larger before they shatter.','Size',L=>'+'+7*L+'%'],
 ['Ice Bridge','A bridge of light freezes into a wall of ice.','Ice',L=>x1(.2+.08*L)+' damage / 0.3 s'],
 ['Six Splinters','A shattering crystal shoots a splinter from every arm.','Each splinter',dm(.35,.15)],
 ['Seed Crystal','A shattering crystal can start a small one nearby.','Chance',L=>10*L+'%'],
 ['Cold Light','Glowing stars chill the enemies around them.','Cold',L=>x1(.1+.05*L)+' damage / 0.4 s'],
 ['Absolute Zero','Every 18 seconds one giant crystal grows over the whole field and shatters.','Shatter',dm(1.6,.6)]],
(r,w,u,dt,f,c)=>{f.wl=(f.wl||[]).filter(q=>(q.t+=dt)<2.4);if(c[2]){for(const b of w.ev.br)f.wl.push({x:b.x,y:b.y,X:b.X,Y:b.Y,t:0,s:G.rnd()*9});if(f.wl.length&&tk(f,'bk',.3,dt)){const s=new Set();for(const q of f.wl)onLine(r,q.x,q.y,q.X,q.Y,3,e=>s.add(e));for(const e of s){slow(r,e,.7);Z(r,e,.2+.08*c[2]);}}}
  for(const q of f.br){if(c[3])fan(r,q.x,q.y,6,q.R*1.9,(.35+.15*c[3])*q.k,'#d8f6ff',q.a);if(c[4]&&G.rnd()<.1*c[4]*(q.k<1?.6:1)){const e=around(r,q.x,q.y,32,5,o=>(o.x-q.x)**2+(o.y-q.y)**2<100)[0];if(e)f.cy.push({x:e.x,y:e.y,t:0,l:.7,k:.7,a:q.a+.5,R:1});}}
  if(c[5]&&tk(f,'ck',.4,dt)){const s=new Set();for(const q of w.sr)if(q.c)area(r,q.x,q.y,7,e=>s.add(e));for(const e of s){slow(r,e,.6);Z(r,e,.1+.05*c[5]);}}
  if(c[6]&&!f.gz)every(r,f,'zk',18,dt,()=>{f.gz={t:0};});if(f.gz&&(f.gz.t+=dt/1.4)>=1){f.gz=null;fx({k:'cwave',x:0,y:0,r:r.s.range,l:.7,cap:2});for(const e of inR(r)){fx({k:'shatter',x:e.x,y:e.y,l:.45,cap:14,s:e.x});freeze(r,e,1.6,1);Z(r,e,1.6+.6*c[6]);}}});
T('constel','venom',[
 ['Thick Clouds','Clouds stay longer.','Stays for',L=>s1(3+.4*L)],
 ['Heavy Mix','Clouds that have merged are more poisonous.','For each merge',L=>'+'+(8+5*L)+'% damage'],
 ['Dark Stars','Stars inside a cloud sting the enemies near it.','Each star',dm(.35,.14)],
 ['Dark Matter','A cloud pulls the enemies around it toward its center.','Pull',L=>'+'+20*L+'%'],
 ['Fallout','A cloud that fades collapses first.','Collapse',dm(.6,.25)],
 ['Dead Star','Every 18 seconds a dark star swallows the light over the largest group, then bursts.','Burst',dm(2.6,1)]],
(r,w,u,dt,f,c)=>{if(c[3]&&f.po.length&&tk(f,'sk',.7,dt))for(const q of f.po)for(const e of around(r,q.x,q.y,q.r+14,2,()=>false)){fx({k:'zap',x:q.x,y:q.y,x2:e.x,y2:e.y,l:.22,cap:16,c:'#dcff9a',w:1.4});Z(r,e,.35+.14*c[3]);}
  if(c[4])for(const q of f.po)area(r,q.x,q.y,q.r*1.3,e=>{const d=Math.hypot(e.x-q.x,e.y-q.y);if(d>3)drag(e,q.x,q.y,Math.min(.4,(2+c[4])*dt/d*1.4));});
  if(c[5])for(const q of f.end)boom(r,q.x,q.y,q.r*1.1,.6+.25*c[5],'#b2e86a');
  if(c[6]&&!f.ds)every(r,f,'dk',18,dt,()=>{const e=big(r);if(e)f.ds={x:e.x,y:e.y,t:0};});const s=f.ds;if(s){s.t+=dt/1.6;area(r,s.x,s.y,28,e=>{const d=Math.hypot(e.x-s.x,e.y-s.y);if(d>2)drag(e,s.x,s.y,Math.min(.4,2.6*dt));});if(s.t>=1){f.ds=null;boom(r,s.x,s.y,22,2.6+c[6],'#b2e86a');fx({k:'cwave',x:s.x,y:s.y,r:30,l:.6,cap:3});}}});
T('constel','mortar',[
 ['Larger Shells','Every impact covers more ground.','Blast size',L=>'+'+7*L+'%'],
 ['Bullseye','A heavy shell lands in the middle of the figure.','Heavy shell',dm(.8,.3)],
 ['Bridge Barrage','Shells walk along every bridge of light.','Each shell',dm(.4,.16)],
 ['Glowing Craters','An impact leaves the ground glowing.','Glow',L=>x1(.08+.035*L)+' damage / 0.3 s'],
 ['Star Battery','Every 4 seconds all glowing stars fire a shell.','Each shell',dm(.4,.16)],
 ['Extinction','At the end of a large figure a giant meteor falls on the largest group.','Meteor',dm(2.5,1)]],
(r,w,u,dt,f,c)=>{if(c[2])for(const q of w.ev.cl)f.sh.push({x:q.x,y:q.y,t:-.45,m:.8+.3*c[2],R:u.S*.95,big:1});if(c[3])for(const b of w.ev.br)for(let i=0;i<5;i++)f.sh.push({x:b.x+(b.X-b.x)*i/4,y:b.y+(b.Y-b.y)*i/4,t:-.1*i,m:.4+.16*c[3],R:u.S*.55});
  f.gc=(f.gc||[]).filter(q=>(q.t+=dt)<2);if(c[4]){for(const q of f.bl){if(f.gc.length>=22)f.gc.shift();f.gc.push({x:q.x,y:q.y,R:q.R*.8,t:0,s:G.rnd()*9});}if(f.gc.length&&tk(f,'gk',.3,dt)){const s=new Set();for(const q of f.gc)area(r,q.x,q.y,q.R,e=>s.add(e));for(const e of s)Z(r,e,.08+.035*c[4]);}}
  if(c[5]&&tk(f,'bk',4,dt)){let i=0;for(const q of w.sr)if(q.c){const e=rndE(r,r.s.range*1.05);if(e)f.sh.push({x:e.x,y:e.y,ox:q.x,oy:q.y,t:-.05*i++,m:.4+.16*c[5],R:u.S*.6});}}
  if(c[6]&&w.ev.end){const e=big(r);if(e)f.mt={x:e.x,y:e.y,t:0};}const s=f.mt;if(s&&(s.t+=dt/.9)>=1){f.mt=null;boom(r,s.x,s.y,24,2.5+c[6],'#ffd98a');fx({k:'cwave',x:s.x,y:s.y,r:32,l:.6,cap:3});}});
T('constel','drone',[
 ['Longer Flight','A comet dives through more enemies before it burns out.','Enemies',L=>''+(4+L)],
 ['Burning Tail','The tail of a comet burns whoever it touches.','Tail',L=>x1(.12+.05*L)+' damage / 0.25 s'],
 ['Breakup','A comet that burns out breaks into two small ones.','Each',dm(.3,.12)],
 ['Formation','Every comet in the air makes all of them stronger.','For each comet',L=>'+'+(2+L)+'% damage'],
 ['Boss Hunters','Comets look for the boss first and hit it harder.','Against bosses',L=>'+'+15*L+'% damage'],
 ['Meteor Shower','Every 18 seconds twelve comets dive in from the edge of the sky.','Each hit',dm(.6,.2)]],
(r,w,u,dt,f,c)=>{if(c[2]&&f.cm.length&&tk(f,'tk',.25,dt)){const s=new Set();for(const q of f.cm)for(let i=0;i<q.tr.length;i+=6)area(r,q.tr[i],q.tr[i+1],2.6,e=>s.add(e));for(const e of s)Z(r,e,.12+.05*c[2]);}
  if(c[3])for(const q of f.dn)if(!q.sp&&f.launch){for(const e of [-1,1]){const n=f.cm.length;if(n<26)f.cm.push({x:q.x,y:q.y,a:q.a+e,n:2,m:(.3+.12*c[3])/1.15,h:new Set(),t:.3,tr:[],sp:1});}}
  if(c[6])every(r,f,'mk',18,dt,()=>{const o=G.rnd()*TAU,S=r.s.range*1.05;for(let i=0;i<12;i++){const a=o+i*TAU/12;f.cm.push({x:Math.cos(a)*S,y:Math.sin(a)*S,a:a+Math.PI,n:5,m:(.6+.2*c[6])/1.15,h:new Set(),t:0,tr:[],sp:1});}});});
T('constel','magnet',[
 ['Wider Field','The poles pull from farther away.','Reach',L=>'+'+2*L+' m'],
 ['Heavy Traffic','A collision hurts more for every enemy in it.','For each enemy',L=>'+'+(4+2*L)+'% damage'],
 ['Field Lines','The lines between two poles cut whoever crosses them.','Lines',L=>x1(.2+.08*L)+' damage / 0.15 s'],
 ['Rebound','A collision is followed by a second one.','Second collision',L=>(20+8*L)+'% damage'],
 ['Shaken Loose','A collision shakes stars out of the sky.','Each star',dm(.4,.15)],
 ['Singularity','Every 18 seconds everything in range is pulled to one point and crushed.','Crush',dm(2.4,.9)]],
(r,w,u,dt,f,c)=>{if(c[3]&&f.pr.length&&tk(f,'lk',.15,dt))for(const q of f.pr)onLine(r,q.a.x,q.a.y,q.b.x,q.b.y,2.5,e=>Z(r,e,.2+.08*c[3]));
  for(const q of f.cl){if(c[4]&&q.m===1)f.pr.push({a:q.a,b:q.b,x:q.x,y:q.y,l:around(r,q.x,q.y,18,20,()=>false),t:.35,m:.2+.08*c[4]});if(c[5]&&q.m===1&&w.fall)for(const e of around(r,q.x,q.y,45,3,()=>false))w.fall(e,.4+.15*c[5]);}
  if(c[6]&&!f.sn)every(r,f,'nk',18,dt,()=>{const e=big(r);if(e){const k=Math.max(1,22/e.d);f.sn={x:e.x*k,y:e.y*k,t:0};}});const s=f.sn;if(s){s.t+=dt/1.3;for(const e of inR(r,1.05))drag(e,s.x,s.y,Math.min(.4,2.4*dt));if(s.t>=1){f.sn=null;fx({k:'clash',x:s.x,y:s.y,r:22,a:0,l:.6,cap:10});boom(r,s.x,s.y,22,2.4+.9*c[6],'#9db0ff');fx({k:'cwave',x:s.x,y:s.y,r:34,l:.6,cap:3});}}});
T('constel','hydra',[
 ['More Stars in Line','The dragon can grow longer.','Extra stars',L=>'+'+2*L],
 ['Starlight Breath','Every 3 seconds the dragon breathes a cone of light.','Breath',dm(.7,.28)],
 ['Sharp Scales','Its body cuts deeper.','Body',L=>x1(.35+.07*L)+' damage / 0.3 s'],
 ['Hatchling','A small dragon flies along and hunts on its own.','Hatchling',L=>(20+10*L)+'% damage'],
 ['Under the Stars','Every glowing star makes the dragon faster and stronger.','For each star',L=>'+'+(1+.5*L).toFixed(1)+'%'],
 ['Dragon Dive','Every 15 seconds the dragon shoots straight through the largest group, and its trail explodes.','Trail',dm(1.4,.5)]],
(r,w,u,dt,f,c)=>{const l=f.dr;if(!l||!l.length)return;r.s.fuse.lm=1+(c[5]?.01+.005*c[5]:0)*w.lit;if(c[4]&&l.length<2)l.push({x:l[0].x,y:l[0].y,a:l[0].a+1,tr:[],k:0,sm:1});
  if(c[4]&&tk(f,'hk',.5,dt)&&l[1]){const e=around(r,l[1].x,l[1].y,9,1,()=>false)[0];if(e)Z(r,e,.2+.1*c[4]);}
  const h=l[0];if(f.fi>0)f.fi-=dt;if(c[2]&&h.e&&open(h.e)&&Math.hypot(h.e.x-h.x,h.e.y-h.y)<26&&tk(f,'fk',3,dt)){f.fi=.55;for(const e of around(r,h.x,h.y,27,30,()=>false))if(Math.abs(near(Math.atan2(e.y-h.y,e.x-h.x),h.a))<.6)Z(r,e,.7+.28*c[2]);}
  if(c[6]){every(r,f,'dk',15,dt,()=>{const e=big(r);if(e){h.a=Math.atan2(e.y-h.y,e.x-h.x);h.ds=.8;f.dt=[];}});if(h.ds>0&&f.dt&&(!f.dt.length||Math.hypot(h.x-f.dt[f.dt.length-1][0],h.y-f.dt[f.dt.length-1][1])>9))f.dt.push([h.x,h.y]);else if(f.dt&&!(h.ds>0)){for(const [x,y] of f.dt)boom(r,x,y,10,1.4+.5*c[6],'#7cf0d6');f.dt=null;}}});
T('constel','ironwood',[
 ['More Branches','Every figure grows more branches.','Branches',L=>''+(4+L)],
 ['Snapping Wood','Branches burst into splinters when they let go.','Each splinter',dm(.3,.13)],
 ['Forked','A branch grows on from an enemy that dies in its hold.','New branches',L=>''+(1+Math.ceil(L/2))],
 ['Star Fruit','A closing figure can leave a fruit that bursts when an enemy comes near.','Burst',dm(.7,.3)],
 ['Hedge of Light','Thorns grow out of every bridge.','Thorns',L=>x1(.2+.08*L)+' damage / 0.3 s'],
 ['Crown of the Sky','Every 18 seconds branches grow out of the tower to every enemy in range.','Squeeze',dm(1.8,.7)]],
(r,w,u,dt,f,c)=>{if(c[2])for(const q of f.sn)fan(r,q.x,q.y,7,16,.3+.13*c[2],'#d6ffc4',q.s);
  if(c[3])for(const q of f.tk)for(const o of q.l)if(o.e.dead&&!o.dn){o.dn=1;if(q.m===1)f.grow(o.x,o.y,1+Math.ceil(c[3]/2),20,.8);}
  f.ft=f.ft||[];if(c[4]){for(const q of w.ev.cl)if(f.ft.length<8&&G.rnd()<.6)f.ft.push({x:q.x,y:q.y,t:0,s:G.rnd()*9});for(const q of f.ft){q.t+=dt;if(q.t>1&&around(r,q.x,q.y,7,1,()=>false).length){q.z=1;boom(r,q.x,q.y,11,.7+.3*c[4],'#ffe08a');}}f.ft=f.ft.filter(q=>!q.z);}
  f.hg=(f.hg||[]).filter(q=>(q.t+=dt)<2.6);if(c[5]){for(const b of w.ev.br)f.hg.push({x:b.x,y:b.y,X:b.X,Y:b.Y,t:0,s:G.rnd()*9});if(f.hg.length&&tk(f,'bk',.3,dt)){const s=new Set();for(const q of f.hg)onLine(r,q.x,q.y,q.X,q.Y,3.2,e=>s.add(e));for(const e of s){slow(r,e,.5);Z(r,e,.2+.08*c[5]);}}}
  if(c[6]&&!f.cr)every(r,f,'ck',18,dt,()=>{f.cr={t:0,l:inR(r).slice(0,30).map(e=>({e,x:e.x,y:e.y})),s:G.rnd()*99};});const s=f.cr;if(s){s.t+=dt/1.2;for(const o of s.l)if(open(o.e)){slow(r,o.e,.4);o.x=o.e.x;o.y=o.e.y;}if(s.t>=1){f.cr=null;for(const o of s.l)if(open(o.e))Z(r,o.e,1.8+.7*c[6]);fx({k:'cwave',x:0,y:0,r:r.s.range*.9,l:.6,cap:2});}}});
})();
