/* VECTOR BASTION - de volgorde waarin alles opengaat, op één plek. Laden na alle andere regels (na trophies.js en tetra.js) en voor het beeld.
   Hooguit één nieuw ding per level, met rustige levels ertussen: daar komt alleen een kaartplek, een groepje onderzoek of niets bij.
   Achter elke naam: [level, level van voor deze volgorde]. Wie dat oude level al had, houdt alles wat toen open was: S.lv0 = level bij de overstap (0 bij een nieuw spel).
   Een nieuw ding krijgt een eigen vrij level en als tweede getal Infinity. tools/unlock-order.test.js bewaakt dat er nooit twee op één level vallen.
   Ook hier: nieuwe vijanden, bijzondere waves en events maken niet kort na elkaar kennis, en 10x speed laat levels niet tien keer zo snel gaan. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,OP=LK.OP,EV=LK.EV,EI=LK.EI,IN=LK.IN={};
const K=IN.K={gap:20,pow:.5,coin:.5};      /* gap = zoveel gespeelde waves zitten er minstens tussen twee kennismakingen; pow: zie IN.pace */
IN.SYS={autoNext:[20,20],daily:[22,7],fieldperks:[30,9],ops:[17,11]};      /* de rest staat in levels.js en verandert niet */
IN.OPEN=[24,4];
IN.A={frost:[14,21],volcano:[19,Infinity]};
IN.T={monolith:[17,2],vulcan:[27,4],loom:[32,6],howitzer:[37,7],lancer:[42,10],grapnel:[47,12],sickle:[52,14],citadel:[57,18],nexus:[62,28],reaver:[67,40],solaris:[72,54],reprisal:[77,70]};      /* speciale torens: [level, marks die een speler van voor deze volgorde nodig had] */
IN.LAB={9:13,13:23,18:29,20:34,30:39,36:44,45:49};      /* oud level van een groepje onderzoek: nieuw level */
IN.SLOT=[7,11,16,21,26,31,36,41,46,51,61,71,81,91,100];      /* kaartplekken: nooit samen met iets nieuws */

const was=new Map(),old=(n,l)=>was.set(n,l),slot0=D.LVSLOT.slice();
for(const s of D.SYS){const q=IN.SYS[s.id];if(q){s.lv=q[0];D.SYSL[s.id]=q[0];}}
for(const [k,T,t] of [['a',IN.A,'area']])for(const id in OP.SETS[k]){const q=OP.SETS[k][id],n=T[id];if(id===OP.DEF[k]||q.marks)continue;if(!n)throw new Error('unlock-order.js: geen level voor '+k+'.'+id);q.lv=n[0];q.lv0=n[1];old(q.n+' '+t,n[1]);}
for(const id in OP.T){const q=OP.T[id],n=IN.T[id];if(id===OP.DEF.t)continue;if(!n)throw new Error('unlock-order.js: geen level voor toren '+id);q.lv=n[0];q.lv0=Infinity;q.marks=0;q.m0=n[1];}
OP.K.lv=IN.SYS.ops[0];LK.FP.K.lv=IN.SYS.fieldperks[0];LK.ON.K.lv=IN.OPEN[0];old('Openings',IN.OPEN[1]);
for(const l of D.LABS)if(l.req&&l.req.lv){const n=IN.LAB[l.req.lv];if(!n)throw new Error('unlock-order.js: geen level voor onderzoek '+l.id);l.lv0=l.req.lv;l.req.lv=n;}
D.LVSLOT.splice(0,99,...IN.SLOT);

/* ---------- WAT OPEN WAS, BLIJFT OPEN ---------- */
const lv0=()=>G.S&&G.S.lv0||0;
G.reach=(lv,l0)=>G.S.lv>=lv||lv0()>=l0;
G.has=id=>G.reach(D.SYSL[id],IN.SYS[id]?IN.SYS[id][1]:D.SYSL[id]);
OP.has=()=>G.has('ops');
{const f=G.labOpen;G.labOpen=l=>{const r=l.req;if(!r||!r.lv||G.S.lv>=r.lv||lv0()<l.lv0)return f(l);const n=r.lv;r.lv=0;try{return f(l);}finally{r.lv=n;}};}
G.lvSlots=l=>Math.max(D.LVSLOT.filter(x=>x<=l).length,slot0.filter(x=>x<=lv0()).length);
{const f=G.fresh;G.fresh=()=>{const S=f();S.lv0=0;S.inN=0;return S;};}
{const f=G.parse;G.parse=s=>{const S=f(s),o=JSON.parse(s);if(o.lv0===undefined)S.lv0=S.lv>1||S.st.runs>0?S.lv:0;return S;};}
/* wat er op een level opengaat, zonder wat deze speler al had. Kaarten die bij een systeem horen gaan daar stil in mee */
{const f=G.opens;G.opens=l=>{
  const m=lv0(),o=f(l).filter(q=>q.sys?!(IN.SYS[q.sys]&&IN.SYS[q.sys][1]<=m):q.slot?G.lvSlots(l)>G.lvSlots(l-1):!(was.get(q.n)<=m)),main=o.filter(q=>!q.card&&q.i!=='lab'||q.sys);
  const lab=D.LABS.filter(x=>x.req&&x.req.lv===l&&x.lv0>m);
  return main.concat(lab.length>1?[{n:lab.length+' new researches',d:lab.map(x=>x.n).join(', ')+'. You find them in the Lab.',i:'lab'}]:lab.map(x=>({n:x.n+' research',d:x.d,i:'lab'})),o.some(q=>q.sys)?[]:o.filter(q=>q.card));};}

/* ---------- SPECIALE TORENS ---------- elke toren heeft een eigen level. Wat iemand vroeger met marks verdiende blijft open: S.op.to = die torens */
const got=()=>{const o=G.S.op;if(!Array.isArray(o.to)){const n=lv0()>=IN.SYS.ops[1]?OP.total():0;o.to=Object.values(OP.T).filter(q=>q.m0&&q.m0<=n).map(q=>q.id);}return o.to;};
{const f=OP.open;OP.open=(k,id)=>k==='t'&&id!==OP.DEF.t?!!OP.T[id]&&(G.S.lv>=OP.T[id].lv||got().includes(id)):f(k,id);}
{const f=G.opens;G.opens=l=>f(l).filter(q=>!q.id||q.id[0]!=='t'||!got().includes(q.id.slice(2)));}

/* ---------- KENNISMAKEN, ÉÉN VOOR ÉÉN ---------- */
const waves=()=>G.S.st.waves||0;
IN.may=()=>{const S=G.S;if(S.inN>waves()+K.gap)S.inN=0;return waves()>=(S.inN||0);};
IN.ok=k=>k in EI.book()||IN.may();
IN.met=()=>{G.S.inN=waves()+K.gap;};
EI.first=k=>{const e=D.EN[k];if(e.early||e.late||e.g)IN.met();};      /* de soorten die elkaar anders op de hielen zitten; later-enemies.js heeft zijn eigen afstand */
{const f=EV.pick;EV.pick=r=>{const k=f(r),z=G.S.btSeen||{};if(!k||z['ev_'+k]||IN.may())return k;
  const l=Object.keys(EV.INFO).filter(q=>z['ev_'+q]&&(r.tier>1||r.wave>=EV.K[q].w)&&q!==(r.evs||{}).last);return l.length?l[(r.wave+Math.floor(EV.salt(r)))%l.length]:null;};}
{const f=EV.start;EV.start=(r,k)=>{const n=!(G.S.btSeen||{})['ev_'+k],o=f(r,k);if(n&&o)IN.met();return o;};}

/* ---------- LEVELS OP 10X ---------- een snelheid boven wat je vrijgespeeld hebt telt voor XP minder dan evenredig mee: 10x geeft per minuut nog steeds het meest, maar een level duurt minuten in plaats van seconden */
let away=0;
IN.pace=(p=K.pow)=>{const v=G.S.set.speed,m=G.maxSpeed;return !away&&G.run&&!G.run.over&&v>m?Math.pow(m/v,p):1;};
G.pace=()=>IN.pace(K.coin);      /* hetzelfde voor coins, combat.js */
{const f=G.addXp;G.addXp=n=>f(n*IN.pace());}
{const f=G.offline;G.offline=s=>{away=1;try{return f(s);}finally{away=0;}};}
if(typeof module!=='undefined'&&module.exports)module.exports=IN;
})(typeof window!=='undefined'?window:globalThis);
