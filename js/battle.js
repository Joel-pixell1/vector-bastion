/* VECTOR BASTION - gevechten met meer dreiging: aanvalspatronen, zeven nieuwe vijanden, zwermen en bazen met fases.
   Laden na core.js, combat.js en weapon-cards.js (als die er is), voor ui.js. Verandert geen bestaand bestand.
   Alleen regels; tekenen staat in battle-draw.js, dus de simulator heeft genoeg aan dit bestand.
   Vervangt gewone vijanden en houdt hun cash en coins, dus de economie blijft gelijk. Extra vijanden geven geen coins. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,TAU=Math.PI*2,BT=LK.BT={on:true,fx:[]};
/* begin zachter: groepen komen tegelijk aan en eerder dan vroeger. s = kracht op wave 1, w = wave waarop alles op volle kracht is */
BT.K={coin:.85,hp:.5,atk:.3,w:180,share:.42,titan:.85,boss:.7,pow:.95,many:1,wmany:1,line:1,wline:1,guard:2};
const soft=(w,a)=>Math.min(1,a+(1-a)*(w-1)/BT.K.w);
const CAP=105;                                /* boven dit aantal komen er geen extra vijanden meer bij */

/* ---------- NIEUWE VIJANDEN ---------- w = eerste wave, g = gewicht; hp en atk tellen vanaf een Basic */
const N={
 charger:{n:'Charger',hp:1.7,atk:1.9,spd:8,size:2.6,col:'#ff9d42',w:12,g:1.5,d:'Stops, takes aim and rams the tower at full speed.'},
 volatile:{n:'Volatile',hp:1.5,atk:1.1,spd:7.5,size:2.6,col:'#ff5a3c',w:25,g:1.3,d:'Explodes when destroyed and damages enemies around it. Do not let it reach the tower.'},
 raider:{n:'Raider',hp:1.5,atk:.75,spd:9,size:2.3,col:'#58d6e8',w:45,g:1.3,stop:27,d:'Circles the tower while it shoots.'},
 carrier:{n:'Carrier',hp:5,atk:1.6,spd:3.6,size:4.2,col:'#d08cff',w:70,g:.7,d:'Keeps launching small attackers until it is destroyed.'},
 blinker:{n:'Blinker',hp:1.7,atk:1.5,spd:8,size:2.4,col:'#f07ad8',w:95,g:1.1,d:'Jumps to another side when it is hit.'},
 warden:{n:'Warden',hp:3.4,atk:1.2,spd:5.5,size:3.2,col:'#7fb2ff',w:125,g:.8,d:'Gives enemies around it a shield that absorbs hits.'},
 disruptor:{n:'Disruptor',hp:2.6,atk:.5,spd:7,size:2.8,col:'#e8e14f',w:160,g:.7,stop:36,d:'Locks onto the tower and slows its weapons.'}
};
for(const k in N)D.EN[k]={sides:4,cash:2,coin:2,no:1,nw:1,...N[k]};
D.EN.swarm={n:'Swarmling',hp:.2,atk:.16,spd:7.2,size:1.35,sides:4,col:'#ff7d95',cash:.05,coin:0,no:1,nw:1,d:'Flies in formation and breaks itself on the tower. Some are armored, some explode, and a Leader steers the rest.'};
BT.NEW=Object.keys(N);
/* zelfde beloning en quest als de vijand die hij vervangt */
const TC={};const typeOf=(k,o)=>TC[k+o.n]||(TC[k+o.n]={...D.EN[k],cash:o.cash,coin:o.coin,q:o.q});
/* drukte: een gewone vijand komt als groepje. Samen even sterk en samen dezelfde beloning als één; alleen de eerste telt voor quests */
const PACK={basic:1,fast:1,ranged:.5};
const part=(o,m,x)=>{const k=o.n+'/'+m+x;return TC[k]||(TC[k]={...o,cash:o.cash/m,coin:o.coin/m,q:x?undefined:o.q});};
BT.pack=(r,k)=>{const p=PACK[k];if(!p)return 1;const w=r.wave,n=(1.5+2*(w-1)/(w+30))*BT.K.many*(r.s.w?BT.K.wmany:1);return Math.max(1,Math.min(7,Math.round(1+(n-1)*p+G.rnd()*.6-.3)));};

/* ---------- AANVALSPLAN ---------- vast per wave binnen een gevecht (ook na hervatten), maar elk gevecht anders: de richting, de vorm en (na een paar gevechten) de waves met een zwerm hangen ook van het gevecht af */
const hash=(w,s)=>{const v=Math.sin(w*127.1+s*311.7)*43758.5453;return v-Math.floor(v);};
BT.salt=()=>{const r=G.run;return r&&!r.trial?(G.S.st.runs||0)%97:0;};
const SHAPES=['front','pincer','spiral','cross','ring','wedge'];
/* n = aantal groepen, a(j,i,m) = hoek van vijand i van m in groep j, d = extra afstand */
BT.plan=(w,tier=1)=>{
  const z=BT.salt()*.37,A=hash(w,1+z)*TAU,boss=w%10===0,q=BT.salt()>2?Math.floor(hash(Math.floor(w/10),9+z)*3)-1:0,swarm=!boss&&(w<10?w===3+(q&1)||w===5||w===7+q:w%10===5+q),k=w===1?'cross':w===2?'pincer':SHAPES[Math.floor(hash(w,2+z)*SHAPES.length)];
  return {w,k,A,boss,swarm,n:{front:2,pincer:4,spiral:1,cross:4,ring:2,wedge:3}[k],flow:k==='spiral'};
};
const groupA=(p,j)=>p.ga?p.ga[j%p.ga.length]:p.k==='pincer'?p.A+(j%2)*Math.PI:p.k==='cross'?p.A+[0,2,1,3][j%4]*TAU/4:p.A+j*2.1;
BT.groupAngle=groupA;
function place(p,j,i,m){                      /* i = plek binnen de groep */
  const a=groupA(p,j),o=i-(m-1)/2;
  if(p.k==='ring')return [p.A+(i+j*.5)*TAU/m,0];
  if(p.k==='spiral')return [p.A+i*.42,0];
  if(p.k==='wedge')return [a+o*.13,Math.abs(o)*3.2];
  if(p.k==='front')return [a+o*Math.min(.16,1.5/m),(i%2)*4];
  return [a+o*.15,(i%2)*4];
}
const TELL=.9;                                /* seconden waarschuwing voor een groep verschijnt */
const start=(p,j,T)=>p.st?p.st[j]*T:TELL*.6+j*(T*.98-TELL)/Math.max(1,p.n);
/* hoeveel vijanden er op tijd t van de wave uit moeten zijn */
function due(p,t,tot,T){
  if(p.flow)return Math.max(0,Math.min(1,(t-.5)/(T*.92)))*tot;
  let c=0;for(let j=0;j<p.n;j++){const q=t-start(p,j,T);if(q<0)break;const m=size(p,j,tot);c+=Math.min(m,1+Math.floor(q*(p.k==='ring'?60:14)));}
  return c;
}
const size=(p,j,tot)=>Math.floor(tot*(j+1)/p.n)-Math.floor(tot*j/p.n);
const slot=(p,c,tot)=>{for(let j=0,s=0;j<p.n;j++){const m=size(p,j,tot);if(c<s+m)return [j,c-s,m];s+=m;}return [p.n-1,0,1];};

/* ---------- HULP ---------- */
const fx=o=>{if(!G.fx)return;if(BT.fx.length>60)BT.fx.shift();BT.fx.push(o);};
const note=(t,s,c,big)=>fx({k:'note',t,s,c,big});
const frozen=e=>e.fz>0||e.netT>0;
/* snelheid zetten zonder bevriezen en vertragen van de wapens te breken */
const speed=(e,v)=>{if(e.w0!==undefined){e.w0=v;if(!(e.fz>0))e.sp=v*(e.sl>0?.6:1);}else e.sp=v;};
const turn=(e,a)=>{e.a=a;e.c=Math.cos(a);e.s=Math.sin(a);e.x=e.c*e.d;e.y=e.s*e.d;};
const born=r=>Math.min(118,Math.max(62,r.s.range*1.32+12));
/* extra vijand erbij, met dezelfde velden als het spel zelf gebruikt */
function add(r,b,k,a,d,hpM=1){
  if(r.e.length>=CAP)return null;const T=D.EN[k],hp=r.eHp*T.hp*hpM*soft(r.wave,BT.K.hp);
  const e={k,T,id:++r.id,a,d,c:Math.cos(a),s:Math.sin(a),hp,max:hp,atk:r.eAtk*T.atk*soft(r.wave,BT.K.atk),sp:T.spd*r.s.M.eSpd*(.9+G.rnd()*.2),sz:T.size,cd:.3,rend:0,kr:1,sh:0,inc:0,age:0,sw:0,gh:0,hit:0,orb:0,dead:false,x:0,y:0,bt:1,ex:1};
  e.x=e.c*d;e.y=e.s*d;if(k==='swarm')e.inc=1e300;r.e.push(e);if(r.bt)r.bt.more++;return e;
}
function become(r,e,k){
  const o=e.T,T=typeOf(k,o);e.k=k;e.T=T;e.hp=e.max=r.eHp*T.hp*soft(r.wave,BT.K.hp);e.atk=r.eAtk*T.atk*soft(r.wave,BT.K.atk);e.sp=T.spd*r.s.M.eSpd*(.9+G.rnd()*.2);e.sz=T.size;e.sw=0;e.sh=0;e.st=0;e.q=0;
  e.cap=T.stop?.05:.12;if(k==='raider')e.dir=G.rnd()<.5?-1:1;
}
const shotAt=(r,e,a,d,m,cap)=>{if(r.eb.length<90)r.eb.push({x:Math.cos(a)*d,y:Math.sin(a)*d,d,c:Math.cos(a),s:Math.sin(a),atk:e.atk*m,e,cap});};
const share=w=>Math.min(BT.K.share,.06+Math.max(0,w-12)*.0025);   /* deel van de gewone vijanden dat bijzonder wordt */
/* een nieuwe soort begint met een enkele en is pas 25 waves later op volle sterkte, zodat je aan elke soort kunt wennen */
const heft=(k,w)=>N[k].g*Math.min(1,.12+(w-N[k].w)/25*.88);
function choose(w){let s=0,l=[];for(const k in N)if(w>=N[k].w){s+=heft(k,w);l.push(k);}let x=G.rnd()*s;for(const k of l){x-=heft(k,w);if(x<=0)return k;}return l[0];}

/* ---------- GEDRAG ---------- */
/* tegen een muur van de kaart Barrier: daar slaat een Swarmling of Volatile op te pletter */
const atWall=(r,e)=>r.bar&&G.barAt&&e.d>=G.BAR.R-1&&e.d<=G.BAR.R+e.sz*.6+.3?G.barAt(r,e.a):null;
const ACT={
/* een Swarmling slaat te pletter op de toren: hij blijft er niet hangen, dus een zwerm geeft chaos zonder muur */
swarm(r,e){const w=atWall(r,e);if(w){e.dead=true;G.hitBar(r,w,e.atk,.04);fx({k:'splat',x:e.x,y:e.y});return;}if(e.d<=8.5+(r.wallHp>0?4:0)){e.dead=true;shotAt(r,e,e.a,5.5,1,.02);fx({k:'splat',x:e.x,y:e.y});}},
charger(r,e,dt){
  if(e.st===0){if(e.d<=Math.max(24,r.s.range*.8)){e.st=1;e.q=.95;speed(e,0);}}
  else if(e.st===1){e.q-=dt;if(e.q<=0){e.st=2;speed(e,62);fx({k:'dash',x:e.x,y:e.y,a:e.a});}}
  else if(e.st===2&&(e.d<=10||e.hold>r.t)){e.st=3;speed(e,e.T.spd);fx({k:'slam',x:e.x,y:e.y});}},
volatile(r,e){const w=atWall(r,e);if(w){e.dead=true;e.boom=1;G.hitBar(r,w,e.atk*2.6);fx({k:'boom',x:e.x,y:e.y,r:13});return;}if(e.d<=9.5+e.sz*.6+(r.wallHp>0?4:0)){e.dead=true;e.boom=1;shotAt(r,e,e.a,6,2.6,.15);fx({k:'boom',x:e.x,y:e.y,r:13});}},
raider(r,e,dt){if(e.d<r.s.range*1.05){turn(e,e.a+e.dir*dt*(.35+9/Math.max(18,e.d)));}},
carrier(r,e,dt,b){e.q-=dt;if(e.q<=0&&e.d<r.s.range*1.25){e.q=3.4;fx({k:'launch',x:e.x,y:e.y});for(const s of [-1,1])add(r,b,'swarm',e.a+s*4/Math.max(12,e.d),e.d);}},
blinker(r,e,dt){e.q-=dt;if(e.lh===undefined)e.lh=e.hp;if(e.hp<e.lh&&e.q<=0){e.q=2.1;const x=e.x,y=e.y;turn(e,e.a+(G.rnd()<.5?-1:1)*(.5+G.rnd()*.8));fx({k:'blink',x,y,x2:e.x,y2:e.y});}e.lh=e.hp;},
warden(r,e,dt){e.q-=dt;if(e.q<=0){e.q=3.2;let n=0;for(const o of r.e){if(o===e||o.dead||o.T.boss||o.sh>1||n>=6)continue;if((o.x-e.x)**2+(o.y-e.y)**2<324){o.sh=3;n++;}}if(n)fx({k:'ward',x:e.x,y:e.y,r:18});}},
disruptor(r,e,dt,b){if(e.d<=r.s.range+4&&e.d<=(e.T.stop||0)+1)b.jam=.3;}
};
const FASTK=['summon','barrage','bulwark','charge'];
BT.bossKind=w=>w%50===0?'titan':FASTK[(Math.ceil(w/10)-1)%4];
const BOSS={
summon(r,e,b){const n=Math.min(12,6+Math.floor(r.wave/25));for(let i=0;i<n;i++)add(r,b,'swarm',e.a+i*TAU/n,Math.max(e.d,born(r)*.8),1.5);},
barrage(r,e,b){b.vol.push({e,n:4,t:0});},
bulwark(r,e){e.sh=10;fx({k:'ward',x:e.x,y:e.y,r:12});},
charge(r,e){e.st=1;e.q=1.1;speed(e,0);}
};
function boss(r,e,dt,b){
  if(e.k==='titan'&&BT.titan&&BT.TK.on)return BT.titan(r,e,dt,b);   /* titans.js */
  if(e.k==='boss'&&BT.boss&&BT.BK.on)return BT.boss(r,e,dt,b);   /* bosses.js */
  if(e.bk===undefined){e.bk=BT.bossKind(r.wave);e.ph=0;e.v0=e.sp;if(e.k==='titan')e.bk='titan';}
  const T=e.bk==='titan'?[.75,.5,.25]:[.66,.33];
  if(e.ph<T.length&&e.hp<=e.max*T[e.ph]&&e.st!==1&&e.st!==2){const k=e.bk==='titan'?['summon','barrage','bulwark'][e.ph]:e.bk;e.ph++;fx({k:'phase',x:e.x,y:e.y,c:e.T.col});BOSS[k](r,e,b);}
  if(e.st===1){e.q-=dt;if(e.q<=0){e.st=2;e.q=.9;speed(e,26);fx({k:'dash',x:e.x,y:e.y,a:e.a});}}
  else if(e.st===2){e.q-=dt;const c=e.d<=12||e.hold>r.t;if(e.q<=0||c){e.st=0;speed(e,e.v0);if(c)fx({k:'slam',x:e.x,y:e.y});}}
}

BT.api={add,shotAt,fx,note,speed,turn,born,ACT};   /* voor titans.js */

/* ---------- EEN STAP ---------- */
const bodies=b=>b.main+b.more;
const fresh=r=>r.bt={w:-1,p:null,c:0,sw:0,st:[],vol:[],l:[],jam:0,pd:0,main:1,more:0};
function before(r,dt){
  const b=r.bt||fresh(r);
  if(b.jam>0){b.jam-=dt;const s=.35*dt;r.fire=Math.max(0,r.fire-s*r.s.aspd);const w=r.wp&&r.wp.w;if(w&&w.cd>0)w.cd+=s;}
  if(b.w===r.wave&&r.phase===0&&r.left>0&&r.tot>0)r.acc=due(b.p,r.wt+dt,r.tot,D.WAVE_T)-(r.tot-r.left)-dt*r.tot/D.WAVE_T+1e-6;
}
function wave(r,b){
  const p=b.p=BT.plan(r.wave,r.tier);b.w=r.wave;b.c=0;b.sw=0;
  if(p.swarm){b.sw=Math.min(40,6+Math.floor(r.wave*.24));b.swT=D.WAVE_T*.35;b.swA=p.A+Math.PI*(.6+hash(r.wave,5)*.8);b.swW=0;}
  /* slierten: rijen Swarmlings die in een bocht binnenvliegen, de hele wave door */
  b.st=[];{const K=(r.s.w?BT.K.wline:1)*BT.K.line,n=Math.max(1,Math.round(Math.min(9,1.4+r.wave/11)*K)),m=Math.min(12,4+Math.floor(r.wave/12));for(let i=0;i<n;i++)b.st.push({t:1+(i+hash(r.wave,i+20)*.6)*(D.WAVE_T+D.WAVE_CD-3)/n,a:hash(r.wave,i+40)*TAU,m,c:hash(r.wave,i+60)<.5?-1:1});}
  if(p.boss&&r.wave%50&&BT.boss&&BT.BK.on){const K=BT.bossOf(r.wave),q=BT.bossName(r.wave,r.tier,r.trial);note(q.n,q.d,K.c,1);}
  else if(p.boss&&!(r.wave%50===0&&BT.titan&&BT.TK.on))note(r.wave%50===0?'Titan':'Boss',(q=>q>=.01?`Wounded in your last battles: -${Math.round(q*100)}% health`:'Wave '+r.wave)(r.wave%50===0?G.scar(r):0),r.wave%50===0?'#ffffff':'#ff3d5a',1);
}
function birth(r,e,b){
  e.bt=1;b.main++;if(e.k==='mini'||e.age>.5)return;const w=r.wave,B=born(r),bs=e.k==='titan'?BT.K.titan:e.T.boss?BT.K.boss:1,q=e.T.boss?bs:soft(w,BT.K.hp);e.hp*=q;e.max*=q;e.atk*=soft(w,BT.K.atk)*Math.min(1,bs);
  if(e.T.boss){turn(e,b.p.A);if(BT.bossIn&&BT.bossIn(r,e))return;e.d=Math.min(e.d,B+6);turn(e,e.a);fx({k:'arrive',x:e.x,y:e.y,c:e.T.col,titan:e.k==='titan'});return;}
  const p=b.p,c=b.c++,[j,i,m]=p.flow?[0,c,r.tot]:slot(p,c,r.tot),[a,d]=place(p,j,i,m);
  e.d=Math.min(118,B+d);turn(e,a+(G.rnd()-.5)*.05);
  if(p.tac&&BT.tacBirth(r,e,b,j,i,m,B))return;
  if(BT.early&&p.tac!=='ambush'&&!e.gold){const k=BT.early(r,w);if(k){become(r,e,k);return;}}      /* early.js */
  if(w>=12&&p.tac!=='ambush'&&G.rnd()<share(w)){become(r,e,BT.choose?BT.choose(r,w):choose(w));return;}
  const o=e.T,k=Math.min(e.gold?1:BT.pack(r,e.k),CAP-r.e.length);if(k<2)return;const v=Math.pow(k,BT.K.pow);
  e.hp/=v;e.max=e.hp;e.atk/=v;e.T=part(o,k,'');e.sz*=.9;
  for(let i=1;i<k;i++){const x=G.rnd()<.5?-1:1,y={...e,id:++r.id,T:part(o,k,'x'),ex:1,sp:e.sp*(.88+G.rnd()*.24)};y.d=Math.min(118,e.d+i*2.6+G.rnd()*4);turn(y,e.a+x*(.03+G.rnd()*.13));r.e.push(y);b.more++;}
}
function after(r,dt){
  const b=r.bt||fresh(r),E=r.e;
  if(b.w!==r.wave){wave(r,b);if(BT.tacStart)BT.tacStart(r,b);}
  if(BT.tacStep)BT.tacStep(r,b,dt,j=>start(b.p,j,D.WAVE_T));
  for(let i=0,n=E.length;i<n;i++)if(!E[i].bt)birth(r,E[i],b);
  /* zwerm: eerst een waarschuwing, dan in één klap */
  if(b.sw>0){b.swT-=dt;if(!b.swW&&b.swT<1.4){b.swW=1;fx({k:'warn',a:b.swA,c:'#ff7d95',l:1.4});if(r.wave<=7||r.wave%25===0)note('Swarm','','#ff7d95');}
    if(b.swT<=0){const n=b.sw;b.sw=0;const B=born(r);if(!BT.form||!BT.form(r,{a:b.swA,m:n,big:1}))for(let i=0;i<n;i++){const q=Math.sqrt(i+.5);add(r,b,'swarm',b.swA+Math.cos(i*2.4)*q*.075,Math.min(118,B+4+Math.sin(i*2.4)*q*2.2));}}}
  for(let i=b.st.length-1;i>=0;i--){const q=b.st[i];if(r.wt<q.t)continue;b.st.splice(i,1);if(BT.form&&BT.form(r,q))continue;const B=born(r);for(let j=0;j<q.m;j++){const e=add(r,b,'swarm',q.a-q.c*j*.045,Math.min(150,B+j*3.4));if(!e)break;e.sp=D.EN.swarm.spd*r.s.M.eSpd;e.sw=q.c*.13;}}
  if(r.phase===0&&G.fx&&!b.p.flow&&!b.p.quiet&&b.p.k!=='ring')for(let j=0;j<b.p.n;j++){const q=start(b.p,j,D.WAVE_T)-TELL;if(r.wt>=q&&r.wt-dt<q)fx({k:'warn',a:groupA(b.p,j),c:'#8ea4c8',l:TELL});}
  for(let i=b.vol.length-1;i>=0;i--){const v=b.vol[i];if(v.e.dead){b.vol.splice(i,1);continue;}v.t-=dt;if(v.t<=0){v.t=.38;v.n--;for(let j=-3;j<=3;j++)shotAt(r,v.e,v.e.a+j*.16+(v.n%2)*.08,v.e.d+2,.1,.012);if(v.n<=0)b.vol.splice(i,1);}}
  for(let i=0,n=E.length;i<n;i++){const e=E[i];if(e.dead||frozen(e))continue;if(e.T.boss){if(!BT.bossOut||!BT.bossOut(r,e,dt))boss(r,e,dt,b);}else if(ACT[e.k])ACT[e.k](r,e,dt,b);if((e.k==='volatile'||e.sk==='bomb')&&!e.li){e.li=1;b.l.push(e);}}
  /* nabije verdediging: lichte schoten van de toren, alleen op Swarmlings. Zijn gewone schoten blijven voor de echte vijanden */
  b.pd=Math.min(3,b.pd+dt*(BT.K.guard+1.2*Math.min(12,r.s.aspd)));
  while(b.pd>=1){let t=null;for(const e of E)if(e.k==='swarm'&&!e.dead&&e.d<=r.s.range*.55&&(!t||e.d<t.d))t=e;if(!t)break;b.pd--;fx({k:'dart',x:t.x,y:t.y});G.hurt(r,t,r.s.dmg,'guard');}
  /* kettingreactie van Volatiles: hoogstens drie per stap, dus geen eindeloze lus */
  for(let i=b.l.length-1,k=0;i>=0;i--){const e=b.l[i];if(!e.dead)continue;if(e.boom){b.l.splice(i,1);continue;}if(k++>=3)break;b.l.splice(i,1);
    const er=e.sk?10:15;fx({k:'boom',x:e.x,y:e.y,r:er});for(let j=0,n=E.length;j<n;j++){const o=E[j];if(o.dead||o.gh>0)continue;if((o.x-e.x)**2+(o.y-e.y)**2<(er+o.sz*.5)**2)G.hurt(r,o,o.T.boss?o.max*.015:Math.max(o.max*.3,e.max*.5),'dot');}}
  let j=0;for(let i=0;i<E.length;i++)if(!E[i].dead)E[j++]=E[i];E.length=j;
}
/* meer lijven maken een quest 'destroy enemies' niet makkelijker: kills tellen naar verhouding */
{const f=G.misAdd;let c=0;G.misAdd=(k,n)=>{const b=G.run&&G.run.bt;if(k!=='kills'||!BT.on||!b)return f(k,n);c+=n*b.main/Math.max(b.main,bodies(b));const m=Math.floor(c+1e-9);if(m>0){c-=m;f(k,m);}if(G.S.st)G.S.st.kills+=m-n;};}
{const f=G.step;G.step=function(r,dt){if(!BT.on||r.over||r.trial&&!r.trial.pk)return f(r,dt);before(r,dt);f(r,dt);if(!r.over&&G.run===r)after(r,dt);};}
BT.typeOf=typeOf;
BT.x={N,ACT,choose,add,become,fx,note,speed,turn,shotAt,atWall,frozen,born,soft,CAP};   /* voor later-enemies.js en arena.js */
if(!G.hurt)throw new Error('battle.js: zet G.hurt=hurt; in combat.js');
if(typeof module!=='undefined'&&module.exports)module.exports=BT;
})(typeof window!=='undefined'?window:globalThis);
