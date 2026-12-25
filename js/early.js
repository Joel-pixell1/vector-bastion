/* VECTOR BASTION - drie vijanden voor de eerste uren. Laden na weak-points.js. Alleen regels; beeld in early-draw.js.
   Ze vullen de gaten tussen de Charger (12), de Volatile (25) en de Raider (45): elke tien tot vijftien waves komt er iets bij. Ze vervangen een gewone vijand en betalen pay maal zoveel, want ze zijn lastiger.
   Net nieuw zie je ze wat vaker, later nog maar af en toe. Ze staan los van de lijst in battle.js, want daar hangen de gewichten van de andere soorten aan. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,X=BT.x,ER=LK.ER={};
const K=ER.K={pay:1.5,p:.06,low:.015,from:30,to:80,     /* deel van de gewone vijanden: p tot from waves na zijn eerste, daarna zakkend naar low */
  hop:{stand:1.1,jump:.3,far:9},plate:{n:2,back:6},kin:{r:45,spd:1.6,atk:1.3}};
const N=ER.N={
 hopper:{n:'Hopper',hp:1,atk:1.1,spd:7,size:2.4,col:'#a6e86b',w:7,max:4,d:'Stands still, then leaps closer.'},
 buckler:{n:'Buckler',hp:1.25,atk:1,spd:6.5,size:2.8,col:'#8fd0ff',w:18,max:3,d:'Its plate stops two hits and grows back after a while. Keep up the fire.'},
 kindred:{n:'Kindred',hp:1.2,atk:1,spd:7,size:2.4,col:'#ff9ec4',w:34,max:4,d:'Comes in pairs. When one falls, the other becomes faster and hits harder.'}
};
for(const k in N)D.EN[k]={sides:4,cash:2,coin:2,no:1,nw:1,cap:.1,early:1,...N[k]};
ER.rate=(k,w)=>{const q=w-N[k].w;return q<0?0:K.p-(K.p-K.low)*Math.max(0,Math.min(1,(q-K.from)/(K.to-K.from)));};
const pick=(r,w)=>{let x=G.rnd();for(const k in N){const p=ER.rate(k,w);if(x<p){let n=0;for(const e of r.e)if(e.k===k&&!e.dead)n++;return n<N[k].max?k:null;}x-=p;}return null;};
const PT=new Map(),paid=T=>{let t=PT.get(T);if(!t)PT.set(T,t={...T,cash:T.cash*K.pay,coin:T.coin*K.pay});return t;};
const wrap=f=>(r,e,dt,b)=>{if(!e.pay){e.pay=1;e.T=paid(e.T);}f(r,e,dt,b);};
/* battle.js vraagt dit voor elke gewone vijand, ook onder wave 12 */
BT.early=(r,w)=>r.trial?null:pick(r,w);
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
const TT=new Map(),twin=T=>{let t=TT.get(T);if(!t)TT.set(T,t={...T,cash:0,coin:0,q:undefined});return t;};
for(const k in N)X.ACT[k]=wrap(X.ACT[k]);
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);const o=e.k==='kindred'&&e.kin;if(!o||o.dead||o.rage)return;o.rage=1;o.atk*=K.kin.atk;X.speed(o,(o.w0!==undefined?o.w0:o.sp)*K.kin.spd);X.fx({k:'phase',x:o.x,y:o.y,c:'#ff9ec4'});};}
if(typeof module!=='undefined'&&module.exports)module.exports=ER;
})(typeof window!=='undefined'?window:globalThis);
