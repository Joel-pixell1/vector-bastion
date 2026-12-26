/* VECTOR BASTION - Turrets: vaste plekken op het veld waar de speler zelf een kleine toren bouwt, met cash uit het gevecht. Laden na howitzer.js. Alleen regels; beeld en bediening in turrets-draw.js.
   Een plek is een deel van het bereik, dus hij schuift mee als het bereik groeit. r.tu = per plek {k: soort, l: level} of null.
   De prijs is een aantal gewone kills op de wave van nu: vroeg bouwen is goedkoper, en het blijft altijd een keuze naast de upgrades.
   Niet in uitdagingen, Pack Battles en Draft (daar koop je niets). ALLE sterktes staan in TR.K. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,OP=LK.OP,TAU=Math.PI*2,{fx,near}=OP.x;
const K={lv:7,open:[7,7,14,24],at:.52,place:{reactor:.76,rampart:.4},max:3,      /* place: waar het gebied zelf al iets op die plek heeft */
  cost:[26,60,130],more:.45,back:.5,                        /* kills per level; elke toren die al staat maakt de volgende zoveel duurder; back = wat je terugkrijgt */
  gun:{part:.045,rate:1.6,reach:.5,arm:.1},frost:{every:.4,sl:.6,reach:[.26,.32,.38]},cash:{part:[.3,.55,.8],reach:[.3,.34,.38]}};
const KIND={
 gun:{id:'gun',n:'Gunner',c:'#7fd4ff',d:'Fires at enemies near it.'},
 frost:{id:'frost',n:'Frost',c:'#b9a7ff',d:'Slows enemies near it.'},
 cash:{id:'cash',n:'Collector',c:'#ffd166',d:'More cash for enemies destroyed near it.'}};
const TR=LK.TR={K,KIND};
D.SYS.push({id:'turrets',lv:K.lv,n:'Turrets',i:'uw',d:'Tap a marked spot in battle to build one with cash. Gunner fires, Frost slows, Collector pays extra cash.'});D.SYSL.turrets=K.lv;
{const f=G.opens;G.opens=l=>{const o=f(l);if(l>K.lv&&K.open.includes(l))o.push({n:'+1 turret spot',d:'Build one more turret in every battle.',i:'uw'});return o;};}
TR.on=r=>!!r&&!r.trial&&!r.over&&G.S.lv>=K.lv&&!OP.is(r,'m','draft');
/* in de modus Garrison (garrison.js) zijn er zes plekken, tot een hoger level, en slaan ze harder */
const gar=r=>TR.G&&OP.is(r,'m','garrison')?TR.G:null;
TR.n=r=>gar(r)?gar(r).n:K.open.filter(l=>G.S.lv>=l).length;TR.max=r=>gar(r)?gar(r).max:K.max;
/* de eerste twee staan links en rechts boven elkaar, zodat er altijd een aan de drukke kant is */
const ANG=[1,5,3,7].map(i=>i*TAU/8),ANG6=[1,7,3,9,5,11].map(i=>i*TAU/12);
TR.at=(r,i)=>{const d=r.s.range*(r.op&&K.place[r.op.a]||K.at);const a=(gar(r)?ANG6:ANG)[i];return {x:Math.cos(a)*d,y:Math.sin(a)*d};};
TR.reach=(r,q)=>{const v=K[q.k].reach;return r.s.range*(Array.isArray(v)?v[Math.min(q.l,v.length)-1]:v);};
const list=r=>r.tu||(r.tu=Array(gar(r)?gar(r).n:4).fill(null)),kill=r=>D.EC*(1+r.wave*.06)*r.s.cash;
const round=v=>{const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(v))-1));return Math.ceil(v/p)*p;};
/* prijs van het volgende level op plek i, 0 = vol */
TR.cost=(r,i)=>{const l=list(r),q=l[i],v=q?q.l:0;if(v>=TR.max(r))return 0;let n=0;const g=gar(r);for(let j=0;j<l.length;j++)if(j!==i&&l[j])n++;return round(kill(r)*(g?g.cost:K.cost)[v]*(1+(g?g.more:K.more)*n));};
/* onthoudt per plek je laatste keuze, voor Garrison apart */
const l0=r=>Array(list(r).length).fill(0);
const keep=(r,i)=>{const n=gar(r)?'tg':'tu',z=G.S[n]=Array.isArray(G.S[n])?G.S[n]:l0(r);z[i]=r.tu[i]?r.tu[i].k:0;};
TR.build=(r,i,k)=>{if(!TR.on(r)||!(i>=0&&i<TR.n(r)))return false;const l=list(r),q=l[i],c=TR.cost(r,i);if(q?q.l>=TR.max(r):!KIND[k])return false;if(r.cash<c)return false;
  r.cash-=c;if(q){q.l++;q.pay=(q.pay||0)+c;}else l[i]={k,l:1,cd:0,pay:c};keep(r,i);const p=TR.at(r,i);fx({k:'tbuild',x:p.x,y:p.y,c:KIND[l[i].k].c});return true;};
TR.sell=(r,i)=>{const l=list(r),q=l[i];if(!TR.on(r)||!q)return false;r.cash+=(q.pay||0)*K.back;l[i]=null;keep(r,i);return true;};
/* wat het speciale wapen de laatste seconden echt deed telt mee, anders blijven de Gunners later ver achter */
{const f=G.hurt;G.hurt=(r,e,d,k,...a)=>{if(k!=='weapon'||!r.tu)return f(r,e,d,k,...a);const h=e.hp,o=f(r,e,d,k,...a);r.wq=(r.wq||0)+Math.max(0,h-Math.max(0,e.hp));return o;};}
const base=TR.base=r=>{const s=r.s;return s.dmg*(1+s.critC*(s.critD-1))*s.aspd+(r.wd||0)*K.gun.arm;},ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0);
{const f=G.step;G.step=function(r,dt){f(r,dt);if(!r.tu||r.over||r.trial||G.run!==r)return;r.wd=(r.wd||0)*Math.exp(-dt/8)+(r.wq||0)/8;r.wq=0;
  for(let i=0;i<r.tu.length;i++){const q=r.tu[i];if(!q||q.k==='cash')continue;q.cd-=dt;if(q.cd>0)continue;const p=TR.at(r,i),R=TR.reach(r,q);q.x=p.x;q.y=p.y;
   if(TR.ACT&&TR.ACT[q.k]){TR.ACT[q.k](r,q,p,R,dt);if(r.over)return;continue;}      /* turrets-more.js */
   if(q.k==='frost'){q.cd=K.frost.every;let n=0;for(const e of r.e)if(ok(r,e)&&!e.T.boss&&near(p,e,R)){LK.WP.lib.slow(r,e,K.frost.sl);n++;}q.on=n?1:0;continue;}
   let b=null,bd=1e9;for(const e of r.e){if(!ok(r,e)||e.d>r.s.range||!near(p,e,R)||e.late&&e!==r.tgt)continue;const v=(e.x-p.x)**2+(e.y-p.y)**2-(e===r.tgt?1e6:0);if(v<bd){bd=v;b=e;}}
   if(!b){q.cd=.15;continue;}q.cd=1/K.gun.rate;q.f=Math.atan2(b.y-p.y,b.x-p.x);fx({k:'tgun',x:p.x,y:p.y,x2:b.x,y2:b.y});const hit=base(r)*K.gun.part*(gar(r)?gar(r).gun:1)*q.l/K.gun.rate;if(q.fo&&TR.shot)TR.shot(r,q,p,R,b,hit);else G.hurt(r,b,hit,'twr');      /* TR.shot: turret-forms.js */
   if(r.over)return;}};}
const cash=q=>K.cash.part[Math.min(q.l,K.cash.part.length)-1];
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(!r.tu||r.trial||!(e.T.cash>0))return;let v=0,b=-1;for(let i=0;i<r.tu.length;i++){const q=r.tu[i];if(q&&q.k==='cash'&&!(q.off>0)&&near(TR.at(r,i),e,TR.reach(r,q))&&cash(q)>v){v=cash(q);b=i;}}
  if(b<0)return;const c=e.T.cash*kill(r)*v;r.cash+=c;r.tu[b].got=1;};}
/* opslag: wat er staat gaat mee in het gevecht */
{const f=G.snap;G.snap=r=>{const o=f(r);if(r.tu&&r.tu.some(q=>q))o.tu=r.tu.map(q=>q?[q.k,q.l,Math.round(q.pay||0)]:0);return o;};}
{const f=G.resume;G.resume=o=>{const r=f(o);if(r&&!r.trial&&Array.isArray(o.tu))r.tu=Array.from({length:gar(r)?gar(r).n:4},(_,i)=>i).map(i=>{const v=o.tu[i];return Array.isArray(v)&&KIND[v[0]]?{k:v[0],l:Math.max(1,Math.min(TR.max(r),v[1]|0)),pay:Math.max(0,+v[2]||0),cd:0}:null;});return r;};}
/* automatisch upgraden zet ook de torens van het vorige gevecht terug, als er ruim genoeg cash is */
{const f=G.autoRun;G.autoRun=function(r){const z=gar(r)?G.S.tg:G.S.tu;if(TR.on(r)&&Array.isArray(z))for(let i=0;i<TR.n(r);i++){const q=list(r)[i];if((q||KIND[z[i]])&&(!q||q.l<TR.max(r))&&TR.cost(r,i)<r.cash*.3){TR.build(r,i,z[i]);break;}}return f(r);};}
if(typeof module!=='undefined'&&module.exports)module.exports=TR;
})(typeof window!=='undefined'?window:globalThis);
