/* VECTOR BASTION - event Tug of War, vanaf wave 19. Laden na grapnel.js. Alleen regels; beeld in tug-draw.js.
   Een Puller sleept een kist weg, de toren trekt aan de andere kant. Zijn leven is de plek van de kist: schade haalt hem naar de toren, zelf trekt hij steeds verder weg.
   Op 0 is de kist binnen (en de Puller vernietigd), op vol leven is hij ermee weg. Hij begint in het midden. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,FL=LK.FL,EV=LK.EV,X=BT.x,A=BT.api.ACT,TG=LK.TG={};
const K=EV.K.tug={w:19,t:30,from:.5,gun:8,hp:6,near:.18,far:.77,rope:.19,cash:16,coin:18,heal:.15};      /* t = echte seconden voor de hele baan als niemand schiet; gun = seconden gewoon vuur voor de hele baan; near, far = plek van de kist als deel van het bereik; heal = health terug bij winst */
EV.INFO.tug={n:'Tug of War',k:'puller',c:'#b6f27c',d:'Tap the ship to pull its cargo to your tower.',won:'Cargo secured',end:'The cargo is gone'};
D.EN.puller={sides:6,no:1,nw:1,sub:1,heavy:1,atk:1,spd:0,n:'Puller',hp:K.hp,size:3.6,col:'#b6f27c',cash:K.cash,coin:K.coin,d:'Drags cargo away.'};
const say=(k,o)=>{if(G.fx)G.fx('event',{k,ev:'tug',...o});},fire=r=>{const s=r.s;return Math.max(s.dmg*s.aspd*(1+s.critC*(s.critD-1)),(r.evs&&r.evs.dps)||0);};
/* afstand van de kist bij deel p van de baan */
TG.box=(r,p)=>r.s.range*(K.near+(K.far-K.near)*Math.max(0,Math.min(1,p)));
{const f=EV.start;EV.start=(r,k)=>{if(k!=='tug')return f(r,k);
  const p=FL.pace(),s=r.evs,z=G.S.btSeen||(G.S.btSeen={}),first=!z.ev_tug,a=.15+G.rnd()*(Math.PI-.3),e=X.add(r,r.bt,'puller',a,X.born(r),1);s.last=k;s.clock=0;if(!e){s.on=null;return false;}
  e.max=Math.max(e.max,fire(r)*K.gun)*p;e.hp=e.max*K.from;Object.assign(e,{evt:k,late:true,p,cd:9,q:0,sp:0,bo:1,opn:1,elc:1,gh:1,w0:1,pu:0,T0:K.t*p*(first?1.4:1)});
  s.on={k,p,list:[e],A:a};z.ev_tug=1;say('start',{first,a,p});return true;};}
A.puller=(r,e,dt)=>{e.cd=9;const to=r.s.range*K.rope+TG.box(r,e.hp/e.max);
  if(!e.pu){e.gh=1;e.d=Math.max(to,e.d-30/e.p*dt);X.turn(e,e.a);if(e.d<=to+.01){e.pu=1;e.gh=0;say('hook',{x:e.x,y:e.y});}return;}
  e.hp+=e.max*dt/e.T0*(e.sl>0?.6:1);if(e.hp>=e.max){e.dead=e.done=true;say('end',{});say('tlost',{x:e.x,y:e.y,a:e.a});return;}
  e.d+=(to-e.d)*Math.min(1,dt/e.p*7);X.turn(e,e.a);};
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(e.k!=='puller'||r.over)return;r.hp=Math.min(r.s.hp,r.hp+r.s.hp*K.heal);say('tgot',{x:e.x,y:e.y,a:e.a,d:Math.max(4,e.d-r.s.range*K.rope)});};}
if(typeof module!=='undefined'&&module.exports)module.exports=TG;
})(typeof window!=='undefined'?window:globalThis);
