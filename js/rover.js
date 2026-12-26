/* VECTOR BASTION - de modus Rover: de speler stuurt een gepantserd voertuig over het veld. Laden na turret-forms.js. Alleen regels; beeld en besturing in rover-draw.js.
   Klik op een lege plek en hij rijdt erheen, klik op een vijand en hij gaat erachteraan. Zonder opdracht zoekt hij na een tijdje zelf werk, dicht bij de toren.
   Zijn schoten groeien mee met de toren; zijn leven is een deel (0..1), want wie hem raakt haalt er per seconde een vast stuk af. Kapot: hij komt na een tijdje terug bij de toren. Stand in r.op.rov. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,FL=LK.FL,RV=LK.RV={},{fx,near}=OP.x;
const K=RV.K={home:16,v:24,reach:.36,rate:2.5,part:.62,splash:5,edge:.5,arm:.45,tower:.65,near:5,dmg:.05,elite:.12,fix:.06,back:16,idle:7,flee:.3,sight:.98,safe:.5};
/* part = schade per seconde t.o.v. de toren; tower = wat de toren zelf nog doet; dmg = deel per seconde per vijand die hem raakt; idle = echte seconden na een opdracht; safe = hoe ver hij uit zichzelf gaat, als deel van het bereik */
OP.M.rover={id:'rover',n:'Rover',lv:20,c:'#7dffcf',i:'targets',wk:LK.PC.K.week+1,d:'You command an armored Rover. Tap the field to send it there, or an enemy to hunt it. Your tower deals 35% less damage.',s:'Command a vehicle',coin:1.05};
const on=RV.on=r=>!!(r&&r.op&&r.op.m==='rover'&&!r.trial);
{const f=G.stats;G.stats=function(run){const s=f(run);if(run&&OP.is(run,'m','rover'))s.dmg*=K.tower;return s;};}
const fresh=()=>({x:0,y:K.home,hp:1,cd:0,f:-Math.PI/2,h:-Math.PI/2,ord:0,gx:null,gy:0,down:0,hit:0});
const clamp=(r,x,y)=>{const d=Math.hypot(x,y)||1,m=Math.max(K.home,Math.min(r.s.range*K.sight,d))/d;return [x*m,y*m];};
RV.go=(r,x,y)=>{const q=on(r)&&r.op.rov;if(!q||q.down>0)return false;[q.gx,q.gy]=clamp(r,x,y);q.ord=K.idle*FL.pace();q.man=1;return true;};
const ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&e.d<=r.s.range;
/* rijden: recht op het doel af, maar om de toren heen */
const drive=(r,q,x,y,dt)=>{[x,y]=clamp(r,x,y);const D=Math.hypot(x-q.x,y-q.y);if(D<.6)return true;const v=Math.min(D,K.v*dt);let ux=(x-q.x)/D,uy=(y-q.y)/D;const d=Math.hypot(q.x,q.y),t=-(q.x*ux+q.y*uy);
  if(t>0&&t<D&&Math.hypot(q.x+ux*t,q.y+uy*t)<K.home-1&&d<K.home+6){const s=q.x*uy-q.y*ux>0?1:-1,a=-q.y/d*s,b=q.x/d*s;ux=a;uy=b;}
  let X=q.x+ux*v,Y=q.y+uy*v;const n=Math.hypot(X,Y);if(n<K.home){X*=K.home/n;Y*=K.home/n;}q.h=Math.atan2(Y-q.y,X-q.x);q.x=X;q.y=Y;q.mv=1;return false;};
{const f=G.step;G.step=function(r,dt){f(r,dt);if(!on(r)||r.over||G.run!==r)return;const o=r.op,q=o.rov||(o.rov=fresh()),R=r.s.range*K.reach;q.mv=0;
  if(q.down>0){q.down-=dt;if(q.down<=0){Object.assign(q,fresh());fx({k:'rovup',x:q.x,y:q.y});}return;}
  /* wat hem raakt; niemand vlakbij: hij herstelt */
  let n=0;for(const e of r.e){if(!ok(r,e)||e.evt)continue;const w=K.near+e.sz*.5;if((e.x-q.x)**2+(e.y-q.y)**2<w*w)n+=e.k==='swarm'?.25:e.T.boss?K.elite/K.dmg:1;}
  if(n){q.hp-=Math.min(.35,n*K.dmg)*dt;q.hit=1;if(q.hp<=0){q.hp=0;q.down=K.back;q.gx=null;fx({k:'rovdown',x:q.x,y:q.y});return;}}else{q.hit=0;q.hp=Math.min(1,q.hp+K.fix*dt);}
  /* waarheen */
  const T=r.tgt&&ok(r,r.tgt)&&!r.tgt.evt?r.tgt:null;q.ord=Math.max(0,q.ord-dt);
  if(T){const D=Math.hypot(T.x-q.x,T.y-q.y),k=R*.7;if(D>k+1)drive(r,q,T.x-(T.x-q.x)/D*k,T.y-(T.y-q.y)/D*k,dt);q.gx=null;}
  else if(q.gx!==null){if(drive(r,q,q.gx,q.gy,dt)&&q.ord<=0)q.gx=null;}
  else if(q.hp<K.flee||q.low){q.low=q.hp<.8;drive(r,q,q.x*.2,q.y*.2,dt);}
  else if(q.ord<=0){let b=null,bd=1e9;for(const e of r.e){if(!ok(r,e)||e.k==='swarm'||e.late)continue;const v=(e.x-q.x)**2+(e.y-q.y)**2;if(v<bd){bd=v;b=e;}}
    if(b){const m=Math.min(1,r.s.range*K.safe/Math.max(1,b.d)),D=Math.hypot(b.x-q.x,b.y-q.y);if(D>R*.8||D<K.near+4){const s=D<K.near+4?.35:m;drive(r,q,b.x*s,b.y*s,dt);}}}
  q.cd-=dt;if(q.cd>0)return;let b=null,bd=R*R;for(const e of r.e){if(!ok(r,e)||e.late&&e!==r.tgt)continue;const v=(e.x-q.x)**2+(e.y-q.y)**2-(e===r.tgt?1e6:0)+(e.k==='swarm'?R*R*.3:0);if((e.x-q.x)**2+(e.y-q.y)**2<=R*R&&v<bd){bd=v;b=e;}}
  if(!b){q.cd=.1;return;}q.cd=1/K.rate;q.f=Math.atan2(b.y-q.y,b.x-q.x);
  const s=r.s,d=(s.dmg/K.tower*(1+s.critC*(s.critD-1))*s.aspd*K.part+(r.wd||0)*K.arm)/K.rate,x=b.x,y=b.y;fx({k:'rovgun',x:q.x,y:q.y,x2:x,y2:y});G.hurt(r,b,d,'twr');
  for(const e of r.e.slice()){if(e===b||!ok(r,e)||e.late)continue;const w=K.splash+e.sz*.5;if((e.x-x)**2+(e.y-y)**2<w*w){G.hurt(r,e,d*K.edge,'twr');if(r.over)return;}}
};}
/* turrets.js meet wat het wapen echt doet, maar alleen met turrets erbij; hier ook zonder */
{const f=G.hurt;G.hurt=(r,e,d,k,...a)=>{if(k!=='weapon'||r.tu||!on(r))return f(r,e,d,k,...a);const h=e.hp,o=f(r,e,d,k,...a);r.wq=(r.wq||0)+Math.max(0,h-Math.max(0,e.hp));return o;};}
{const f=G.step;G.step=function(r,dt){if(on(r)&&!r.tu&&!r.over){r.wd=(r.wd||0)*Math.exp(-dt/8)+(r.wq||0)/8;r.wq=0;}f(r,dt);};}
{const f=OP.keep;OP.keep=r=>{const o=f(r),q=on(r)&&r.op.rov;return q?{...o,rov:[+q.x.toFixed(1),+q.y.toFixed(1),+q.hp.toFixed(2),+(q.down||0).toFixed(1)]}:o;};}
{const f=OP.back;OP.back=(r,x)=>{f(r,x);const v=x.rov;if(on(r)&&Array.isArray(v)&&v.every(Number.isFinite)){const q=r.op.rov=fresh();[q.x,q.y]=clamp(r,v[0],v[1]);q.hp=Math.max(.05,Math.min(1,v[2]));q.down=Math.max(0,Math.min(K.back,v[3]));}};}
if(typeof module!=='undefined'&&module.exports)module.exports=RV;
})(typeof window!=='undefined'?window:globalThis);
