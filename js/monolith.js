/* VECTOR BASTION - speciale toren Monolith: begint klein en groeit met elke wave. Laden na dreadnought.js. Alleen regels; beeld in monolith-draw.js.
   De groei is gemeten naar je eigen beste wave in deze tier, dus hij is voor iedereen even sterk: zwak in het begin, op je record sterker dan de Bastion en daarboven nog iets meer.
   Elk achtste deel is een plaat erbij; dan golft er ook een stoot over het veld die vijanden terugduwt. Stand: r.op.mn = aantal platen. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,X=LK.BT.x,{fx,free}=OP.x;
const K=OP.TW.monolith={week:LK.PC.K.week+1,ref:30,top:1.2,dmg:[.68,.33],hp:[.8,.22],n:8,push:5,reach:.6,
  roots:{hp:[.95,.65],dmg:[.7,.28]},key:{aspd:.3}};      /* ref = laagste wave waarop hij vol is; dmg en hp = [begin, erbij tot je record]; vormen roots en key */
const on=r=>!!(r&&r.op&&r.op.t==='monolith'&&!r.trial);
/* 0 in het begin, 1 op je beste wave, hooguit top */
K.g=r=>Math.min(K.top,Math.max(0,r.wave-1)/Math.max(K.ref,r.best0||0));
OP.T.monolith={id:'monolith',n:'Monolith',marks:2,c:'#8fb8ff',wk:K.week,d:'Starts weaker than your normal tower and grows with every wave. At your best wave it is stronger, and beyond it even more.',s:'Grows every wave',
 step(r,dt){const o=r.op,n=Math.floor(K.g(r)*K.n+1e-6);if(o.mn===undefined||o.mw!==r.wave){const up=o.mn!==undefined&&n>o.mn;o.mn=n;o.mw=r.wave;r.dirty=true;
   if(up){fx({k:'mono',r:r.s.range*K.reach});for(const e of r.e)if(!e.T.boss&&!e.T.heavy&&!e.T.stop&&!e.evt&&!(e.gh>0)&&free(e)&&e.d<r.s.range*K.reach){e.d+=K.push;X.turn(e,e.a);}}}}};
OP.FORM.monolith=[{n:'Deep Roots',d:'Its health grows much more, its damage a little less.'},{n:'Keystone',d:'Once it is past your best wave, it also fires 30% faster.'}];
{const f=G.mods;G.mods=function(run){const M=f(run);if(on(run)){const g=K.g(run),q=run.op.f===1?K.roots:K;M.dmg*=q.dmg[0]+q.dmg[1]*g;M.hp*=q.hp[0]+q.hp[1]*g;if(run.op.f===2&&g>1)M.aspd*=1+K.key.aspd;}return M;};}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
