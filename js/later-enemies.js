/* VECTOR BASTION - twintig vijanden voor later in het spel, en daarna eindeloos sterkere versies (rangen).
   Laden na battle.js. Alleen regels; tekenen staat in later-enemies-draw.js.
   Een nieuwe vijand vervangt een gewone en houdt diens cash, coins en quest. Extra lijven geven geen coins.
   Titans, bosses en de zeven vijanden van battle.js blijven zoals ze zijn. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,TAU=Math.PI*2,X=BT.x;if(!X)throw new Error('later-enemies.js: battle.js moet BT.x aanbieden');
const {N,ACT,choose,fx,note,speed,turn,shotAt,frozen,born}=X,LE=LK.LE={on:true,fx:[]};
/* tier: zoveel waves telt een hogere tier mee voor de diepte. at0, step, grow: diepte van de eerste vijand en het gat naar de volgende.
   gap, gapGrow: zoveel gespeelde waves zitten er minstens tussen twee kennismakingen. rank: diepte tussen twee rangen. hp, atk: draaiknoppen voor alles hier */
LE.K={hp:.9,atk:.9,tier:130,at0:130,step:36,grow:6,gap:150,gapGrow:15,rank:110,rankHp:.45,rankAtk:.3};

/* ---------- DE VIJANDEN ---------- volgorde = volgorde van kennismaking. max = hoogstens zoveel tegelijk, cap = grootste deel van de levens per klap */
const T={
 strafer:{n:'Strafer',hp:1.3,atk:1.2,spd:12,size:2.4,col:'#7df0ff',max:4,cap:.02,d:'Never lands. Flies over the battlefield and fires each time it passes.'},
 fractal:{n:'Fractal',hp:1.5,atk:1.4,spd:6.5,size:3.6,col:'#54f0b0',max:4,cap:.1,d:'Breaks into three smaller copies, and each of those breaks again.'},
 siphon:{n:'Siphon',hp:2.8,atk:1.3,spd:7,size:2.7,col:'#ff5fa8',max:4,cap:.006,d:'Holds a beam on the tower that drains health and repairs itself. Regeneration helps.'},
 convoy:{n:'Convoy',hp:1.5,atk:1.3,spd:9,size:2.4,col:'#ffc24d',max:2,cap:.05,d:'A curving line of cars. The last car keeps shielding the others.'},
 gyre:{n:'Gyre',hp:3.4,atk:1.7,spd:5.5,size:3.2,col:'#9b8cff',max:5,cap:.1,d:'Its armor ring only lets hits through while the gap faces the tower.'},
 longshot:{n:'Longshot',hp:2.4,atk:2.2,spd:8,size:2.7,col:'#ff4f4f',max:3,cap:.1,d:'Aims from the edge of your range, then fires one heavy shot. Health helps.'},
 marshal:{n:'Marshal',hp:3.4,atk:1.2,spd:7,size:3,col:'#ffe95c',max:2,cap:.05,d:'Makes every enemy around it much faster.'},
 reflector:{n:'Reflector',hp:4,atk:1.6,spd:5.5,size:3,col:'#e8f4ff',max:4,cap:.012,d:'Sends part of every hit back as small bolts. Defense helps.'},
 tether:{n:'Tether',hp:2.8,atk:1.6,spd:6,size:2.6,col:'#4dd2a0',max:4,cap:.08,d:'Comes as a linked pair. Destroy both quickly, or one rebuilds the other.'},
 detonator:{n:'Detonator',hp:4.2,atk:2.4,spd:7,size:3,col:'#ff7a2e',max:2,cap:.16,d:'Stops and counts down. Destroy it before the last segment goes out.'},
 borer:{n:'Borer',hp:3.2,atk:.9,spd:12,size:2.5,col:'#d9a066',max:4,cap:.1,d:'Drills into the tower. Every hit is harder than the one before.'},
 shroud:{n:'Shroud',hp:4.5,atk:1.2,spd:5,size:3.2,col:'#8f9bd6',max:2,cap:.08,d:'Hides the enemies around it from time to time. It cannot hide itself.'},
 revenant:{n:'Revenant',hp:3.6,atk:2,spd:7,size:2.9,col:'#c8ff5c',max:4,cap:.1,d:'Rebuilds itself from its own fragments unless those are destroyed too.'},
 keystone:{n:'Keystone',hp:9,atk:1.4,spd:5,size:3.6,col:'#5fa8ff',max:1,cap:.08,d:'Takes half of the damage dealt to enemies around it.'},
 nullifier:{n:'Nullifier',hp:4.6,atk:1.6,spd:6.5,size:3,col:'#b8c4d8',max:2,cap:.03,d:'Its pulses stop most of the tower\u2019s repairs for a moment. Health helps.'},
 gatekeeper:{n:'Gatekeeper',hp:6,atk:1.2,spd:7,size:3.4,col:'#5ce0ff',max:1,cap:.05,d:'Opens a gate that puts other enemies much closer to the tower.'},
 juggernaut:{n:'Juggernaut',hp:12,atk:4,spd:2.6,size:4.6,col:'#ff6b57',max:1,cap:.18,heavy:1,d:'Heavy plates come off one by one. It gains speed as long as it lives.'},
 cordon:{n:'Cordon',hp:1.9,atk:1.5,spd:8,size:2.3,col:'#ff8ae2',max:1,cap:.01,d:'Eight nodes close in around the tower and fire together. Break the ring.'},
 architect:{n:'Architect',hp:7,atk:1.5,spd:6,size:3.4,col:'#f0c987',max:1,cap:.05,d:'Keeps building turrets on the battlefield until it is destroyed.'},
 paragon:{n:'Paragon',hp:18,atk:3,spd:5,size:4.4,col:'#ffffff',max:1,cap:.12,d:'Fights in three forms: it circles, it shields itself, then it charges.'}
};
/* bijlijven: komen alleen uit een ander voort en staan niet in de lijst met vijanden */
const SUB={remnant:{n:'Fragments',hp:1.1,atk:0,spd:0,size:2.2,col:'#c8ff5c'},turret:{n:'Turret',hp:1.3,atk:.9,spd:0,size:2,col:'#f0c987',cap:.02}};
const ORDER=LE.ORDER=Object.keys(T),BASE=Object.keys(N),ALL=[...BASE,...ORDER];
LE.at=i=>LE.K.at0+LE.K.step*i+LE.K.grow*i*(i-1)/2;                 /* diepte waarop soort i mag verschijnen */
LE.minW=i=>Math.min(100,15+i*5);                                  /* en nooit voor deze wave van een gevecht */
LE.depth=r=>r.wave+LE.K.tier*(r.tier-1);
/* w = eerste wave in tier 1; elke hogere tier telt K.tier waves mee */
for(const k in T)D.EN[k]={sides:4,cash:2,coin:2,no:1,nw:1,late:ORDER.indexOf(k)+1,w:LE.at(ORDER.indexOf(k)),...T[k]};
for(const k in SUB)D.EN[k]={sides:4,cash:.05,coin:0,no:1,sub:1,...SUB[k]};
const seen=()=>G.S.btSeen||(G.S.btSeen={});
LE.open=(k,r)=>{const i=ORDER.indexOf(k);return i>=0&&LE.depth(r)>=LE.at(i)&&r.wave>=LE.minW(i);};
/* voor het venster Enemies: alleen wat je al bent tegengekomen */
BT.listed=(k,r)=>{const e=D.EN[k];if(e.sub)return false;return e.late?!!seen()[k]:r.wave>=(e.w||0);};

/* ---------- RANGEN ---------- na de laatste vijand krijgt steeds één soort een sterkere versie, zonder einde */
const TRAIT=LE.TRAIT=[{n:'Swift',d:'It is much faster.'},{n:'Plated',d:'Its plates absorb the first hits.'},{n:'Mending',d:'It repairs itself.'},{n:'Swarming',d:'Swarmlings escape when it is destroyed.'}];
const ROM=n=>{let s='';for(const [v,t] of [[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){s+=t;n-=v;}return s;};
const J=ALL.length;LE.rankAt=j=>LE.at(ORDER.length)+LE.K.rank*j;
/* rang j hoort bij soort (j*8 mod J): zo komen makkelijke en moeilijke door elkaar; 8 en 27 hebben geen gemene deler, dus elke soort komt aan de beurt */
const pickJ=j=>[ALL[j*8%J],2+Math.floor(j/J)];
LE.rankPlan=j=>{const [k,n]=pickJ(j);return {k,n,name:D.EN[k].n+' '+ROM(n),trait:trait(k,n),at:LE.rankAt(j)};};
const trait=(k,n)=>(ALL.indexOf(k)+n)%4;
LE.rank=(k,r)=>{const S=G.S,x=(LE.depth(r)-LE.rankAt(0))/LE.K.rank;if(x<0||!S.leRank)return 1;const m=Math.min(S.leRank-1,Math.floor(x));let n=1;for(let j=ALL.indexOf(k)<0?1e9:0;j<J;j++)if(j*8%J===ALL.indexOf(k)){if(m>=j)n=2+Math.floor((m-j)/J);break;}return n;};
function arm(r,e,n){
  e.rk=n;const q=1+LE.K.rankHp*(n-1);e.hp*=q;e.max*=q;e.atk*=1+LE.K.rankAtk*(n-1);e.tr=trait(e.k,n);
  if(e.tr===0)speed(e,e.sp*1.3);if(e.tr===1)e.sh+=Math.min(12,3+n);
}

/* ---------- KIEZEN ---------- per wave een vaste, kleine bezetting, zodat je elke soort kunt herkennen */
const hash=(w,s)=>{const v=Math.sin(w*91.7+s*271.3)*43758.5453;return v-Math.floor(v);};
const alive=(r,k)=>{let n=0;for(const e of r.e)if(e.k===k&&!e.dead&&!e.sub)n++;return n;};
LE.next=r=>{                                                      /* wie is er nu aan de beurt om kennis te maken? */
  const S=G.S,s=seen(),v=S.st.waves||0;if(S.leNext>v+LE.K.gap+LE.K.gapGrow*ORDER.length)S.leNext=0;if(v<(S.leNext||0))return null;const i=ORDER.findIndex(k=>!s[k]);
  if(i>=0)return LE.open(ORDER[i],r)?{k:ORDER[i],n:1,i}:null;
  const j=S.leRank||0;if(LE.depth(r)<LE.rankAt(j)||r.wave<30)return null;const [k,n]=pickJ(j);return {k,n,i:ORDER.length,rank:1};
};
LE.cast=r=>{const w=r.wave,s=seen(),l=ORDER.filter(k=>s[k]&&LE.open(k,r)),o=BASE.filter(k=>w>=N[k].w),c=[];if(!l.length)return null;
  for(let j=0;j<3;j++){const h=hash(w+r.tier*17,j);c.push(l[l.length-1-Math.floor((j?h:h*h)*l.length)]);}for(let j=3;j<5&&o.length;j++)c.push(o[Math.floor(hash(w+r.tier*17,j)*o.length)]);return [...new Set(c)];};
BT.choose=(r,w)=>{
  if(!LE.on)return choose(w);const b=r.le||(r.le=fresh());
  const q=LE.next(r);if(q&&b.met!==w){b.met=w;G.S.leNext=(G.S.st.waves||0)+LE.K.gap+LE.K.gapGrow*q.i;if(q.rank){G.S.leRank=(G.S.leRank||0)+1;b.want=q;}return q.k;}
  if(b.cw!==w){b.cw=w;b.cast=LE.cast(r);}if(!b.cast)return choose(w);
  for(let i=0;i<3;i++){const k=b.cast[Math.floor(G.rnd()*b.cast.length)];if(!T[k]||alive(r,k)<T[k].max)return k;}return choose(w);
};

/* ---------- HULP ---------- */
const fresh=()=>({all:[],nul:0,met:0,cw:-1,cast:null,gid:0});
const lfx=o=>{if(!G.fx)return;if(LE.fx.length>60)LE.fx.shift();LE.fx.push(o);};
const setXY=(e,x,y)=>{const d=Math.hypot(x,y)||.01;e.d=d;e.a=Math.atan2(y,x);e.c=x/d;e.s=y/d;e.x=x;e.y=y;};
const near=(e,o,R)=>(o.x-e.x)**2+(o.y-e.y)**2<R*R;
const adiff=(a,b)=>((a-b)%TAU+TAU*1.5)%TAU-Math.PI;
/* zelf bewegen, met de vertraging van wapens en kaarten */
function pace(r,e){let v=r.s.M.eSpd*(e.sl>0?.6:1)*(e.tr===0?1.3:1);if(e.chT>0)v*=1-r.s.M.xChill;if(e.slT>0)v*=1-r.s.M.xShockSlow;const c=r.uw.chrono;if(c&&c.on>0&&e.d<r.s.range+10)v*=1-G.uwVal('chrono',0);return v;}
/* een extra lijf: zelfde kracht als de regels van battle.js, zonder coins */
const XT={};function extra(r,k,a,d,hp=1){const e=X.add(r,r.bt,k,a,d,hp*LE.K.hp);if(!e)return null;const t=D.EN[k];e.T=XT[k]||(XT[k]={...t,cash:.05,coin:0,q:undefined});e.sub=1;e.cap=t.cap;e.atk*=LE.K.atk;e.st=0;e.q=0;e.bo=1;return e;}
/* rijdt naar een deel van het bereik en blijft daar staan; geeft terug of hij er staat */
function park(r,e,f){const R=Math.max(16,r.s.range*f);e.cd=9;if(e.d<=R){if(!e.pk){e.pk=1;e.v0=e.w0!==undefined?e.w0:e.sp;speed(e,0);}return true;}if(e.pk&&e.d>R+3){e.pk=0;speed(e,e.v0);}return !!e.pk;}
const strike=(r,e,m,cap)=>shotAt(r,e,e.a,5.6,m,cap);                /* treft meteen: straal of ontploffing */

/* ---------- GEBOORTE ---------- */
const INIT={
strafer(r,e){e.off=(G.rnd()<.5?-1:1)*(13+G.rnd()*7);e.v=26+G.rnd()*5;},
convoy(r,e){const s=G.rnd()<.5?-1:1;speed(e,D.EN.convoy.spd*r.s.M.eSpd);e.sw=s*.3;e.gid=++r.le.gid;e.no=0;const n=6;for(let i=1;i<=n;i++){const o=extra(r,'convoy',e.a-s*.3*i*.52,Math.min(150,e.d+i*4.7),i===n?1.2:.7);if(!o)break;o.sp=e.sp;o.sw=e.sw;o.gid=e.gid;o.no=i;o.last=i===n;}},
tether(r,e){const o=extra(r,'tether',e.a+(G.rnd()<.5?-1:1)*.55,e.d);if(o){o.sp=e.sp;o.mate=e;e.mate=o;o.rez=e.rez=2;}},
cordon(r,e){const B=born(r);e.gid=++r.le.gid;e.no=0;e.d=B;turn(e,e.a);speed(e,D.EN.cordon.spd*r.s.M.eSpd);e.sw=.22;for(let i=1;i<8;i++){const o=extra(r,'cordon',e.a+i*TAU/8,B);if(!o)break;o.sp=e.sp;o.sw=e.sw;o.gid=e.gid;o.no=i;}},
juggernaut(r,e){e.sh=12;},
borer(r,e){e.cap=.03;},
paragon(r,e){e.form=0;}
};
function birth(r,e){e.bo=1;seen()[e.k]=1;const t=T[e.k];if(t){e.cap=t.cap;e.hp*=LE.K.hp;e.max*=LE.K.hp;e.atk*=LE.K.atk;e.st=0;e.q=0;}
  const b=r.le,w=b.want&&b.want.k===e.k?b.want.n:0,n=w||LE.rank(e.k,r);if(n>1)arm(r,e,n);
  if(w){b.want=null;const p=TRAIT[e.tr];note('Stronger enemy: '+D.EN[e.k].n+' '+ROM(n),p.n+'. '+p.d,D.EN[e.k].col);}
  if(INIT[e.k])INIT[e.k](r,e);}

/* ---------- GEDRAG ---------- */
Object.assign(ACT,{
strafer(r,e,dt){
  const R=r.s.range;if(!e.fly){if(e.d>R*.8)return;e.fly=1;speed(e,0);e.h=e.a+Math.PI+Math.asin(Math.max(-1,Math.min(1,e.off/e.d)));}
  e.cd=9;const v=e.v*pace(r,e),out=Math.cos(e.h-e.a)>0;
  if(out&&e.d>R*.62){const w=e.a+Math.PI+Math.asin(Math.max(-1,Math.min(1,e.off/e.d))),q=adiff(w,e.h),m=2.4*dt;e.h+=Math.max(-m,Math.min(m,q||m));}
  setXY(e,e.x+Math.cos(e.h)*v*dt,e.y+Math.sin(e.h)*v*dt);e.face=e.h;
  e.q-=dt;if(e.q<=0&&e.d<R*.55){e.q=.3;shotAt(r,e,e.a,e.d,.3,.02);}},
siphon(r,e,dt){if(!park(r,e,.55)){e.on=0;return;}e.on=1;e.q-=dt;if(e.q<=0){e.q=.5;strike(r,e,.3,.006);e.hp=Math.min(e.max,e.hp+e.max*.015);}},
convoy(r,e,dt){if(!e.last)return;e.q-=dt;if(e.q<=0){e.q=1.3;let n=0;for(const o of r.e)if(o.k==='convoy'&&o.gid===e.gid&&o!==e&&!o.dead&&o.sh<1){o.sh=1;n++;}if(n)lfx({k:'pop',p:'ring',x:e.x,y:e.y,r:7,n:4,c:'#ffc24d',l:.3,w:1.2});}},
/* de opening draait rond; wijst hij naar de toren, dan is het pantser open */
gyre(r,e,dt){e.g=(e.g||0)+dt*2.3;e.open=Math.cos(e.g)>.25;e.sh=e.open?0:60;},
longshot(r,e,dt){if(!park(r,e,.92)){e.aim=0;return;}e.q+=dt;e.aim=Math.max(0,Math.min(1,(e.q-1)/2.6));if(e.q>=3.6){e.q=0;e.aim=0;strike(r,e,3,.1);lfx({k:'beam',x:e.x,y:e.y,c:'#ff4f4f'});}},
marshal(r,e,dt){park(r,e,.75);for(const o of r.e){if(o===e||o.dead||o.T.boss||o.k==='marshal'||o.pk||o.fly||frozen(o)||o.d<30||!near(e,o,22))continue;o.d=Math.max(o.T.stop||0,o.d-o.sp*.5*dt*(o.w0!==undefined||o.chT>0?.5:1));turn(o,o.a);o.mT=r.t+.2;}},
reflector(r,e,dt){e.q-=dt;if(e.lh===undefined)e.lh=e.hp;if(e.hp<e.lh&&e.q<=0){e.q=.32;for(const s of [-1,1])shotAt(r,e,e.a+s*.09,e.d,.45,.012);e.fl=r.t+.15;}e.lh=e.hp;},
detonator(r,e,dt){if(!park(r,e,.5)){e.left=1;return;}e.q+=dt;e.left=Math.max(0,1-e.q/9);if(e.q>=9){e.dead=true;e.done=1;strike(r,e,6,.16);lfx({k:'pop',p:'burst',x:e.x,y:e.y,r:18,c:'#ff7a2e',l:.5});lfx({k:'push',x:e.x,y:e.y,p:2.4,c:'#ff7a2e',r:110,s:.6});lfx({k:'scar',x:e.x,y:e.y,r:12});}},
/* cd springt omhoog bij elke klap: daaraan zie je dat hij geraakt heeft */
borer(r,e){if(e.pc!==undefined&&e.cd>e.pc+.2&&e.d<16){e.n=Math.min(14,(e.n||0)+1);e.atk*=1.2;e.cap=Math.min(.1,.03+.005*e.n);}e.pc=e.cd;},
shroud(r,e,dt){park(r,e,.7);e.q=(e.q+dt)%3.6;e.on=e.q<1.7;if(e.on)for(const o of r.e)if(o!==e&&!o.dead&&!o.T.boss&&o.k!=='shroud'&&o.k!=='ghost'&&near(e,o,20)){o.gh=1;o.hid=r.t+.12;}},
/* neemt de helft over van wat de anderen verliezen */
keystone(r,e){park(r,e,.45);let q=0;for(const o of r.e){if(o===e||o.dead||o.T.boss||o.k==='keystone'||o.k==='swarm')continue;const p=o.kh;if(near(e,o,24)){if(p!==undefined&&o.hp<p){const l=(p-o.hp)*.5;o.hp+=l;q+=l;o.kl=r.t+.2;}o.kh=o.hp;}else o.kh=undefined;}if(q>0)G.hurt(r,e,q,'dot');},
nullifier(r,e,dt){if(!park(r,e,.7))return;e.q+=dt;if(e.q>=4){e.q=0;r.le.nul=2.6;strike(r,e,.8,.03);lfx({k:'pop',p:'ring',x:e.x,y:e.y,r:e.d,n:4,c:'#b8c4d8',l:.6,w:1.6});}},
gatekeeper(r,e,dt){if(!park(r,e,.88)){return;}if(!e.gate){const a=e.a+(G.rnd()<.5?-1:1)*(1.2+G.rnd()*1.2),d=Math.max(24,r.s.range*.48);e.gate={x:Math.cos(a)*d,y:Math.sin(a)*d,a,d};}
  e.q-=dt;if(e.q>0)return;for(const o of r.e)if(o!==e&&!o.dead&&!o.T.boss&&!o.T.stop&&!o.pk&&!o.fly&&!o.sw&&o.d>e.gate.d+8&&o.k!=='swarm'&&!T[o.k]&&near(e,o,15)){e.q=.45;const x=o.x,y=o.y;setXY(o,e.gate.x+(G.rnd()-.5)*4,e.gate.y+(G.rnd()-.5)*4);lfx({k:'pop',p:'trail',x,y,x2:o.x,y2:o.y,c:'#5ce0ff',l:.4});break;}},
juggernaut(r,e,dt){e.v1=e.v1||e.sp;e.gr=Math.min(4,(e.gr||1)*(1+.05*dt));if(!(e.fz>0))speed(e,e.v1*e.gr);if(e.ps===undefined)e.ps=e.sh;if(e.sh<e.ps){lfx({k:'plate',x:e.x,y:e.y});}e.ps=e.sh;},
cordon(r,e,dt){let n=0;for(const o of r.e)if(o.k==='cordon'&&o.gid===e.gid&&!o.dead)n++;e.ring=n;
  if(n<3){if(e.pk){e.pk=0;speed(e,e.v0);}e.sw=0;return;}
  if(!park(r,e,.5))return;e.q+=dt;if(e.q>=2.6){e.q=0;shotAt(r,e,e.a,e.d,.55,.01);}},
architect(r,e,dt){if(!park(r,e,.84))return;e.q+=dt;if(e.q<4.2)return;e.q=0;let n=0;for(const o of r.e)if(o.k==='turret'&&o.own===e.id&&!o.dead)n++;if(n>=4)return;const o=extra(r,'turret',e.a+(G.rnd()-.5)*1.7,r.s.range*(.45+G.rnd()*.3));if(o){o.own=e.id;lfx({k:'pop',p:'trail',x:e.x,y:e.y,x2:o.x,y2:o.y,c:'#f0c987',l:.5});}},
turret(r,e,dt){e.cd=9;e.q+=dt;if(e.q>=2.2&&e.d<=r.s.range){e.q=0;shotAt(r,e,e.a,e.d,.6,.02);}},
remnant(r,e,dt){e.cd=9;e.q+=dt;if(e.q<3.5)return;e.dead=true;e.done=1;const o=extra(r,'revenant',e.a,e.d,.55);if(o){o.back=(e.back||0)+1;if(e.rk>1)arm(r,o,e.rk);lfx({k:'pop',p:'ring',x:e.x,y:e.y,r:12,n:4,c:'#c8ff5c',l:.4});}},
paragon(r,e,dt){
  const f=e.hp>e.max*.66?0:e.hp>e.max*.33?1:2;if(f>e.form){e.form=f;e.st=0;e.q=0;e.sh=0;lfx({k:'pop',p:'burst',x:e.x,y:e.y,r:20,c:'#ffffff',l:.5});lfx({k:'push',x:e.x,y:e.y,p:1.8,c:'#ffffff',r:80,s:.4});if(f===1)for(let i=0;i<8;i++)extra(r,'swarm',e.a+i*TAU/8,born(r)*.9);}
  if(e.form===0){if(park(r,e,.62)){turn(e,e.a+.5*pace(r,e)*dt);e.q+=dt;if(e.q>=1.5){e.q=0;for(const s of [-1,0,1])shotAt(r,e,e.a+s*.12,e.d,.3,.015);}}}
  else if(e.form===1){park(r,e,.45);e.g=(e.g||0)+dt*2.1;e.sh=Math.cos(e.g)>0?0:60;e.q+=dt;if(e.q>=2.4){e.q=0;shotAt(r,e,e.a,e.d,.7,.03);}}
  else if(e.st===0){e.q+=dt;speed(e,0);e.cd=9;if(e.q>=1.2){e.st=1;e.pk=0;speed(e,46);e.cd=.2;}}
  else if(e.st===1&&(e.d<=10||e.hold>r.t)){e.st=2;speed(e,D.EN.paragon.spd);fx({k:'slam',x:e.x,y:e.y});}}
});
/* wat er gebeurt als hij sterft */
const DIE={
fractal(r,e){const g=(e.gen||0)+1;if(g>2)return;for(let i=0;i<3;i++){const o=extra(r,'fractal',e.a+(i-1)*(g===1?.16:.09),e.d+(i%2?3:0),g===1?.3:.1);if(!o)return;o.gen=g;o.sz=D.EN.fractal.size*(g===1?.62:.4);o.atk*=g===1?.4:.18;o.sp*=1+.25*g;}},
revenant(r,e){if((e.back||0)>=1)return;const o=extra(r,'remnant',e.a,e.d);if(o){o.back=e.back||0;o.rk=e.rk||1;}},
tether(r,e){const m=e.mate;if(!m||m.dead||e.rez<=0)return;m.wait={t:4,a:e.a,d:Math.max(20,e.d),rez:e.rez-1};}
};
function mates(r,dt){for(const e of r.e)if(e.k==='tether'&&e.wait&&!e.dead&&!frozen(e)){const w=e.wait;w.t-=dt;if(w.t<=0){e.wait=null;const o=extra(r,'tether',w.a,w.d,.6);if(o){o.mate=e;e.mate=o;o.rez=e.rez=w.rez;o.sp=e.w0||e.sp;lfx({k:'pop',p:'trail',x:e.x,y:e.y,x2:o.x,y2:o.y,c:'#4dd2a0',l:.4});}}}}

/* ---------- EEN STAP ---------- */
LE.gone=[];LE.dead=[];                                                       /* wie er in deze stap stierf; arena.js gebruikt dit ook */
{const f=G.step;G.step=function(r,dt){
  if(!BT.on||!LE.on||r.over||r.trial)return f(r,dt);
  const b=r.le||(r.le=fresh()),h=r.hp;f(r,dt);LE.dead.length=0;if(r.over||G.run!==r)return;
  /* een Nullifier houdt het grootste deel van het herstel tegen */
  if(b.nul>0){b.nul-=dt;if(r.hp>h)r.hp=h+(r.hp-h)*.25;}
  for(const e of b.all)if(e.dead){LE.dead.push(e);if(G.fx){if(LE.gone.length>50)LE.gone.shift();LE.gone.push(e);}}
  for(const e of LE.dead){if(e.done)continue;if(DIE[e.k])DIE[e.k](r,e);if(e.rk>1&&e.tr===3&&!e.sub)for(let i=0;i<4;i++)extra(r,'swarm',e.a+(i-1.5)*.08,Math.max(14,e.d));}
  mates(r,dt);
  for(const e of r.e){if(e.gh&&e.hid!==undefined&&e.hid<r.t){e.gh=0;e.hid=undefined;}if(e.rk>1&&e.tr===2&&!frozen(e))e.hp=Math.min(e.max,e.hp+e.max*.02*dt);}
  const l=b.all;l.length=0;for(let i=0;i<r.e.length;i++){const e=r.e[i];if(e.dead)continue;if(!e.bo&&!e.ex&&(T[e.k]||N[e.k]))birth(r,e);l.push(e);}
};}
if(typeof module!=='undefined'&&module.exports)module.exports=LE;
})(typeof window!=='undefined'?window:globalThis);
