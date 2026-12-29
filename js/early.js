/* VECTOR BASTION - zes vijanden voor de eerste uren. Laden na stun.js. Alleen regels; beeld in early-draw.js.
   Ze vullen de gaten tussen de Charger (12), de Volatile (25), de Raider (45), de Carrier (70) en de Blinker (95): elke tien tot vijftien waves komt er iets bij. Ze vervangen een gewone vijand en betalen pay maal zoveel, want ze zijn lastiger.
   Net nieuw zie je ze wat vaker, later nog maar af en toe. Ze staan los van de lijst in battle.js, want daar hangen de gewichten van de andere soorten aan. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,X=BT.x,ER=LK.ER={};
const K=ER.K={pay:1.5,p:.06,low:.015,from:30,to:80,     /* deel van de gewone vijanden: p tot from waves na zijn eerste, daarna zakkend naar low */
  hop:{stand:1.1,jump:.3,far:9},plate:{n:2,back:6},kin:{r:45,spd:1.6,atk:1.3},
  smug:{off:.55,v:13,out:1.12},snare:{at:.72,reel:2.6,slow:.1,max:3},pace:{every:3.6,r:30,go:.3,v:17}};
const N=ER.N={
 hopper:{n:'Hopper',hp:1,atk:1.1,spd:7,size:2.4,col:'#a6e86b',w:7,max:4,d:'Stands still, then leaps closer.'},
 buckler:{n:'Buckler',hp:1.25,atk:1,spd:6.5,size:2.8,col:'#8fd0ff',w:18,max:3,d:'Its plate stops two hits and grows back after a while. Keep up the fire.'},
 kindred:{n:'Kindred',hp:1.2,atk:1,spd:7,size:2.4,col:'#ff9ec4',w:34,max:4,d:'Comes in pairs. When one falls, the other becomes faster and hits harder.'},
 smuggler:{n:'Smuggler',hp:.9,atk:.5,spd:13,size:2.6,col:'#ffd84a',w:4,max:2,cash:2.5,coin:0,d:'Carries cash past your tower. Destroy it before it gets away.'},
 snare:{n:'Snare',hp:1.7,atk:1,spd:7,size:2.6,col:'#c79bff',w:57,max:3,d:'Hooks onto your tower and pulls itself in. Every hook makes the tower fire 10% slower.'},
 pacer:{n:'Pacer',hp:2,atk:1,spd:5.5,size:2.8,col:'#ff9f5a',w:82,max:2,d:'Its pulse throws the enemies around it forward. Destroy it first.'}
};
for(const k in N)D.EN[k]={sides:4,cash:2,coin:2,no:1,nw:1,cap:.1,early:1,...N[k]};
ER.rate=(k,w)=>{const q=w-N[k].w;return q<0?0:K.p-(K.p-K.low)*Math.max(0,Math.min(1,(q-K.from)/(K.to-K.from)));};
const pick=(r,w)=>{let x=G.rnd();
  /* de eerste keer komt een late soort binnen een paar waves langs, anders wacht je er soms twintig op */
  for(const k in N){const q=w-N[k].w;if(LK.IN&&!LK.IN.ok(k))continue;if(w>50&&q>=0&&q<8&&!(r.erS&&r.erS[k])&&x<.35){(r.erS=r.erS||{})[k]=1;return k;}}
  for(const k in N){if(LK.IN&&!LK.IN.ok(k))continue;const p=ER.rate(k,w);if(x<p){let n=0;for(const e of r.e)if(e.k===k&&!e.dead)n++;return n<N[k].max?k:null;}x-=p;}return null;};
const PT=new Map(),paid=T=>{let t=PT.get(T);if(!t)PT.set(T,t={...T,cash:T.cash*K.pay,coin:T.coin*K.pay});return t;};
const wrap=f=>(r,e,dt,b)=>{if(!e.pay){e.pay=1;e.T=paid(e.T);}f(r,e,dt,b);};
/* battle.js vraagt dit voor elke gewone vijand, ook onder wave 12 */
ER.pick=pick;
BT.early=(r,w)=>{if(r.trial)return null;const k=pick(r,w);if(k!=='smuggler')return k;if(r.sv&&r.sv.k)return null;
  const e=X.add(r,r.bt,k,G.rnd()*Math.PI*2,X.born(r),1);if(e){e.bo=1;e.bt=1;e.st=0;e.q=0;e.elc=1;e.pay=1;e.T=CASE;}return null;};      /* de Smuggler komt er als extra bij: hij valt niet aan, dus in plaats van een ander zou hij de wave makkelijker maken */
const CASE={...D.EN.smuggler,q:undefined};
Object.assign(X.ACT,{
hopper(r,e,dt){const c=K.hop;
  if(e.st===0){if(e.d>r.s.range*1.05)return;e.v0=e.w0!==undefined?e.w0:e.sp;e.st=4;e.q=c.stand;X.speed(e,0);return;}
  if(e.st===3)return;e.q-=dt;if(e.q>0)return;
  if(e.st===4){if(e.d<=16){e.st=3;X.speed(e,e.v0);return;}e.st=5;e.q=c.jump;X.speed(e,Math.min(c.far,e.d-10)/c.jump);X.fx({k:'dash',x:e.x,y:e.y,a:e.a});}
  else{e.st=4;e.q=c.stand;X.speed(e,0);}},
buckler(r,e,dt){const c=K.plate;if(e.st===0){e.st=5;e.sh=c.n;e.q=0;return;}if(e.sh>0){e.q=0;return;}e.q+=dt;if(e.q>=c.back){e.q=0;e.sh=c.n;}},
/* de tweede komt er meteen naast, zonder extra beloning */
kindred(r,e,dt,b){if(e.st!==0)return;e.st=5;if(e.kin)return;const o=X.add(r,b,'kindred',e.a+(e.d>0?6/e.d:0),e.d,1);if(!o)return;o.T=twin(e.T);o.pay=1;e.hp*=.6;e.max*=.6;o.hp=o.max=e.max;o.atk=e.atk;o.st=5;o.q=0;o.cap=e.cap;o.kin=e;e.kin=o;o.elc=1;}
});
Object.assign(X.ACT,{
/* recht langs de toren en er weer uit; hij valt nooit aan en wie ontkomt kost niets */
smuggler(r,e,dt){const c=K.smug,R=r.s.range;if(e.st===0){const a=e.a+Math.PI+(G.rnd()<.5?-1:1)*Math.asin(Math.min(.9,R*c.off/Math.max(R*c.off+1,e.d)));e.st=5;e.vx=Math.cos(a);e.vy=Math.sin(a);X.speed(e,0);}
  const v=c.v*(e.sl>0?.6:1)*dt,x=e.c*e.d+e.vx*v,y=e.s*e.d+e.vy*v;e.d=Math.hypot(x,y);X.turn(e,Math.atan2(y,x));if(e.d>R*c.out&&x*e.vx+y*e.vy>0)e.dead=e.done=true;},
snare(r,e,dt){const c=K.snare;if(e.st===0){if(e.d>r.s.range*c.at)return;e.st=5;X.speed(e,c.reel);X.fx({k:'dash',x:e.x,y:e.y,a:e.a});}if(e.st===5)r.fire=Math.max(0,r.fire-dt*r.s.aspd*c.slow);},
pacer(r,e,dt){const c=K.pace;if(e.st===0){e.st=5;e.q=c.every;e.pu=0;}if(e.d<=r.s.range*1.1)e.q-=dt;if(e.q<=0){e.q=c.every;e.pu=c.go;}
  if(e.pu>0){e.pu-=dt;for(const o of r.e){if(o===e||o.dead||o.gh>0||o.st!==0||o.T.boss||o.k==='swarm'||o.fo||o.evt||o.gid||o.k==='tether'||o.fz>0||o.d<18||Math.hypot(o.x-e.x,o.y-e.y)>c.r)continue;o.d-=c.v*dt;X.turn(o,o.a);}}}
});
const TT=new Map(),twin=T=>{let t=TT.get(T);if(!t)TT.set(T,t={...T,cash:0,coin:0,q:undefined});return t;};
ER.wrap=wrap;
for(const k in N)X.ACT[k]=wrap(X.ACT[k]);
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);const o=e.k==='kindred'&&e.kin;if(!o||o.dead||o.rage)return;o.rage=1;o.atk*=K.kin.atk;X.speed(o,(o.w0!==undefined?o.w0:o.sp)*K.kin.spd);X.fx({k:'phase',x:o.x,y:o.y,c:'#ff9ec4'});};}
if(typeof module!=='undefined'&&module.exports)module.exports=ER;
})(typeof window!=='undefined'?window:globalThis);
