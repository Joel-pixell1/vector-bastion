/* VECTOR BASTION - Siege: the player is the monster. Monsters walk to an enemy tower, the tower shoots back. Load after quests-packs.js. Rules only; the screen is in siege-ui.js.
   Een echt, klein gevecht: elk monster is een eenheid met een afstand tot de toren. De toren schiet altijd op de dichtstbijzijnde; een schot doet pas schade als het aankomt, een monster pas als het slaat (eens per seconde). Geld komt alleen uit die treffers. Elk gesneuveld monster levert Spoils op, schade aan de toren ook. Hetzelfde gevecht wordt gerekend terwijl je weg bent.
   Opslag S.sg: v = 2, n = nummer van de toren, b = hoogste nummer ooit (bonussen en pijlen), d = schade die de toren al heeft, c = Spoils, m = {monster: level}, q = {monster: aantal}, u = {horde-upgrade: level}. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,WP=LK.WP,SG=LK.SG={};
const K=SG.K={lv:19,start:10,hp:30,hg:1.3,fort:4,pay:11,pg:1.158,fall:.25,shot:1.5,sg:1.11,twice:25,cg:1.17,qg:1.9,most:10,kill:.9,kp:.85,good:.6,bad:1.6,back:2.5,
  range:75,front:36,mid:44,back2:52,atk:1,fly:170,dm:10,slots:[[1,3],[15,4],[30,5],[60,6]],combine:50,bonus:{dmg:.003,hp:.003,coins:.002}};

/* de monsters, in de volgorde waarin je ze vrijspeelt: p = kracht, hf/af = leven en aanval ten opzichte daarvan, sp = snelheid, u = prijs om vrij te spelen, c = eerste level, a = tweede exemplaar */
SG.M=[
  {id:'basic',n:'Basic',p:1,hf:1,af:1,sp:14,u:10,c:10,a:12,role:'Cheap and steady.'},
  {id:'fast',n:'Fast',p:3,hf:.5,af:1.2,sp:30,u:60,c:20,a:40,role:'Quickest to reach the wall.'},
  {id:'tank',n:'Tank',p:9,hf:2.5,af:.7,sp:8,u:400,c:70,a:250,role:'Stands in front and takes the shots.'},
  {id:'split',n:'Splitter',p:28,hf:1,af:1,sp:13,u:2000,c:250,a:1200,role:'Breaks into two when it falls.'},
  {id:'heal',n:'Healer',p:55,hf:.9,af:.6,sp:12,u:7000,c:800,a:4000,role:'Stands at the back and heals.'},
  {id:'shield',n:'Shielded',p:180,hf:2.2,af:1,sp:10,u:3e4,c:3000,a:1.8e4,role:'Very hard to break.'},
  {id:'ghost',n:'Phantom',p:600,hf:.8,af:1.3,sp:17,u:1.5e5,c:12000,a:9e4,role:'Some shots miss it.'},
  {id:'carrier',n:'Carrier',p:2200,hf:2,af:1,sp:8,u:1e6,c:60000,a:6e5,role:'Leaves a swarm behind.'}];
SG.BY=Object.fromEntries(SG.M.map(m=>[m.id,m]));
/* hoe een toren zich verdedigt: iv = tijd tussen schoten; good = daar minder kwetsbaar, bad = daar juist wel */
SG.DEF=[
  {id:'rapid',n:'Rapid guns',c:'#ffd166',iv:.25,good:['tank','shield'],bad:['fast','split']},
  {id:'cannon',n:'Heavy cannon',c:'#ff6b81',iv:1.2,good:['fast','split','basic'],bad:['tank','heal']},
  {id:'frost',n:'Frost field',c:'#7fd4ff',iv:.55,good:['heal','ghost','shield'],bad:['fast','basic']},
  {id:'ward',n:'Ward shield',c:'#c77dff',iv:.55,good:['split','carrier','fast'],bad:['tank','ghost']}];
SG.SYN=[
  {n:'Cover',need:['fast','tank'],on:['tank'],m:1.3,d:'Tanks +30%'},
  {n:'Flood',need:['fast','split'],on:['fast','split'],m:1.2,d:'Fast and Splitters +20%'},
  {n:'Mending',need:['heal'],on:null,m:1.15,d:'All others +15%'},
  {n:'Wall',need:['shield','heal'],on:['shield'],m:1.4,d:'Shielded +40%'},
  {n:'Haunt',need:['ghost','carrier'],on:['ghost','carrier'],m:1.25,d:'Phantoms and Carriers +25%'}];
/* upgrades voor het hele leger */
SG.UP=[
  {id:'claw',n:'Claws',d:'Damage',v:.1,c:60,g:1.4},
  {id:'shell',n:'Shells',d:'Health',v:.1,c:60,g:1.4},
  {id:'legs',n:'Legs',d:'Speed',v:.04,c:120,g:1.5,max:25},
  {id:'loot',n:'Plunder',d:'Spoils',v:.08,c:150,g:1.55}];
SG.UBY=Object.fromEntries(SG.UP.map(u=>[u.id,u]));
/* bijzondere schoten: om de beurt een level per gevallen fort (elke tiende toren) */
SG.SP=[
  {id:'pierce',n:'Piercing arrow',every:6,mul:l=>.4+.1*(l-1),d:(p)=>`Every 6th shot goes through and hits a second enemy for ${p}%.`},
  {id:'split',n:'Splitting arrow',every:8,mul:l=>.25+.06*(l-1),d:(p)=>`Every 8th shot splits into two shards of ${p}%.`},
  {id:'back',n:'Returning arrow',every:10,mul:l=>.5+.1*(l-1),d:(p)=>`Every 10th shot flies back and hits another enemy for ${p}%.`}];

/* een opslag van de eerste versie: niveaus blijven, elk vak van toen is nu een exemplaar. Alleen de gratis Basic op level 1: die speel je nu zelf vrij */
const st=()=>{const s=G.S.sg;if(s.v!==2){const old=s.m||{},free=Object.keys(old).length<2&&!(old.basic>1);s.v=2;s.q={};s.u={};
    if(free){s.m={};s.c=Math.max(s.c||0,K.start);}
    else{const n=K.slots.filter(q=>s.n>=q[0]).pop()[1],sl=(s.sl||[]).slice(0,n).map(id=>old[id]?id:'basic');for(const id in old)s.q[id]=Math.max(1,sl.filter(x=>x===id).length);}}
  s.b=Math.max(s.b||1,s.n);return s;};
SG.state=st;
/* zo staan schade en leven op het scherm (tien keer zo groot, dan zijn het hele getallen) */
SG.num=v=>{const x=Math.max(v>0?1:0,Math.round(v*K.dm));return x<1e4?x.toLocaleString('en-US'):G.fmt(x);};
SG.on=()=>G.has('siege');
SG.fort=n=>n%10===0;
SG.def=(n=st().n)=>SG.DEF[(n-1+Math.floor((n-1)/10))%4];
SG.hp=(n=st().n)=>K.hp*Math.pow(K.hg,n-1)*(SG.fort(n)?K.fort:1);
SG.pay=(n=st().n)=>K.pay*Math.pow(K.pg,n-1)*(SG.fort(n)?K.fort:1);
SG.shot=(n=st().n)=>K.shot*Math.pow(K.sg,n-1)*(SG.fort(n)?1.5:1);   /* schade per seconde van de toren */
SG.upv=id=>1+SG.UBY[id].v*(st().u[id]||0);
SG.grow=l=>l*Math.pow(2,Math.floor(l/K.twice));
SG.links=()=>{const s=st();return SG.SYN.filter(q=>q.need.every(x=>s.q[x]));};
const boost=id=>SG.links().reduce((v,q)=>(q.on?q.on.includes(id):!q.need.includes(id))?v*q.m:v,1);
SG.atk=(id,l=st().m[id]||1)=>SG.BY[id].p*SG.BY[id].af*SG.grow(l)*SG.upv('claw')*boost(id);
SG.life=(id,l=st().m[id]||1)=>10*SG.BY[id].p*SG.BY[id].hf*SG.grow(l)*SG.upv('shell');
SG.bounty=(id,l=st().m[id]||1)=>K.kill*SG.BY[id].p*Math.pow(SG.grow(l),K.kp)*SG.upv('loot');

/* ---------- het gevecht ---------- */
const sim=SG.sim={u:[],p:[],cd:0,hc:0,k:0,own:null};
SG.ev=null;   /* het scherm zet hier een lijst neer om te zien wat er gebeurt */
const ev=e=>{if(SG.ev&&SG.ev.length<90)SG.ev.push(e);};
const rnd=()=>Math.random();
/* Tanks en Shielded staan vooraan, Healers achteraan: wie vooraan staat is het dichtst bij en krijgt de schoten */
const ROW={tank:'front',shield:'front',heal:'back2'};
const spawn=(u,wait)=>{u.a=(sim.k++*2.399963+rnd()*.3)%(Math.PI*2);u.d=100+rnd()*4;u.stop=K[ROW[u.id]||'mid']+rnd()*2;u.hp=1;u.due=0;u.t=wait;u.f=0;u.cd=.5;u.sw=9;u.life=(u.life||0)+1;return u;};
/* elk exemplaar in q is een vaste eenheid die telkens terugkomt; zwermpjes (mini) zijn er maar een keer */
function sync(){const s=st();let first=false;if(sim.own!==s){sim.own=s;sim.u=[];sim.p=[];sim.cd=0;first=true;}
  for(const m of SG.M){let have=0;for(const u of sim.u)if(!u.mini&&u.id===m.id)have++;for(let i=have;i<(s.q[m.id]||0);i++)sim.u.push(spawn({id:m.id},first?i*.4:0));}}
SG.reset=()=>{sim.own=null;};
const pos=u=>[Math.cos(u.a)*u.d,Math.sin(u.a)*u.d];
function die(u,o){const s=st(),mini=u.mini,c=SG.bounty(u.id)*(mini?.15:1);s.c+=c;o.c+=c;const[x,y]=pos(u);ev({k:'die',x,y,id:mini?'mini':u.id,c});
  u.life++;if(mini){u.gone=1;return;}
  const brood=u.id==='split'?2:u.id==='carrier'?3:0;
  for(let i=0;i<brood&&sim.u.length<130;i++)sim.u.push({id:u.id,mini:1,life:0,a:u.a+(i-(brood-1)/2)*(10/Math.max(14,u.d)),d:u.d,stop:u.stop,hp:1,due:0,t:0,f:0,cd:.5,sw:9});
  spawn(u,K.back);}
function fall(o){const s=st(),n=s.n,c=SG.pay(n)*K.fall*SG.upv('loot');s.c+=c;o.c+=c;s.d=0;s.n++;s.b=Math.max(s.b,s.n);o.fell++;ev({k:'fall',n});
  if(SG.fort(n)&&s.n>=s.b){const j=(n/10-1)%3;o.sp.push({n,i:j,lv:SG.spLv(j)});}
  sim.p=[];sim.u=sim.u.filter(u=>!u.mini);sim.u.forEach((u,i)=>spawn(u,.6+i*.25));}
/* wat een schot van de toren bij dit monster doet: schade en het deel van zijn leven */
const blow=(u,def,base,share)=>{const d=base*share*(def.good.includes(u.id)?K.good:def.bad.includes(u.id)?K.bad:1);return{d,f:d/(SG.life(u.id)*(u.mini?.25:1))};};
function land(p,def,o){const u=p.u,same=u.life===p.life;if(same)u.due=Math.max(0,u.due-p.f);
  if(p.miss){ev({k:'miss',x:p.x,y:p.y});return;}
  const list=p.boom?sim.u.filter(q=>{if(q.t>0||q.gone)return false;const[x,y]=pos(q);return Math.hypot(x-p.x,y-p.y)<18;}):same&&!u.gone?[u]:[];
  if(p.boom)ev({k:'boom',x:p.x,y:p.y});
  for(const q of list){const h=blow(q,def,p.base,q===u?1:.7),[x,y]=pos(q);q.hp-=h.f;q.f=.12;ev({k:'dmg',x,y,d:h.d});if(q.hp<=1e-9)die(q,o);}
  sim.u=sim.u.filter(q=>!q.gone);}
SG.step=(dt,o)=>{const s=st();sync();if(!sim.u.length)return;
  const n=s.n,def=SG.def(n),hp=SG.hp(n),legs=SG.upv('legs');
  /* de schoten die onderweg zijn */
  for(const p of sim.p){p.t+=dt;if(p.u.life===p.life&&!p.u.gone)[p.x,p.y]=pos(p.u);}
  const due=sim.p.filter(p=>p.t>=p.T);if(due.length){sim.p=sim.p.filter(p=>p.t<p.T);for(const p of due)land(p,def,o);}
  /* Healers: een keer per seconde */
  if((sim.hc+=dt)>=1){sim.hc-=1;let h=0;for(const u of sim.u)if(u.id==='heal'&&!u.mini&&!(u.t>0))h++;
    if(h)for(const u of sim.u)if(!(u.t>0)&&u.hp<1){u.hp=Math.min(1,u.hp+Math.min(.09,.03*h));const[x,y]=pos(u);ev({k:'heal',x,y});}}
  /* de monsters: lopen, en aan de muur slaan */
  for(const u of sim.u){u.sw+=dt;if(u.t>0){u.t-=dt;continue;}
    if(u.f>0)u.f-=dt;
    if(u.d>u.stop){u.d=Math.max(u.stop,u.d-SG.BY[u.id].sp*(u.mini?1.6:1)*legs*(def.id==='frost'&&u.d<60?.55:1)*dt);continue;}
    if((u.cd-=dt)>0)continue;u.cd+=K.atk;
    const hit=SG.atk(u.id)*K.atk*(u.mini?.25:1)*(def.id==='ward'&&def.good.includes(u.id)?.6:1),left=hp-s.d,d=Math.min(left,hit),c=SG.pay(n)*SG.upv('loot')*(1-K.fall)*d/hp,[x,y]=pos(u);
    s.c+=c;o.c+=c;s.d+=d;u.sw=0;ev({k:'hit',x,y,d:hit,c,id:u.id});
    if(d>=left-1e-9){fall(o);return;}}
  /* de toren: altijd wie het dichtst bij is (een monster dat al genoeg schoten onderweg heeft, telt niet mee) */
  if((sim.cd-=dt)<=0){let b=null,bv=1e9;for(const u of sim.u){if(u.t>0||u.d>K.range||u.due>=u.hp)continue;if(u.d<bv){bv=u.d;b=u;}}
    if(!b)sim.cd=0;else{sim.cd+=def.iv;if(sim.cd<0)sim.cd=def.iv;
      const base=SG.shot(n)*def.iv,miss=b.id==='ghost'&&rnd()<.35,h=miss?{f:0}:blow(b,def,base,1),[x,y]=pos(b);b.due+=h.f;
      sim.p.push({u:b,life:b.life,x,y,t:0,T:Math.max(.1,b.d/K.fly),base,f:h.f,miss,boom:def.id==='cannon'});}}};

/* ---------- de tijd ---------- */
const none=()=>({c:0,fell:0,sp:[]});
const tell=o=>{if(o.fell){if(G.run)G.run.dirty=true;G.emit('siege',o);}return o;};
SG.run=sec=>{const o=none();if(!SG.on()||!(sec>0))return o;const h=.1,n=Math.min(1e5,Math.round(sec/h)),see=SG.ev;SG.ev=null;try{for(let i=0;i<n;i++)SG.step(h,o);}finally{SG.ev=see;}return tell(o);};
let acc=0;
SG.lag=()=>acc;   /* tijd die het scherm al verder is dan het gevecht */
{const f=G.tickLabs;G.tickLabs=function(dt,off){const r=f.apply(this,arguments);if(!off&&SG.on()){acc=Math.min(2,acc+dt);const o=none();while(acc>=.05){acc-=.05;SG.step(.05,o);}tell(o);}return r;};}
/* weg geweest: dezelfde grenzen als het andere inkomen (hooguit 24 uur, en een deel van de tijd) */
{const f=G.offline;G.offline=sec=>{const o=f(sec);o.sg=SG.run(o.cap*(o.e||0));return o;};}

/* ---------- kopen ---------- */
SG.next=()=>(SG.M.find(m=>!st().m[m.id])||{}).id;
SG.unlockCost=id=>SG.BY[id].u;
SG.levelCost=(id,l=st().m[id])=>SG.BY[id].c*Math.pow(K.cg,l-1);
SG.moreCost=(id,q=st().q[id])=>SG.BY[id].a*Math.pow(K.qg,q-1);
SG.upCost=(id,l=st().u[id]||0)=>SG.UBY[id].c*Math.pow(SG.UBY[id].g,l);
const spend=c=>{const s=st();if(s.c<c)return false;s.c-=c;return true;};
SG.canUnlock=id=>!st().m[id]&&st().c>=SG.unlockCost(id)&&SG.next()===id;
SG.unlock=id=>{if(!SG.canUnlock(id))return false;const s=st();s.c-=SG.unlockCost(id);s.m[id]=1;s.q[id]=1;ev({k:'buy',id});return true;};
SG.level=id=>{const s=st();if(!s.m[id]||!spend(SG.levelCost(id)))return false;s.m[id]++;ev({k:'buy',id});return true;};
SG.more=id=>{const s=st();if(!s.m[id]||s.q[id]>=K.most||!spend(SG.moreCost(id)))return false;s.q[id]++;ev({k:'buy',id});return true;};
SG.up=id=>{const s=st(),u=SG.UBY[id];if(!u||u.max&&(s.u[id]||0)>=u.max||!spend(SG.upCost(id)))return false;s.u[id]=(s.u[id]||0)+1;ev({k:'buy'});return true;};
/* opnieuw beginnen: leger, Spoils en toren terug naar nul; wat de eigen toren al kreeg (b) blijft */
SG.restart=()=>{const s=st();Object.assign(s,{n:1,d:0,c:K.start,m:{},q:{},u:{}});SG.reset();return true;};

/* ---------- wat de eigen toren ervan krijgt ---------- */
SG.spLv=(i,n=st().b)=>{const f=Math.floor((n-1)/10);return Math.floor((f+2-i)/3);};      /* fort 1 = pierce, 2 = split, 3 = back, 4 = pierce 2 ... */
SG.bonus=(n=st().b)=>{const t=n-1,o={dmg:0,hp:0,coins:0};for(const [i,k] of ['dmg','hp','coins'].entries()){let c=0;for(let q=i+1;q<=t;q+=3)if(!SG.fort(q))c++;o[k]=c*K.bonus[k];}return o;};
SG.combines=()=>!!G.S.sg&&st().b>K.combine;
const mine=r=>SG.on()&&!(r&&r.trial);
{const f=G.stats;G.stats=function(run){const s=f(run);if(mine(run)){const b=SG.bonus();s.dmg*=1+b.dmg;s.hp*=1+b.hp;s.coins*=1+b.coins;}return s;};}
SG.fx=[];   /* wat er in het eigen gevecht te zien is, voor siege-ui.js */
const free=(r,e)=>o=>o!==e&&!o.dead&&!(o.gh>0)&&!(o.po>0)&&o.d<=r.s.range*1.2;
const close=(r,x,y,ok,max)=>{let b=null,m=max*max;for(const o of r.e){if(!ok(o))continue;const q=(o.x-x)**2+(o.y-y)**2;if(q<m){m=q;b=o;}}return b;};
const show=f=>{if(SG.fx.length<24)SG.fx.push(f);};
const hit=(r,o,d)=>G.hurt(r,o,d,'sg');
{const f=G.onShot;G.onShot=(r,e,b)=>{if(f)f(r,e,b);if(!mine(r)||st().b<=10)return;const n=r.sgn=(r.sgn||0)+1,dmg=b.d;
  SG.SP.forEach((p,i)=>{const lv=SG.spLv(i);if(!lv||n%p.every||r.over)return;const d=dmg*p.mul(lv),ok=free(r,e),x=e.x,y=e.y;
    if(p.id==='pierce'){let o=null,m=30;for(const q of r.e){if(!ok(q))continue;const u=(q.x-x)*e.c+(q.y-y)*e.s;if(u>0&&u<m&&Math.abs((q.y-y)*e.c-(q.x-x)*e.s)<9){m=u;o=q;}}o=o||close(r,x,y,ok,18);
      show({k:'pierce',x,y,tx:o?o.x:x+e.c*14,ty:o?o.y:y+e.s*14});if(o)hit(r,o,d);}
    else if(p.id==='split'){const a=close(r,x,y,ok,28),c=a&&close(r,x,y,q=>ok(q)&&q!==a,28);for(const o of [a,c])if(o){show({k:'split',x,y,tx:o.x,ty:o.y});hit(r,o,d);}}
    else{const o=close(r,x*.5,y*.5,ok,40);if(o){show({k:'back',x,y,tx:o.x,ty:o.y});hit(r,o,d);}}});};}

/* ---------- combines ---------- de gewone weg blijft; na toren 50 staan ze ook open voor je wapens */
{const f=WP.fuseOpen;WP.fuseOpen=(a,b)=>f(a,b)||SG.combines();}

/* ---------- vrijspelen en opslag ---------- */
D.SYS.push({id:'siege',lv:K.lv,n:'Siege',i:'siege',d:'A new tab where you are the monster. Send your army at enemy towers and take their power for your own.'});D.SYSL.siege=K.lv;
{const f=G.fresh;G.fresh=()=>{const S=f();S.sg={n:1,d:0,c:K.start,m:{}};return S;};}
if(typeof module!=='undefined'&&module.exports)module.exports=SG;
})(typeof window!=='undefined'?window:globalThis);
