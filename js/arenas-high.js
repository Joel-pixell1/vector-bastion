/* VECTOR BASTION - arena 7 Thunder Peaks, 8 Neon City, 9 Deep Sea en 10 The Void: hun vijanden, bosses en kaarten. Laden na arenas-mid.js. Alleen regels; beeld in arenas-high-draw.js. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,BT=LK.BT,AN=LK.AN,X=BT.x,{fx}=LK.OP.x,{near,seen,power,hitD}=AN.x,cf=AN.x.fx,tick=AN.tick;
const pal=(e,o,q)=>(o.x-e.x)**2+(o.y-e.y)**2<q*q,put=(e,a,d)=>{e.d=d;X.turn(e,a);};

AN.land('peaks',{n:'Thunder Peaks',c:'#f4ea7c',s:'Fast and charged',d:'Enemies zigzag, speed each other up and jam your weapons.',
 foes:{
  arcling:{n:'Arcling',w0:5,hp:1.2,atk:1.2,spd:9,size:2.3,sides:3,col:'#fff39a',max:3,d:'Moves in a sharp zigzag, so it never comes in a straight line.',act(r,e,dt){if(e.dv===undefined)e.dv=G.rnd()<.5?-1:1;if((e.q-=dt)<=0){e.q=.55;e.dv=-e.dv;}if(e.d>14)X.turn(e,e.a+e.dv*dt*Math.min(1.3,16/e.d));}},
  conductor:{n:'Conductor',w0:20,hp:2.2,atk:1.2,spd:6,size:2.8,sides:4,col:'#ffd84f',max:1,d:'Everything close to it moves half as fast again. Destroy it first.',act(r,e,dt){for(const o of r.e)if(o!==e&&!o.dead&&!o.T.boss&&o.k!=='conductor'&&!(o.gh>0)&&!(o.snT>0)&&o.d>16&&pal(e,o,18))put(o,o.a,o.d-o.sp*dt*.5);}},
  thunderhead:{n:'Thunderhead',w0:34,hp:2.5,atk:1.3,spd:5.5,size:3,sides:6,col:'#c9d2ff',max:1,d:'Charges up inside your range, then jams your weapons for a second.',act(r,e,dt,b){if(e.d>r.s.range)return;if(e.st===0){e.st=5;e.q=3;}if((e.q-=dt)<=0){e.q=5;b.jam=Math.max(b.jam||0,1);fx({k:'arjump',x:e.x,y:e.y,x2:0,y2:0,c:'#c9d2ff'});}}}
 },
 boss:{id:'tempest',n:'Tempest',d:'Jumps from place to place, fires each time and then jams your weapons',X:'jump',A(r,e){AN.rows(r,e,2,6);},B(r,e){AN.ring(r,e,8);AN.ring(r,e,8,.5);}}});

AN.land('city',{n:'Neon City',c:'#ff6fd0',s:'Speed and muscle',d:'Runners sprint past the rest while heavy guards take the hits.',
 foes:{
  runner:{n:'Runner',w0:5,hp:1.1,atk:1.2,spd:6,size:2.2,sides:3,col:'#ff8fdc',max:4,d:'Walks, then sprints, again and again.',act(r,e,dt){if(e.v0===undefined)e.v0=AN.base(e);if((e.q-=dt)<=0){e.rn=e.rn?0:1;e.q=e.rn?.8:1.7;X.speed(e,e.v0*(e.rn?3:.8));}}},
  bouncer:{n:'Bouncer',w0:20,hp:3,atk:1.7,spd:5,size:3.2,sides:4,heavy:1,col:'#a98bff',max:2,d:'Its plates take most of the first six hits. Nothing pushes it back.',act(r,e){if(e.st===0){e.st=3;e.sh=6;}}},
  relay:{n:'Relay',w0:33,hp:1.9,atk:1.1,spd:6.5,size:2.5,sides:4,col:'#62e8ff',max:1,d:'Trades places with the enemy furthest away, so that one is suddenly close.',act(r,e,dt){if(e.d>r.s.range*.7)return;if((e.q-=dt)>0)return;e.q=4.5;let b=null;for(const o of r.e)if(o!==e&&!o.dead&&!o.T.boss&&!(o.gh>0)&&!o.evt&&o.d>e.d+8&&(!b||o.d>b.d))b=o;if(!b)return;const a=e.a,d=e.d,A=b.a,B=b.d;put(b,a,d);put(e,A,B);fx({k:'arjump',x:e.x,y:e.y,x2:b.x,y2:b.y,c:'#62e8ff'});}}
 },
 boss:{id:'kingpin',n:'Kingpin',d:'Calls two Bouncers. While they stand, little damage gets through',X:'kids',kid:'bouncer',kidHp:1,soak:.35,A(r,e){AN.rows(r,e,3,4);},B(r,e){for(let i=0;i<4;i++)AN.fan(r,e,2,.1,(i-1.5)*.4);}}});

AN.land('deep',{n:'Deep Sea',c:'#4fd6c0',s:'Schools and shells',d:'Small enemies swim in schools. Large ones hide in their shell.',
 foes:{
  minnow:{n:'Minnow',w0:5,hp:.8,atk:.9,spd:8,size:2,sides:3,col:'#7ff0dc',max:4,d:'Never comes alone. Four smaller ones swim behind it.',act(r,e){if(!e.cp&&e.st===0){e.st=3;if(r.e.length<120)for(let i=0;i<4;i++)AN.kid(r,'minnow',e.a+(i%2?-1:1)*(.06+.05*(i>>1)),e.d+3+2*(i>>1),.35);}X.turn(e,e.a+Math.sin(e.age*3)*.004);}},
  nautilus:{n:'Nautilus',w0:21,hp:2.4,atk:1.5,spd:5.5,size:3,sides:8,col:'#ffb38a',max:2,d:'Pulls into its shell at half health and lets little damage through for 5 seconds.',act(r,e,dt){if(e.st===0&&e.hp<e.max*.5){e.st=5;e.q=5;e.sok=.2;AN.halt(e);}else if(e.st===5&&(e.q-=dt)<=0){e.st=3;e.sok=0;AN.on(e);}}},
  manta:{n:'Manta',w0:35,hp:2.2,atk:1.2,spd:6,size:3,sides:4,col:'#6fa8ff',max:1,d:'Sways from side to side and fires at every turn.',act(r,e,dt){if(e.dv===undefined){e.dv=G.rnd()<.5?-1:1;e.q=1.4;}if(e.d<13)return;X.turn(e,e.a+e.dv*dt*Math.min(.8,14/e.d));if((e.q-=dt)<=0){e.q=1.8;e.dv=-e.dv;if(e.d<=r.s.range)X.shotAt(r,e,e.a,e.d,.8,.02);}}}
 },
 boss:{id:'leviathan',n:'Leviathan',d:'Dives where nothing can hit it and comes up somewhere else',X:'dive',A(r,e){AN.rows(r,e,3,5);},B(r,e){AN.ring(r,e,14);}}});

AN.land('void',{n:'The Void',c:'#c9b8ff',s:'Nothing stays gone',d:'Enemies jump, come back and feed on each other.',
 foes:{
  voidling:{n:'Voidling',w0:5,hp:1.3,atk:1.3,spd:5,size:2.4,sides:4,col:'#c9b8ff',max:3,d:'Moves slowly, but jumps closer every two seconds.',act(r,e,dt){if(e.d>r.s.range*1.1||e.d<20||(e.q-=dt)>0)return;e.q=2;const x=e.x,y=e.y;put(e,e.a+(G.rnd()-.5)*.3,Math.max(14,e.d-7));fx({k:'arjump',x,y,x2:e.x,y2:e.y,c:'#c9b8ff'});}},
  echoer:{n:'Echo',w0:20,hp:1.7,atk:1.4,spd:6.5,size:2.6,sides:6,col:'#8fb4ff',max:2,d:'Comes back once with half its health.',die(r,e){if(e.cp||e.d<9)return;const o=AN.kid(r,'echoer',e.a,e.d+4,.5);if(o)fx({k:'arjump',x:e.x,y:e.y,x2:o.x,y2:o.y,c:'#8fb4ff'});}},
  wraith:{n:'Wraith',w0:34,hp:2,atk:1.2,spd:6,size:2.7,sides:3,col:'#ff9df0',max:1,d:'Grows stronger for every enemy destroyed near it, up to five times.',act(){}}
 },
 boss:{id:'oblivion',n:'Oblivion',c:'#e6dcff',d:'Uses a different trick every time: it mirrors, circles, jumps and disappears',X:['mirror','jump','circle','dive'],A(r,e){AN.rows(r,e,3,6);},B(r,e){AN.ring(r,e,12);AN.fan(r,e,5);}}});
AN.ANY.push((r,e)=>{if(e.k==='wraith'||!r.op||r.op.a!=='void')return;for(const o of r.e)if(o.k==='wraith'&&!o.dead&&(o.n||0)<5&&pal(e,o,20)){o.n=(o.n||0)+1;const h=o.max*.25;o.max+=h;o.hp+=h;o.atk*=1.15;o.sz*=1.07;}});

/* ---------- KAARTEN ---------- */
const C=Object.assign(AN.CK,{stat:[10,3],rod:8,storm:[25,4],toll:.2,rush:8,under:.6,depth:[14,14],tide:[30,12],well:15,shadow:3,void:40,weak:.1});
for(const k of ['xStatic','xRod','xStorm','xSweep','xToll','xRush','xUnder','xDepth','xTide','xWell','xShadow','xVoid'])AN.EFF[k]=1;
const all=r=>r.e.filter(e=>seen(r,e)),close=(r,e)=>{let b=null,m=1e9;for(const o of r.e)if(o!==e&&!o.dead&&!(o.gh>0)){const q=(o.x-e.x)**2+(o.y-e.y)**2;if(q<m){m=q;b=o;}}return b;};
AN.FX.xStatic=(r,a,v,dt,s)=>{if(a.sq===undefined)a.sq=r.shots;if(r.shots-a.sq<C.stat[0])return;a.sq=r.shots;const l=all(r).sort((p,q)=>p.d-q.d).slice(0,C.stat[1]);if(!l.length)return;cf(a,{k:'path',p:[[0,0],...l.map(e=>[e.x,e.y])],l:.3,c:'#fff39a',z:1});for(const e of l)G.hurt(r,e,power(s)*v,'rail');};
AN.FX.xRod=(r,a,v,dt,s)=>{if(!tick(a,'rd',0,dt,3))return;let b=null;for(const e of r.e)if(seen(r,e)&&(!b||e.hp>b.hp))b=e;if(!b)return;a.rd=C.rod;cf(a,{k:'bolt',x:b.x,y:b.y,l:.5,c:'#fff39a'});G.hurt(r,b,power(s)*v,'rail');};
AN.KILL.xStorm=(r,a)=>{a.su=Math.min(C.storm[0],(a.su||0)+1);a.sv=C.storm[1];};
AN.FX.xStorm=(r,a,v,dt)=>{if(a.su&&(a.sv-=dt)<=0)a.su=0;};
AN.MUL.xStorm=(r,a,v)=>1+v*(a.su||0);
AN.FX.xSweep=(r,a,v,dt,s)=>{if(a.sw!==r.wave){a.sw=r.wave;a.sy=.6;}if(a.sy>0&&(a.sy-=dt)<=0){cf(a,{k:'sweep',l:.7,c:'#ff8fdc'});for(const e of r.e.slice())if(!e.dead&&!(e.gh>0))G.hurt(r,e,power(s)*v,'rail');}};
AN.FX.xToll=(r,a,v)=>{for(const e of r.e.slice())if(!e.tg&&seen(r,e)){e.tg=1;cf(a,{k:'spark',x:e.x,y:e.y,l:.3,c:'#ff8fdc'});G.hurt(r,e,e.max*v*(e.T.boss?C.toll:1),'purge');}};
AN.FX.xRush=(r,a,v,dt)=>{if(a.ru!==r.wave){a.ru=r.wave;a.rt=C.rush;}if(a.rt>0)a.rt-=dt;};
AN.MUL.xRush=(r,a,v)=>a.rt>0?1+v:1;
AN.FX.xUnder=(r,a,v)=>{const R=r.s.range;for(const e of r.e){const m=e.ud-e.d;if(m>0&&m<3&&!e.dead&&!(e.gh>0)&&e.d<=R&&e.d>R*C.under)put(e,e.a,e.d+m*v*(e.T.boss?.5:1));e.ud=e.d;}};
AN.FX.xDepth=(r,a,v,dt,s)=>{if(!tick(a,'dc',0,dt,4))return;let b=null,m=0;const l=all(r),Q=C.depth[1];for(const e of l){let n=0;for(const o of l)if(pal(e,o,Q))n++;if(n>m){m=n;b=e;}}if(!b)return;a.dc=C.depth[0];const p={x:b.x,y:b.y};cf(a,{k:'blast',x:p.x,y:p.y,r:Q,l:.6,c:'#4fd6c0'});for(const e of r.e.slice())if(!e.dead&&!(e.gh>0)&&pal(p,e,Q))G.hurt(r,e,power(s)*v,'rail');};
AN.FX.xTide=(r,a,v,dt,s)=>{if(!tick(a,'ti',0,dt,10))return;const l=all(r);if(!l.length)return;a.ti=C.tide[0];cf(a,{k:'wave',r:0,l:.9,c:'#4fd6c0',n:0});for(const e of l){if(!e.T.heavy&&!e.T.boss&&!e.evt)put(e,e.a,Math.max(e.d,Math.min(r.s.range*1.1,e.d+C.tide[1])));G.hurt(r,e,power(s)*v,'rail');}};
AN.FX.xWell=(r,a,v,dt)=>{for(const e of r.e.slice())if(!e.dead&&!(e.gh>0)&&e.d<=C.well)G.hurt(r,e,e.hp*(1-Math.pow(1-v*(e.T.boss?C.weak:1),dt)),'purge');};
AN.KILL.xShadow=(r,a,v,e)=>{if(a.sz||(a.sd=(a.sd||0)+1)<C.shadow)return;const o=close(r,e);if(!o)return;a.sd=0;a.sz=1;cf(a,{k:'dart',x:e.x,y:e.y,X:o.x,Y:o.y,l:.3,c:'#c9b8ff'});G.hurt(r,o,e.max*v,'rail');a.sz=0;};
AN.FX.xVoid=(r,a,v,dt)=>{if(!tick(a,'vo',0,dt,12))return;const l=all(r);if(!l.length)return;a.vo=C.void;cf(a,{k:'implode',l:.9,c:'#c9b8ff'});for(const e of l)G.hurt(r,e,e.max*v*(e.T.boss?C.weak:1),'purge');};
if(typeof module!=='undefined'&&module.exports)module.exports=AN;
})(typeof window!=='undefined'?window:globalThis);
