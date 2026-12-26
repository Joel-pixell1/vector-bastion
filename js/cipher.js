/* VECTOR BASTION - event Cipher Lock, vanaf wave 14. Laden na field-perks.js. Alleen regels; beeld en klikken in cipher-draw.js.
   Een kluis met drie draaiende ringen parkeert op het veld. Klik als de opening van de buitenste vrije ring bij de pijl is: die ring staat vast. Drie ringen vast = open.
   Een misklik zet de ring even stil in rood, meer niet. Wie niets doet verliest niets: de kluis vliegt weg. De toren schiet er niet op. Alles loopt in echte tijd, ook bij x10. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,FL=LK.FL,EV=LK.EV,X=BT.x,A=BT.api.ACT,CL=LK.CL={},TAU=Math.PI*2;
/* hij hangt onder de toren: daar ligt hij niet over turrets, cijfers of meldingen */
const K=EV.K.cipher={w:14,t:24,near:.6,turn:[1.5,-1.9,2.4],arc:[.62,.54,.46],miss:.9,cash:[5,8,12],coin:16,heal:.1};      /* t = echte seconden; turn = radialen per echte seconde; arc = halve opening in radialen; cash per ring in kills */
EV.INFO.cipher={n:'Cipher Lock',k:'cipher',c:'#7ff0e0',d:'Tap when the gap reaches the arrow. Three rings open it.',won:'Lock opened',end:'The lock flew away'};
D.EN.cipher={sides:8,no:1,nw:1,sub:1,heavy:1,atk:0,spd:0,n:'Cipher Lock',hp:1,size:5,col:'#7ff0e0',cash:0,coin:K.coin,d:'Holds coins behind three rings.'};
const say=(k,o)=>{if(G.fx)G.fx('event',{k,ev:'cipher',...o});},wrap=a=>((a%TAU)+TAU*1.5)%TAU-Math.PI;
const cur=CL.cur=r=>{const o=r&&r.evs&&r.evs.on,e=o&&o.k==='cipher'&&o.list[0];return e&&!e.dead?e:null;};
{const f=EV.start;EV.start=(r,k)=>{if(k!=='cipher')return f(r,k);
  const p=FL.pace(),s=r.evs,z=G.S.btSeen||(G.S.btSeen={}),first=!z.ev_cipher,a=Math.PI/2+(G.rnd()-.5)*.7,e=X.add(r,r.bt,'cipher',a,X.born(r),1);s.last=k;s.clock=0;if(!e){s.on=null;return false;}
  Object.assign(e,{evt:k,late:true,p,cd:9,q:0,sp:0,bo:1,opn:1,elc:1,gh:1,w0:1,ri:[0,1,2].map(i=>(1.6+i*2.1+G.rnd())%TAU),rn:0,ms:0,T0:K.t*(first?1.5:1)});
  s.on={k,p,list:[e],A:a};z.ev_cipher=1;say('start',{first,a,p});return true;};}
A.cipher=(r,e,dt)=>{const s=dt/FL.pace(),to=r.s.range*K.near;e.cd=9;e.gh=1;
  if(!e.pu){e.d=Math.max(to,e.d-30*s);X.turn(e,e.a);if(e.d<=to+.01)e.pu=1;return;}
  if(e.op){e.op-=s;if(e.op<=0){e.gh=0;e.hp=1;G.hurt(r,e,1e9,'dot');}return;}
  if(e.rn<3){if(e.ms>0)e.ms-=s;for(let i=e.rn;i<3;i++)if(i>e.rn||!(e.ms>0))e.ri[i]=wrap(e.ri[i]+K.turn[i]*(i===e.rn?1:.35)*s);}
  e.T0-=s;if(e.T0<=0){e.d+=45*s;X.turn(e,e.a);if(e.d>X.born(r)){e.dead=e.done=true;say('end',{});}}};
/* een klik op de kluis: true = verwerkt */
CL.tap=r=>{const e=cur(r);if(!e||!e.pu||e.op||e.rn>=3||e.T0<=0)return false;if(e.ms>0)return true;const i=e.rn;
  if(Math.abs(wrap(e.ri[i]))>K.arc[i]){e.ms=K.miss;say('cmiss',{x:e.x,y:e.y});return true;}
  e.ri[i]=0;e.rn++;e.T0=Math.max(e.T0,6);const v=D.EC*(1+r.wave*.06)*r.s.cash*K.cash[i];r.cash+=v;say('cring',{x:e.x,y:e.y,i,v});if(e.rn>=3)e.op=.55;return true;};
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(e.k!=='cipher'||r.over)return;r.hp=Math.min(r.s.hp,r.hp+r.s.hp*K.heal);say('copen',{x:e.x,y:e.y});};}
if(typeof module!=='undefined'&&module.exports)module.exports=CL;
})(typeof window!=='undefined'?window:globalThis);
