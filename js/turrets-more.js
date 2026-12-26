/* VECTOR BASTION - drie extra soorten turrets: Mender (level 10), Arc (13) en Amplifier (18). Laden na serpent.js. Alleen regels; beeld in turrets-more-draw.js.
   Mender repareert de toren zolang er geen vijand vlak bij hem staat, Arc raakt meer vijanden tegelijk, Amplifier laat vijanden om zich heen meer schade nemen. Niets hiervan stapelt met een tweede op dezelfde plek. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,TR=LK.TR,{fx,near}=OP.x;
Object.assign(TR.K,{
 mend:{part:[.003,.005,.007,.009,.011],reach:.15},                       /* part = deel van het leven per seconde */
 arc:{part:.026,rate:.9,hits:2,jump:.24,reach:[.4,.44,.48]},              /* part = van de schade per seconde van de toren, per geraakte vijand; hits + level = aantal */
 amp:{more:[.1,.15,.2,.24,.28],boss:.5,every:.3,reach:[.26,.3,.34]}});
const K=TR.K,NEW={
 mend:{id:'mend',n:'Mender',c:'#8dffb8',lv:10,d:'Repairs your tower while no enemy is close to it.'},
 arc:{id:'arc',n:'Arc',c:'#ff8fd0',lv:13,d:'Its lightning jumps between enemies near it.'},
 amp:{id:'amp',n:'Amplifier',c:'#ffb36b',lv:18,d:'Enemies near it take more damage from everything.'}};
Object.assign(TR.KIND,NEW);
/* welke soorten je nu kunt bouwen. In Attrition repareert de toren niet, dus daar ook geen Mender */
TR.can=(r,k)=>!!TR.KIND[k]&&G.S.lv>=(TR.KIND[k].lv||0)&&!(k==='mend'&&OP.is(r,'m','attrition'));
{const f=TR.build;TR.build=(r,i,k)=>(r&&r.tu&&r.tu[i])||TR.can(r,k)?f(r,i,k):false;}
{const f=G.opens;G.opens=l=>{const o=f(l);for(const k in NEW)if(NEW[k].lv===l)o.push({n:'New turret: '+NEW[k].n,d:NEW[k].d,i:'uw'});return o;};}
const val=(a,q)=>a[Math.min(q.l,a.length)-1],ok=e=>!e.dead&&!(e.gh>0)&&!(e.po>0);
TR.ACT={
 mend(r,q,p,R,dt){let hot=0;for(const e of r.e)if(ok(e)&&near(p,e,R+e.sz)){hot=1;break;}q.hot=hot;if(hot||r.hp>=r.s.hp||r.hp<=0)return;r.hp=Math.min(r.s.hp,r.hp+r.s.hp*val(K.mend.part,q)*dt);q.on=1;},
 arc(r,q,p,R){const l=[],J=r.s.range*K.arc.jump,n=K.arc.hits+q.l+(q.fo===1?TR.F.arc1.hits:0);let o=p,D=R;while(l.length<n){let b=null,bd=D*D;for(const e of r.e){if(!ok(e)||e.d>r.s.range||l.includes(e)||e.late&&e!==r.tgt)continue;const v=(e.x-o.x)**2+(e.y-o.y)**2;if(v<bd){bd=v;b=e;}}if(!b)break;l.push(b);o=b;D=J;}
  if(!l.length){q.cd=.2;return;}q.cd=1/K.arc.rate;q.got=1;fx({k:'tarc',l:[p.x,p.y,...l.flatMap(e=>[e.x,e.y])]});const d=TR.base(r)*K.arc.part*(TR.G&&OP.is(r,'m','garrison')?TR.G.gun:1)*(1+(q.l-1)*.5)/K.arc.rate;for(const e of l){if(!e.dead)G.hurt(r,e,d*(q.fo===2&&e===l[l.length-1]?TR.F.arc2.last:1),'twr');if(r.over)return;}},
 amp(r,q,p,R){q.cd=K.amp.every;const v=val(K.amp.more,q);let n=0;for(const e of r.e)if(ok(e)&&near(p,e,R+e.sz*.5)){n++;const m=v*(e.T.boss?q.fo===2?TR.F.amp2.boss:K.amp.boss:1);if(!(e.tuT>r.t)||m>=e.tuV)e.tuV=m;e.tuT=r.t+K.amp.every+.1;}q.on=n?1:0;}};
{const f=OP.mul;OP.mul=(r,e)=>f(r,e)*(e.tuT>r.t?1+e.tuV:1);}
if(typeof module!=='undefined'&&module.exports)module.exports=TR;
})(typeof window!=='undefined'?window:globalThis);
