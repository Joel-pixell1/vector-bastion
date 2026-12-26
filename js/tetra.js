/* VECTOR BASTION - drie vijanden voor de eerste gevechten, want voor wave 16 kwam er bijna alleen de gewone soort. Laden na excavation.js. Alleen regels; beeld in tetra-draw.js.
   Weaver  zigzagt naar de toren.
   Stack   drie lagen: elke laag die breekt maakt hem kleiner en sneller.
   Tetra   vier blokken aan elkaar, elke keer in een andere vorm. Valt er een, dan laten de andere los. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,ER=LK.ER,X=LK.BT.x,{fx}=LK.OP.x,TE=LK.TE={},TAU=Math.PI*2;
const K=TE.K={weave:{amp:.42,t:1.9,stop:20},stack:{n:3,sz:.78,spd:1.35},tet:{hp:.4,atk:.42,gap:2.05,turn:2.6,go:.5,loose:1.25,fan:.5,near:19}};
/* weave: amp = hoek opzij, t = seconden per slag; tet: gap = afstand in halve maten, turn = om de zoveel seconden een kwartslag, fan = hoek waarmee ze uit elkaar gaan */
const N={
 weaver:{n:'Weaver',hp:.95,atk:1,spd:8,size:2.3,col:'#7fd8ff',w:3,max:4,d:'Zigzags toward your tower.'},
 stack:{n:'Stack',hp:1.7,atk:1.1,spd:5,size:3,col:'#ffa36e',w:8,max:3,d:'Three layers. It gets smaller and faster with every layer it loses.'},
 tetra:{n:'Tetra',hp:1,atk:1,spd:5.8,size:1.75,col:'#b59cff',w:10,max:8,d:'Four blocks locked together, in a new shape each time. They split up when one falls.'}};
for(const k in N){D.EN[k]={sides:4,cash:2,coin:2,no:1,nw:1,cap:.1,early:1,...N[k]};ER.N[k]=N[k];}
TE.SHAPE=[[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[2,0],[2,1]],[[0,0],[1,0],[1,1],[2,1]]].map(l=>{const m=[0,1].map(i=>l.reduce((a,q)=>a+q[i],0)/4);return l.map(q=>[q[0]-m[0],q[1]-m[1]]);});
const tri=q=>{q=((q%1)+1)%1;return q<.25?q*4:q<.75?2-q*4:q*4-4;};
const loose=(r,g)=>{if(g.br)return;g.br=1;for(const o of g.l){if(o.dead)continue;o.st=5;o.fn=K.tet.fan*(o.u[0]===0?(G.rnd()<.5?-1:1)*.5:Math.sign(Math.sin(o.a-g.a)||1));X.speed(o,o.v0*K.tet.loose);}fx({k:'tet',x:Math.cos(g.a)*g.d,y:Math.sin(g.a)*g.d});};
Object.assign(X.ACT,{
weaver(r,e,dt){const c=K.weave;if(e.st===0){e.st=5;e.q=G.rnd();}if(e.d<c.stop||e.d>r.s.range*1.25)return;const a=tri(e.q);e.q+=dt/c.t*(e.sl>0?.6:1);X.turn(e,e.a+(tri(e.q)-a)*c.amp*Math.min(1,(e.d-c.stop)/12));},
stack(r,e){const c=K.stack;if(e.st===0){e.st=5;e.ly=c.n;e.z0=e.sz;}const n=Math.max(1,Math.ceil(e.hp/e.max*c.n-1e-9));while(e.ly>n){e.ly--;e.sz*=c.sz;X.speed(e,(e.w0!==undefined?e.w0:e.sp)*c.spd);fx({k:'layer',x:e.x,y:e.y,s:e.sz/c.sz,a:e.a});}},
tetra(r,e,dt,b){const c=K.tet;
  if(e.st===5){if(e.fn){const s=Math.sign(e.fn)*Math.min(Math.abs(e.fn),dt*.7);e.fn-=s;if(e.d>c.near)X.turn(e,e.a+s);}return;}
  if(!e.gr){const s=TE.SHAPE[Math.floor(G.rnd()*TE.SHAPE.length)],g=e.gr={l:[e],a:e.a,d:e.d+4,rt:Math.floor(G.rnd()*4),q:c.turn};e.hp=e.max=e.max*c.hp;e.atk*=c.atk;e.v0=e.w0!==undefined?e.w0:e.sp;
    for(let i=1;i<4;i++){const o=X.add(r,b,'tetra',e.a,e.d,1);if(!o)break;o.T=mate(e.T);o.pay=1;o.hp=o.max=e.max;o.atk=e.atk;o.cap=e.cap;o.elc=1;o.q=0;o.gr=g;o.v0=e.v0;g.l.push(o);}
    g.l.forEach((o,i)=>{o.u=s[i];o.st=1;X.speed(o,0);});}
  const g=e.gr;if(g.br){e.st=5;return;}if(g.l.some(o=>o.dead)||g.l.length<4){loose(r,g);return;}if(g.l[0]!==e)return;
  g.d-=e.v0*dt*(g.l.some(o=>o.sl>0)?.6:1);g.q-=dt;if(g.q<=0){g.q=c.turn;g.rt++;}
  const m=Math.max(0,1-(c.turn-g.q)/c.go),f=g.a+(g.rt-m*m)*TAU/4,C=Math.cos(f),S=Math.sin(f),s=e.sz*c.gap,x0=Math.cos(g.a)*g.d,y0=Math.sin(g.a)*g.d;let near=1e9;
  for(const o of g.l){const x=x0+(o.u[0]*C-o.u[1]*S)*s,y=y0+(o.u[0]*S+o.u[1]*C)*s;o.d=Math.max(12,Math.hypot(x,y));X.turn(o,Math.atan2(y,x));o.face=f;near=Math.min(near,o.d);}
  if(near<c.near)loose(r,g);}
});
/* de andere drie geven niets: de beloning zit in het eerste blok */
const MT=new Map(),mate=T=>{let t=MT.get(T);if(!t)MT.set(T,t={...T,cash:0,coin:0,q:undefined});return t;};
for(const k in N)X.ACT[k]=ER.wrap(X.ACT[k]);
if(typeof module!=='undefined'&&module.exports)module.exports=TE;
})(typeof window!=='undefined'?window:globalThis);
