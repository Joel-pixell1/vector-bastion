/* VECTOR BASTION - meer soorten quests, vooral voor de pack-plek. Laden na alle vijanden en gebieden, voor ui.js. Alleen regels.
   Kiezen en belonen staat in quests-extra.js. Een soort komt pas als de speler hem in het spel is tegengekomen (G.qRate). */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,OP=LK.OP,Q=D.QK;
const add=(id,f,n,o)=>{if(!Q[id])Q[id]={n,b:0,nw:1,f,...o};};
/* bijzondere vijanden, ook die van Glacier en Volcano. Tellen doet G.onKill in quests-extra.js */
const MANY={strongbox:'Strongboxes',kindred:'Kindred'};
for(const k of ['hopper','buckler','kindred','smuggler','snare','pacer','crusher','racer','strongbox','scavenger','sweeper','splicer','weaver','stack','tetra','porter','surveyor','trickster','liquidator','drover','strafer','fractal','siphon','convoy','gyre','longshot','marshal','reflector','tether','detonator','borer','shroud','revenant','keystone','nullifier','gatekeeper','juggernaut','skater','hailstone','frostcaller','strider','furnace','delver','eruptor']){
  const T=D.EN[k];if(T)add('n_'+k,'enemy','Destroy {0} '+(MANY[k]||T.n+'s'),{one:'Destroy 1 '+T.n});}
/* diep in een gevecht: alleen de grenzen die bij je record passen */
const DEEP=[20,30,50,75,100,150,200,300,400,500,700,1000,1500,2000],fits=(S,d)=>d<=S.st.bestWave*.8&&d>=S.st.bestWave*.35;
for(const d of DEEP){add('p_'+d,'deep',`Clear {0} waves past wave ${d}`,{one:`Clear 1 wave past wave ${d}`,on:S=>fits(S,d)});add('b_'+d,'boss',`Destroy {0} bosses past wave ${d}`,{one:`Destroy 1 boss past wave ${d}`,on:S=>fits(S,d)});}
/* gebieden */
if(OP)for(const a of LK.AN?LK.AN.L.slice(1):['frost','volcano'])if(OP.A[a])add('a_'+a,'area',`Clear {0} waves in ${OP.A[a].n}`,{of:'waves',on:()=>OP.open('a',a),ok:r=>!!r&&!r.trial&&OP.is(r,'a',a)});
if(G.PB)add('packWin','fight','Win {0} Pack Battles',{one:'Win 1 Pack Battle',on:()=>G.PB.open()});

{const f=G.onWave;G.onWave=function(r,w){const o=f(r,w);if(!r.trial&&w>0)for(const d of DEEP)if(w>d)G.misAdd('p_'+d,1);return o;};}
{const f=G.onKill;G.onKill=function(r,e,src){if(f)f(r,e,src);if(!r.trial&&(e.k==='boss'||e.k==='titan'))for(const d of DEEP)if(r.wave>d)G.misAdd('b_'+d,1);};}
if(G.PB){const f=G.packEnd;G.packEnd=function(win,silent){const on=win&&G.PB.on(G.run)&&!G.run.over;f(win,silent);if(on)G.misAdd('packWin',1);};}
if(typeof module!=='undefined'&&module.exports)module.exports=Q;
})(typeof window!=='undefined'?window:globalThis);
