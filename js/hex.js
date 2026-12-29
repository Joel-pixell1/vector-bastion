/* VECTOR BASTION - gebieden met een eigen landschap: bergen van zeshoeken eromheen en vakken in de vloer die iets doen. Laden na auto-aim.js. Alleen regels; beeld in hex-draw.js.
   Het gebied Glacier (id frost, voorheen Frost Basin; de id blijft, want daar hangen marks aan): steeds bevriezen een paar tegels. Eerst lichten ze op, dan zijn ze een tijd bevroren.
   Wie erop loopt wordt trager, maar komt eraf met een ijslaag die twee klappen opvangt. Alles gaat vanzelf.
   De tegels groeien mee met het bereik, dus het veld heeft altijd evenveel tegels. Stand: r.op.hx = {t: tot de volgende groep, l: [{q, r, t: leeftijd}]}. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,FL=LK.FL,TAU=Math.PI*2,HX=LK.HX={},{fx,free,flies}=OP.x;
const K=HX.K={S:.17,every:2.4,tell:1,hold:7,group:4,from:.3,to:.98,max:20,slow:.5,sh:2};      /* S = zijde van een vak als deel van het bereik; every, tell en hold in echte seconden; group = tegels per keer */
/* midden van tegel q,r en de tegel onder een punt, in delen van het bereik */
HX.at=(q,r)=>({x:K.S*(q+.5),y:K.S*(r+.5)});
HX.of=(x,y)=>[Math.floor(x/K.S),Math.floor(y/K.S)];
HX.near=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
const st=HX.st=r=>r.op.hx||(r.op.hx={t:.5,l:[]});
/* een groep: een tegel op een willekeurige plek met een paar buren die ook binnen het veld liggen */
function grow(r,o){const a=G.rnd()*TAU,d=K.from+(K.to-K.from)*Math.sqrt(G.rnd()),c=HX.of(Math.cos(a)*d,Math.sin(a)*d),i=Math.floor(G.rnd()*4)*2;
  for(let j=0;j<K.group&&o.l.length<K.max;j++){const n=j?HX.near[(i+j-1)%8]:[0,0],q=c[0]+n[0],w=c[1]+n[1],p=HX.at(q,w),m=Math.hypot(p.x,p.y);if(m<K.from-.05||m>1.05||o.l.some(z=>z.q===q&&z.r===w))continue;o.l.push({q,r:w,t:-j*.12});}}
/* meteen een plek laten bevriezen of openbreken, x en y in delen van het bereik (glacier.js, volcano.js). on = gebieden met zulke vakken */
HX.on={frost:1};
HX.freeze=(r,x,y,n)=>{if(!r.op||!HX.on[r.op.a])return;const o=st(r),c=HX.of(x,y);for(let j=0;j<n&&o.l.length<K.max+8;j++){const m=j?HX.near[(j-1)%8]:[0,0],q=c[0]+m[0],w=c[1]+m[1],z=o.l.find(z=>z.q===q&&z.r===w),p=HX.at(q,w);if(Math.hypot(p.x,p.y)<K.from-.1)continue;if(z)z.t=Math.min(z.t,K.tell);else o.l.push({q,r:w,t:K.tell*.5});}};
/* de vakken een stap verder; geeft de vakken waar de vloer nu iets doet, of niets */
HX.tick=(r,dt)=>{const o=st(r),u=dt/FL.pace();o.t-=u;if(o.t<=0){o.t+=K.every;grow(r,o);}
  for(let i=o.l.length-1;i>=0;i--)if((o.l[i].t+=u)>K.tell+K.hold)o.l.splice(i,1);
  const S=new Set();for(const z of o.l)if(z.t>=K.tell)S.add(z.q*100+z.r);if(!S.size&&!o.on)return null;o.on=S.size;return S;};
HX.hit=(S,e,R)=>{if(e.d>=R*1.1)return false;const h=HX.of(e.x/R,e.y/R);return S.has(h[0]*100+h[1]);};
OP.AR.frost={step(r,dt){const S=HX.tick(r,dt),R=r.s.range;if(!S)return;
  for(const e of r.e){if(e.dead||e.T.boss||flies(e)||e.gh>0||e.skt)continue;const on=HX.hit(S,e,R);
    if(on){if(!e.icy)e.icy=1;if(free(e)&&!e.T.heavy&&!(e.T.stop&&e.d<=e.T.stop+.5)){e.d+=(e.sp||0)*K.slow*dt;LK.BT.x.turn(e,e.a);}}
    else if(e.icy===1){e.icy=2;e.sh=Math.max(e.sh,0)+K.sh;fx({k:'shell',x:e.x,y:e.y});}}}};
{const f=OP.enter;OP.enter=(r,a)=>{f(r,a);r.op.hx=undefined;};}
if(typeof module!=='undefined'&&module.exports)module.exports=HX;
})(typeof window!=='undefined'?window:globalThis);
