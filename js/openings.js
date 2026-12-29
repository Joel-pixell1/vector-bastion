/* VECTOR BASTION - Openings: hoe speel je dit gevecht? Laden na assault.js. Alleen regels; de keuze en het beeld staan in openings-draw.js.
   Aan het begin van elk gewoon gevecht liggen er drie klaar; je kiest er een, of geen. Het gevecht loopt door. Niet kiezen kost niets: na een paar waves verdwijnt de keuze.
   Elke opening verandert het verloop van het gevecht en is er zichtbaar; geen ervan is alleen een hoger getal. Alles werkt vanzelf: er is niets om op te klikken of te timen.
   Hot Core bouwt op je eigen wapen en komt alleen langs als je er een draagt.
   Niet in Pact, Draft en Expedition, die hebben hun eigen keuzes. Met Auto perks aan kiest het spel zelf. Stand: r.st0 = {off: [3 ids] of 0, id: gekozen, a: hoek van Gold Vein, h: hitte van Redline, t: klok, e: laatste wave om te kiezen}. Opslag: snap.st0. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,OP=LK.OP,WP=LK.WP,{fx,free}=OP.x,TAU=Math.PI*2,ON=LK.ON={};
const K=ON.K={lv:4,until:2,look:15,not:['pact','draft','voyage'],
  heavy:{rate:.6,dmg:1.75,through:.6,wide:5,far:34},
  heat:{kill:.025,max:.5,hit:.5},
  near:{in:1.4,out:.85},
  vein:{w:.75,coin:1.6,turn:.1},
  pulse:{every:22,push:8,dmg:.4,v:1.4},
  horde:{many:1.6,hp:[.4,.15,.72],atk:.33,sz:.86,pay:.8},
  hunt:{from:25,best:30,hp:.25,atk:.5,coin:2.5},
  core:{every:15,on:5,dmg:1.6}};
/* until en look: de keuze verdwijnt na zoveel waves, maar nooit binnen zoveel echte seconden (waves overslaan mag hem niet onder je vinger wegtrekken).
   heavy: through = deel van de klap voor de vijand erachter; heat: per kill erbij, hit = wat er na een klap overblijft; near: schade vlak bij de toren en aan de rand;
   vein: w = halve breedte, turn = radialen per seconde; pulse: dmg = seconden vuur; horde: hp = leven in tier 1, erbij per tier, hoogstens; pay = wat elke vijand nog betaalt; core: dmg = maal schade van het wapen terwijl hij heet is */
ON.L={
 heavy:{n:'Heavy Rounds',c:'#ffcf7a',d:()=>'Slower fire, but every shell hits hard and flies on into the enemy behind.'},
 heat:{n:'Redline',c:'#ff8a5c',d:()=>'Every kill makes your tower fire faster. A hit on the tower cools it down.'},
 near:{n:'Point Blank',c:'#ff7d95',d:()=>'The closer an enemy gets, the more damage it takes.'},
 vein:{n:'Gold Vein',c:'#ffd166',d:()=>'Enemies destroyed in the golden zone around your tower drop more coins.'},
 pulse:{n:'Shockwave',c:'#7fe3ff',d:()=>`Every ${K.pulse.every} seconds a wave pushes everything back.`},
 horde:{n:'Stampede',c:'#c79bff',d:()=>'Far more enemies at once, all of them weaker.'},
 hunt:{n:'Boss Hunt',c:'#ff6b7d',need:r=>r.best0>=K.hunt.best,d:()=>'An extra boss halfway between bosses. Bosses drop far more coins.'},
 core:{n:'Hot Core',c:'#ffb347',need:()=>!!WP.cur(),d:()=>`${WP.cur()?WP.cur().name:'Your weapon'} glows hot again and again and then hits much harder.`}
};
for(const k in ON.L)ON.L[k].id=k;
ON.can=r=>!!(r&&!r.trial&&!r.over&&G.reach(K.lv,LK.IN.OPEN[1])&&!(r.op&&K.not.includes(r.op.m)));
const is=(r,k)=>!!(r&&r.st0&&r.st0.id===k);ON.is=is;
const dps=r=>{const s=r.s;return s.dmg*(1+s.critC*(s.critD-1))*s.aspd;},plain=e=>!e.evt&&!e.late&&!e.T.boss&&!e.T.heavy&&!e.T.stop;
const fresh=r=>{r.dirty=true;const h=r.hp/r.s.hp;r.s=G.stats(r);r.hp=Math.min(r.s.hp,h*r.s.hp);};
ON.offer=r=>{const l=Object.values(ON.L).filter(q=>!q.need||q.need(r)).map(q=>q.id),o=[];while(o.length<3&&l.length)o.push(l.splice(Math.floor(G.rnd()*l.length),1)[0]);r.st0={off:o,id:0,e:r.wave+K.until,a:G.rnd()*TAU,h:0,t:0};G.emit('opening',r);};
ON.take=(r,i)=>{const o=r&&r.st0;if(!o||!o.off||i!==-1&&!o.off[i])return false;const id=i<0?0:o.off[i];o.off=0;o.id=id;if(!id)return true;o.w=r.wave;fresh(r);fx({k:'open0',id});G.emit('opened',ON.L[id]);return true;};
{const f=G.mods;G.mods=function(run){const M=f(run);if(is(run,'heavy'))M.aspd*=K.heavy.rate;return M;};}
/* Heavy Rounds: het gewone schot zelf wordt zwaar, de rest van de toren niet */
{const f=G.fire;G.fire=r=>{const n=r.b.length,o=f(r);if(o&&is(r,'heavy'))for(let i=n;i<r.b.length;i++){const b=r.b[i],q=b.d*(K.heavy.dmg-1);b.d+=q;b.e.inc+=q;b.hv=1;}return o;};}
{const f=G.onShot;G.onShot=(r,e,b)=>{if(f)f(r,e,b);if(!b.hv||!is(r,'heavy'))return;let n=null,m=K.heavy.far;for(const o of r.e){if(o===e||o.dead||o.gh>0||o.evt||o.late)continue;const u=(o.x-e.x)*e.c+(o.y-e.y)*e.s,v=Math.abs((o.y-e.y)*e.c-(o.x-e.x)*e.s);if(u>0&&u<m&&v<K.heavy.wide+o.sz*.5){m=u;n=o;}}
  if(n){fx({k:'open0hv',x:e.x,y:e.y,x2:n.x,y2:n.y});G.hurt(r,n,b.d*K.heavy.through,'twr');}};}
ON.nearMul=(r,e)=>{const p=Math.max(0,Math.min(1,e.d/r.s.range));return K.near.in+(K.near.out-K.near.in)*p;};
{const f=OP.mul;OP.mul=(r,e)=>f(r,e)*(is(r,'near')?ON.nearMul(r,e):1);}
ON.hot=r=>is(r,'core')&&r.st0.t%K.core.every>=K.core.every-K.core.on;
{const f=G.hurt;G.hurt=(r,e,d,k,...a)=>f(r,e,k==='weapon'&&ON.hot(r)?d*K.core.dmg:d,k,...a);}
/* wat een vijand meer of minder betaalt gaat door de rest van de coins (r.cfK), want de kill zelf wordt in combat.js betaald */
ON.inVein=(r,e)=>{let d=Math.abs(e.a-r.st0.a)%TAU;if(d>Math.PI)d=TAU-d;return d<K.vein.w&&e.d<=r.s.range;};
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);const o=r.st0;if(!o||!o.id||r.trial||r.over||e.evt)return;
  if(o.id==='heat'){if(e.T.cash>0)o.h=Math.min(1,o.h+K.heat.kill/K.heat.max);return;}
  let m=1;if(o.id==='vein'&&ON.inVein(r,e)){m=K.vein.coin;fx({k:'open0au',x:e.x,y:e.y});}else if(o.id==='hunt'&&e.T.boss)m=K.hunt.coin;else if(o.id==='horde'&&e.hrd)m=K.horde.pay;if(m===1)return;
  if(e.T.coin>0&&!e.gold)r.cfK=(r.cfK||0)+(m-1)*e.T.coin*D.KC*(1+r.wave*.012)*D.tierCoin(r.tier)*r.s.coins*(e.bt?LK.BT.K.coin:1);
  if(o.id==='horde')r.cash-=(1-m)*e.T.cash*D.EC*(1+r.wave*.06)*r.s.cash;};}
{const f=G.step;G.step=function(r,dt){
  const o=r.st0,id=o&&o.id;if(id==='heat')r.fire+=dt*r.s.aspd*o.h*K.heat.max;const hit=r.sinceHit;
  f(r,dt);if(r.over||G.run!==r||r.trial)return;
  if(!o){if(!(r.wave>0))return;if(ON.can(r))ON.offer(r);else r.st0={off:0,id:0,a:0,h:0,t:0};return;}
  if(o.off){if(o.n===undefined)o.n=r.real||0;if(r.wave>o.e&&(r.real||0)-o.n>=K.look)o.off=0;else if(G.M.aPerk&&G.S.auto.perk)ON.take(r,0);return;}
  if(!id)return;o.t+=dt;
  if(id==='heat'){if(r.sinceHit<hit+dt*.5)o.h*=K.heat.hit;}
  else if(id==='vein')o.a=(o.a+K.vein.turn*dt)%TAU;
  else if(id==='pulse'){if(o.t>=K.pulse.every&&r.e.some(e=>!e.dead&&e.d<r.s.range*.7)){o.t=0;fx({k:'open0pu'});const d=dps(r)*K.pulse.dmg;for(const e of r.e.slice()){if(e.dead||e.gh>0||e.evt||e.late||e.d>r.s.range)continue;if(plain(e)&&free(e)&&e.age<60){e.d=Math.min(118,e.d+K.pulse.push*e.kr*(1.2-.6*e.d/r.s.range));e.kr*=.85;LK.BT.api.turn(e,e.a);}G.hurt(r,e,d,'twr');if(r.over)return;}}}
  else if(id==='horde'){if(o.w!==r.wave){o.w=r.wave;if(r.phase===0&&r.wave%10){const n=Math.round(r.tot*K.horde.many),u=r.tot-r.left;r.tot=n;r.left=n-u;}}
   for(const e of r.e)if(e.hrd===undefined&&!e.dead){e.hrd=plain(e)&&e.age<1&&e.T.cash>0?1:0;if(e.hrd){const m=Math.min(K.horde.hp[2],K.horde.hp[0]+K.horde.hp[1]*(r.tier-1));e.hp*=m;e.max*=m;e.atk*=K.horde.atk;e.sz*=K.horde.sz;}}}
  else if(id==='hunt'&&o.w!==r.wave){o.w=r.wave;if(r.wave>=K.hunt.from&&r.wave%10===5){const e=G.probe.spawn(r,'boss');if(e){e.bw=10*(1+Math.floor(r.wave/10));e.hp*=K.hunt.hp;e.max*=K.hunt.hp;e.atk*=K.hunt.atk;}}}
};}
{const f=OP.routeSig;OP.routeSig=r=>f(r)+(r&&r.st0&&r.st0.off?'o'+r.st0.off.join():'');}
{const f=OP.route;OP.route=(r,i)=>r&&r.st0&&r.st0.off?ON.take(r,i):f(r,i);}
{const f=G.opens;G.opens=l=>{const o=f(l);if(l===K.lv)o.push({n:'Openings',d:'Choose how each battle starts. Every opening makes it play differently.',i:'blessing'});return o;};}
{const f=G.snap;G.snap=r=>{const o=f(r),q=r.st0;if(q&&(q.off||q.id))o.st0=[q.off||0,q.id||0,+q.h.toFixed(2),+q.a.toFixed(2),q.e||0,+q.t.toFixed(1)];return o;};}
/* een gekozen opening uit de eerste versie die niet meer bestaat valt weg; het gevecht loopt door */
{const f=G.resume;G.resume=o=>{const r=f(o),v=o.st0;if(!r||r.trial)return r;const ok=Array.isArray(v),n=(i,m)=>ok&&v[i]>=0&&v[i]<=m?+v[i]:0;r.st0={off:ok&&Array.isArray(v[0])&&v[0].length&&v[0].every(k=>ON.L[k])?v[0]:0,id:ok&&typeof v[1]==='string'&&ON.L[v[1]]?v[1]:0,h:n(2,1),a:n(3,7),e:n(4,1e9),t:n(5,1e9)};if(r.st0.id)fresh(r);return r;};}
if(typeof module!=='undefined'&&module.exports)module.exports=ON;
})(typeof window!=='undefined'?window:globalThis);
