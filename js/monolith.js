/* VECTOR BASTION - speciale toren Monolith: begint klein en groeit met elke wave. Laden na dreadnought.js. Alleen regels; beeld in monolith-draw.js.
   De groei is gemeten naar je eigen beste wave in deze tier, dus hij is voor iedereen even sterk: zwak in het begin, op je record sterker dan de Bastion en daarboven nog iets meer.
   Elk achtste deel is een plaat erbij; dan golft er ook een stoot over het veld die vijanden terugduwt. Stand: r.op.mn = aantal platen. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,X=LK.BT.x,{fx,free}=OP.x,TT=OP.TT;
const K=OP.TW.monolith={week:LK.PC.K.week+1,ref:30,top:1.2,dmg:[.68,.33],hp:[.8,.22],n:8,push:5,reach:.6,
  roots:{hp:[.95,.65],dmg:[.7,.28]},key:{aspd:.3},
  slab:{every:6,min:0,per:4,r:9,warn:.45,up:1.7,part:.75,sl:1.2,foot:.6,row:13,small:.6,ob:4,big:16,much:2.4}};      /* ref = laagste wave waarop hij vol is; dmg en hp = [begin, erbij tot je record]; vormen roots en key */
/* ---------- DE SKILL TREE ---------- data; effecten in slabs(), beeld in tower-trees-draw.js */
const MT=K.tree={ws:.05,ds:.03,qr:.02,sr:{r:1.7,part:.05,push:2.5},cw:.09,ls:.4,sc:{part:.05,far:22},wt:{t:3,up:.012},gs:{cd:9,at:.36,r:.8,part:.4},mw:.03};
const tl=(r,id)=>OP.tl(r,id),node=(id,n,x,y,from,g,d,v,max=5)=>({id,n,x,y,from,g,d,v,max}),pc=v=>+(v*100).toFixed(1);
OP.TREE.monolith={col:'#8fb8ff',size:[390,580],core:[195,42],g:'M7 21V6l5-3 5 3v15zM3 21h18M12 9v8',note:'Every step changes what you see on the field. Reset is free.',nodes:[
 node('ws','Wide Slabs',75,140,[],'M3 9h18v10H3zM7 5h10M1 14h2M21 14h2','Every slab covers more ground.',l=>`+${l*5}% width`),
 node('ds','Dense Stone',195,140,[],'M6 5h12l2 15H4zM8 10h8M7 15h10','Slabs hit harder.',l=>`+${l*3}% slab`),
 node('qr','Quick Rise',315,140,[],'M12 3l6 7h-4v6h-4v-6H6zM5 20h14','Less time between two slabs.',l=>`${l*2}% sooner`),
 node('sr','Stone Ring',75,255,['ws'],'M9 8h6v8H9zM12 3a9 9 0 110 18 9 9 0 010-18','A rising slab sends out a ring that pushes back whoever stands just outside it.',l=>`${pc(MT.sr.part*l)}% ring`),
 node('cw','Crushing Weight',195,255,['ds'],'M7 3h10v8H7zM12 11v5M8 14l4 5 4-5M5 21h14','The toughest enemy under a slab is hit a second time.',l=>`+${pc(MT.cw*l)}%`),
 node('ls','Long Stand',315,255,['qr'],'M9 4h6v16H9zM3 20h18M5 9a8 8 0 000 6M19 9a8 8 0 010 6','Slabs stay up longer and slow whoever stands against them.',l=>`+${(MT.ls*l).toFixed(1)} s`),
 node('sc','Stone Chips',75,370,['sr'],'M12 13l-7-7M12 13l7-7M12 13v8M4 5h3M17 5h3','A rising slab throws chips at enemies out of its reach.',l=>`${l} chips`),
 node('wt','Weathered',195,370,['cw'],'M4 9l8-5 8 5M4 15l8 5 8-5M12 10v4','Enemies hit by a slab take more damage from everything for 3 seconds.',l=>`+${pc(MT.wt.up*l)}%`),
 node('gs','Guardian Stone',315,370,['ls'],'M12 3l8 4v6c0 4-4 7-8 8-4-1-8-4-8-8V7zM10 9h4v7h-4z','A small slab rises under an enemy that comes close to your tower.',l=>`every ${MT.gs.cd-l} s`),
 node('mw','Master Mason',195,485,['sc','wt','gs'],'M3 19h18M5 19V9h4v10M10 19V4h4v15M15 19v-7h4v7','Slab damage grows without end.',l=>`+${l*3}%`,999)]};
const on=r=>!!(r&&r.op&&r.op.t==='monolith'&&!r.trial);
/* 0 in het begin, 1 op je beste wave, hooguit top */
K.g=r=>Math.min(K.top,Math.max(0,r.wave-1)/Math.max(K.ref,r.best0||0));
/* zuilen: r.op.ms = [{x, y, r, t, d, u: al omhoog, n: volgende in de rij}], r.op.mc = tot de volgende keer, r.op.mo = zoveelste keer. Eerst zie je waar hij komt */
OP.TRAIT.monolith=[{n:'Heavy Foot',d:'A slab hits a second time when it sinks back into the ground.'},{n:'Standing Stones',d:'Behind every slab a smaller one rises, farther from the tower.'},{n:'Obelisk',d:'At full height, every fourth slab is a giant one under the strongest enemy.'}];
function slabs(r,dt){const o=r.op,c=K.slab,l=o.ms||(o.ms=[]),tn=OP.tr(r),ws=1+MT.ws*tl(r,'ws'),ls=MT.ls*tl(r,'ls'),mw=(1+MT.ds*tl(r,'ds'))*(1+MT.mw*tl(r,'mw'));
  const hit=(q,k)=>{const wt=tl(r,'wt');let top=null;TT.disc(r,q.x,q.y,q.r,e=>{if(wt){e.mwt=r.t+MT.wt.t;e.mwv=MT.wt.up*wt;}G.hurt(r,e,q.d*k,'twr');if(e.dead)return;if(!e.T.boss)LK.WP.lib.slow(r,e,c.sl);if(!top||(e.T.boss?1e30:0)+e.hp>(top.T.boss?1e30:0)+top.hp)top=e;});return top;};
  /* een plaat die omhoog komt: ring, gewicht en splinters */
  const rise=q=>{const top=hit(q,1),cw=tl(r,'cw'),sr=tl(r,'sr'),sc=tl(r,'sc');if(r.over)return;if(cw&&top&&!top.dead){fx({k:'t2point',x:top.x,y:top.y});G.hurt(r,top,q.d*MT.cw*cw,'twr');if(r.over)return;}
   if(q.sm)return;const out=e=>Math.hypot(e.x-q.x,e.y-q.y)-e.sz*.5;
   if(sr){const Q=q.r*MT.sr.r;fx({k:'t2wave',x:q.x,y:q.y,r:Q});TT.disc(r,q.x,q.y,Q,e=>{if(out(e)<q.r)return;G.hurt(r,e,q.d*MT.sr.part*sr,'twr');if(!e.dead&&!e.T.boss&&!e.T.heavy&&!e.T.stop&&!e.evt&&e.d+MT.sr.push<r.s.range*.97)LK.WP.lib.push(e,MT.sr.push);});if(r.over)return;}
   if(sc){const near=e=>Math.hypot(e.x-q.x,e.y-q.y),t=r.e.filter(e=>TT.ok(r,e)&&out(e)>=q.r&&near(e)<q.r+MT.sc.far).sort((a,b)=>near(a)-near(b)).slice(0,sc);if(t.length){fx({k:'t2splint',x:q.x,y:q.y,p:t.map(e=>[e.x,e.y])});for(const e of t){G.hurt(r,e,q.d*MT.sc.part,'twr');if(r.over)return;}}}};
  for(let i=l.length-1;i>=0;i--){const q=l[i];q.t+=dt;if(!q.u&&q.t>=c.warn){q.u=1;fx({k:'mslab',x:q.x,y:q.y,r:q.r});rise(q);if(r.over)return;}if(q.u&&ls&&(q.c=(q.c||0)-dt)<=0){q.c=.3;TT.disc(r,q.x,q.y,q.r,e=>{if(!e.T.boss)LK.WP.lib.slow(r,e,.35);});}if(q.t>=c.warn+c.up+ls){l.splice(i,1);if(tn>=1){hit(q,c.foot);if(r.over)return;}}}
  const D=TT.dps(r.s)*c.every*c.part*mw/(tn>=1?1.35:1),gs=tl(r,'gs'),every=c.every*(1-MT.qr*tl(r,'qr'));
  /* de wachtsteen: een kleine plaat onder wie te dichtbij komt, met zijn eigen wachttijd */
  if(gs&&(o.mg=Math.max(0,(o.mg||0)-dt))<=0){let b=null;for(const e of r.e)if(TT.ok(r,e)&&e.d<r.s.range*MT.gs.at&&(!b||e.d<b.d))b=e;if(b){o.mg=MT.gs.cd-gs;l.push({x:b.x,y:b.y,r:c.r*MT.gs.r*ws,d:D*MT.gs.part,t:0,u:0,sm:1});}}
  o.mc=Math.max(0,(o.mc===undefined?c.every:o.mc)-dt);if(o.mc>0||(o.mn||0)<c.min)return;const n=1+Math.floor(o.mn/c.per),no=[];
  const put=(x,y,R,d,w=0)=>{l.push({x,y,r:R*ws,d,t:-w,u:0});no.push({x,y});};
  if(tn>=3&&o.mn>=K.n&&(o.mo=(o.mo||0)+1)%c.ob===0){let b=null;for(const e of r.e)if(TT.ok(r,e)&&(!b||(e.T.boss?1e30:0)+e.hp>(b.T.boss?1e30:0)+b.hp))b=e;if(b)put(b.x,b.y,c.big,D*c.much);}
  else for(let i=0;i<n;i++){const e=TT.crowd(r,c.r,no.length?no:null);if(!e)break;put(e.x,e.y,c.r,D/Math.sqrt(n));if(tn>=2&&e.d+c.row<r.s.range*1.05)put(e.c*(e.d+c.row),e.s*(e.d+c.row),c.r*.75,D/Math.sqrt(n)*c.small,.18);}
  if(no.length){o.mc=every;fx({k:'mcall',to:no});}}
OP.T.monolith={id:'monolith',n:'Monolith',marks:2,c:'#8fb8ff',wk:K.week,d:'Starts weaker than your normal tower and grows with every wave, up to and beyond your best one. It raises stone slabs under groups of enemies: more slabs as it grows.',s:'Grows every wave',
 step(r,dt){const o=r.op,n=Math.floor(K.g(r)*K.n+1e-6);if(o.mn===undefined||o.mw!==r.wave){const up=o.mn!==undefined&&n>o.mn;o.mn=n;o.mw=r.wave;r.dirty=true;
   if(up){fx({k:'mono',r:r.s.range*K.reach});for(const e of r.e)if(!e.T.boss&&!e.T.heavy&&!e.T.stop&&!e.evt&&!(e.gh>0)&&free(e)&&e.d<r.s.range*K.reach){e.d+=K.push;X.turn(e,e.a);}}}slabs(r,dt);}};
{const f=OP.mul;OP.mul=(r,e)=>f(r,e)*(on(r)&&e.mwt>r.t?1+e.mwv:1);}
OP.FORM.monolith=[{n:'Deep Roots',d:'Its health grows much more, its damage a little less.'},{n:'Keystone',d:'Once it is past your best wave, it also fires 30% faster.'}];
{const f=G.mods;G.mods=function(run){const M=f(run);if(on(run)){const g=K.g(run),q=run.op.f===1?K.roots:K;M.dmg*=q.dmg[0]+q.dmg[1]*g;M.hp*=q.hp[0]+q.hp[1]*g;if(run.op.f===2&&g>1)M.aspd*=1+K.key.aspd;}return M;};}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
