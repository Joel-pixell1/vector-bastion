/* VECTOR BASTION - event Supply Drop, voor de eerste waves. Laden na early.js. Alleen regels; beeld in supply-draw.js.
   Twee Supply Pods komen van de rand binnen en blijven even hangen, elk met een andere inhoud. Vernietig je er een, dan krijg je die inhoud en vertrekt de andere.
   Een pod is dicht (gh) tot je hem aanklikt: zo vangt hij geen schoten op van wie niet kiest (dat kostte in het eerste uur 20% coins). Er staat geen straf op laten gaan. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,FL=LK.FL,EV=LK.EV,X=BT.x,A=BT.api.ACT,SP=LK.SP={};
const K=EV.K.drop={w:9,at:.68,apart:.5,t:12,gun:4,hp:3,cash:34,coin:13,burst:.4,fix:.35,low:.7,again:2.6};   /* t = echte seconden dat ze blijven, gun = seconden gewoon vuur */
SP.KIND={cash:{n:'Cash',c:'#7dffb0'},coins:{n:'Coins',c:'#ffd166'},burst:{n:'Core Burst',c:'#a9e6ff'},fix:{n:'Repair',c:'#ff8fa3'}};
EV.INFO.drop={n:'Supply Drop',k:'pod',c:'#d6e2f2',d:'Two pods, one choice. Tap the one you want.',won:'Supplies taken',end:'The pods left'};
D.EN.pod={sides:6,no:1,nw:1,sub:1,heavy:1,atk:1,spd:0,n:'Supply Pod',hp:K.hp,size:3,col:'#d6e2f2',cash:0,coin:0,d:'Carries supplies.'};
const T={};const typ=k=>T[k]||(T[k]={...D.EN.pod,cash:k==='cash'?K.cash:0,coin:k==='coins'?K.coin:0});
const say=(k,o)=>{if(G.fx)G.fx('event',{k,...o});};
/* reparatie alleen als je schade hebt, Core Burst alleen als hij nog leeg genoeg is */
SP.kinds=r=>{const l=['cash','coins'];if(r.hp<r.s.hp*K.low)l.push('fix');if(FL.open(r)&&!(r.cbT>0)&&(r.cb||0)<.6)l.push('burst');while(l.length>2)l.splice(Math.floor(G.rnd()*l.length),1);return l;};
/* zolang dit het enige event is (wave 9 tot 16) niet telkens weer */
{const f=EV.pick;EV.pick=r=>{const k=f(r);return k==='drop'&&(r.evs||{}).last==='drop'&&r.evs.clock<EV.K.gap*K.again?null:k;};}
{const f=EV.start;EV.start=(r,k)=>{if(k!=='drop')return f(r,k);
  const p=FL.pace(),dir=.35+G.rnd()*(Math.PI-.7),B=X.born(r),s=r.evs,z=G.S.btSeen||(G.S.btSeen={}),first=!z.ev_drop,st=r.s,g=Math.max(st.dmg*st.aspd*(1+st.critC*(st.critD-1)),s.dps||0)*K.gun,l=[];
  SP.kinds(r).forEach((q,i)=>{const e=X.add(r,r.bt,'pod',dir+(i?1:-1)*K.apart,B,1);if(!e)return;e.hp=e.max=Math.max(e.max,g)*p;Object.assign(e,{T:typ(q),pod:q,evt:'drop',late:true,p,cd:9,q:0,sp:0,bo:1,opn:1,elc:1,gh:1,T0:K.t*p});l.push(e);});
  s.last=k;s.clock=0;if(l.length<2){for(const e of l)e.dead=e.done=true;s.on=null;return false;}
  s.on={k,p,list:l,A:dir};z.ev_drop=1;say('start',{ev:k,first,a:dir,p});return true;};}
A.pod=(r,e,dt)=>{e.cd=9;e.gh=r.tgt===e?0:1;const d=Math.max(18,r.s.range*K.at),v=dt*(e.sl>0?.6:1);
  if(!e.on){e.d=Math.max(d,e.d-20/e.p*v);X.turn(e,e.a);if(e.d<=d+.01)e.on=1;return;}
  e.q+=dt;e.left=Math.max(0,1-e.q/e.T0);if(e.left<=0){e.dead=e.done=true;const o=r.evs&&r.evs.on;if(o&&!o.list.some(q=>!q.dead))say('end',{ev:'drop'});}};
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);const o=r.evs&&r.evs.on;if(e.k!=='pod'||!o||o.k!=='drop'||r.over)return;
  for(const q of o.list)if(q!==e&&!q.dead)q.dead=q.done=true;
  if(e.pod==='burst'){if(!(r.cbT>0))r.cb=Math.min(.999,(r.cb||0)+K.burst);}else if(e.pod==='fix')r.hp=Math.min(r.s.hp,r.hp+r.s.hp*K.fix);};}
if(typeof module!=='undefined'&&module.exports)module.exports=SP;
})(typeof window!=='undefined'?window:globalThis);
