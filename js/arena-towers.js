/* VECTOR BASTION - speciale torens die bij een arena horen. Laden na de arena's (arenas-far.js). Alleen regels; beeld in arena-towers-draw.js.
   AN.tower(arena, toren): de toren gaat open zodra je de eigen boss van die arena een keer verslaat (S.arb), of de arena daarna al open hebt. Hij heeft geen level. Marks, vormen en eigenschappen werken als bij de andere torens.
   Stand in r.op, gaat niet mee in de opslag: ze zijn er na een paar seconden weer. ALLE sterktes staan in OP.TW.<toren>. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,AN=LK.AN,TT=OP.TT,{ok,dps,seg,disc,crowd,line,gun}=TT,{fx}=OP.x,TAU=Math.PI*2,lib=()=>LK.WP.lib,BT=()=>LK.BT;
AN.TW={};
AN.beat=n=>G.S.maxTier>n||(G.S.arb||[]).includes(n);
AN.tower=(ar,T)=>{OP.T[T.id]=Object.assign(T,{lv:Infinity,lv0:Infinity,marks:0,ar,wk:LK.PC.K.week+1});OP.TRAIT[T.id]=T.tr;OP.FORM[T.id]=T.fo;AN.TW[ar]=T.id;};
{const f=OP.open;OP.open=(k,id)=>k==='t'&&OP.T[id]&&OP.T[id].ar?AN.beat(OP.T[id].ar):f(k,id);}
const hit=(r,e,d)=>G.hurt(r,e,d,'twr'),all=(r,f)=>{for(const e of r.e.slice())if(ok(r,e)){f(e);if(r.over)return;}},near=(r,x,y,no)=>{let b=null,m=1e9;for(const e of r.e)if(ok(r,e)&&!(no&&no(e))){const q=(e.x-x)**2+(e.y-y)**2;if(q<m){m=q;b=e;}}return b;};

/* ---------- REFRACTOR (Crystal Caves) ----------
   Zes kristallen in een ring (acht met Eight Crystals). De speler kiest per plaats een soort; de straal loopt altijd in die volgorde langs alle plaatsen en neemt mee wat elk kristal hem geeft. De volgorde is dus de keuze.
   Opslag: S.op.cr = [soort per plaats] (acht plaatsen, de eerste zes tellen in de gewone vorm; oudere saves hebben er zeven). In een gevecht: r.op.cr = kopie, ra = draaiing van de ring, rg = glans.
   Soort: m = marks met deze toren. Bij het langsgaan verandert een kristal de straal q: {d: maal schade, nx: maal de volgende snee, sl, fi, he, li: vanaf hier}. w = sterkte: twee gelijke naast elkaar 1.5, naast een Diamond 2. */
const K=OP.TW.refractor={gun:.66,every:2.4,n:6,big:8,at:.72,w:2.6,part:.187,boss:1.35,turn:2.4,clear:.15,ruby:.5,slow:1.6,burn:{t:3,tick:.5,part:.75},heal:.0012,arc:{r:20,part:.5},split:2.2,onyx:.65,pair:1.5,dia:2,mix:1.25,pure:1.1,star:{part:1.05},sev:.915,face:.09,image:{t:1.1,tick:.22,part:.05},full:6,glow:{per:30,max:10,add:.04}};
const Q=AN.CR={clear:{n:'Clear',c:'#d9d2f2',m:0,d:'The beam deals 15% more damage from here on.'},ruby:{n:'Ruby',c:'#ff6b81',m:0,d:'The next cut deals 50% more damage.'},sapphire:{n:'Sapphire',c:'#6fb1ff',m:0,d:'From here on, cut enemies are slower for a moment.'},amber:{n:'Amber',c:'#ffb45c',m:1,d:'From here on, cut enemies burn for 3 seconds.'},emerald:{n:'Emerald',c:'#5fe39a',m:2,d:'From here on, every cut repairs a little Health.'},topaz:{n:'Topaz',c:'#ffe66b',m:3,d:'From here on, every cut jumps to one enemy close by.'},amethyst:{n:'Amethyst',c:'#c77dff',m:4,d:'Fires a second beam at the strongest enemy.'},onyx:{n:'Onyx',c:'#8f97b8',m:6,d:'The next cut happens twice.'},diamond:{n:'Diamond',c:'#ffffff',m:8,d:'Doubles the crystal before and after it.'}};
const DEFC=['ruby','clear','sapphire','clear','ruby','clear','sapphire','ruby'];
AN.crOpen=k=>!!Q[k]&&OP.marks('t','refractor')>=Q[k].m;
AN.crystals=()=>{const l=Array.isArray(G.S.op.cr)?G.S.op.cr:[];return DEFC.map((d,i)=>AN.crOpen(l[i])?l[i]:d);};
AN.setCrystal=(i,k)=>{if(!(i>=0&&i<8)||!AN.crOpen(k))return false;const l=AN.crystals();l[i]=k;G.S.op.cr=l;return true;};
/* sterkte per plaats en wat de hele reeks doet */
AN.crPlan=l=>{const n=l.length,w=l.map((k,i)=>{let v=1;if(k!=='diamond'){if(l[i-1]===k||l[i+1]===k)v*=K.pair;for(const j of [i-1,i+1])if(l[j]==='diamond')v*=K.dia;}return v;}),s=new Set(l).size;return {w,mix:s>=5,pure:s===1,m:s>=5?K.mix:s===1?K.pure:1};};
const spot=K.spot=(R,n,i,ra)=>{const a=ra+i*TAU/n;return [Math.cos(a)*R*K.at,Math.sin(a)*R*K.at];};
/* Star Route: steeds naar de overkant; acht kristallen geven een echte ster */
const order=K.order=(n,f)=>f!==2?Array.from({length:n},(_,i)=>i):n===6?[0,3,1,4,2,5]:Array.from({length:n},(_,i)=>i*3%n);
const route=K.route=(R,n,f,ra)=>[[0,0],...order(n,f).map(i=>spot(R,n,i,ra)),[0,0]];
const cnt=(r,p)=>{let n=0;const l=r.e.filter(e=>ok(r,e)).slice(0,36);for(let i=1;i<p.length;i++){const [a,b]=p[i-1],X=p[i][0]-a,Y=p[i][1]-b,L=X*X+Y*Y||1;for(const e of l){const u=Math.max(0,Math.min(1,((e.x-a)*X+(e.y-b)*Y)/L));if((a+X*u-e.x)**2+(b+Y*u-e.y)**2<(K.w+e.sz*.5)**2)n+=e.T.boss?3:e.k==='swarm'?.4:1;}}return n;};
function shine(r,o,p,l,P,back){const s=r.s,q={d:P.m*(1+K.glow.add*Math.min(K.glow.max,Math.floor((o.rg||0)/K.glow.per))),nx:1,tw:0},base=dps(s)*K.every*K.part*(l.length>K.n?K.sev:1)*(o.f===2?K.star.part:1)*(back?.6:1);const pts=back?p.slice().reverse():p,ks=back?l.slice().reverse():l,ws=back?P.w.slice().reverse():P.w;
  for(let j=1;j<pts.length;j++){const nx=q.nx,tw=q.tw;q.nx=1;q.tw=0;for(let t=0;t<(tw?2:1);t++){seg(r,...pts[j-1],...pts[j],K.w*(nx>1?1.4:1),e=>{const d=base*q.d*nx*(t?tw:1)*(e.T.boss?K.boss:1);hit(r,e,d);o.rg=(o.rg||0)+(e.T.boss?3:e.k==='swarm'?.3:1);
     if(q.he&&r.hp<s.hp)r.hp=Math.min(s.hp,r.hp+s.hp*K.heal*q.he);if(q.li&&!r.over){const b=near(r,e.x,e.y,z=>z===e);if(b&&Math.hypot(b.x-e.x,b.y-e.y)<K.arc.r){fx({k:'atshot',x:e.x,y:e.y,x2:b.x,y2:b.y,c:Q.topaz.c});hit(r,b,d*K.arc.part*q.li);}}
     if(e.dead)return;if(q.sl&&!e.T.boss)lib().slow(r,e,K.slow*q.sl);if(q.fi){e.rfT=K.burn.t;e.rfD=Math.max(e.rfD||0,base*K.burn.part*q.fi/K.burn.t);}});if(r.over)return;}
   if(j>l.length)return;const k=ks[j-1],w=ws[j-1];if(k==='clear')q.d*=1+K.clear*w;else if(k==='ruby')q.nx=1+K.ruby*w;else if(k==='sapphire')q.sl=(q.sl||0)+w;else if(k==='amber')q.fi=(q.fi||0)+w;else if(k==='emerald')q.he=(q.he||0)+w;else if(k==='topaz')q.li=(q.li||0)+w;else if(k==='onyx')q.tw=Math.min(1.6,K.onyx*w);
   else if(k==='amethyst'){let b=null;for(const e of r.e)if(ok(r,e)&&(!b||e.hp>b.hp))b=e;if(b){fx({k:'atshot',x:pts[j][0],y:pts[j][1],x2:b.x,y2:b.y,c:Q.amethyst.c,w:2});hit(r,b,base*q.d*K.split*w*(b.T.boss?K.boss:1));if(r.over)return;}}
   if(OP.tr(r)>=1){const e=near(r,...pts[j]);if(e){fx({k:'atshot',x:pts[j][0],y:pts[j][1],x2:e.x,y2:e.y,c:Q[k].c});hit(r,e,dps(s)*K.every*K.face);if(r.over)return;}}}
  }
AN.tower(4,{id:'refractor',n:'Refractor',c:'#b48cff',s:'You choose the crystals',d:'A beam runs along a ring of crystals and back to the tower. It cuts everything on its way. You choose the crystals. Each one changes the beam for the rest of its route, so their order matters. The more it cuts, the brighter it shines, up to 40% more damage in this battle.',
 fo:[{n:'Eight Crystals',d:'Room for two more crystals. Every cut is weaker, but the beam carries more with it.'},{n:'Star Route',d:'The beam crosses the field from crystal to crystal instead of following the ring. The crystals take turns in a new order: 1, 4, 2, 5, 3, 6.'}],
 tr:[{n:'Facets',d:'Every crystal also fires at the enemy closest to it when the beam arrives.'},{n:'Afterimage',d:'The route stays lit for a second and cuts whoever is on it.'},{n:'Full Spectrum',d:'Every sixth beam also runs the whole route back.'}],
 step(r,dt){const o=r.op,f=o.f|0,s=r.s,R=s.range,n=f===1?K.big:K.n;gun(r,dt,K.gun);if(!o.cr)o.cr=AN.crystals();if(o.ra===undefined)o.ra=o.rb=-TAU/4;o.t2=Math.min(K.every,(o.t2||0)+dt);const im=o.ri||(o.ri=[]);
  o.rf=(o.rf||0)+dt;if(o.rf>=K.burn.tick){o.rf-=K.burn.tick;for(const e of r.e.slice())if(e.rfT>0&&!e.dead){e.rfT-=K.burn.tick;hit(r,e,e.rfD*K.burn.tick);if(e.rfT<=0)e.rfD=0;if(r.over)return;}}
  for(let i=im.length-1;i>=0;i--){const q=im[i];q.t+=dt;if(q.t>=K.image.t){im.splice(i,1);continue;}if((q.c-=dt)<=0){q.c=K.image.tick;for(let j=1;j<q.p.length;j++){seg(r,...q.p[j-1],...q.p[j],K.w*.7,e=>hit(r,e,dps(s)*K.every*K.image.part));if(r.over)return;}}}
  /* de ring draait naar de stand waarin de straal de meeste vijanden pakt */
  const u=((o.rb-o.ra)%TAU+TAU*1.5)%TAU-Math.PI;o.ra+=Math.sign(u)*Math.min(Math.abs(u),K.turn*dt);
  if((o.rq=(o.rq||0)-dt)<=0&&o.t2>K.every*.35){o.rq=.9;let v=cnt(r,route(R,n,f,o.ra))+.6;o.rb=o.ra;for(let i=1;i<14;i++){const a=o.ra+i*TAU/14,c=cnt(r,route(R,n,f,a));if(c>v){v=c;o.rb=a;}}}
  if(o.t2<K.every||Math.abs(u)>.12)return;const p=route(R,n,f,o.ra);if(!cnt(r,p))return;o.t2=0;o.rq=0;const c=o.rc=(o.rc||0)+1,l=order(n,f).map(i=>o.cr[i]),P=AN.crPlan(l),full=OP.tr(r)>=3&&c%K.full===0;
  fx({k:'atbeam',p,cr:l,full});if(OP.tr(r)>=2)im.push({p,t:0,c:K.image.tick});shine(r,o,p,l,P);if(full&&!r.over)shine(r,o,p,l,P,1);}});

/* de eigen boss van een arena verslaan speelt de toren vrij */
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(r.trial||e.k!=='boss'||e.evt||!AN.TW[r.tier]||AN.beat(r.tier))return;const h=(BT().HOME||[]).find(q=>q.a===(r.op||{}).a);if(!h||(e.bid||BT().bossOf(e.bw||e.aw||r.wave).id)!==h.b.id)return;(G.S.arb=G.S.arb||[]).push(r.tier);G.emit('artower',AN.TW[r.tier]);};}
if(typeof module!=='undefined'&&module.exports)module.exports=AN;
})(typeof window!=='undefined'?window:globalThis);
