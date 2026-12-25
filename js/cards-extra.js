/* VECTOR BASTION - 26 extra kaarten (28 wordt 54) en Engelse namen voor de bestaande.
   Laden na bomen-extra.js en voor core.js. Kaart: C(id, naam, zeldzaamheid 0-3, effect op niveau 1, extra per niveau). */
(function (root) {
'use strict';
function extend(D) {
if(!D.EFF.xFirst)throw new Error('laad eerst bomen-extra.js');
/* regels: zelfde vorm als in bomen-extra.js. t = tekst, h = uitleg voor de code, as = icoon */
const R=(id,as,t,h,o)=>{D.EFF[id]=Object.assign({n:t.replace('{v}%','').replace('{v}',''),t,h,as,rule:1},o||{});};
R('xMineWave','mineD','Place {v} mines each wave','golfstart: floor(v) mijnen op straal 20-34');
R('xSprint','waveSkip','Skip up to 4 waves at a time until wave {v}','golfstart: golf < v en < een kwart van het record in deze tier, tot 4 golven extra, stopt op elke tiende golf');
R('xChill','eSpd','Shots slow by {v}% for 2s','treffer door schot: snelheid x(1-v), niet op heavy, bazen de helft',{p:1,cap:.6});
R('xDrive','dmg','+{v}% damage for 10s, every 45s','tik: t%45 < 10, schade x(1+v)',{p:1});
R('xNet','bossD','Hold each boss for {v}s when it enters your range','baas komt voor het eerst binnen bereik: v seconden stil',{cap:30});
R('xAnger','dmg','+{v}% damage per hit taken, up to 30 hits','klap: teller tot 30, schade x(1+v*teller)',{p:1});
R('xBarrier','defP','{v} walls with {w} health, rebuilt each wave','golfstart: floor(v) muren (max 9) op straal 18; houden vijanden en schoten tegen tot ze breken');
R('xRail','range','Piercing beam for {v}x damage every 10s','tik: elke 10 s richting dichtstbijzijnde vijand binnen bereik, alles binnen 5 m van de lijn');
R('xPurge','dmg','Once per battle, below half health: enemies lose {v}% of their health','hp < 0,5*maxHp: eenmalig v*max op elke vijand, bazen de helft',{p:1,cap:1});
R('xFailsafe','defy','Survive death once, invulnerable for {v}s','dodelijke klap: eenmalig, na doodsontwijking en voor wederopstanding');
R('xSurge','uwD','+{v}% damage for 15s after an ultimate weapon','activering: timer op 15 s, schade x(1+v)',{p:1});
R('xShockD','shockF','Shockwaves deal {v}x damage','schokgolf: schade v*dmg op elke geraakte vijand');
R('xTwin','multiN','Fire a second projectile for {v}% damage','schot: tweede projectiel op hetzelfde doel, schade x v',{p:1,cap:10});

R('xHalo','orbD','Sweeping ring deals {v}x damage','ringdeel op straal 24 draait rond, raakt elke vijand daarbinnen hooguit eens per 0,5 s');
R('xSentry','dmg','Sentry turret deals {v}% damage at half your attack speed','torentje op straal 13, eigen schot op de dichtstbijzijnde vijand',{p:1});

const C=(id,n,r,e,s,ic)=>({id,n,r,e,s,ic,extra:1});
const NEW=[
 C('c_opening','Opening Strike',0,{xFirst:.6},{xFirst:.25},'one projectile hitting an intact square'),
 C('c_close','Close Quarters',0,{xNear:.4},{xNear:.15},'inner range circle highlighted'),
 C('c_long','Long Range',0,{xFar:.25},{xFar:.1},'outer range ring highlighted'),
 C('c_repair','Emergency Repair',0,{xLowRegen:1},{xLowRegen:.5},'low health bar with a rising arrow'),
 C('c_salvage','Salvage',0,{shards:.15},{shards:.08},'square broken into metal parts'),
 C('c_charged','Charged Shot',1,{xNth:1},{xNth:.5},'ten ticks, the last one large and lit'),
 C('c_ricochet','Ricochet',1,{bounceC:.06,xBounceUp:.04},{bounceC:.02,xBounceUp:.02},'path bouncing between three squares'),
 C('c_shock','Shock Pulse',1,{xShockD:4},{xShockD:3},'expanding ring breaking squares'),
 C('c_field','Proximity Mines',1,{xMineWave:4},{xMineWave:2},'ring of small mines around the core'),
 C('c_deploy','Rapid Deployment',1,{xSprint:20},{xSprint:15},'wave counter with double arrows'),
 C('c_bounty','Bounty Contract',1,{xGold:.01},{xGold:.004},'gold square with a target mark'),
 C('c_stasis','Stasis Rounds',1,{xChill:.08},{xChill:.03},'projectile and a square with trailing lines'),
 C('c_overdrive','Overdrive',2,{xDrive:2},{xDrive:1},'core with a gauge at maximum'),
 C('c_net','Containment Field',2,{xNet:5},{xNet:1.5},'large boss shape inside a grid'),
 C('c_retaliate','Retaliation',2,{xAnger:.05},{xAnger:.02},'arrow into the core and a larger arrow out'),
 C('c_barrier','Barrier',2,{xBarrier:3},{xBarrier:1},'segmented shield around the core'),
 C('c_rail','Railgun',2,{xRail:30},{xRail:30},'straight beam through a row of squares'),
 C('c_echo','Secondary Discharge',2,{xUwEcho:.15},{xUwEcho:.05},'two identical bursts, the second offset'),
 C('c_exec','Execution Protocol',2,{xExec:.1},{xExec:.02},'square with a nearly empty health bar, crossed out'),
 C('c_purge','Purge',3,{xPurge:.7},{xPurge:.05},'blast wave clearing the whole field'),
 C('c_failsafe','Failsafe',3,{xFailsafe:10},{xFailsafe:4},'cracked core inside a closed ring'),
 C('c_transfer','Overkill Transfer',3,{xOver:.8},{xOver:.03},'broken square with an arrow into the next'),
 C('c_capacitor','Capacitor',3,{xSurge:1},{xSurge:.5},'charged capacitor with two arcs'),
 C('c_twin','Twin Cannon',3,{xTwin:.5},{xTwin:.2},'two parallel barrels firing'),
 C('c_halo','Orbital Ring',3,{xHalo:3},{xHalo:4},'broken ring turning around the core'),
 C('c_sentry','Sentry Turret',3,{xSentry:1.2},{xSentry:.8},'small turret next to the core')];
for(const c of NEW){if(D.CARD[c.id])throw new Error('dubbele kaart '+c.id);D.CARDS.push(c);D.CARD[c.id]=c;}
const DX={c_halo:'Hits everything inside the ring about every 3 seconds. Critical hits make it stronger.',c_sentry:'Its shots can also be critical, but do not bounce.',c_opening:'Counts for shots, also when something else hit the enemy before.',c_close:'Shots only. Range is the circle around the tower.',c_long:'Shots only. Range is the circle around the tower.',c_repair:'Repairs the tower faster when health is low.',c_salvage:'More Alloy from bosses, to upgrade modules.',c_charged:'All projectiles of the tenth shot count.',c_ricochet:'A bounced shot deals 90% damage, plus this bonus for every bounce.',c_shock:'A shockwave hits every enemy near the tower, every 24 seconds or faster with upgrades.',c_field:'Mines last 20 seconds. At most 30 can lie around the tower.',c_deploy:'Works up to a quarter of your best wave and never skips a boss. Skipped waves pay cash, no coins.',c_bounty:'Gold enemies are easy to spot. Bosses never turn gold.',c_stasis:'Bosses slow half as much. Titans and Anchors do not slow.',c_overdrive:'Starts at the beginning of each battle. Also counts for ultimate weapons.',c_net:'Works once per boss. Held bosses take 50% more damage.',c_retaliate:'The bonus ends 5 seconds after the last hit.',c_barrier:'A wall has half of your maximum Health. Defense and Thorns work on it too. It always holds 2 to 8 hits. Enemies held at a wall take 50% more damage.',c_rail:'Hits every enemy in a line. Critical hits and attack speed make it stronger.',c_echo:'Weapons with a duration last twice as long. Not for Arc Lightning and Tracking Beam.',c_exec:'Works with every source of damage. A mark on the health bar shows the limit.',c_purge:'Bosses lose half as much.',c_failsafe:'The tower returns with a quarter of its health.',c_transfer:'Works for shots. The damage jumps on as long as it destroys enemies.',c_capacitor:'All your damage counts, also from the weapon itself. Not for Arc Lightning and Tracking Beam.',c_twin:'The second projectile can also be critical, but does not bounce.'};
for(const id in DX)D.CARD[id].d=DX[id];
const EN={c_dmg:'Damage',c_hp:'Health',c_aspd:'Attack Speed',c_regen:'Health Regeneration',c_cash:'Cash',c_coin:'Coins',c_range:'Range',c_defA:'Absolute Defense',c_crit:'Critical Hit',c_steal:'Lifesteal',c_free:'Free Upgrades',c_boss:'Boss Hunter',c_orb:'Extra Orb',c_slow:'Slow Aura',c_multi:'Multishot',c_mine:'Mine Damage',c_defP:'Defense Percent',c_super:'Super Critical',c_perk:'Perk Power',c_uw:'Ultimate Damage',c_skip:'Wave Skip',c_lab:'Lab Speed',c_weak:'Enemy Suppression',c_phoenix:'Second Wind',c_midas:'Coin Multiplier',c_wrath:'Heavy Damage',c_haste:'Overclock',c_star:'Ascension Gain'};
for(const id in EN)D.CARD[id].n=EN[id];
D.RAR=['Common','Rare','Epic','Legendary'];
return D;
}
if(typeof module!=='undefined'&&module.exports)module.exports=extend;
else extend(root.LK.D);
})(typeof window!=='undefined'?window:globalThis);
