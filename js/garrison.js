/* VECTOR BASTION - de modus Garrison: de toren doet half zoveel schade, je turrets doen het werk. Laden na saboteur.js. Alleen regels; turrets.js leest TR.G, het beeld is dat van turrets-draw.js.
   Zes plekken in plaats van twee tot vier, vijf levels, en goedkoper zolang je er veel bouwt. Je begint met een Gunner. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,TR=LK.TR;
const K=TR.G={n:6,max:5,cost:[10,24,52,110,230],more:.18,gun:9,dmg:.5};      /* cost = kills per level, more = duurder per turret die al staat, gun = maal op de Gunner */
OP.M.garrison={id:'garrison',n:'Garrison',lv:12,c:'#9fd0ff',i:'garrison',wk:LK.PC.K.week,d:'Your tower deals half damage. Six turret spots with up to five levels do the rest. You start with one Gunner.',s:'Turrets do the work',coin:1.15};
{const f=G.stats;G.stats=function(run){const s=f(run);if(OP.is(run,'m','garrison'))s.dmg*=K.dmg;return s;};}
{const f=G.newRun;G.newRun=function(...a){const r=f(...a);if(TR.on(r)&&OP.is(r,'m','garrison')&&!r.tu){r.tu=Array(K.n).fill(null);r.tu[0]={k:'gun',l:1,cd:0,pay:0};}return r;};}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
