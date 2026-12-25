/* VECTOR BASTION - gewone kaarten die meegroeien met de toren en zichtbaar iets doen.
   Laden na cards-extra.js en voor levels.js. Alleen teksten en getallen; de regels staan in combat.js en core.js, het beeld in cardfx.js. */
(function (root) {
'use strict';
function extend(D) {
if(!D.CARD.c_purge)throw new Error('laad eerst cards-extra.js');
const R=(id,as,t,h,o)=>{D.EFF[id]=Object.assign({n:t.replace('{v}%','').replace('{v}',''),t,h,as,rule:1},o||{});};
R('xAegis','defP','Shield worth {v}% of Health, rebuilt each wave','golfstart: r.aeg = v*maxHp; vangt schade op na Defense en voor Health',{p:1});
R('xPlate','defA','Every hit is reduced by {v}% of Health','stats: defA + v*maxHp',{p:1,cap:.05});
R('xUwMark','uwD','Enemies hit by an ultimate weapon take +{v}% damage for 5s','treffer van een ultiem wapen: 5 s lang alle schade x(1+v), vanaf de volgende treffer',{p:1});
R('xReturn','thorn','Every hit taken fires back for {v}x damage','klap op de toren: v*dmg op de aanvaller, of op de dichtstbijzijnde als die weg is');
R('xPerkAll','perkP','+{v}% damage and health per perk','per zegen in dit gevecht: schade en leven x(1+v*aantal)',{p:1});
R('xLowHeal','regen','Repairs {v}% of Health per second below 40%','tik: hp < 0,4*maxHp, herstel + v*maxHp per seconde',{p:1,cap:.05});
D.PURGE_CD=25;D.EFF.xPurge.t='Below half health: enemies lose {v}% of their health. Ready again after '+D.PURGE_CD+' waves';
D.EFF.xPurge.h='hp < 0,5*maxHp: v*max op elke vijand, bazen de helft; daarna PURGE_CD golven opladen';
const add=(id,k,v,s,d)=>{const c=D.CARD[id];c.e[k]=v;c.s[k]=s;if(d)c.d=d;};
add('c_defP','xAegis',.1,.03,'Blocks a larger share of all damage. The shield takes damage before the tower does.');
add('c_defA','xPlate',.001,.0005,'Every hit on the tower is weakened by a larger fixed amount. More Health makes the plates thicker.');
add('c_uw','xUwMark',.1,.05,'All ultimate weapons deal more damage and mark what they hit. A mark counts for every source of damage.');
add('c_retaliate','xReturn',1,.5,'The bonus ends 5 seconds after the last hit. Hits on a Barrier wall do not count.');
add('c_perk','xPerkAll',.006,.0025,'Stronger perks, but not Extra Orb and perks with a downside. Every perk you pick adds a light around the tower.');
add('c_repair','xLowHeal',.004,.0015,'Repairs the tower faster when health is low.');
D.CARD.c_purge.d='Bosses lose half as much. The ring around the tower shows when it is ready.';
D.CARD.c_shock.d+=' Critical hits make it stronger.';
return D;
}
if(typeof module!=='undefined'&&module.exports)module.exports=extend;
else extend(root.LK.D);
})(typeof window!=='undefined'?window:globalThis);
