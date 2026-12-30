/* VECTOR BASTION - Reactions: two effects on the same enemy react. Load after the last file that wraps G.step, before reactions-draw.js.
   Rules only, so the simulator needs nothing else. An effect only counts when the player owns its source.
   To add a source (a weapon tree, a tower): make now() of an element in RX.ELEM true, add the weapon to WEAPON,
   or set e.rx_<element> = r.t + seconds on the enemy.
   To add a Reaction: one entry in RX.LIST with a look in reactions-draw.js (LKUI.RXLOOK[id]). */
(function (root) {
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,RX=LK.RX={},TAU=Math.PI*2,FAR=118;
const K=RX.K={power:1.5,hold:4,spread:16,wait:6,gap:1.2,lv:[0,25,100,300,700],grow:.08,boss:.12};   /* seconds an effect stays on an enemy for a Reaction, how far it jumps when that enemy is destroyed, seconds before the same enemy reacts again, seconds between two of the same Reaction, uses per level, strength per level, share of the damage a boss takes */
/* what a special weapon leaves on everything it hits */
const WEAPON={inferno:'fire',cryo:'cold',venom:'poison',tesla:'shock',magnet:'grip',ironwood:'grip'};
const has=(r,e,el)=>e['rx_'+el]>r.t;
const uw=(r,id)=>r.uw[id]&&r.uw[id].on>0;
RX.ELEM={
  fire:{n:'Fire',col:'#ff8a3c',now:(r,e)=>e.brn>0},
  cold:{n:'Cold',col:'#9fe8ff',now:(r,e)=>e.fz>0||e.sl>0||e.chT>0||e.slT>0||e.plT>0||uw(r,'chrono')&&e.d<=r.s.range},
  poison:{n:'Poison',col:'#b4f03c',now:(r,e)=>e.vt>0||uw(r,'poison')&&e.d<=r.s.range+15},
  shock:{n:'Shock',col:'#c79bff',now:()=>false},
  grip:{n:'Grip',col:'#7d95ff',now:(r,e)=>e.mag>0||e.spl>0||uw(r,'hole')&&(r.hx-e.x)**2+(r.hy-e.y)**2<G.uwVal('hole',0)**2}};
const open=o=>!o.dead&&!(o.gh>0)&&!(o.po>0);
const around=(r,x,y,R)=>r.e.filter(o=>open(o)&&(o.x-x)**2+(o.y-y)**2<(R+o.sz*.5)**2);
/* a share of the enemy's own health: it stays worth something late in the game, and bosses only feel a little of it */
const cut=(r,o,p)=>G.hurt(r,o,o.max*p*K.power*(o.T.boss?K.boss:1),'dot');
const light=o=>!o.T.heavy&&!o.T.stop&&!o.T.boss;
const move=(o,d,a)=>{o.d=d;if(a!==undefined){o.a=a;o.c=Math.cos(a);o.s=Math.sin(a);}o.x=o.c*o.d;o.y=o.s*o.d;};
const nearest=(r,x,y,n,R,skip)=>around(r,x,y,R).filter(o=>o!==skip).sort((a,b)=>(a.x-x)**2+(a.y-y)**2-(b.x-x)**2-(b.y-y)**2).slice(0,n);
/* something that goes on after the Reaction: every `every` seconds `run` is called, `n` times */
const later=(r,every,n,run)=>(r.rxz=r.rxz||[]).push({t:every,every,n,run});
const shatter=(r,e,m,lv)=>{e.rxb=0;const R=lv>=3?14:11,x=e.x,y=e.y;for(const o of around(r,x,y,R))cut(r,o,(o===e?.25:.09)*m);RX.show({k:'shatter',x,y,R,lv});};
RX.LIST=[
 {id:'steam',n:'Steam Burst',a:'fire',b:'cold',d:'A burst of steam throws enemies back.',
  run(r,e,m,lv){const R=15+(lv>=3?3:0),x=e.x,y=e.y,push=lv>=5?18:13;
    for(const o of around(r,x,y,R)){if(!o.T.heavy&&!o.T.stop){o.d=Math.min(FAR,o.d+push*(o.T.boss?.2:1));o.x=o.c*o.d;o.y=o.s*o.d;}cut(r,o,.08*m);}
    RX.show({k:'steam',x,y,R,lv});}},
 {id:'blast',n:'Toxic Blast',a:'fire',b:'poison',d:'A poison cloud explodes and spreads the poison.',
  run(r,e,m,lv){const R=14+(lv>=3?3:0),x=e.x,y=e.y;
    for(const o of around(r,x,y,R)){o.rx_poison=r.t+(lv>=5?5:3);cut(r,o,.16*m);}
    RX.show({k:'blast',x,y,R,lv});}},
 {id:'conduct',n:'Conduct',a:'cold',b:'shock',d:'The current jumps through every chilled enemy and stuns it.',
  run(r,e,m,lv){const max=lv>=5?10:lv>=3?8:6,pts=[[e.x,e.y]],todo=r.e.filter(o=>o!==e&&open(o)&&has(r,o,'cold'));let c=e;const hit=[e];
    while(hit.length<max&&todo.length){let b=0,bd=1e9;for(let i=0;i<todo.length;i++){const q=(todo[i].x-c.x)**2+(todo[i].y-c.y)**2;if(q<bd){bd=q;b=i;}}if(bd>40*40)break;c=todo.splice(b,1)[0];hit.push(c);pts.push([c.x,c.y]);}
    for(const o of hit){if(!o.T.heavy&&!o.T.boss)o.snT=Math.max(o.snT||0,.5);cut(r,o,.1*m);}
    RX.show({k:'conduct',pts,lv});}},
 {id:'plasma',n:'Plasma Core',a:'fire',b:'shock',d:'A core of plasma stays behind and burns what comes near.',
  run(r,e,m,lv){const R=9+(lv>=3?3:0),x=e.x,y=e.y,n=lv>=5?7:5;
    later(r,.3,n,()=>{for(const o of around(r,x,y,R))cut(r,o,.035*m);});
    RX.show({k:'plasma',x,y,R,lv,l:.3*n+.2});}},
 {id:'brittle',n:'Brittle',a:'cold',b:'poison',d:'The enemy turns brittle. The next heavy hit shatters it.',
  run(r,e,m,lv){e.rxb=r.t+(lv>=5?8:5);e.rxbm=m;e.rxbl=lv;e.rxhp=e.hp;RX.show({k:'brittle',e,lv,l:(lv>=5?8:5)});}},
 {id:'nerve',n:'Nerve Storm',a:'poison',b:'shock',d:'Poisoned nerves fire: enemies stumble backwards.',
  run(r,e,m,lv){const list=[e,...nearest(r,e.x,e.y,lv>=5?6:lv>=3?4:3,20,e)];
    for(const o of list){cut(r,o,.05*m);if(!o.dead&&light(o)){o.rxw=r.t+1.2;RX.show({k:'nerve',e:o,lv,l:1.2});}}}},
 {id:'meteor',n:'Meteor',a:'fire',b:'grip',d:'The held enemy is flung as a burning stone at another.',
  run(r,e,m,lv){const t=nearest(r,e.x,e.y,1,45,e)[0]||e,x=e.x,y=e.y,tx=t.x,ty=t.y,R=lv>=3?12:9;
    later(r,.4,1,()=>{for(const o of around(r,tx,ty,R))cut(r,o,.13*m);RX.show({k:'impact',x:tx,y:ty,R,lv});});
    RX.show({k:'meteor',x,y,tx,ty,lv,l:.4});}},
 {id:'wall',n:'Ice Wall',a:'cold',b:'grip',d:'The enemy freezes into a block that stops the ones around it.',
  run(r,e,m,lv){const R=lv>=3?13:10,n=lv>=5?8:6,x=e.x,y=e.y;if(!e.T.boss)e.snT=Math.max(e.snT||0,n*.25);
    later(r,.25,n,()=>{for(const o of around(r,x,y,R)){if(light(o))o.snT=Math.max(o.snT||0,.3);cut(r,o,.015*m);}});
    RX.show({k:'wall',x,y,R,lv,l:.25*n+.3});}},
 {id:'contagion',n:'Contagion',a:'poison',b:'grip',d:'Threads carry the poison to the enemies nearby.',
  run(r,e,m,lv){const list=[e,...nearest(r,e.x,e.y,lv>=5?7:lv>=3?5:4,26,e)];for(const o of list)o.rx_poison=r.t+4;
    later(r,.6,4,()=>{for(const o of list)if(open(o))cut(r,o,.03*m);});
    RX.show({k:'contagion',list,lv,l:2.4});}},
 {id:'rail',n:'Rail Bolt',a:'shock',b:'grip',d:'A straight bolt from the tower goes through the held enemy and on.',
  run(r,e,m,lv){const a=Math.atan2(e.y,e.x),c=Math.cos(a),s=Math.sin(a),w=lv>=3?5:3.5,L=r.s.range+15;
    for(const o of r.e)if(open(o)&&o.x*c+o.y*s>0&&Math.abs(o.y*c-o.x*s)<w+o.sz*.5)cut(r,o,.13*m);
    RX.show({k:'rail',x:c*L,y:s*L,w,lv});
    if(lv>=5){const x=e.x,y=e.y;later(r,.15,1,()=>{for(const o of around(r,x,y,10))cut(r,o,.08*m);RX.show({k:'impact',x,y,R:10,lv,col:'#7d95ff'});});}}}];
RX.BY={};for(const q of RX.LIST)RX.BY[q.id]=q;
D.SYS.push({id:'react',lv:18,n:'Reactions',i:'uw',d:'Two effects on the same enemy now react. Fire, cold, poison, shock and grip come from your weapon, cards and Ultimate Weapons.'});D.SYSL.react=18;
RX.show=f=>{if(RX.fx)RX.fx(f);};
RX.uses=id=>(G.S.rx||{})[id]||0;
RX.level=id=>{const n=RX.uses(id);let l=0;while(l<K.lv.length&&n>=K.lv[l])l++;return Math.max(1,l);};
function trigger(r,e,q){
  const S=G.S,n=RX.uses(q.id),was=RX.level(q.id);S.rx[q.id]=n+1;const lv=RX.level(q.id);
  e.rxT=r.t+K.wait;(r.rxg=r.rxg||{})[q.id]=r.t+K.gap;
  q.run(r,e,(1+K.grow*(lv-1))*((q.a==='cold'||q.b==='cold')&&r.s.w&&r.s.w.id==='cryo'&&r.s.w.deep?1+.06*r.s.w.deep:1)*(q.a==='shock'||q.b==='shock'?1+.06*([r.s.w,r.s.w2].find(u=>u&&u.id==='tesla'&&u.static)||{static:0}).static:1),lv);
  if(!n)G.emit('reaction',{q,lv,first:true});else if(lv>was)G.emit('reaction',{q,lv});
}
/* what Reactions left behind: zones and delayed hits, brittle enemies and stumbling ones */
function follow(r,dt){
  const z=r.rxz;if(z)for(let i=z.length-1;i>=0;i--){const q=z[i];if((q.t-=dt)>0)continue;q.t+=q.every;q.run();if(--q.n<=0)z.splice(i,1);if(r.over)return;}
  for(let i=0;i<r.e.length;i++){const e=r.e[i];if(!open(e))continue;
    if(e.rxb>r.t){const lost=e.rxhp-e.hp;e.rxhp=e.hp;if(lost>=e.max*(e.T.boss?.02:.08)){shatter(r,e,e.rxbm,e.rxbl);if(r.over)return;}}
    if(e.rxw>r.t&&e.d<FAR)move(e,Math.min(FAR,e.d+e.sp*dt*1.8));}
}
RX.step=function(r,dt){
  if(r.over||r.trial||!G.has('react'))return;const S=G.S;if(!S.rx)S.rx={};
  follow(r,dt);if(r.over||G.run!==r)return;
  for(let i=0;i<r.e.length;i++){const e=r.e[i];if(!open(e)||e.rxT>r.t||e.d>r.s.range+15)continue;
    for(const k in RX.ELEM)if(RX.ELEM[k].now(r,e))e['rx_'+k]=r.t+K.hold;
    for(const q of RX.LIST){if(r.rxg&&r.rxg[q.id]>r.t)continue;if(has(r,e,q.a)&&has(r,e,q.b)){trigger(r,e,q);break;}}
    if(r.over||G.run!==r)return;}
};
{const f=G.step;G.step=function(r,dt){f(r,dt);if(G.run===r)RX.step(r,dt);};}
/* a weapon marks what it hits; the Arc Lightning and Spark marks sit in combat.js */
{const f=G.hurt;G.hurt=function(r,e,d,src,c){if(src==='weapon'&&r.s.tw)for(const id in r.s.tw)if(WEAPON[id])e['rx_'+WEAPON[id]]=r.t+K.hold;return f(r,e,d,src,c);};}
/* an enemy that is destroyed passes its effects on to the ones next to it */
{const f=G.onKill;G.onKill=function(r,e,src){if(f)f(r,e,src);if(r.trial||!G.has('react'))return;
  for(const k in RX.ELEM)if(has(r,e,k)||RX.ELEM[k].now(r,e))for(const o of r.e)if(o!==e&&open(o)&&(o.x-e.x)**2+(o.y-e.y)**2<K.spread**2)o['rx_'+k]=Math.max(o['rx_'+k]||0,r.t+K.hold);};}
{const f=G.fresh;G.fresh=()=>{const S=f();S.rx={};return S;};}
{const f=G.clean;G.clean=()=>{f();const S=G.S;if(!S.rx||typeof S.rx!=='object')S.rx={};};}
if(typeof module!=='undefined'&&module.exports)module.exports=RX;
})(typeof window!=='undefined'?window:globalThis);
