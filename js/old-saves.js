/* VECTOR BASTION - wat er in de opslag kan staan van onderdelen die eruit zijn. Laden na openings.js. Alleen regels.
   Turrets (tot 26 december): wat ze in een lopend gevecht kostten komt terug als cash, en de keuzes die onthouden werden gaan weg. De marks van Garrison, Rover, Deflector, Shuffle, Bumper Yard en Hatch Bay blijven meetellen (OP.GONE in operations.js). */
(function(root){
'use strict';
const LK=root.LK,G=LK.G;
{const f=G.resume;G.resume=o=>{const r=f(o);if(r&&Array.isArray(o.tu)){let n=0;for(const q of o.tu)if(Array.isArray(q)&&q[2]>0&&isFinite(q[2]))n+=q[2];r.cash+=n;}for(const k of ['tu','tg','tf'])delete G.S[k];return r;};}
{const f=G.newRun;G.newRun=function(...a){for(const k of ['tu','tg','tf'])delete G.S[k];return f(...a);};}
if(typeof module!=='undefined'&&module.exports)module.exports={};
})(typeof window!=='undefined'?window:globalThis);
