/* VECTOR BASTION - Siege: the player is the monster. An army marches on an enemy tower by itself. Load after quests-packs.js. Rules only; the screen is in siege-ui.js.
   Niets wordt nagebootst: het leger doet een vaste schade per seconde (monsters, hun samenspel en de zwakke kant van de toren), dus weg zijn is alleen uitrekenen.
   Opslag S.sg: n = nummer van de toren, d = schade die hij al heeft, c = Spoils, m = {monster: level}, sl = wie er in de plaatsen staat. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,WP=LK.WP,SG=LK.SG={};
const K=SG.K={lv:19,hp:120,hg:1.22,fort:4,pay:7,pg:1.14,fall:.25,grow:1,twice:25,cg:1.17,good:1.7,bad:.5,copy:.85,slots:[[1,3],[15,4],[30,5],[60,6]],combine:50,
  bonus:{dmg:.003,hp:.003,coins:.002}};

/* de monsters, in de volgorde waarin je ze vrijspeelt: d = schade per seconde op level 1, u = prijs om vrij te spelen, c = prijs van het eerste level */
SG.M=[
  {id:'basic',n:'Basic',d:1,u:0,c:10,role:'Cheap and steady.'},
  {id:'fast',n:'Fast',d:3,u:60,c:20,role:'Draws fire. Protects Tanks.'},
  {id:'tank',n:'Tank',d:9,u:400,c:70,role:'Takes the heavy hits.'},
  {id:'split',n:'Splitter',d:28,u:2000,c:250,role:'Divides. Floods with Fast.'},
  {id:'heal',n:'Healer',d:55,u:7000,c:800,role:'Everyone else hits 15% harder.'},
  {id:'shield',n:'Shielded',d:180,u:3e4,c:3000,role:'A wall together with a Healer.'},
  {id:'ghost',n:'Phantom',d:600,u:1.5e5,c:12000,role:'Slips through. Haunts with Carrier.'},
  {id:'carrier',n:'Carrier',d:2200,u:1e6,c:60000,role:'Brings its own swarm.'}];
SG.BY=Object.fromEntries(SG.M.map(m=>[m.id,m]));
/* hoe een toren zich verdedigt: welk monster daar goed (maal K.good) of slecht (maal K.bad) tegen is */
SG.DEF=[
  {id:'rapid',n:'Rapid guns',c:'#ffd166',good:['tank','shield'],bad:['fast','split']},
  {id:'cannon',n:'Heavy cannon',c:'#ff6b81',good:['fast','split','basic'],bad:['tank','heal']},
  {id:'frost',n:'Frost field',c:'#7fd4ff',good:['heal','ghost','shield'],bad:['fast','basic']},
  {id:'ward',n:'Ward shield',c:'#c77dff',good:['split','carrier','fast'],bad:['tank','ghost']}];
/* samenspel: need = wie er allebei moeten staan, on = wie er sterker van worden (null = alle anderen) */
SG.SYN=[
  {n:'Cover',need:['fast','tank'],on:['tank'],m:1.3,d:'Fast draws fire: Tanks +30%'},
  {n:'Flood',need:['fast','split'],on:['fast','split'],m:1.2,d:'Fast and Splitters +20%'},
  {n:'Mending',need:['heal'],on:null,m:1.15,d:'A Healer: all others +15%'},
  {n:'Wall',need:['shield','heal'],on:['shield'],m:1.4,d:'Shielded +40%'},
  {n:'Haunt',need:['ghost','carrier'],on:['ghost','carrier'],m:1.25,d:'Phantoms and Carriers +25%'}];
/* bijzondere schoten: om de beurt een level per gevallen fort (elke tiende toren) */
SG.SP=[
  {id:'pierce',n:'Piercing arrow',every:6,mul:l=>.4+.1*(l-1),d:(p)=>`Every 6th shot goes through and hits a second enemy for ${p}%.`},
  {id:'split',n:'Splitting arrow',every:8,mul:l=>.25+.06*(l-1),d:(p)=>`Every 8th shot splits into two shards of ${p}%.`},
  {id:'back',n:'Returning arrow',every:10,mul:l=>.5+.1*(l-1),d:(p)=>`Every 10th shot flies back and hits another enemy for ${p}%.`}];

const st=()=>G.S.sg;
SG.on=()=>G.has('siege');
SG.fort=n=>n%10===0;
SG.def=(n=st().n)=>SG.DEF[(n-1+Math.floor((n-1)/10))%4];
SG.hp=(n=st().n)=>K.hp*Math.pow(K.hg,n-1)*(SG.fort(n)?K.fort:1);
SG.pay=(n=st().n)=>K.pay*Math.pow(K.pg,n-1)*(SG.fort(n)?K.fort:1);
SG.slots=()=>K.slots.filter(q=>st().n>=q[0]).pop()[1];
SG.army=()=>{const s=st(),l=[];for(let i=0;i<SG.slots();i++){const id=s.sl[i];l.push(s.m[id]?id:'basic');}return l;};
SG.power=(id,l=st().m[id]||1)=>SG.BY[id].d*l*Math.pow(K.grow,l-1)*Math.pow(2,Math.floor(l/K.twice));
SG.unlockCost=id=>SG.BY[id].u;
SG.levelCost=(id,l=st().m[id])=>SG.BY[id].c*Math.pow(K.cg,l-1);
SG.links=(a=SG.army())=>SG.SYN.filter(q=>q.need.every(x=>a.includes(x)));
/* schade per seconde op deze toren; een tweede van dezelfde soort telt minder, zodat mengen loont */
SG.dps=(n=st().n,a=SG.army())=>{const def=SG.def(n),links=SG.links(a),seen={};let t=0;
  for(const id of a){const k=seen[id]=(seen[id]||0)+1;let v=SG.power(id)*Math.pow(K.copy,k-1)*(def.good.includes(id)?K.good:def.bad.includes(id)?K.bad:1);
    for(const q of links)if(q.on?q.on.includes(id):!q.need.includes(id))v*=q.m;t+=v;}
  return t;};

SG.spLv=(i,n=st().n)=>{const f=Math.floor((n-1)/10);return Math.floor((f+2-i)/3);};      /* fort 1 = pierce, 2 = split, 3 = back, 4 = pierce 2 ... */
SG.bonus=(n=st().n)=>{const t=n-1,o={dmg:0,hp:0,coins:0};for(const [i,k] of ['dmg','hp','coins'].entries()){let c=0;for(let q=i+1;q<=t;q+=3)if(!SG.fort(q))c++;o[k]=c*K.bonus[k];}return o;};
SG.combines=()=>!!G.S.sg&&st().n>K.combine;

/* ---------- de tijd ---------- */
SG.run=sec=>{const o={c:0,fell:0,sp:[]};if(!SG.on()||!(sec>0))return o;const s=st();
  for(let i=0;i<2000&&sec>0;i++){const n=s.n,hp=SG.hp(n),dps=SG.dps(n),left=hp-s.d,pay=SG.pay(n);
    if(dps*sec<left){s.d+=dps*sec;o.c+=pay*(1-K.fall)*dps*sec/hp;break;}
    sec-=left/dps;o.c+=pay*((1-K.fall)*left/hp+K.fall);s.d=0;s.n++;o.fell++;
    if(SG.fort(n)){const j=(n/10-1)%3;o.sp.push({n,i:j,lv:SG.spLv(j)});}}
  s.c+=o.c;
  if(o.fell){if(G.run)G.run.dirty=true;G.emit('siege',o);}
  return o;};
{const f=G.tickLabs;G.tickLabs=function(dt,off){const o=f.apply(this,arguments);if(!off)SG.run(dt);return o;};}
/* weg geweest: dezelfde grenzen als het andere inkomen (hooguit 24 uur, en een deel van de tijd) */
{const f=G.offline;G.offline=sec=>{const o=f(sec);o.sg=SG.run(o.cap*(o.e||0));return o;};}

/* ---------- kopen en opstellen ---------- */
SG.canUnlock=id=>!st().m[id]&&st().c>=SG.unlockCost(id)&&SG.next()===id;
SG.next=()=>(SG.M.find(m=>!st().m[m.id])||{}).id;
SG.unlock=id=>{if(!SG.canUnlock(id))return false;const s=st();s.c-=SG.unlockCost(id);s.m[id]=1;
  /* een nieuw monster krijgt meteen de plaats van de zwakste dubbele */
  const a=SG.army();let at=-1,w=Infinity;a.forEach((x,i)=>{if(a.indexOf(x)!==a.lastIndexOf(x)&&SG.power(x)<=w){w=SG.power(x);at=i;}});if(at>=0)s.sl[at]=id;return true;};
SG.level=id=>{const s=st();if(!s.m[id])return false;const c=SG.levelCost(id);if(s.c<c)return false;s.c-=c;s.m[id]++;return true;};
SG.cycle=i=>{const s=st(),have=SG.M.filter(m=>s.m[m.id]).map(m=>m.id),a=SG.army();s.sl=a.slice();s.sl[i]=have[(have.indexOf(a[i])+1)%have.length];return true;};

/* ---------- wat de eigen toren ervan krijgt ---------- */
const mine=r=>SG.on()&&!(r&&r.trial);
{const f=G.stats;G.stats=function(run){const s=f(run);if(mine(run)){const b=SG.bonus();s.dmg*=1+b.dmg;s.hp*=1+b.hp;s.coins*=1+b.coins;}return s;};}
SG.fx=[];   /* wat er te zien is, voor siege-ui.js */
const free=(r,e)=>o=>o!==e&&!o.dead&&!(o.gh>0)&&!(o.po>0)&&o.d<=r.s.range*1.2;
const close=(r,x,y,ok,max)=>{let b=null,m=max*max;for(const o of r.e){if(!ok(o))continue;const q=(o.x-x)**2+(o.y-y)**2;if(q<m){m=q;b=o;}}return b;};
const show=f=>{if(SG.fx.length<24)SG.fx.push(f);};
const hit=(r,o,d)=>G.hurt(r,o,d,'sg');
{const f=G.onShot;G.onShot=(r,e,b)=>{if(f)f(r,e,b);if(!mine(r)||st().n<=10)return;const n=r.sgn=(r.sgn||0)+1,dmg=b.d;
  SG.SP.forEach((p,i)=>{const lv=SG.spLv(i);if(!lv||n%p.every||r.over)return;const d=dmg*p.mul(lv),ok=free(r,e),x=e.x,y=e.y;
    if(p.id==='pierce'){let o=null,m=30;for(const q of r.e){if(!ok(q))continue;const u=(q.x-x)*e.c+(q.y-y)*e.s;if(u>0&&u<m&&Math.abs((q.y-y)*e.c-(q.x-x)*e.s)<9){m=u;o=q;}}o=o||close(r,x,y,ok,18);
      show({k:'pierce',x,y,tx:o?o.x:x+e.c*14,ty:o?o.y:y+e.s*14});if(o)hit(r,o,d);}
    else if(p.id==='split'){const a=close(r,x,y,ok,28),c=a&&close(r,x,y,q=>ok(q)&&q!==a,28);for(const o of [a,c])if(o){show({k:'split',x,y,tx:o.x,ty:o.y});hit(r,o,d);}}
    else{const o=close(r,x*.5,y*.5,ok,40);if(o){show({k:'back',x,y,tx:o.x,ty:o.y});hit(r,o,d);}}});};}

/* ---------- combines ---------- de gewone weg blijft; na toren 50 staan ze ook open voor je wapens */
{const f=WP.fuseOpen;WP.fuseOpen=(a,b)=>f(a,b)||SG.combines();}

/* ---------- vrijspelen en opslag ---------- */
D.SYS.push({id:'siege',lv:K.lv,n:'Siege',i:'siege',d:'A new tab where you are the monster. Send your army at enemy towers and take their power for your own.'});D.SYSL.siege=K.lv;
const clean=()=>({n:1,d:0,c:0,m:{basic:1},sl:['basic','basic','basic','basic','basic','basic']});
{const f=G.fresh;G.fresh=()=>{const S=f();S.sg=clean();return S;};}
if(typeof module!=='undefined'&&module.exports)module.exports=SG;
})(typeof window!=='undefined'?window:globalThis);
