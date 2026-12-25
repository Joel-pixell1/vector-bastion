/* VECTOR BASTION - sub-effecten van modules met een eigen zeldzaamheid.
   Laden na cards-extra.js en voor core.js.
   D.SUBS[type][id] = [Common, Rare, Epic, Legendary, Mythic, Ancestral]; null = bestaat niet in die zeldzaamheid.
   Het id is een effect uit D.EFF. D.SUBD[id] = [naam, uitleg in één regel].
   In een module: m.s = [[id, 1, zeldzaamheid], ...] en m.k = [vastgezette plekken], zoals het spel al had.
   Oude opslag heeft [id, sterkte] zonder derde waarde en rekent door met D.MSUB. Laat D.MSUB dus staan. */
(function (root) {
'use strict';
function extend(D) {
if(!D.EFF.xFirst)throw new Error('laad eerst trees-extra.js');
const _=null;
/* ---------- nieuwe effecten ---------- m = vermenigvuldigt, p = procent, u = eenheid. cap = hoogste totaal */
Object.assign(D.EFF,{
  rapidT:{n:'rapid fire duration',u:'s'},rendC:{n:'rend chance',p:1},rendMax:{n:'maximum rend stacks'},bounceR:{n:'bounce range',u:'m'},
  kbC:{n:'knockback chance',p:1},kbF:{n:'knockback force',u:'m'},orbSpd:{n:'orb speed',m:1},shockS:{n:'shockwave size',u:'m'},shockF:{n:'shockwave interval',u:'s',neg:1},
  mineC:{n:'land mine chance',p:1},mineR:{n:'land mine radius',m:1},wallR:{n:'wall rebuild speed',m:1},
  cashW:{n:'cash per wave',m:1},coinW:{n:'coins per wave',m:1},pkgC:{n:'package chance',p:1},pkgMax:{n:'maximum recovery',p:1,cap:1.5},
  skipA:{n:'enemy attack level skip chance',p:1},skipH:{n:'enemy health level skip chance',p:1}});

/* ---------- waarden per zeldzaamheid ---------- */
D.SUBS={
gun:{
  dmg:[.08,.16,.25,.36,.5,.7],aspd:[.03,.06,.09,.12,.17,.25],critC:[.015,.03,.045,.06,.08,.1],critD:[.08,.16,.25,.36,.5,.7],
  range:[.03,.06,.09,.12,.15,.2],dpm:[.08,.15,.25,.4,.6,1],bossD:[.12,.24,.36,.48,.7,1],
  multiC:[_,.03,.05,.07,.1,.13],multiN:[_,_,1,2,3,4],rapidC:[_,.01,.02,.03,.045,.06],rapidT:[_,.2,.4,.7,1.2,1.8],
  bounceC:[_,.02,.03,.05,.09,.12],bounceN:[_,_,1,2,3,4],bounceR:[_,2,4,6,9,12],
  superC:[_,_,.045,.06,.08,.1],superD:[_,_,.15,.25,.4,.6],rendC:[_,_,_,.02,.05,.08],rendD:[_,_,_,.32,.5,.8],rendMax:[_,_,_,3,6,10]},
armor:{
  hp:[.08,.16,.25,.36,.5,.7],regen:[.12,.25,.4,.6,1,1.6],defP:[.008,.016,.025,.035,.045,.055],defA:[.15,.3,.5,.8,1.4,2.2],
  thorn:[_,_,.25,.35,.5,.7],steal:[_,_,.0015,.002,.003,.004],kbC:[_,_,.02,.04,.06,.09],kbF:[_,_,.3,.7,1.2,2],
  orbs:[_,_,_,_,1,2],orbD:[.15,.3,.5,.8,1.2,1.8],orbSpd:[_,_,.15,.25,.35,.5],shockS:[_,_,1,2,4,6],shockF:[_,_,-1,-2,-3,-4],
  mineD:[_,.3,.5,.9,1.6,2.5],mineC:[_,.015,.03,.05,.07,.1],mineR:[_,.08,.14,.22,.35,.5],
  defy:[_,_,_,.015,.035,.05],wall:[_,_,.3,.4,.7,1],wallR:[_,_,.25,.5,.8,1.2]},
gen:{
  coins:[.04,.08,.13,.18,.25,.35],coinW:[.3,.6,1,1.6,2.5,4],cash:[.12,.25,.4,.6,.9,1.4],cashW:[.3,.6,1,1.6,2.5,4],
  freeA:[.02,.04,.06,.08,.1,.12],freeD:[.02,.04,.06,.08,.1,.12],freeU:[.02,.04,.06,.08,.1,.12],
  lab:[.03,.06,.09,.12,.15,.2],gems:[.05,.1,.15,.2,.25,.32],shards:[.08,.16,.24,.35,.5,.7],
  interest:[_,_,.015,.02,.03,.04],pkgA:[_,_,.2,.35,.5,.8],pkgMax:[_,_,.2,.3,.45,.6],pkgC:[_,_,.05,.08,.11,.15],
  skipA:[_,_,.02,.04,.06,.08],skipH:[_,_,.02,.04,.06,.08]},
core:{
  uwD:[.1,.2,.3,.42,.6,.8],uwCd:[-.015,-.03,-.045,-.06,-.075,-.09],uwT:[.04,.08,.12,.16,.2,.26],
  eSpd:[-.015,-.03,-.045,-.06,-.075,-.09],eAtk:[-.012,-.025,-.04,-.055,-.07,-.09],dust:[.03,.06,.09,.12,.15,.2],stones:[.03,.06,.09,.12,.15,.2]}};

/* namen en uitleg, één regel per effect */
D.SUBD={
dmg:['Damage','Every shot deals more damage.'],aspd:['Attack Speed','The tower shoots faster.'],critC:['Critical Chance','More shots are critical.'],critD:['Critical Factor','Critical shots hit harder.'],
range:['Range','The tower shoots farther.'],dpm:['Damage / Meter','Distant targets take more damage.'],bossD:['Boss Damage','More damage against bosses and titans.'],
multiC:['Multishot Chance','More shots hit several targets.'],multiN:['Multishot Targets','Extra targets for each multishot.'],rapidC:['Rapid Fire Chance','Rapid fire starts more often.'],rapidT:['Rapid Fire Duration','Rapid fire lasts longer.'],
bounceC:['Bounce Chance','More shots bounce to another enemy.'],bounceN:['Bounce Targets','Shots can bounce more times.'],bounceR:['Bounce Range','Shots bounce to targets farther away.'],
superC:['Super Crit Chance','More critical shots become super crits.'],superD:['Super Crit Factor','Super crits hit harder.'],
rendC:['Rend Chance','More hits tear the armor of enemies.'],rendD:['Rend Damage','Each rend stack adds more damage.'],rendMax:['Max Rend','Enemies can hold more rend stacks.'],
hp:['Health','The tower can take more damage.'],regen:['Health Regen','The tower repairs itself faster.'],defP:['Defense %','Blocks a larger share of all damage.'],defA:['Defense Absolute','Removes a larger fixed amount from every hit.'],
thorn:['Thorn Damage','Attackers lose more health per hit.'],steal:['Lifesteal','More of your damage returns as health.'],kbC:['Knockback Chance','More hits push enemies back.'],kbF:['Knockback Force','Enemies are pushed back farther.'],
orbs:['Orbs','Extra orbs circle the tower.'],orbD:['Orb Damage','Orbs hit harder.'],orbSpd:['Orb Speed','Orbs circle faster and hit more often.'],
shockS:['Shockwave Size','Shockwaves push enemies farther.'],shockF:['Shockwave Frequency','Less time between shockwaves.'],
mineD:['Land Mine Damage','Land mines hit harder.'],mineC:['Land Mine Chance','Kills leave a land mine more often.'],mineR:['Land Mine Radius','Land mines hit a larger area.'],
defy:['Death Defy','Better chance to survive a fatal hit.'],wall:['Wall Health','The wall can take more damage.'],wallR:['Wall Rebuild','The wall repairs and returns faster.'],
coins:['Coins / Kill Bonus','Multiplies all coins.'],coinW:['Coins / Wave','More coins at the end of every wave.'],cash:['Cash Bonus','Multiplies all cash.'],cashW:['Cash / Wave','More cash at the end of every wave.'],
freeA:['Free Attack Upgrade','Better chance for a free attack upgrade.'],freeD:['Free Defense Upgrade','Better chance for a free defense upgrade.'],freeU:['Free Utility Upgrade','Better chance for a free utility upgrade.'],
lab:['Lab Speed','Research finishes sooner.'],gems:['Gem Bonus','More gems from battles.'],shards:['Alloy Bonus','More Alloy from bosses.'],interest:['Interest / Wave','More interest on your cash after every wave.'],
pkgA:['Recovery Amount','Recovery packages restore more health.'],pkgMax:['Max Recovery','Packages can add a shield on top of full health.'],pkgC:['Package Chance','Recovery packages appear more often.'],
skipA:['Enemy Attack Level Skip','Enemy attack skips a level more often.'],skipH:['Enemy Health Level Skip','Enemy health skips a level more often.'],
uwD:['Weapon Damage','All ultimate weapons deal more damage.'],uwCd:['Weapon Cooldown','All ultimate weapons recharge faster.'],uwT:['Weapon Duration','Ultimate weapons stay active longer.'],
eSpd:['Enemy Speed','Enemies move slower.'],eAtk:['Enemy Attack','Enemies deal less damage.'],dust:['AP Bonus','More Ascension Points on every Ascension.'],stones:['Power Cell Bonus','More Power Cells from bosses.']};

/* ---------- per ultiem wapen ---------- effect-id = uw_<wapen>_<spoor>, spoor is de plek in D.UW[wapen].tr.
   [soort, waarden, uitleg]: d = vermenigvuldigt, p = procentpunt, a = optellen, s = seconden */
const DM=[.15,.25,.4,.7,1.2,2];
const UW={
chain:[['d',DM,'Arc Lightning deals more damage.'],['p',[.02,.04,.06,.09,.12,.15],'Arc Lightning triggers more often.'],['a',[_,_,1,2,3,4],'Arc Lightning jumps to more enemies.']],
missile:[['d',DM,'Guided Missiles deal more damage.'],['a',[_,_,1,2,4,5],'More missiles per launch.'],['s',[_,_,_,-2,-4,-6],'Guided Missiles recharge faster.']],
wave:[['d',DM,'Shockfront deals more damage.'],['x',[_,_,.2,.4,.7,1],'Shockfront kills are worth more coins.'],['s',[_,_,_,-6,-10,-13],'Shockfront recharges faster.']],
gold:[['x',[_,_,.4,.8,1.4,2],'Coin Surge multiplies more.'],['s',[_,_,_,2,4,7],'Coin Surge lasts longer.'],['s',[_,_,_,-5,-8,-12],'Coin Surge recharges faster.']],
chrono:[['p',[_,_,.03,.06,.09,.12],'Stasis Field slows enemies more.'],['s',[_,_,_,4,7,10],'Stasis Field lasts longer.'],['s',[_,_,_,-4,-7,-10],'Stasis Field recharges faster.']],
poison:[['d',DM,'Toxic Zone deals more damage.'],['s',[_,_,_,2,5,10],'Toxic Zone lasts longer.'],['s',[_,-2,-4,-6,-8,-10],'Toxic Zone recharges faster.']],
hole:[['m',[2,4,6,8,10,12],'Singularity covers a larger area.'],['s',[_,_,_,2,3,4],'Singularity lasts longer.'],['s',[_,_,_,-2,-3,-4],'Singularity recharges faster.']],
spot:[['x',[.15,.3,.5,.8,1.2,1.8],'Enemies in the Tracking Beam take more damage.'],['g',[_,_,3,6,11,15],'The Tracking Beam is wider.'],['x',[_,_,.1,.2,.35,.5],'Enemies in the Tracking Beam drop more coins.']],
dome:[['a',[_,1,2,3,5,7],'Reactive Dome absorbs more hits.'],['d',DM,'Reactive Dome bursts for more damage.'],['s',[_,_,_,-3,-6,-9],'Reactive Dome recharges faster.']]};
for(const w in UW)UW[w].forEach(([k,v,t],i)=>{const id='uw_'+w+'_'+i,n=D.UW[w].n+' '+D.UW[w].tr[i].n;
  D.EFF[id]={n,uw:w,m:k==='d'?1:0,p:k==='p'?1:0,u:{s:'s',m:'m',g:'°',x:'x'}[k]||'',neg:v[5]<0?1:0};
  D.SUBS.core[id]=v;D.SUBD[id]=[n,t];});
D.SUBD.uw_dome_1[0]='Reactive Dome Burst';D.SUBD.uw_spot_0[0]='Tracking Beam Damage';D.SUBD.uw_poison_0[0]='Toxic Zone Damage';
/* grens per wapenspoor: cooldown nooit onder de helft van de gewone waarde (in G.uwVal), vertraging en kans hier */
D.EFF.uw_chrono_0.max=.85;D.EFF.uw_chain_1.max=.6;

/* effect heeft pas nut als deze werkplaatsupgrade open is; tot de eerste Ascension wordt het anders niet getrokken */
D.SUBN={dpm:'dpm',multiN:'multiC',rapidT:'rapidC',bounceN:'bounceC',bounceR:'bounceC',superD:'superC',rendD:'rendC',rendMax:'rendC',thorn:'thorn',kbF:'kbC',orbD:'orbs',orbSpd:'orbs',
  shockS:'shockS',shockF:'shockS',mineD:'mineC',mineR:'mineC',wall:'wall',wallR:'wall',pkgA:'pkgC',pkgMax:'pkgC'};
D.SUBW=[40,30,17,9,3,1];                 /* kans per zeldzaamheid; alleen t/m de zeldzaamheid van de module */
for(const id in D.SUBD)if(!D.EFF[id].d)D.EFF[id].d=D.SUBD[id][1];
return D;
}
if(typeof module!=='undefined'&&module.exports)module.exports=extend;
else extend(root.LK.D);
})(typeof window!=='undefined'?window:globalThis);
