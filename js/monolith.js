/* VECTOR BASTION - speciale toren Monolith: begint klein en groeit met elke wave. Laden na dreadnought.js. Alleen regels; beeld in monolith-draw.js.
   De groei is gemeten naar je eigen beste wave in deze tier, dus hij is voor iedereen even sterk: zwak in het begin, op je record sterker dan de Bastion en daarboven nog iets meer.
   Elk achtste deel is een plaat erbij; dan golft er ook een stoot over het veld die vijanden terugduwt. Stand: r.op.mn = aantal platen. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,X=LK.BT.x,{fx,free}=OP.x,TT=OP.TT;
const K=OP.TW.monolith={week:LK.PC.K.week+1,ref:30,top:1.2,dmg:[.68,.33],hp:[.8,.22],n:8,push:5,reach:.6,
  roots:{hp:[.95,.65],dmg:[.7,.28]},key:{aspd:.3},
  slab:{every:6,min:0,per:4,r:9,warn:.45,up:1.7,part:.75,sl:1.2,foot:.6,row:13,small:.6,ob:4,big:16,much:2.4}};      /* ref = laagste wave waarop hij vol is; dmg en hp = [begin, erbij tot je record]; vormen roots en key */
const on=r=>!!(r&&r.op&&r.op.t==='monolith'&&!r.trial);
/* 0 in het begin, 1 op je beste wave, hooguit top */
K.g=r=>Math.min(K.top,Math.max(0,r.wave-1)/Math.max(K.ref,r.best0||0));
/* zuilen: r.op.ms = [{x, y, r, t, d, u: al omhoog, n: volgende in de rij}], r.op.mc = tot de volgende keer, r.op.mo = zoveelste keer. Eerst zie je waar hij komt */
OP.TRAIT.monolith=[{n:'Heavy Foot',d:'A slab hits a second time when it sinks back into the ground.'},{n:'Standing Stones',d:'Behind every slab a smaller one rises, farther from the tower.'},{n:'Obelisk',d:'At full height, every fourth slab is a giant one under the strongest enemy.'}];
function slabs(r,dt){const o=r.op,c=K.slab,l=o.ms||(o.ms=[]),tn=OP.tr(r);
  const hit=(q,k)=>{TT.disc(r,q.x,q.y,q.r,e=>{G.hurt(r,e,q.d*k,'twr');if(!e.dead&&!e.T.boss)LK.WP.lib.slow(r,e,c.sl);});};
  for(let i=l.length-1;i>=0;i--){const q=l[i];q.t+=dt;if(!q.u&&q.t>=c.warn){q.u=1;fx({k:'mslab',x:q.x,y:q.y,r:q.r});hit(q,1);if(r.over)return;}if(q.t>=c.warn+c.up){l.splice(i,1);if(tn>=1){hit(q,c.foot);if(r.over)return;}}}
  o.mc=Math.max(0,(o.mc===undefined?c.every:o.mc)-dt);if(o.mc>0||(o.mn||0)<c.min)return;const D=TT.dps(r.s)*c.every*c.part/(tn>=1?1.35:1),n=1+Math.floor(o.mn/c.per),no=[];
  const put=(x,y,R,d,w=0)=>{l.push({x,y,r:R,d,t:-w,u:0});no.push({x,y});};
  if(tn>=3&&o.mn>=K.n&&(o.mo=(o.mo||0)+1)%c.ob===0){let b=null;for(const e of r.e)if(TT.ok(r,e)&&(!b||(e.T.boss?1e30:0)+e.hp>(b.T.boss?1e30:0)+b.hp))b=e;if(b)put(b.x,b.y,c.big,D*c.much);}
  else for(let i=0;i<n;i++){const e=TT.crowd(r,c.r,no.length?no:null);if(!e)break;put(e.x,e.y,c.r,D/Math.sqrt(n));if(tn>=2&&e.d+c.row<r.s.range*1.05)put(e.c*(e.d+c.row),e.s*(e.d+c.row),c.r*.75,D/Math.sqrt(n)*c.small,.18);}
  if(no.length){o.mc=c.every;fx({k:'mcall',to:no});}}
OP.T.monolith={id:'monolith',n:'Monolith',marks:2,c:'#8fb8ff',wk:K.week,d:'Starts weaker than your normal tower and grows with every wave, up to and beyond your best one. It raises stone slabs under groups of enemies: more slabs as it grows.',s:'Grows every wave',
 step(r,dt){const o=r.op,n=Math.floor(K.g(r)*K.n+1e-6);if(o.mn===undefined||o.mw!==r.wave){const up=o.mn!==undefined&&n>o.mn;o.mn=n;o.mw=r.wave;r.dirty=true;
   if(up){fx({k:'mono',r:r.s.range*K.reach});for(const e of r.e)if(!e.T.boss&&!e.T.heavy&&!e.T.stop&&!e.evt&&!(e.gh>0)&&free(e)&&e.d<r.s.range*K.reach){e.d+=K.push;X.turn(e,e.a);}}}slabs(r,dt);}};
OP.FORM.monolith=[{n:'Deep Roots',d:'Its health grows much more, its damage a little less.'},{n:'Keystone',d:'Once it is past your best wave, it also fires 30% faster.'}];
{const f=G.mods;G.mods=function(run){const M=f(run);if(on(run)){const g=K.g(run),q=run.op.f===1?K.roots:K;M.dmg*=q.dmg[0]+q.dmg[1]*g;M.hp*=q.hp[0]+q.hp[1]*g;if(run.op.f===2&&g>1)M.aspd*=1+K.key.aspd;}return M;};}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
