/* VECTOR BASTION - de boss Serpent: een kop met een lijf van platen dat achter hem aan kronkelt. Laden na special-waves.js. Alleen regels; beeld in serpent-draw.js.
   Hij draait rondjes om de toren (zelf en zijn lijf bestaan uit losse doelen, dus het lijf vangt schoten op). Elke plate die breekt maakt hem korter en sneller.
   A = Bite: mikt en schiet langs de toren heen, B = Volley: elke plate vuurt om de beurt, C (laatste fase) = twee keer bijten achter elkaar. Een muur van Barrier weert de beet af.
   Stand: e.sr = {p: spoor van de kop, h: richting, dir, m: orbit|aim|lunge, l: platen van voor naar achter, left: nog te verschijnen}. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,TAU=Math.PI*2,{add,fx,speed}=BT.api,{DO:BO,shot}=BT.BX;
const K=LK.SR={at:7,every:10,n:8,head:.62,plate:.06,gap:5.3,step:.8,orbit:.6,v:.4,turn:2.6,fast:.05,bite:{v:2.5,atk:1.2,cap:.12,miss:9.5,plate:.022},volley:{gap:.13,cap:.011}};
BT.SERP={id:'serp',n:'Serpent',c:'#6ff0a2',d:'Circles your tower and bites. Break its body piece by piece'};
D.EN.coil={n:'Serpent Plate',hp:1,atk:1,spd:0,size:3.6,sides:6,col:'#6ff0a2',cash:0,coin:0,no:1,nw:1,sub:1,heavy:1,d:'Part of the body of a Serpent.'};
const nth=w=>Math.floor(w/10)-1-Math.floor(w/50),is=w=>w%10===0&&w%50!==0&&nth(w)%K.every===K.at;     /* wave 90, 220, 340 ... Nooit een Elite */
{const f=BT.bossOf;BT.bossOf=w=>is(w)?BT.SERP:f(w);}
{const f=BT.eliteOf;BT.eliteOf=(w,...a)=>is(w)?null:f(w,...a);}
BO.serp={A(){},B(){},C(){}};
const put=(e,x,y)=>{const d=Math.max(7,Math.hypot(x,y));e.a=Math.atan2(y,x);e.c=Math.cos(e.a);e.s=Math.sin(e.a);e.d=d;e.x=e.c*d;e.y=e.s*d;};
const diff=(a,b)=>((a-b)%TAU+TAU*1.5)%TAU-Math.PI;
const make=(r,e)=>{e.hp*=K.head;e.max*=K.head;e.fly=1;const s=e.sr={p:[[e.x,e.y]],h:e.a+Math.PI,dir:G.rnd()<.5?-1:1,m:'orbit',q:0,l:[],left:K.n,n:0,hp:e.max/K.head*K.plate,out:0};return s;};
const at=(s,u)=>{const i=Math.min(s.p.length-1,u/K.step),k=Math.floor(i),a=s.p[k],b=s.p[Math.min(s.p.length-1,k+1)],f=i-k;return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(a[1]-b[1],a[0]-b[0])];};
const body=(r,e,s,dt)=>{
  s.l=s.l.filter(o=>!o.dead);
  /* de platen komen een voor een uit het portaal */
  if(s.left>0&&s.out>=(K.n-s.left+1)*K.gap){const o=add(r,r.bt,'coil',e.a,e.d,1);if(o){const i=K.n-s.left;o.hp=o.max=s.hp;o.sp=0;o.own=e;o.elc=1;o.fly=1;o.sz=4.2-i*.25;o.u=(s.l.length+1)*K.gap;s.l.push(o);}s.left--;}
  const near=[];s.l.forEach((o,i)=>{const t=(i+1)*K.gap;o.u+=Math.sign(t-o.u)*Math.min(Math.abs(t-o.u),14*dt);const [x,y,h]=at(s,o.u);put(o,x,y);o.face=h;o.cd=9;o.sp=0;
    /* het lijf schuurt na een beet langs de toren: elke plate die nog leeft snijdt een keer */
    if(s.grind>0&&o.gr!==s.grind&&o.d<=13&&!(r.bar&&G.barAt(r,o.a))){o.gr=s.grind;near.push(o);}});
  for(const o of near){o.bw=e.bw||r.wave;shot(r,o,o.a,5.5,.5,K.bite.plate);fx({k:'coilh',x:o.c*7,y:o.s*7,a:o.a});}
};
const move=(r,e,s,v,dt)=>{const x=e.x+Math.cos(s.h)*v*dt,y=e.y+Math.sin(s.h)*v*dt;put(e,x,y);s.out+=v*dt;
  for(let i=0;i<40;i++){const p=s.p[0],dx=e.x-p[0],dy=e.y-p[1],q=Math.hypot(dx,dy);if(q<K.step)break;s.p.unshift([p[0]+dx/q*K.step,p[1]+dy/q*K.step]);}
  const m=Math.ceil((K.n+2)*K.gap/K.step);if(s.p.length>m)s.p.length=m;};
const steer=(s,h,m)=>{const q=diff(h,s.h);s.h+=Math.sign(q)*Math.min(Math.abs(q),m);};
/* mik net naast de toren, zodat het lijf erlangs trekt */
const aim=e=>{const a=e.a+Math.PI,o=Math.asin(Math.min(.9,K.bite.miss/Math.max(12,e.d)));return a+o*e.sr.dir;};
BT.OWN.serp=(r,e,dt)=>{
  const s=e.sr||make(r,e),B=e.bs,T=BT.BK,R=r.s.range,V=Math.max(16,R*K.v)*(1+K.fast*(K.n-s.left-s.l.length))*(e.sl>0?.65:1)*(r.uw.chrono&&r.uw.chrono.on>0?.75:1);
  speed(e,0);e.cd=9;e.st=0;B.hold=0;
  if(e.ph<2&&e.hp<=e.max*[.66,.33][e.ph]){e.ph++;fx({k:'phase',x:e.x,y:e.y,c:B.c});B.cd=Math.min(B.cd,.5);}
  if(B.run){const q=B.run;q.t-=dt;let k=0;while(B.run&&q.t<=0&&q.n>0&&k++<3){q.t+=q.gap;q.n--;q.f(q.i++);}if(q.n<=0&&B.run===q)B.run=null;}
  if(s.m==='lunge'){s.q-=dt;s.h=s.far?s.h:s.lh;if(e.d<=12&&!s.hit){s.hit=1;s.grind=(s.grind||0)+1;fx({k:'slam',x:e.x,y:e.y});shot(r,e,e.a,5.5,K.bite.atk,K.bite.cap);}
    /* een muur van Barrier: hij stuitert en buigt weg */
    const w=!s.hit&&r.bar&&e.d<=G.BAR.R+3&&G.barAt(r,e.a);if(w){s.hit=1;G.hitBar(r,w,e.atk,1);fx({k:'slam',x:e.x,y:e.y});s.h=e.a+1.2*s.dir;s.q=0;}
    move(r,e,s,V*K.bite.v,dt);if(s.hit)s.far=1;if(s.q<=0||s.far&&e.d>=R*.5){s.m='orbit';s.far=0;if(s.n>0&&!w){s.n--;B.cast=1;B.t=T.tell*.35;s.m='aim';}}
    body(r,e,s,dt);return;}
  if(s.m==='aim'){if(!B.cast)s.m='orbit';else{B.t+=dt;steer(s,aim(e),5*dt);move(r,e,s,V*.22,dt);body(r,e,s,dt);
    if(B.t>=T.tell){B.cast=0;s.m='lunge';s.hit=0;s.far=0;s.lh=aim(e);s.q=R*1.7/(V*K.bite.v);B.cd=T.rest*Math.pow(T.faster,e.ph);fx({k:'dash',x:e.x,y:e.y,a:e.a});}return;}}
  /* rondjes met een golf erin */
  s.w=(s.w||0)+dt;const ro=Math.max(24,R*K.orbit)*(1+.16*Math.sin(s.w*1.9)),n=e.a+s.dir*.45;steer(s,Math.atan2(Math.sin(n)*ro-e.y,Math.cos(n)*ro-e.x),K.turn*dt);
  move(r,e,s,V,dt);body(r,e,s,dt);
  if(s.left>0)return;B.cd-=dt;if(B.cd>0||e.d>R)return;
  const k=['A','B'][B.n++%2];B.at=['serp',k];
  if(k==='B'&&s.l.length){const l=s.l.slice();B.run={n:l.length,gap:K.volley.gap,i:0,t:0,f:i=>{const o=l[i];if(!o.dead)for(const q of [-.07,.07])shot(r,o,o.a+q,o.d,T.salvo.atk*2,K.volley.cap);}};for(const o of l)o.bw=e.bw||r.wave;B.cd=T.rest*Math.pow(T.faster,e.ph);}
  else{B.cast=1;B.t=0;B.at=['serp','A'];s.m='aim';s.n=e.ph>1?1:0;}
};
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(e.k==='coil'&&e.own&&!e.own.dead)fx({k:'coilx',x:e.x,y:e.y,n:0});if(e.sr){let i=1;for(const o of e.sr.l)if(!o.dead){o.dead=true;fx({k:'coilx',x:o.x,y:o.y,n:i++});}}};}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
