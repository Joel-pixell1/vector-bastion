/* VECTOR BASTION - de boss Pendulum: een zwaar blok aan een arm die aan de rand van het bereik vastzit. Laden na monolith.js. Alleen regels; beeld in pendulum-draw.js.
   Hij zwaait langs de toren en de arm wordt elke zwaai langer. Een paar keer gaat hij rakelings langs, dan is de arm lang genoeg: dat is de klap. De laatste halve zwaai voor de klap telt als aanval (e.bs.cast), dus een Core Burst of een verdoving breekt hem af; de arm trekt dan weer in.
   Na elke klap schuift het draaipunt een stuk verder langs de rand. Op elk keerpunt vuurt hij een waaier. In de laatste fase slaat hij twee keer. Een muur van Barrier vangt de klap op.
   Stand: e.pn = {a: hoek van het draaipunt, to: waar het heen schuift, P: afstand ervan, L: armlengte, f: fase van de zwaai, n: zwaaien sinds het intrekken, m: in|swing|hit|back, again}. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,TAU=Math.PI*2,{fx,speed}=BT.api,{DO:BO,shot}=BT.BX;
const K=LK.PN={slot:2,span:4,every:10,late:4,pivot:.98,amp:1.02,T:4.8,hp:1.15,fast:.12,arm:[.34,.47,.58,.67],near:9,move:1.15,atk:1.25,cap:.36,back:2.2,fan:5,fanCap:.011};
/* slot = de hoeveelste boss (2 = wave 30); wie verder is geweest kan hem ook op 40, 60 of 70 tegenkomen. T = seconden per hele zwaai; hp = extra leven, want hij staat zelden stil dichtbij; arm = lengte per zwaai, als deel van de afstand tot de toren; near = zo dicht hangt het blok bij de klap */
BT.PEND={id:'pend',n:'Pendulum',c:'#ffc46b',d:'Every swing comes closer to your tower'};
const nth=w=>Math.floor(w/10)-1-Math.floor(w/50);
const is=w=>{if(w%10||w%50===0)return false;const i=nth(w),r=G.run;if(r&&r.trial)return false;if(i>10)return i%K.every===K.late;return i===K.slot+(r&&r.bm>K.slot+1?BT.salt()%Math.min(K.span,r.bm-K.slot):0);};     /* later op wave 180, 310 ... Nooit een Elite */
{const f=BT.bossOf;BT.bossOf=w=>{const k=f(w);return is(w)?BT.PEND:k;};}
{const f=BT.eliteOf;BT.eliteOf=(w,...a)=>is(w)?null:f(w,...a);}
BO.pend={A(){},B(){},C(){}};
const put=(e,s)=>{const h=s.a+Math.PI+s.g*Math.sin(s.f),x=Math.cos(s.a)*s.P+Math.cos(h)*s.L,y=Math.sin(s.a)*s.P+Math.sin(h)*s.L,d=Math.max(7,Math.hypot(x,y));s.h=h;e.a=Math.atan2(y,x);e.c=Math.cos(e.a);e.s=Math.sin(e.a);e.d=d;e.x=e.c*d;e.y=e.s*d;};
const reel=(s,B,cd)=>{s.m='back';s.q=K.back;s.L0=s.L;s.n=0;s.again=0;s.to=s.a+(G.rnd()<.5?-1:1)*K.move*(.7+.6*G.rnd());s.a0=s.a;B.cast=0;B.cd=cd;};
const ease=q=>q*q*(3-2*q),mix=(a,b,q)=>a+(b-a)*q;
BT.OWN.pend=(r,e,dt)=>{
  const B=e.bs,T=BT.BK,R=r.s.range,s=e.pn||(e.fly=1,e.hp*=K.hp,e.max*=K.hp,e.pn={a:e.a,P:R*K.pivot,L:R*.06,L0:R*.06,f:0,g:0,n:0,m:'in',q:K.back,w:0});
  speed(e,0);e.cd=9;e.st=0;B.hold=0;s.P=R*K.pivot;const v=(e.sl>0?.7:1)*(r.uw.chrono&&r.uw.chrono.on>0?.75:1);
  if(e.ph<2&&e.hp<=e.max*[.66,.33][e.ph]){e.ph++;fx({k:'phase',x:e.x,y:e.y,c:B.c});}
  if(s.m==='hit'&&!B.cast){reel(s,B,0);put(e,s);return;}                    /* onderbroken */
  const A=K.arm.map(k=>s.P*k),u=dt*v;
  if(s.m==='in'||s.m==='back'){s.q-=u;const q=ease(Math.min(1,Math.max(0,1-s.q/K.back)));s.L=mix(s.L0,A[0],q);if(s.m==='back')s.a=mix(s.a0,s.to,q);if(s.q<=0){if(s.m==='back')s.a=Math.atan2(Math.sin(s.to),Math.cos(s.to));s.m='swing';}}
  s.g=Math.min(K.amp,s.g+u*.5);
  const w=TAU/K.T*(1+K.fast*e.ph),f0=s.f;s.f+=w*u;
  const turn=Math.floor(s.f/Math.PI-.5)>Math.floor(f0/Math.PI-.5),low=Math.floor(s.f/Math.PI)>Math.floor(f0/Math.PI);
  /* de arm groeit op weg naar beneden, zodat het blok zichtbaar dichterbij komt */
  if(s.m==='swing'&&s.n>0)s.L+=(A[Math.min(A.length,s.n+1)-1]-s.L)*Math.min(1,u*1.6);
  else if(s.m==='hit'){B.t+=u;s.L+=(s.P-K.near-s.L)*Math.min(1,u*3);if(low){put(e,s);const z=r.bar&&G.barAt(r,e.a);
    if(z){G.hitBar(r,z,e.atk,1);fx({k:'slam',x:e.x,y:e.y});}else{fx({k:'slam',x:e.x,y:e.y});shot(r,e,e.a,5.5,K.atk,K.cap*(s.again?.6:1));}
    if(e.ph>1&&!s.again&&!z){s.again=1;s.L-=R*.12;B.t=0;s.m='wait';B.cast=0;}else reel(s,B,0);}}
  put(e,s);
  if(turn&&s.m==='wait'){s.m='hit';B.cast=1;B.t=0;B.n++;B.at=['pend','A'];fx({k:'dash',x:e.x,y:e.y});}
  else if(turn&&s.m==='swing'){s.n++;if(s.n>=K.arm.length){s.m='hit';B.cast=1;B.t=0;B.n++;B.at=['pend','A'];fx({k:'dash',x:e.x,y:e.y});}
    else if(e.d<=R&&(e.bw||r.wave)>=T.second)for(let i=0;i<K.fan;i++)shot(r,e,e.a+(i-(K.fan-1)/2)*.13,e.d+2,T.salvo.atk,K.fanCap);}
};
/* verdoofd: na afloop trekt de arm in, dat regelt 'onderbroken' hierboven. Buitgemaakt zwaait hij een keer rond en raakt alles op zijn weg */
{const CAP=LK.CAP;CAP.K.pend={r:.5,v:3.4,w:4.6,dmg:.9,push:8};CAP.P.pend='It swings around and knocks your enemies back.';}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
