/* VECTOR BASTION - het veld doet mee. Laden na battle.js en later-enemies.js. Alleen regels; tekenen staat in arena-draw.js.
   Elke tien waves krijgt het veld een vaste indeling. Twee dingen helpen de speler, drie helpen de vijand. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,BT=LK.BT,LE=LK.LE,X=BT.x,TAU=Math.PI*2,AR=LK.AR={on:false,fx:[]};   
/* from: eerste diepte (zie LE.depth); one, two, three: vanaf welke wave van een gevecht er zoveel op het veld staan */
AR.K={one:15,two:60,three:150,slow:.35,lane:.55,gate:.35,charge:10,blast:.25,cover:26};
const KIND=AR.KIND={
 static:{n:'Static Field',from:15,c:'#62c9f2',d:'Enemies move slower inside it.'},
 lane:{n:'Fast Lane',from:40,c:'#ffb347',d:'Enemies on the arrows move faster.'},
 core:{n:'Power Core',from:70,c:'#ffe27a',d:'Enemies destroyed near it charge it. When full, it blasts everything around it.'},
 cover:{n:'Cover',from:110,c:'#9fb0cc',d:'Protects enemies behind it from a few hits, until it breaks.'},
 gate:{n:'Portal',from:160,c:'#b48cff',d:'Some enemies step onto the battlefield here.'}
};
const NAMES=Object.keys(KIND),hash=(w,s)=>{const v=Math.sin(w*53.3+s*197.1)*43758.5453;return v-Math.floor(v);};
const adiff=(a,b)=>((a-b)%TAU+TAU*1.5)%TAU-Math.PI,near=(q,o,R)=>(o.x-q.x)**2+(o.y-q.y)**2<R*R;
const lfx=o=>{if(!G.fx)return;if(AR.fx.length>40)AR.fx.shift();AR.fx.push(o);};
/* f = plek als deel van het bereik, zodat alles meegroeit met Range */
AR.layout=(wave,tier,depth)=>{
  const z=Math.floor(wave/10)+tier*101,n=wave>=AR.K.three?3:wave>=AR.K.two?2:wave>=AR.K.one?1:0,l=NAMES.filter(k=>depth>=KIND[k].from),o=[],a0=hash(z,1)*TAU;
  for(let i=0;i<n&&l.length;i++){const k=l.splice(Math.floor(hash(z,i+2)*l.length),1)[0],a=a0+i*TAU/n+(hash(z,i+6)-.5)*.7;o.push({k,a,f:{static:.6,lane:.72,core:.5,cover:.62,gate:.8}[k]+(hash(z,i+9)-.5)*.1,q:0,hp:AR.K.cover,t:0,z});}
  return o;
};
function place(r,q){q.d=Math.max(26,r.s.range*q.f);q.c=Math.cos(q.a);q.s=Math.sin(q.a);q.x=q.c*q.d;q.y=q.s*q.d;}
AR.R={static:14,core:15,blast:30,lane:7,cover:.42};
const free=e=>!e.dead&&!X.frozen(e)&&!e.T.heavy&&!e.pk&&!e.fly&&!e.T.stop&&e.st!==1&&e.st!==2;
const shift=(e,d)=>{e.d=Math.max(12,e.d+d);X.turn(e,e.a);};
const ACT={
static(r,q,dt){for(const e of r.e)if(free(e)&&near(q,e,AR.R.static)&&e.d>14){shift(e,e.sp*AR.K.slow*dt*(e.T.boss?.5:1));e.inF=r.t+.1;}},
lane(r,q,dt){const R=r.s.range*1.2;for(const e of r.e){if(!free(e)||e.T.boss||e.d<r.s.range*.42||e.d>R)continue;const u=e.x*q.c+e.y*q.s,v=e.y*q.c-e.x*q.s;if(u>0&&Math.abs(v)<AR.R.lane){shift(e,-e.sp*AR.K.lane*dt);e.inF=r.t+.1;}}},
core(r,q){for(const e of LE.dead)if(e.d<150&&near(q,e,AR.R.core+6)&&q.q<AR.K.charge){q.q+=e.k==='swarm'?.34:1;lfx({k:'charge',x:e.x,y:e.y,x2:q.x,y2:q.y});}
  if(q.q<AR.K.charge)return;q.q=0;lfx({k:'blast',x:q.x,y:q.y,r:AR.R.blast});for(const e of r.e.slice())if(!e.dead&&near(q,e,AR.R.blast))G.hurt(r,e,e.max*(e.T.boss?.01:AR.K.blast),'dot');},
/* wie er net achter staat krijgt steeds een lading schild; elke lading kost een stuk van de muur */
cover(r,q,dt){if(q.hp<=0)return;for(const e of r.e){if(e.dead||e.T.boss||e.k==='swarm'||e.sh>=1||e.d<q.d||e.d>q.d+16||Math.abs(adiff(e.a,q.a))>AR.R.cover)continue;if(e.cvT>r.t)continue;e.cvT=r.t+.8;e.sh=1;q.hp--;if(q.hp<=0){lfx({k:'crumble',x:q.x,y:q.y,a:q.a});break;}}},
gate(r,q){for(const e of r.e)if(e.age<.6&&!e.gt){e.gt=1;if(e.T.boss||e.k==='swarm'||e.sub||e.gid||e.mate||e.d<q.d||G.rnd()>AR.K.gate)continue;e.d=q.d;X.turn(e,q.a+(G.rnd()-.5)*8/q.d);q.t=r.t+.5;lfx({k:'step',x:e.x,y:e.y});}}
};
{const f=G.step;G.step=function(r,dt){
  f(r,dt);if(!BT.on||!LE.on||!AR.on||r.over||r.trial||G.run!==r)return;
  const z=Math.floor(r.wave/10);
  if(!r.ar||r.ar.z!==z&&r.ar.w!==r.wave){const l=AR.layout(r.wave,r.tier,LE.depth(r));r.ar={z,w:r.wave,l};
    const s=G.S.btSeen||(G.S.btSeen={}),q=l.find(q=>!s['f_'+q.k]);
    /* hoogstens een nieuw ding per indeling, met uitleg; andere nieuwe wachten op een volgende */
    if(q){r.ar.l=l.filter(o=>o===q||s['f_'+o.k]);s['f_'+q.k]=1;X.note(KIND[q.k].n,KIND[q.k].d,KIND[q.k].c);}}
  for(const q of r.ar.l){place(r,q);ACT[q.k](r,q,dt);}
};}
if(typeof module!=='undefined'&&module.exports)module.exports=AR;
})(typeof window!=='undefined'?window:globalThis);
