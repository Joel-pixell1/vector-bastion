/* VECTOR BASTION - speciale torens: dezelfde upgrades, kaarten en wapens, maar een andere manier van vechten. Laden na operations.js.
   Gekozen per gevecht, net als de modus en het gebied (OP.T). Ze gaan open met marks. Alleen regels; het beeld staat in towers-draw.js.
   Een toren verandert de gewone schoten (gun = deel dat overblijft) en krijgt er iets eigens voor terug. Alles groeit mee met Damage en Attack Speed. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,{fx,near,free}=OP.x,TT=OP.TT,TAU=Math.PI*2;
const K=OP.TW={
 vulcan:{lo:-.3,hi:.6,up:14,down:9,salvo:{n:6,part:.8,left:.7,spool:.85,v:70,w:1.8},second:.3,melt:{every:4,t:2.4,n:22,part:.42}},                       /* vuursnelheid koud en heet, seconden tot heet en weer koud */
 lancer:{gun:.4,every:1.2,part:.6,w:3.2,range:1.15,hop:{t:.13,part:.45},push:7,grand:{every:6,m:1.7,w:2,n:4}},       /* part = deel van de schade per seconde dat in de lans zit */
 citadel:{gun:.5,every:3,part:.27,range:.72,hp:1.6,great:{every:3,m:1.8,push:6},ring:{at:.62,t:3.5,w:2,part:.45,sl:1},echo:{t:.7,part:.45},quake:{r:11,part:.4,n:6}},
 nexus:{gun:.7,n:4,at:.42,see:.62,part:.32,rate:3,cross:{every:6,part:.3,boss:1.4},arc:{n:2,r:24,part:.5},plate:{r:5,every:2.5,part:.35,push:9},lock:{every:4,t:1.2,part:1}},
 reaver:{hp:.7,lash:{every:12,r:11,part:1.1},finish:{hp:.12,every:.6},thirst:{t:3,heal:.02},rush:{n:4,t:.2},add:.02,max:1,fade:.12,heal:.003}};
/* ---------- DE SKILL TREES van Vulcan en Lancer ---------- data; effecten hieronder, beeld in tower-trees-draw.js. Elke stap is een eigen, rustig beeld */
const node=(id,n,x,y,from,g,d,v,max=5)=>({id,n,x,y,from,g,d,v,max}),tl=(r,id)=>OP.tl(r,id),pct=v=>Math.round(v*100);
const VT=K.vulcan.tree={qh:.1,hr:{d:.04,w:.12},sh:.025,hw:{r:21,part:.05,every:.5,at:.6},gf:{up:.025,n:6},ab:{t:2,part:.018,every:.5},od:{t:2.5,up:.08},sl:{every:3,d:.3,w:3.4},eb:{r:9,part:.07},mw:.03};
const LT=K.lancer.tree={bl:.05,sh:.03,qd:.02,wk:{t:.8,add:.3,part:.035,max:3},pt:.12,rb:{r:10,part:.05},pn:.18,mo:{up:.006,n:8},cc:{every:4,part:.1,add:.07},mw:.03};
OP.TREE.vulcan={col:'#ffb347',size:[390,580],core:[195,42],g:'M5 9h9M5 12h14M5 15h9M3 6v12',note:'Every step changes what you see on the field. Reset is free.',nodes:[
 node('qh','Quick Heat',75,140,[],'M13 2L5 14h6l-1 8 8-12h-6z','The barrels reach full heat sooner, so salvos come more often.',l=>`${l*10}% faster`),
 node('hr','Heavy Rounds',195,140,[],'M4 9h10l6 3-6 3H4zM8 9v6','Salvo rounds are thicker and hit harder.',l=>`+${l*4}% salvo`),
 node('sh','Stored Heat',315,140,[],'M7 4h10v16H7zM7 14h10M7 9h10','More heat stays in the barrels after a salvo.',l=>`+${pct(VT.sh*l)}% heat`),
 node('hw','Heat Ring',75,255,['qh'],'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 9a3 3 0 110 6 3 3 0 010-6','While the barrels are hot, a ring of heat burns whoever comes close.',l=>`${l*5}% burn`),
 node('gf','Gathering Fire',195,255,['hr'],'M3 12h18M15 6l6 6-6 6M5 8l4 4-4 4','Each enemy a salvo round passes through makes it longer and stronger.',l=>`+${pct(VT.gf.up*l)}% per enemy`),
 node('ab','Afterburn',315,255,['sh'],'M12 3c6 7 6 9 5 13a5 5 0 01-10 0c-1-4 1-6 5-13zM12 13v5','Enemies hit by a salvo keep burning for two seconds.',l=>`${(VT.ab.part*l*100).toFixed(1)}% burn`),
 node('od','Overdrive',75,370,['hw'],'M4 5l7 7-7 7M12 5l7 7-7 7','After a salvo the tower fires faster for a short time. The core glows white.',l=>`+${l*8}% fire rate`),
 node('sl','Slug Round',195,370,['gf'],'M3 7h11l7 5-7 5H3zM7 7v10M11 7v10','Every third salvo also sends one huge round through the thickest line.',l=>`${100+pct(VT.sl.d*l)}% of a round`),
 node('eb','End Burst',315,370,['ab'],'M12 7l5 5-5 5-5-5zM12 2v3M12 19v3M2 12h3M19 12h3','Salvo rounds burst where they reach the edge of your range.',l=>`${l*7}% burst`),
 node('mw','Master Barrels',195,485,['od','sl','eb'],'M4 6h16M4 12h16M4 18h16M8 3v18M16 3v18','Salvo damage grows without end.',l=>`+${l*3}%`,999)]};
OP.TREE.lancer={col:'#7fd4ff',size:[390,580],core:[195,42],g:'M3 21L17 7M14 4l7-1-1 7zM5 15l4 4',note:'Every step changes what you see on the field. Reset is free.',nodes:[
 node('bl','Broad Lance',75,140,[],'M3 7l18 4v2L3 17zM3 12h10','The lance is wider and catches more enemies.',l=>`+${l*5}% width`),
 node('sh','Sharpened',195,140,[],'M3 12h12M15 6l7 6-7 6zM3 8h7M3 16h7','The lance hits harder.',l=>`+${l*3}% lance`),
 node('qd','Quick Draw',315,140,[],'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v4l3 2','Less time between two lances.',l=>`${l*2}% sooner`),
 node('wk','Wake',75,255,['bl'],'M3 9h18M3 15h18M7 5l-3 4M13 5l-3 4M19 5l-3 4','The path of the lance stays sharp for a moment and cuts whoever crosses it.',l=>`${(LT.wk.t+LT.wk.add*(l-1)).toFixed(1)} s`),
 node('pt','Point Strike',195,255,['sh'],'M12 5l7 7-7 7-7-7zM12 9v6M9 12h6','The farthest enemy in the line takes an extra hit.',l=>`+${pct(LT.pt*l)}%`),
 node('rb','Rim Burst',315,255,['qd'],'M5 3c10 4 10 14 0 18M12 12h9M17 8l4 4-4 4','Where the lance meets the edge of your range, it bursts.',l=>`${l*5}% burst`),
 node('pn','Pinned',75,370,['wk'],'M12 3v13M8 12l4 5 4-5M5 21h14','Enemies struck by the lance are slowed.',l=>`${(LT.pn*l).toFixed(1)} s`),
 node('mo','Momentum',195,370,['pt'],'M3 17l6-6 4 3 8-9M15 5h6v6','Every enemy struck makes the next lance stronger and thicker.',l=>`up to +${pct(LT.mo.up*LT.mo.n*l)}%`),
 node('cc','Crosscut',315,370,['rb'],'M12 3v18M3 12h18M12 3l-3 4h6zM21 12l-4-3v6zM3 12l4-3v6z','Every fourth lance also throws one to each side.',l=>`${pct(LT.cc.part+LT.cc.add*l)}% each`),
 node('mw','Master Lance',195,485,['pn','mo','cc'],'M3 21L21 3M3 15l6 6M9 9l6 6M15 3l6 6','Lance damage grows without end.',l=>`+${l*3}%`,999)]};
/* ---------- DE SKILL TREES van Citadel, Nexus en Reaver ---------- zelfde opzet: data hier, effecten in de toren, beeld in tower-trees-draw.js */
const CT=K.citadel.tree={hv:.06,qp:.03,gw:.1,cc:{add:.1,at:.55},sw:{part:.026,every:.5,at:.55,w:3},st:.3,af:{t:.6,part:.045},bd:{up:.005,n:8},gb:.14,mw:.03};
const NT=K.nexus.tree={hp:.06,fp:.04,cc:.1,tw:{every:4,part:.18,r:22},fk:{up:.018,n:5},qc:.045,pn:{r:11,part:.014,every:1.2},bc:{w:2,part:.035},cb:{r:13,part:.08},mw:.03};
const RT=K.reaver.tree={dc:.07,hg:.8,fe:{add:.0016,max:.05},lf:.08,bl:{t:2,part:.035,every:.5},lg:.1,sc:.11,qs:{every:1,part:.06,at:.6},rf:{t:2.5,up:.06},mw:.03};
const sheet=(col,g,nodes)=>({col,size:[390,580],core:[195,42],g,note:'Every step changes what you see on the field. Reset is free.',nodes});
const P=[[75,140],[195,140],[315,140],[75,255],[195,255],[315,255],[75,370],[195,370],[315,370],[195,485]];
/* negen stappen van 5 in drie rijen en een eindstap: [id, naam, teken, uitleg, waarde] */
const grid=l=>l.map(([id,n,g,d,v],i)=>node(id,n,P[i][0],P[i][1],i<3?[]:i<9?[l[i-3][0]]:[l[6][0],l[7][0],l[8][0]],g,d,v,i<9?5:999));
OP.TREE.citadel=sheet('#6dffb0','M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 8l4 2.2v4.5L12 17l-4-2.3v-4.5z',grid([
 ['hv','Heavy Wave','M3 8c6-4 12-4 18 0M3 14c6-4 12-4 18 0','Every shockwave hits harder.',l=>`+${l*6}% wave`],
 ['qp','Quick Pulse','M13 2L5 14h6l-1 8 8-12h-6z','Less time between two shockwaves.',l=>`${l*3}% sooner`],
 ['gw','Great Weight','M12 3l9 16H3zM8 14h8','Great waves hit much harder.',l=>`+${l*10}% great wave`],
 ['cc','Close Crush','M12 4l7 4v8l-7 4-7-4V8zM12 10v4M10 12h4','Enemies in the inner half of your range take more from a wave.',l=>`+${l*10}%`],
 ['sw','Sentry Ring','M12 3l8 4.5v9L12 21l-8-4.5v-9z','A thin ring stays up between the waves and cuts whoever stands on it.',l=>`${(CT.sw.part*l*100).toFixed(1)}% cut`],
 ['st','Stagger','M5 6h14M7 12h10M9 18h6','Great waves slow every enemy they hit.',l=>`${(CT.st*l).toFixed(1)} s`],
 ['af','Aftercut','M5 19L19 5M9 21l3-3M15 9l5-5','Every enemy a wave hits is cut once more a moment later.',l=>`+${l*6}% cut`],
 ['bd','Build-up','M4 20v-5M10 20v-9M16 20V7M22 20V3','Every enemy struck makes the next wave stronger.',l=>`up to +${pct(CT.bd.up*CT.bd.n*l)}%`],
 ['gb','Gate Breaker','M12 3l7 9-7 9-7-9zM8 12h8','Great waves hit bosses and heavy enemies much harder.',l=>`+${pct(CT.gb*l)}%`],
 ['mw','Master Walls','M4 8h16M4 16h16M8 8v8M16 8v8M4 4v16M20 4v16','Wave damage grows without end.',l=>`+${l*3}%`]]));
OP.TREE.nexus=sheet('#c79bff','M12 3l3 3-3 3-3-3zM12 15l3 3-3 3-3-3zM6 9l3 3-3 3-3-3zM18 9l3 3-3 3-3-3z',grid([
 ['hp','Heavy Posts','M4 9h11l5 3-5 3H4z','The outposts hit harder.',l=>`+${l*6}% shot`],
 ['fp','Fast Posts','M13 2L5 14h6l-1 8 8-12h-6z','The outposts fire more often.',l=>`+${l*4}% fire rate`],
 ['cc','Cross Charge','M3 3l18 18M21 3L3 21M12 8l4 4-4 4-4-4z','The joint strike hits harder.',l=>`+${l*10}% strike`],
 ['tw','Twin Shot','M4 8h12M4 16h12M16 5l5 3-5 3M16 13l5 3-5 3','Every fourth shot of a post also hits a second enemy.',l=>`${pct(NT.tw.part*l)}% of a shot`],
 ['fk','Focus','M12 4a8 8 0 100 16 8 8 0 000-16zM12 10a2 2 0 110 4 2 2 0 010-4','A post that keeps firing at one enemy hits it harder and harder.',l=>`up to +${pct(NT.fk.up*NT.fk.n*l)}%`],
 ['qc','Quick Cross','M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v4l3 2','Less time between two joint strikes.',l=>`${(l*4.5).toFixed(1)}% sooner`],
 ['pn','Pylon Pulse','M12 9a3 3 0 110 6 3 3 0 010-6zM8 3h8l5 5v8l-5 5H8l-5-5V8z','Each outpost sends a small ring over whoever is near it.',l=>`${l*5}% pulse`],
 ['bc','Beam Cut','M3 12h18M7 7l3 10M14 7l3 10','The beams of a joint strike cut everyone they pass through.',l=>`${l*8}% cut`],
 ['cb','Cross Burst','M12 7l5 5-5 5-5-5zM12 2v3M12 19v3M2 12h3M19 12h3','A joint strike bursts at its target.',l=>`${l*8}% burst`],
 ['mw','Master Grid','M4 8h16M4 16h16M8 4v16M16 4v16','Outpost damage grows without end.',l=>`+${l*3}%`]]));
OP.TREE.reaver=sheet('#ff5d73','M5 3c3 6 3 12-1 18M12 3c3 6 3 12-1 18M19 3c3 6 3 12-1 18',grid([
 ['dc','Deep Claws','M6 4c4 5 4 11 0 16M13 4c4 5 4 11 0 16','The claws tear harder.',l=>`+${l*9}% tear`],
 ['hg','Hunger','M4 7l8 5 8-5M4 13l8 5 8-5','Fewer kills between two tears.',l=>`every ${K.reaver.lash.every-l*RT.hg} kills`],
 ['fe','Feast','M12 4v16M4 12h16','Every kill adds more damage, and it can build up further.',l=>`+${(RT.fe.add*l*100).toFixed(1)}% per kill`],
 ['lf','Long Fangs','M4 12h16M7 9l-3 3 3 3M17 9l3 3-3 3','A tear reaches a wider group.',l=>`+${l*8}% width`],
 ['bl','Bleed','M12 3c5 7 6 9 5 12a5 5 0 01-10 0c-1-3 0-5 5-12z','Torn enemies keep bleeding for two seconds.',l=>`${l*5}% bleed`],
 ['lg','Lingering','M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v4l3 2','The added damage fades more slowly.',l=>`${l*10}% slower`],
 ['sc','Second Claw','M5 5l6 14M9 5l6 14M15 8l4 9','Every tear also strikes a second group.',l=>`${l*11}% of a tear`],
 ['qs','Quick Swipe','M4 18L18 4M13 4h6v6','Between tears a short swipe strikes whoever is closest.',l=>`${l*6}% swipe`],
 ['rf','Red Rush','M5 5l7 7-7 7M12 5l7 7-7 7','After a tear the tower fires faster for a short time.',l=>`+${l*6}% fire rate`],
 ['mw','Master Talons','M6 3l3 18M12 3v18M18 3l-3 18','Claw damage grows without end.',l=>`+${l*3}%`]]));
/* gemiddelde schade per seconde van de gewone schoten op een doel */
const dps=s=>s.dmg*(1+s.critC*(s.critD-1))*s.aspd;
const gun=(r,dt,k)=>{r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*(k-1);};
const ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&e.d<=r.s.range;
const any=r=>{for(const e of r.e)if(ok(r,e))return true;return false;};
/* salvo: zes kogels tegelijk uit de zes lopen, zo gedraaid dat ze de meeste vijanden raken. Stand: o.zb = kogels, o.zn = zoveelste salvo, o.z2 = tot het tweede, o.zm = {t, n, a} de Meltdown */
OP.TRAIT.vulcan=[{n:'Ricochet',d:'Salvo rounds bounce off the edge of your range once and come back for another enemy.'},{n:'Second Salvo',d:'Every salvo is followed at once by another, between the first six lines.'},{n:'Meltdown',d:'Every fourth salvo becomes a spiral of fire, all the way around the tower.'}];
function salvo(r,dt){const o=r.op,c=K.vulcan,q=c.salvo,l=o.zb||(o.zb=[]),tn=OP.tr(r);
  const hr=tl(r,'hr'),W=q.w+VT.hr.w*hr,P=dps(r.s)*(1+VT.mw*tl(r,'mw')),D=P*q.part*(1+VT.hr.d*hr),put=(a,d,w=W,s=0)=>l.push({x:Math.cos(a)*6,y:Math.sin(a)*6,a,v:q.v,w,d,h:{},b:tn>=1?1:0,s,burn:tl(r,'ab')?VT.ab.t:0}),ring=a=>{for(let i=0;i<q.n;i++)put(a+i*TAU/q.n,D*(tn>=2?.72:1));fx({k:'vsalvo',a});const od=tl(r,'od');if(od)o.vo=VT.od.t;};
  const gf=tl(r,'gf'),eb=tl(r,'eb'),was=eb?l.slice():null;TT.shots(r,l,dt);if(r.over)return;
  if(gf)for(const u of l){const n=Math.min(VT.gf.n,Object.keys(u.h).length);if(n>(u.g||0)){u.d*=1+VT.gf.up*gf*(n-(u.g||0));u.g=n;}}
  if(eb)for(const u of was)if(!l.includes(u)){fx({k:'t2burst',x:u.x,y:u.y,r:VT.eb.r,c:'#ffb347'});TT.disc(r,u.x,u.y,VT.eb.r,e=>G.hurt(r,e,P*VT.eb.part*eb,'twr'));if(r.over)return;}
  if(o.z2>0&&(o.z2-=dt)<=0)ring(o.za+TAU/q.n/2);
  if(o.zm){const m=o.zm,N=c.melt.n;m.t+=dt;while(m.n<N&&m.t>=m.n*c.melt.t/N){put(m.a+m.n*TAU*2/N*1.045,D*c.melt.part);put(m.a+Math.PI+m.n*TAU*2/N*1.045,D*c.melt.part);m.n++;}if(m.n>=N)o.zm=null;return;}
  if(o.q<1||!any(r))return;
  let b=0,bn=-1;const S=TAU/q.n,es=r.e.filter(e=>ok(r,e)).slice(0,30);for(const e of es){let n=0;for(const u of es){const k=((u.a-e.a)%S+S*1.5)%S-S/2;if(Math.abs(k)*u.d<q.w+u.sz*.5)n+=u.T.boss?4:1;}if(e===r.tgt)n+=9;if(n>bn){bn=n;b=e.a;}}
  o.q=Math.min(.94,(o.f===2?q.spool:q.left)+VT.sh*tl(r,'sh'));o.za=b;o.zn=(o.zn||0)+1;o.zf=1;if(tn>=3&&o.zn%c.melt.every===0)o.zm={t:0,n:0,a:b};else{ring(b);if(tn>=2)o.z2=c.second;}
  const sl=tl(r,'sl');if(sl&&o.zn%VT.sl.every===0)put(b,D*(1+VT.sl.d*sl),VT.sl.w,1);}
/* wat de boom naast de salvo's doet: hittering, naverbranden en Overdrive */
function heat(r,dt){const o=r.op,P=dps(r.s)*(1+VT.mw*tl(r,'mw'));
  if(o.vo>0){o.vo-=dt;r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*VT.od.up*tl(r,'od');}
  const hw=tl(r,'hw');o.hr=hw&&o.q>=VT.hw.at?1:0;if(o.hr&&(o.ht=(o.ht||0)-dt)<=0){o.ht=VT.hw.every;let n=0;TT.disc(r,0,0,VT.hw.r,e=>{n++;G.hurt(r,e,P*VT.hw.part*hw*VT.hw.every*2,'twr');});if(n)fx({k:'t2heat',r:VT.hw.r});if(r.over)return;}
  const ab=tl(r,'ab');if(!ab)return;if((o.bt=(o.bt||0)-dt)>0)return;o.bt=VT.ab.every;for(const e of r.e.slice())if(e.vb>r.t&&ok(r,e)){G.hurt(r,e,P*VT.ab.part*ab,'twr');if(r.over)return;}}
const light=e=>free(e)&&!e.T.boss&&!e.T.heavy&&!e.T.stop&&!e.evt;
/* Lancer: de lans kaatst aan de rand van het bereik verder, in de richting met de meeste vijanden. o.lq = wat nog moet kaatsen, o.ln = zoveelste lans */
OP.TRAIT.lancer=[{n:'Impale',d:'The lance throws lighter enemies back.'},{n:'Second Bounce',d:'The lance bounces twice.'},{n:'Grand Lance',d:'Every sixth lance is twice as wide, hits harder and bounces four times.'}];
/* alles op een lans-lijn vanuit de toren; f krijgt ieder die geraakt wordt */
function thrust(r,a,w,d,f){const x=Math.cos(a),y=Math.sin(a);for(const e of r.e.slice())if(ok(r,e)&&e.x*x+e.y*y>0&&Math.abs(e.x*y-e.y*x)<w+e.sz*.5){G.hurt(r,e,d,'twr');if(r.over)return;if(f)f(e);}}
function rim(r,x,y,d){const n=tl(r,'rb');if(!n||r.over)return;fx({k:'t2burst',x,y,r:LT.rb.r,c:'#7fd4ff'});TT.disc(r,x,y,LT.rb.r,e=>G.hurt(r,e,d*LT.rb.part*n,'twr'));}
/* het lichtspoor: snijdt ieder een keer die eroverheen loopt */
function wakes(r,dt){const l=r.op.tw;if(!l||!l.length)return;for(let i=l.length-1;i>=0;i--){const q=l[i];if((q.t-=dt)<=0){l.splice(i,1);continue;}if((q.c-=dt)>0)continue;q.c=.15;const x=Math.cos(q.a),y=Math.sin(q.a);
  for(const e of r.e.slice())if(ok(r,e)&&!q.h[e.id]&&e.x*x+e.y*y>0&&Math.abs(e.x*y-e.y*x)<q.w+e.sz*.5){q.h[e.id]=1;fx({k:'t2cut',x:e.x,y:e.y,c:'#7fd4ff'});G.hurt(r,e,q.d,'twr');if(r.over)return;}}}
function hops(r,dt){const l=r.op.lq,c=K.lancer.hop;if(!l)return;for(let i=l.length-1;i>=0;i--){const q=l[i];if((q.t-=dt)>0)continue;l.splice(i,1);const a=TT.line(r,q.x,q.y,r.s.range*2,q.w);if(a===null)continue;
  const C=Math.cos(a),S=Math.sin(a),L=Math.max(0,-2*(q.x*C+q.y*S)),x=q.x+C*L,y=q.y+S*L;if(L<8)continue;fx({k:'lhop',x:q.x,y:q.y,x2:x,y2:y,w:q.w});TT.seg(r,q.x,q.y,x,y,q.w,e=>G.hurt(r,e,q.d,'twr'));if(r.over)return;rim(r,x,y,q.d/c.part);if(r.over)return;if(q.n>1)l.push({...q,t:c.t,x,y,n:q.n-1,d:q.d*.8});}}
/* Citadel: elke derde golf is groot. o.cr = ring die blijft staan, o.ce = tot de echo, o.cn = zoveelste golf, o.cm = geraakt door de vorige golf, o.ca = nasnedes die nog komen */
OP.TRAIT.citadel=[{n:'Ramparts',d:'Every great wave leaves a wall of light that cuts and slows whoever crosses it.'},{n:'Echo',d:'Every great wave runs back from the edge to the tower.'},{n:'Chain Quake',d:'Enemies destroyed by a wave send out a small wave of their own.'}];
function wave(r,d,push,big){const c=K.citadel.quake,t=OP.tr(r)>=3,fell=[],o=r.op,cc=tl(r,'cc'),af=tl(r,'af'),st=big?tl(r,'st'):0,gb=big?tl(r,'gb'):0,in_=r.s.range*CT.cc.at;let hit=0;
  for(const e of r.e.slice())if(ok(r,e)){hit++;const q=d*(e.d<=in_?1+CT.cc.add*cc:1)*(e.T.boss||e.T.heavy?1+CT.gb*gb:1);if(gb&&(e.T.boss||e.T.heavy))fx({k:'t2point',x:e.x,y:e.y});G.hurt(r,e,q,'twr');if(r.over)return hit;
    if(e.dead){if(t&&fell.length<c.n&&e.k!=='swarm')fell.push(e);}else{if(push&&e.d+push<r.s.range*.97&&light(e))LK.WP.lib.push(e,push);if(st&&!e.T.boss){LK.WP.lib.slow(r,e,CT.st*st);e.ctst=r.t+CT.st*st;}if(af){e.caf=(e.caf||0)+q*CT.af.part*af;e.cat=CT.af.t;}}}
  for(const q of fell){fx({k:'cquake',x:q.x,y:q.y,r:c.r});TT.disc(r,q.x,q.y,c.r,e=>G.hurt(r,e,d*c.part,'twr'));if(r.over)return hit;}return hit;}
function walls(r,dt){const o=r.op,c=K.citadel;if(tl(r,'af'))for(const e of r.e.slice())if(e.cat>0&&(e.cat-=dt)<=0){const d=e.caf;e.caf=0;if(ok(r,e)){fx({k:'t2cut',x:e.x,y:e.y,c:'#dcffe9'});G.hurt(r,e,d,'twr');if(r.over)return;}}
  const sw=tl(r,'sw');if(sw&&(o.sw=(o.sw||0)-dt)<=0){o.sw=CT.sw.every;const D=r.s.range*CT.sw.at;for(const e of r.e.slice())if(ok(r,e)&&Math.abs(e.d-D)<CT.sw.w+e.sz*.5){fx({k:'ccut',x:e.x,y:e.y,a:e.a+Math.PI/2});G.hurt(r,e,dps(r.s)*c.every*CT.sw.part*sw*(1+CT.mw*tl(r,'mw')),'twr');if(r.over)return;}}
  if(o.ce>0&&(o.ce-=dt)<=0){fx({k:'cecho',r:r.s.range});wave(r,dps(r.s)*c.every*c.part*c.echo.part*(1+CT.mw*tl(r,'mw')),0);if(r.over)return;}
  const q=o.cr;if(!q)return;if((q.t-=dt)<=0){o.cr=null;return;}const D=r.s.range*c.ring.at;for(const e of r.e.slice()){if(!ok(r,e)||q.h[e.id]||Math.abs(e.d-D)>c.ring.w+e.sz*.5)continue;q.h[e.id]=1;fx({k:'ccut',x:e.x,y:e.y,a:e.a+Math.PI/2});G.hurt(r,e,dps(r.s)*c.every*c.ring.part,'twr');if(r.over)return;if(!e.dead&&!e.T.boss)LK.WP.lib.slow(r,e,c.ring.sl);}}
/* Nexus: het kruisvuur van alle posten op een doel. o.nc = tijd sinds het vorige, o.nn = zoveelste, elke post p.zp = tot zijn volgende stoot */
OP.TRAIT.nexus=[{n:'Arc',d:'The joint strike jumps on to two enemies near the target.'},{n:'Shock Plates',d:'An enemy that touches an outpost gets a shock and is thrown back.'},{n:'Grid Lock',d:'Every fourth joint strike also locks and burns everything between the outposts.'}];
function cross(r,dt,D){const o=r.op,c=K.nexus,tn=OP.tr(r),M=1+NT.mw*tl(r,'mw');
  if(tn>=2)for(const p of o.ps){p.zp=Math.max(0,(p.zp||0)-dt);if(p.zp>0)continue;let n=0;TT.disc(r,p.x,p.y,c.plate.r,e=>{n=1;G.hurt(r,e,dps(r.s)*c.plate.part,'twr');if(!e.dead&&light(e))LK.WP.lib.push(e,c.plate.push);});if(r.over)return;if(n){p.zp=c.plate.every;fx({k:'nzap',x:p.x,y:p.y,r:c.plate.r+3});}}
  const pn=tl(r,'pn');if(pn)for(let i=0;i<o.ps.length;i++){const p=o.ps[i];if(p.pp===undefined)p.pp=NT.pn.every*(1+i/o.ps.length);if((p.pp-=dt)>0)continue;p.pp=.2;let n=0;TT.disc(r,p.x,p.y,NT.pn.r,e=>{n++;G.hurt(r,e,dps(r.s)*NT.pn.part*pn*M,'twr');});if(r.over)return;if(n){p.pp=NT.pn.every;fx({k:'t2burst',x:p.x,y:p.y,r:NT.pn.r,c:'#c79bff'});}}
  const E=c.cross.every*(1-NT.qc*tl(r,'qc'));o.nc=Math.min(E,(o.nc||0)+dt);if(o.nc<E)return;let b=r.tgt&&ok(r,r.tgt)?r.tgt:null;if(!b)for(const e of r.e)if(ok(r,e)&&(!b||(e.T.boss?1e30:0)+e.hp>(b.T.boss?1e30:0)+b.hp))b=e;if(!b)return;
  o.nc=0;o.nn=(o.nn||0)+1;const d=dps(r.s)*c.cross.every*c.cross.part*(b.T.boss?c.cross.boss:1)*(1+NT.cc*tl(r,'cc'))*M,to=[];if(tn>=1){const l=r.e.filter(e=>e!==b&&ok(r,e)&&near(b,e,c.arc.r)).sort((x,y)=>y.hp-x.hp).slice(0,c.arc.n);for(const e of l)to.push(e);}
  const x=b.x,y=b.y;fx({k:'ncross',x,y,ps:o.ps.map(p=>[p.x,p.y]),to:to.map(e=>[e.x,e.y])});G.hurt(r,b,d,'twr');for(const e of to){if(r.over)return;if(!e.dead)G.hurt(r,e,d*c.arc.part,'twr');}if(r.over)return;
  const bc=tl(r,'bc');if(bc){const h=new Set([b]);for(const p of o.ps){TT.seg(r,p.x,p.y,x,y,NT.bc.w,e=>{if(h.has(e))return;h.add(e);fx({k:'t2cut',x:e.x,y:e.y,c:'#f3eaff'});G.hurt(r,e,d*NT.bc.part*bc,'twr');});if(r.over)return;}}
  const cb=tl(r,'cb');if(cb){fx({k:'t2burst',x,y,r:NT.cb.r,c:'#f3eaff'});TT.disc(r,x,y,NT.cb.r,e=>G.hurt(r,e,d*NT.cb.part*cb,'twr'));if(r.over)return;}
  if(tn>=3&&o.nn%c.lock.every===0){fx({k:'nlock',ps:o.ps.map(p=>[p.x,p.y])});TT.disc(r,0,0,D,e=>{G.hurt(r,e,dps(r.s)*c.lock.part,'twr');if(!e.dead)LK.WP.lib.freeze(r,e,c.lock.t);});}}
/* Reaver: na elke twaalfde kill halen de klauwen uit. o.rn = kills sinds de vorige haal, o.rl = {t, n} volgende haal in een reeks, o.rh = zolang vervaagt de schade niet, o.rf = tot de volgende genadeslag */
OP.TRAIT.reaver=[{n:'Finish',d:'Tears apart ordinary enemies below 12% health.'},{n:'Thirst',d:'Every tear repairs 2% health and keeps the added damage from fading for 3 seconds.'},{n:'Blood Rush',d:'A tear that destroys an enemy is followed by another, up to four in a row.'}];
function claws(r,dt){const o=r.op,c=K.reaver,tn=OP.tr(r),M=1+RT.mw*tl(r,'mw'),bl=tl(r,'bl');
  if(o.rr>0){o.rr-=dt;r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*RT.rf.up*tl(r,'rf');}
  if(bl&&(o.rb=(o.rb||0)-dt)<=0){o.rb=RT.bl.every;for(const e of r.e.slice())if(e.rbl>r.t&&ok(r,e)){G.hurt(r,e,dps(r.s)*RT.bl.part*bl*M,'twr');if(r.over)return;}}
  const qs=tl(r,'qs');if(qs&&(o.qs=(o.qs||0)-dt)<=0){let b=null;for(const e of r.e)if(ok(r,e)&&e.d<=r.s.range*RT.qs.at&&(!b||e.d<b.d))b=e;if(b){o.qs=RT.qs.every;fx({k:'t2cut',x:b.x,y:b.y,c:'#ffd6dc'});fx({k:'t2link',x:b.x,y:b.y});G.hurt(r,b,dps(r.s)*RT.qs.part*qs*M,'twr');if(r.over)return;}}
  if(tn>=1&&(o.rf=Math.max(0,(o.rf||0)-dt))<=0)for(const e of r.e)if(ok(r,e)&&!e.T.boss&&!e.T.heavy&&!e.evt&&e.k!=='swarm'&&e.hp<e.max*c.finish.hp){o.rf=c.finish.every;fx({k:'rclaw',x:e.x,y:e.y,r:5,a:e.a});G.hurt(r,e,e.hp*4,'twr');if(r.over)return;break;}
  let n=0;if(o.rl){if((o.rl.t-=dt)>0)return;n=o.rl.n;o.rl=null;}else if((o.rn||0)>=c.lash.every-RT.hg*tl(r,'hg'))n=1;if(!n)return;const R=c.lash.r*(1+RT.lf*tl(r,'lf')),b=TT.crowd(r,R);if(!b)return;
  if(n===1)o.rn=0;let fell=0;const d=dps(r.s)*c.lash.part*Math.pow(.8,n-1)*(1+RT.dc*tl(r,'dc'))*M,x=b.x,y=b.y,tear=(x,y,d,a)=>{fx({k:'rclaw',x,y,r:R,a});TT.disc(r,x,y,R,e=>{G.hurt(r,e,d,'twr');if(e.dead)fell=1;else if(bl)e.rbl=r.t+RT.bl.t;});};tear(x,y,d,b.a+n*1.1);if(r.over)return;
  const sc=tl(r,'sc');if(sc){const q=TT.crowd(r,R,[{x,y}]);if(q){tear(q.x,q.y,d*RT.sc*sc,q.a-.6);if(r.over)return;}}
  if(tl(r,'rf'))o.rr=RT.rf.t;
  if(tn>=2){o.rh=c.thirst.t;r.hp=Math.min(r.s.hp,r.hp+r.s.hp*c.thirst.heal);}if(tn>=3&&fell&&n<c.rush.n)o.rl={t:c.rush.t,n:n+1};}
Object.assign(OP.T,{
vulcan:{n:'Vulcan',marks:4,c:'#ffb347',d:'Starts slow and fires faster as its barrels heat up. At full heat all six barrels fire a salvo that goes through everything, and the heat builds up again.',s:'Heats up to a salvo',
 step(r,dt){const o=r.op,c=K.vulcan;o.q=Math.max(0,Math.min(1,(o.q||0)+(any(r)?dt/c.up*(1+VT.qh*tl(r,'qh')):-dt/c.down)));gun(r,dt,1+c.lo+(c.hi-c.lo)*o.q);salvo(r,dt);if(!r.over)heat(r,dt);}},
lancer:{n:'Lancer',marks:10,c:'#7fd4ff',d:'Fires fewer shots. Instead, a lance goes straight through every enemy in line, bounces off the edge of its range and strikes again. Longer range.',s:'Piercing lance',
 stats(s){s.range=Math.min(120,s.range*K.lancer.range);},
 step(r,dt){const o=r.op,c=K.lancer,s=r.s,qd=tl(r,'qd'),E=c.every*(o.f===2?OP.FM.heavy.every:1)*(1-LT.qd*qd);hops(r,dt);if(r.over)return;wakes(r,dt);if(r.over)return;gun(r,dt,c.gun);o.t2=Math.min(E,(o.t2||0)+dt);if(o.t2<E)return;
  /* de richting die de meeste vijanden raakt; een aangeklikte vijand gaat voor */
  const W=c.w*(1+LT.bl*tl(r,'bl'));let b=null,bn=0;const l=r.e.filter(e=>ok(r,e)&&e.k!=='swarm').slice(0,40);if(r.tgt&&ok(r,r.tgt))b=r.tgt;else for(const e of l){let n=e.T.boss?3:0;for(const q of l)if(q.x*e.c+q.y*e.s>0&&Math.abs(q.x*e.s-q.y*e.c)<W+q.sz*.5)n++;if(n>bn){bn=n;b=e;}}
  if(!b){for(const e of r.e)if(ok(r,e)&&(!b||e.d<b.d))b=e;if(!b)return;}
  o.t2=0;o.a2=b.a;const tn=OP.tr(r),n=o.ln=(o.ln||0)+1,big=tn>=3&&n%c.grand.every===0,w=W*(big?c.grand.w:1),mo=tl(r,'mo'),load=mo?LT.mo.up*mo*(o.mm||0):0,P=(1+LT.sh*tl(r,'sh'))*(1+LT.mw*tl(r,'mw')),
    d=dps(s)*c.every*(o.f===2?OP.FM.heavy.every:1)*c.part*(big?c.grand.m:1)*P*(1+load),pn=tl(r,'pn');fx({k:'lance',a:b.a,r:s.range,big,w:w/c.w/(big?c.grand.w:1),m:mo?(o.mm||0)/LT.mo.n:0});
  let hit=0,far=null;const x=b.c,y=b.s;
  for(const e of r.e.slice())if(ok(r,e)&&e.x*x+e.y*y>0&&Math.abs(e.x*y-e.y*x)<w+e.sz*.5){hit++;G.hurt(r,e,d*(o.f===2&&OP.FM.heavy[e.T.boss?'boss':'all']||1),'twr');if(r.over)return;if(e.dead)continue;if(!far||e.d>far.d)far=e;if(tn>=1&&e.d+c.push<s.range*.97&&light(e))LK.WP.lib.push(e,c.push);if(pn&&!e.T.boss){LK.WP.lib.slow(r,e,LT.pn*pn);e.lpn=r.t+LT.pn*pn;}}
  o.mm=Math.min(LT.mo.n,hit);
  const pt=tl(r,'pt');if(pt&&far&&!far.dead){fx({k:'t2point',x:far.x,y:far.y});G.hurt(r,far,d*LT.pt*pt,'twr');if(r.over)return;}
  const wk=tl(r,'wk');if(wk){const q=o.tw||(o.tw=[]),t=LT.wk.t+LT.wk.add*(wk-1);q.push({a:b.a,w,t,T:t,c:.15,d:d*LT.wk.part*wk,h:{}});if(q.length>LT.wk.max)q.shift();}
  rim(r,x*s.range,y*s.range,d);if(r.over)return;
  const cc=tl(r,'cc');if(cc&&n%LT.cc.every===0)for(const m of [-1,1]){const a=b.a+m*Math.PI/2;fx({k:'t2side',a,r:s.range});thrust(r,a,W,d*(LT.cc.part+LT.cc.add*cc));if(r.over)return;}
  (o.lq||(o.lq=[])).push({t:c.hop.t,x:x*s.range,y:y*s.range,n:big?c.grand.n:tn>=2?2:1,d:d*c.hop.part,w,big});}},
citadel:{n:'Citadel',marks:18,c:'#6dffb0',d:'Short range and fewer shots, but 60% more health and a shockwave every 3 seconds that hits everything in range. Every third one is a great wave that throws enemies back.',s:'Shockwaves',
 stats(s){s.range*=K.citadel.range;s.hp*=K.citadel.hp;},
 step(r,dt){const o=r.op,c=K.citadel,E=c.every*(1-CT.qp*tl(r,'qp'));walls(r,dt);if(r.over)return;gun(r,dt,c.gun);o.t2=Math.min(E,(o.t2||0)+dt);if(o.t2<E||!any(r))return;o.t2=0;const n=o.cn=(o.cn||0)+1,big=n%c.great.every===0,hv=tl(r,'hv'),bd=tl(r,'bd'),load=bd?CT.bd.up*bd*(o.cm||0):0,
    d=dps(r.s)*c.every*c.part*(big?c.great.m*(1+CT.gw*tl(r,'gw')):1)*(1+CT.hv*hv)*(1+CT.mw*tl(r,'mw'))*(1+load);fx({k:'pulse',r:r.s.range,big,w:hv/5+load,g:big&&tl(r,'gw')?1:0,cc:tl(r,'cc')?CT.cc.at:0});o.cm=Math.min(CT.bd.n,wave(r,d,big?c.great.push:0,big));if(big){if(OP.tr(r)>=1)o.cr={t:c.ring.t,h:{}};if(OP.tr(r)>=2)o.ce=c.echo.t;}}},
nexus:{n:'Nexus',marks:28,c:'#c79bff',d:'Four outposts stand around the tower and fire at whatever comes near them. Every 6 seconds they all strike one target together. The tower itself fires less.',s:'Four outposts',
 step(r,dt){const o=r.op,c=K.nexus,s=r.s;gun(r,dt,c.gun);if(!o.ps){const n=o.f===1?OP.FM.six.n:c.n;o.ps=Array.from({length:n},(q,i)=>({a:i*TAU/n,cd:i*.1,f:i*TAU/n}));}
  const D=s.range*c.at,see=s.range*c.see,rate=Math.min(c.rate,Math.max(.5,s.aspd)),d=dps(s)*c.part*(o.f===1?OP.FM.six.part:1)*(1+NT.hp*tl(r,'hp'))*(1+NT.mw*tl(r,'mw'))/rate,fp=1+NT.fp*tl(r,'fp'),fk=tl(r,'fk'),tw=tl(r,'tw');
  for(const p of o.ps){p.x=Math.cos(p.a)*D;p.y=Math.sin(p.a)*D;p.cd-=dt;if(p.cd>0)continue;let b=null,bd=1e9;for(const e of r.e){if(!ok(r,e)||!near(p,e,see))continue;const q=(e.x-p.x)**2+(e.y-p.y)**2-(e===r.tgt?1e6:0);if(q<bd){bd=q;b=e;}}
   if(!b){p.cd=.15;continue;}p.cd=1/rate/fp;p.f=Math.atan2(b.y-p.y,b.x-p.x);p.fn=fk&&p.fi===b.id?Math.min(NT.fk.n,p.fn+1):0;p.fi=b.id;p.sn=(p.sn||0)+1;fx({k:'bolt',x:p.x,y:p.y,x2:b.x,y2:b.y,w:tl(r,'hp')/5+(p.fn||0)/NT.fk.n});G.hurt(r,b,d*(1+NT.fk.up*fk*p.fn),'twr');if(r.over)return;
   if(tw&&p.sn%NT.tw.every===0){let q=null;for(const e of r.e)if(e!==b&&ok(r,e)&&near(b,e,NT.tw.r)){q=e;break;}if(q){fx({k:'bolt',x:p.x,y:p.y,x2:q.x,y2:q.y});G.hurt(r,q,d*NT.tw.part*tw,'twr');if(r.over)return;}}}cross(r,dt,D);}},
reaver:{n:'Reaver',marks:40,c:'#ff5d73',d:'Every kill repairs the tower and adds damage that slowly fades. After every twelfth kill its claws tear into the largest group. It has 30% less health and does not regenerate.',s:'Feeds on kills',
 stats(s){s.hp*=K.reaver.hp;s.regen=0;},
 step(r,dt){const o=r.op;if(o.rh>0)o.rh-=dt;else if(o.q)o.q*=Math.pow(1-K.reaver.fade*(1-RT.lg*tl(r,'lg')),dt);claws(r,dt);},
 kill(r,e){const c=K.reaver,m=e.T.boss?10:e.k==='swarm'||e.ex?.3:1;const fe=tl(r,'fe');r.op.q=Math.min(c.max+RT.fe.max*fe,(r.op.q||0)+(c.add+RT.fe.add*fe)*m);r.op.rn=(r.op.rn||0)+m;if(!r.over)r.hp=Math.min(r.s.hp,r.hp+r.s.hp*c.heal*m);}}
});
for(const id in OP.T)OP.T[id].id=id;
{const f=OP.mul;OP.mul=(r,e)=>f(r,e)*(r.op.t==='reaver'?1+(r.op.q||0):1);}
OP.keep=r=>r.op.q?{q:+r.op.q.toFixed(3)}:undefined;OP.back=(r,x)=>{if(x.q>0)r.op.q=Math.min(2,x.q);};
})(typeof window!=='undefined'?window:globalThis);
