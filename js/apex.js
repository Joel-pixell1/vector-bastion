/* VECTOR BASTION - vier vijanden voor diep in het spel. Laden na tower-forms.js. Alleen regels; beeld in apex-draw.js.
   at = diepte (LE.depth: wave + 130 per hogere tier) waarop hij voor het eerst mag komen. Een enkele tegelijk en ruim na elkaar, zodat elk zijn eigen moment heeft.
   Ze staan los van de lijst in later-enemies.js: die lijst bepaalt de rangen, en daar hangt opgeslagen voortgang aan. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,LE=LK.LE,X=BT.x,{fx}=LK.OP.x,AX=LK.AX={};
const K=AX.K={w:40,p:.05,full:60,
  tunnel:{from:.92,to:.36,v:15},rewind:{t:3,rest:4,r:26,n:14},exec:{more:2.5}};
const N=AX.N={
 lodestar:{n:'Lodestar',at:220,hp:7,atk:1.2,spd:5,size:3.2,col:'#ffd98a',max:1,d:'Draws the fire of your tower to itself. Click another enemy to choose your own target.'},
 tunneler:{n:'Tunneler',at:310,hp:4.2,atk:2.6,spd:8,size:2.9,col:'#c9a27a',max:2,d:'Digs in at the edge of your range and comes up close to the tower. Nothing can hit it under the ground.'},
 rewinder:{n:'Rewinder',at:410,hp:5.5,atk:1.3,spd:6,size:3,col:'#8fb8ff',max:1,d:'Turns back time: enemies around it regain the health they had three seconds ago.'},
 executioner:{n:'Executioner',at:520,hp:7.5,atk:2.2,spd:6.5,size:3.6,col:'#ff4d6a',max:1,d:'The less health your tower has, the harder it hits.'}
};
for(const k in N)D.EN[k]={sides:4,cash:2,coin:3,no:1,nw:1,w:Infinity,cap:.12,apex:1,...N[k]};
{const f=BT.listed;if(f)BT.listed=(k,r)=>D.EN[k].apex?!!(G.S.foe&&k in G.S.foe):f(k,r);}
AX.open=(k,r)=>r.wave>=K.w&&LE.depth(r)>=N[k].at;
/* pas op volle kans als hij een tijdje meedraait */
{const f=BT.choose;BT.choose=(r,w)=>{if(!r.trial&&r.wave>=K.w){const d=LE.depth(r);for(const k in N){const q=d-N[k].at;if(q<0)break;if(G.rnd()<K.p*Math.min(1,.4+.6*q/K.full)){let n=0;for(const e of r.e)if(e.k===k&&!e.dead)n++;if(n<N[k].max)return k;}}}return f(r,w);};}
const near=(e,o,R)=>(o.x-e.x)**2+(o.y-e.y)**2<R*R;
Object.assign(X.ACT,{
/* alleen als de speler zelf niets heeft aangeklikt */
lodestar(r,e){if(e.d>r.s.range||e.gh>0)return;e.on=1;if(!r.tgt||r.tgt.dead)r.tgt=e;},
tunneler(r,e,dt){const c=K.tunnel,R=r.s.range;
  if(e.st===0){if(e.d>R*c.from||X.frozen(e))return;e.st=1;e.gh=1;e.dug=1;e.x0=e.x;e.y0=e.y;e.v0=e.w0!==undefined?e.w0:e.sp;X.speed(e,0);fx({k:'dig',x:e.x,y:e.y});return;}
  if(e.st===1){e.gh=1;e.cd=1;e.d-=c.v*dt;X.turn(e,e.a);if(e.d<=Math.max(18,R*c.to)){e.st=3;e.gh=0;e.dug=0;X.speed(e,e.v0);fx({k:'dig',x:e.x,y:e.y});}}},
rewinder(r,e,dt){const c=K.rewind;if(e.d>r.s.range*1.05)return;e.q+=dt;
  if(e.st!==5){if(e.q<c.rest)return;e.q=0;e.st=5;e.mem=[];for(const o of r.e){if(o===e||o.dead||o.T.boss||o.evt||o.k==='swarm'||!near(e,o,c.r))continue;e.mem.push([o,o.hp]);if(e.mem.length>=c.n)break;}return;}
  if(e.q<c.t)return;e.q=0;e.st=3;let n=0;for(const [o,h] of e.mem)if(!o.dead&&o.hp<h){o.hp=h;n++;fx({k:'back',x:e.x,y:e.y,x2:o.x,y2:o.y});}e.mem=null;if(n)fx({k:'turn',x:e.x,y:e.y,r:c.r});},
executioner(r,e){if(e.a0===undefined)e.a0=e.atk;e.rage=1-Math.max(0,Math.min(1,r.hp/r.s.hp));e.atk=e.a0*(1+K.exec.more*e.rage);}
});
if(typeof module!=='undefined'&&module.exports)module.exports=AX;
})(typeof window!=='undefined'?window:globalThis);
