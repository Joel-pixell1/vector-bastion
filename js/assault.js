/* VECTOR BASTION - de modus Assault: aan de rand van het bereik staat een vijandelijk fort. Laden na collapse.js. Alleen regels; beeld in assault-draw.js.
   Het fort schuift van buiten het veld naar zijn plek, schiet salvo's en stuurt de helft van de vijanden door zijn poort. Elke wave dat het blijft staan komt er een kanon bij.
   De toren valt het fort aan zolang hij er goed voor staat (auto-aim.js); anders kiest hij wat het dichtstbij is. Sloop je het, dan krijg je coins, cash en schade voor de rest van het gevecht, en verderop komt een sterker fort.
   Stand in r.op.as = {n: gesloopt, a: hoek, h: leven 0..1, g: kanonnen, w: wave waarop het volgende komt}. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,OP=LK.OP,BT=LK.BT,X=BT.x,A=BT.api.ACT,AS=LK.AS={},{fx}=OP.x;
const K=AS.K={at:.84,first:2,rest:2,guns:4,every:5.5,tell:1.2,atk:1.2,cap:.05,hp:60,gun:24,more:2,grow:.1,gate:.5,wide:.34,dmg:.02,max:10,cash:26,coin:3,slide:26};
/* at = plek als deel van het bereik; rest = waves rust na een fort; every = seconden per salvo; hp = maal een gewone vijand, per fort grow erbij, en nooit minder dan gun seconden van wat de toren nu doet (more = seconden erbij per fort); gate = deel van de vijanden door de poort; dmg = schade erbij per gesloopt fort */
OP.M.assault={id:'assault',n:'Assault',lv:18,c:'#ff9a6b',i:'stronghold',wk:LK.PC.K.week+1,d:'An enemy stronghold stands at the edge of your range. Your tower attacks it as long as it is not in trouble. Each one you destroy gives your tower 2% more damage for this battle, up to 20%, and the next one is stronger.',s:'Destroy strongholds',coin:.9};
D.EN.stronghold={sides:6,no:1,nw:1,sub:1,heavy:1,atk:1,spd:0,n:'Stronghold',hp:K.hp,size:5.2,col:'#ff9a6b',cash:K.cash,coin:K.coin,d:'Sends enemies through its gate and gains a gun every wave.'};
const on=AS.on=r=>!!(r&&r.op&&r.op.m==='assault'&&!r.trial);
AS.of=r=>{for(const e of r.e)if(e.k==='stronghold'&&!e.dead)return e;return null;};
AS.bonus=r=>1+K.dmg*Math.min(K.max,(r.op.as||{}).n||0);
{const f=G.stats;G.stats=function(run){const s=f(run);if(run&&on(run)&&run.op.as)s.dmg*=AS.bonus(run);return s;};}
const place=(r,o,far)=>{const R=r.s.range,e=X.add(r,r.bt,'stronghold',o.a,far?X.born(r):R*K.at,1);if(!e)return;const q=r.s,m=Math.max(r.eHp*K.hp*(1+K.grow*o.n),Math.max(q.dmg*q.aspd*(1+q.critC*(q.critD-1)),(r.evs||{}).dps||0)*(K.gun+Math.min(10,o.n)*K.more));Object.assign(e,{max:m,hp:m*o.h,sp:0,cd:9,q:K.every*.4,bo:1,opn:1,elc:1,sv:'',frt:1,gh:far?1:0,lv:0});};
{const f=G.step;G.step=function(r,dt){f(r,dt);if(!on(r)||r.over||G.run!==r)return;
  const o=r.op.as||(r.op.as={n:0,a:G.rnd()*Math.PI*2,h:1,g:1,w:Math.max(K.first,r.wave+1),v:0});let e=AS.of(r);
  if(!e){if(r.wave>=o.w){place(r,o,o.h===1&&!o.up);o.up=1;o.v=r.wave;}return;}
  if(o.v!==r.wave){o.v=r.wave;if(o.g<K.guns&&!(e.gh>0)){o.g++;fx({k:'asgun',x:e.x,y:e.y,i:o.g});}}o.h=Math.max(.01,Math.min(1,e.hp/e.max));
  /* de helft van wie van buiten komt, komt door de poort; wie een vaste weg of eigen baan heeft niet */
  for(const q of r.e){if(q.asx||q.dead)continue;q.asx=1;if(e.gh>0||q===e||q.T.boss||q.T.sub||q.evt||q.rd!==undefined||q.gid||q.d<r.s.range||q.age>1)continue;if(G.rnd()<K.gate)X.turn(q,e.a+(G.rnd()-.5)*K.wide);}
};}
A.stronghold=(r,e,dt)=>{e.cd=9;const o=r.op.as,to=r.s.range*K.at;if(!o)return;
  if(e.gh>0){e.d=Math.max(to,e.d-K.slide*dt);X.turn(e,e.a);if(e.d<=to+.01){e.gh=0;fx({k:'asland',x:e.x,y:e.y});}return;}
  if(Math.abs(e.d-to)>.2){e.d+=(to-e.d)*Math.min(1,dt*3);X.turn(e,e.a);}      /* het bereik kan groeien */
  e.q-=dt;e.aim=e.q<K.tell?1-Math.max(0,e.q)/K.tell:0;if(e.q>0)return;e.q=K.every;e.aim=0;
  for(let i=0;i<o.g;i++){const a=e.a+(i-(o.g-1)/2)*.09,d=e.d-3;r.eb.push({x:Math.cos(a)*d,y:Math.sin(a)*d,d:d+i*2.5,c:Math.cos(a),s:Math.sin(a),atk:r.eAtk*K.atk,e,cap:K.cap});}fx({k:'asfire',x:e.x,y:e.y,a:e.a});};
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);const o=r.op&&r.op.as;if(e.k!=='stronghold'||!on(r)||!o||r.over)return;o.n++;o.h=1;o.g=1;o.up=0;o.w=r.wave+K.rest;o.a=(o.a+Math.PI*(.6+G.rnd()*.8))%(Math.PI*2);r.dirty=true;fx({k:'asdown',x:e.x,y:e.y,n:o.n});};}
{const f=OP.keep;OP.keep=r=>{const o=f(r),q=on(r)&&r.op.as;return q?{...o,as:[q.n,+q.a.toFixed(2),+q.h.toFixed(3),q.g,q.w,q.up?1:0]}:o;};}
{const f=OP.back;OP.back=(r,x)=>{f(r,x);const v=x.as;if(on(r)&&Array.isArray(v)&&v.length>4&&v.every(Number.isFinite)){r.op.as={n:Math.max(0,Math.floor(v[0])),a:v[1],h:Math.max(.01,Math.min(1,v[2])),g:Math.max(1,Math.min(K.guns,Math.floor(v[3]))),w:v[4],v:r.wave,up:v[5]?1:0};r.dirty=true;}};}
if(typeof module!=='undefined'&&module.exports)module.exports=AS;
})(typeof window!=='undefined'?window:globalThis);
