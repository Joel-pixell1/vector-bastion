/* VECTOR BASTION - het gebied Bumper Yard, open vanaf level 8: zes stootblokken om de toren die vijanden terugkaatsen. Laden na fission.js. Alleen regels; beeld in bumpers-draw.js.
   Een blok heeft drie stoten en laadt er steeds een bij. Wie het raakt vliegt schuin naar buiten en verliest een deel van zijn leven. Een klik op een blok gebruikt alles in een keer: iedereen eromheen vliegt weg.
   Vliegers, bosses en events staan erboven. Stand: r.op.by = [{n: stoten, q: bijladen 0..1, h: seconden sinds de laatste stoot}]. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,X=LK.BT.x,OP=LK.OP,FL=LK.FL,TAU=Math.PI*2,{fx,free,flies}=OP.x;
const P=OP.P.yard={n:6,f:.6,size:3.6,max:3,every:3.2,hit:.22,v:44,t:.38,side:.5,wait:.7,wave:13,bash:.14};
/* f = afstand als deel van het bereik; every = seconden per nieuwe stoot; hit = deel van het leven; v en t = snelheid en duur van de worp; side = deel daarvan opzij; wait = zo lang raakt dezelfde vijand niet nog eens; wave = straal van een klik, bash = schade daarvan per stoot */
OP.A.yard={id:'yard',n:'Bumper Yard',lv:8,c:'#d4ff5a',wk:LK.PC.K.week+1,d:'Six bumpers throw enemies back and damage them. Each holds three hits. Tap one to use them all at once on everything around it.',s:'Bumpers',coin:.95,mod:{eHp:1.2}};
if(LK.TR)LK.TR.K.place.yard=.38;      /* de turrets dichter bij de toren, binnen de blokken */
OP.yard=r=>r.op.by||(r.op.by=Array.from({length:P.n},()=>({n:P.max,q:0,h:9})));
OP.bumpAt=(r,i)=>{const a=(i+.5)*TAU/P.n,d=Math.max(17,r.s.range*P.f);return {a,d,x:Math.cos(a)*d,y:Math.sin(a)*d};};
const can=e=>!(e.dead||e.T.boss||e.T.heavy||e.T.stop||e.evt||e.gh>0||e.po>0||e.gr||flies(e)||!free(e));
/* wegkaatsen van punt p: altijd naar buiten, en opzij naar de kant waar hij het blok raakt */
const toss=(r,e,p)=>{e.byT=P.t;e.byW=r.t+P.wait;e.byS=Math.sign(OP.x.adiff(e.a,p.a)||(G.rnd()-.5));};
OP.bash=(r,i)=>{if(!r||r.over||!r.op||r.op.a!=='yard')return false;const b=OP.yard(r)[i];if(!b||b.n<1)return false;const p=OP.bumpAt(r,i),n=b.n;b.n=0;b.q=0;b.h=0;fx({k:'bywave',x:p.x,y:p.y,r:P.wave});
  for(const e of r.e.slice())if(can(e)&&(e.x-p.x)**2+(e.y-p.y)**2<(P.wave+e.sz*.5)**2){toss(r,e,p);G.hurt(r,e,e.max*P.bash*n,'dot');if(r.over)break;}return true;};
OP.AR.yard={step(r,dt){const l=OP.yard(r),every=P.every*FL.pace();
  for(const b of l){b.h+=dt;if(b.n<P.max){b.q+=dt/every;if(b.q>=1){b.n++;b.q=0;}}}
  const at=l.map((b,i)=>OP.bumpAt(r,i));
  for(const e of r.e.slice()){if(e.byT>0&&!e.dead){e.byT-=dt;if(!free(e)){e.byT=0;continue;}const v=P.v*dt*Math.min(1,.35+e.byT/P.t);e.d=Math.min(r.s.range*1.15,e.d+v);X.turn(e,e.a+e.byS*v*P.side/Math.max(14,e.d));continue;}
    if(e.byW>r.t||!can(e))continue;
    for(let i=0;i<l.length;i++){const b=l[i],p=at[i];if(b.n<1||(e.x-p.x)**2+(e.y-p.y)**2>(P.size+e.sz*.7)**2)continue;b.n--;b.h=0;toss(r,e,p);fx({k:'byhit',x:e.x,y:e.y,a:Math.atan2(e.y-p.y,e.x-p.x)});G.hurt(r,e,e.max*P.hit,'dot');if(r.over)return;break;}}}};
{const f=OP.enter;OP.enter=(r,a)=>{f(r,a);r.op.by=undefined;for(const e of r.e)e.byT=0;};}
if(typeof module!=='undefined'&&module.exports)module.exports=P;
})(typeof window!=='undefined'?window:globalThis);
