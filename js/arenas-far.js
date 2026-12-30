/* VECTOR BASTION - arena 11 tot en met 15: Iron Foundry, Mirror Lake, Clockwork, Bramble Wilds en Comet Belt. Hun vijanden, bosses en kaarten. Laden na arenas-high.js. Alleen regels; beeld in arenas-far-draw.js. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,BT=LK.BT,AN=LK.AN,X=BT.x,{fx}=LK.OP.x,{near,seen,power,hitD}=AN.x,cf=AN.x.fx,tick=AN.tick,B=AN.B,TAU=Math.PI*2;
const pal=(e,o,q)=>(o.x-e.x)**2+(o.y-e.y)**2<q*q,put=(e,a,d)=>{e.d=d;X.turn(e,a);},gone=(r,e)=>r.e.some(o=>o===e&&!o.dead);

/* ---------- KUNSTEN VAN DE BOSSES ---------- */
Object.assign(AN.ART,{
/* pantser: pas als er genoeg schade doorheen is springt het */
 armor:{step(r,e,s,u){X.speed(e,0);e.sok=.3;if((s.p-=u)<=0){s.p=.9;AN.fan(r,e,4,.16);}if(s.l-e.hp>=e.max*.025)AN.broke(r,e,s);else if(s.w>=7){const q=AN.ring;q(r,e,14);s.m=0;s.q=B.rest;e.sok=0;}}},
/* naar de overkant, telkens met een salvo van twee kanten */
 swap:{step(r,e,s,u){X.speed(e,0);if((s.p-=u)>0)return;if(s.i>=4){AN.broke(r,e,s);return;}s.i++;s.p=.9;const x=e.x,y=e.y;AN.fan(r,e,3);X.turn(e,e.a+Math.PI);fx({k:'arjump',x,y,x2:e.x,y2:e.y,c:e.bs.c});AN.fan(r,e,3);}},
/* draait zijn eigen leven terug, tenzij er genoeg schade op komt */
 rewind:{step(r,e,s,u){X.speed(e,0);if((s.p-=u)<=0){s.p=1;AN.ring(r,e,6,s.i++*.5);}if(s.l-e.hp>=e.max*.06)AN.broke(r,e,s);else if(s.w>=5){e.hp=Math.max(e.hp,s.l);fx({k:'arsink',x:e.x,y:e.y,c:e.bs.c,up:1});s.m=0;s.q=B.rest;}}},
/* een lange baan om de toren: ver weg langzaam, dichtbij snel */
 orbit:{start(r,e,s){s.d=e.d;s.v=G.rnd()<.5?-1:1;},step(r,e,s,u){X.speed(e,0);const R=r.s.range,k=Math.min(1,s.w/6),d=s.d+(R*.3-s.d)*Math.sin(k*Math.PI)**2;put(e,e.a+s.v*u*Math.min(2,.5+R*.45/d),Math.max(14,d));if((s.p-=u)<=0){s.p=.45;AN.fan(r,e,2,.1);}if(s.l-e.hp>=e.max*B.need)AN.broke(r,e,s);else if(k>=1){s.m=0;s.q=B.rest;}}}
});

AN.land('foundry',{n:'Iron Foundry',c:'#ff9d6c',s:'Harder with every hit',d:'Enemies harden, strike like pistons and make each other stronger.',
 foes:{
  ingot:{n:'Ingot',w0:5,hp:1.6,atk:1.4,spd:6,size:2.6,sides:4,col:'#ffb48c',max:3,d:'Gets harder while you hit it. Leave it alone for a moment and it softens again.',act(r,e,dt){if(e.hl===undefined)e.hl=e.hp;const h=e.hp<e.hl-1e-9*e.max;e.q=Math.max(0,Math.min(1,e.q+(h?.6:-.35)*dt));e.sok=e.q>.05?1-.65*e.q:0;e.hl=e.hp;}},
  piston:{n:'Piston',w0:20,hp:1.8,atk:1.6,spd:5,size:2.7,sides:4,col:'#ffd0a0',max:2,d:'Pulls back, then strikes far forward.',act(r,e,dt){if(e.d>r.s.range*1.05||e.d<16)return;e.q+=dt;const c=e.q%1.8;if(c<.7)e.d+=dt*7;else if(c<.95)e.d=Math.max(14,e.d-dt*46);}},
  smelter:{n:'Smelter',w0:33,hp:2.5,atk:1,spd:5.5,size:3,sides:6,col:'#ff7a4a',max:1,d:'Enemies around it glow hot and deal half as much damage again.',act(r,e,dt){if((e.q-=dt)>0)return;e.q=.5;for(const o of r.e)if(o!==e&&!o.dead&&!o.T.boss&&!o.hotA&&pal(e,o,18)){o.hotA=1;o.atk*=1.5;}}}
 },
 boss:{id:'ironclad',n:'Ironclad',d:'Locks itself in armor. Break through it before the armor bursts',X:'armor',A(r,e){AN.rows(r,e,3,4);},B(r,e){for(let i=0;i<3;i++)AN.fan(r,e,3,.1,(i-1)*.5);}}});

AN.land('mirror',{n:'Mirror Lake',c:'#8ee6ff',s:'Twins and reflections',d:'Enemies come in pairs and appear on the other side.',
 foes:{
  twinling:{n:'Twinling',w0:5,hp:1.1,atk:1.2,spd:7,size:2.4,sides:3,col:'#a8efff',max:4,d:'Comes with a twin on the other side. When one falls, the other speeds up.',act(r,e){if(e.cp||e.st!==0)return;e.st=3;if(r.e.length>120)return;const o=AN.kid(r,'twinling',e.a+Math.PI,e.d,1);if(o){o.par=e;e.par=o;}},die(r,e){const o=e.par;if(o&&!o.dead){o.par=null;X.speed(o,AN.base(o)*1.6);}}},
  reverser:{n:'Reverser',w0:20,hp:1.9,atk:1.4,spd:6.5,size:2.6,sides:4,col:'#6fc8ff',max:2,d:'Crosses to the exact opposite side of your tower when it is hurt.',act(r,e){if(e.st===0&&e.hp<e.max*.6&&e.d<=r.s.range){e.st=3;const x=e.x,y=e.y;X.turn(e,e.a+Math.PI);fx({k:'arjump',x,y,x2:e.x,y2:e.y,c:'#6fc8ff'});}}},
  ripple:{n:'Ripple',w0:34,hp:2.3,atk:1.1,spd:6,size:2.9,sides:8,col:'#c8f6ff',max:1,d:'Its ripples heal everything they pass, itself included.',act(r,e,dt){if(e.d>r.s.range)return;if((e.q-=dt)>0)return;e.q=3.2;fx({k:'argas',x:e.x,y:e.y,c:'#c8f6ff'});for(const o of r.e)if(!o.dead&&!o.T.boss&&pal(e,o,17))o.hp=Math.min(o.max,o.hp+o.max*.08);}}
 },
 boss:{id:'gemini',n:'Gemini',d:'Appears on both sides in turn and fires from each',X:'swap',A(r,e){AN.rows(r,e,2,6);},B(r,e){AN.ring(r,e,12);}}});

AN.land('clock',{n:'Clockwork',c:'#e9c46a',s:'Time works against you',d:'Enemies move by the tick, wind themselves up and turn time back.',
 foes:{
  ticker:{n:'Ticker',w0:5,hp:1.4,atk:1.3,spd:6.5,size:2.4,sides:6,col:'#ffe0a0',max:3,d:'Stands still between ticks, then jumps forward.',act(r,e,dt){if(e.v0===undefined)e.v0=AN.base(e);e.q+=dt;const on=e.q%1<.22;X.speed(e,on?e.v0*4.2:0);}},
  winder:{n:'Winder',w0:20,hp:2.1,atk:1.6,spd:3.5,size:2.8,sides:8,col:'#ffcb58',max:2,d:'Starts slowly and gets faster every second. Do not let it wait.',act(r,e,dt){if(e.v0===undefined)e.v0=AN.base(e);e.q=Math.min(14,e.q+dt);X.speed(e,e.v0*(1+e.q*.22));}},
  undoer:{n:'Undoer',w0:33,hp:2.2,atk:1.3,spd:6,size:2.7,sides:3,col:'#d6a2ff',max:1,d:'Turns back time once: it returns to where it was, with the health it had.',act(r,e,dt){if(e.st===0&&e.d<=r.s.range){e.st=5;e.q=0;e.u0=[e.a,e.d,e.hp];}else if(e.st===5&&((e.q+=dt)>=4||e.hp<e.max*.25)){e.st=3;const x=e.x,y=e.y;put(e,e.u0[0],e.u0[1]);e.hp=Math.max(e.hp,e.u0[2]*.8);fx({k:'arjump',x,y,x2:e.x,y2:e.y,c:'#d6a2ff'});}}}
 },
 boss:{id:'chronarch',n:'Chronarch',d:'Winds back its own health. Hurt it enough in time to stop it',X:'rewind',A(r,e){AN.rows(r,e,3,5);},B(r,e){for(let i=0;i<12;i++)BT.BX.shot(r,e,e.a+i*TAU/12,e.d+2+i*1.2,BT.BK.salvo.atk,B.ring);}}});

AN.land('bramble',{n:'Bramble Wilds',c:'#cfe05a',s:'It keeps growing',d:'Enemies take root, grow and strike back when you hit them.',
 foes:{
  seedling:{n:'Seedling',w0:5,hp:1.2,atk:1.1,spd:6.5,size:2.1,sides:5,col:'#e2f07a',max:4,d:'Grows on its way to you. The longer it lives, the tougher it is.',act(r,e,dt){if(e.d<=13||e.q>=10)return;e.q+=dt;const h=e.max*.07*dt;e.max+=h;e.hp+=h;e.atk*=1+.05*dt;e.sz+=.11*dt;}},
  thornback:{n:'Thornback',w0:20,hp:2.3,atk:1.1,spd:6,size:2.9,sides:8,col:'#a9c94a',max:2,d:'Answers with a thorn when you hurt it, at most once every two seconds.',act(r,e,dt){if(e.hl===undefined)e.hl=e.hp;e.q-=dt;if(e.hp<e.hl-1e-9*e.max&&e.q<=0&&e.d<=r.s.range&&e.d>12){e.q=2;X.shotAt(r,e,e.a,e.d,.9,.02);}e.hl=e.hp;}},
  rootling:{n:'Rootling',w0:34,hp:2.2,atk:1,spd:6,size:2.8,sides:6,col:'#8fd06a',max:1,d:'Takes root inside your range and sends out Seedlings until you destroy it.',act(r,e,dt){if(e.st===0){if(e.d>r.s.range*.75)return;e.st=5;e.q=1.5;e.n=6;AN.halt(e);}if(e.st!==5||(e.q-=dt)>0)return;if(e.n--<=0){e.st=3;AN.on(e);return;}e.q=2.6;if(r.e.length<120)AN.kid(r,'seedling',e.a+(e.n%2?.12:-.12),e.d,.6);}}
 },
 boss:{id:'briarheart',n:'Briarheart',d:'Two Rootlings feed it. Destroy them to stop it',X:'kids',kid:'rootling',kidHp:1,heal:.008,soak:.45,A(r,e){AN.rows(r,e,2,7);},B(r,e){for(let i=0;i<4;i++)AN.kid(r,'seedling',e.a+(i-1.5)*.2,e.d,1);}}});

AN.land('comet',{n:'Comet Belt',c:'#9fb4ff',s:'From every direction',d:'Enemies swing in on long curves and come back for a second pass.',
 foes:{
  bolide:{n:'Meteorite',w0:5,hp:1.2,atk:1.5,spd:8.5,size:2.4,sides:5,col:'#c0ceff',max:4,d:'Falls in on a wide curve and speeds up close to your tower.',act(r,e,dt){if(e.dv===undefined){e.dv=G.rnd()<.5?-1:1;e.v0=AN.base(e);}if(e.d>13)X.turn(e,e.a+e.dv*dt*Math.min(.7,20/e.d));X.speed(e,e.v0*(e.d<r.s.range*.5?1.7:1));}},
  satellite:{n:'Satellite',w0:20,hp:1.7,atk:1,spd:7,size:2.3,sides:4,col:'#7fe0ff',max:2,d:'Circles another enemy and shields it from part of the damage.',act(r,e,dt){let o=e.par;if(!o||o.dead||!gone(r,o)){o=null;let m=30*30;for(const p of r.e)if(p!==e&&!p.dead&&!p.T.boss&&!p.evt&&!(p.gh>0)&&p.k!=='satellite'&&p.k!=='swarm'){const q=(p.x-e.x)**2+(p.y-e.y)**2;if(q<m){m=q;o=p;}}e.par=o;}if(!o)return;o.lnk=r.t+.2;e.q+=dt*2.6;const x=o.x+Math.cos(e.q)*7,y=o.y+Math.sin(e.q)*7,d=Math.hypot(x,y);if(d>13)put(e,Math.atan2(y,x),d);}},
  returner:{n:'Comet',w0:34,hp:2.3,atk:1.8,spd:9,size:2.8,sides:3,col:'#ffffff',max:1,d:'Flies right past your tower, turns around far away and comes back faster.',act(r,e,dt){if(e.st===0){if(e.v0===undefined)e.v0=AN.base(e);if(e.d<=17){e.st=5;X.turn(e,e.a+Math.PI*.9);X.speed(e,0);}return;}if(e.st===5){e.d+=e.v0*2.2*dt;X.turn(e,e.a+dt*.25);if(e.d>=r.s.range*.95){e.st=3;X.speed(e,e.v0*1.7);}}}}
 },
 boss:{id:'perihelion',n:'Perihelion',d:'Swings around your tower on a long orbit, fast when it is close',X:'orbit',A(r,e){AN.rows(r,e,3,5);},B(r,e){AN.ring(r,e,9);AN.ring(r,e,9,.5);}}});

/* ---------- KAARTEN ---------- */
const C=Object.assign(AN.CK,{hammer:[9,9],forge:40,ripple:8,echo:1.2,image:[14,8],count:[10,4],over:8,loop:[15,3],thorn:13,root:[10,3],bloom:20,star:7,long:.5,shower:[28,12,8]});
for(const k of ['xHammer','xTemper','xForge','xRipple','xReply','xImage','xCount','xTimeUp','xLoop','xThorns','xRoots','xBloom','xStar','xLong','xShower'])AN.EFF[k]=1;
const all=r=>r.e.filter(e=>seen(r,e)),live=(r,f)=>{for(const e of r.e.slice())if(!e.dead&&!(e.gh>0))f(e);};
AN.FX.xHammer=(r,a,v,dt,s)=>{if(!tick(a,'hm',0,dt,4))return;const b=near(r);if(!b)return;a.hm=C.hammer[0];const p={x:b.x,y:b.y};cf(a,{k:'blast',...p,r:C.hammer[1],l:.5,c:'#ff9d6c'});live(r,e=>{if(pal(p,e,C.hammer[1]))G.hurt(r,e,power(s)*v,'rail');});};
/* onder de helft van het leven telt de verdediging zwaarder; de statistieken worden dan opnieuw berekend */
{const f=G.stats;G.stats=function(run){const s=f(run);if(run&&run.ac&&run.ac.tm&&s.M.xTemper)s.defP=1-(1-s.defP)*(1-s.M.xTemper);return s;};}
AN.FX.xTemper=(r,a)=>{const on=r.hp<r.s.hp*.5?1:0;if(on!==(a.tm||0)){a.tm=on;r.dirty=true;}};
AN.FX.xForge=(r,a)=>{if(a.fg===undefined)a.fg=r.wave;};
AN.MUL.xForge=(r,a,v)=>1+v*Math.min(C.forge,Math.max(0,r.wave-(a.fg===undefined?r.wave:a.fg)));
AN.KILL.xRipple=(r,a,v)=>{if(a.rz||(a.rp=(a.rp||0)+1)<C.ripple)return;a.rp=0;a.rz=1;cf(a,{k:'wave',r:0,l:.7,c:'#8ee6ff',n:0});for(const e of all(r))G.hurt(r,e,power(r.s)*v,'rail');a.rz=0;};
AN.FX.xReply=(r,a,v,dt,s)=>{a.ry=Math.max(0,(a.ry||0)-dt);if(a.ry>0||!(r.sinceHit<=dt*1.5))return;const b=near(r);if(!b)return;a.ry=C.echo;cf(a,{k:'path',p:[[0,0],[b.x,b.y]],l:.35,c:'#8ee6ff'});G.hurt(r,b,power(s)*v,'rail');};
AN.FX.xImage=(r,a,v,dt,s)=>{if(a.imN>0&&(a.imT-=dt)<=0){a.imN--;a.imT=.18;const l=all(r),e=l.length?l[Math.floor(G.rnd()*l.length)]:null;if(e){cf(a,{k:'dart',x:0,y:0,X:e.x,Y:e.y,l:.25,c:'#c8f6ff'});G.hurt(r,e,power(s)*v,'rail');}}if(tick(a,'im',0,dt,5)&&near(r)){a.im=C.image[0];a.imN=C.image[1];a.imT=0;}};
AN.FX.xCount=(r,a,v,dt,s)=>{if(tick(a,'cd',0,dt,4)){let b=null;for(const e of all(r))if(!(e.cdT>0)&&(!b||e.hp>b.hp))b=e;if(b){a.cd=C.count[0];b.cdT=C.count[1];}}for(const e of r.e.slice())if(e.cdT>0&&!e.dead&&(e.cdT-=dt)<=0){cf(a,{k:'blast',x:e.x,y:e.y,r:5,l:.4,c:'#e9c46a'});G.hurt(r,e,power(s)*v,'rail');}};
AN.FX.xTimeUp=(r,a,v,dt,s)=>{for(const e of all(r)){e.ovT=(e.ovT||0)+dt;if(e.ovT>C.over)G.hurt(r,e,hitD(s)*v*dt,'dot');}};
AN.FX.xLoop=(r,a,v,dt)=>{for(const e of r.e)if(!e.dead&&e.lpH===undefined)e.lpH=e.hp;a.lpS=(a.lpS||0)+dt;if(tick(a,'lp',0,dt,C.loop[0])){const l=all(r);if(l.length){a.lp=C.loop[0];cf(a,{k:'implode',l:.6,c:'#e9c46a'});for(const e of l){const d=(e.lpH-e.hp)*v;if(d>0)G.hurt(r,e,d,'rail');}a.lpS=0;for(const e of r.e)e.lpH=e.hp;return;}}
 if(a.lp>C.loop[1])for(const e of r.e)e.lpH=e.hp;};
AN.FX.xThorns=(r,a,v,dt,s)=>{for(const e of r.e.slice())if(!e.dead&&!(e.gh>0)&&e.d<=C.thorn)G.hurt(r,e,hitD(s)*v*dt,'dot');};
AN.FX.xRoots=(r,a,v,dt)=>{if(!tick(a,'rt',0,dt,4))return;const l=all(r).filter(e=>!e.T.heavy&&!e.T.boss&&!(e.snT>0)).sort((p,q)=>p.d-q.d).slice(0,C.root[1]);if(!l.length)return;a.rt=C.root[0];for(const e of l){e.snT=v;e.rtT=v;cf(a,{k:'spark',x:e.x,y:e.y,l:.4,c:'#cfe05a'});}};
AN.KILL.xBloom=(r,a,v)=>{if((a.bl=(a.bl||0)+1)<C.bloom)return;a.bl=0;if(r.hp>=r.s.hp)return;r.hp=Math.min(r.s.hp,r.hp+r.s.hp*v);cf(a,{k:'wave',r:14,l:.8,c:'#cfe05a',n:5});};
AN.FX.xStar=(r,a,v,dt,s)=>{if(!tick(a,'st',0,dt,3))return;const l=all(r);if(!l.length)return;a.st=C.star;const e=l[Math.floor(G.rnd()*l.length)];cf(a,{k:'bolt',x:e.x,y:e.y,l:.5,c:'#c0ceff'});G.hurt(r,e,power(s)*v,'rail');};
AN.MUL.xLong=(r,a,v,e)=>e.d>r.s.range*C.long?1+v:1;
AN.FX.xShower=(r,a,v,dt,s)=>{if(a.shN>0&&(a.shT-=dt)<=0){a.shN--;a.shT=.25;const l=all(r),e=l.length?l[Math.floor(G.rnd()*l.length)]:null;if(e){const p={x:e.x,y:e.y};cf(a,{k:'blast',...p,r:C.shower[2],l:.45,c:'#9fb4ff'});live(r,o=>{if(pal(p,o,C.shower[2]))G.hurt(r,o,power(s)*v,'rail');});}}if(tick(a,'sw2',0,dt,9)&&near(r)){a.sw2=C.shower[0];a.shN=C.shower[1];a.shT=0;}};
if(typeof module!=='undefined'&&module.exports)module.exports=AN;
})(typeof window!=='undefined'?window:globalThis);
