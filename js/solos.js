/* VECTOR BASTION - drie losse vijanden met een eigen doel, in de stijl van de Smuggler. Laden na surveyor.js. Alleen regels; beeld in solos-draw.js.
   Trickster   komt met twee kopieën die er precies zo uitzien. Even zie je welke echt is, dan wisselen ze van plek. Alleen de echte betaalt; valt hij, dan verdwijnen de kopieën. Na een tijd gaan ze ervandoor.
   Liquidator  loopt dwars over het veld en verbrandt een voor een de staven coins die hij bij zich heeft. Hoe eerder hij valt, hoe meer er over is.
   Drover      blijft aan de rand staan, verzamelt gewone vijanden om zich heen en stuurt ze samen op de toren af. Valt hij, dan is de groep weer los.
   Van al deze losse vijanden (ook de Porter en de Surveyor) is er hoogstens een tegelijk. Stand: r.sod = {soort: tiental waves waarover al beslist is}. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,X=BT.x,ER=LK.ER,TAU=Math.PI*2,SO=LK.SO={},{fx,free}=LK.OP.x;
const K=SO.K={p:.08,share:.25,out:1.15,sec:{trickster:3.5,liquidator:6.5,drover:9,porter:10,surveyor:12},
  trick:{R:.7,gap:.62,show:1.6,swap:.6,rest:.28,fast:.7,stay:15,v:13,copy:.25},
  liq:{bars:5,every:2.4,v:5.5,run:17,off:.45,cash:.8,coin:1.3},
  drove:{R:.92,see:60,soak:.1,max:8,ring:8,t:6,rounds:2,rest:3,go:1.1,v:17}};
/* trick: gap = hoek tussen twee plekken, fast = zoveel sneller wisselen ze na elke gevallen kopie, copy = leven van een kopie als deel van de echte; sec = zoveel seconden houdt hij het minstens vol op het tempo waarmee de vorige boss viel (r.bq, boss-strength.js), anders is hij weg voor hij iets deed; liq: cash en coin per staaf, run = snelheid als alles op is; drove: t = seconden verzamelen, go = seconden dat de groep versnelt, see = van hoe ver ze komen, soak = deel van de schade dat de groep krijgt zolang hij ze bijeenhoudt */
const N=SO.N={
 trickster:{n:'Trickster',sides:4,hp:1.4,atk:.5,spd:12,size:2.6,col:'#ff8ad8',w:180,cash:3.5,coin:4,d:'Comes with two copies, and they keep trading places. Only the real one pays.'},
 liquidator:{n:'Liquidator',sides:4,hp:2.6,atk:.5,spd:5.5,size:2.9,col:'#ffcf5c',w:215,cash:0,coin:0,d:'Burns the coins it carries, one bar at a time. The sooner you destroy it, the more is left.'},
 drover:{n:'Drover',sides:6,hp:3,atk:1.2,spd:8,size:3,col:'#9ad06a',w:255,cash:3,coin:3.5,d:'Gathers enemies around it, shelters them, then sends them in together. Destroy it to break up the group.'}
};
for(const k in N){D.EN[k]={no:1,nw:1,cap:.1,early:1,...N[k]};LK.AA.solo.add(k);}
const FAKE={...D.EN.trickster,cash:0,coin:0,q:undefined},BAR=[0,1,2,3,4,5].map(n=>({...D.EN.liquidator,cash:K.liq.cash*n,coin:K.liq.coin*n}));
const busy=SO.busy=r=>r.e.some(e=>!e.dead&&(N[e.k]||e.k==='porter'||e.k==='surveyor'));
const put=(r,k,a,d,m=1)=>{const e=X.add(r,r.bt,k,a,d,m);if(e){e.bo=1;e.bt=1;e.st=0;e.q=0;e.elc=1;}return e;};
{const f=BT.early;BT.early=(r,w)=>{const m=w%10,t=Math.floor(w/10);if(r.trial||w<N.trickster.w||m<1||m>7||r.sv&&r.sv.k||G.rnd()>=K.p)return f(r,w);
  const S=r.sod||(r.sod={}),l=Object.keys(N).filter(k=>w>=N[k].w&&S[k]!==t&&(!LK.IN||LK.IN.ok(k)));if(!l.length||busy(r))return f(r,w);
  /* wie je nog niet kent gaat voor; per tiental waves wordt over elke soort een keer beslist */
  const F=G.S.foe||{},n=l.find(k=>!(k in F)),k=n||l[Math.floor(G.rnd()*l.length)];S[k]=t;if(n||G.rnd()<K.share)put(r,k,k==='drover'?SO.where(r):G.rnd()*TAU,X.born(r));return f(r,w);};}
/* wie zich laat verzamelen: gewone vijanden en Swarmlings (die laten hun formatie dan los, zie swarms.js) */
const herd=o=>!o.dead&&(o.k==='swarm'?!o.evt&&!o.gid&&!(o.gh>0)&&!X.frozen(o):LK.SC.plain(o)&&free(o));
/* een Drover komt aan de kant waar de meeste gewone vijanden lopen */
SO.where=r=>{let b=G.rnd()*TAU,m=0;const l=r.e.filter(o=>herd(o)&&o.d>r.s.range*.5);for(const a of l){let n=0;for(const o of l)if(Math.hypot(o.x-a.x,o.y-a.y)<K.drove.see*.6)n++;if(n>m){m=n;b=a.a;}}return b;};
/* een ondergrens, zoals bij bosses: wie er langer over doet merkt er niets van */
const tough=(r,e)=>{const h=(r.bq||0)*K.sec[e.k];if(h>e.max){e.hp*=h/e.max;e.max=h;}};
const gone=e=>{e.dead=e.done=true;},step=(e,a,d)=>{e.d=Math.max(9,d);X.turn(e,a);};
Object.assign(X.ACT,{
trickster(r,e,dt){const c=K.trick,R=r.s.range,u=dt*(e.sl>0?.6:1);e.cd=9;
  if(e.ldr){if(e.ldr.dead)gone(e);return;}                                   /* een kopie doet wat de echte zegt */
  if(e.st===0){e.st=5;tough(r,e);X.speed(e,0);const l=[e];for(let i=0;i<2;i++){const o=put(r,'trickster',e.a,e.d);if(o){o.hp=o.max=e.max*c.copy;o.T=FAKE;o.st=5;o.ldr=e;X.speed(o,0);l.push(o);}}
    const s=[0,1,2];for(let i=2;i>0;i--){const j=Math.floor(G.rnd()*(i+1));[s[i],s[j]]=[s[j],s[i]];}l.forEach((o,i)=>{o.sl0=o.sl1=s[i];o.sw1=0;});e.trk={m:'in',a:e.a,d:e.d,q:0,t:0,l,n:l.length};}
  const s=e.trk,L=s.l.filter(o=>!o.dead);s.t+=u;
  if(s.m==='in'){s.d-=c.v*u;if(s.d<=R*c.R){s.d=R*c.R;s.m='show';s.q=c.show;}}
  else if(s.m==='out'){s.d+=c.v*1.6*u;if(s.d>R*K.out){for(const o of s.l)gone(o);return;}}
  else if((s.q-=u)<=0){if(s.pair){for(const o of s.pair)o.sl0=o.sl1;s.pair=null;s.m='rest';s.q=c.rest;if(s.t>c.stay)s.m='out';}
    else if(L.length<2){s.m='rest';s.q=.3;if(s.t>c.stay)s.m='out';}
    else{const i=Math.floor(G.rnd()*L.length),j=(i+1+Math.floor(G.rnd()*(L.length-1)))%L.length,a=L[i],b=L[j];a.sl1=b.sl0;b.sl1=a.sl0;s.pair=[a,b];s.m='swap';s.q=s.T=c.swap*Math.pow(c.fast,s.n-L.length);}}
  const k=s.pair?1-Math.max(0,s.q)/s.T:0,z=k*k*(3-2*k);
  for(const o of L){const p=s.pair&&s.pair.includes(o),g=p?o.sl0+(o.sl1-o.sl0)*z:o.sl0;step(o,s.a+(g-1)*c.gap,s.d+(p?Math.sin(k*Math.PI)*R*.13*(o===s.pair[0]?1:-1):0));}},
liquidator(r,e,dt){const c=K.liq,R=r.s.range,u=dt*(e.sl>0?.6:1);e.cd=9;
  if(e.st===0){e.st=5;tough(r,e);e.n=c.bars;e.q=c.every;e.T=BAR[e.n];const a=e.a+Math.PI+(G.rnd()<.5?-1:1)*Math.asin(Math.min(.9,R*c.off/Math.max(R*c.off+1,e.d)));e.vx=Math.cos(a);e.vy=Math.sin(a);e.face=a;X.speed(e,0);}
  if(e.d<R&&e.n>0&&(e.q-=dt)<=0){e.q=c.every;e.n--;e.T=BAR[e.n];fx({k:'soburn',x:e.x,y:e.y});}
  const v=(e.n?e.d>R?c.v*2:c.v:c.run)*u,x=e.x+e.vx*v,y=e.y+e.vy*v;step(e,Math.atan2(y,x),Math.hypot(x,y));if(e.d>R*K.out&&x*e.vx+y*e.vy>0)gone(e);},
drover(r,e,dt){const c=K.drove,R=r.s.range,u=dt*(e.sl>0?.6:1);
  if(!e.tf){e.tf=1;tough(r,e);}if(e.st===0){if(e.d>R*c.R)return;e.st=5;e.v0=e.w0!==undefined?e.w0:e.sp;e.l=[];e.n=0;e.q=c.t;e.sp1=0;X.speed(e,0);}
  if(e.st!==5)return;e.cd=9;e.q-=u;e.sp1+=u*.7;
  if(e.w){if(e.q<=0){e.w=0;e.q=c.t;}return;}
  e.l=e.l.filter(o=>o.dov===e&&herd(o));
  if(e.l.length<c.max)for(const o of r.e){if(o.dov||o.dgo>0||!herd(o)||o.d<R*.4||o.d>R*1.55||Math.hypot(o.x-e.x,o.y-e.y)>c.see)continue;o.dov=e;o.fo=null;e.l.push(o);if(e.l.length>=c.max)break;}
  e.l.forEach((o,i)=>{const a=e.sp1+i/Math.max(1,e.l.length)*TAU,x=e.x+Math.cos(a)*c.ring,y=e.y+Math.sin(a)*c.ring,k=Math.min(1,u*2.2),p=o.x+(x-o.x)*k,q=o.y+(y-o.y)*k;o.cd=Math.max(o.cd,.4);step(o,Math.atan2(q,p),Math.hypot(p,q));});
  if(e.q>0)return;for(const o of e.l){o.dov=null;o.dgo=c.go;}if(e.l.length)fx({k:'socharge',x:e.x,y:e.y,a:e.a});e.l=[];
  if(++e.n>=c.rounds){e.st=3;X.speed(e,e.v0);}else{e.w=1;e.q=c.rest;}}
});
/* de Porter en de Surveyor krijgen dezelfde ondergrens */
for(const k of ['porter','surveyor']){const f=X.ACT[k];X.ACT[k]=(r,e,dt,b)=>{if(e.st===0)tough(r,e);f(r,e,dt,b);};}
/* de groep van een Drover: los zodra hij valt, en een korte sprint zodra hij ze stuurt */
{const f=G.step;G.step=function(r,dt){f(r,dt);if(r.over)return;for(const o of r.e){if(o.dov&&o.dov.dead)o.dov=null;if(o.dgo>0){o.dgo-=dt;if(herd(o)&&o.d>14&&!(o.T.stop&&o.d<=o.T.stop+.5))step(o,o.a,Math.max(13,o.d-K.drove.v*dt));}}};}
{const f=LK.OP.mul;LK.OP.mul=(r,e)=>f(r,e)*(e.dov&&!e.dov.dead?K.drove.soak:1);}
/* de echte Trickster valt: de kopieën zijn meteen weg */
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(e.trk)for(const o of e.trk.l)if(o!==e&&!o.dead){gone(o);fx({k:'soswap',x:o.x,y:o.y});}};}
if(typeof module!=='undefined'&&module.exports)module.exports=SO;
})(typeof window!=='undefined'?window:globalThis);
