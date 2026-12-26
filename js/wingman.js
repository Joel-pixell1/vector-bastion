/* VECTOR BASTION - Wingman: een klein schip dat elk gevecht met de toren meevliegt, vanaf level 8. Laden na scavenger.js. Alleen regels; beeld in wingman-draw.js.
   Vijf soorten, te kiezen bij Operations (OP.W). Hij stuurt met een vaste draaisnelheid, dus hij vliegt bochten. Hij kan niet geraakt worden en is geen doel.
   Stand: r.wm = {x, y, h: koers, q: wachttijd, ...}. Gaat niet mee in de opslag, alleen welke het is: na hervatten start hij weer bij de toren. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,OP=LK.OP,X=LK.BT.x,WM=LK.WM={},{fx,free}=OP.x,TAU=Math.PI*2;
const K=WM.K={lv:8,v:26,turn:3.4,home:15,
  striker:{part:.095,rate:2.5,reach:15},guard:{every:3,reach:24},scout:{every:5,near:4,pay:1.5,t:25},bomber:{every:8,n:5,gap:7,r:7,dmg:.42,v:34},tractor:{every:5,near:4,v:22,to:.92}};
/* v = meter per seconde, turn = radialen per seconde; part = deel van de schade per seconde van de toren; pay = zoveel cash en coins levert een gemerkte vijand; dmg = seconden vuur per bom */
D.SYS.push({id:'wingman',lv:K.lv,n:'Wingman',i:'targets',d:'A small ship flies along in every battle and fires at your target.'});D.SYSL.wingman=K.lv;
const W=OP.W={
 striker:{n:'Striker',lv:K.lv,c:'#8fd8ff',i:'targets',d:'Flies attack runs on your target, or on the enemy closest to your tower.',s:'Fires at your target'},
 guard:{n:'Guardian',lv:11,c:'#9dffb0',i:'shield',d:'Stays close to your tower and shoots down an enemy shot every 3 seconds.',s:'Stops enemy shots'},
 scout:{n:'Scout',lv:13,c:'#ffd166',i:'eye',d:'Marks the toughest enemy on the field. A marked enemy pays 50% more cash and coins.',s:'Marks for extra coins'},
 bomber:{n:'Bomber',lv:17,c:'#ffa06b',i:'missile',d:'Crosses the field where most enemies are and drops a line of five bombs.',s:'Drops lines of bombs'},
 tractor:{n:'Tractor',lv:22,c:'#c79bff',i:'knockback',d:'Grabs the enemy closest to your tower and drags it back to the edge.',s:'Drags enemies away'}};
for(const id in W)W[id].id=id;OP.SETS.wi=W;OP.DEF.wi='striker';
WM.on=r=>!!(r&&!r.trial&&!r.over&&G.S.lv>=K.lv);
WM.kind=r=>W[(r&&r.op&&r.op.wi)||'striker']||W.striker;
const st=WM.st=r=>r.wm||(r.wm={x:0,y:-K.home,h:0,q:1.5});
const dps=r=>{const s=r.s;return s.dmg*(1+s.critC*(s.critD-1))*s.aspd;},ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&e.d<=r.s.range,dist=(o,e)=>Math.hypot(e.x-o.x,e.y-o.y);
/* vlieg naar x,y; far = rechtdoor blijven gaan */
const fly=(o,x,y,dt,v,t)=>{const w=((Math.atan2(y-o.y,x-o.x)-o.h)%TAU+TAU*1.5)%TAU-Math.PI,m=(t||K.turn)*dt;o.h+=Math.max(-m,Math.min(m,w));o.x+=Math.cos(o.h)*v*dt;o.y+=Math.sin(o.h)*v*dt;};
const idle=(r,o,dt)=>{const a=Math.atan2(o.y,o.x)+.55;fly(o,Math.cos(a)*K.home,Math.sin(a)*K.home,dt,K.v*.65);};
const pickNear=(r,f)=>{let b=null,bd=1e9;for(const e of r.e)if(ok(r,e)&&f(e)&&e.d<bd){bd=e.d;b=e;}return b;};
const can=e=>free(e)&&!e.T.boss&&!e.T.heavy&&!e.T.stop&&!e.evt&&e.rd===undefined;
const paid=new Map(),pay=T=>{let t=paid.get(T);if(!t)paid.set(T,t={...T,cash:T.cash*K.scout.pay,coin:T.coin*K.scout.pay});return t;};
const ACT=WM.ACT={
striker(r,o,dt){const c=K.striker,t=r.tgt&&ok(r,r.tgt)?r.tgt:pickNear(r,e=>!e.late);if(!t){idle(r,o,dt);return;}
  const d=dist(o,t);if(d<5)o.go=.7;if(o.go>0){o.go-=dt;fly(o,o.x+Math.cos(o.h)*20,o.y+Math.sin(o.h)*20,dt,K.v);}else fly(o,t.x,t.y,dt,K.v);
  if(o.q>0||d>c.reach)return;const w=Math.abs(((Math.atan2(t.y-o.y,t.x-o.x)-o.h)%TAU+TAU*1.5)%TAU-Math.PI);if(w>.6)return;o.q=1/c.rate;fx({k:'wmshot',x:o.x,y:o.y,x2:t.x,y2:t.y});G.hurt(r,t,dps(r)*c.part/c.rate*(1+1.2),'twr');},      /* 1.2: hij schiet nog niet de helft van de tijd */
guard(r,o,dt){const c=K.guard;let b=null,bd=c.reach;for(const q of r.eb)if(q.d<bd&&!q.cut){bd=q.d;b=q;}if(b){const a=Math.atan2(b.y,b.x);fly(o,Math.cos(a)*K.home*.8,Math.sin(a)*K.home*.8,dt,K.v*1.2,6);}else idle(r,o,dt);
  if(o.q>0||!b)return;o.q=c.every;b.cut=1;r.eb.splice(r.eb.indexOf(b),1);fx({k:'wmcut',x:o.x,y:o.y,x2:b.x,y2:b.y});},
scout(r,o,dt){const c=K.scout;if(!o.e||o.e.dead||o.e.d>r.s.range||o.e.wmk)o.e=null;if(!o.e&&!(o.q>0)){let b=null,bm=0;for(const e of r.e)if(ok(r,e)&&!e.wmk&&e!==other(r,o)&&!e.evt&&(e.T.cash>0||e.T.coin>0)&&e.hp>bm){bm=e.hp;b=e;}o.e=b;}
  if(!o.e){idle(r,o,dt);return;}fly(o,o.e.x,o.e.y,dt,K.v*1.15,5);if(dist(o,o.e)>c.near+o.e.sz*.5)return;o.e.wmk=1;o.e.T=pay(o.e.T);fx({k:'wmmark',x:o.e.x,y:o.e.y});o.e=null;o.q=c.every;},
bomber(r,o,dt){const c=K.bomber;if(o.run){const p=o.run;if(!p.on){fly(o,p.x,p.y,dt,c.v,5);if(dist(o,p)<5){p.on=1;o.h=p.a;}return;}
   o.x+=Math.cos(p.a)*c.v*dt;o.y+=Math.sin(p.a)*c.v*dt;p.s+=c.v*dt;if(p.s>=c.gap*(.5+p.n)){p.n++;(o.b=o.b||[]).push({x:o.x,y:o.y,t:.5});}if(p.n>=c.n){o.run=null;o.q=c.every;}return;}
  idle(r,o,dt);if(o.q>0)return;let b=null,bn=1;const l=r.e.filter(e=>ok(r,e)&&!e.evt);for(const e of l){let n=0;for(const q of l)if((q.x-e.x)**2+(q.y-e.y)**2<196)n+=q.T.boss?3:1;if(n>bn||!b){bn=n;b=e;}}
  if(!b){o.q=.5;return;}const a=b.a+Math.PI/2,L=c.gap*c.n/2,s=(b.x-o.x)*Math.cos(a)+(b.y-o.y)*Math.sin(a)>0?1:-1,g=s>0?a:a+Math.PI;o.run={a:g,x:b.x-Math.cos(g)*L,y:b.y-Math.sin(g)*L,s:0,n:0};},
tractor(r,o,dt){const c=K.tractor,e=o.e;if(e&&(e.dead||!can(e)||e.gh>0))o.e=null;
  if(o.e&&o.on){const to=r.s.range*c.to;fly(o,o.x+e.c*30,o.y+e.s*30,dt,c.v,6);e.d=Math.min(to,Math.hypot(o.x,o.y)-1);if(e.d<9)e.d=9;X.turn(e,Math.atan2(o.y,o.x));e.cd=Math.max(e.cd||0,.4);if(Math.hypot(o.x,o.y)>=to){o.e=null;o.on=0;o.q=c.every;fx({k:'wmdrop',x:e.x,y:e.y});}return;}
  o.on=0;if(!o.e&&!(o.q>0))o.e=pickNear(r,q=>can(q)&&q!==other(r,o)&&q.d<r.s.range*.5);if(!o.e){idle(r,o,dt);return;}fly(o,o.e.x,o.e.y,dt,K.v*1.3,7);if(dist(o,o.e)<c.near+o.e.sz*.4){o.on=1;}}
};
/* r.wm2 = het tweede schip (field-perks.js) */
const other=(r,o)=>((o===r.wm2?r.wm:r.wm2)||{}).e;
{const f=G.step;G.step=function(r,dt){f(r,dt);if(!WM.on(r)||G.run!==r)return;one(r,dt,st(r));if(r.wm2&&!r.over)one(r,dt,r.wm2);};}
function one(r,dt,o){const k=WM.kind(r).id;if(o.q>0)o.q-=dt*(o===r.wm2?LK.FP.K.wing:1);ACT[k](r,o,dt);if(r.over)return;
  const m=r.s.range*1.1,d=Math.hypot(o.x,o.y);if(d>m){o.x*=m/d;o.y*=m/d;}
  if(o.b)for(let i=o.b.length-1;i>=0;i--){const b=o.b[i];b.t-=dt;if(b.t>0)continue;o.b.splice(i,1);const c=K.bomber;fx({k:'wmboom',x:b.x,y:b.y,r:c.r});for(const e of r.e.slice())if(ok(r,e)&&!e.evt&&(e.x-b.x)**2+(e.y-b.y)**2<(c.r+e.sz*.5)**2){G.hurt(r,e,dps(r)*c.dmg,'twr');if(r.over)return;}}}
{const f=G.opens;G.opens=l=>{const o=f(l);for(const q of Object.values(W))if(q.lv===l&&l>K.lv)o.push({n:q.n+' wingman',d:q.d,i:q.i});return o;};}
{const f=G.snap;G.snap=r=>{const o=f(r);if(o.op&&r.op.wi)o.op.wi=r.op.wi;return o;};}
{const f=G.resume;G.resume=o=>{const r=f(o);if(r&&r.op)r.op.wi=W[(o.op||{}).wi]?o.op.wi:'striker';return r;};}
if(typeof module!=='undefined'&&module.exports)module.exports=WM;
})(typeof window!=='undefined'?window:globalThis);
