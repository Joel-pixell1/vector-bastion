/* VECTOR BASTION - het gevecht zelf. Draait los van het scherm, zodat de simulator dezelfde code gebruikt. */
(function (root) {
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,TAU=Math.PI*2; const SPAWN=118,CORE=5,MAXE=130;
const fx=(t,a,b,c,d,e)=>{if(G.fx)G.fx(t,a,b,c,d,e);};

G.newRun=function(tier,trial,quiet){
  const S=G.S,M=G.M,sw=trial?0:Math.min(Math.max(Math.floor(M.startW),Math.floor(M.xStart*(S.best[tier]||0))),Math.floor((S.best[tier]||0)*.5));
  const r=G.run={tier,sw0:sw,trial:trial||null,wave:sw,wt:0,phase:1,left:0,acc:0,t:0,real:0,e:[],b:[],mines:[],eb:[],lv:{},perks:{},cash:80,coins:0,kills:0,gems:0,stones:0,shards:0,
    hp:1,wallHp:0,wallDown:0,sinceHit:9,fire:0,rapid:0,orbA:0,shockT:5,uw:{},spotA:0,hpW:sw,atkW:sw,perkQ:0,perkPick:null,nextPerk:D.PERK_EVERY,over:false,dirty:true,rev:0,id:0,dome:0,tgt:null,best0:S.best[tier]||0,shots:0,ramp:0,rampT:0,ov:0,anger:0,angT:0,surge:0,inv:0,bar:null,railT:10,fsUsed:0,pgUsed:0,aeg:0,aegT:0,comet:null,cometT:60+G.rnd()*60};
  if(M.start>0)for(const u of D.UPS)if(G.unlocked(u.id))r.lv[u.id]=Math.min(u.max,Math.floor(M.start));
  if(sw>0)r.cash+=200*sw;
  r.s=G.stats(r);r.dirty=false;r.hp=r.s.hp;r.wallHp=r.s.wall;
  if(!trial||D.TRIAL[trial.id].rule!=='nouw')for(const id in S.uw)r.uw[id]={cd:id==='chain'||id==='spot'?0:G.uwCdOf(id,r.s)*.35,on:0};
  while(r.nextPerk<=sw){r.nextPerk+=G.perkEvery();r.perkQ++;}
  S.st.runs++;nextWave(r,quiet);G.emit('run',r);return r;
};
G.perkEvery=()=>Math.max(12,D.PERK_EVERY-Math.floor(G.M.perkW));
G.uwCdOf=(id,s)=>{const i={missile:2,wave:2,gold:2,chrono:2,poison:2,hole:2,dome:2}[id];return i?G.uwVal(id,i)*s.M.uwCd*(s.M.xSlowUw?2:1):0;};
G.scar=r=>(G.S.scar||{})[r.tier+'.'+r.wave]||0;
G.snap=r=>({tier:r.tier,trial:r.trial,wave:r.wave,lv:r.lv,perks:r.perks,cash:r.cash,coins:r.coins,cq:r.cq||0,kills:r.kills,gems:r.gems,stones:r.stones,shards:r.shards,hpP:r.hp/r.s.hp,hpW:r.hpW,atkW:r.atkW,perkQ:r.perkQ,nextPerk:r.nextPerk,rev:r.rev,t:r.t,real:r.real,fsUsed:r.fsUsed,pgUsed:r.pgUsed,xpB:r.xpB,bc:r.bc||{},ez:r.ez===undefined?-1:r.ez,uw:r.uw,dome:r.dome,pick:r.perkPick});
G.resume=function(o){G.S.st.runs--;const r=G.newRun(o.tier,o.trial,true);Object.assign(r,{wave:Math.max(0,o.wave-1),lv:o.lv,perks:o.perks,cash:o.cash,coins:o.coins,cq:o.cq||0,kills:o.kills,gems:o.gems||0,stones:o.stones||0,shards:o.shards||0,hpW:Math.max(0,o.hpW-1),atkW:Math.max(0,o.atkW-1),perkQ:o.perkQ,nextPerk:o.nextPerk,rev:o.rev,t:o.t,real:o.real||0,fsUsed:o.fsUsed||0,pgUsed:o.pgUsed||0,xpB:o.xpB||0,bc:o.bc||{a:1,d:1,u:1},ez:o.ez===undefined?o.wave:o.ez});r.e=[];r.s=G.stats(r);r.hp=r.s.hp*Math.max(.3,o.hpP||1);r.wallHp=r.s.wall;for(const id in r.uw)if(o.uw&&o.uw[id])r.uw[id]=id==='hole'?{cd:o.uw[id].cd,on:0}:{...o.uw[id]};r.dome=o.dome||0;if(o.pick&&o.pick.length&&o.pick.every(x=>D.PERK[x]))r.perkPick=o.pick;nextWave(r,true);return r;};

/* ---------- golven ---------- */
/* Purge: pgUsed = de golf waarop hij afging, 0 = nog niet */
G.purgeReady=r=>!r.pgUsed||r.wave-r.pgUsed>=D.PURGE_CD;
/* Retaliation: terugschieten op de aanvaller, anders op de dichtstbijzijnde */
function fireBack(r,e){if(!e||e.dead||e.gh>0){e=null;for(const o of r.e)if(!o.dead&&o.gh<=0&&(!e||o.d<e.d))e=o;}if(!e)return;fx('back',e);hurt(r,e,r.s.dmg*r.s.M.xReturn,'back');}
function nextWave(r,quiet){
  const s=r.s;
  if(r.wave>0&&!quiet){
    const inc=(s.cashW+10*s.M.cash)*(1+r.wave*.03);r.cash+=inc+Math.min(r.cash*s.interest,inc*5+(r.lastCash||0)*.5);r.lastCash=0;
    if(!r.trial)coin(r,s.coinW*D.tierCoin(r.tier)+(s.M.xOnlyBoss?0:D.waveCoin(r.wave,r.tier)*s.coins));
    for(const c of ['a','d','u'])if(G.rnd()<(c==='a'?s.freeA:c==='d'?s.freeD:s.freeU)){const p=D.UPS.filter(u=>u.cat===c&&G.unlocked(u.id)&&!G.full(u.id,r));if(p.length){const u=p[Math.floor(G.rnd()*p.length)];r.lv[u.id]=Math.min(u.max,(r.lv[u.id]||0)+(s.M.xFree2&&G.rnd()<s.M.xFree2?2:1));r.dirty=true;fx('free',u.n,c);}}
    if(s.M.xWaveHeal)r.hp=Math.min(s.hp,r.hp+s.hp*s.M.xWaveHeal);
    if(s.M.xMile&&r.wave%100===0&&!r.trial)coin(r,waveCoins(r.wave,r.tier)*s.coins*s.M.xMile);
    if(G.rnd()<s.pkgC){const o=r.hp+s.hp*s.pkgA-s.hp;r.hp=Math.min(s.hp,r.hp+s.hp*s.pkgA);if(o>0&&s.M.pkgMax)r.ov=Math.max(r.ov,Math.min(s.hp*s.M.pkgMax,r.ov+o));fx('pkg');}
  }
  let n=1;while(!quiet&&n<4&&G.rnd()<s.waveSkip&&r.wave>0&&(r.wave+n)%10!==0){n++;if(!r.trial)coin(r,waveCoins(r.wave+n,r.tier)*s.coins*.8);}
  for(let i=0;i<n;i++){r.wave++;if(!quiet)G.onWave(r,r.wave-1);if(quiet||G.rnd()>=s.skipH)r.hpW++;if(quiet||G.rnd()>=s.skipA)r.atkW++;}
  if(s.M.xSprint&&!quiet&&!r.trial)for(let i=0;i<4&&r.wave<Math.min(Math.floor(s.M.xSprint),r.best0*.25)&&r.wave%10!==0;i++){r.cash+=(s.cashW+10*s.M.cash)*(1+r.wave*.03)+(8+Math.min(32,r.wave*.1))*1.5*(1+r.wave*.06)*s.cash;r.wave++;G.onWave(r,r.wave-1);if(G.rnd()>=s.skipH)r.hpW++;if(G.rnd()>=s.skipA)r.atkW++;n++;}
  if(n>1)fx('skip',n-1);
  buildBar(r);r.aeg=s.hp*s.M.xAegis;
  for(let i=Math.floor(s.M.xMineWave);i>0&&r.mines.length<30;i--){const a=G.rnd()*TAU,d=20+G.rnd()*14;r.mines.push({x:Math.cos(a)*d,y:Math.sin(a)*d,t:20});}
  /* gevecht uit een versie voor 1.2: de sterkere vijanden komen in 15 golven erbij, niet in een klap */
  const ez=r.ez>=0?Math.max(0,Math.min(1,(r.wave-r.ez)/15)):1;
  r.eHp=D.waveHp(r.hpW)*Math.pow(D.early(r.hpW,r.tier,D.EH),ez)*D.tierHp(r.tier)*s.M.eHp;r.eAtk=D.waveAtk(r.atkW)*Math.pow(D.early(r.atkW,r.tier,D.EA),ez)*D.tierAtk(r.tier)*s.M.eAtk;
  const w=r.wave;r.left=8+Math.min(32,Math.floor(w*.1));r.tot=r.left;r.acc=0;r.wt=0;r.phase=0;r.mix=mix(r);
  if(w%50===0)spawn(r,'titan');else if(w%10===0||(r.trial&&D.TRIAL[r.trial.id].rule==='boss'&&w%5===0))spawn(r,'boss');
  while(w>=r.nextPerk&&!(r.trial&&D.TRIAL[r.trial.id].rule==='noperk')){r.nextPerk+=G.perkEvery();r.perkQ++;}
  if(r.trial&&w>r.trial.goal){const S=G.S;S.trials[r.trial.id]=Math.max(S.trials[r.trial.id]||0,r.trial.l+1);const id=r.trial.id;G.endRun(true);G.recalc();G.checkGoals();G.emit('trialwin',id);return;}
  if(w%5===0)G.checkGoals();
}
function mix(r){const w=r.wave,t=r.tier,o=[['basic',10]];if(w>2)o.push(['fast',Math.min(6,1+w*.05)]);if(w>5)o.push(['tank',Math.min(4,.5+w*.02)]);if(w>8)o.push(['ranged',Math.min(4,.5+w*.02)]);
  for(const k in D.EN){const e=D.EN[k];if(!e.nw&&e.t&&(t>=e.t&&w>10||w>=e.w))o.push([k,1.4]);}let s=0;for(const x of o)s+=x[1];r.mixS=s;return o;}
function pick(r){let x=G.rnd()*r.mixS;for(const o of r.mix){x-=o[1];if(x<=0)return o[0];}return 'basic';}
function waveCoins(w,t){return (8+Math.min(32,w*.1))*.5*(1+w*.012)*D.tierCoin(t);}
function spawn(r,k,a,d,hpM){
  const T=D.EN[k];if(r.e.length>=MAXE&&!T.boss){const o=r.e[Math.floor(G.rnd()*r.e.length)];o.hp+=r.eHp*T.hp;o.max+=r.eHp*T.hp;o.atk+=r.eAtk*T.atk;return null;}const zacht=T.boss&&!r.trial?D.soft(k,r.tier,r.wave):1,hp=r.eHp*T.hp*(hpM||1)*zacht*(k==='titan'&&!r.trial?1-G.scar(r):1);   /* de eerste bosses van een tier bouwen op, anders eindigen veel gevechten achter elkaar op dezelfde golf */a=a===undefined?G.rnd()*TAU:a;
  const e={k,T,id:++r.id,a,d:d||SPAWN,c:Math.cos(a),s:Math.sin(a),hp,max:hp,atk:r.eAtk*T.atk*zacht,sp:T.spd*r.s.M.eSpd*(.9+G.rnd()*.2),sz:T.size,cd:.3,rend:0,kr:1,sh:k==='shield'?8:0,inc:0,age:0,sw:k==='fast'?(G.rnd()-.5)*.12:0,gh:0,hit:0,orb:0,dead:false,x:0,y:0};
  if(k==='titan'&&!r.trial)e.tk=r.tier+'.'+r.wave;
  if(r.s.M.xGold&&!T.boss&&G.rnd()<r.s.M.xGold)e.gold=1;
  e.x=e.c*e.d;e.y=e.s*e.d;r.e.push(e);return e;
}
/* coins gaan in hele munten; de rest blijft staan tot er weer een hele is. Kills en golven sparen apart, zodat het getal bij een kill klopt */
function coin(r,c,kill){const S=G.S,M=r.s.M,k=kill?'cfK':'cfW';if(G.pace)c*=G.pace();if(r.wave>r.best0)c*=1+M.xRecord;else if(M.xGamble)c*=.75;c+=r[k]||0;const p=Math.floor(c+1e-9);r[k]=Math.max(0,c-p);r.coins+=p;S.coins+=p;S.cyc.coins+=p;S.st.coins+=p;if(p&&!r.trial){r.cq=(r.cq||0)+p;G.misAdd('coins',p);}return p;}   /* cq = al meegeteld voor quests */

/* ---------- schade ---------- */
function hurt(r,e,dmg,src,crit){
  if(e.dead)return;const s=r.s,M=s.M;
  if(e.gh>0&&src!=='purge')return;
  if(src==='purge'){e.hp-=dmg;e.hit=.12;if(M.xExec&&e.hp<=e.max*M.xExec)e.hp=0;if(e.hp<=1e-9*e.max)kill(r,e,src);return;}   /* precies het deel van de levens dat op de kaart staat */
  if(src!=='dot'&&src!=='thorn'&&src!=='over'){
    if(M.xUwMark){if(e.umT>r.t)dmg*=1+M.xUwMark;if(src==='uw'||src==='wave'||src==='tox')e.umT=r.t+5;}
    if(e.hold>r.t)dmg*=1+G.BAR.DMG;if(r.op)dmg*=LK.OP.mul(r,e);if(M.xDrive&&r.t%45<10)dmg*=1+M.xDrive;if(r.surge>0)dmg*=1+M.xSurge;if(r.anger)dmg*=1+M.xAnger*r.anger;
    if(M.xWrath&&r.hp<s.hp*.5)dmg*=1+M.xWrath;
    if(src==='uw'||src==='wave'){if(M.xUwCrit&&G.rnd()<s.critC*M.xUwCrit){dmg*=s.critD;crit=1;}if(M.xUwPair&&r.pair)dmg*=1+M.xUwPair;}
    if(src==='shot'){if(M.xFirst&&!e.seen){dmg*=1+M.xFirst;fx('first',e);}e.seen=1;if(M.xFar&&e.d>s.range*.7)dmg*=1+M.xFar;if(M.xNear&&e.d<s.range*.3)dmg*=1+M.xNear;}
  }
  if(e.T.boss)dmg*=s.bossD;
  if(e.rend)dmg*=1+e.rend*s.rendD;
  if(e.sh>0){e.sh--;dmg*=.15;}
  if(r.uw.spot&&inSpot(r,e))dmg*=G.uwVal('spot',0);
  if(s.steal&&r.hp<s.hp)r.hp=Math.min(s.hp,r.hp+Math.min(dmg,e.hp)*s.steal*(s.hp/(s.hp+e.max*s.steal*4)));
  if(e.nm)dmg=G.nmHurt(e,dmg,src);
  r.dd=(r.dd||0)+Math.min(dmg,e.hp);   /* echt toegebrachte schade, voor events.js */
  e.hp-=dmg;e.hit=.12;
  if(G.fx&&src!=='dot'&&src!=='tox')fx('hit',e,dmg,crit,src);
  if(M.xExec&&e.hp>0&&e.hp<=e.max*M.xExec)   /* elke bron van schade, ook bij bazen */
    {e.hp=0;fx('exec',e);}
  if(e.hp<=0){const o=-e.hp;kill(r,e,src);
    if(M.xOver&&(src==='shot'||src==='over')&&o>0){let n=null,nd=1e9;for(const q of r.e)if(!q.dead&&q.gh<=0){const d=(q.x-e.x)**2+(q.y-e.y)**2;if(d<nd){nd=d;n=q;}}if(n){fx('over',e,n);hurt(r,n,o*M.xOver,'over');}}}
}
function inSpot(r,e){let d=Math.abs(((e.a-r.spotA)%TAU+TAU+Math.PI)%TAU-Math.PI);return d<G.uwVal('spot',1)*Math.PI/360;}
function kill(r,e,src){
  if(e.dead)return;e.dead=true;const S=G.S,s=r.s,T=e.T,w=r.wave;r.kills++;const pk=r.trial&&r.trial.pk;   /* een Pack Battle geeft alleen zijn pack, dus geen quests en XP */
  if(!pk){S.st.kills++;G.misAdd('kills',1);if(T.q)G.misAdd(T.q,1);}if(G.onKill)G.onKill(r,e,src);
  let g=1,c=1;if(r.uw.gold&&r.uw.gold.on>0){const b=G.uwVal('gold',0);g*=b;c*=b;}
  if(r.uw.spot&&inSpot(r,e))c*=G.uwVal('spot',2);
  if(src==='wave')c*=G.uwVal('wave',1);
  if(e.bt)c*=LK.BT.K.coin;if(e.gold)c*=20;if(s.M.xOnlyBoss)c*=T.boss?35:0;
  if(s.M.xKillCd&&!e.ex)for(const id in r.uw)r.uw[id].cd-=s.M.xKillCd;
  {const q=T.cash*D.EC*(1+w*.06)*s.cash*g;r.cash+=q;r.lastCash=(r.lastCash||0)+q;}
  if(!r.trial&&(T.coin||e.gold)){const q=(T.coin||1)*D.KC*(1+w*.012)*D.tierCoin(r.tier)*s.coins*c;const p=coin(r,q,1);if(r.uw.gold&&r.uw.gold.on>0)r.uw.gold.got+=q*(1-1/G.uwVal('gold',0));if(p)fx('drop',e,'coins',p);}
  if(e.tk&&S.scar)delete S.scar[e.tk];
  if(T.boss&&!pk){S.st.bosses++;G.misAdd('bosses',1);{const x=D.XP.boss(r.tier);r.xpB=(r.xpB||0)+x;G.addXp(x);}
    if(s.M.xGem&&!r.trial&&G.rnd()<s.M.xGem){S.gems++;r.gems++;fx('drop',e,'gems',1);}
    if(!r.trial){const t=r.tier;let q=(e.k==='titan'?2:0)+(w>=20?.12:0)+Math.min(.5,t*.012);q*=s.M.gems;q=Math.floor(q)+(G.rnd()<q%1?1:0);if(!G.has('cards'))q=0;S.gems+=q;r.gems+=q;
      let n=e.k==='titan'?(1+t*.35):t>=3?.12*t:0;n*=s.M.stones;n=Math.floor(n)+(G.rnd()<n%1?1:0);n=G.addCells(n);r.stones+=n;
      if(G.modUnlocked()){let h=(e.k==='titan'?12:2)*Math.pow(1.3,t-1)*s.M.shards;h=Math.ceil(h);S.shards+=h;r.shards+=h;fx('drop',e,'shards',h);if(e.k==='titan'&&G.rnd()<.3||G.rnd()<.015){const m=G.newMod(G.rollRar());G.addMod(m);G.emit('mod',m);}}
      if(q)fx('drop',e,'gems',q);if(n)fx('drop',e,'stones',n);}}
  if(e.k==='split')for(let i=0;i<3;i++)spawn(r,'mini',e.a+(i-1)*.12,e.d+(i%2)*3);
  if(s.mineC&&!e.ex&&G.rnd()<s.mineC&&r.mines.length<30)r.mines.push({x:e.x,y:e.y,t:20});
  if(s.M.xGoldBurst&&e.gold)burst(r,e,22,s.dmg*s.M.xGoldBurst,'#ffd166');
  if(s.M.xShatter&&(e.plT>0||e.chT>0||e.slT>0))burst(r,e,15,s.dmg*s.M.xShatter,'#9fe8ff');
  if(s.M.xSpark&&src!=='spark'&&G.rnd()<s.M.xSpark)spark(r,e);
  fx('kill',e,src);
}
/* grote stappen uit de tree (big-steps.js) */
const avg=s=>1+s.critC*(s.critD-1);
function burst(r,e,R,d,col){fx('burst',e,col,R);d*=avg(r.s);for(const o of r.e)if(!o.dead&&o.gh<=0&&(o.x-e.x)**2+(o.y-e.y)**2<R*R)hurt(r,o,d,'spark');}
function spark(r,e){const d=r.s.dmg*.7*avg(r.s),pts=[e.x,e.y],hit=new Set();let c=e;for(let i=0;i<3;i++){let b=null,bd=1600;for(const o of r.e){if(o.dead||o.gh>0||hit.has(o.id))continue;const q=(o.x-c.x)**2+(o.y-c.y)**2;if(q<bd){bd=q;b=o;}}if(!b)break;hit.add(b.id);pts.push(b.x,b.y);c=b;b.rx_shock=r.t+2;hurt(r,b,d,'spark');}if(pts.length>2)fx('chain',pts);}
/* Barrier: losse muren van 40 graden op straal 18, negen is een dichte ring. Een muur heeft de helft van het leven van de toren, een klap telt na Defense.
   Hij houdt altijd minstens 2 klappen en nooit meer dan 8, zodat hij laat in het spel geen onbreekbare ring wordt. hp loopt van 2 (heel) naar 0. */
G.BAR={R:18,HP:2,PART:.5,MIN:.25,W:TAU/18,PUSH:6,DMG:.5};
function buildBar(r){const n=Math.min(9,Math.floor(r.s.M.xBarrier));if(!n){r.bar=null;return;}if(!r.bar||r.bar.length!==n){const a0=-Math.PI/2;r.bar=Array.from({length:n},(_,i)=>({a:a0+i/n*TAU,hp:0}));}for(const w of r.bar)w.hp=G.BAR.HP;}
function barAt(r,a){if(!r.bar)return null;for(const w of r.bar)if(w.hp>0){const q=Math.abs(((a-w.a)%TAU+TAU*1.5)%TAU-Math.PI);if(q<=G.BAR.W)return w;}return null;}
/* breekt een muur, dan worden de vijanden die ertegenaan staan een stukje teruggeduwd (niet de titan) */
/* Defense Absolute haalt hooguit 75% weg van wat na Defense % overblijft, zodat geen kaart of upgrade de toren onkwetsbaar maakt */
const soak=(s,raw)=>{const x=raw*(1-s.defP);return Math.max(x-s.defA,x*.25);};
function hitBar(r,w,raw,min=G.BAR.MIN){w.hp-=Math.max(min,Math.min(1,G.BAR.HP*soak(r.s,raw)/(r.s.hp*G.BAR.PART)));if(w.hp<1e-6)w.hp=0;fx('bar',w);if(w.hp<=0)for(const e of r.e)if(!e.dead&&!e.T.heavy&&!e.T.stop&&e.d>=G.BAR.R-1&&e.d<G.BAR.R+e.sz*.6+1.5&&Math.abs(((e.a-w.a)%TAU+TAU*1.5)%TAU-Math.PI)<=G.BAR.W)e.d+=G.BAR.PUSH;}
/* staat er een boss voor de muren zonder muur ertussen, dan draait de dichtstbijzijnde hele muur ervoor */
function turnBar(r,dt){let b=null;for(const e of r.e)if(e.T.boss&&!e.dead&&e.d>=G.BAR.R-1&&(!b||e.d<b.d))b=e;if(!b)return;let q=9;for(const w of r.bar)if(w.hp>0){const o=((b.a-w.a)%TAU+TAU*1.5)%TAU-Math.PI;if(Math.abs(o)<Math.abs(q))q=o;}if(q===9||Math.abs(q)<.05)return;const m=Math.sign(q)*Math.min(Math.abs(q),1.8*dt);for(const w of r.bar)w.a+=m;}
/* de ring groeit mee met het bereik */
G.haloR=r=>Math.max(24,r.s.range*.63);
G.sentry=r=>{const a=r.t*.5;return {x:Math.cos(a)*13,y:Math.sin(a)*13};};
function shotDmg(r,e,mul){const s=r.s,M=s.M;let d=s.dmg*mul*(1+s.dpm*e.d)*(1+M.xRamp*r.ramp),c=0;if(G.rnd()<s.critC+(r.rapid>0?M.xRapCrit:0)){d*=s.critD;c=1;if(G.rnd()<s.superC){d*=s.superD;c=2;}}else if(M.xAbsCrit)d*=.5;return [d,c];}
function shoot(r,e,mul,x,y,bn,skip,sp){
  const q=shotDmg(r,e,mul),lk=r.s.M.xLucky&&G.rnd()<r.s.M.xLucky;if(lk)q[0]*=10;e.inc+=q[0];
  r.b.push({x:x||0,y:y||0,e,d:q[0],c:q[1],bn,skip:skip||null,sp:sp||0,a:0});if(lk)r.b[r.b.length-1].big=1;
}
function land(r,b){
  const s=r.s,e=b.e;e.inc-=b.d;if(e.dead)return;
  if(s.rendC&&G.rnd()<s.rendC&&e.rend<s.rendN)e.rend++;
  if(!e.T.heavy&&e.age<60&&G.rnd()<s.kbC){e.d=Math.min(SPAWN,e.d+s.kbF*e.kr/(e.T.boss?4:Math.sqrt(e.T.hp)));e.kr*=.85;}
  if(G.onShot)G.onShot(r,e,b);hurt(r,e,b.d,'shot',b.c);if(s.M.xChill&&!e.T.heavy)e.chT=2;
  if(s.M.xSplit&&b.c&&!b.sp&&b.bn===s.bounceN&&G.rnd()<s.M.xSplit){let t=e.dead?r.e.find(o=>!o.dead&&o.gh<=0&&o.d<=s.range):e;if(t)shoot(r,t,1,0,0,s.bounceN,null,1);}
  if(r.uw.chain&&G.rnd()<G.uwVal('chain',1))chain(r,e);
  if(b.bn>0&&G.rnd()<s.bounceC){let n=null,nd=(30+s.M.bounceR)**2;for(const o of r.e){if(o.dead||o===e||o.gh>0)continue;const dx=o.x-e.x,dy=o.y-e.y,q=dx*dx+dy*dy;if(q<nd){nd=q;n=o;}}if(n)shoot(r,n,.9*Math.pow(1+s.M.xBounceUp,s.bounceN-b.bn+1),e.x,e.y,b.bn-1);}
}
function chain(r,e){let c=e;const n=G.uwVal('chain',2),d=r.s.dmg*G.uwVal('chain',0)*r.s.M.uwD,pts=[c.x,c.y],hit=new Set([c.id]);c.rx_shock=r.t+2;hurt(r,c,d,'uw');
  for(let i=0;i<n;i++){let b=null,bd=1200;for(const o of r.e){if(o.dead||hit.has(o.id))continue;const q=(o.x-c.x)**2+(o.y-c.y)**2;if(q<bd){bd=q;b=o;}}if(!b)break;hit.add(b.id);pts.push(b.x,b.y);b.rx_shock=r.t+2;hurt(r,b,d,'uw');c=b;}fx('chain',pts);}
/* elk schot gaat naar de vijand die op dat moment het dichtst bij de toren is; is die al dood als het schot aankomt, dan vliegt het door naar de dan dichtstbijzijnde */
/* Swarmlings zijn voor de nabije verdediging (battle.js): een gewoon schot kiest ze alleen als er niets anders in bereik is */
const tD=e=>e.k==='swarm'&&e.sk!=='lead'||e.late?e.d+1e4:e.d;
/* iets van een event dat nog dicht is telt niet als iets op het veld: de volgende wave wacht er niet op */
/* waves ver onder je beste wave: is het veld leeg, dan komt meteen de volgende */
G.EASY=.35;
const EMPTY=e=>e.evt&&e.gh>0;
function nearest(r){let b=null,bd=1e9;for(const e of r.e)if(!e.dead&&e.gh<=0&&e.d<=r.s.range){const d=tD(e);if(d<bd){bd=d;b=e;}}return b;}
G.fire=function(r){
  const s=r.s,E=r.e,f=r.tgt&&!r.tgt.dead&&r.tgt.d<=s.range&&r.tgt.gh<=0?r.tgt:null;let n=G.rnd()<s.multiC?1+s.multiN:1,first=f;const used=[];const mu=(r.shots+1)%10===0?1+s.M.xNth:1;
  if(f){shoot(r,f,mu,0,0,s.bounceN);used.push(f);n--;}
  while(n-->0){let b=null,bd=1e9;for(let i=0;i<E.length;i++){const e=E[i];if(e.dead||e.gh>0||e.d>s.range||used.includes(e))continue;const d=tD(e);if(d<bd){bd=d;b=e;}}if(!b)break;first=first||b;used.push(b);shoot(r,b,mu,0,0,s.bounceN);}
  if(!first)return false;r.shots++;r.rampT=3;if(mu>1)for(let i=r.b.length-used.length;i<r.b.length;i++)r.b[i].big=1;
  if(s.M.xPierce&&r.shots%10===0){const c=first.c,q=first.s,d=s.dmg*avg(s)*s.M.xPierce;fx('beam',c,q);for(const e of E.slice())if(!e.dead&&e.gh<=0&&e!==first&&e.d<=s.range&&e.x*c+e.y*q>0&&Math.abs(e.x*q-e.y*c)<6)hurt(r,e,d,'rail');}
  /* Twin Cannon: twee lopen naast elkaar, elk met een eigen schot */
  if(s.M.xTwin){const k=r.b.length-used.length;used.forEach((e,i)=>{const x=-e.s*1.5,y=e.c*1.5;r.b[k+i].x-=x;r.b[k+i].y-=y;shoot(r,e,mu*s.M.xTwin,x,y,0,null,1);r.b[r.b.length-1].tw=1;});}
  if(r.rapid<=0&&G.rnd()<s.rapidC)r.rapid=s.rapidT;fx('fire',first);return true;
};
function failsafe(r){const s=r.s;if(!s.M.xFailsafe||r.fsUsed)return false;r.fsUsed=1;r.inv=s.M.xFailsafe;r.hp=s.hp*.25;fx('nova',118,'#7cf0ff');fx('failsafe');return true;}
function damage(r,e,raw,cap){
  const s=r.s;r.sinceHit=0;if(r.inv>0)return;if(r.block>0){r.block--;fx('block');return;}   /* schilden van Tesla Coil en Mortar */
  if(s.M.xAnger){r.anger=Math.min(30,r.anger+1);r.angT=5;}
  if(s.M.xReturn)fireBack(r,e);
  if(s.M.xRing&&!(r.ringT>r.t)){r.ringT=r.t+10;fx('nova',45,'#5cb8ff');const d=s.dmg*avg(s)*s.M.xRing;for(const o of r.e.slice())if(!o.dead&&o.gh<=0&&o.d<45){if(!o.T.heavy&&!o.T.boss&&!o.T.stop)o.d+=4;hurt(r,o,d,'spark');}}
  if(e&&s.thorn&&!e.dead)hurt(r,e,e.max*s.thorn*(r.wallHp>0?1+s.M.xWallThorn:1)*(e.T.boss?.05:1),'thorn');
  if(r.dome>0){r.dome--;fx('dome');if(r.dome<=0){const d=s.dmg*G.uwVal('dome',1)*s.M.uwD;for(const o of r.e.slice())if(!o.dead&&o.d<55)hurt(r,o,d,'uw');fx('nova',55,'#5ce1c6');}return;}
  let d=soak(s,raw);if(cap)d=Math.min(d,s.hp*cap);   /* aanvallen die je niet kunt voorkomen (battle.js) kosten nooit meer dan een vast deel */
  if(r.wallHp>0){r.wallHp-=d;if(r.wallHp>0){fx('wall');return;}d=-r.wallHp;r.wallHp=0;r.wallDown=30/s.M.wallR;}
  if(s.M.xHitCap)d=Math.min(d,s.hp*s.M.xHitCap);
  if(r.aeg>0){const q=Math.min(r.aeg,d);r.aeg-=q;d-=q;r.aegT=.25;fx('aegis',r.aeg<=0);if(d<=0)return;}   /* Defense Percent */
  if(r.ov>0){const q=Math.min(r.ov,d);r.ov-=q;d-=q;}
  r.hp-=d;fx('ouch',d/s.hp);
  if(s.M.xPurge&&r.hp<s.hp*.5&&G.purgeReady(r)){r.pgUsed=Math.max(1,r.wave);fx('nova',118,'#ffffff');fx('purge');for(const o of r.e.slice())if(!o.dead)hurt(r,o,o.max*s.M.xPurge*(o.T.boss?.5:1),'purge');}
  if(r.hp<=0){
    if(G.rnd()<s.defy){r.hp=s.hp*.02;fx('defy');return;}
    if(failsafe(r))return;
    if(r.rev<s.M.revive){r.rev++;r.hp=s.hp;for(const o of r.e)if(!o.T.boss)o.d=Math.max(o.d,70);fx('nova',118,'#ffd98a');fx('revive');return;}
    r.hp=0;r.killer=e?e.k:r.ebk||'basic';G.endRun(false);
  }
}
G.hurt=hurt;G.barAt=barAt;G.hitBar=hitBar;   /* voor de wapenkaarten */
G.probe={hitBar,spawn,hurt,kill,damage,nextWave};   /* alleen voor de tests */
G.sync=(e)=>{e.x=e.c*e.d;e.y=e.s*e.d;};

/* ---------- een stap ---------- */
G.step=function(r,dt){
  step(r,dt);
  if(!r.over&&!r.trial&&G.M.xEarly&&r.wave<r.best0*.5){r.ex=(r.ex||0)+G.M.xEarly;if(r.ex>=1){r.ex--;step(r,dt);}}
};
function step(r,dt){
  if(r.over)return;const S=G.S;
  if(r.dirty){const o=r.s;G.M=G.M||G.mods(null);r.s=G.stats(r);r.dirty=false;if(o){if(r.s.hp>o.hp)r.hp+=r.s.hp-o.hp;if(r.s.wall>o.wall&&r.wallDown<=0)r.wallHp+=r.s.wall-o.wall;}r.hp=Math.min(r.hp,r.s.hp);r.wallHp=Math.min(r.wallHp,r.s.wall);}
  const s=r.s,E=r.e,rad=CORE;r.t+=dt;r.wt+=dt;r.sinceHit+=dt;
  /* golf */
  if(r.phase===0){r.acc+=dt*r.tot/D.WAVE_T;while(r.acc>=1&&r.left>0){r.acc--;r.left--;spawn(r,pick(r));}if(r.left<=0||r.wt>=D.WAVE_T){r.phase=1;}}
  if(r.phase===1&&(r.wt>=D.WAVE_T+D.WAVE_CD||((s.M.rush||r.wave<r.best0*G.EASY)&&r.left<=0&&(!E.length||E.every(EMPTY))))){nextWave(r);if(r.over)return;}
  /* herstel */
  if(r.rampT>0){r.rampT-=dt;r.ramp=Math.min(20,r.ramp+dt);}else r.ramp=0;
  if(r.aegT>0)r.aegT-=dt;
  {const h=(s.regen*(r.hp<s.hp*.4?1+s.M.xLowRegen:1)+(r.hp<s.hp*.4?s.hp*s.M.xLowHeal:0))*dt,o=r.hp+h-s.hp;r.hp=Math.min(s.hp,r.hp+h);if(o>0&&s.M.xOverheal)r.ov=Math.max(r.ov,Math.min(s.hp*s.M.xOverheal,r.ov+o));}
  if(s.wall>0){if(r.wallDown>0){r.wallDown-=dt;if(r.wallDown<=0)r.wallHp=s.wall*.3;}else r.wallHp=Math.min(s.wall,r.wallHp+s.wallR*dt);}
  /* wapens */
  if(!r.trial||D.TRIAL[r.trial.id].rule!=='nouw')for(const id in S.uw)if(!r.uw[id])r.uw[id]={cd:id==='chain'||id==='spot'?0:3,on:0};   /* tijdens het gevecht gekocht: doet meteen mee */
  let slow=0,hole=0;const U=r.uw,T=s.M.uwT,cd=s.M.uwCd;
  {let n=0;for(const id in U)if(U[id].on>0)n++;r.pair=n>1;}
  for(const id in U){const u=U[id];if(id==='chain')continue;if(id==='spot'){r.spotA=(r.spotA+dt*.5)%TAU;continue;}
    if(u.on>0){u.on-=dt;if(u.on<=0){u.last=u.got||0;fx('uwend',id,u.last);}if(id==='chrono')slow=G.uwVal('chrono',0);if(id==='hole')hole=G.uwVal('hole',0);continue;}
    u.cd-=dt;if(u.cd>0)continue;if(S.uwOff[id]){u.cd=0;continue;}
    if(id==='dome'){if(r.dome<=0){r.dome=G.uwVal('dome',0)*(s.M.xUwEcho&&G.rnd()<s.M.xUwEcho?2:1);u.cd=G.uwCdOf(id,s);if(s.M.xSurge)r.surge=15;}continue;}
    if(!E.length){u.cd=0;continue;}const ec=s.M.xUwEcho&&G.rnd()<s.M.xUwEcho?2:1;if(ec>1)fx('echo');
    u.cd=G.uwCdOf(id,s);if(s.M.xSurge)r.surge=15;
    if(id==='missile'){const l=E.slice().sort((a,b)=>b.hp-a.hp),n=G.uwVal(id,1)*ec,d=s.dmg*G.uwVal(id,0)*s.M.uwD;for(let i=0;i<n;i++){const e=l[i%l.length];if(e.dead)continue;const x=e.x,y=e.y;fx('missile',x,y);for(const o of E.slice())if(!o.dead&&(o.x-x)**2+(o.y-y)**2<100)hurt(r,o,d,'uw');}}
    else if(id==='wave'){const d=s.dmg*G.uwVal(id,0)*s.M.uwD;fx('nova',120,'#ff5c8a');for(let i=0;i<ec;i++)for(const o of E.slice())if(!o.dead)hurt(r,o,d,'wave');}
    else{u.on=u.dur=G.uwVal(id,1)*T*ec;u.got=0;if(id==='hole'){let b=null;for(const e of E)if(!e.dead&&(!b||e.d<b.d))b=e;r.holeA=b?b.a:0;r.holeD=Math.min(60,Math.max(32,s.range*.75));r.hx=Math.cos(r.holeA)*r.holeD;r.hy=Math.sin(r.holeA)*r.holeD;}fx('uw',id);}
  }
  const poison=U.poison&&U.poison.on>0?s.dmg*G.uwVal('poison',0)*s.M.uwD:0;
  /* kaarten */
  if(r.surge>0)r.surge-=dt;if(r.inv>0)r.inv-=dt;if(r.angT>0){r.angT-=dt;if(r.angT<=0)r.anger=0;}
  if(s.M.xRail){r.railT-=dt;if(r.railT<=0){let t=null;for(const e of E)if(!e.dead&&e.gh<=0&&e.d<=s.range&&(!t||tD(e)<tD(t)))t=e;if(t){r.railT=10;const c=t.c,q=t.s,d=s.dmg*(1+s.critC*(s.critD-1))*Math.sqrt(Math.max(1,s.aspd))*s.M.xRail;fx('rail',c,q);for(const e of E.slice())if(!e.dead&&e.x*c+e.y*q>0&&Math.abs(e.x*q-e.y*c)<5)hurt(r,e,d,'rail');}}}
  /* Sentry Turret: eigen torentje dat rond de toren draait en meeschiet */
  if(s.M.xSentry){r.senT=(r.senT||0)-dt*s.aspd*.5;let k=4;while(r.senT<=0&&k-->0){let b=null,bd=1e9;for(const e of E){if(e.dead||e.gh>0||e.d>s.range)continue;const d=tD(e);if(d<bd){bd=d;b=e;}}if(!b){r.senT=0;break;}const p=G.sentry(r);r.senA=Math.atan2(b.y-p.y,b.x-p.x);shoot(r,b,s.M.xSentry,p.x,p.y,0,null,1);r.senT+=1;}}
  /* Orbital Ring: een zwaai van 80 graden tegen de klok in, raakt alles binnen de ring, ook bosses bij de toren */
  if(s.M.xHalo){const hR=G.haloR(r);r.haA=(((r.haA||0)-dt*2.2*s.M.orbSpd)%TAU+TAU)%TAU;for(const e of E){if(e.haT>0){e.haT-=dt;continue;}if(e.dead||e.gh>0||e.d-hR>2.5+e.sz*.5)continue;if(((e.a-r.haA)%TAU+TAU)%TAU<1.4){e.haT=.5;hurt(r,e,s.dmg*(1+s.critC*(s.critD-1))*s.M.xHalo,'orb');}}}
  /* satellieten */
  r.orbA=(r.orbA+dt*1.6*s.M.orbSpd)%TAU;const no=s.orbs,oR=30;
  /* schokgolf */
  if(s.shock){r.shockT-=dt;if(r.shockT<=0&&E.some(e=>e.d<40)){r.shockT=s.shockF;fx('nova',42,'#7cc4ff');for(const e of E.slice())if(!e.dead&&e.d<42){if(!e.T.heavy&&e.age<60){e.d+=s.shockS*e.kr*(e.T.boss?.3:1);e.kr*=.75;if(s.M.xShockSlow)e.slT=3;}if(s.M.xShockD)hurt(r,e,s.dmg*(1+s.critC*(s.critD-1))*s.M.xShockD,'shock');}}}
  if(s.M.xPulse){r.plsT=(r.plsT===undefined?6:r.plsT)-dt;if(r.plsT<=0&&E.length){r.plsT=12;fx('nova',118,'#6fe7ff');for(const e of E)if(!e.dead&&!e.T.heavy)e.plT=3;}}
  if(r.bar)turnBar(r,dt);
  /* vijanden */
  for(let i=0;i<E.length;i++){const e=E[i];if(e.dead)continue;e.age+=dt;if(e.hit>0)e.hit-=dt;
    let v=e.sp;const heavy=e.T.heavy;if(e.snT>0){e.snT-=dt;v=0;e.cd=Math.max(e.cd,.2);}if(e.chT>0){e.chT-=dt;v*=1-s.M.xChill*(e.T.boss?.5:1);}if(s.M.xNet&&e.T.boss){if(!e.net&&e.d<=s.range){e.net=1;e.netT=s.M.xNet;}if(e.netT>0){e.netT-=dt;v=0;e.hold=r.t+.2;}}if(e.slT>0){e.slT-=dt;v*=1-s.M.xShockSlow;}if(e.plT>0){e.plT-=dt;v*=1-s.M.xPulse*(e.T.boss?.5:1);}if(s.M.xThornAura&&e.d<s.range*.5&&e.gh<=0){hurt(r,e,e.max*s.thorn*s.M.xThornAura*(e.T.boss?.1:1)*dt,'dot');if(e.dead)continue;}if(slow&&!heavy&&e.d<s.range+10)v*=1-slow*(e.T.boss?.5:1);
    if(e.k==='ghost'){const p=e.age%6;e.gh=p>4.4?1:0;}
    if(e.k==='eater'){const g=1+.02*dt;e.max*=g;e.hp*=g;e.atk*=g;if(e.sz<5.5)e.sz+=.04*dt;}
    if(e.k==='heal'){e.cd-=dt;if(e.cd<=0){e.cd=2;let any=false;for(const o of E)if(!o.dead&&o!==e&&!o.T.boss&&o.hp<o.max&&(o.x-e.x)**2+(o.y-e.y)**2<324){o.hp=Math.min(o.max,o.hp+o.max*.08);any=true;}if(any)fx('heal',e);}}
    if(poison)hurt(r,e,poison*dt*(e.d<s.range+15?1:.4),'tox');if(e.dead)continue;
    if(hole){const dx=r.hx-e.x,dy=r.hy-e.y,q=dx*dx+dy*dy;if(q<hole*hole){hurt(r,e,(e.T.boss?.002:.03)*e.max*dt,'dot');if(e.dead)continue;if(!heavy&&!e.T.boss&&e.age<60){const l=Math.sqrt(q)||1,m=Math.min(l,22*dt);e.x+=dx/l*m;e.y+=dy/l*m;e.d=Math.hypot(e.x,e.y);e.a=Math.atan2(e.y,e.x);e.c=e.x/e.d;e.s=e.y/e.d;continue;}}}
    let stop=e.T.stop||rad+e.sz*.6+(r.wallHp>0?4:0),bw=null;
    if(r.bar&&!e.T.stop&&e.gh<=0&&e.d>=G.BAR.R-1){const q=G.BAR.R+e.sz*.6;if(e.d-v*dt<=q&&(bw=barAt(r,e.a))){stop=q;if(e.bw!==r.wave){e.bw=r.wave;e.cd=Math.max(e.cd,1.1);}}}
    if(e.d>stop){if(e.d>stop+v*dt)e.d-=v*dt;else e.d=stop;if(e.sw){e.a+=e.sw*dt;e.c=Math.cos(e.a);e.s=Math.sin(e.a);}}
    e.x=e.c*e.d;e.y=e.s*e.d;
    if(bw&&e.d<=stop+.01)e.hold=r.t+.2;if(e.d<=stop+.01&&e.k!=='heal'){e.cd-=dt;if(e.cd<=0){e.cd=e.T.boss?1.4:1.1;if(bw){hitBar(r,bw,e.atk);if(s.thorn)hurt(r,e,e.max*s.thorn*(e.T.boss?.05:1),'thorn');}else if(e.T.stop)r.eb.push({x:e.x,y:e.y,d:e.d,c:e.c,s:e.s,atk:e.atk,e,cap:e.cap});else{if(e.k==='vamp')e.hp=Math.min(e.max,e.hp+e.max*.15);damage(r,e,e.atk,e.cap);if(r.over)return;}}}
    if(no&&!e.dead){if(e.orb>0)e.orb-=dt;else if(Math.abs(e.d-oR)<3+e.sz*.5){const st=TAU/no,q=((e.a-r.orbA)%st+st)%st;if(q<.14||st-q<.14){e.orb=.4/s.M.orbSpd;hurt(r,e,s.dmg*s.orbD,'orb');if(s.M.xOrbBoss&&e.T.boss&&!e.dead&&!(e.obT>r.t)){e.obT=r.t+1;hurt(r,e,e.max*s.M.xOrbBoss,'dot');}}}}
  }
  /* vijandelijke schoten */
  for(let i=r.eb.length-1;i>=0;i--){const b=r.eb[i],o=b.d;b.d-=45*dt;b.x=b.c*b.d;b.y=b.s*b.d;if(r.bar&&o>=G.BAR.R&&b.d<G.BAR.R){const w=barAt(r,Math.atan2(b.s,b.c));if(w){hitBar(r,w,b.wc?0:b.atk,b.wc);r.eb.splice(i,1);continue;}}if(b.d<=rad){r.eb.splice(i,1);r.ebk=b.e.k;damage(r,b.e.dead?null:b.e,b.atk,b.cap);if(r.over)return;}}
  /* mijnen */
  for(let i=r.mines.length-1;i>=0;i--){const m=r.mines[i];m.t-=dt;let h=m.t<=0;for(const e of E)if(!e.dead&&(e.x-m.x)**2+(e.y-m.y)**2<(3+e.sz)*(3+e.sz)){h=2;break;}if(h){r.mines.splice(i,1);if(h===2){fx('mine',m.x,m.y);for(const e of E.slice())if(!e.dead&&(e.x-m.x)**2+(e.y-m.y)**2<144*s.M.mineR**2)hurt(r,e,s.dmg*s.mineD,'mine');if(!m.sp&&s.M.xMineSplit&&G.rnd()<s.M.xMineSplit)r.mines.push({x:m.x+(G.rnd()-.5)*16,y:m.y+(G.rnd()-.5)*16,t:20,sp:1});}}}
  /* schieten */
  if(r.rapid>0)r.rapid-=dt;r.fire+=dt*s.aspd*(r.rapid>0?4:1);let k=0;while(r.fire>=1&&k<8){k++;if(G.fire(r))r.fire--;else{r.fire=1;break;}}if(r.fire>2)r.fire=1;
  const bv=130*dt;for(let i=r.b.length-1;i>=0;i--){const b=r.b[i];if(b.e.dead){const n=nearest(r);if(n){b.e=n;n.inc+=b.d;}}const e=b.e;if(e.dead){r.b[i]=r.b[r.b.length-1];r.b.pop();continue;}const dx=e.x-b.x,dy=e.y-b.y,l=Math.hypot(dx,dy);if(l<=bv+e.sz*.6){r.b[i]=r.b[r.b.length-1];r.b.pop();land(r,b);}else{b.x+=dx/l*bv;b.y+=dy/l*bv;b.a=Math.atan2(dy,dx);}}
  let j=0;for(let i=0;i<E.length;i++)if(!E[i].dead)E[j++]=E[i];E.length=j;
  /* zegens + automaat */
  if(r.perkQ>0&&!r.perkPick)G.offerPerks(r);
  if(r.perkPick&&G.M.aPerk&&S.auto.perk)G.autoPerk(r);
  r.autoT=(r.autoT||0)-dt;if(r.autoT<=0){r.autoT=1;if(S.auto.run&&G.aRunOpen())G.autoRun(r);}
};
/* ---------- zegens ---------- */
G.offerPerks=function(r){const p=D.PERKS.filter(x=>(r.perks[x.id]||0)<x.max&&(!x.x||r.wave>=60)&&(x.id!=='p_uw'&&x.id!=='p_uwc'||Object.keys(G.S.uw).length>0));if(!p.length){r.perkQ=0;return;}const o=[];const n=3+G.M.perkN;while(o.length<n&&p.length)o.push(p.splice(Math.floor(G.rnd()*p.length),1)[0].id);r.perkPick=o;G.emit('perk',r);};
G.pickPerk=function(r,id){if(!r.perkPick||!r.perkPick.includes(id))return false;r.perks[id]=Math.min(D.PERK[id].max,(r.perks[id]||0)+(G.M.xPerk2&&G.rnd()<G.M.xPerk2?2:1));r.perkPick=null;r.perkQ--;r.dirty=true;G.S.st.perksGot++;G.misAdd('perksGot',1);G.emit('perkdone',id);return true;};
const PO=['t_calm','p_coin','p_dmg','p_hp','p_uw','p_aspd','p_def','p_skip','p_crit','f_panic','f_shatter','p_boss','p_uwc','p_regen','p_orb','p_abs','p_free','t_wall','t_slow','p_cash','p_int','t_blood','t_greed','t_glass'];
G.autoPerk=function(r){const w=G.S.permW;G.pickPerk(r,r.perkPick.slice().sort((a,b)=>(w[b]||0)-(w[a]||0)||PO.indexOf(a)-PO.indexOf(b))[0]);};
G.catchComet=function(r){if(!r.comet)return 0;r.comet=null;r.cometT=240+G.rnd()*240;const g=2+Math.floor(G.rnd()*4)+Math.floor(G.S.maxTier/4);G.S.gems+=g;r.gems+=g;G.S.st.comets++;G.misAdd('comets',1);G.checkGoals();return g;};
/* ---------- einde ---------- */
G.endRun=function(win,silent){
  /* verloren van een Titan: hij houdt een deel van je schade, zodat elke poging telt */
  {const q=G.run,e=q&&!q.trial&&!q.over&&!win&&!silent&&q.hp<=0&&q.e.find(o=>o.tk&&!o.dead);if(e){const S=G.S,o=(S.scar=S.scar||{})[e.tk]||0;S.scar[e.tk]=Math.min(D.SCARX,o+D.SCAR0+D.SCAR*Math.max(0,Math.min(1,1-e.hp/e.max)));q.scar=S.scar[e.tk];}}
  const r=G.run;if(!r||r.over)return;r.over=true;const S=G.S;
  if(!silent&&!win&&!r.trial&&r.hp<=0)S.auto.died=[...(S.auto.died||[]),r.e.some(o=>(o.boss||o.tk)&&!o.dead)?'a':'d'].slice(-4);
  if(!r.trial&&r.s.M.xCash)coin(r,Math.min(r.cash*r.s.M.xCash,r.coins*.1));
  if(!r.trial&&r.real>20){const c=r.coins/(r.real/60);S.rate.cpm=S.rate.cpm?Math.max(c,S.rate.cpm*.9+c*.1):c;if(S.cyc.coins<=r.coins*1.01)S.rate.cpm=c;/* avg en xpa: het echte gemiddelde van de laatste gevechten, voor de tijd dat je weg bent */const nw=S.cyc.coins<=r.coins*1.01||!S.rate.avg,k=nw?1:Math.max(.15,Math.min(.5,r.real/1800)),xx=(r.xpB||0)/(r.real/60);S.rate.avg=(S.rate.avg||0)*(1-k)+c*k;S.rate.xpa=S.rate.xpa?S.rate.xpa*(1-k)+xx*k:xx;S.rate.last=c;const x=(r.xpB||0)/(r.real/60);S.rate.xpm=S.rate.xpm?Math.max(x,S.rate.xpm*.9+x*.1):x;}
  if(!r.trial&&r.coins-(r.cq||0)>=1)G.misAdd('coins',Math.floor(r.coins-(r.cq||0)));G.misAdd('runs',1);
  G.moveTier(r);G.checkGoals();
  if(silent){G.run=null;G.emit('runend',null);}else G.emit('runend',{r,win});
};
})(typeof window!=='undefined'?window:globalThis);
