/* VECTOR BASTION - zwakke plekken: na elke fase laat een boss of Titan even een zwakke plek zien. Laden na rampart.js. Alleen regels; beeld in weak-points-draw.js.
   De toren richt er zelf niet op: aanklikken. Op tijd kapot = de boss staat stil, breekt zijn aanval af en krijgt meer schade. Niet geraakt = weg; alleen een Titan valt dan meteen aan.
   Een straf bij gewone bosses maakte de eerste uren merkbaar trager voor wie niet klikt. ALLE sterktes staan in K. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,FL=LK.FL,OP=LK.OP,{add,note,turn,speed,ACT}=BT.api,{sfx}=BT.TX;
const K=BT.WK={w:20,wait:1.2,open:8,hp:.03,        /* vanaf deze wave; open = echte seconden; hp = deel van het leven van de boss */
  boss:{t:4,mul:1.6},titan:{t:5,mul:1.8}};         /* t = seconden stil, mul = maal schade in die tijd */
D.EN.weak={n:'Weak Point',hp:1,atk:0,spd:0,size:2.4,sides:4,col:'#8dffb8',cash:0,coin:0,no:1,nw:1,sub:1,heavy:1,stop:1,d:'Destroy it in time to stun the boss.'};
const busy=e=>e.gh>0||e.sh>50||e.st===2||e.st===4||e.ti&&(e.ti.enter>0||e.ti.sh>0);
function open(r,e){const o=add(r,r.bt,'weak',e.a,e.d,1);if(!o)return;const p=FL.pace();o.hp=o.max=e.max*K.hp;o.own=e;o.late=true;o.elc=1;o.sp=0;o.q=o.T0=K.open*p;e.wk=o;place(r,o,0);
  const z=G.S.btSeen||(G.S.btSeen={});if(!z.weak){z.weak=1;note('Weak point','Tap it to stun the boss and deal more damage','#8dffb8');}}
/* aan de buitenkant van de boss, heen en weer. Valt dat buiten het bereik van de toren, dan aan de binnenkant: hij moet altijd te raken zijn */
function place(r,o,t){const e=o.own,m=e.ti?e.sz*1.55+3:e.sz*2.5+3;if(e.d+m>r.s.range*.96)o.in=1;const a=e.a+(o.in?Math.PI:0)+.85*Math.sin(t*1.1),x=e.x+Math.cos(a)*m,y=e.y+Math.sin(a)*m;o.d=Math.max(6,Math.hypot(x,y));turn(o,Math.atan2(y,x));}
ACT.weak=(r,o,dt)=>{const e=o.own;o.cd=9;if(!e||e.dead){o.dead=true;return;}o.q-=dt;o.left=Math.max(0,o.q/o.T0);place(r,o,(o.T0-o.q)/FL.pace());
  if(o.q<=0){o.dead=true;e.wk=null;if(e.ti)e.ti.cd=0;}};
function stun(r,e){const c=e.ti?K.titan:K.boss;e.wk=null;e.wkT=e.wkD=c.t;if(e.ti){e.ti.cast=e.ti.run=null;}if(e.bs){e.bs.cast=0;e.bs.run=null;e.rm=0;e.st=0;e.sh=0;}
  sfx({k:'broken',x:e.x,y:e.y,c:'#8dffb8'});note('Stunned','','#8dffb8');}
for(const k of ['boss','titan']){const f=BT[k];BT[k]=(r,e,dt,b)=>{
  if(e.wkT>0&&!busy(e)){e.wkT-=dt;speed(e,0);e.cd=Math.max(e.cd,.3);return;}
  f(r,e,dt,b);if(r.trial||r.pk||e.dead||(e.bw||r.wave)<K.w&&r.tier<2)return;
  if(e.wkP===undefined)e.wkP=e.ph||0;else if(e.ph>e.wkP){e.wkP=e.ph;e.wkO=K.wait;}
  if(e.wkO>0&&!e.wk&&!busy(e)&&e.d<=r.s.range){e.wkO-=dt;if(e.wkO<=0)open(r,e);}};}
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(e.k==='weak'&&e.own&&!e.own.dead&&e.q>0&&!r.over)stun(r,e.own);};}
{const f=OP.mul;OP.mul=(r,e)=>f(r,e)*(e.wkT>0?(e.ti?K.titan:K.boss).mul:1);}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
