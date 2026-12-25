/* VECTOR BASTION - drie late events (Siege Line, Rival Tower, Supply Convoy) en elites. Laden na events.js. Alleen regels; beeld in events-more-draw.js.
   Dezelfde afspraken als events.js: alles is een lichaam dat je kunt raken, K.pace houdt een event in echte tijd even lang.
   Siege Line     drie kanonnen graven zich in aan de rand en laden samen een salvo. Elk kanon dat je vernietigt, schiet niet mee.
   Rival Tower    een vijandelijke toren bouwt zich op aan de rand en schiet terug. Verslaan = Core Burst meteen vol.
   Supply Convoy  vijf vrachtschepen op een rij. Elk volgend schip dat je pakt is meer waard.
   Elite          een gewone vijand met een eigen ring, meer levens en een extra aanval. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,FL=LK.FL,EV=LK.EV,X=BT.x,TAU=Math.PI*2,A=BT.api.ACT,K=EV.K;
Object.assign(K,{
  siege:{w:52,n:3,gap:.42,at:.9,hp:5,gun:5,load:9,rounds:2,shots:5,atk:2.4,cap:.025,cash:14,coin:5},
  rival:{w:66,at:.84,hp:9,gun:17,t:30,every:1.1,atk:1.8,cap:.03,wall:7,sh:5,cash:40,coin:20},
  convoy:{w:82,n:5,t:15,near:.55,hp:2.6,gun:2.6,cash:6,coin:4,step:7.6}});
Object.assign(EV.INFO,{
  siege:{n:'Siege Line',k:'siege',c:'#ff8a5c',d:'Three cannons load a volley together. Every cannon you destroy stays silent.',end:'The siege is lifted',won:'Siege broken'},
  rival:{n:'Rival Tower',k:'rival',c:'#ff5d73',d:'It shoots back. Destroy it to fill your Core Burst at once.',end:'The rival withdrew',won:'Rival destroyed'},
  convoy:{n:'Supply Convoy',k:'hauler',c:'#7fe0c4',d:'Five ships full of coins. Each one you destroy pays more than the last.',end:'The convoy passed',won:'Convoy captured'}});
const base={sides:4,no:1,nw:1,sub:1,heavy:1,atk:1,spd:0};
Object.assign(D.EN,{
  siege:{...base,n:'Siege Cannon',hp:K.siege.hp,size:3.4,col:'#ff8a5c',cash:K.siege.cash,coin:K.siege.coin,d:'Loads a heavy volley.'},
  rival:{...base,n:'Rival Tower',hp:K.rival.hp,size:5,col:'#ff5d73',cash:K.rival.cash,coin:K.rival.coin,d:'Shoots back.'},
  hauler:{...base,n:'Hauler',hp:K.convoy.hp,size:2.9,col:'#7fe0c4',cash:K.convoy.cash,coin:K.convoy.coin,d:'Carries coins.'}});
const say=(k,o)=>{if(G.fx)G.fx('event',{k,...o});},put=(e,x,y)=>{e.d=Math.max(.1,Math.hypot(x,y));X.turn(e,Math.atan2(y,x));};
const gun=r=>{const s=r.s;return Math.max(s.dmg*s.aspd*(1+s.critC*(s.critD-1)),(r.evs&&r.evs.dps)||0);};
function body(r,ev,k,a,d,p,min){const e=X.add(r,r.bt,k,a,d,1);if(!e)return null;e.hp=e.max=Math.max(e.max,min)*p;e.evt=ev;e.late=true;e.p=p;e.cd=9;e.q=0;e.sp=0;return e;}
{const f=EV.start;EV.start=(r,k)=>{
  if(!(k in {siege:1,rival:1,convoy:1}))return f(r,k);
  const p=FL.pace(),dir=k==='convoy'?G.rnd()*TAU:-.25+G.rnd()*(Math.PI+.5),B=X.born(r),s=r.evs,z=G.S.btSeen||(G.S.btSeen={}),first=!z['ev_'+k],c=K[k],l=[],g=gun(r)*c.gun;s.last=k;s.clock=0;
  if(k==='siege')for(let i=0;i<c.n;i++){const e=body(r,k,'siege',dir+(i-1)*c.gap,B,p,g);if(e){e.i=i;e.n=c.rounds;l.push(e);}}
  else if(k==='rival'){const e=body(r,k,'rival',dir,B,p,g);if(e){e.T0=c.t*p;l.push(e);}}
  else{const n=r.s.range*c.near,h=Math.sqrt(B*B-n*n),co=Math.cos(dir),si=Math.sin(dir);for(let i=0;i<c.n;i++){const e=body(r,k,'hauler',dir,B,p,g);if(!e)continue;Object.assign(e,{i,ux:-si,uy:co,px:co*n,py:si*n,h,T0:c.t*p});put(e,e.px-e.ux*(h+i*c.step*1.7),e.py-e.uy*(h+i*c.step*1.7));l.push(e);}}
  if(!l.length){s.on=null;return false;}
  s.on={k,p,list:l,A:dir,got:0};z['ev_'+k]=1;say('start',{ev:k,first,a:dir,p});return true;};}

/* ---------- GEDRAG ---------- */
const dig=(r,e,at,dt)=>{const d=r.s.range*at;if(e.on)return true;e.d=Math.max(d,e.d-16/e.p*dt*(e.sl>0?.6:1));X.turn(e,e.a);if(e.d<=d+.01){e.on=1;say('open',{ev:e.evt,x:e.x,y:e.y});}return false;};
A.siege=(r,e,dt)=>{const c=K.siege;e.cd=9;if(!dig(r,e,c.at,dt))return;
  e.q+=dt*(e.sl>0?.6:1)/e.p;e.load=Math.min(1,e.q/c.load);if(e.q<c.load)return;
  e.q=0;e.load=0;e.n--;for(let j=0;j<c.shots;j++)X.shotAt(r,e,e.a+(j-(c.shots-1)/2)*.05,e.d-3+Math.abs(j-(c.shots-1)/2)*2.4,c.atk,c.cap);say('volley',{ev:'siege',x:e.x,y:e.y,a:e.a});
  if(e.n<=0){e.dead=e.done=true;if(!r.evs.on.list.some(o=>!o.dead))say('end',{ev:'siege'});}};
A.rival=(r,e,dt)=>{const c=K.rival;e.cd=9;if(!dig(r,e,c.at,dt))return;
  const v=dt*(e.sl>0?.6:1)/e.p;e.q+=v;e.left=1-e.q*e.p/e.T0;if(e.left<=0){e.dead=e.done=true;say('end',{ev:'rival'});return;}
  e.w=(e.w||0)+v;if(e.w>=c.wall){e.w=0;e.sh=Math.max(e.sh,c.sh);say('wall',{ev:'rival',x:e.x,y:e.y});}
  e.f=(e.f||0)+v;if(e.f>=c.every){e.f-=c.every;for(const o of [-.045,.045])X.shotAt(r,e,e.a+o,e.d-3,c.atk,c.cap);}};
A.hauler=(r,e,dt)=>{e.cd=9;e.q+=dt*(e.sl>0?.6:1);const c=K.convoy,L=2*e.h+c.n*c.step*1.7,m=-e.h-e.i*c.step*1.7+L*e.q/e.T0;e.face=Math.atan2(e.uy,e.ux);
  if(m>e.h){e.dead=e.done=true;const o=r.evs.on;if(o&&!o.list.some(q=>!q.dead))say('end',{ev:'convoy'});return;}
  put(e,e.px+e.ux*m,e.py+e.uy*m);};
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);const o=r.evs&&r.evs.on;if(!o||e.evt!==o.k)return;
  if(e.k==='hauler'){o.got++;for(const q of o.list)if(!q.dead&&q!==e)q.T=pay(o.got);say('catch',{ev:'convoy',x:e.x,y:e.y,n:o.got});}
  if(e.k==='rival'&&FL.open(r)){r.cb=1;if(!(r.cbT>0))say2(r);}};}
const say2=r=>{if(G.fx)G.fx('charged',r);},PT={},pay=n=>PT[n]||(PT[n]={...D.EN.hauler,cash:K.convoy.cash*(1+n),coin:K.convoy.coin*(1+n)});
/* events.js meldt 'won' voor elk lichaam. Bij meer lichamen telt alleen het laatste; van een konvooi moet je ze allemaal hebben */
EV.last=o=>{if(o.list.length<2)return true;if(o.fin||o.list.some(e=>!e.dead)||o.k==='convoy'&&o.got<o.list.length)return false;o.fin=1;return true;};

/* ---------- ELITES ---------- */
const EL=LK.EL={K:{w:35,p:.07,max:2,hp:4,atk:1.4,pay:3},KIND:{
  barrage:{n:'Barrage',c:'#ffb347',d:'Stops at a distance and fires salvos.'},
  surge:{n:'Surge',c:'#ff5d9e',d:'At half health it shields itself and charges.'},
  beacon:{n:'Beacon',c:'#8dffb8',d:'Enemies around it move faster.'},
  sapper:{n:'Sapper',c:'#e8e14f',d:'Its last breath slows your weapons.'}}};
const NM=Object.keys(EL.KIND),ET={},typ=T=>{const k=T.n+T.cash+T.coin;return ET[k]||(ET[k]={...T,cash:T.cash*EL.K.pay,coin:T.coin*EL.K.pay});};
/* de vier soorten komen om de 20 waves erbij, zodat je ze een voor een leert kennen */
EL.open=r=>r.tier>1?NM:NM.slice(0,Math.max(0,1+Math.floor((r.wave-EL.K.w)/20)));
EL.make=(r,e,k)=>{const c=EL.K;e.elt=k;e.T=typ(e.T);e.hp=e.max=e.max*c.hp;e.atk*=c.atk;e.sz*=1.3;e.sp*=.85;e.eq=0;const z=G.S.btSeen||(G.S.btSeen={});if(!z['el_'+k]){z['el_'+k]=1;say('elite',{k2:k});}return e;};
const plain=e=>!e.dead&&!e.elt&&!e.ex&&!e.evt&&!e.fo&&!e.gid&&!e.mate&&!e.pk&&!e.T.boss&&(e.k==='basic'||e.k==='tank'||e.k==='fast');
const DO={
 barrage(r,e,dt){const d=r.s.range*.68;if(e.d>d)return;if(!e.eh){e.eh=1;X.speed(e,0);}e.eq+=dt*(e.sl>0?.6:1);if(e.eq<3.2)return;e.eq=0;for(let j=-1;j<2;j++)X.shotAt(r,e,e.a+j*.06,e.d-2,1,.03);say('salvo',{x:e.x,y:e.y,a:e.a});},
 surge(r,e){if(!e.eh&&e.hp<e.max*.5){e.eh=1;e.sh=Math.max(e.sh,0)+4;X.speed(e,(e.w0!==undefined?e.w0:e.sp)*2.4);say('surge',{x:e.x,y:e.y,a:e.a});}},
 beacon(r,e,dt){for(const o of r.e)if(o!==e&&!o.dead&&!o.T.boss&&!o.evt&&!o.pk&&!X.frozen(o)&&o.st!==1&&o.st!==2&&!o.T.stop&&o.d>16&&(o.x-e.x)**2+(o.y-e.y)**2<324&&o.k!=='swarm'){o.d-=o.sp*.35*dt;X.turn(o,o.a);o.bcn=r.t+.1;}},
 sapper(){}};
{const f=G.step;G.step=function(r,dt){f(r,dt);if(!BT.on||r.over||r.trial||G.run!==r||!r.bt||r.wave<EL.K.w)return;
  let n=0;for(const e of r.e)if(e.elt&&!e.dead)n++;
  for(let i=0;i<r.e.length;i++){const e=r.e[i];if(e.dead)continue;if(!e.elc&&e.bt){e.elc=1;if(n<EL.K.max&&e.age<1&&r.wave%10&&plain(e)&&G.rnd()<EL.K.p){const l=EL.open(r);if(l.length){EL.make(r,e,l[Math.floor(G.rnd()*l.length)]);n++;}}}
    if(e.elt&&!X.frozen(e)&&!(e.gh>0))DO[e.elt](r,e,dt);}
};}
{const f=G.onKill;G.onKill=(r,e,src)=>{f(r,e,src);if(e.elt&&!r.trial){if(e.elt==='sapper'&&e.d<=r.s.range&&r.bt){r.bt.jam=Math.max(r.bt.jam||0,2);say('sap',{x:e.x,y:e.y});}say('eldown',{x:e.x,y:e.y,k2:e.elt});}};}
if(typeof module!=='undefined'&&module.exports)module.exports=EL;
})(typeof window!=='undefined'?window:globalThis);
