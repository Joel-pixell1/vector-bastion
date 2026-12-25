/* VECTOR BASTION - Saboteur: een vijand die niet op de toren afgaat, maar op je turrets. Laden na turrets.js. Alleen regels; beeld in saboteur-draw.js.
   Hij draait naar de dichtstbijzijnde turret, zet zich ernaast en legt hem na een paar seconden stil. Versla je hem eerder, dan gebeurt er niets. Zonder turrets komt hij niet. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,X=BT.x,TR=LK.TR,TAU=Math.PI*2;
const K=TR.S={w:28,p:.045,low:.02,from:30,to:90,max:2,turn:1.1,hold:2.6,off:12,pay:1.5};      /* turn = radialen per seconde bij zijn draai, hold = seconden om te saboteren, off = seconden stil */
D.EN.saboteur={sides:4,no:1,nw:1,cap:.1,early:1,n:'Saboteur',hp:1.5,atk:1,spd:7.5,size:2.5,col:'#ff8f5a',cash:2*K.pay,coin:2*K.pay,w:K.w,d:'Heads for a turret and shuts it down for a while. Destroy it first.'};
const near=(r,e)=>{let b=-1,bd=9;if(!r.tu||!TR.on(r))return b;for(let i=0;i<r.tu.length;i++){const q=r.tu[i];if(!q||q.off>0)continue;const p=TR.at(r,i),v=Math.abs(((Math.atan2(p.y,p.x)-e.a)%TAU+TAU*1.5)%TAU-Math.PI);if(v<bd){bd=v;b=i;}}return b;};
TR.sabRate=w=>w<K.w?0:K.p-(K.p-K.low)*Math.max(0,Math.min(1,(w-K.w-K.from)/(K.to-K.from)));
{const f=BT.early;BT.early=(r,w)=>{if(!r.trial&&r.tu&&w>=K.w&&r.tu.some(q=>q&&!(q.off>0))&&TR.on(r)){if(G.rnd()<TR.sabRate(w)){let n=0;for(const e of r.e)if(e.k==='saboteur'&&!e.dead)n++;if(n<K.max)return 'saboteur';}}return f(r,w);};}
BT.api.ACT.saboteur=(r,e,dt)=>{
  if(e.st===3)return;                                          /* klaar: gewoon door naar de toren */
  if(e.st===0){if(e.d>r.s.range*1.1)return;e.st=1;e.v0=e.w0!==undefined?e.w0:e.sp;e.ti0=-1;}
  const q=e.ti0>=0&&r.tu&&r.tu[e.ti0];if(!q||q.off>0){e.ti0=near(r,e);if(e.ti0<0){e.st=3;X.speed(e,e.v0);return;}if(e.st===2){e.st=1;X.speed(e,e.v0);}}
  const p=TR.at(r,e.ti0),pa=Math.atan2(p.y,p.x),pd=Math.hypot(p.x,p.y)+4,u=((pa-e.a)%TAU+TAU*1.5)%TAU-Math.PI;
  if(e.fz>0)return;
  if(Math.abs(u)>.01)X.turn(e,e.a+Math.sign(u)*Math.min(Math.abs(u),K.turn*dt*(e.sl>0?.6:1)*Math.min(1,18/Math.max(8,e.d))));
  if(e.st===1){if(e.d<=pd+.5){if(Math.abs(u)<.06){e.st=2;e.q=K.hold;}X.speed(e,0);}return;}
  X.speed(e,0);e.q-=dt;if(e.q>0)return;
  r.tu[e.ti0].off=K.off;r.tu[e.ti0].on=0;LK.OP.x.fx({k:'tbuild',x:p.x,y:p.y,c:'#ff8f5a'});e.st=3;X.speed(e,e.v0);};
/* een stilgelegde turret doet niets en komt vanzelf terug */
{const f=G.step;G.step=function(r,dt){if(r.tu&&!r.over)for(const q of r.tu)if(q&&q.off>0){q.off=Math.max(0,q.off-dt);q.cd=Math.max(q.cd||0,dt*2);}f(r,dt);};}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
