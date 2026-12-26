/* VECTOR BASTION - drie vijanden voor de gaten rond wave 40, 108 en 145. Laden na grapnel.js. Alleen regels; beeld in scavenger-draw.js.
   Scavenger  raapt op wat er vlak bij hem vernietigd wordt en groeit ervan. Wie hem opruimt krijgt alles terug.
   Sweeper    blijft op afstand en zwaait een straal heen en weer over de toren.
   Splicer    voegt twee gewone vijanden samen tot een grotere. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,ER=LK.ER,X=LK.BT.x,{fx}=LK.OP.x,SC=LK.SC={};
const K=SC.K={scav:{r:26,max:6,hp:.22,atk:.07,sz:.07,cash:.7,coin:.45},sweep:{at:.82,swing:.62,t:5.2,atk:.85,cap:.03,move:.05},splice:{every:5,t:1.1,r:34,max:1.9,atk:1.6,sz:1.32}};
/* scav: per opgeraapt stuk; sweep: swing = hoek opzij, t = seconden heen en terug; splice: max = zoveel leven houdt de grotere van de twee samen */
const N={
 scavenger:{n:'Scavenger',hp:1.9,atk:1,spd:5.5,size:2.5,col:'#d6b26a',w:40,max:2,d:'Collects enemies destroyed near it and grows. Destroy it to get everything back.'},
 sweeper:{n:'Sweeper',hp:2.1,atk:1,spd:7,size:2.8,col:'#ff7fb0',w:108,max:2,d:'Keeps its distance and swings a beam across your tower.'},
 splicer:{n:'Splicer',hp:1.9,atk:1,spd:5.5,size:2.7,col:'#7fe6d8',w:145,max:2,d:'Joins two enemies into one larger enemy. Destroy it first.'}};
for(const k in N){D.EN[k]={sides:4,cash:2,coin:2,no:1,nw:1,cap:.1,early:1,...N[k]};ER.N[k]=N[k];}
const plain=o=>!o.dead&&!(o.gh>0)&&!(o.po>0)&&(o.k==='basic'||o.k==='fast'||o.k==='tank'||o.k==='ranged')&&!o.evt&&!o.fo&&!o.gid&&!(o.fz>0)&&!o.fus&&!o.elt;
SC.plain=plain;
Object.assign(X.ACT,{
scavenger(r,e){if(e.st===0){e.st=5;e.got=0;}},
sweeper(r,e,dt){const c=K.sweep,to=r.s.range*c.at;if(e.st===0){if(e.d>to)return;e.st=5;e.q=0;e.sd=G.rnd()<.5?-1:1;X.speed(e,0);}
  e.cd=9;const a0=Math.sin(e.q/c.t*Math.PI*2);e.q+=dt*(e.sl>0?.6:1);const a1=Math.sin(e.q/c.t*Math.PI*2);e.bm=a1*c.swing;X.turn(e,e.a+e.sd*c.move*dt);
  if(a0*a1<0){X.shotAt(r,e,e.a,6,c.atk,c.cap);fx({k:'swhit',a:e.a});}},
splicer(r,e,dt){const c=K.splice;if(e.st===0){e.st=5;e.q=c.every*.5;}
  if(e.jo){const [a,b]=e.jo;e.jt+=dt;if(!plain(a)||!plain(b)){e.jo=null;e.q=c.every;return;}
    const x=(a.x+b.x)/2,y=(a.y+b.y)/2,k=Math.min(1,dt*3);for(const o of e.jo){const u=o.x+(x-o.x)*k,v=o.y+(y-o.y)*k;o.d=Math.max(12,Math.hypot(u,v));X.turn(o,Math.atan2(v,u));}
    if(e.jt<c.t)return;const m=a.max>=b.max?a:b,s=m===a?b:a,h=m.max*c.max,q=(a.hp+b.hp)/(a.max+b.max);m.max=h;m.hp=h*q;m.atk*=c.atk;m.sz*=c.sz;m.fus=1;m.T={...m.T,cash:(m.T.cash||0)+(s.T.cash||0),coin:(m.T.coin||0)+(s.T.coin||0)};s.dead=s.done=true;fx({k:'spl',x:m.x,y:m.y});e.jo=null;e.q=c.every;return;}
  if(e.d>r.s.range*1.1)return;e.q-=dt;if(e.q>0)return;e.q=.5;const l=r.e.filter(o=>o!==e&&plain(o)&&o.d<r.s.range*1.1&&(o.x-e.x)**2+(o.y-e.y)**2<c.r*c.r);let b=null,bd=1e9;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const w=(l[i].x-l[j].x)**2+(l[i].y-l[j].y)**2;if(w<bd){bd=w;b=[l[i],l[j]];}}
  if(b){e.jo=b;e.jt=0;}}
});
for(const k in N)X.ACT[k]=ER.wrap(X.ACT[k]);
const PT={};
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(e.T.boss||e.evt||e.k==='scavenger'||r.over)return;const c=K.scav;let b=null,bd=c.r*c.r;for(const o of r.e){if(o.k!=='scavenger'||o.dead||o.gh>0||!(o.got<c.max))continue;const w=(o.x-e.x)**2+(o.y-e.y)**2;if(w<bd){bd=w;b=o;}}
  if(!b)return;if(!b.b0)b.b0=[b.max,b.atk,b.sz,b.T];const [h,a,s,T]=b.b0,n=++b.got;b.max+=h*c.hp;b.hp+=h*c.hp;b.atk=a*(1+c.atk*n);b.sz=s*(1+c.sz*n);const id=n+'|'+T.cash;b.T=PT[id]||(PT[id]={...T,cash:T.cash+c.cash*n,coin:T.coin+c.coin*n});fx({k:'scav',x:e.x,y:e.y,x2:b.x,y2:b.y});};}
if(typeof module!=='undefined'&&module.exports)module.exports=SC;
})(typeof window!=='undefined'?window:globalThis);
