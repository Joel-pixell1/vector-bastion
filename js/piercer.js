/* VECTOR BASTION - de turret Piercer, vanaf level 9: een schot dat dwars door een hele rij vijanden gaat. Laden na bumpers.js. Alleen regels; beeld in piercer-draw.js.
   Hij kiest zelf de richting waarin hij de meeste vijanden raakt en wacht tot er iemand binnen zijn bereik is. Vormen vanaf level 16: Crossfire schiet ook naar achteren, Impact Shot wordt sterker met elke vijand waar hij doorheen gaat. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,TR=LK.TR,{fx}=OP.x;
const K=TR.K.pier={part:.042,rate:.42,grow:.55,wide:1.7,long:.85,reach:[.55,.6,.65],aim:14};      /* part = van de schade per seconde van de toren, per geraakte vijand; grow = erbij per level; wide = halve breedte van het schot; long = lengte als deel van het bereik; aim = zoveel richtingen vergelijkt hij hooguit */
TR.F.pier1={back:1};TR.F.pier2={more:.3,max:2.5};
TR.KIND.pier={id:'pier',n:'Piercer',c:'#ff7a6b',lv:9,d:'Fires straight through a whole row of enemies.'};
TR.FORM.pier=[{n:'Crossfire',d:'Also fires backward'},{n:'Impact Shot',d:'Stronger per enemy it passes'}];
{const f=G.opens;G.opens=l=>{const o=f(l),k=TR.KIND.pier;if(k.lv===l)o.push({n:'New turret: '+k.n,d:k.d,i:'uw'});return o;};}
const ok=e=>!e.dead&&!(e.gh>0)&&!(e.po>0);
/* wie er op de lijn van p in richting (c,s) staat, van dichtbij naar ver */
const row=(r,p,c,s,L)=>{const l=[];for(const e of r.e){if(!ok(e)||e.d>r.s.range*1.05||e.late&&e!==r.tgt)continue;const x=e.x-p.x,y=e.y-p.y,u=x*c+y*s;if(u>0&&u<L+e.sz&&Math.abs(x*s-y*c)<K.wide+e.sz*.6)l.push([u,e]);}return l.sort((a,b)=>a[0]-b[0]).map(q=>q[1]);};
TR.ACT.pier=(r,q,p,R)=>{const L=r.s.range*K.long,c=[];for(const e of r.e){if(!ok(e)||e.d>r.s.range||e.late&&e!==r.tgt)continue;const v=(e.x-p.x)**2+(e.y-p.y)**2;if(v<R*R)c.push([e===r.tgt?-1:v,e]);}
  if(!c.length){q.cd=.2;return;}c.sort((a,b)=>a[0]-b[0]);let b=null,bn=0,bl=null,bb=null;
  for(const [v,e] of c.slice(0,K.aim)){const a=Math.atan2(e.y-p.y,e.x-p.x),C=Math.cos(a),S=Math.sin(a),l=row(r,p,C,S,L),k=q.fo===1?row(r,p,-C,-S,L):null,n=l.length+(k?k.length:0)+(v<0?1.5:0);if(n>bn){bn=n;b=a;bl=l;bb=k;}}
  if(b===null){q.cd=.2;return;}q.cd=1/K.rate;q.got=1;q.f=b;const d=TR.base(r)*K.part*(TR.G&&OP.is(r,'m','garrison')?TR.G.gun:1)*(1+(q.l-1)*K.grow)/K.rate;
  for(const [l,m] of [[bl,1],[bb,-1]]){if(!l)continue;fx({k:'tpier',x:p.x,y:p.y,a:m>0?b:b+Math.PI,L});let i=0;for(const e of l){if(!e.dead)G.hurt(r,e,d*(q.fo===2?Math.min(TR.F.pier2.max,1+TR.F.pier2.more*i):1),'twr');i++;if(r.over)return;}}};
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
