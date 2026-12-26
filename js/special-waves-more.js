/* VECTOR BASTION - drie bijzondere waves erbij: Spiral (17), Echo (27) en Magnetic (38). Laden na openings.js en special-waves.js. Alleen regels; beeld in special-waves-more-draw.js.
   Spiral: iedereen draait dezelfde kant op om de toren terwijl hij nadert. Echo: wie valt, komt een keer zwakker terug op dezelfde plek. Magnetic: steeds vier vijanden trekken naar elkaar toe, dus alles wat een gebied raakt telt zwaar. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,X=BT.x,SV=LK.SV,N=SV.N,TAU=Math.PI*2;
const K=SV.K2={turn:7.5,echo:{hp:.4,atk:.6,wait:.7},group:4,gap:.055,pull:.9};      /* turn = meter per seconde langs de cirkel; echo.wait = zo lang ongrijpbaar; group = per groepje; pull = radialen per seconde */
const roads=r=>r.op&&(r.op.a==='cross'||r.op.a==='rail'||r.op.a==='storm');       /* daar heeft iedereen al een eigen baan */
N.spiral={w:17,n:'Spiral Wave',c:'#8fe3c8',d:'Enemies circle your tower while they close in.',hp:1,atk:1,sp:1.05,sz:1,pay:1,not:roads,on(r,e,s){if(s.dir===undefined)s.dir=G.rnd()<.5?-1:1;}};
N.echo={w:27,n:'Echo Wave',c:'#a9b8ff',d:'Every enemy returns once as a weaker echo.',hp:.8,atk:1,sp:1,sz:1,pay:1.1};
N.magnetic={w:38,n:'Magnetic Wave',c:'#ff9ad5',d:'Enemies pull together in tight groups. Hit them all at once.',hp:1.35,atk:1,sp:1,sz:1,pay:1.2,not:roads,
 on(r,e,s){s.g=s.g||[];let g=s.g[s.g.length-1];if(!g||g.length>=K.group||Math.abs(g[0].d-e.d)>45)s.g.push(g=[]);g.push(e);e.mg=g;e.mi=g.length-1;}};
{const f=SV.of;SV.of=(r,w)=>{const k=f(r,w);return k&&N[k].not&&N[k].not(r)?null:k;};}
/* alleen soorten zonder eigen gedrag komen als zichzelf terug, de rest als gewone vijand */
const SAME={basic:1,fast:1,tank:1,raider:1};
const F=new Map(),free=T=>{let q=F.get(T);if(!q)F.set(T,q={...T,cash:0,coin:0,q:undefined});return q;};
{const f=G.onKill;G.onKill=(r,e,src)=>{if(e.sv==='echo'&&r.bt&&!r.over&&!e.ech&&e.d>12&&r.e.length<130){const a=X.add(r,r.bt,SAME[e.k]?e.k:'basic',e.a,e.d);if(a){a.dir=e.dir;a.cap=e.cap;a.T=free(a.T);a.hp=a.max=e.max*K.echo.hp;a.atk=e.atk*K.echo.atk;a.sz=e.sz*.9;a.sv='';a.ech=1;a.bo=a.elc=1;a.st=0;a.q=0;a.gh=0;a.eg=K.echo.wait;a.es=a.sp;a.sp=0;a.fr=e.face;}}
  if(f)f(r,e,src);};}
{const f=G.step;G.step=function(r,dt){f(r,dt);const s=r.sv;if(r.trial||r.over||!s)return;let any=s.k==='spiral'||s.k==='magnetic'||s.k==='echo'||r.svx>r.t;if(!any)return;if(s.k)r.svx=r.t+30;
  for(const e of r.e){if(e.dead)continue;
    if(e.eg>0){e.eg-=dt;e.cd=Math.max(e.cd,.4);if(e.eg<=0){e.sp=e.es;}continue;}
    if(e.sv==='spiral'){if(e.d>(e.T.stop||11)+1&&!(e.fz>0)&&!(e.hold>r.t))X.turn(e,e.a+(s.dir||1)*K.turn/Math.max(18,e.d)*dt);}
    else if(e.sv==='magnetic'&&e.mg&&e.mi>0){const o=e.mg[0];if(o.dead||e.fz>0)continue;const w=o.a+((e.mi&1)?1:-1)*Math.ceil(e.mi/2)*K.gap*Math.min(3,60/Math.max(12,e.d)),q=((w-e.a)%TAU+TAU*1.5)%TAU-Math.PI,m=K.pull*dt;X.turn(e,e.a+Math.max(-m,Math.min(m,q)));if(e.d>o.d+4&&!e.T.stop)e.d=Math.max(o.d+4,e.d-e.sp*.6*dt);}}};}
/* een echo die nog opkomt is niet te raken */
{const f=G.hurt;G.hurt=(r,e,...a)=>e.eg>0?0:f(r,e,...a);}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
