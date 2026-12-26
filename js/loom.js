/* VECTOR BASTION - speciale toren Loom: verbindt vijanden met draden en laat ze elkaars schade voelen. Laden na duelist.js. Alleen regels; beeld in loom-draw.js.
   Hooguit n vijanden zitten in het web. Wat een van hen aan leven verliest, door wat dan ook, verliezen de anderen voor een deel ook. Dat wordt per stap aan hun leven gemeten, want de gewone schoten lopen niet via G.hurt. Gedeelde schade wordt niet nog eens gedeeld.
   Stand: r.op.lo = {l: [vijanden], t}. Elke verbonden vijand heeft e.lm = {h: leven na de vorige stap}. Gaat niet mee in de opslag: het web is er zo weer. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,{fx}=OP.x;
const K=OP.TW.loom={gun:.7,n:6,share:.16,every:.45,boss:.2,week:LK.PC.K.week+1,
  wide:{n:10,share:.12},snare:{share:.1,slow:.35}};      /* n = plaatsen in het web; share = deel dat ieder ander voelt; boss = een boss voelt daar zoveel van */
const f=r=>r.op.f|0,num=K.num=r=>f(r)===1?K.wide.n:K.n,part=r=>f(r)===1?K.wide.share:f(r)===2?K.snare.share:K.share;
const ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&!e.evt&&!e.late&&e.d<=r.s.range;
OP.T.loom={id:'loom',n:'Loom',marks:6,c:'#c9a8ff',wk:K.week,d:'Fires a little slower, but connects up to 6 enemies with threads. When one loses health, the others lose part of it too.',s:'Links enemies together',
 step(r,dt){const o=r.op,w=o.lo||(o.lo={l:[],t:0});r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*(K.gun-1);
  /* verlies sinds de vorige stap, ook van wie net gesneuveld is */
  const loss=w.l.map(e=>Math.max(0,e.lm.h-Math.max(0,e.dead?0:e.hp)));let sum=0;for(const v of loss)sum+=v;
  if(sum>0&&w.l.length>1){const p=part(r);let sent=0;w.l.forEach((e,i)=>{if(e.dead||r.over)return;const d=(sum-loss[i])*p*(e.T.boss?K.boss:1);if(d>0){sent=1;G.hurt(r,e,d,'twr');}});if(r.over)return;
   if(sent&&!(w.p>0)){w.p=.3;let b=0;loss.forEach((v,i)=>{if(v>loss[b])b=i;});fx({k:'lopulse',x:w.l[b].x,y:w.l[b].y});}}
  w.p=Math.max(0,(w.p||0)-dt);
  w.l=w.l.filter(e=>{if(ok(r,e)||e.d<=r.s.range*1.06&&!e.dead&&!(e.gh>0))return true;e.lm=null;return false;});
  w.t-=dt;if(w.t<=0&&w.l.length<num(r)){let b=null,m=1e9;for(const e of r.e){if(e.lm||!ok(r,e))continue;const v=e===r.tgt?-1:e.T.boss?0:e.d;if(v<m){m=v;b=e;}}if(b){b.lm={h:b.hp};w.l.push(b);w.t=w.l.length<3?.12:K.every;fx({k:'lolink',x:b.x,y:b.y});}}
  for(const e of w.l){e.lm.h=Math.max(0,e.hp);if(f(r)===2&&!e.T.boss)LK.WP.lib.slow(r,e,K.snare.slow);}}};
OP.FORM.loom=[{n:'Wide Web',d:'Connects up to 10 enemies, each feels a smaller part of the damage.'},{n:'Snare Web',d:'Connected enemies are slower, but share less damage.'}];
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
