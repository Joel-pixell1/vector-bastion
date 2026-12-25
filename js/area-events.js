/* VECTOR BASTION - elk gebied heeft een eigen event. Laden na apex.js. Alleen regels; beeld in area-events-draw.js.
   Steeds een ding dat van de rand binnenkomt, zich vastzet en iets met het gebied doet zolang het staat. Vernietig je het op tijd, dan werkt het gebied een moment voor jou.
   De toren schiet er uit zichzelf pas op als er niets anders is: de speler klikt het aan, net als bij de andere events.
   r.op.ae = het event dat nu in het gebied ingrijpt, r.op.ab = seconden dat het gebied voor jou werkt; de gebieden in operations.js lezen die twee. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,FL=LK.FL,EV=LK.EV,OP=LK.OP,X=BT.x,A=BT.api.ACT,{fx,adiff}=OP.x,AE=LK.AE={};
const K=AE.K={w:24,share:.4,t:16,gun:7,hp:6,cash:22,coin:9,burst:.35,boost:12,all:.45,boss:.012,melt:{atk:2,min:.06,max:.12},vault:{sh:4,every:4,coin:22}};
/* at = plek als deel van het bereik; hold = zolang het staat (elke stap), win = vernietigd, fail = te laat */
const all=(r,k,f)=>{for(const e of r.e.slice())if(!e.dead&&!e.evt&&!(e.gh>0)&&e.d<=r.s.range&&(!f||f(e)))G.hurt(r,e,e.max*(e.T.boss?K.boss:k),'dot');};
const boost=r=>{r.op.ab=K.boost*FL.pace();};
const KIND=AE.KIND={
 cross:{k:'gate',n:'Checkpoint',at:.72,c:'#ffb347',d:'Enemies on its road get a shield. Destroy it to strike everything on that road.',won:'Road cleared',end:'The checkpoint moved on',
  hold(r,e){for(const o of r.e)if(o!==e&&!o.dead&&!o.T.boss&&!o.evt&&!o.gt&&o.rd===e.road&&o.d<e.d+3){o.gt=1;o.sh=Math.max(o.sh,0)+2;fx({k:'shell',x:o.x,y:o.y});}},
  win(r,e){all(r,.6,o=>o.rd===e.road);}},
 reactor:{k:'breach',n:'Meltdown',at:.56,c:'#ffe27a',d:'A reactor is about to blow. Destroy the breach in time and the blast hits your enemies instead of you.',won:'Meltdown averted',end:'The reactor blew',
  win(r){all(r,K.all);fx({k:'blast',x:0,y:0,r:r.s.range*.9});},
  fail(r,e){const c=K.melt,s=r.s,T=(s.hp*c.min+s.defA)/Math.max(.02,1-s.defP);fx({k:'blast',x:e.x,y:e.y,r:e.d});r.eb.push({x:e.c*5.5,y:e.s*5.5,d:5.5,c:e.c,s:e.s,atk:Math.max(e.atk*c.atk,T),e,cap:c.max});}},
 storm:{k:'eye',n:'Storm Eye',at:.72,c:'#9b8cff',d:'Speeds up every enemy. Destroy it and the arms of the storm cut three times as deep for a while.',won:'The storm is yours',end:'The eye drifted off',orbit:.16,
  hold(r,e,dt){for(const o of r.e)if(o!==e&&!o.T.boss&&OP.x.free(o)&&o.d>16&&!(o.T.stop&&o.d<=o.T.stop+.5)){o.d-=o.sp*.4*dt;X.turn(o,o.a);}},win:boost},
 frost:{k:'vault',n:'Frozen Vault',at:.6,c:'#9fe8ff',d:'Full of coins, but it keeps growing new ice. Break it before it sinks away.',won:'Vault opened',end:'The vault sank away',coin:K.vault.coin,
  hold(r,e,dt){e.ic=(e.ic||0)+dt/e.p;if(e.ic>=K.vault.every){e.ic=0;e.sh=Math.max(e.sh,K.vault.sh);fx({k:'shell',x:e.x,y:e.y});}}},
 dark:{k:'jammer',n:'Jammer',at:.5,c:'#8fa3c8',d:'Blocks your scanner and shortens your sight. Destroy it to see the whole field for a while.',won:'Sight restored',end:'The jammer went silent',win:boost},
 wells:{k:'charger2',n:'Overcharge',at:.7,c:'#ff9ad5',d:'The wells hold twice as many enemies and throw them harder. Destroy it to crush everything they hold.',won:'Wells collapsed',end:'The wells calmed down',
  win(r){all(r,.8,e=>e.gw!==undefined);for(let i=0;i<2;i++)if(r.op.we&&r.op.we[i].n)OP.fling(r,i);}},
 lens:{k:'prism2',n:'Blackout Prism',at:.55,c:'#7df0d8',d:'Closes all your lenses. Destroy it and they come back much larger for a while.',won:'Lenses expanded',end:'The prism faded',win:boost}
};
const OF={};
const add=AE.add=(a,q)=>{KIND[a]=q;const id=q.id='a_'+a;OF[id]=a;
  D.EN[q.k]={sides:6,no:1,nw:1,sub:1,heavy:1,atk:1,spd:0,n:q.n,hp:K.hp,size:3.5,col:q.c,cash:K.cash,coin:q.coin||K.coin,d:q.d};
  /* niet opsombaar: EV.pick van events.js loopt over INFO en mag deze niet in een ander gebied kiezen */
  Object.defineProperty(EV.INFO,id,{value:q,enumerable:false});
  A[q.k]=(r,e,dt)=>act(r,e,dt,q,a);};
for(const a in KIND)add(a,KIND[a]);
const say=(k,o)=>{if(G.fx)G.fx('event',{k,...o});},here=r=>r.op&&!r.trial?KIND[r.op.a]:null;
{const f=EV.pick;EV.pick=r=>{const q=here(r);if(q&&r.wave>=K.w){const z=G.S.btSeen||{},v=Math.sin(r.wave*53.1+r.tier*7.7)*43758.5453;if(!z['ev_'+q.id]||(r.evs||{}).last!==q.id&&v-Math.floor(v)<K.share)return q.id;}return f(r);};}
{const f=EV.start;EV.start=(r,k)=>{const a=OF[k];if(!a)return f(r,k);const q=here(r);if(!q||q.id!==k)return false;
  const p=FL.pace(),B=X.born(r),s=r.evs,z=G.S.btSeen||(G.S.btSeen={}),first=!z['ev_'+k];let dir=-.25+G.rnd()*(Math.PI+.5),road;
  if(a==='cross'||a==='reactor'){const l=(a==='cross'?OP.P.cross.roads:[1,3].map(i=>Math.PI/4*i)).filter(x=>Math.sin(x)>-.2);dir=road=l[Math.floor(G.rnd()*l.length)];}
  const e=X.add(r,r.bt,q.k,dir,B,1);if(!e)return false;const st=r.s,g=Math.max(st.dmg*st.aspd*(1+st.critC*(st.critD-1)),s.dps||0)*K.gun;
  Object.assign(e,{evt:k,late:true,p,cd:9,q:0,sp:0,road,bo:1,opn:1,elc:1,T0:K.t*p});e.hp=e.max=Math.max(e.max,g)*p;
  s.last=k;s.clock=0;s.on={k,p,list:[e],A:dir};z['ev_'+k]=1;say('start',{ev:k,first,a:dir,p});return true;};}
function act(r,e,dt,q,a){
  e.cd=9;const o=r.op;if(!o||o.a!==a){e.dead=e.done=true;return;}      /* Expedition is verder gereisd */
  const d=a==='reactor'?Math.max(OP.P.reactor.min,r.s.range*q.at):Math.max(20,r.s.range*q.at),v=dt*(e.sl>0?.6:1);
  if(!e.on){e.d=Math.max(d,e.d-20/e.p*v);X.turn(e,e.a);if(e.d<=d+.01){e.on=1;say('open',{ev:q.id,x:e.x,y:e.y});}return;}
  if(q.orbit)X.turn(e,e.a+q.orbit*v/e.p);
  e.q+=dt;e.left=1-e.q/e.T0;if(e.left<=0){e.dead=e.done=true;say('end',{ev:q.id});if(q.fail)q.fail(r,e);return;}
  if(q.hold)q.hold(r,e,dt);
}
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);const a=OF[e.evt];if(!a||r.over||!r.op||r.op.a!==a)return;if(KIND[a].win)KIND[a].win(r,e);if(FL.open(r)&&!(r.cbT>0))r.cb=Math.min(.999,(r.cb||0)+K.burst);};}
{const f=G.step;G.step=function(r,dt){const o=r.op;if(o&&!r.trial){if(o.ab>0)o.ab-=dt;const n=r.evs&&r.evs.on,e=n&&OF[n.k]&&n.list[0];o.ae=e&&e.on&&!e.dead?1:null;}f(r,dt);};}
if(typeof module!=='undefined'&&module.exports)module.exports=AE;
})(typeof window!=='undefined'?window:globalThis);
