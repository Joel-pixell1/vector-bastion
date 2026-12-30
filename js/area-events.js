/* VECTOR BASTION - elk gebied heeft een eigen event. Laden na apex.js. Alleen regels; beeld in area-events-draw.js.
   Steeds een ding dat van de rand binnenkomt, zich vastzet en iets met het gebied doet zolang het staat. Vernietig je het op tijd, dan werkt het gebied een moment voor jou.
   De toren gaat er zelf achteraan als hij er goed voor staat (auto-aim.js), net als bij de andere events.
   r.op.ae = het event dat nu in het gebied ingrijpt, r.op.ab = seconden dat het gebied voor jou werkt; de gebieden in operations.js lezen die twee. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,FL=LK.FL,EV=LK.EV,OP=LK.OP,X=BT.x,A=BT.api.ACT,{fx,adiff}=OP.x,AE=LK.AE={};
const K=AE.K={w:24,share:.4,t:16,gun:7,hp:6,cash:22,coin:9,boost:12,all:.45,boss:.012,melt:{atk:2,min:.06,max:.12},vault:{sh:4,every:4,coin:22}};
/* at = plek als deel van het bereik; hold = zolang het staat (elke stap), win = vernietigd, fail = te laat */
const all=(r,k,f)=>{for(const e of r.e.slice())if(!e.dead&&!e.evt&&!(e.gh>0)&&e.d<=r.s.range&&(!f||f(e)))G.hurt(r,e,e.max*(e.T.boss?K.boss:k),'dot');};
const boost=r=>{r.op.ab=K.boost*FL.pace();};
const KIND=AE.KIND={
 frost:{k:'vault',n:'Frozen Vault',at:.6,c:'#9fe8ff',d:'Full of coins. Break the ice before it sinks away.',won:'Vault opened',end:'The vault sank away',coin:K.vault.coin,
  hold(r,e,dt){e.ic=(e.ic||0)+dt/e.p;if(e.ic>=K.vault.every){e.ic=0;e.sh=Math.max(e.sh,K.vault.sh);fx({k:'shell',x:e.x,y:e.y});}}}
};
const OF={};
const add=AE.add=(a,q)=>{KIND[a]=q;const id=q.id='a_'+a;OF[id]=a;
  D.EN[q.k]={sides:6,no:1,nw:1,sub:1,heavy:1,atk:1,spd:0,n:q.n,hp:K.hp,size:3.5,col:q.c,cash:K.cash,coin:q.coin||K.coin,d:q.d};
  /* niet opsombaar: EV.pick van events.js loopt over INFO en mag deze niet in een ander gebied kiezen */
  Object.defineProperty(EV.INFO,id,{value:q,enumerable:false});
  A[q.k]=(r,e,dt)=>act(r,e,dt,q,a);};
for(const a in KIND)add(a,KIND[a]);
const say=(k,o)=>{if(G.fx)G.fx('event',{k,...o});},here=r=>r.op&&!r.trial?KIND[r.op.a]:null;
{const f=EV.pick;EV.pick=r=>{const q=here(r);if(q&&r.wave>=K.w){const z=G.S.btSeen||{},v=Math.sin((r.wave+EV.salt(r))*53.1+r.tier*7.7)*43758.5453;if(!z['ev_'+q.id]||(r.evs||{}).last!==q.id&&v-Math.floor(v)<K.share)return q.id;}return f(r);};}
{const f=EV.start;EV.start=(r,k)=>{const a=OF[k];if(!a)return f(r,k);const q=here(r);if(!q||q.id!==k)return false;
  const p=FL.pace(),B=X.born(r),s=r.evs,z=G.S.btSeen||(G.S.btSeen={}),first=!z['ev_'+k];const dir=-.25+G.rnd()*(Math.PI+.5);
  const e=X.add(r,r.bt,q.k,dir,B,1);if(!e)return false;const st=r.s,g=Math.max(st.dmg*st.aspd*(1+st.critC*(st.critD-1)),s.dps||0)*K.gun;
  Object.assign(e,{evt:k,late:true,p,cd:9,q:0,sp:0,bo:1,opn:1,elc:1,T0:K.t*p});e.hp=e.max=Math.max(e.max,g)*p;
  s.last=k;s.clock=0;s.on={k,p,list:[e],A:dir};z['ev_'+k]=1;say('start',{ev:k,first,a:dir,p});return true;};}
function act(r,e,dt,q,a){
  e.cd=9;const o=r.op;if(!o||o.a!==a){e.dead=e.done=true;return;}      /* Expedition is verder gereisd */
  const d=Math.max(20,r.s.range*q.at),v=dt*(e.sl>0?.6:1);
  if(!e.on){e.d=Math.max(d,e.d-20/e.p*v);X.turn(e,e.a);if(e.d<=d+.01){e.on=1;say('open',{ev:q.id,x:e.x,y:e.y});}return;}
  if(q.orbit)X.turn(e,e.a+q.orbit*v/e.p);
  e.q+=dt;e.left=1-e.q/e.T0;if(e.left<=0){e.dead=e.done=true;say('end',{ev:q.id});if(q.fail)q.fail(r,e);return;}
  if(q.hold)q.hold(r,e,dt);
}
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);const a=OF[e.evt];if(!a||r.over||!r.op||r.op.a!==a)return;if(KIND[a].win)KIND[a].win(r,e);};}
{const f=G.step;G.step=function(r,dt){const o=r.op;if(o&&!r.trial){if(o.ab>0)o.ab-=dt;const n=r.evs&&r.evs.on,e=n&&OF[n.k]&&n.list[0];o.ae=e&&e.on&&!e.dead?1:null;}f(r,dt);};}
if(typeof module!=='undefined'&&module.exports)module.exports=AE;
})(typeof window!=='undefined'?window:globalThis);
