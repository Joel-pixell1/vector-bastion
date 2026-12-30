/* VECTOR BASTION - arena 4 Crystal Caves, 5 Dune Sea en 6 Toxic Marsh: hun vijanden, bosses en kaarten. Laden na arena-foes.js. Alleen regels; beeld in arenas-mid-draw.js. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,BT=LK.BT,AN=LK.AN,X=BT.x,TAU=Math.PI*2,{fx}=LK.OP.x,{near,seen,power,hitD}=AN.x,cf=AN.x.fx;
const pal=(e,o,q)=>(o.x-e.x)**2+(o.y-e.y)**2<q*q;

AN.land('crystal',{n:'Crystal Caves',c:'#b48cff',s:'Armor and links',d:'Enemies hide behind crystal, or protect each other.',
 foes:{
  facet:{n:'Facet',w0:5,hp:1.5,atk:1.3,spd:7,size:2.5,sides:4,col:'#c3a2ff',max:3,d:'Closes and opens again. While it is closed, little damage gets through.',act(r,e,dt){if((e.q-=dt)<=0){e.cl=e.cl?0:1;e.sok=e.cl?.25:0;e.q=e.cl?1.6:2.2;}}},
  geode:{n:'Geode',w0:22,hp:2.6,atk:1.5,spd:5,size:3.1,sides:8,col:'#8f7bff',max:2,d:'Breaks open when destroyed. Three Swarmlings fly out.',die(r,e){if(e.d<9)return;for(const a of [-.3,0,.3])X.add(r,r.bt,'swarm',e.a+a,e.d,1.4);fx({k:'arstop',x:e.x,y:e.y,c:'#8f7bff'});}},
  resonator:{n:'Resonator',w0:36,hp:2.4,atk:1,spd:5.5,size:2.8,sides:3,col:'#e0b0ff',max:1,d:'Links to three enemies near it. They take less damage until it is destroyed.',act(r,e,dt){if((e.q-=dt)>0)return;e.q=.4;const R=r.s.range*.45;e.lk=r.e.filter(o=>o!==e&&!o.dead&&!(o.gh>0)&&!o.T.boss&&o.k!=='swarm'&&o.k!=='resonator'&&pal(e,o,R)).sort((a,b)=>(a.x-e.x)**2+(a.y-e.y)**2-(b.x-e.x)**2-(b.y-e.y)**2).slice(0,3);for(const o of e.lk)o.lnk=r.t+.5;}}
 },
 boss:{id:'prismarch',n:'Prismarch',d:'Closes like a mirror and fires all around. Strike when it opens',X:'mirror',A(r,e){AN.rows(r,e,2,5);},B(r,e){AN.ring(r,e,10);AN.fan(r,e,3);}}});

AN.land('dune',{n:'Dune Sea',c:'#e6bd62',s:'Hidden under sand',d:'Enemies dig under the sand, circle your tower and send copies ahead.',
 foes:{
  dervish:{n:'Dervish',w0:5,hp:1.3,atk:1.1,spd:6.5,size:2.4,sides:3,col:'#ffd27a',max:3,d:'Circles your tower and fires while it turns.',act(r,e,dt){if(e.dv===undefined){e.dv=G.rnd()<.5?-1:1;e.q=1.5;}if(e.d>r.s.range*1.02||e.d<13)return;X.turn(e,e.a+e.dv*dt*Math.min(1.1,22/e.d));if((e.q-=dt)<=0){e.q=2.4;X.shotAt(r,e,e.a,e.d,.7,.015);}}},
  burrower:{n:'Burrower',w0:20,hp:1.9,atk:1.6,spd:7,size:2.6,sides:5,col:'#d9a24a',max:2,d:'Digs in at the edge of your range and comes up close to your tower.',act(r,e){const R=r.s.range;if(e.st===0&&e.d<=R){e.st=5;e.v0=AN.base(e);e.gh=1;X.speed(e,e.v0*1.7);fx({k:'arsink',x:e.x,y:e.y,c:'#d9a24a'});}else if(e.st===5&&e.d<=R*.48){e.st=3;e.gh=0;X.speed(e,e.v0);fx({k:'arsink',x:e.x,y:e.y,c:'#d9a24a',up:1});}}},
  mirage:{n:'Mirage',w0:34,hp:2.1,atk:1.5,spd:7,size:2.6,sides:4,col:'#fff0b8',max:2,d:'Sends two copies ahead. They look real but do no damage.',act(r,e){if(e.cp||e.st!==0||e.d>r.s.range*.92)return;e.st=3;for(const a of [-.4,.4]){const o=AN.kid(r,'mirage',e.a+a,Math.max(14,e.d-4),.12);if(o)o.atk=0;}fx({k:'arjump',x:e.x,y:e.y,x2:e.x,y2:e.y,c:'#fff0b8'});}}
 },
 boss:{id:'sirocco',n:'Sirocco',d:'Races around the tower while firing. Hurt it enough and it stops',X:'circle',A(r,e){AN.rows(r,e,3,4);},B(r,e){for(let i=0;i<8;i++)LK.BT.BX.shot(r,e,e.a+(i-3.5)*.22,e.d+2+i*1.5,BT.BK.salvo.atk,AN.B.cap);}}});

AN.land('marsh',{n:'Toxic Marsh',c:'#8fe07a',s:'Healing enemies',d:'Enemies heal themselves and each other. Finish them quickly.',
 foes:{
  creeper:{n:'Creeper',w0:5,hp:1.5,atk:1.3,spd:6.5,size:2.5,sides:5,col:'#8fe07a',max:3,d:'Grows its health back as soon as nothing hits it.',act(r,e,dt){if(e.hl===undefined)e.hl=e.hp;if(e.hp<e.hl-1e-9*e.max)e.q=1.2;else if((e.q-=dt)<=0&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+e.max*.09*dt);e.hl=e.hp;}},
  bloater:{n:'Bloater',w0:21,hp:2.4,atk:1.3,spd:5.5,size:3.1,sides:8,col:'#c6e86a',max:2,d:'Bursts when destroyed. Its gas heals the enemies around it.',die(r,e){let n=0;for(const o of r.e)if(o!==e&&!o.dead&&!o.T.boss&&pal(e,o,17)){o.hp=Math.min(o.max,o.hp+o.max*.3);n++;}fx({k:'argas',x:e.x,y:e.y,c:'#c6e86a',n});}},
  spitter:{n:'Spitter',w0:35,hp:2.1,atk:1.2,spd:7,size:2.7,sides:3,col:'#58d68d',max:1,d:'Stops at a distance and spits acid four times before it comes closer.',act(r,e,dt){if(e.st===0){if(e.d>r.s.range*.72)return;e.st=5;e.q=1.6;e.n=4;AN.halt(e);}if(e.st!==5||(e.q-=dt)>0)return;if(e.n--<=0){e.st=3;AN.on(e);return;}e.q=2.8;X.shotAt(r,e,e.a,e.d,1.1,.03);}},
  pod:{n:'Pod',sub:1,hp:1,atk:.4,spd:0,size:2.6,sides:8,col:'#a7f08c',d:'Heals Miasma until it is destroyed.',act(r,e){if(!e.par||e.par.dead)e.dead=true;}}
 },
 boss:{id:'miasma',n:'Miasma',d:'Grows two pods that heal it. Destroy both to stop it',X:'kids',kid:'pod',kidHp:2.5,heal:.012,soak:.5,A(r,e){AN.rows(r,e,2,5);},B(r,e){for(let i=0;i<7;i++)X.add(r,r.bt,'swarm',e.a+(i-3)*.12,e.d+(i%2)*3,1.2);}}});

/* ---------- KAARTEN ---------- */
const C=AN.CK={splint:5,refract:[12,5],gust:[10,20],hoard:10,ray:[8,3.2],acid:[10,3,5],spore:[6,10,4],regrow:10};
for(const k of ['xSplint','xSkin','xRefract','xGust','xHoard','xSunray','xAcid','xSpore','xRegrow'])AN.EFF[k]=1;
const tick=(a,k,t,dt,first)=>{if(a[k]===undefined)a[k]=first;return (a[k]-=dt)<=0;};
AN.tick=tick;
AN.KILL.xSplint=(r,a,v,e)=>{if(a.bz||(a.spl=(a.spl||0)+1)<C.splint)return;a.spl=0;a.bz=1;const l=r.e.filter(o=>o!==e&&!o.dead&&!(o.gh>0)).sort((p,q)=>(p.x-e.x)**2+(p.y-e.y)**2-(q.x-e.x)**2-(q.y-e.y)**2).slice(0,3);for(const o of l){cf(a,{k:'dart',x:e.x,y:e.y,X:o.x,Y:o.y,l:.3,c:'#c3a2ff'});G.hurt(r,o,power(r.s)*v,'rail');}a.bz=0;};
AN.FX.xSkin=(r,a,v)=>{if(a.skW!==r.wave){a.skW=r.wave;r.block=Math.max(r.block||0,Math.floor(v+1e-9));}};
AN.FX.xRefract=(r,a,v,dt,s)=>{if(!tick(a,'rf',0,dt,3))return;let e=near(r);if(!e)return;a.rf=C.refract[0];const l=[],p=[[0,0]];for(let i=0;i<C.refract[1]&&e;i++){l.push(e);p.push([e.x,e.y]);let b=null,m=1e9;for(const o of r.e)if(!o.dead&&!(o.gh>0)&&!l.includes(o)){const q=(o.x-e.x)**2+(o.y-e.y)**2;if(q<m){m=q;b=o;}}e=b;}cf(a,{k:'path',p,l:.55,c:'#c3a2ff'});for(const o of l)G.hurt(r,o,power(s)*v,'rail');};
AN.FX.xGust=(r,a,v,dt,s)=>{if(!tick(a,'gu',0,dt,4))return;const l=r.e.filter(e=>!e.dead&&!(e.gh>0)&&e.d<=C.gust[1]);if(!l.length)return;a.gu=C.gust[0];cf(a,{k:'wave',r:C.gust[1],l:.6,c:'#e6bd62',n:8});for(const e of l)G.hurt(r,e,power(s)*v,'rail');};
AN.KILL.xHoard=(r,a,v,e)=>{if((a.ho=(a.ho||0)+1)<C.hoard)return;a.ho=0;const c=e.T.cash*LK.D.EC*(1+r.wave*.06)*r.s.cash*v;r.cash+=c;cf(a,{k:'gold',x:e.x,y:e.y,l:1});};
AN.FX.xSunray=(r,a,v,dt,s)=>{a.ray=((a.ray||0)+dt*TAU/C.ray[0])%TAU;const c=Math.cos(a.ray),q=Math.sin(a.ray),d=hitD(s)*Math.sqrt(Math.max(1,s.aspd))*v*dt;for(const e of r.e.slice())if(seen(r,e)&&e.x*c+e.y*q>0&&Math.abs(e.x*q-e.y*c)<C.ray[1]+e.sz*.5)G.hurt(r,e,d,'dot');};
AN.FX.xAcid=(r,a,v,dt,s)=>{if(tick(a,'ad',0,dt,3)){const l=r.e.filter(e=>seen(r,e)).sort((p,q)=>q.hp-p.hp).slice(0,C.acid[1]);if(l.length){a.ad=C.acid[0];for(const e of l){e.acT=C.acid[2];e.acD=power(s)*v/C.acid[2];cf(a,{k:'dart',x:0,y:0,X:e.x,Y:e.y,l:.35,c:'#8fe07a'});}}}for(const e of r.e.slice())if(e.acT>0&&!e.dead){const q=Math.min(dt,e.acT);e.acT-=dt;G.hurt(r,e,e.acD*q,'dot');}};
AN.KILL.xSpore=(r,a,v,e)=>{if((a.sp=(a.sp||0)+1)<C.spore[0])return;a.sp=0;(a.cl=a.cl||[]).push({x:e.x,y:e.y,t:0});if(a.cl.length>6)a.cl.shift();};
AN.FX.xSpore=(r,a,v,dt,s)=>{const l=a.cl;if(!l)return;for(let i=l.length-1;i>=0;i--){const p=l[i];if((p.t+=dt)>=C.spore[2]){l.splice(i,1);continue;}for(const e of r.e.slice())if(!e.dead&&!(e.gh>0)&&pal(p,e,C.spore[1]))G.hurt(r,e,hitD(s)*v*dt,'dot');}};
AN.FX.xRegrow=(r,a,v,dt,s)=>{if(!tick(a,'rg',0,dt,C.regrow))return;if(r.hp>=s.hp)return;a.rg=C.regrow;r.hp=Math.min(s.hp,r.hp+s.hp*v);cf(a,{k:'wave',r:14,l:.8,c:'#8fe07a',n:6});};
if(typeof module!=='undefined'&&module.exports)module.exports=AN;
})(typeof window!=='undefined'?window:globalThis);
