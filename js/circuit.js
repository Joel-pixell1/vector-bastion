/* VECTOR BASTION - event Circuit, vanaf wave 22. Laden na supply.js. Alleen regels; beeld in circuit-draw.js.
   Vier knooppunten komen van de rand binnen. Ze lichten om de beurt op: klik het verlichte punt op tijd aan en er slaat stroom over van het vorige naar dit punt. Alle vier: het hele veld ontlaadt en je krijgt de beloning.
   De punten zijn altijd dicht (gh), dus ze vangen geen schoten op. Te laat klikken kost niets, dan valt de stroom weg. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,FL=LK.FL,EV=LK.EV,X=BT.x,A=BT.api.ACT,CI=LK.CI={},TAU=Math.PI*2;
const K=EV.K.circuit={w:22,at:.8,t:4.5,arc:.4,near:6,all:.35,boss:.015,cash:5,coin:14,burst:.25};   /* t = echte seconden per punt; arc en all = deel van het leven dat een overslag en de ontlading kosten. ANG: de punten blijven onder de cijfers, knoppen en meldingen boven in het beeld, ook op een telefoon */
EV.INFO.circuit={n:'Circuit',k:'cnode',c:'#7df0ff',d:'Tap each node while it is lit to shock the field.',won:'Circuit complete',end:'The circuit lost its power'};
D.EN.cnode={sides:4,no:1,nw:1,sub:1,heavy:1,atk:1,spd:0,n:'Circuit Node',hp:1,size:3,col:'#7df0ff',cash:0,coin:0,d:'Part of a circuit.'};
const TN={...D.EN.cnode,cash:K.cash},TL={...D.EN.cnode,cash:K.cash,coin:K.coin},ANG=[-.25,.9,2.24,3.39],say=(k,o)=>{if(G.fx)G.fx('event',{k,ev:'circuit',...o});};
const hit=(r,e,k)=>{if(e.dead||e.evt||e.gh>0||e.po>0||e.d>r.s.range)return;G.hurt(r,e,e.max*(e.T.boss?K.boss:k),'dot');};
{const f=EV.start;EV.start=(r,k)=>{if(k!=='circuit')return f(r,k);
  const p=FL.pace(),B=X.born(r),s=r.evs,z=G.S.btSeen||(G.S.btSeen={}),first=!z.ev_circuit,dir=G.rnd()<.5?3:1,i0=Math.floor(G.rnd()*4),j=(G.rnd()-.5)*.2,l=[];
  for(let i=0;i<4;i++){const e=X.add(r,r.bt,'cnode',ANG[(i0+dir*i)%4]+j,B,1);if(!e)break;Object.assign(e,{T:i<3?TN:TL,evt:'circuit',late:true,p,cd:9,q:0,sp:0,bo:1,opn:1,elc:1,gh:1,ci:i,lit:0,T0:K.t*p*(first?1.5:1)});l.push(e);}
  s.last=k;s.clock=0;if(l.length<4){for(const e of l)e.dead=e.done=true;s.on=null;return false;}
  s.on={k,p,list:l,A:l[0].a,at:-1};z.ev_circuit=1;say('start',{first,a:l[0].a,p});return true;};}
/* stroom over de lijn tussen twee punten: raakt wat er vlakbij is */
const arc=(r,a,b)=>{const x=b.x-a.x,y=b.y-a.y,L=x*x+y*y||1;for(const e of r.e.slice()){const u=Math.max(0,Math.min(1,((e.x-a.x)*x+(e.y-a.y)*y)/L)),w=K.near+e.sz*.5;if((a.x+x*u-e.x)**2+(a.y+y*u-e.y)**2<w*w)hit(r,e,K.arc);}say('arc',{x:a.x,y:a.y,x2:b.x,y2:b.y});};
const stop=(r,o)=>{for(const e of o.list)if(!e.dead)e.dead=e.done=true;};
A.cnode=(r,e,dt)=>{const o=r.evs&&r.evs.on;e.cd=9;e.gh=1;if(!o||o.k!=='circuit'){e.dead=e.done=true;return;}
  const d=r.s.range*K.at,mine=r.tgt===e;if(mine)r.tgt=null;
  if(e.ci>o.at&&e.d>d+.01){e.d=Math.max(d,e.d-26/e.p*dt);X.turn(e,e.a);if(e.ci===3&&e.d<=d+.01&&o.at<0){o.at=0;for(const q of o.list){q.lit=q.ci===0?1:0;q.d=d;X.turn(q,q.a);}}return;}
  if(e.ci!==o.at||o.at<0)return;e.lit=1;
  if(!mine){e.q+=dt;e.left=Math.max(0,1-e.q/e.T0);if(e.left<=0){stop(r,o);say('end',{});}return;}
  /* goed geklikt */
  e.lit=2;e.left=undefined;say('node',{x:e.x,y:e.y,i:e.ci});if(e.ci>0)arc(r,o.list[e.ci-1],e);o.at++;if(r.over)return;if(o.at<4){o.list[o.at].lit=1;return;}
  arc(r,e,o.list[0]);for(const q of r.e.slice())hit(r,q,K.all);if(!(r.cbT>0)&&FL.open(r))r.cb=Math.min(.999,(r.cb||0)+K.burst);say('full',{r:r.s.range});if(r.over)return;
  for(const q of o.list){q.gh=0;q.done=q.ci<3;G.hurt(r,q,q.hp*10+1,'dot');q.dead=true;}};
if(typeof module!=='undefined'&&module.exports)module.exports=CI;
})(typeof window!=='undefined'?window:globalThis);
