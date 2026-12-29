/* VECTOR BASTION - bijzondere waves voor de eerste gevechten: Ring (4), Helix (6) en Tetra (11). Laden na tetra.js. Alleen regels; beeld in special-waves-early-draw.js.
   special-waves.js begint pas bij wave 12, en wie net begint komt vaak niet verder. Hoogstens twee per gevecht voor wave 12, vast per gevecht. Vanaf wave 12 doen ze niet mee.
   Ring: steeds acht vijanden wachten buiten het bereik tot de kring rond is en komen dan samen. Helix: ze komen een voor een in een lange bocht. Tetra: blokken in alle vormen. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,BT=LK.BT,X=BT.x,EV=LK.EV,SV=LK.SV,N=SV.N,TAU=Math.PI*2;
const K=SV.K3={slot:[[4,7],[8,11]],p:[.85,.6],ring:{n:8,at:1.14,wait:5,turn:.12},helix:{step:.17}};      /* slot = waves waar er een mag vallen (6 is van de Champions), p = kans per slot; ring: at = wachtplek als deel van het bereik, wait = hooguit zo lang; helix: step = hoek tussen twee vijanden */
const roads=r=>r.op&&(r.op.a==='cross'||r.op.a==='rail'||r.op.a==='storm'),EARLY=['ring','helix','tetra'];
N.ring={w:4,n:'Ring Wave',c:'#8fd8ff',d:'Enemies form a circle, then close in together.',hp:1,atk:1,sp:1.1,sz:1,pay:1,not:roads,early:1,
 on(r,e){if(e.k==='tetra')return;const L=r.rgs||(r.rgs=[]);let g=L[L.length-1];if(!g||g.go||g.l.length>=K.ring.n)L.push(g={l:[],t:0,a:G.rnd()*TAU});e.rg=g;e.ri=g.l.length;g.l.push(e);e.rv=e.w0!==undefined?e.w0:e.sp;}};
N.helix={w:6,n:'Helix Wave',c:'#9df0b4',d:'Enemies arrive one by one in a long curve.',hp:1,atk:1,sp:1.05,sz:1,pay:1,not:roads,early:1,
 on(r,e,s){if(e.k==='tetra')return;if(s.dir===undefined){s.dir=G.rnd()<.5?-1:1;s.a0=e.a;s.hn=0;}X.turn(e,s.a0+s.dir*K.helix.step*s.hn++);}};
N.tetra={w:11,n:'Tetra Wave',c:'#b59cff',d:'Blocks in every shape.',hp:1,atk:1,sp:1,sz:1,pay:1,early:1,mix:[['basic',9],['tetra',6]]};
const hash=(a,b)=>{const v=Math.sin(a*63.1+b*29.7)*43758.5453;return v-Math.floor(v);};
{const f=SV.of;SV.of=(r,w=r.wave)=>{
  if(r.trial||w>=12||r.tier>1){const l=EARLY.map(k=>[k,N[k]]);for(const [k] of l)delete N[k];try{return f(r,w);}finally{for(const [k,q] of l)N[k]=q;}}
  const z=EV.salt(r)%97,i=K.slot.findIndex(s=>s.includes(w));if(i<0)return null;
  /* valt de gekozen wave samen met een zwerm, dan de andere van dit slot */
  const good=v=>{const p=BT.plan(v,r.tier);return !p.boss&&!p.swarm;},s=hash(i+1,z)<.5?K.slot[i]:K.slot[i].slice().reverse();if(w!==s.find(good))return null;
  const l=EARLY.filter(k=>w>=N[k].w&&((G.S.btSeen||{})['sv_'+k]||!LK.IN||LK.IN.may())&&!(N[k].not&&N[k].not(r)));if(!l.length)return null;
  const z0=G.S.btSeen||{},n=l.find(k=>!z0['sv_'+k]);if(n)return n;if(hash(i+5,z)>K.p[i])return null;return l[(i+Math.floor(z))%l.length];};}
{const f=G.step;G.step=function(r,dt){f(r,dt);if(r.over||!r.rgs||!r.rgs.length)return;      /* los van r.sv, want een kring kan nog dichtgaan als de volgende wave al begint */
  for(const g of r.rgs){const to=r.s.range*K.ring.at;g.t+=dt;g.a+=K.ring.turn*dt;const l=g.l.filter(e=>!e.dead);let ready=l.length>0;
    for(const e of l){if(e.fz>0)continue;const a=g.a+e.ri/K.ring.n*TAU,q=((a-e.a)%TAU+TAU*1.5)%TAU-Math.PI,m=2.4*dt;X.turn(e,e.a+Math.max(-m,Math.min(m,q)));if(Math.abs(q)>.1||e.d>to+3)ready=false;if(e.d<=to){e.d=to;X.turn(e,e.a);X.speed(e,0);}}
    if(ready&&(g.l.length>=K.ring.n||r.left<=0)||g.t>K.ring.wait*2.2){g.go=1;for(const e of l)X.speed(e,e.rv);if(l.length>3&&G.fx)G.fx('special',{k:'ring',R:to});}}r.rgs=r.rgs.filter(g=>!g.go);};}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
