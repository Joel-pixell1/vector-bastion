/* VECTOR BASTION - kaarten die bij een arena horen (ar = vanaf welke arena ze in packs zitten). Laden na cards-grow.js en voor levels.js. Alleen teksten en getallen.
   De regels staan in arenas.js, het beeld in arenas-draw.js. Een kaart die je al hebt blijft altijd van jou. */
(function (root) {
'use strict';
function extend(D) {
const R=(id,as,t,h,o)=>{D.EFF[id]=Object.assign({n:t.replace('{v}%','').replace('{v}',''),t,h,as,rule:1},o||{});};
R('xIcicle','dmg','Every 6s, an icicle hits the nearest enemy for {v}x damage','tik: elke 6 s v*schade op de dichtstbijzijnde vijand binnen bereik');
R('xSnap','eSpd','Every 15s, freezes all enemies in range for {v}s','tik: elke 15 s staan alle vijanden binnen bereik v seconden stil, bazen de helft, heavy niet',{cap:4});
R('xShatter','dmg','Every 8th kill bursts into ice for {v}x damage','elke achtste vernietigde vijand: v*schade op alles binnen 15 m eromheen');
R('xEmber','dmg','Every 6th shot also burns the nearest enemy for {v}x damage over 3s','elk zesde schot: v*schade over 3 s op de dichtstbijzijnde vijand');
R('xMagma','dmg','Every 10s, a magma pool deals {v}x damage per second for 5s','tik: elke 10 s een plas van 9 m onder de dichtstbijzijnde vijand, v*schade per seconde');
R('xErupt','dmg','Every 20s, 8 lava rocks hit for {v}x damage each','tik: elke 20 s acht stenen op willekeurige vijanden binnen bereik, v*schade per steen');
R('xSplint','dmg','Every 5th kill throws 3 crystal splinters for {v}x damage','elke vijfde kill: v*schade op de drie dichtstbijzijnde vijanden');
R('xSkin','defP','Blocks the first {v} hits of every wave','begin van een wave: v klappen op de toren doen niets',{cap:12});
R('xRefract','dmg','Every 12s, a beam jumps between 5 enemies for {v}x damage','tik: elke 12 s v*schade op vijf vijanden na elkaar');
R('xGust','dmg','Every 10s, a gust hits everything within 20 m for {v}x damage','tik: elke 10 s v*schade op alles binnen 20 m');
R('xHoard','cash','Every 10th kill pays {v}x its cash','elke tiende kill: v keer de cash');
R('xSunray','dmg','A sunbeam circles the tower for {v}x damage per second','een straal die in 8 s rondgaat: v*schade per seconde op wat hij raakt');
R('xAcid','dmg','Every 10s, acid burns the 3 strongest enemies for {v}x damage over 5s','tik: elke 10 s v*schade over 5 s op de drie met het meeste leven');
R('xSpore','dmg','Every 6th kill leaves a cloud: {v}x damage per second for 4s','elke zesde kill: een wolk van 10 m, v*schade per seconde');
R('xRegrow','regen','Repairs {v}% of Health every 10s','tik: elke 10 s v*maxHp erbij',{p:1,cap:.2});
R('xStatic','dmg','Every 10th shot jumps to 3 enemies for {v}x damage','elke tiende schot: v*schade op de drie dichtstbijzijnde');
R('xRod','dmg','Every 8s, lightning hits the strongest enemy for {v}x damage','tik: elke 8 s v*schade op de vijand met het meeste leven');
R('xStorm','dmg','+{v}% damage per kill, up to 25 kills. Ends after 4s without a kill','maal 1 + v per kill',{p:1,cap:.05});
R('xSweep','dmg','Every wave starts with a hit on all enemies for {v}x damage','begin van een wave: v*schade op alles op het veld');
R('xToll','dmg','Enemies lose {v}% of their health when they enter your range','een keer per vijand: v*max eraf',{p:1,cap:.4});
R('xRush','dmg','+{v}% damage in the first 8 seconds of every wave','maal 1 + v in de eerste 8 s',{p:1});
R('xUnder','dmg','Enemies in the outer part of your range are {v}% slower','boven 60% van het bereik: v van de afgelegde weg terug',{p:1,cap:.6});
R('xDepth','dmg','Every 14s, a charge hits the biggest group for {v}x damage','tik: elke 14 s v*schade binnen 14 m');
R('xTide','dmg','Every 30s, a wave pushes enemies back and deals {v}x damage','tik: elke 30 s 12 m terug en v*schade');
R('xWell','dmg','Enemies within 15 m lose {v}% of their health every second','v van het leven dat over is, per seconde',{p:1,cap:.35});
R('xShadow','dmg','Every 3rd kill hits the next enemy with {v}% of its health','elke derde kill: v*max van de gedode vijand op de dichtstbijzijnde',{p:1});
R('xVoid','dmg','Every 40s, every enemy in range loses {v}% of its health','tik: elke 40 s v*max eraf',{p:1,cap:.7});
const C=(id,n,r,ar,k,v,s,d)=>({id,n,r,ar,e:{[k]:v},s:{[k]:s},d,extra:1});
for(const c of [
 C('c_icicle','Icicle',0,2,'xIcicle',5,3,'The tower throws it by itself. Damage and Attack Speed make it stronger.'),
 C('c_snap','Cold Snap',1,2,'xSnap',1,.25,'Bosses freeze half as long. Enemies that cannot be slowed keep moving.'),
 C('c_shatter','Shatter',2,2,'xShatter',8,5,'Hits everything within 15 m of the destroyed enemy. The six points around the tower count along.'),
 C('c_ember','Embers',0,3,'xEmber',1.5,.8,'The fire keeps burning while the enemy moves. A new ember replaces the old one.'),
 C('c_magma','Magma Pool',1,3,'xMagma',1.5,.9,'The tower throws it at the nearest enemy. Everything inside the circle burns.'),
 C('c_erupt','Eruption',3,3,'xErupt',14,9,'The rocks spread over the enemies in range, strongest first when there are few. The ring around the tower shows when it is ready.'),
 C('c_splint','Splinters',0,4,'xSplint',4,2.5,'Thrown from the destroyed enemy at the three closest to it.'),
 C('c_skin','Crystal Skin',1,4,'xSkin',2,1,'The crystals around the tower show how many hits are left. Works against bosses too.'),
 C('c_refract','Refraction',2,4,'xRefract',14,9,'Starts at the nearest enemy and jumps to the next one. It can reach enemies out of range.'),
 C('c_gust','Sand Gust',0,5,'xGust',4,2.5,'Best against enemies that reach the tower.'),
 C('c_hoard','Buried Gold',1,5,'xHoard',12,6,'The enemy leaves a gold square behind. Bosses count as well.'),
 C('c_sunray','Sun Ray',3,5,'xSunray',9,6,'One round takes 8 seconds. It reaches to the edge of your range.'),
 C('c_acid','Acid Drops',0,6,'xAcid',6,3.5,'Aims at the enemies with the most health left, so bosses are always hit.'),
 C('c_spore','Spore Cloud',1,6,'xSpore',1.6,1,'The cloud stays where the enemy was destroyed and is 10 m wide on each side.'),
 C('c_regrow','Regrowth',2,6,'xRegrow',.03,.01,'Works on top of Health Regeneration. A green pulse shows every repair.'),
 C('c_static','Static Charge',0,7,'xStatic',2.5,1.5,'Jumps to the three enemies closest to your tower.'),
 C('c_rod','Lightning Rod',1,7,'xRod',10,6,'Always picks the enemy in range with the most health left, so bosses come first.'),
 C('c_storm','Storm Surge',3,7,'xStorm',.01,.005,'The ring around the tower shows how many kills count.'),
 C('c_sweep','Street Sweep',0,8,'xSweep',4,2.5,'Also hits enemies that are still outside your range.'),
 C('c_toll','Toll Gate',1,8,'xToll',.08,.03,'Counts once per enemy. Bosses lose a fifth of that.'),
 C('c_rush','Rush Hour',2,8,'xRush',.3,.15,'The ring around the tower shows how long it lasts.'),
 C('c_under','Undertow',0,9,'xUnder',.12,.05,'Works in the outer 40% of your range. Half as strong on bosses.'),
 C('c_depth','Depth Charge',1,9,'xDepth',9,6,'Looks for the place where most enemies are together. The blast is 14 m wide on each side.'),
 C('c_tide','Tidal Wave',2,9,'xTide',14,9,'Pushes enemies back 12 m. Bosses take the damage but stay where they are.'),
 C('c_well','Gravity Well',1,10,'xWell',.06,.025,'Counts the health an enemy has left. Bosses lose a tenth of that.'),
 C('c_shadow','Second Shadow',2,10,'xShadow',.25,.08,'Hits the enemy closest to the destroyed one.'),
 C('c_collapse','Collapse',3,10,'xVoid',.3,.05,'Bosses lose a tenth of that.')
]){if(D.CARD[c.id])throw new Error('dubbele kaart '+c.id);D.CARDS.push(c);D.CARD[c.id]=c;}
return D;
}
if(typeof module!=='undefined'&&module.exports)module.exports=extend;
else extend(root.LK.D);
})(typeof window!=='undefined'?window:globalThis);
