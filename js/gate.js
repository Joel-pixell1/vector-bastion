/* VECTOR BASTION - het gebied Turning Gate: een langzaam draaiende ring om de toren met twee openingen. Laden na garrison.js. Alleen regels; beeld in gate-draw.js.
   Vijanden kunnen de ring alleen door een opening voorbij. Wie ernaast uitkomt, loopt langs de ring naar de dichtstbijzijnde opening, dus daar komt iedereen bij elkaar.
   Bosses, vliegers en events storen zich er niet aan. Wie te lang wacht, breekt erdoor. Eigen vijand: Breacher. Eigen event: Gate Drill.
   Stand: r.op.tg = {a: hoek van de ring, h: [{a, t}] tijdelijke gaten}. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,X=BT.x,OP=LK.OP,FL=LK.FL,AE=LK.AE,TAU=Math.PI*2,{fx,free,flies,adiff}=OP.x;
const P=OP.P.gate={f:.73,min:22,half:.3,spin:.16,walk:1.5,wait:11,hole:{t:6,half:.2,max:4},drill:{n:4,spin:2.2}};      /* half = halve breedte van een opening in radialen, walk = maal hun snelheid langs de ring, wait = seconden tot iemand er zelf doorheen breekt */
OP.A.gate={id:'gate',n:'Turning Gate',lv:15,c:'#7ee0b8',wk:LK.PC.K.week,d:'A turning ring with two openings surrounds your tower. Enemies walk along it until they reach one, so they bunch up there.',s:'Two openings',coin:1,foe:'breacher',mod:{eHp:1.25,eAtk:1.15}};
OP.gateR=r=>Math.max(P.min,r.s.range*P.f);
OP.gates=o=>{const n=o.dr>0?P.drill.n:2,l=[];if(!(o.ab>0))for(let i=0;i<n;i++)l.push({a:o.tg.a+i*TAU/n,w:P.half});for(const h of o.tg.h)l.push({a:h.a,w:P.hole.half});return l;};
OP.breach=(r,a)=>{const h=r.op.tg&&r.op.tg.h;if(!h)return;if(h.length>=P.hole.max)h.shift();h.push({a,t:P.hole.t});const R=OP.gateR(r);fx({k:'tgap',x:Math.cos(a)*R,y:Math.sin(a)*R,a});};
OP.AR.gate={step(r,dt){const o=r.op,t=o.tg||(o.tg={a:G.rnd()*TAU,h:[]}),R=OP.gateR(r);
  if(o.dr>0)o.dr-=dt;t.a=(t.a+P.spin*(o.dr>0?P.drill.spin:1)*dt)%TAU;for(let i=t.h.length-1;i>=0;i--)if((t.h[i].t-=dt)<=0)t.h.splice(i,1);
  const L=OP.gates(o);
  for(const e of r.e){if(e.dead||e.T.boss||e.evt||e.gh>0||e.po>0||flies(e)||e.k==='saboteur')continue;const q=R+e.sz*.45;
    if(e.d>q+4)e.gin=0;if(e.gin||e.d>q)continue;
    /* er al ver binnen (portaal, val): dan hoort hij binnen */
    if(e.d<R-5){e.gin=1;continue;}
    if(!free(e)||e.T.stop&&e.d<=e.T.stop+.5)continue;
    let b=null,bd=9;for(const g of L){const u=adiff(g.a,e.a);if(Math.abs(u)<g.w){b=null;bd=0;e.gin=1;break;}if(Math.abs(u)<Math.abs(bd)){bd=u;b=g;}}
    if(e.gin){e.gwt=0;continue;}
    if(e.k==='breacher'){e.gin=1;OP.breach(r,e.a);continue;}
    e.gwt=(e.gwt||0)+dt;if(e.gwt>P.wait){e.gwt=0;e.gin=1;OP.breach(r,e.a);continue;}
    e.d=q;const v=(e.sp||0)*P.walk*dt/R;X.turn(e,e.a+(b?Math.sign(bd)*Math.min(Math.abs(bd),v):0));}}};

D.EN.breacher={sides:4,cash:2,coin:3,no:1,nw:1,w:Infinity,cap:.1,n:'Breacher',hp:2,atk:1.3,spd:7.5,size:2.9,col:'#c9ff8a',max:2,area:'gate',d:'Tears an extra opening in the ring. Others follow it through.'};
X.ACT.breacher=()=>{};
AE.add('gate',{k:'gatedrill',n:'Gate Drill',at:.84,c:'#ff5d73',d:'Turns the ring faster and opens it wide. Destroy it to shut it.',won:'Ring shut',end:'The drill moved on',
  hold(r){r.op.dr=.3;},win(r){r.op.dr=0;if(r.op.tg)r.op.tg.h=[];r.op.ab=AE.K.boost*.6*FL.pace();}});
{const f=OP.enter;OP.enter=(r,a)=>{f(r,a);r.op.tg=undefined;r.op.dr=0;for(const e of r.e)e.gin=e.gwt=0;};}
})(typeof window!=='undefined'?window:globalThis);
