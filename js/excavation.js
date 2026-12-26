/* VECTOR BASTION - event Excavation, vanaf wave 7. Laden na shuffle.js. Alleen regels; beeld en klikken in excavation-draw.js.
   Een blok van 5 bij 4 vakken blijft een tijdje onder de toren hangen. In drie vakken zit goud, het diepste is het meest waard. Alleen vakken die open liggen kunnen stuk, dus de toren graaft een gang.
   Klik een vak: de toren graaft daarheen, eerst langs de kortste weg. Zonder klik schiet hij alleen als er niets anders is, naar het dichtste goud. Niets doen kost niets.
   Een lichaam: zijn hp is alles wat er nog staat, schade gaat naar het vak dat aan de beurt is. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,FL=LK.FL,EV=LK.EV,X=BT.x,A=BT.api.ACT,DIG=LK.DIG={};
const K=EV.K.quarry={w:7,t:21,nx:5,ny:4,near:.66,cell:.1,gun:1.9,hp:.45,calm:16,part:.35,gold:[[1,4,3],[2,5,4],[3,10,8]]};   /* t = echte seconden; near = plek, cell = maat van een vak, als deel van het bereik; gun = seconden gewoon vuur per vak; calm, part = voor deze wave hooguit in zo'n deel van de gevechten, en een keer; gold = rij, coins, cash */
EV.INFO.quarry={n:'Excavation',k:'quarry',c:'#ffd166',d:'Tap a gold cell. Your tower digs a path to it.',won:'Block cleared',end:'The block drifts away'};
const base={sides:4,no:1,nw:1,sub:1,heavy:1,atk:0,spd:0};
D.EN.quarry={...base,n:'Block',hp:K.hp,size:3,col:'#ffd166',cash:0,coin:4,d:'Holds gold in three of its cells.'};
D.EN.nugget={...base,n:'Gold',hp:1,size:2.4,col:'#ffd166',cash:0,coin:0,d:'Pays coins and cash.'};
const T=K.gold.map(q=>({...D.EN.nugget,coin:q[1],cash:q[2]})),N=K.nx*K.ny,say=(k,o)=>{if(G.fx)G.fx('event',{k,ev:'quarry',...o});};
const cur=DIG.cur=r=>{const o=r&&r.evs&&r.evs.on,e=o&&o.k==='quarry'&&o.list[0];return e&&!e.dead?e:null;};
const nb=i=>{const x=i%K.nx,l=[];if(i>=K.nx)l.push(i-K.nx);if(x)l.push(i-1);if(x<K.nx-1)l.push(i+1);if(i+K.nx<N)l.push(i+K.nx);return l;};
const free=DIG.free=(e,i)=>e.ce[i]>0&&(i<K.nx||nb(i).some(j=>e.ce[j]<=0));
/* kortste weg van een open vak naar vak g; de eerste ervan is aan de beurt */
const way=DIG.way=(e,g)=>{const from=new Map([[g,-1]]),q=[g];while(q.length){const i=q.shift();if(free(e,i)){const l=[];for(let k=i;k>=0;k=from.get(k))l.push(k);return l;}for(const j of nb(i))if(e.ce[j]>0&&!from.has(j)){from.set(j,i);q.push(j);}}return [];};
const next=e=>{let b=null;for(const i of Object.keys(e.au).map(Number))if(e.ce[i]>0){const l=way(e,i);if(l.length&&(!b||l.length<b.length))b=l;}return b||[];};
/* midden van een vak op het veld */
const at=DIG.at=(r,e,i)=>{const s=r.s.range*K.cell,u=e.bd+(Math.floor(i/K.nx)-(K.ny-1)/2)*s,v=(i%K.nx-(K.nx-1)/2)*s,c=Math.cos(e.ba),q=Math.sin(e.ba);return [c*u-q*v,q*u+c*v];};
const aim=(r,e)=>{if(!(e.goal>=0)||!(e.ce[e.goal]>0)){e.goal=-1;e.path=next(e);}else e.path=way(e,e.goal);const i=e.path.length?e.path[0]:2,[x,y]=at(r,e,i);e.d=Math.hypot(x,y);X.turn(e,Math.atan2(y,x));};
/* de eerste waves kennen bijna geen andere events: zonder rem kwam hij daar elk gevecht terug */
{const f=EV.pick;EV.pick=r=>{const k=f(r);if(k!=='quarry'||!(G.S.btSeen||{}).ev_quarry||r.tier>1||r.wave>=K.calm)return k;const v=Math.sin(((G.S.st.runs||0)+1)*91.7)*43758.5453;return r.evs.last==='quarry'||v-Math.floor(v)>K.part?null:k;};}
{const f=EV.start;EV.start=(r,k)=>{if(k!=='quarry')return f(r,k);
  const p=FL.pace(),s=r.evs,z=G.S.btSeen||(G.S.btSeen={}),first=!z.ev_quarry,a=Math.PI/2+(G.rnd()-.5)*.24,B=X.born(r)+r.s.range*.3,e=X.add(r,r.bt,'quarry',a,B,1);s.last=k;s.clock=0;if(!e){s.on=null;return false;}
  const q=r.s,h=Math.max(e.max,Math.max(q.dmg*q.aspd*(1+q.critC*(q.critD-1)),s.dps||0)*K.gun)*p,au={},c=[0,1,2,3,4];
  for(let i=0;i<3;i++){const x=c.splice(Math.floor(G.rnd()*c.length),1)[0];au[K.gold[i][0]*K.nx+x]=i;}
  Object.assign(e,{evt:k,late:true,p,cd:9,q:0,sp:0,bo:1,opn:1,elc:1,gh:1,w0:1,shut:1,ba:a,bd:B,ch:h,ce:Array(N).fill(h),au,goal:-1,got:0,T0:K.t*p*(first?1.4:1)});e.hp=e.max=e.lh=h*N;e.sz=r.s.range*K.cell*.8;e.TT=e.T0;
  s.on={k,p,list:[e],A:a};z.ev_quarry=1;aim(r,e);say('start',{first,a,p});return true;};}
const open=(r,e,i)=>{const [x,y]=at(r,e,i),g=e.au[i];e.ce[i]=0;say('qcell',{x,y,g});if(g===undefined)return;e.got++;const o=X.add(r,r.bt,'nugget',Math.atan2(y,x),Math.hypot(x,y),1);if(o){o.T=T[g];o.hp=1;o.gh=0;o.evt='quarry';G.hurt(r,o,1e9,'dot');}};
A.quarry=(r,e,dt)=>{e.cd=9;const to=r.s.range*K.near,v=dt/e.p;
  if(!e.pu){e.gh=1;e.bd=Math.max(to,e.bd-38*v);aim(r,e);if(e.bd<=to+.01){e.pu=1;e.gh=0;}return;}
  let h=e.lh-e.hp;e.lh=e.hp;
  while(h>0&&e.path.length){const i=e.path[0],c=Math.min(h,e.ce[i]);e.ce[i]-=c;h-=c;if(e.ce[i]>e.ch*1e-6)break;open(r,e,i);aim(r,e);}
  if(e.got>=3){e.gh=0;G.hurt(r,e,1e9,'dot');if(!e.dead)e.dead=true;return;}
  e.hp=e.lh=e.ce.reduce((a,b)=>a+b,0);
  e.T0-=dt;if(e.T0<=0){e.gh=1;if(r.tgt===e)r.tgt=null;if(!e.aw){e.aw=1;say('end',{});}e.bd+=45*v;aim(r,e);if(e.bd>X.born(r)+r.s.range*.3)e.dead=e.done=true;return;}
  aim(r,e);};
/* klik op vak i: daarheen graven */
DIG.tap=(r,i)=>{const e=cur(r);if(!e||!e.pu||e.T0<=0)return false;if(!(e.ce[i]>0))return true;e.goal=i;aim(r,e);r.tgt=e;return true;};
/* in een klap kapot: al het goud telt */
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(e.k!=='quarry'||r.over)return;for(const i in e.au)if(e.ce[i]>0)open(r,e,+i);say('qall',{e});};}
if(typeof module!=='undefined'&&module.exports)module.exports=DIG;
})(typeof window!=='undefined'?window:globalThis);
