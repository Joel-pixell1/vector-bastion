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
const C=(id,n,r,ar,k,v,s,d)=>({id,n,r,ar,e:{[k]:v},s:{[k]:s},d,extra:1});
for(const c of [
 C('c_icicle','Icicle',0,2,'xIcicle',5,3,'The tower throws it by itself. Damage and Attack Speed make it stronger.'),
 C('c_snap','Cold Snap',1,2,'xSnap',1,.25,'Bosses freeze half as long. Enemies that cannot be slowed keep moving.'),
 C('c_shatter','Shatter',2,2,'xShatter',8,5,'Hits everything within 15 m of the destroyed enemy. The six points around the tower count along.'),
 C('c_ember','Embers',0,3,'xEmber',1.5,.8,'The fire keeps burning while the enemy moves. A new ember replaces the old one.'),
 C('c_magma','Magma Pool',1,3,'xMagma',1.5,.9,'The tower throws it at the nearest enemy. Everything inside the circle burns.'),
 C('c_erupt','Eruption',3,3,'xErupt',14,9,'The rocks spread over the enemies in range, strongest first when there are few. The ring around the tower shows when it is ready.')
]){if(D.CARD[c.id])throw new Error('dubbele kaart '+c.id);D.CARDS.push(c);D.CARD[c.id]=c;}
return D;
}
if(typeof module!=='undefined'&&module.exports)module.exports=extend;
else extend(root.LK.D);
})(typeof window!=='undefined'?window:globalThis);
