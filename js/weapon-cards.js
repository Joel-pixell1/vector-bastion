/* VECTOR BASTION - wapenkaarten: één wapen tegelijk, als kern van de toren, met een eigen tab en een eigen skill tree.
   Laden na core.js en combat.js, voor ui.js. Twee regels nodig in het spel zelf, zie README.md:
     combat.js: G.hurt=hurt;      core.js, in draw(): const k=G.pick(pool)
   De rest haakt dit bestand zelf in. Tekenen staat los in weapon-cards-draw.js, dus de simulator heeft genoeg aan dit bestand. */
(function (root) {
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,TAU=Math.PI*2;
if(!G.hurt)throw new Error('weapon-cards.js: zet G.hurt=hurt; in combat.js');
const lin=(a,b)=>L=>a+b*L, WP=LK.WP={};

/* ---------- DE WAPENS ----------
   c = kaart:  [naam, zeldzaamheid, tekst met {v}, waarde op niveau 1, erbij per niveau, uitleg]
   t = tegels: [letter, naam, uitleg, waarde per niveau, hoogste niveau, notatie, prijsklasse]; X krijgt elk wapen erbij.
       Aantal, grootte en bereik staan niet hier maar in de skill tree (g1 en g2 in weapon-trees.js)
   De skill trees staan in weapon-trees.js.
   Prijsklasse D/B/N: prijzen volgen Critical Factor, Attack Speed en Multishot Targets uit het spel zelf. */
WP.LIST=[
{id:'tesla',col:'#c79bff',c:['Tesla Coil',3,'Lightning jumps between enemies for {v}x damage',.7,.73,'Struck enemies stay charged and linked by current. A closed shape discharges everything inside.'],
 t:[['D','Tesla Damage','Multiplies the damage of every strike.',lin(1,.08),200,'x','D'],['R','Tesla Recharge','Seconds between two strikes.',L=>2.5-.04*L,40,'s','B']]},
{id:'inferno',col:'#ff7a3c',c:['Inferno',3,'Burns the crowd for {v}x damage per second',1.8,1.23,'Turns to the nearest enemy. What dies burning sends an ember to the core, and the flame grows hotter, longer and wider.'],
 t:[['D','Inferno Damage','Multiplies the burn damage.',lin(1,.08),200,'x','D'],['B','Burn Duration','How long enemies keep burning after the fire.',lin(2,.15),40,'s','B']]},
{id:'prism',col:'#ff6be0',c:['Prism Laser',3,'Breaks light into colours for {v}x damage per second',.2,.5,'A white beam hits the strongest enemy and breaks into a fan of colours behind it. The longer it holds, the wider the fan opens.'],
 t:[['D','Prism Damage','Multiplies the damage of the beam.',lin(1,.08),200,'x','D'],['F','Prism Focus','Damage multiplier when the beam is at full heat.',lin(3,.15),60,'x','B']]},
{id:'cryo',col:'#9fe8ff',c:['Cryo Cannon',2,'Freezes the crowd, {v}x damage',4.5,2.3,'A beam of ice that leaves a frozen trail. Frozen enemies pass the cold on and block the rest, then shatter.'],
 t:[['D','Cryo Damage','Multiplies the damage of the beam and of shattering.',lin(1,.08),200,'x','D'],['R','Cryo Reload','Seconds between two ice surges.',L=>4.4-.05*L,40,'s','B']]},
{id:'venom',col:'#b4f03c',c:['Venom',2,'Poisons enemies for {v}x damage per second',.28,.42,'Venom builds up layer by layer. A full enemy bursts and throws spores that infect others, so one burst can set off the next.'],
 t:[['D','Venom Damage','Multiplies the damage of the poison.',lin(1,.08),200,'x','D'],['R','Venom Reload','Seconds between two drops.',L=>2.2-.03*L,40,'s','B']]},
{id:'mortar',col:'#ffd166',c:['Mortar',2,'Patterns of shells for {v}x damage',.8,.72,'Fires shells in patterns. A shell that hits nothing waits as a charge, and charges set each other off.'],
 t:[['D','Mortar Damage','Multiplies the damage of every shell.',lin(1,.08),200,'x','D'],['R','Mortar Reload','Seconds between two salvos.',L=>5-.07*L,40,'s','B']]},
{id:'drone',col:'#6dffb0',c:['Drone Swarm',2,'Fighter drones hunt for {v}x damage per shot',.22,.48,'Fighters pick their own targets and keep firing. Defenders click together into a wall that stops shots and holds enemies back.'],
 t:[['D','Drone Damage','Multiplies the damage of every drone shot.',lin(1,.08),200,'x','D'],['R','Drone Fire Rate','Seconds between two shots of a drone.',L=>1.1-.016*L,40,'s2','B']]},
{id:'magnet',col:'#7d95ff',c:['Magnetar',3,'Slams enemies into each other for {v}x damage',1.1,1,'Gives enemies a plus or a minus. Threads pull opposite poles together until they collide. A pole on its own is thrown back.'],
 t:[['D','Magnetar Damage','Multiplies the damage of every collision.',lin(1,.08),200,'x','D'],['R','Magnetar Recharge','Seconds between two pulses.',L=>3.2-.045*L,40,'s','B']]},
{id:'hydra',col:'#2fe0cf',c:['Hydra',2,'Bites enemies for {v}x damage and grows',1,.9,'A snake of loose links hunts across the field. It grows one link for every third enemy it eats, and it hits harder with every link.'],
 t:[['D','Hydra Damage','Multiplies the damage of every bite.',lin(1,.08),200,'x','D'],['R','Bite Speed','Seconds between two bites.',L=>.9-.013*L,40,'s2','B']]},
{id:'ironwood',col:'#46d95f',c:['Ironwood',3,'Splinters hit for {v}x damage, roots grab',.3,.36,'The tower grows into a tree. Splinters stay stuck in enemies. Roots reach out, grab an enemy and squeeze until the splinters burst.'],
 t:[['D','Ironwood Damage','Multiplies the damage of splinters and roots.',lin(1,.08),200,'x','D'],['R','Splinter Speed','Seconds between two volleys.',L=>1.5-.021*L,40,'s2','B']]},
{id:'constel',col:'#dfe7ff',c:['Constellation',3,'Figures of stars cut enemies for {v}x damage',1.3,1.15,'Stars fly out in small groups, click together around enemies and cut them. Every small figure lights up a star. Two figures at once join with a bridge of light. When all stars glow, they form one large figure.'],
 t:[['D','Constellation Damage','Multiplies the damage of every figure.',lin(1,.08),200,'x','D'],['R','Link Speed','Seconds between two small figures.',L=>.46-.005*L,40,'s2','B']]}];

/* ---------- KAARTEN, TEGELS EN SKILL TREES OPBOUWEN ---------- */
WP.BY={};
/* elke getrokken kaart is met WPN_W procent kans een speciaal wapen. Daarbinnen valt een Legendary-wapen half zo vaak als een Epic-wapen.
   De andere Epics en Legendaries houden onderling dezelfde kansen. */
D.WPN_W=2;WP.LEG_W=.5;
const wt=c=>c.w===undefined?1:c.w;
G.pick=pool=>{let t=0;for(const c of pool)t+=wt(c);let x=G.rnd()*t;for(const c of pool){x-=wt(c);if(x<0)return c;}return pool[pool.length-1];};
/* kans in procenten op precies deze kaart, per getrokken kaart, zolang nog geen kaart uit die groep vol is */
G.cardOdds=id=>{const c=D.CARD[id];let t=0;for(const o of D.CARDS)if(c.weapon?o.weapon:!o.weapon&&o.r===c.r)t+=wt(o);return (c.weapon?D.WPN_W:D.CARD_W[c.r]*(1-D.WPN_W/100))*wt(c)/t;};

/* waar een wapen mee begint; de skill tree maakt het groter */
WP.BASE={constel:{N:6,S:11},tesla:{N:3,J:32},inferno:{A:50,L:.8},prism:{N:1,H:4},cryo:{F:1.8,S:12},venom:{B:5.5,S:6},mortar:{N:3,S:8},drone:{N:3,V:70},magnet:{N:2,J:36,S:8},hydra:{N:8,V:36,S:5},ironwood:{N:4,V:52,S:6}};
WP.GROW={constel:(v,a,b)=>{v.N+=a;v.S+=.8*b;},tesla:(v,a,b)=>{v.N+=a;v.J+=4*b;},inferno:(v,a,b)=>{v.A+=12*a;v.L+=.08*b;},prism:(v,a,b)=>{v.N+=(a>=1)+(a>=3)+(a>=5);v.D*=1+.04*a;v.H-=.5*b;},cryo:(v,a,b)=>{v.S+=2*a;v.F+=.3*b;},venom:(v,a,b)=>{v.S+=.8*a;v.more=.5*b;},mortar:(v,a,b)=>{v.N+=a;v.S+=1.2*b;},drone:(v,a,b)=>{v.N+=a;v.V+=14*b;},magnet:(v,a,b)=>{v.N+=a;v.S+=b;v.J+=4*b;},hydra:(v,a,b)=>{v.N+=3*a;v.V+=4*b;v.S+=.4*b;},ironwood:(v,a,b)=>{v.N+=a;v.S+=b;v.D*=1+.2*b;}};
const PR={D:['critD',1.5],B:['aspd',2.5],N:['multiN',1.5]};
WP.CAT='x';D.CATS[WP.CAT]='Weapon';
/* prijs per niveau loopt op met hoe diep een knoop in het verhaal zit */
WP.PRICE=[0,1,1,1,2,2,2,3,3,3,4,4,4,4,4,4];
function nodes(w){
  const add=n=>{w.node[n.id]=n;return n;},T=LK.WT[w.id];w.tree=T;w.at=[];add({id:'end',core:1,n:w.c[0],d:w.c[5],key:'D',op:'*',v:0,max:0,c:1,x:T.core[0],y:T.core[1]});
  T.n.forEach(([x,y,f,flag,n,d,wh,val],i)=>{const from=f.filter(Boolean),o=add({id:'n'+(i+1),x,y,from:from.map(q=>'n'+q),flag,n,d,wh,val,c:WP.PRICE[T.dep[i]],max:flag==='inf'?1e9:5});
    if(Array.isArray(wh)){o.tile='w_'+w.id+'_'+flag;o.wh=wh[0];o.val=L=>'+'+10*(L-1)+'%';w.at.push([flag,...wh,o.id]);}});
}
for(const w of WP.LIST){
  WP.BY[w.id]=w;w.card='c_w'+w.id;w.eff='xW'+w.id;w.name=w.c[0];
  D.EFF[w.eff]={n:w.c[0],t:w.c[2],h:'eigen wapen, zie weapon-cards.js',as:w.card,rule:1,d:2};
  const c={id:w.card,n:w.c[0],r:w.c[1],e:{[w.eff]:w.c[3]},s:{[w.eff]:w.c[4]},d:w.c[5],weapon:w.id,lv:2};if(c.r===3)c.w=WP.LEG_W;
  D.CARDS.push(c);D.CARD[c.id]=c;
  w.t.push(['X','Weapon Boss Damage','Multiplies the damage of this weapon to bosses.',lin(1,.04),100,'x','B']);
  w.t.forEach(([k,n,d,v,max,f,p])=>{const [b,m]=PR[p],o=D.UP[b],u={id:'w_'+w.id+k,cat:WP.CAT,n,d,v,max,c:o.c*m,g:o.g,r:o.r*m,rg:o.rg,un:0,f,w:1.5,card:w.card,col:w.col};D.UPS.push(u);D.UP[u.id]=u;});
  w.node={};nodes(w);
  /* extra tegels bij Weapon, elk uit een knoop van de skill tree */
  for(const [k,n,d,v,max,f,p,node] of w.at){const [b,m]=PR[p],o=D.UP[b],u={id:'w_'+w.id+'_'+k,cat:WP.CAT,n,d,v,max,c:o.c*m,g:o.g,r:o.r*m,rg:o.rg,un:0,f,w:1.5,card:w.card,col:w.col,node};D.UPS.push(u);D.UP[u.id]=u;}
}
{const f=G.fval;G.fval=(v,k)=>k==='s2'?v.toFixed(2)+'s':k==='ms'?Math.round(v)+'m/s':f(v,k);}

/* ---------- STAND: S.wpn = gekozen wapen, S.wpt = skill trees, S.wpx = ervaring per wapen ---------- */
{const f=G.fresh;G.fresh=()=>{const S=f();S.wpn=null;S.wpn2=null;S.wpt={};S.wpx={};S.auto.cat[WP.CAT]=1;S.fix={...S.fix,wcop:1};return S;};}
WP.cur=()=>{const w=WP.BY[G.S.wpn];return w&&G.cardLv(w.card)>0?w:null;};
WP.live=()=>{const t=G.run&&!G.run.over&&G.run.trial&&D.TRIAL[G.run.trial.id];return t&&t.rule==='nocard'?null:WP.cur();};
/* ---------- COMBINES: twee wapens smelten samen tot één nieuw wapen ----------
   id = de twee wapens op alfabet, base = het wapen waarvan het gevecht doorloopt, met = het wapen dat erin opgaat.
   De combine gebruikt tegels, kaartniveau en skill tree van allebei. */
WP.FUSE={};                                   /* gevuld door weapon-combines.js */
WP.fuseKey=(a,b)=>[a,b].sort().join('+');
WP.FUSE_LV=50;                                /* voorstel: beide wapens niveau 50, na de eerste Transcendence */
WP.fuseOpen=(a,b)=>G.S.st.sings>0&&WP.level(a).l>=WP.FUSE_LV&&WP.level(b).l>=WP.FUSE_LV;
WP.fusion=()=>{const S=G.S,a=WP.live(),b=WP.BY[S.wpn2];if(!a||!b||a===b||!G.cardLv(b.card)||!WP.fuseOpen(a.id,b.id))return null;return WP.FUSE[WP.fuseKey(a.id,b.id)]||null;};
/* alle wapens die nu meedoen; het eerste is het wapen dat het gevecht draagt */
WP.active=()=>{const w=WP.live();if(!w)return [];const f=WP.fusion();return f?[WP.BY[f.base],WP.BY[f.met]]:[w];};
G.setCombine=function(id){const S=G.S,w=WP.BY[id];if(!id||S.wpn2===id){S.wpn2=null;fresh();return true;}if(!w||!WP.cur()||S.wpn===id||!G.cardLv(w.card)||!WP.fuseOpen(S.wpn,id)||!WP.FUSE[WP.fuseKey(S.wpn,id)])return false;S.wpn2=id;fresh();return true;};
const fresh=()=>{G.recalc();const r=G.run;if(r&&!r.over){r.s=G.stats(r);r.dirty=true;}};
/* zelfde wapen nog eens = eruit; een ander wapen = wisselen */
G.setWeapon=function(id){const w=WP.BY[id];if(id&&(!w||!G.cardLv(w.card)))return false;G.S.wpn=G.S.wpn===id?null:id;G.S.wpn2=null;fresh();return true;};
{const f=G.toggleCard;G.toggleCard=id=>D.CARD[id]&&D.CARD[id].weapon?G.setWeapon(D.CARD[id].weapon):f(id);}
/* een wapen bezet nooit een gewoon kaartslot; oude opslag met een wapen tussen de kaarten wordt hier rechtgezet */
const tidy=()=>{const S=G.S,l=S.eq.filter(i=>D.CARD[i]&&D.CARD[i].weapon);if(l.length){S.eq=S.eq.filter(i=>!l.includes(i));if(!WP.cur())S.wpn=D.CARD[l[0]].weapon;fresh();}};
for(const k of ['buyPack','openFree']){const f=G[k];G[k]=n=>{const o=f(n);tidy();return o;};}

/* ervaring: elke gehaalde wave telt voor het wapen dat in de toren zit, hogere tiers tellen zwaarder */
WP.xpBend=60;                                 /* tot hier loopt de prijs flink op, daarna rustig: zo duurt ook een late stap geen uren */
WP.xpNeed=l=>l<WP.xpBend?20+4*l:20+4*WP.xpBend+.5*(l-WP.xpBend);   /* ervaring van niveau l naar l+1 */
WP.xpAt=l=>{const b=WP.xpBend,q=l=>18*l+2*l*l;if(l<=b)return q(l);const k=l-b;return q(b)+(20+4*b)*k+.25*k*(k-1);};   /* alles bij elkaar tot niveau l */
WP.xpWave=tier=>1.2*(1+.5*(tier-1));
/* extra ervaring in het begin en het trage midden, van niveau 160 af weer gewoon. Op de winst en niet op de prijs: zo houdt iedereen zijn niveau, ook in een oudere versie */
WP.BOOST=[[0,1.7],[20,1.7],[60,1.5],[160,1]];
WP.pacePow=.25;                                /* boven je eigen snelheid (10x) telt een wave minder, zoals bij XP en coins maar zachter: anders was 10x trager dan voor de versnelling */
WP.xpBoost=l=>{const B=WP.BOOST;for(let i=1;i<B.length;i++)if(l<B[i][0]){const [a,x]=B[i-1],[b,y]=B[i];return x+(y-x)*(l-a)/(b-a);}return B[B.length-1][1];};
/* tot en met 1.16.0 waren de eerste levels goedkoper. Zelfde level en zelfde deel van het volgende level, op de nieuwe schaal */
WP.xpOld=x=>{const b=WP.xpBend,B=6*b+2*b*b,y=x-B,m=8+4*b-.25,l=Math.max(0,y<0?Math.floor((-6+Math.sqrt(36+8*x))/4+1e-9):b+Math.floor((-m+Math.sqrt(m*m+y))/.5+1e-9)),k=l-b,at=l<=b?6*l+2*l*l:B+(8+4*b)*k+.25*k*(k-1),n=l<b?8+4*l:8+4*b+.5*k;return WP.xpAt(l)+Math.min(.99,Math.max(0,x-at)/n)*WP.xpNeed(l);};
WP.level=id=>{const x=G.S.wpx[id]||0,b=WP.xpBend,y=x-WP.xpAt(b),m=20+4*b-.25;let l=y<0?Math.floor((-18+Math.sqrt(324+8*x))/4+1e-9):b+Math.floor((-m+Math.sqrt(m*m+y))/.5+1e-9);l=Math.max(0,l);return {l,x:Math.max(0,x-WP.xpAt(l)),n:WP.xpNeed(l)};};
WP.has=(id,n)=>(G.S.wpt[id]||{})[n]||0;
WP.spent=id=>Object.values(WP.BY[id].node).reduce((a,n)=>a+WP.has(id,n.id)*n.c,0);
WP.points=id=>WP.level(id).l-WP.spent(id);
/* bereikbaar: in alle knopen waar hij aan vastzit, zit al een punt */
WP.FUSE_NODES=10;                              /* zoveel knopen in elk van de twee trees voordat de gezamenlijke tree opengaat */
WP.nodes=id=>{const w=WP.BY[id];let n=0;for(const k in G.S.wpt[id]||{})if(w.node[k]&&w.node[k].flag&&WP.has(id,k))n++;return n;};
WP.open=(id,n)=>{const F=WP.BY[id].fuse;if(F&&(WP.nodes(F.base)<WP.FUSE_NODES||WP.nodes(F.met)<WP.FUSE_NODES))return false;return !n.from||!n.from.length||n.from.every(f=>WP.has(id,f)>0);};
/* niets sluit iets anders uit: alles kan uiteindelijk naast elkaar actief zijn */
WP.canBuy=(id,nid)=>{const n=WP.BY[id].node[nid];if(!n)return false;if(WP.has(id,nid)>=n.max||!WP.open(id,n))return false;return WP.points(id)>=n.c;};
G.buyWNode=function(id,nid){if(!WP.canBuy(id,nid))return false;const S=G.S,n=WP.BY[id].node[nid],T=S.wpt[id]=S.wpt[id]||{};T[nid]=(T[nid]||0)+1;fresh();return true;};
G.resetWNodes=function(id){G.S.wpt[id]={};fresh();};

/* de Mortar kreeg een nieuwe skill tree: alle punten eenmalig terug. Tegels die al met coins gekocht zijn (S.ws) blijven staan */
{const f=G.fresh;G.fresh=()=>{const S=f();S.fix={...S.fix,mrt2:1};return S;};const p=G.parse;G.parse=s=>{const o=JSON.parse(s),S=p(s);if(!(o.fix&&o.fix.mrt2)){if(S.wpt&&S.wpt.mortar)S.wpt.mortar={};S.fix.mrt2=1;}return S;};}
/* opslag nakijken: onbekende wapens en knopen eruit */
{const f=G.clean;G.clean=()=>{f();const S=G.S;for(const k of ['wpt','wpx'])if(!S[k]||typeof S[k]!=='object')S[k]={};if(S.fix&&S.fix.wxp===0){for(const id in S.wpx)if(S.wpx[id]>0)S.wpx[id]=WP.xpOld(S.wpx[id]);S.fix.wxp=1;}for(const id in S.wpt){const w=WP.BY[id];if(!w){delete S.wpt[id];continue;}for(const n in S.wpt[id]){const q=w.node[n];if(!q||q.core)delete S.wpt[id][n];else S.wpt[id][n]=Math.min(q.max,Math.max(0,Math.floor(S.wpt[id][n])||0));}}for(const id in S.wpx)if(!(S.wpx[id]>=0))S.wpx[id]=0;if(!WP.BY[S.wpn]||!G.cardLv(WP.BY[S.wpn].card))S.wpn=null;if(!S.wpn||!WP.BY[S.wpn2]||S.wpn2===S.wpn)S.wpn2=null;S.eq=S.eq.filter(i=>!D.CARD[i].weapon);};}
/* tegels bestaan alleen zolang het wapen in de toren zit. Niveaus blijven in S.ws en run.lv staan en slapen dan. */
{const f=G.unlocked;G.unlocked=id=>{const u=D.UP[id];if(!u||!u.card)return f(id);return WP.active().some(w=>w.card===u.card&&(!u.node||WP.has(w.id,u.node)>0));};}
/* ---------- WAT HET WAPEN DE GEWONE TOREN GEEFT ---------- elk wapen een eigen bonus, altijd aan zolang het in de toren zit.
   Loopt mee met het niveau van het wapen: van a (niveau 0) naar b (niveau 200). Bij een combine gelden ze allebei.
   s.tw = {id: waarde} voor het gevecht en het beeld; .t is de regel op de kaart. */
WP.TOWER={
tesla:{n:'Supercharger',a:.1,b:.3,t:'Attack Speed',d:'Current runs through the barrels. The tower fires faster.',on:(s,q)=>{s.aspd=Math.min(25,s.aspd*(1+q));}},
inferno:{n:'Heat Ring',a:.2,b:.6,t:'Close Damage',d:'Enemies inside the orange circle take more damage from normal shots.',R:.55,shot:(r,e,b,q)=>{if(e.d<r.s.range*.55)b.d*=1+q;}},
prism:{n:'Focused Barrels',a:.06,b:.16,t:'Critical Chance',d:'The tower aims through the crystal. Critical hits show as a beam of light.',on:(s,q)=>{s.critC=Math.min(1,s.critC+q);},shot:(r,e,b)=>{if(b.c)fx({k:'zap',x:0,y:0,x2:e.x,y2:e.y,l:.16,cap:10,c:'#ffb3ef',w:1.5});}},
cryo:{n:'Cold Ring',a:.12,b:.3,t:'Enemy Speed',m:1,d:'Enemies inside the ice blue circle move slower. Bosses half as much.',R:.6,step:(r,dt,q)=>{const R=r.s.range*.6;for(const e of r.e)if(!e.dead&&e.d<R&&e.d>(e.T.stop||0)+14&&!(e.fz>0))at(e,e.a,e.d+e.sp*dt*q*(e.T.boss?.5:1));}},
venom:{n:'Poisoned Shots',a:.1,b:.25,t:'Enemy Damage',m:1,d:'Every enemy hit by a normal shot is weakened for good. A green drop marks it.',shot:(r,e,b,q)=>{if(!e.wkn){e.wkn=1;e.atk*=1-q;}}},
mortar:{n:'Long Barrels',a:.15,b:.35,t:'Range',d:'The whole tower shoots farther, up to the yellow circle.',on:(s,q)=>{s.range0=s.range;s.range=Math.min(105,s.range*(1+q));}},
drone:{n:'Twin Docks',a:.08,b:.2,t:'Multishot',d:'Two docks on the tower fire along. Multishot happens more often and hits one more enemy.',on:(s,q)=>{if(s.M.xNoMulti)return;s.multiC=Math.min(1,s.multiC+q);s.multiN++;}},
ironwood:{n:'Sap',a:.15,b:.5,t:'Health Regen',d:'Sap runs through the tower. It heals faster.',on:(s,q)=>{s.regen*=1+q;}},
constel:{n:'Guiding Star',a:.15,b:.45,t:'Critical Damage',d:'The stars point out the weak spots. Critical hits of the tower hit harder.',on:(s,q)=>{s.critD*=1+q;}},
hydra:{n:'Scales',a:.12,b:.4,t:'Health',d:'The tower grows a coat of scales. It has more health.',on:(s,q)=>{s.hp*=1+q;}},
magnet:{n:'Magnetic Rounds',a:.08,b:.2,t:'Bounce Chance',d:'Red and blue coils magnetize every shot. Shots bounce to another enemy more often and reach one more.',on:(s,q)=>{s.bounceC=Math.min(.95,s.bounceC+q);s.bounceN++;}}};
WP.towerVal=id=>{const t=WP.TOWER[id];return t.a+(t.b-t.a)*Math.min(1,WP.level(id).l/200);};
WP.towerText=id=>{const t=WP.TOWER[id];return (t.m?'-':'+')+Math.round(WP.towerVal(id)*100)+'% '+t.t;};
/* eindwaarden: r.s.w = {D,R,..} voor het gevecht, en dezelfde getallen als r.s.w_<wapen><letter> voor de tegels */
{const f=G.stats;G.stats=function(run){const s=f(run),l=WP.active();s.w=s.w2=null;s.fuse=null;s.tw=null;if(!l.length)return s;s.tw={};for(const w of l){const q=s.tw[w.id]=WP.towerVal(w.id),t=WP.TOWER[w.id];if(t.on)t.on(s,q);}s.w=calc(s,l[0],run);if(l[1]){s.w2=calc(s,l[1],run);s.fuse=WP.fusion();let n=0;for(const q in G.S.wpt[l[1].id]||{})if(l[1].node[q]&&l[1].node[q].flag&&q!=='n28')n++;s.w2.pw=1+.05*n;if(s.fuse.set)s.fuse.set(s.w);const F=s.fuse,Y=G.S.wpt[F.key]||{};F.c=[0,1,2,3,4,5,6].map(i=>Y['c'+i]||0);F.lm=1+.03*(Y.end||0);F.sp=1+Math.min(1,.03*(Y.end||0));}return s;};}
function calc(s,w,run){const v={id:w.id,K:1,W:.12,G:2,tH:1,C:0,...WP.BASE[w.id]};
  for(const t of w.t)v[t[0]]=D.UP['w_'+w.id+t[0]].v(G.lvl('w_'+w.id+t[0],run));
  v.D*=G.cardEff(D.CARD[w.card],G.cardLv(w.card))[w.eff];
  const T=G.S.wpt[w.id]||{};for(const id in T){const n=w.node[id];if(!n||!T[id])continue;if(n.tile){v[n.flag]=D.UP[n.tile].v(G.lvl(n.tile,run))*(D.UP[n.tile].f==='x'?1:1+.1*(T[id]-1));if(D.UP[n.tile].f==='x')v[n.flag]=1+(v[n.flag]-1)*(1+.1*(T[id]-1));s[n.tile]=v[n.flag];}else if(n.flag)v[n.flag]=T[id];else if(n.op==='+')v[n.key]+=n.v*T[id];else v[n.key]*=1+n.v*T[id];}
  WP.GROW[w.id](v,v.g1||0,v.g2||0);if(v.inf)v.D*=1+.03*v.inf;
  if(v.fork)v.N+=Math.ceil(.8*v.fork);if(v.blue)v.D*=1+.08*v.blue;if(v.ring)v.L*=1+.03*v.ring;
  if(v.factory)v.N+=v.factory;if(v.pack)v.W=.02+.015*v.pack;if(v.swarm)v.N=Math.round(v.N*(1+.08*v.swarm));
  if(v.shell)v.tH*=1+.07*v.shell;if(v.bark)v.tH*=1+.06*v.bark;if(v.kward)v.tH*=1+.06*v.kward;if(v.hide)v.tH*=1+.06*v.hide;if(v.skin)v.tH*=1+.06*v.skin;if(v.mirror)s.thorn=(s.thorn||0)+.006*v.mirror;
  /* wat het wapen met de toren zelf doet */
  s.hp*=v.tH;s.wall*=v.tH;
  /* hoe ver de toren gegroeid is, voor het beeld: a links, c rechts, b midden, d de toren zelf; elk 0 tot 4 */
  {let a=[0,0,0],k=0;for(const i in T)if(w.node[i]&&w.node[i].flag&&T[i]){k++;a[(+i.slice(1))%3]++;}const q=n=>Math.min(4,Math.ceil(n/2));v.st={a:q(a[0]),b:q(a[1]),c:q(a[2]),d:k>=24?4:k>=17?3:k>=11?2:k>=6?1:0};}
  if(v.A)v.A=Math.min(180,v.A);
  for(const t of w.t)s['w_'+w.id+t[0]]=v[t[0]];
  return v;}
{const f=G.step;G.step=function(r,dt){f(r,dt);if(!r.over&&G.run===r)WP.step(r,dt);};}
{const f=G.onWave;G.onWave=function(r,w){const o=f(r,w),l=WP.active(),F=WP.fusion();if(F&&l.length)l.push({id:F.key});if(w>1)for(const c of l)G.S.wpx[c.id]=(G.S.wpx[c.id]||0)+WP.xpWave(r.tier,c.id)*WP.xpBoost(WP.level(c.id).l)*(LK.IN?LK.IN.pace(WP.pacePow):1)*(w<(G.S.best[r.tier]||0)*.5?.5:1);   /* de makkelijke eerste waves tellen half */
  if(l.length)r.dirty=true;return o;};}

/* ---------- HET GEVECHT ---------- */
WP.SAW=2;                                     /* seconden dat een zaag boven de grond blijft */
WP.fx=[];                                     /* korte beelden; alleen gevuld als er een scherm is */
const fx=o=>{if(!G.fx)return;let n=0;for(const q of WP.fx)if(q.k===o.k)n++;if(n>=(o.cap||8))WP.fx.splice(WP.fx.findIndex(q=>q.k===o.k),1);o.t=0;WP.fx.push(o);};
const near=(a,b)=>((a-b)%TAU+TAU+Math.PI)%TAU-Math.PI;
const open=e=>!e.dead&&!(e.gh>0);
/* zelfde kritieke regels als een gewoon schot; geeft terug of de vijand hieraan doodging */
/* kleine tikken (gif, vuur, bliksem) tonen maar één op de vijf keer een getal: anders is het veld een muur van cijfers */
function hit(r,e,d,v=r.s.w){if(e.dead)return false;const s=r.s,F=G.fx,soft=F&&d<v.D*.65&&G.rnd()>.2;let c=0;if(G.rnd()<s.critC+v.C){d*=s.critD*v.K;c=1;if(G.rnd()<s.superC){d*=s.superD;c=2;}}if(e.T.boss)d*=v.X;d*=(r.wp&&r.wp.w.pow||1)*weak(v,e);if(e.fz>0){if(v.deep)d*=1+.14*v.deep;if(v.zero&&e.T.boss)d*=1+.12*v.zero;}if(v.static&&e.chg>0)d*=1+.05*v.static;if(soft)G.fx=(t,...a)=>t==='hit'?0:F(t,...a);G.hurt(r,e,d*s.dmg,'weapon',c);if(soft)G.fx=F;return e.dead;}
const best=(r,R,f)=>{let b=null,bn=-Infinity;for(const e of r.e)if(open(e)&&e.d<=R){const n=f(e);if(n>bn){bn=n;b=e;}}return b;};
/* dichtstbijzijnde vijand; zwermen kleintjes alleen als er niets groters in bereik is */
/* een vijand die de speler aanklikt gaat voor, ook voor het wapen */
const nearest=(r,R)=>r.tgt&&open(r.tgt)&&r.tgt.d<=R?r.tgt:best(r,R,e=>-e.d-(e.k==='swarm'&&e.sk!=='lead'||e.late?1e4:0));
const area=(r,x,y,R,f)=>{const E=r.e;for(let i=0,n=E.length;i<n;i++){const e=E[i];if(!open(e))continue;const q=R+e.sz*.5;if((e.x-x)**2+(e.y-y)**2<q*q)f(e);}};
/* de dichtstbijzijnde n vijanden rond een punt */
const around=(r,x,y,R,n,not)=>{const l=[];for(const e of r.e){if(!open(e)||not(e))continue;const d=(e.x-x)**2+(e.y-y)**2;if(d<R*R)l.push([d,e]);}return l.sort((a,b)=>a[0]-b[0]).slice(0,n).map(q=>q[1]);};
/* stil en traag: één plek die de snelheid van een vijand aanpast en altijd weer terugzet, ook als het wapen eruit gaat */
const hold=(r,e)=>{if(e.w0===undefined){e.w0=e.sp;e.w1=e.sw;r.cc.push(e);}};
/* afstelling van de Cryo Cannon: schade van straal, lijn, klap en versplinteren (deel van v.D), breedte van het spoor, seconden tot vast, snelheid van de straal */
WP.ICE={beam:.2,line:.06,surge:1,shatter:1.2,wide:.3,need:1.8,move:42,touch:2.5,spread:.3,group:30,pts:110,boss:1,zero:1.6,wait:7};
const freeze=(r,e,t,ice)=>{if(e.T.heavy||e.dead)return;if(e.T.boss&&ice){if(e.fz>0||e.fim>r.t)return;e.fim=r.t+WP.ICE.wait;t=Math.min(t,r.s.w&&r.s.w.zero?WP.ICE.zero:WP.ICE.boss);}else if(e.T.boss)t/=2;hold(r,e);e.fz=Math.max(e.fz||0,t);if(ice)e.ice=1;e.sp=0;e.sw=0;};
/* TESLA COIL: wie door bliksem geraakt is blijft geladen. Geladen vijanden houden een dunne lijn stroom met elkaar vast (een net);
   wie door een lijn loopt krijgt een tik en wordt zelf geladen; sluit het net tot een vorm, dan ontlaadt alles daarbinnen in een klap.
   r.net = stand, verdwijnt met het gevecht. v = het tesla-wapen (ook als tweede wapen van een combine). */
WP.ARC={time:4,link:.95,max:30,line:.14,every:3.2,shape:1.05,side:.35,boss:.45,pulse:.3,fuse:.2};
const charge=(r,e,t)=>{if(e.dead||e.gh>0)return;if(!(e.chg>0))(r.chl=r.chl||[]).push(e);e.chg=Math.max(e.chg||0,t||WP.ARC.time);e.rx_shock=Math.max(e.rx_shock||0,r.t+e.chg);};
const zapped=(r,e,v)=>{charge(r,e,WP.ARC.time+.5*(v.static||0));if(v.static)slow(r,e,2);};
const hull=P=>{P.sort((a,b)=>a.x-b.x||a.y-b.y);const c=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x),half=l=>{const h=[];for(const p of l){while(h.length>1&&c(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p);}h.pop();return h;};return half(P).concat(half(P.slice().reverse()));};
const inside=(H,e,m)=>{for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length],x=b.x-a.x,y=b.y-a.y;if(x*(e.y-a.y)-y*(e.x-a.x)<-m*Math.hypot(x,y))return false;}return true;};
function net(r,o,v,dt,K){
  const A=WP.ARC,N=r.net||(r.net={p:[],ln:[],k:0,l:0,sh:A.every,st:0,pu:0,again:[]}),base=r.s.w===v;
  const D=v.D*K,zap=(e,m,q)=>{if(e.T.boss)m*=A.boss;return hit(r,e,D*m,v);};
  /* geladen lijst; wie geladen sterft geeft de lading door */
  const L=r.chl||(r.chl=[]);let j=0;const gone=[];
  for(let i=0;i<L.length;i++){const e=L[i];if(e.dead){if(e.chg>0)gone.push(e);continue;}e.chg-=dt;if(e.chg>0)L[j++]=e;}L.length=j;
  for(const e of gone.slice(0,12)){const n=around(r,e.x,e.y,v.J*1.2,1,q=>q.chg>0||q===e)[0];const t=Math.max(2,e.chg);e.chg=0;if(v.perp&&base){o.th-=.12*v.perp;fx({k:'tmote',x:e.x,y:e.y,l:.6,cap:10});}if(!n)continue;charge(r,n,t);if(v.static)slow(r,n,2);fx({k:'arc',p:[e.x,e.y,n.x,n.y],l:.22,cap:16,s:n.id});if(v.storm)zap(n,.25+.1*v.storm);}
  const fixed=base?[...o.py||[],...o.bl||[]]:[];
  if((N.k-=dt)<=0){N.k=.2;
    for(const q of r.fl)if(q.k==='volt')area(r,q.x,q.y,q.r,e=>charge(r,e,1.5));
    let P=L.filter(e=>!(e.gh>0));if(P.length>A.max)P=P.sort((a,b)=>!!b.T.boss-!!a.T.boss||a.d-b.d).slice(0,A.max);
    P=fixed.concat(P);N.p=P;N.ln=[];const seen=new Set(),each=v.net?3:2,len=v.J*A.link*(N.st>0?1.5:1),boss=v.god?P.findIndex(e=>e.T&&e.T.boss):-1;
    const tie=(a,b)=>{const k=a<b?a*64+b:b*64+a;if(a!==b&&!seen.has(k)){seen.add(k);N.ln.push([a,b]);}};
    for(let a=0;a<P.length;a++){const p=P[a],l=[];for(let b=0;b<P.length;b++){if(a===b)continue;const q=P[b],d=(p.x-q.x)**2+(p.y-q.y)**2;if(d<len*len)l.push([d,b]);}
      l.sort((x,y)=>x[0]-y[0]);for(let i=0;i<l.length&&i<each;i++)tie(a,l[i][1]);
      if(boss>=0&&(p.x-P[boss].x)**2+(p.y-P[boss].y)**2<4*len*len)tie(a,boss);}
  }
  const lines=N.ln.map(([a,b])=>[N.p[a],N.p[b]]).filter(([a,b])=>!a.dead&&!b.dead);
  /* wie door een draad loopt */
  if((N.l-=dt)<=0){N.l=.5;const got=new Set();for(const [a,b] of lines)onLine(r,a.x,a.y,b.x,b.y,1.2,e=>{if(e===a||e===b||got.has(e))return;got.add(e);if(!(e.chg>0))charge(r,e,2);if(v.static)slow(r,e,1);zap(e,A.line*(v.net?1+.12*v.net:1));});}
  /* de vormen: elke samenhangende groep met een gesloten lus */
  const shapes=m=>{const P=N.p,up=P.map((_,i)=>i),top=i=>up[i]===i?i:(up[i]=top(up[i]));for(const [a,b] of N.ln)up[top(a)]=top(b);
    const G2=new Map();for(let i=0;i<P.length;i++)if(!P[i].dead){const k=top(i);if(!G2.has(k))G2.set(k,{p:[],n:0});G2.get(k).p.push(P[i]);}
    for(const [a,b] of N.ln)if(!P[a].dead&&!P[b].dead){const q=G2.get(top(a));if(q)q.n++;}
    const l=[...G2.values()].filter(q=>q.p.length>2&&q.n>=q.p.length).sort((a,b)=>b.p.length-a.p.length).slice(0,3);
    const most=4+(v.net?1:0)+((v.loop||0)>=3?1:0);
    for(const q of l){const H=hull(q.p.slice());const c=Math.min(H.length,most);if(c<3)continue;let ar=0;for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length];ar+=a.x*b.y-b.x*a.y;}if(Math.abs(ar)<30)continue;
      burst(H,c,m);if(v.focus)N.again.push({H:H.map(p=>({x:p.x,y:p.y})),c,m:m*.12*v.focus,t:.45});}};
  const burst=(H,c,m)=>{const q=m*A.shape*(1+A.side*(c-3))*(1+.04*(v.loop||0)*(c-3)),in_=r.e.filter(e=>open(e)&&inside(H,e,e.sz*.5+.5));if(!in_.length)return;
    fx({k:'shape',p:H.flatMap(p=>[p.x,p.y]),h:in_.slice(0,10).flatMap(e=>[e.x,e.y]),n:c,l:.7,cap:4,s:c});
    let best_=null;for(const e of in_){if(!best_||e.hp>best_.hp)best_=e;const god=e.T.boss&&v.god?1+.08*v.god:1;zapped(r,e,v);zap(e,q*god);if(v.emp&&N.st>0)freeze(r,e,.2+.15*v.emp);}
    if(v.rod&&best_&&!best_.dead)zap(best_,q*(.3+.14*v.rod));};
  if(N.again.length){for(const a of N.again){a.t-=dt;if(a.t<=0)burst(a.H,a.c,a.m);}N.again=N.again.filter(a=>a.t>0);}
  /* de storm: alles in bereik geladen, daarna klopt het hele net */
  if(v.thunder&&base){o.th=o.th===undefined?4:o.th-dt;if(o.th<=0){const l=r.e.filter(e=>open(e)&&e.d<=r.s.range);if(l.length){o.th=18-1.4*v.thunder;o.sd=4;N.st=4;N.pu=.8;N.k=0;const p=[];for(const e of l){if(p.length<80)p.push(0,0,e.x,e.y);zapped(r,e,v);hit(r,e,D*1.6,v);if(v.emp)freeze(r,e,.2+.15*v.emp);}fx({k:'tstorm',p,r:r.s.range,l:.9,cap:2});}else o.th=0;}}
  if(N.st>0){N.st-=dt;if((N.pu-=dt)<=0){N.pu+=.8;for(const e of N.p)if(e.T&&open(e)){charge(r,e,2);zap(e,A.pulse);}shapes(.5);fx({k:'pulse',l:.6,cap:2});}}
  else if((N.sh-=dt)<=0){N.sh=A.every*(v.R/2.5);shapes(1);}
}
const wall=(r,e,t)=>{if(e.T.heavy||e.dead)return;hold(r,e);e.wl=Math.max(e.wl||0,t);e.sp=0;};
/* afstelling van de Mortar: granaat en lading (deel van v.D), afstand in het patroon (bij een baas trekt het samen), seconden en voelafstand van een lading, hoe ver hij de volgende aansteekt */
WP.MRT={more:3,wide:1.35,reload:.8,shell:1.8,row:.6,rows:3,gap:1,charge:.9,cr:1.1,life:7,sense:3,link:2,max:26,nudge:.6,slow:1.2,boss:.25,big:1.6};
/* afstelling van Venom: cap = lagen tot de barst, add = lagen per druppel, grow = lagen per halve seconde, dot = gif per laag, burst/splash = klap per laag, sadd/shit = lagen en klap van een spore */
WP.VEN={cap:5,add:2,grow:.3,dot:.4,burst:1.05,splash:.42,chain:12,link:1.2,pool:.75,boss:1,rad:10,big:20,cool:1,max:6,spores:3,sadd:1.5,shit:.3,flight:.4,reach:34,drop:5};
/* 30 december: de Prism-tree is vernieuwd. Alle Prism-punten komen een keer terug. */
{const f=G.fresh;G.fresh=()=>{const S=f();S.fix={...S.fix,prs2:1};return S;};const p=G.parse;G.parse=s=>{const o=JSON.parse(s),S=p(s);if(!(o.fix&&o.fix.prs2)){if(S.wpt&&S.wpt.prism)S.wpt.prism={};S.fix.prs2=1;}return S;};}
/* 30 december: de Tesla-tree is vernieuwd. Alle Tesla-punten komen een keer terug. */
{const f=G.fresh;G.fresh=()=>{const S=f();S.fix={...S.fix,tsl2:1};return S;};const p=G.parse;G.parse=s=>{const o=JSON.parse(s),S=p(s);if(!(o.fix&&o.fix.tsl2)){if(S.wpt&&S.wpt.tesla)S.wpt.tesla={};S.fix.tsl2=1;}return S;};}
/* 30 december: de Cryo-tree is vernieuwd. Alle Cryo-punten komen een keer terug. */
{const f=G.fresh;G.fresh=()=>{const S=f();S.fix={...S.fix,cry3:1};return S;};const p=G.parse;G.parse=s=>{const o=JSON.parse(s),S=p(s);if(!(o.fix&&o.fix.cry3)){if(S.wpt&&S.wpt.cryo)S.wpt.cryo={};S.fix.cry3=1;}return S;};}
/* afstelling van Prism: dmg = sterkte van de straal, near = elke tweede straal zoekt de dichtstbijzijnde, ray = schade van een kleur (deel van de straal), wide = breedte, open = halve hoek koud/heet, sway = wiegen, hold = zo lang blijft een kleur hangen, flash = klap van wit licht */
WP.PRS={dmg:3.4,near:1,ray:.8,wide:4,open:[.3,.9],sway:.14,speed:1.1,hold:1.6,cool:2,flash:6,fr:8};
/* afstelling van de oven: gain = hitte per sintel, boss = hitte per seconde van een brandende baas, cool = afkoeling per s (basis en per trap), dmg/len/wide = bij koud en de groei per trap */
WP.HEAT={gain:.16,boss:.08,feed:.008,cool:[.02,.008],dmg:[.5,.09],len:[.9,.045],wide:[.86,.07]};
/* 30 december: de Inferno-tree is herbouwd. Alle Inferno-punten komen een keer terug. */
{const f=G.fresh;G.fresh=()=>{const S=f();S.fix={...S.fix,inf2:1};return S;};const p=G.parse;G.parse=s=>{const o=JSON.parse(s),S=p(s);if(!(o.fix&&o.fix.inf2)){if(S.wpt&&S.wpt.inferno)S.wpt.inferno={};S.fix.inf2=1;}return S;};}
/* afstelling van de nieuwe Inferno-stappen (schade als deel van de vlam D) */
WP.INF={core:[.03,.03],leap:[1.15,.1,16],trail:[.025,.015],roar:[9,.8],wave:[4,.2,.1],sun:9,sunhit:.6};
/* 30 december: de Venom-tree is vernieuwd. Alle Venom-punten komen een keer terug. */
{const f=G.fresh;G.fresh=()=>{const S=f();S.fix={...S.fix,ven2:1};return S;};const p=G.parse;G.parse=s=>{const o=JSON.parse(s),S=p(s);if(!(o.fix&&o.fix.ven2)){if(S.wpt&&S.wpt.venom)S.wpt.venom={};S.fix.ven2=1;}return S;};}
const slow=(r,e,t)=>{if(e.T.heavy||e.dead)return;hold(r,e);e.sl=Math.max(e.sl||0,t);if(!(e.fz>0))e.sp=e.w0*.6;};
function control(r,dt){const l=r.cc,v=r.s.w;let j=0;for(let i=0;i<l.length;i++){const e=l[i];
  if(e.dead){if(e.ice&&e.fz>0&&v&&v.id==='cryo'&&!e.shd){e.shd=1;const w=r.wp&&r.wp.w;if(v.statue&&w&&w.stt&&w.stt.length<10)w.stt.push({x:e.x,y:e.y,t:1.5+.5*v.statue,r:e.sz});if(v.melt2){r.hp=Math.min(r.s.hp,r.hp+r.s.hp*.0008*v.melt2);fx({k:'water',x:e.x,y:e.y,l:.8,cap:10});}fx({k:'shatter',x:e.x,y:e.y,l:.5,cap:10,s:e.id});area(r,e.x,e.y,8,o=>{hit(r,o,v.D*(v.chain?.5+.1*v.chain:.5));if(v.chain){freeze(r,o,1,1);fx({k:'leap',x:e.x,y:e.y,x2:o.x,y2:o.y,l:.4,cap:14});}});}continue;}
  if(e.fz>0){e.fz-=dt;e.cd=Math.max(e.cd,.2);if(!(e.fz>0)){e.fz=0;e.ice=0;e.thw=r.t+1.2;}}if(e.sl>0)e.sl-=dt;if(e.wl>0)e.wl-=dt;
  if(e.fz>0){e.sp=0;e.sw=0;}else if(e.wl>0){e.sp=0;e.sw=e.w1;}else if(e.sl>0){e.sp=e.w0*.6;e.sw=e.w1;}else{e.sp=e.w0;e.sw=e.w1;e.w0=undefined;continue;}
  l[j++]=e;}l.length=j;}
/* branden, bloeden: schade per seconde, twee keer per seconde uitgedeeld */
const ticks=(r,dt,key,f)=>{for(let i=0,n=r.e.length;i<n;i++){const e=r.e[i];if(e.dead||!(e[key]>0))continue;e[key]-=dt;e.brT=(e.brT||0)+dt;if(e.brT>=.5){e.brT-=.5;f(e);}}};
/* ---------- PLEKKEN OP HET VELD ---------- r.fl = [{k, x, y, r, t, l, d}]
   k: fire (brandt) | smoke (rook, traag) | oil (traag, vat vlam) | ice (traag) | storm (sneeuwstorm) | volt (schokt) | crater (traag)
   Plekken reageren op elkaar: vuur op olie wordt één grote brand, vuur op ijs smelt het, stroom op ijs geleidt.
   d = schade per seconde als deel van v.D. Hoogstens 36 tegelijk; een nieuwe plek op een bestaande van dezelfde soort ververst die. */
WP.MAXF=36;
const patch=(r,k,x,y,R,t,d)=>{const v=r.s.w,l=r.fl;R=Math.min(19,R);for(const q of l)if(q.k===k&&(q.x-x)**2+(q.y-y)**2<(R*.55)**2){q.t=Math.max(q.t,t);q.d=Math.max(q.d,d);return q;}if(l.length>=WP.MAXF)l.shift();const q={k,x,y,r:R,t,l:t,d,n:G.rnd()*.5,id:G.rnd()*99};l.push(q);return q;};
function fields(r,dt){const l=r.fl,v=r.s.w;if(!v){l.length=0;return;}
  for(const q of l){q.t-=dt;
    if(q.k==='ice'&&v.glacier)q.r=Math.min(22,q.r*(1+.012*v.glacier*dt));
    q.n-=dt;if(q.n>0||q.t<=0)continue;q.n+=.5;
    if(q.k==='fire'){for(const o of l){if(o===q||o.t<=0||(o.k!=='oil'&&o.k!=='ice')||(o.x-q.x)**2+(o.y-q.y)**2>(o.r+q.r)**2*.7)continue;
        if(o.k==='oil'){o.k='fire';o.r=Math.min(20,o.r*1.35);o.t=o.l=(3+.6*(v.oil||1))*(1+.15*(v.hell||0));o.d=.5;}else if(o.k==='ice')o.t=0;}
      if(v.hell&&q.r<19)q.r*=1.03;}
    if(q.k==='volt')for(const o of l)if(o.k==='ice'&&!o.el&&(o.x-q.x)**2+(o.y-q.y)**2<(o.r+q.r)**2*.7){o.el=1;o.d=Math.max(o.d,q.d);}
    area(r,q.x,q.y,q.r,e=>{
      if(q.k==='ice'||q.k==='oil'||q.k==='crater'||q.k==='storm'||q.k==='smoke')slow(r,e,.7);
      if(q.k==='ice'&&v.slide&&!(e.sld>r.t)){e.sld=r.t+3;push(e,1.5+.7*v.slide);}
      if(q.k==='ice'&&v.snap&&!(e.fz>0)){e.onI=(e.onI||0)+.5;if(e.onI>=3-.25*v.snap){e.onI=-3;freeze(r,e,v.F||1,1);}}
      if(q.d>0&&hit(r,e,v.D*q.d*.5)&&v.onKill)v.onKill(e);});}
  let j=0;for(const q of l)if(q.t>0)l[j++]=q;l.length=j;}
const boom=(r,x,y,R,m,c,cap)=>{fx({k:'blast',x,y,r:R,l:.5,cap:cap||14,c});area(r,x,y,R,e=>hit(r,e,r.s.w.D*m));};
/* een klok die pas afgaat als er iets te raken valt */
const every=(r,w,k,s,dt,f)=>{w[k]=(w[k]===undefined?s*.4:w[k])-dt;if(w[k]<=0){if(nearest(r,r.s.range)){w[k]=s;f();}else w[k]=0;}};
const rndE=(r,R)=>{const l=r.e.filter(e=>open(e)&&e.d<=R);return l.length?l[Math.floor(G.rnd()*l.length)]:null;};
/* raakt een lijn een vijand? */
const onLine=(r,x,y,X,Y,W,f)=>{const ex=X-x,ey=Y-y,ll=ex*ex+ey*ey||1;for(const e of r.e.slice()){if(!open(e))continue;const k=Math.max(0,Math.min(1,((e.x-x)*ex+(e.y-y)*ey)/ll)),R=W+e.sz*.5;if((e.x-x-ex*k)**2+(e.y-y-ey*k)**2<R*R)f(e);}};
/* ---------- WAT TREES DELEN AAN GEREEDSCHAP ---------- */
const at=(e,a,d)=>{e.a=a;e.d=d;e.c=Math.cos(a);e.s=Math.sin(a);e.x=e.c*d;e.y=e.s*d;};
const far=e=>e.T.heavy||e.T.boss;
/* trekt een vijand naar een punt; q = deel van de afstand */
const drag=(e,x,y,q)=>{if(far(e))return;const X=e.x+(x-e.x)*q,Y=e.y+(y-e.y)*q;at(e,Math.atan2(Y,X),Math.max(e.T.stop||8,Math.hypot(X,Y)));};
/* duwt een vijand m meter van de toren af */
const push=(e,m)=>{if(!far(e)&&!e.dead)at(e,e.a,Math.min(116,e.d+m));};
/* extra gewone schoten: zelfde schade en kritieke kans als de toren zelf, maar ze lokken zelf niets uit (sp) */
const gun=(r,e,m,x,y)=>{const s=r.s;let d=s.dmg*(m||1)*(1+s.dpm*e.d),c=0;if(G.rnd()<s.critC){d*=s.critD;c=1;}e.inc+=d;r.b.push({x:x||0,y:y||0,e,d,c,bn:0,skip:null,sp:1,a:0});};
const crit=(r,b,k)=>{if(!b.c&&G.rnd()<k){b.d*=r.s.critD;b.c=1;}};
const some=(r,f,n)=>{const l=r.e.filter(e=>open(e)&&e.d<=r.s.range&&f(e));for(let i=0;l.length&&i<n;i++)gun(r,l[i%l.length]);};
/* een schot van het basiswapen landt: de combine mag er iets mee */
const land=(r,w,x,y,R)=>{const f=r.s.fuse;if(f&&w.f&&WP.FE[f.key])WP.FE[f.key](r,w,r.s.w2,x,y,R,w.f);};
WP.FS={};WP.FH={};WP.FE={};
WP.lib={charge,fx,hit,best,nearest,area,around,freeze,slow,patch,every,rndE,onLine,open,near,drag,push,gun};

/* ---------- DE TEGELS BIJ ATTACK ---------- een gewoon schot b raakt vijand e; v = het wapen waar de tegels bij horen.
   G.onShot wordt aangeroepen door land() in combat.js, vlak voordat de schade wordt uitgedeeld. */
const SHOT={
venom(r,e,b,v,w){if(v.a1&&G.rnd()<v.a1&&w.dose){w.dose(e,1);fx({k:'vsip',x:e.x,y:e.y,r:6,l:.35,cap:10});}if(e.vt>0&&v.a2){b.d*=v.a2;fx({k:'sizzle',x:e.x,y:e.y,r:5,l:.3,cap:10});}},
tesla(r,e,b,v){if(e.chg>0&&v.a2){crit(r,b,v.a2);fx({k:'tspark',x:e.x,y:e.y,l:.3,cap:8});}if(v.a1&&G.rnd()<v.a1){for(const o of around(r,e.x,e.y,v.J,2,o=>o===e)){fx({k:'arc',p:[e.x,e.y,o.x,o.y],l:.18,cap:16,s:G.rnd()*99});zapped(r,o,v);G.hurt(r,o,b.d*.6,'weapon',0);}}},
inferno(r,e,b,v){if(v.a1&&G.rnd()<v.a1){e.brn=v.B;e.brk=Math.max(e.brk||0,1);fx({k:'fburst',x:e.x,y:e.y,r:5,l:.3,cap:20});}if(v.a3&&e.brh>=3){fx({k:'fburst',x:e.x,y:e.y,r:8,l:.4,cap:20});area(r,e.x,e.y,8,o=>{if(o!==e)G.hurt(r,o,b.d*v.a3,'weapon',0);});}},
prism(r,e,b,v,w){const q=w.b&&w.b.find(q=>q.e===e);if(q){if(v.a2){b.d*=v.a2;fx({k:'pring',x:e.x,y:e.y,r:9,l:.3,cap:8});}if(v.a3){q.t=Math.min(v.H,q.t+v.a3);q.fed=r.t;}}if(v.a1&&G.rnd()<v.a1)for(const o of around(r,e.x,e.y,36,2,o=>o===e)){fx({k:'pray',x:e.x,y:e.y,x2:o.x,y2:o.y,l:.25,cap:10,w:3});gun(r,o,.6,e.x,e.y);}},
cryo(r,e,b,v){if(e.fz>0&&v.a2){crit(r,b,v.a2);fx({k:'crack',x:e.x,y:e.y,l:.3,cap:8});}if(v.a1&&G.rnd()<v.a1){freeze(r,e,.8,1);fx({k:'puffc',x:e.x,y:e.y,r:6,l:.45,cap:10});}},
mortar(r,e,b,v,w){if(w.sh&&v.a1&&G.rnd()<v.a1&&w.sh.length<80)w.sh.push({x:e.x,y:e.y,t:0,m:.5,R:.7,lo:1,hop:2});if(w.mn&&v.a2&&G.rnd()<v.a2){if(w.mn.length>=WP.MRT.max)w.mn.shift();w.mn.push({x:e.x,y:e.y,m:.7,R:1,t:WP.MRT.life,a:0,f:0,n:0});}if(v.a3&&b.c&&G.rnd()<v.a3){if(w.mn!==undefined&&w.sh)w.sh.push({x:e.x,y:e.y,t:.2,m:1,R:1});else{fx({k:'blast',x:e.x,y:e.y,r:v.S,l:.5});area(r,e.x,e.y,v.S,o=>hit(r,o,v.D,v));}}},
drone(r,e,b,v,w){if(v.a1)e.mk=r.t+2;if(v.a2&&w.d&&G.rnd()<v.a2){let q=null,n=1e9;for(const o of w.d){if(o.off>0)continue;const d=(o.x-e.x)**2+(o.y-e.y)**2;if(d<n){n=d;q=o;}}if(q){fx({k:'zap',x:q.x,y:q.y,x2:e.x,y2:e.y,l:.14,cap:24,w:1.6});if(hit(r,e,v.D*(v.a1||1),v)&&w.dead)w.dead();}}},
ironwood(r,e,b,v,w){if(!w.rt)return;if(v.a1&&G.rnd()<v.a1){e.spl=Math.min(6,(e.spl||0)+1);e.sa=e.a+Math.PI;}if(e.spl>0&&v.a2)b.d*=v.a2;if(v.a3&&G.rnd()<v.a3){fx({k:'ispike',x:e.x,y:e.y,r:6,l:.5,cap:10,s:G.rnd()*TAU});area(r,e.x,e.y,6,o=>hit(r,o,v.D*.45,v));}},
constel(r,e,b,v,w){if(!w.fall)return;if(e.cst>r.t&&v.a2)b.d*=v.a2;if(v.a1&&G.rnd()<v.a1)w.fall(e,.6);if(v.a3&&G.rnd()<v.a3&&!w.fg)w.light(1);},
hydra(r,e,b,v,w){if(!w.hd)return;if(v.a1&&G.rnd()<v.a1)e.prey=r.t+4;if(e.bit>r.t&&v.a2)b.d*=v.a2;if(v.a3&&G.rnd()<v.a3){fx({k:'snap',x:e.x,y:e.y,a:e.a,r:4.5,l:.3,cap:16});if(hit(r,e,v.D*.6,v))w.eat(e);}},
magnet(r,e,b,v,w){if(!w.th)return;if(e.mag>0&&v.a2){b.d*=v.a2;e.cut=r.t+.15;}if(v.a1&&!(e.mag>0)&&!(e.pcd>r.t)&&G.rnd()<v.a1){const o=around(r,e.x,e.y,v.J,1,o=>o===e||!(o.mag>0))[0];e.pm=.8;e.mgen=0;pole(e,o?-o.pol:(w.al=-(w.al||-1)),3);}
  if(v.a3&&e.mag>0&&G.rnd()<v.a3)e.snap=1;}
};
G.onShot=(r,e,b)=>{if(!r.wp||e.dead||!r.s.w)return;const w=r.wp.w;b.d*=w.pow||1;b.d*=weak(r.s.w,e);for(const id in r.s.tw){const t=WP.TOWER[id];if(t.shot)t.shot(r,e,b,r.s.tw[id]);}if(b.sp)return;SHOT[r.s.w.id](r,e,b,r.s.w,w);if(r.s.w2)SHOT[r.s.w2.id](r,e,b,r.s.w2,w);};
/* verzwakte vijanden krijgen meer schade van de toren én het wapen */
const weak=(v,e)=>v.lock&&e.mag>0?1+.05*v.lock:v.mutate&&e.vmu>0&&e.vt>0?1+.05*v.mutate:v.soft&&e.brh>=3&&e.brn>0?1+.05*v.soft:1;
/* extra aanvalssnelheid van de toren, als deel van de gewone */
const RUSH={tesla:(r,w,v)=>w.sd>0?v.a3:0,inferno:(r,w,v)=>{let n=0;for(const e of r.e)if(e.brn>0)n++;return v.a2*Math.min(20,n);},drone:(r,w,v)=>w.d?w.d.length*v.a3:0};
const KEYR={tesla:'a3',inferno:'a2',drone:'a3'};

/* MAGNETAR: vijanden krijgen zelf een pool (e.pol +1 of -1, e.mag = seconden). Plus en min hangen aan draden (w.th), trekken elkaar aan en klappen op elkaar. */
const pole=(e,s,t)=>{if(!(e.mag>0))e.pol=s;e.mag=Math.max(e.mag||0,t);};
/* de fabriek staat schuin onder de toren */
const FX=-32,FY=30;WP.FAC=[FX,FY];
/* de vorm van een wortel: n+1 punten van de toren naar de punt, met een golf erin. Gevecht en beeld gebruiken dezelfde */
WP.vine=(q,t,n)=>{const X=q.x,Y=q.y,a=q.h,D=Math.hypot(X,Y),cx=Math.cos(a)*D*.55,cy=Math.sin(a)*D*.55,l=[],A=(q.st===1?1.3:2.6)*Math.min(1,D/30);for(let i=0;i<=n;i++){const u=i/n,b=(1-u)**2,c=2*u*(1-u),d=u*u,x0=Math.cos(a)*5,y0=Math.sin(a)*5,dx=2*(1-u)*(cx-x0)+2*u*(X-cx),dy=2*(1-u)*(cy-y0)+2*u*(Y-cy),L=Math.hypot(dx,dy)||1,w=A*Math.sin(u*Math.PI)*Math.sin(u*8-t*2.6+a*3);l.push([b*x0+c*cx+d*X-dy/L*w,b*y0+c*cy+d*Y+dx/L*w]);}return l;};
const RUN={
/* CONSTELLATION: w.sr = sterren {x, y, g: zit in een figuur, c: brandt (goud), cf: net aangegaan}, w.ro = stand van de hemel
   w.gr = kleine figuren {s: sterren, n: 2 draaiende kling, 3 driehoek die sluit, 4 vierkant dat vijanden bij elkaar trekt, 5 draaiende zaag, p: 0 vliegen, 1 klik, 2 snijden, t, x, y, a, u, h, gh: van losse sterren, m: deel van de schade}
   Elke kleine figuur laat één ster branden; branden ze allemaal, dan volgt w.fg = de grote figuur {k: 0 kromme kling, 1 ring, 2 pijl, 3 dubbele spiraal (nooit drie of vier armen: lijkt op foute symbolen), p: 0 aaneenklikken, 2 snijden, 3 doven, t, a, u, E, h}
   w.wv = lichtgolven van een brug, w.fs = vallende sterren, w.zo = de dierenriem, w.ev = wat er deze stap gebeurde (voor de combines): cl gesloten {x, y, R, P}, br bruggen, co klikken */
constel(r,w,v,dt){
  const S=r.s.range,N=v.N,t0=r.t,sp=1+.06*(v.kfast||0),PW=1.4*(1+.18*(v.khot||0))*(1+.02*(v.kend||0)*Math.min(25,w.big)),TA=[2.6,1.7,1.15,2.8],GO=.07,FLY=.42,ease=k=>1-(1-k)**3,LW=1.6+.25*(v.khot||0);
  const ev=w.ev;ev.cl.length=ev.br.length=ev.co.length=0;ev.end=0;
  while(w.sr.length<N)w.sr.push({x:0,y:0,g:0,c:0,r:.3});if(w.sr.length>N){w.sr.length=N;w.fg=null;w.gr=[];for(const q of w.sr)q.g=0;}
  w.ro+=.1*dt;const lit=w.sr.reduce((n,q)=>n+(q.c?1:0),0),SM=PW*(1+(.01+.01*(v.kglow||0))*lit);w.lit=lit;
  const home=i=>{const a=w.ro+i*TAU/N+(i%3-1)*.13,d=S*[.34,.52,.42,.58][i%4];return [Math.cos(a)*d,Math.sin(a)*d];};
  const pose=(k,i,u,a)=>{let X,Y;
    if(k===0){const p=i/(N-1),b=a+u*TAU*1.04-1.15*p*p,d=S*(.17+.9*p);return [Math.cos(b)*d,Math.sin(b)*d];}
    if(k===1){const b=a+i*TAU/N+u*1.5,d=S*(.24+.86*u);return [Math.cos(b)*d,Math.sin(b)*d];}
    if(k===3){const m=i%2,j=(i-m)/2,p=(j+1)/Math.ceil(N/2),b=a+m*Math.PI-u*TAU*1.15+1.5*p*p,d=S*(.12+.93*p);return [Math.cos(b)*d,Math.sin(b)*d];}
    const o=S*(.5+.85*u*u);if(i===0){X=o;Y=0;}else if(i<3){X=o-S*.17;Y=(i===1?1:-1)*S*.17;}else{X=o-S*.5*(i-2)/(N-3);Y=0;}return [X*Math.cos(a)-Y*Math.sin(a),X*Math.sin(a)+Y*Math.cos(a)];};
  const edges=k=>{const E=[];if(k===0)for(let i=1;i<N;i++)E.push([i-1,i]);else if(k===1)for(let i=0;i<N;i++)E.push([i,(i+1)%N]);else if(k===3){E.push([0,1]);for(let i=2;i<N;i++)E.push([i-2,i]);}else{E.push([0,1],[0,2],[0,3]);for(let i=4;i<N;i++)E.push([i-1,i]);}return E;};
  const blow=(e,m)=>{e.cst=t0+3;return hit(r,e,v.D*m);};
  const light=n=>{for(;n>0;n--){const l=w.sr.find(q=>!q.c&&q.g)||w.sr.find(q=>!q.c);if(!l)return;l.c=1;l.cf=.5;}};w.light=light;
  const fall=w.fall=(e,m)=>{if(w.fs.length<40)w.fs.push({e,X:e.x,Y:e.y,t:0,m});};
  const click=(q,g,m)=>{fx({k:'cclick',x:q.x,y:q.y,r:3.4+(v.kspk?1.6:0),b:g,l:.32,cap:24});ev.co.push(q);if(v.kspk)area(r,q.x,q.y,5,e=>blow(e,(.12+.06*v.kspk)*m*SM));};
  const cutBy=(P,E,h,t,again,m,o,W)=>{for(const [a,b] of E)onLine(r,P[a][0],P[a][1],P[b][0],P[b][1],W||LW,e=>{const q=h.get(e.id);if(q!==undefined&&t-q<again)return;h.set(e.id,t);fx({k:'ccut',x:e.x,y:e.y,r:e.sz*.7+2.5,b:o,a:Math.atan2(P[b][1]-P[a][1],P[b][0]-P[a][0]),l:.3,cap:14});if(o===2)push(e,2);blow(e,m);});};
  /* ---- kleine figuren ---- */
  const crowd=e=>around(r,e.x,e.y,v.S*.85,8,()=>false).length;
  const spot=()=>best(r,S*1.05,e=>w.gr.some(g=>(g.x-e.x)**2+(g.y-e.y)**2<(v.S*1.1)**2)?-99:crowd(e)*1.3+(e.T.boss?3:0)-e.d*.05);
  const make=(b,n,s,o)=>{const a=Math.atan2(s[0].y-b.y,s[0].x-b.x);s.sort((p,q)=>near(Math.atan2(p.y-b.y,p.x-b.x),a)-near(Math.atan2(q.y-b.y,q.x-b.x),a));for(const q of s){q.g=1;q.x0=q.x;q.y0=q.y;}w.gr.push(Object.assign({s,n,e:b,x:b.x,y:b.y,a,p:0,t:0,u:0,h:new Map(),m:1,E:n===2?[[0,1]]:s.map((q,i)=>[i,(i+1)%n])},o));};
  const kind=(b,f)=>{const c=crowd(b);return Math.min(f,c>=5&&v.kpent&&N>=7?5:c>=4&&N>=7?4:c>=2?3:2);};
  const loose=w.loose=(b,m,n)=>{n=n||kind(b,5);if(w.gr.length>12)return;const s=[],q=G.rnd()*TAU;for(let i=0;i<n;i++){const a=q+i*TAU/n;s.push({x:b.x+Math.cos(a)*v.S*2.6,y:b.y+Math.sin(a)*v.S*2.6,g:1,c:0,gh:1});}make(b,n,s,{gh:1,m});};
  const full=lit===N;
  if(!w.fg&&!full){w.cd-=dt*sp;if(w.cd<=0){const F=w.sr.filter(q=>!q.g&&q.r<=0),b=F.length>1&&spot();
      if(!b)w.cd=.1;else{const n=kind(b,F.length);make(b,n,F.sort((p,q)=>(p.x-b.x)**2+(p.y-b.y)**2-(q.x-b.x)**2-(q.y-b.y)**2).slice(0,n));w.tw=!w.tw;w.cd=v.R*(w.tw?.35:1.65);}}}   /* ze vertrekken per twee, zodat ze een brug kunnen slaan */
  for(const g of w.gr.slice()){const n=g.n,L=[0,0,.6,.42,.6,.95][n],R0=v.S;g.t+=dt*sp;
    if(g.p<2&&!g.ec&&g.e&&open(g.e)){g.x=g.e.x;g.y=g.e.y;}
    const pt=(i,u)=>{const q=g.a+i*TAU/n+(n===2?u*TAU*1.05:n===3?u*1.1:n===4?u*u*1.6:u*TAU*1.3),d=R0*(n===2?.95:n===3?1.15*(1-.88*u*u):n===4?1.35*(1-.85*u*u):1.05+.3*Math.sin(u*Math.PI));return [g.x+Math.cos(q)*d,g.y+Math.sin(q)*d];};
    if(g.p===0){const k=ease(Math.min(1,g.t/.34));g.s.forEach((q,i)=>{const [X,Y]=pt(i,0),ox=q.x,oy=q.y;q.x=q.x0+(X-q.x0)*k;q.y=q.y0+(Y-q.y0)*k;
        if(v.ktail&&!g.gh){const h=q.th||(q.th=new Map());onLine(r,ox,oy,q.x,q.y,2.2,e=>{if(h.get(e.id)>t0-.6)return;h.set(e.id,t0);blow(e,(.2+.09*v.ktail)*SM);});if(h.size>60)h.clear();}});
      if(g.t>=.34){g.p=1;g.t=0;for(const q of g.s)click(q,0,g.m);}}
    else if(g.p===1){g.s.forEach((q,i)=>{[q.x,q.y]=pt(i,0);});if(g.t>=.16){g.p=2;g.t=0;
        const o=!g.gh&&w.gr.find(o=>o!==g&&!o.gh&&(o.p===1||o.p===2&&o.u<.7)&&Math.hypot(o.x-g.x,o.y-g.y)<S*1.3);
        if(o){let x=g.x,y=g.y,X=o.x,Y=o.y,dx=X-x,dy=Y-y,d=Math.hypot(dx,dy)||1,m=1.1,big=0;w.nb++;dx/=d;dy/=d;
          if(v.klong&&w.nb%4===0){big=1;m=1+.3*v.klong;x-=dx*S*1.1;y-=dy*S*1.1;X+=dx*S*1.1;Y+=dy*S*1.1;}
          fx({k:'cbrug',x,y,x2:X,y2:Y,b:big,l:big?.9:.7,cap:4});cutBy([[x,y],[X,Y]],[[0,1]],new Map(),t0,9,m*SM,1,big?3:LW);ev.br.push({x,y,X,Y});light(1);
          if(v.kwave)for(const e of [-1,1])w.wv.push({x,y,X,Y,nx:-dy*e,ny:dx*e,t:0,h:new Map()});}}}
    else{const k=Math.max(1,Math.ceil(dt/.02));for(let j=0;j<k&&g.u<1;j++){const o=g.u;g.u=Math.min(1,g.u+dt*sp/k/L);const P=g.s.map((q,i)=>pt(i,g.u));
        if(n===4)area(r,g.x,g.y,R0*1.35*(1-.85*o*o),e=>{const d=Math.hypot(e.x-g.x,e.y-g.y);if(d>2)drag(e,g.x,g.y,Math.min(.5,dt/k*3.2));});
        cutBy(P,g.E,g.h,t0+j*.02,n===2?.2:n===5?.17:9,(n===5?.35+.1*v.kpent:.85)*g.m*SM,0);}
      g.s.forEach((q,i)=>{[q.x,q.y]=pt(i,g.u);});
      if(g.u>=1){g.p=9;const R=R0*(n===3?.6:n===4?.75:n===5?1.1:.5);if(n>2){fx({k:'cshut',x:g.x,y:g.y,r:R,n,a:g.a,l:.4,cap:8});area(r,g.x,g.y,R,e=>{if(v.ksnr){slow(r,e,.8+.4*v.ksnr);if(n===4)freeze(r,e,.1*v.ksnr);}blow(e,(n===3?1.2:1.7)*g.m*SM);});}
        ev.cl.push({x:g.x,y:g.y,R,P:g.s.map((q,i)=>pt(i,0))});land(r,w,g.x,g.y,R);
        if(!g.gh){light(1);for(const q of g.s){q.g=0;q.r=.3/sp;}
          if(v.kecho)w.gr.push({s:g.s.map((q,i)=>{const [x,y]=pt(i,0);return {x,y,x0:x,y0:y,g:1,c:0,gh:1};}),n,x:g.x,y:g.y,a:g.a+.5,p:1,t:-.12,u:0,h:new Map(),E:g.E,gh:1,ec:1,m:.2+.08*v.kecho});}}}}
  w.gr=w.gr.filter(g=>g.p<9);
  /* ---- de grote figuur ---- */
  if(!w.fg&&full&&!w.gr.some(g=>!g.gh)){const b=best(r,S*1.05,e=>(e.T.boss?9:0)+around(r,e.x,e.y,16,9,()=>false).length);if(b){const l=[0,...(v.kspir?[3]:[]),1,...(v.karr?[2]:[])],k=v.karr&&b.T.boss&&w.lk!==2?2:l[w.sq++%l.length];w.lk=k;w.fg={k,p:0,t:0,a:k===0?b.a-1.1:k===1?w.ro:b.a,u:0,E:edges(k),h:new Map(),h2:new Map(),on:0};for(const q of w.sr){q.x0=q.x;q.y0=q.y;}}}
  const F=w.fg;if(F){F.t+=dt*sp;
    if(F.p===0){w.sr.forEach((q,i)=>{const k=ease(Math.max(0,Math.min(1,(F.t-i*GO)/FLY))),[X,Y]=pose(F.k,i,0,F.a);q.x=q.x0+(X-q.x0)*k;q.y=q.y0+(Y-q.y0)*k;if(k===1&&F.on===i){F.on++;click(q,1,1.5);}});if(F.t>=FLY+GO*N+.12){F.p=2;F.on=N;}}
    else if(F.p===2){const n=Math.max(1,Math.ceil(dt/.02)),m=[2.4,2.7,2.6+.5*(v.karr||0),1.7+.3*(v.kspir||0)][F.k]*PW;
      for(let j=0;j<n;j++){F.u=Math.min(1,F.u+dt*sp/n/TA[F.k]);const P=w.sr.map((q,i)=>pose(F.k,i,F.u,F.a));cutBy(P,F.E,F.h,t0+j*.02,.45,m,F.k===2?2:1,LW+.6);
        if(v.ktwin){F.P2=P.map(([x,y])=>F.k===1?[x*.62,y*.62]:F.k===3?[-y,x]:[-x,-y]);if(F.k===3)F.P2=P.map(([x,y])=>[x*.6,-y*.6]);cutBy(F.P2,F.E,F.h2,t0+j*.02,.45,m*(.25+.1*v.ktwin),0);}}
      w.sr.forEach((q,i)=>{[q.x,q.y]=pose(F.k,i,F.u,F.a);});
      if(v.kpull)for(const e of r.e){if(!open(e)||far(e)||e.d>S*1.15)continue;let b=null,q=196;for(const o of w.sr){const d=(o.x-e.x)**2+(o.y-e.y)**2;if(d<q){q=d;b=o;}}if(b&&q>9)drag(e,b.x,b.y,Math.min(.5,(5+3*v.kpull)*dt/Math.sqrt(q)));}
      if(v.kghost)every(r,w,'gc',.75,dt,()=>{const b=spot();if(b)loose(b,.25+.1*v.kghost);});
      if(F.u>=1){F.p=3;F.t=0;F.P2=null;w.big++;ev.end=1;fx({k:'cwave',x:0,y:0,r:S,l:.8,cap:2});const keep=Math.min(N-3,v.kstay||0);w.sr.forEach((q,i)=>{q.c=0;fx({k:'cnova',x:q.x,y:q.y,r:7,l:.5,cap:16});area(r,q.x,q.y,7,e=>blow(e,(.6+.3*(v.kburst||0))*PW));});for(let i=0;i<keep;i++)w.sr[Math.floor(i*N/keep)].c=1;land(r,w,w.sr[0].x,w.sr[0].y,8);
        if(v.krain)for(let i=0;i<4+2*v.krain;i++){const e=rndE(r,S*1.1);if(e){fall(e,(.5+.15*v.krain)*PW);w.fs[w.fs.length-1].t=-.09*i;}}
        if(v.kward&&w.big%Math.max(1,4-Math.floor(v.kward/2))===0&&(r.block||0)<3){r.block=(r.block||0)+1;w.shd=1;}}}
    else if(F.t>=.45){w.fg=null;w.cd=.1;}}
  w.sr.forEach((q,i)=>{if(q.r>0)q.r-=dt;if(q.cf>0)q.cf-=dt;if(!q.g&&!(F&&F.p<3)){const [X,Y]=home(i),k=Math.min(1,dt*6*sp);q.x+=(X-q.x)*k;q.y+=(Y-q.y)*k;}});
  /* ---- wat er losraakt ---- */
  for(const q of w.wv){q.t+=dt;const d=q.t*34,x=q.nx*d,y=q.ny*d;cutBy([[q.x+x,q.y+y],[q.X+x,q.Y+y]],[[0,1]],q.h,t0,9,(.35+.15*v.kwave)*SM,1,1.4+34*dt*.5);}w.wv=w.wv.filter(q=>q.t<.65);
  for(const q of w.fs){const o=q.t;q.t+=dt/.38;if(open(q.e)&&q.t<.85){q.X=q.e.x;q.Y=q.e.y;}if(o<1&&q.t>=1){fx({k:'cnova',x:q.X,y:q.Y,r:5.5,l:.42,cap:16});area(r,q.X,q.Y,5.5,e=>blow(e,q.m));}}w.fs=w.fs.filter(q=>q.t<1);
  if(v.kzod){const Z0=w.zo;if(Z0){Z0.t+=dt*sp;if(Z0.t>.8){Z0.a+=.75*dt*sp;const P=[];for(let i=0;i<12;i++){const a=Z0.a+i*TAU/12;P.push([Math.cos(a)*S*.98,Math.sin(a)*S*.98]);}cutBy(P,Z0.E,Z0.h,t0,.5,(.7+.22*v.kzod)*PW,1);}
      if(Z0.t>4){w.zo=null;fx({k:'cwave',x:0,y:0,r:S*1.1,l:.9,cap:2});for(const e of r.e.slice())if(open(e)&&e.d<S*1.1)blow(e,(1.5+.5*v.kzod)*PW);}}
    else every(r,w,'zc',34-2.4*v.kzod,dt,()=>{const E=[];for(let i=0;i<12;i++)E.push([i,(i+1)%12],[i,(i+5)%12]);w.zo={t:0,a:w.ro,E,h:new Map()};});}else w.zo=null;
},

/* IRONWOOD: w.rt = de wortels {h = hoek aan de toren, x, y = punt, st: 0 zoekt, 1 houdt vast, 2 zwiept, e, t}. w.sh = splinters in de lucht.
   e.spl = splinters die in een vijand vastzitten; een wortel knijpt ze eruit en dan vliegen ze alle kanten op.
   w.qz, w.bu = wat er deze stap geknepen en gebarsten is, voor de combines. w.rg = jaarringen */
ironwood(r,w,v,dt){
  const S=r.s.range,t=r.t,H=w.rt,big=w.wt>0,nr=v.N+(big?2:0),fast=(1+(v.spring?.04*v.spring:0));w.qz=[];w.bu=[];if(big)w.wt-=dt;
  while(H.length<nr)H.push({x:0,y:0,st:0,e:null,t:0,cd:0,h:-TAU/4+(H.length+.5)*TAU/nr});if(H.length>nr)H.length=nr;H.forEach((q,i)=>{q.h+=near(-TAU/4+(i+.5)*TAU/nr,q.h)*Math.min(1,dt*2);});
  w.rg=Math.min(10,Math.floor(w.kl/20));const D=v.D*(1+(v.annual?.01+.012*v.annual:0)*w.rg);
  const ht=(e,m)=>{if(hit(r,e,D*m))w.kl++;},stick=(e,n)=>{if(!e.dead)e.spl=Math.min(6,(e.spl||0)+n);};
  const burst=(e,m)=>{const n=e.spl||0;if(!n)return;e.spl=0;const R=v.S*.6+2.5+n*.8,x=e.x,y=e.y;w.bu.push({x,y,n,R,e});fx({k:'spray',x,y,r:R,l:.45,cap:10,s:G.rnd()*TAU,n:6+n});area(r,x,y,R,o=>{ht(o,.3*n*m);if(o!==e&&v.lodge&&G.rnd()<.1*v.lodge)stick(o,1);});land(r,w,x,y,R);
    if(v.briar){if(w.br.length>=12)w.br.shift();w.br.push({x,y,t:4,l:4,s:G.rnd()*TAU,r:6});}
    if(v.bark&&++w.kb>=24-2*v.bark){w.kb=0;if((r.block||0)<3){r.block=(r.block||0)+1;w.shd=1;}}};
  const mine=(q,o)=>H.some(p=>p!==q&&p.e===o&&!(v.strangle&&o.T.boss)),wide=o=>v.strangle&&o.T.boss?2.7:1.5;
  for(const q of H){if(q.cd>0)q.cd-=dt;
    if(q.st===1){const e=q.e;q.t-=dt;if(e&&open(e)){if(!far(e))at(e,q.ga,q.gd);q.x=e.x;q.y=e.y;if((q.k-=dt*fast)<=0){q.k=.4;q.sq=.2;let m=.8*(1+.2*(v.crush||0));if(v.strangle){let n=0;for(const p of H)if(p.st===1&&p.e===e)n++;m*=1+.1*v.strangle*(n-1);}w.qz.push(q);if(v.sapheal)r.hp=Math.min(r.s.hp,r.hp+r.s.hp*.0005*v.sapheal);ht(e,m);if(!e.dead&&e.spl>=3)burst(e,1);}}
      if(q.sq>0)q.sq-=dt;if(!e||!open(e)||q.t<=0){if(e&&e.dead)burst(e,1);q.st=2;q.t=.45;q.a0=Math.atan2(q.y,q.x);q.d0=Math.max(16,Math.hypot(q.x,q.y));q.w=G.rnd()<.5?-1:1;q.hs=new Set();q.c=v.swing&&e&&open(e)&&!far(e)?e:null;q.e=null;}continue;}
    if(q.st===2){q.t-=dt;const u=1-Math.max(0,q.t)/.45,a=q.a0+q.w*(u<.3?-u*1.2:-.36+(u-.3)*2.2);q.x=Math.cos(a)*q.d0;q.y=Math.sin(a)*q.d0;if(q.c&&open(q.c))at(q.c,a,q.d0);
      if(u>.3)onLine(r,q.x*.45,q.y*.45,q.x,q.y,2.5,e=>{if(e===q.c||q.hs.has(e.id))return;q.hs.add(e.id);push(e,4);if(v.snare)slow(r,e,1+.3*v.snare);ht(e,1.1);});
      if(q.t<=0){q.st=0;q.cd=.35/fast;if(q.c&&open(q.c)){fx({k:'spray',x:q.x,y:q.y,r:8,l:.4,cap:10,s:G.rnd()*TAU,n:8});area(r,q.x,q.y,8,e=>ht(e,.5+.22*v.swing));}q.c=null;}continue;}
    /* zoeken: liefst dichtbij de eigen kant, met splinters erin, en niet een die al vastzit */
    let e=q.e;if(!e||!open(e)||e.d>S||q.rt<t||mine(q,e)){q.rt=t+1;e=q.e=q.cd>0?null:best(r,S*.92,o=>mine(q,o)||Math.abs(near(o.a,q.h))>wide(o)?-1e300:(o.spl||0)*6+(o.T.boss?25:0)-(o.k==='swarm'?40:0)-Math.abs(near(o.a,q.h))*22-o.d*.4);if(e&&(mine(q,e)||Math.abs(near(e.a,q.h))>wide(e)))e=q.e=null;}
    const L=S*.46+3*Math.sin(t*1.3+q.h*2),b=q.h+.25*Math.sin(t*.9+q.h),X=e?e.x:Math.cos(b)*L,Y=e?e.y:Math.sin(b)*L,dx=X-q.x,dy=Y-q.y,d=Math.hypot(dx,dy),m=Math.min(d,(e?v.V*fast:26)*dt);if(d>0){q.x+=dx/d*m;q.y+=dy/d*m;}
    if(e&&d-m<1.5+e.sz*.3){q.st=1;q.t=2.4;q.k=.25;q.ga=e.a;q.gd=e.d;q.sq=0;}}
  /* doornen: alles wat een wortel raakt */
  if(v.thorny&&(w.tk=(w.tk||0)-dt)<=0){w.tk=.4;const s=new Set();for(const q of H)for(const p of WP.vine(q,t,6))area(r,p[0],p[1],3,e=>s.add(e));for(const e of s){if(v.snare)slow(r,e,.6+.1*v.snare);ht(e,.06+.03*v.thorny);}}
  /* een salvo uit de kroon: elke splinter kiest zijn eigen vijand */
  const shot=(x,y,e,m)=>{if(w.sh.length<70)w.sh.push({x,y,a:Math.atan2(e.y-y,e.x-x),e,m});};
  every(r,w,'cd',v.R/fast/(big?2:1),dt,()=>{const l=r.e.filter(e=>open(e)&&e.d<=S);w.pu=.25;for(let i=0;i<v.S&&l.length;i++){const e=l[Math.floor(G.rnd()*l.length)],b=e.a+(G.rnd()-.5)*.9;shot(Math.cos(b)*11,Math.sin(b)*11,e,1);}
    if(v.spear&&++w.vn%6===0){const e=nearest(r,S);if(e){const X=e.c*S*1.15,Y=e.s*S*1.15;fx({k:'ispear',x:X,y:Y,a:e.a,l:.45,cap:4});onLine(r,e.c*8,e.s*8,X,Y,3,o=>{stick(o,1);ht(o,2+.6*v.spear);});}}});
  if(w.pu>0)w.pu-=dt;
  for(const q of w.sh){if(q.e&&open(q.e))q.a=Math.atan2(q.e.y-q.y,q.e.x-q.x);const X=q.x+Math.cos(q.a)*68*dt,Y=q.y+Math.sin(q.a)*68*dt;let c=null;onLine(r,q.x,q.y,X,Y,.8,e=>{if(!c&&e!==q.o)c=e;});q.x=X;q.y=Y;if(c){const n=c.spl||0;stick(c,1);c.sa=q.a;ht(c,q.m*(1+(v.barb?.03+.02*v.barb:0)*n));if(v.pierc&&!q.o&&G.rnd()<.15*v.pierc){q.o=c;q.e=null;}else q.z=1;}else if(Math.hypot(X,Y)>S*1.15)q.z=1;}
  w.sh=w.sh.filter(q=>!q.z);
  /* gereedschap van de tree */
  if(v.sapling){every(r,w,'pc',8,dt,()=>{if(w.sp.length>=v.sapling)return;let a=0,n=-1;for(let i=0;i<8;i++){const b=G.rnd()*TAU,m=Math.min(9,...w.sp.map(o=>Math.abs(near(o.a,b))));if(m>n){n=m;a=b;}}w.sp.push({a,x:Math.cos(a)*S*.5,y:Math.sin(a)*S*.5,g:0,k:1,t:24,rk:1});});
    for(const q of w.sp){q.t-=dt;q.g=Math.min(1,q.g+dt/1.4);if(q.g<1)continue;if((q.k-=dt*fast)<=0){q.k=1.3;for(const e of around(r,q.x,q.y,40,2,()=>false))shot(q.x,q.y,e,.4);}
      if(v.wildw){if(q.e&&(!open(q.e)||Math.hypot(q.e.x-q.x,q.e.y-q.y)>18))q.e=null;if((q.rk-=dt)<=0){q.rk=.5;if(!q.e)q.e=around(r,q.x,q.y,17,1,()=>false)[0]||null;if(q.e){slow(r,q.e,.8);ht(q.e,.2+.08*v.wildw);}}}else q.e=null;}w.sp=w.sp.filter(q=>q.t>0);}
  const thick=q=>best(r,S,e=>around(r,e.x,e.y,q,14,()=>false).length+(e.T.boss?4:0)-e.d*.01);
  if(v.cone)every(r,w,'cc',5,dt,()=>{const e=thick(12);if(e)w.cn.push({x:e.c*9,y:e.s*9,X:e.x,Y:e.y,t:0});});for(const q of w.cn){q.t+=dt/.6;if(q.t>=1){fx({k:'spray',x:q.X,y:q.Y,r:10,l:.5,cap:10,s:G.rnd()*TAU,n:14});area(r,q.X,q.Y,10,e=>{stick(e,2);ht(e,.6+.25*v.cone);});}}w.cn=w.cn.filter(q=>q.t<1);
  if(v.taproot)every(r,w,'tc',14-v.taproot,dt,()=>{const e=thick(13);if(e)w.tp.push({x:e.x,y:e.y,t:0,s:G.rnd()*TAU});});for(const q of w.tp){q.t+=dt;if(q.t>.4&&!q.b){q.b=1;area(r,q.x,q.y,12,e=>{freeze(r,e,.8);ht(e,1.6+.55*v.taproot);});}}w.tp=w.tp.filter(q=>q.t<1.5);
  if(v.leaffall)every(r,w,'lc',7,dt,()=>{const e=thick(20);if(e)w.lf.push({a:e.a,d:12,h:new Set(),s:G.rnd()*9});});for(const q of w.lf){q.d+=46*dt;for(const e of r.e)if(open(e)&&Math.abs(e.d-q.d)<4&&Math.abs(near(e.a,q.a))<.65&&!q.h.has(e.id)){q.h.add(e.id);slow(r,e,1);ht(e,.5+.2*v.leaffall);}}w.lf=w.lf.filter(q=>q.d<S*1.15);
  if(v.hedge){every(r,w,'hc',20,dt,()=>{w.hg=w.hl=2+.6*v.hedge;});if(w.hg>0){w.hg-=dt;const R=S*.52,g=(w.hk=(w.hk||0)-dt)<=0;if(g)w.hk=.5;for(const e of r.e.slice())if(open(e)&&Math.abs(e.d-R)<3.2){if(!far(e)&&!(e.fz>0))at(e,e.a,e.d+e.sp*dt*.95);if(g)ht(e,.12+.04*v.hedge);}}}
  if(v.briar){for(const q of w.br)q.t-=dt;w.br=w.br.filter(q=>q.t>0);if((w.bk=(w.bk||0)-dt)<=0){w.bk=.5;const s=new Set();for(const q of w.br)area(r,q.x,q.y,q.r,e=>s.add(e));for(const e of s){slow(r,e,.7);ht(e,.05+.025*v.briar);}}}
  if(v.world&&!big)every(r,w,'wc',30-2*v.world,dt,()=>{w.wt=6;fx({k:'ibloom',x:0,y:0,l:.8,cap:2});});
},
/* HYDRA: w.hd = de koppen. De eerste kruipt met zijn hele lijf (schakels) over het veld, de andere zitten met een nek aan dat lijf vast.
   Een kop: {x, y, a, m = deel van de schade, e = prooi, cd}. w.n = schakels, w.B = plek van elke schakel [x, y, ...], w.yg = jongen */
hydra(r,w,v,dt){
  const S=r.s.range,GAP=3.6,t=r.t,H=w.hd,mx=v.N;
  if(!H.length)H.push({x:0,y:-S*.4,a:0,m:1,cd:0,P:[]});
  w.n=Math.max(w.n,4);w.pw=1+(.02+(v.scale?.004+.006*v.scale:0))*w.n;
  const nh=1+(v.head2?1:0)+(v.head3?1:0),ex=w.xh||[];
  w.eat=e=>{w.k++;w.kl++;if(v.hunger){w.ht=3;w.hs=Math.min(10,(w.hs||0)+1);}if(w.k>=3){w.k=0;if(w.n<mx)w.n++;}
    if(v.brood&&++w.kb>=14-v.brood&&w.yg.length<2+v.brood){w.kb=0;w.yg.push({x:e.x,y:e.y,a:G.rnd()*TAU,P:[],t:9,cd:0});}
    if(v.many&&ex.length<4&&G.rnd()<.04*v.many)ex.push({x:e.x,y:e.y,a:0,m:.35,cd:0,t:7,at:2+ex.length});
    if(v.hide&&++w.kh>=30-3*v.hide){w.kh=0;if((r.block||0)<3){r.block=(r.block||0)+1;w.shd=1;}}};
  if(w.ht>0&&(w.ht-=dt)<=0)w.hs=0;const fast=1+(v.hunger?.012*v.hunger*(w.hs||0):0);
  const R=v.S*(1+.05*(v.gorge||0));
  const bite=(q,e,m)=>{q.cd=v.R/fast;q.bt=.22;const prey=e.prey>t?1.6:1;let d=v.D*m*w.pw*prey*(1+.05*(v.gorge||0));if(v.frenzy){let n=0;for(const o of H)if(o!==q&&o.e===e)n++;d*=1+.08*v.frenzy*n;}if(v.wrap&&e.T.boss)d*=1+.2*v.wrap;
    fx({k:'snap',x:e.x,y:e.y,a:q.a,r:R,l:.3,cap:16});e.bit=t+3;
    if(v.swal&&!far(e)&&e.hp<e.max*(.08+.04*v.swal)){G.hurt(r,e,e.hp*1.01,'weapon',0);if(e.dead)w.eat(e);else hit(r,e,d);}else if(hit(r,e,d))w.eat(e);
    if(v.fang)for(const o of around(r,e.x,e.y,R+3,5,o=>o===e))if(hit(r,o,d*(.2+.08*v.fang)))w.eat(o);land(r,w,e.x,e.y,R);};
  /* een lijf volgt precies het spoor van zijn kop */
  const body=(q,n)=>{const P=q.P;if(!P.length||(q.x-P[0])**2+(q.y-P[1])**2>.8)P.unshift(q.x,q.y);const B=[];let x=q.x,y=q.y,need=GAP,i=0;while(B.length<n*2&&i<P.length){const X=P[i],Y=P[i+1],l=Math.hypot(X-x,Y-y);if(l>=need){x+=(X-x)*need/l;y+=(Y-y)*need/l;B.push(x,y);need=GAP;}else{need-=l;x=X;y=Y;i+=2;}}if(P.length>n*8+20)P.length=n*8+20;return B;};
  const crawl=(q,V,e)=>{let b;const d0=Math.hypot(q.x,q.y);if(e)b=Math.atan2(e.y-q.y,e.x-q.x)+Math.sin(t*6)*.35;else b=Math.atan2(q.y,q.x)+Math.PI/2+(d0>S*.62?.6:-.4)+Math.sin(t*4)*.4;
    const g=near(b,q.a),k=(e&&Math.hypot(e.x-q.x,e.y-q.y)<12?9:4.2)*dt;q.a+=Math.max(-k,Math.min(k,g));q.x+=Math.cos(q.a)*V*dt;q.y+=Math.sin(q.a)*V*dt;const d=Math.hypot(q.x,q.y);if(d<13){q.x*=13/(d||1);q.y*=13/(d||1);}else if(d>S*1.25){q.x*=S*1.25/d;q.y*=S*1.25/d;}};
  const pick=(x,y,L,not)=>{let b=null,n=1e9;for(const e of r.e){if(!open(e)||e.d>S*1.12||not(e))continue;let d=Math.hypot(e.x-x,e.y-y);if(d>L)continue;d+=e.d*.35;if(e.prey>t)d-=60;if(v.wrap&&e.T.boss)d-=12;if(d<n){n=d;b=e;}}return b;};
  const M=H[0];
  /* de kring: het hele lijf ligt even rond de toren */
  if(v.ouro){if(!(w.ou>0))every(r,w,'oc',20-1.4*v.ouro,dt,()=>{w.ou=4;});if(w.ou>0){w.ou-=dt;const Q=S*.46;const A=Math.atan2(M.y,M.x)+v.V*1.7/Q*dt,d=Math.hypot(M.x,M.y),D2=d+(Q-d)*Math.min(1,4*dt);M.x=Math.cos(A)*D2;M.y=Math.sin(A)*D2;M.a=A+Math.PI/2;w.ot=(w.ot||0)-dt;if(w.ot<=0){w.ot=.4;for(const e of r.e.slice())if(open(e)&&Math.abs(e.d-Q)<4+e.sz*.5){slow(r,e,.8);if(hit(r,e,v.D*w.pw*(.25+.1*v.ouro)))w.eat(e);}}}}
  /* duiken: kop en lijf zijn weg en komen onder de grootste groep omhoog */
  if(v.dig){if(w.dg>0){w.dg-=dt;if(w.dg<=0){const b=best(r,S,e=>around(r,e.x,e.y,13,12,()=>false).length-e.d*.01);if(b){M.x=b.x;M.y=b.y;M.P=[];}fx({k:'burst2',x:M.x,y:M.y,r:13,l:.6,cap:3});patch(r,'crater',M.x,M.y,11,4,0);area(r,M.x,M.y,13,e=>{if(hit(r,e,v.D*w.pw*(1.2+.45*v.dig)))w.eat(e);else push(e,3);});}}else if(!(w.ou>0))every(r,w,'dc',14-v.dig,dt,()=>{w.dg=.7;fx({k:'burst2',x:M.x,y:M.y,r:6,l:.4,cap:3});});}
  if(!(M.e&&open(M.e)&&M.e.d<=S*1.15)||M.rt<t){M.e=pick(M.x,M.y,300,()=>false);M.rt=t+1.5;}
  if(!(w.ou>0)&&!(w.dg>0)){let V=v.V*fast;if(w.lu>0){w.lu-=dt;V*=3.2;area(r,M.x,M.y,5,e=>{if(w.lh.has(e.id))return;w.lh.add(e.id);if(hit(r,e,v.D*w.pw*(.6+.2*v.lunge)))w.eat(e);});}else if(v.lunge&&M.e&&Math.hypot(M.e.x-M.x,M.e.y-M.y)>16)every(r,w,'lc',6-.5*v.lunge,dt,()=>{w.lu=.35;w.lh=new Set();M.a=Math.atan2(M.e.y-M.y,M.e.x-M.x);});crawl(M,V,M.e);}
  const B=w.B=w.dg>0?[]:body(M,w.n);
  /* de andere koppen: elk aan een eigen schakel, tot 26 m ver */
  const sp=[];for(let i=1;i<nh;i++){if(!H[i])H[i]={x:M.x,y:M.y,a:M.a,m:1,cd:.3*i,at:1+i*2};H[i].m=i===1?.3+.1*v.head2:.3+.1*v.head3;sp.push(H[i]);}H.length=nh;
  if(ex.length){for(const q of ex)q.t-=dt;w.xh=ex.filter(q=>q.t>0);}else w.xh=ex;
  const used=new Set([M.e]);
  for(const [i,q] of [...sp,...w.xh].entries()){const j=Math.min(B.length/2-1,q.at)*2,X=j>=0?B[j]:M.x,Y=j>=0?B[j+1]:M.y,L=20+R;q.X=X;q.Y=Y;if(!(q.e&&open(q.e)&&Math.hypot(q.e.x-X,q.e.y-Y)<L+4)){q.e=pick(X,Y,L,e=>!v.frenzy&&used.has(e))||pick(X,Y,L,()=>false);}used.add(q.e);
    const sd=i%2?-1:1,gx=q.e?q.e.x:X+Math.cos(M.a+sd*(.9+.2*i))*(13-2*i%5)+Math.cos(t*2+i)*2,gy=q.e?q.e.y:Y+Math.sin(M.a+sd*(.9+.2*i))*(13-2*i%5)+Math.sin(t*2+i)*2,dx=gx-q.x,dy=gy-q.y,l=Math.hypot(dx,dy),m=Math.min(l,v.V*1.6*fast*dt);if(l>.1){q.x+=dx/l*m;q.y+=dy/l*m;if(l>1.5)q.a+=near(Math.atan2(dy,dx),q.a)*Math.min(1,dt*10);}const D3=Math.hypot(q.x-X,q.y-Y);if(D3>L+6){q.x=X+(q.x-X)*(L+6)/D3;q.y=Y+(q.y-Y)*(L+6)/D3;}}
  if(!(w.dg>0))for(const q of [M,...sp,...w.xh]){q.cd-=dt;if(q.bt>0)q.bt-=dt;if(q.cd<=0){let e=q.e&&open(q.e)&&Math.hypot(q.e.x-q.x,q.e.y-q.y)<R+q.e.sz*.5?q.e:around(r,q.x,q.y,R+1,1,()=>false)[0];if(e)bite(q,e,q.m);}}
  /* het lijf zelf */
  if(v.coil&&(w.ct=(w.ct||0)-dt)<=0){w.ct=.5;const s=new Set();for(let i=0;i<B.length;i+=2)area(r,B[i],B[i+1],2.4,e=>s.add(e));for(const e of s){slow(r,e,.7);if(hit(r,e,v.D*w.pw*(.08+.035*v.coil)))w.eat(e);}}
  if(v.tail&&B.length>6)every(r,w,'tc',5,dt,()=>{const x=B[B.length-2],y=B[B.length-1];let n=0;area(r,x,y,11,e=>{n=1;push(e,2+v.tail);if(hit(r,e,v.D*w.pw*(.5+.2*v.tail)))w.eat(e);});if(n){fx({k:'whip',x,y,a:Math.atan2(y-B[B.length-3],x-B[B.length-4]),r:11,l:.35,cap:3});}else w.tc=.3;});
  if(v.shed)every(r,w,'sc',11-v.shed,dt,()=>{if(B.length>6)w.sk.push({B:B.slice(),t:5+.5*v.shed,l:5+.5*v.shed,k:0});});for(const q of w.sk){q.t-=dt;if((q.k-=dt)<=0){q.k=.5;const s=new Set();for(let i=0;i<q.B.length;i+=2)area(r,q.B[i],q.B[i+1],2.6,e=>s.add(e));for(const e of s){slow(r,e,.8);hit(r,e,v.D*(.1+.04*v.shed));}}}w.sk=w.sk.filter(q=>q.t>0).slice(-2);
  if(v.breath)every(r,w,'bc',7,dt,()=>{const l=[M,...sp];w.br={t:.5,l:[]};for(const q of l){const e=q.e&&open(q.e)?q.e:nearest(r,S);if(!e)continue;const a=Math.atan2(e.y-q.y,e.x-q.x),X=q.x+Math.cos(a)*45,Y=q.y+Math.sin(a)*45;w.br.l.push([q.x,q.y,X,Y]);onLine(r,q.x,q.y,X,Y,3,o=>{if(hit(r,o,v.D*w.pw*q.m*(.5+.2*v.breath)))w.eat(o);});}});if(w.br&&(w.br.t-=dt)<=0)w.br=null;
  if(v.digest)r.hp=Math.min(r.s.hp,r.hp+r.s.hp*.00004*v.digest*w.n*dt);
  /* vervellen: alle schakels schieten los als messen, daarna groeit hij weer aan */
  if(v.molt&&w.kl>=40&&w.n>=mx*.8){w.kl=0;const l=r.e.filter(e=>open(e)&&e.d<=S*1.1);if(l.length)for(let i=0;i<B.length;i+=2){const e=l[(i/2)%l.length];fx({k:'link',x:B[i],y:B[i+1],x2:e.x,y2:e.y,l:.35,cap:30});hit(r,e,v.D*w.pw*(.5+.2*v.molt));}w.n=Math.max(4,Math.round(w.n*.6));}
  /* jongen */
  for(const q of w.yg){q.t-=dt;q.cd-=dt;if(!(q.e&&open(q.e)))q.e=pick(q.x,q.y,70,()=>false);crawl(q,v.V*.9,q.e);q.B=body(q,3);if(q.cd<=0){const e=around(r,q.x,q.y,4,1,()=>false)[0];if(e){q.cd=v.R;q.bt=.2;fx({k:'snap',x:e.x,y:e.y,a:q.a,r:3.4,l:.25,cap:16});if(hit(r,e,v.D*w.pw*.3))w.eat(e);}}}w.yg=w.yg.filter(q=>q.t>0);
},
magnet(r,w,v,dt){
  const S=r.s.range,now=r.t,grow=1+.006*Math.min(60,v.inf||0);
  w.th=w.th||[];w.po=w.po||[];w.st=w.st||[];w.bo=w.bo||[];
  const live=new Set(r.e);let nm=0;const on=[];
  if(w.cu>0)w.cu-=dt;const crun=w.cu>0;
  for(const e of r.e){if(v.omni&&!e.magi&&!e.dead){e.magi=1;pole(e,(w.al=-(w.al||-1)),4+2*v.omni);}if(e.mag>0){e.mag-=dt;nm++;if(open(e))on.push(e);}}
  const omni=(v.omni?1+.012*v.omni*Math.min(25,nm):1)*WP.MAGP;
  const K=1+(v.shrap?Math.ceil(v.shrap/2):0)+(crun?1:0),J=(v.J+2*(v.shrap||0))*(crun?2:1),BJ=J*(1.6+.1*(v.mass||0));
  const boss=e=>v.mass&&e.T.boss;
  /* de klap */
  const clash=(p,deg)=>{const a=p.a,b=p.b,h=far(a)?a:far(b)?b:null,x=h?h.x:(a.x+b.x)/2,y=h?h.y:(a.y+b.y)/2,m=p.m*omni,R=v.S*(p.z||1)*grow,g=p.g||0;
    fx({k:'clash',x,y,r:R,a:Math.atan2(b.y-a.y,b.x-a.x),l:.4,cap:8});let dead=0;
    for(const e of [a,b]){e.pcd=now+.35;if(v.stick){freeze(r,e,.2+.14*v.stick);e.stk=now+.2+.14*v.stick;}
      if(v.lock){e.mag=Math.max(e.mag||0,3);slow(r,e,3);}else if(!(deg.get(e)>1)&&!boss(e))e.mag=0;
      if(hit(r,e,v.D*m*(far(e)?1.4+.3*(v.mass||0):1)))dead++;}
    area(r,x,y,R,e=>{if(e!==a&&e!==b)hit(r,e,v.D*m*.6);});
    /* schokgolf: raakt alles eromheen en geeft een paar vijanden een pool, zodat de klap doorgaat */
    if(v.scrap&&!p.lo){const Q=R*(1.7+.16*v.scrap);if(!(w.wt>now)){w.wt=now+.18;fx({k:'wave',x,y,r:Q,l:.45,cap:4});}let n=Math.ceil(v.scrap/2);
      for(const e of around(r,x,y,Q,12,e=>e===a||e===b)){hit(r,e,v.D*m*(.24+.08*v.scrap));if(n>0&&g<2&&!(e.mag>0)&&!e.dead){n--;pole(e,(w.al=-(w.al||-1)),2.5);e.mgen=g+1;}}}
    if(v.domino&&dead&&g<3){const d=a.dead?a:b,e=around(r,d.x,d.y,J,1,e=>e===a||e===b)[0];if(e){fx({k:'thr',x:d.x,y:d.y,x2:e.x,y2:e.y,p:d.pol,l:.35,cap:16});pole(e,-d.pol,2.5);e.mgen=g+1;hit(r,e,v.D*m*(.4+.1*v.domino));}}
    if(v.flip&&!p.fl&&!p.lo&&open(a)&&open(b)){const dx=a.x-b.x,dy=a.y-b.y,n=Math.hypot(dx,dy)||1;for(const [e,s] of [[a,1],[b,-1]]){drag(e,e.x+dx/n*9*s,e.y+dy/n*9*s,1);e.pol=-e.pol;e.mag=Math.max(e.mag||0,2);e.pcd=now+.2;}w.th.push({a,b,t:-.1,m:p.m*(.25+.1*v.flip),fl:1,g});}
    if(v.wreck&&!p.lo&&!(w.wc>0)&&w.bo.length<2){w.wc=11-v.wreck;w.bo.push({x,y,d:Math.max(S*.35,Math.min(S*.8,Math.hypot(x,y))),q:Math.atan2(y,x),dir:(w.bd=-(w.bd||-1)),t:3.2,x0:x,y0:y});}
    if(v.skin&&!p.lo&&++w.k>=32-3*v.skin){w.k=0;if((r.block||0)<3){r.block=(r.block||0)+1;w.shd=1;}}
    land(r,w,x,y,R);};
  /* draden: oude nakijken, nieuwe leggen (dichtstbijzijnde eerst) */
  const deg=new Map(),has=new Set();
  w.th=w.th.filter(p=>{const {a,b}=p;if(!(live.has(a)&&live.has(b)&&open(a)&&open(b)&&a.mag>0&&b.mag>0&&a.pol!==b.pol))return false;if(Math.hypot(a.x-b.x,a.y-b.y)>(boss(a)||boss(b)?BJ:J)*1.6)return false;deg.set(a,(deg.get(a)||0)+1);deg.set(b,(deg.get(b)||0)+1);has.add(a.id+':'+b.id);has.add(b.id+':'+a.id);return true;});
  if(v.mass)for(const e of on)if(e.T.boss){e.pol=1;e.mag=Math.max(e.mag,.5);}
  w.sc0=(w.sc0||0)-dt;
  if(w.sc0<=0&&on.length>1){w.sc0=.08;const c=[],L=on.length>60?on.slice(0,60):on;
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.pol===b.pol||has.has(a.id+':'+b.id))continue;const R=boss(a)||boss(b)?BJ:J,d=Math.hypot(a.x-b.x,a.y-b.y);if(d<R)c.push([d,a,b]);}
    c.sort((p,q)=>p[0]-q[0]);
    for(const [,a,b] of c){if(w.th.length>=44)break;const na=deg.get(a)||0,nb=deg.get(b)||0;if(na>=(boss(a)?K+2+v.mass:K)||nb>=(boss(b)?K+2+v.mass:K))continue;deg.set(a,na+1);deg.set(b,nb+1);w.th.push({a,b,t:0,m:Math.max(a.pm||1,b.pm||1),lo:a.mlo||b.mlo,z:a.mlo?.8:1,g:Math.max(a.mgen||0,b.mgen||0)});}}
  /* trekken en klappen */
  const tl=w.th;w.th=[];
  for(const p of tl){const {a,b}=p;p.t+=dt;if(!open(a)||!open(b))continue;
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,touch=(a.sz+b.sz)*.5+2;
    if(p.t>.22&&!(a.pcd>now)&&!(b.pcd>now)&&(d<touch||p.t>1.5||a.snap||b.snap)){a.snap=b.snap=0;clash(p,deg);deg.set(a,deg.get(a)-1);deg.set(b,deg.get(b)-1);continue;}
    if(p.t>0&&d>touch*.8){const s=(16+22*Math.min(1,p.t))*(crun?2:1)*dt,fa=far(a),fb=far(b),q=Math.min(1,s*(fa||fb?1.6:1)/d);if(!fa)drag(a,b.x,b.y,q);if(!fb)drag(b,a.x,a.y,q);}
    w.th.push(p);}
  /* een geladen vijand zonder partner: de kern heeft dezelfde pool en gooit hem terug */
  for(const e of on){if(!open(e)||!(e.mag>0)||deg.get(e)>0||boss(e)){e.al=0;continue;}e.al=(e.al||0)+dt;if(e.al>.7&&e.d<=S*1.15){e.al=0;e.mag=0;e.pcd=now+.6;fx({k:'thr',x:0,y:0,x2:e.x,y2:e.y,p:e.pol,l:.3,cap:12});push(e,6);hit(r,e,v.D*(e.pm||1)*omni*(far(e)?1.4+.3*(v.mass||0):1));}}
  /* snijdende en stroperige draden */
  if(v.lines||v.recall){w.lk=(w.lk||0)-dt;if(w.lk<=0){w.lk=.3;const done=new Set();for(const p of w.th){if(p.lo||p.t<.1)continue;const {a,b}=p;onLine(r,a.x,a.y,b.x,b.y,2.5,e=>{if(e===a||e===b||done.has(e))return;done.add(e);if(v.recall){slow(r,e,.3+.12*v.recall);hit(r,e,v.D*(.02+.015*v.recall));}if(v.lines){e.cut=now+.2;hit(r,e,v.D*(.09+.05*v.lines));}});}}}
  /* gelijke polen duwen elkaar weg, van de toren af en in de anderen */
  if(v.triple){w.lr=(w.lr||0)-dt;if(w.lr<=0){w.lr=.2;const L=on.length>50?on.slice(0,50):on;let n=0;for(let i=0;i<L.length&&n<8;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.pol!==b.pol||a.mrp>now||!(a.mag>0&&b.mag>0)||!open(a)||!open(b))continue;const R=(a.sz+b.sz)*.5+5+v.triple;if((a.x-b.x)**2+(a.y-b.y)**2>R*R)continue;n++;a.mrp=b.mrp=now+.9;
      fx({k:'repel',x:(a.x+b.x)/2,y:(a.y+b.y)/2,a:Math.atan2(b.y-a.y,b.x-a.x),p:a.pol,l:.35,cap:14});
      for(const [e,o] of [[a,b],[b,a]]){const X=e.x-o.x,Y=e.y-o.y,q=Math.hypot(X,Y)||1,m=2+.8*v.triple;drag(e,e.x+X/q*m,e.y+Y/q*m,1);push(e,1+.5*v.triple);area(r,e.x,e.y,4,z=>{if(z!==e&&z!==o)hit(r,z,v.D*(.1+.05*v.triple));});hit(r,e,v.D*(.1+.05*v.triple));}break;}}}
  /* vaste polen */
  if(v.post){const mx=1+(v.post>=3)+(v.post>=5);if(w.po.length<mx)every(r,w,'pc',6,dt,()=>{const e=rndE(r,S*.85);if(!e)return;const d=Math.max(26,Math.min(S*.65,e.d*.75)),a=e.a+(G.rnd()-.5)*.7,x=Math.cos(a)*d,y=Math.sin(a)*d;if(!w.po.some(p=>(p.x-x)**2+(p.y-y)**2<900))w.po.push({x,y,p:(w.pp=-(w.pp||-1)),t:16,l:16,k:0,c:0,h:[]});});
    for(const q of w.po){q.t-=dt;q.k-=dt;q.c-=dt;
      if(q.c<=0){q.c=1.2;let n=2;for(const e of around(r,q.x,q.y,J,8,e=>e.mag>0||e.T.boss))if(n-->0)pole(e,-q.p,3);}
      q.h=around(r,q.x,q.y,J,6,e=>!(e.mag>0&&e.pol!==q.p)||!!(e.T.boss));let i=0;
      for(const e of q.h){const d=Math.hypot(e.x-q.x,e.y-q.y);e.al=0;e.mag=Math.max(e.mag,.5);
        if(v.orbit){const z=Math.atan2(e.y-q.y,e.x-q.x)+2.6*dt,R=11+e.sz*.5,k=d>R+4?Math.max(R,d-26*dt):R;drag(e,q.x+Math.cos(z)*k,q.y+Math.sin(z)*k,1);}
        else if(d>5+e.sz*.5)drag(e,q.x,q.y,Math.min(1,(14+3*v.post)*dt/d));i++;}
      if(q.k<=0){q.k=.5;for(const e of q.h){const d=Math.hypot(e.x-q.x,e.y-q.y);if(d<16+e.sz*.5)hit(r,e,v.D*(.07+.025*v.post));if(v.orbit&&d<20)area(r,e.x,e.y,3,o=>{if(!q.h.includes(o))hit(r,o,v.D*(.12+.08*v.orbit));});if(v.orbit&&d<20)hit(r,e,v.D*.03*v.orbit);}}}
    w.po=w.po.filter(q=>q.t>0);}
  /* bolas: een draaiend paar rolt om de toren door alles heen */
  if(w.wc>0)w.wc-=dt;
  for(const q of w.bo){q.t-=dt;q.q+=q.dir*1.5*dt;const u=Math.min(1,(3.2-q.t)*3),X=Math.cos(q.q)*q.d,Y=Math.sin(q.q)*q.d;q.x=q.x0+(X-q.x0)*u;q.y=q.y0+(Y-q.y0)*u;area(r,q.x,q.y,10*grow,e=>{if(e.bh>now)return;e.bh=now+.45;hit(r,e,v.D*(.7+.25*v.wreck));push(e,2.5);});}
  w.bo=w.bo.filter(q=>q.t>0);
  /* de ring van polen */
  if(v.belt){w.bk=(w.bk||0)-dt;w.bt=(w.bt||0)+.3*dt;const R=S*.42,tick=w.bk<=0;if(tick)w.bk=.5;for(const e of r.e.slice())if(open(e)&&Math.abs(e.d-R)<3.5+e.sz*.5){if(!(e.mag>0)&&!(e.pcd>now))pole(e,Math.floor((((e.a-w.bt)%TAU+TAU)%TAU)/(TAU/10))%2?1:-1,3);slow(r,e,.7);if(tick)hit(r,e,v.D*(.06+.03*v.belt));}}
  if(v.repel){if(w.rp>0)w.rp-=dt;every(r,w,'rc',10-.9*v.repel,dt,()=>{const l=r.e.filter(e=>open(e)&&e.d<S*.45);if(!l.length){w.rc=.5;return;}w.rp=.5;for(const e of l){push(e,4+1.6*v.repel);if(v.lock)pole(e,1,3);hit(r,e,v.D*(.3+.1*v.repel));}});}
  /* Big Crunch: het hele veld in één keer geladen */
  if(v.crunch)every(r,w,'gc',19-1.6*v.crunch,dt,()=>{const l=r.e.filter(e=>open(e)&&e.d<=S*1.1).sort((a,b)=>a.a-b.a);w.cu=1.6;w.gp=.8;l.forEach((e,i)=>{if(e.mag>0){e.mag=Math.max(e.mag,3);}else{e.pol=i%2?1:-1;e.mag=3;}e.pcd=0;e.pm=.7+.15*v.crunch;});});if(w.gp>0)w.gp-=dt;
  /* de instorting: een hele groep naar één punt, één bal, en die barst */
  if(v.star){every(r,w,'zc',30-2.4*v.star,dt,()=>{const b=best(r,S,e=>(e.T.boss?1e3:0)+around(r,e.x,e.y,28,24,()=>false).length)||nearest(r,S),d=Math.max(b.d,S*.45),x=Math.cos(b.a)*d,y=Math.sin(b.a)*d;w.st=[{x,y,t:2.4,m:1,n:0,h:[]}];if(v.twins)w.st.push({x:-x,y:-y,t:2.4,m:.4+.12*v.twins,n:0,h:[]});});
    for(const q of w.st){q.t-=dt;q.h=around(r,q.x,q.y,(42+v.J*.2)*grow,24,()=>false);q.n=Math.max(q.n,q.h.length);
      for(const e of q.h){const d=Math.hypot(e.x-q.x,e.y-q.y);if(d>2)drag(e,q.x,q.y,Math.min(1,(q.t<1.2?52:24)*dt/d));e.al=0;e.pcd=now+.3;pole(e,(w.al=-(w.al||-1)),.3);}
      if(q.t<=0){const R=(22+.5*Math.min(20,q.n))*grow*(v.debris?1.25+.05*v.debris:1);fx({k:'burst',x:q.x,y:q.y,r:R,l:.85,cap:3});area(r,q.x,q.y,R,e=>{hit(r,e,v.D*(3+1.2*v.star)*q.m*(1+.04*Math.min(20,q.n))*(1+.06*(v.debris||0)));if(v.debris&&!e.dead){e.pcd=now+.4;e.mag=0;pole(e,(w.al=-(w.al||-1)),4);e.mgen=0;}});}}
    w.st=w.st.filter(q=>q.t>0);}
  /* de puls: N paren krijgen een pool */
  if(w.pu>0)w.pu-=dt;w.cd-=dt;if(w.cd>0)return;const f=nearest(r,S);if(!f){w.cd=0;return;}w.cd+=v.R;w.pu=.4;w.a=f.a;
  const free=e=>!(e.mag>0)&&!(e.pcd>now);
  for(let i=0;i<v.N;i++){const e=r.tgt&&open(r.tgt)&&r.tgt.d<=S&&free(r.tgt)?r.tgt:best(r,S,e=>free(e)?-e.d-(e.k==='swarm'?40:0):-1e9);if(!e||!free(e))break;
    const l=around(r,e.x,e.y,J*.9,10,o=>o===e||!free(o)),o=l[l.length-1];e.pm=1;e.mgen=0;e.mlo=0;pole(e,1,3.5);if(o){o.pm=1;o.mgen=0;o.mlo=0;pole(o,-1,3.5);}}
  if(v.mass){const b=r.e.find(e=>open(e)&&e.T.boss&&e.d<=S*1.1);if(b){let n=1+v.mass;for(const e of around(r,b.x,b.y,BJ,10,e=>e===b||!free(e)))if(n-->0){e.pm=1;e.mgen=0;pole(e,-1,3.5);}}}
},
tesla(r,w,v,dt){
  const S=r.s.range,bolt=(x0,y0,e,m,depth)=>{const seg=[],gen=[],seen=new Set([e.id]),q=[[x0,y0,e,0]],hits=[];let left=Math.round(v.N);const first=e;
    while(q.length){const [x,y,o,g]=q.shift();seg.push(x,y,o.x,o.y);gen.push(g);hits.push([o,g]);const l=around(r,o.x,o.y,v.J,Math.min(left,v.fork?2:1),p=>seen.has(p.id));for(const p of l){seen.add(p.id);left--;q.push([o.x,o.y,p,g+1]);}}
    let top=null;if(v.rod&&hits.length>1&&!depth){for(const [o] of hits)if(!top||o.hp>top.hp)top=o;const z=hits[hits.length-1][0];if(z!==top)seg.push(z.x,z.y,top.x,top.y);fx({k:'tsky',x:top.x,y:top.y,l:.35,cap:8,w:1.4});}
    fx({k:'tesla',p:seg,l:.34,cap:6,s:G.rnd()*99,g:v.loop?gen:null,w:m>1?2.4:1});let k=0;
    for(const [o,g] of hits){zapped(r,o,v);if(hit(r,o,v.D*m*(v.loop?1+.04*v.loop*g:1))){if(v.storm&&depth<3&&k++<2){const n=around(r,o.x,o.y,v.J,1,p=>false)[0];if(n)bolt(o.x,o.y,n,m*(.25+.1*v.storm),depth+1);}}}
    if(top)hit(r,top,v.D*m*(.3+.14*v.rod));if(v.focus&&left>0){const z=hits[hits.length-1][0];fx({k:'tback',x:z.x,y:z.y,x2:first.x,y2:first.y,l:.45,cap:6});for(let i=0;i<left;i++)hit(r,first,v.D*m*.15*v.focus);}};
  if(v.grid){w.gd=(w.gd===undefined?4:w.gd)-dt;if(w.gd<=0){w.gd=20-2*v.grid;if((r.block||0)<3){r.block=(r.block||0)+1;w.shd=1;}}}
  if(v.grid){if((r.block||0)<(w.shb||0)){const R=S*.42;fx({k:'tblast',x:0,y:0,r:R,l:.7,cap:4});area(r,0,0,R,o=>{zapped(r,o,v);hit(r,o,v.D*(.5+.15*v.grid));});}w.shb=r.block||0;}
  if(v.aura){w.au=(w.au||0)-dt;if(w.au<=0){w.au=1;let n=0;area(r,0,0,15,e=>{n=1;slow(r,e,1.2);charge(r,e,2);hit(r,e,v.D*(.2+.08*v.aura));});if(n)w.aut=.4;}if(w.aut>0)w.aut-=dt;}
  if(w.sd>0)w.sd-=dt;if(w.rd&&(w.rd.t-=dt)<=0)w.rd=null;
  const zapAt=(x,y,R,n,m)=>{for(const e of around(r,x,y,R,n,()=>false)){fx({k:'arc',p:[x,y,e.x,e.y],l:.16,cap:16,s:G.rnd()*99});zapped(r,e,v);hit(r,e,v.D*m);}};
  if(v.pylon){const mx=1+(v.pylon>=3)+(v.pylon>=5);if(w.py.length<mx)every(r,w,'pc',8,dt,()=>{const e=rndE(r,S*.8),a=e?e.a+(G.rnd()-.5):G.rnd()*TAU,d=Math.max(20,(e?e.d:40)*.75);w.py.push({x:Math.cos(a)*d,y:Math.sin(a)*d,t:24,l:24,k:0});});
    for(const q of w.py){q.t-=dt;q.k+=dt;if(q.k>=1){q.k=0;zapAt(q.x,q.y,26,2,.4);}}w.py=w.py.filter(q=>q.t>0);}
  if(v.ball){every(r,w,'bc',9-.8*v.ball,dt,()=>{const e=nearest(r,S);w.bl.push({x:0,y:0,a:e.a,t:7,k:0});});for(const b of w.bl){b.t-=dt;b.k+=dt;b.x+=Math.cos(b.a)*11*dt;b.y+=Math.sin(b.a)*11*dt;if(v.magnet)for(const e of around(r,b.x,b.y,22,10,()=>false)){const d=Math.hypot(e.x-b.x,e.y-b.y);if(d>4)drag(e,b.x,b.y,Math.min(1,(1+.8*v.magnet)*2.5*dt/d));}if(b.k>=.35){b.k=0;zapAt(b.x,b.y,24,3,.35);}}w.bl=w.bl.filter(b=>b.t>0);}
  if(v.rail){if(w.ra)w.ra.t-=dt;every(r,w,'rc',11-v.rail,dt,()=>{const e=best(r,S,e=>{let n=0;for(const o of r.e)if(open(o)&&Math.abs(near(o.a,e.a))*o.d<4)n++;return n;}),c=Math.cos(e.a),z=Math.sin(e.a);w.ra={a:e.a,t:.5};onLine(r,0,0,c*116,z*116,4,o=>{zapped(r,o,v);hit(r,o,v.D*2.5);});});}
  if(v.eye){const q=w.ey=w.ey||{a:0,k:0,x:0,y:0};q.a+=.35*dt;const d=S*(.55+.3*Math.sin(q.a*1.7));q.x=Math.cos(q.a)*d;q.y=Math.sin(q.a)*d;q.k-=dt;if(q.k<=0){q.k=.6;const l=around(r,q.x,q.y,20,3,()=>false);for(const e of l){fx({k:'arc',p:[q.x+(G.rnd()-.5)*8,q.y-7,e.x,e.y],l:.24,cap:16,s:G.rnd()*99});zapped(r,e,v);hit(r,e,v.D*(.4+.12*v.eye));}}}
  let fast=1;if(v.superc){let n=(r.chl||[]).length;fast+=.01*v.superc*Math.min(10,n);}
  w.cd-=dt*fast;if(w.cd>0)return;const e=nearest(r,S);if(!e){w.cd=0;return;}w.cd+=v.R;w.n++;w.a=e.a;const m=v.over&&w.n%4===0?1.4+.35*v.over:1;if(v.volt)patch(r,'volt',e.x,e.y,9,4,.1+.06*v.volt);bolt(0,0,e,m,0);
  if(m>1){const R=9+v.over;fx({k:'tblast',x:e.x,y:e.y,r:R,l:.55,cap:8});area(r,e.x,e.y,R,o=>{zapped(r,o,v);hit(r,o,v.D*(.15+.06*v.over));});}
  if(v.god)for(let i=0,k=Math.floor(v.god*.4+G.rnd());i<k;i++){const o=rndE(r,S);if(o)bolt(0,0,o,m,1);}},
inferno(r,w,v,dt){
  let nb=0;for(const e of r.e)if(e.brn>0){nb++;e.brh=(e.brh||0)+dt;}else{e.brh=0;e.brk=0;}
  /* de oven: alles wat brandend sterft stuurt een sintel naar de kern; de hitte maakt de vlam heter, langer en breder */
  const Q=WP.HEAT,top=4;let h0=w.h||0;w.em=w.em||[];
  for(const e of w.lit||[])if(e.dead&&e.brn>0){if(w.em.length<24)w.em.push({x:e.x,y:e.y,t:0});else h0+=Q.gain;}
  for(const q of w.em){q.t+=dt/.7;if(q.t>=1)h0+=Q.gain;}w.em=w.em.filter(q=>q.t<1);
  let boss=0;for(const e of r.e)if(e.brn>0&&!e.dead&&e.T.boss)boss=1;
  w.h=h0=Math.max(0,Math.min(top,h0+dt*(boss*Q.boss+Math.min(20,nb)*Q.feed-(Q.cool[0]+Q.cool[1]*h0)*(nb?1:3)*(1-.08*(v.blue||0)))));
  const D=v.D*(Q.dmg[0]+Q.dmg[1]*h0);w.pow=1+.07*(v.temp||0)*h0/4;
  /* brullen: een tel lang veel langer en breder */
  if(w.bz>0)w.bz-=dt;if(v.oxy)every(r,w,'oc',WP.INF.roar[0]-WP.INF.roar[1]*v.oxy,dt,()=>{w.bz=1.6;w.on=Math.max(w.on,1.6);fx({k:'roar',x:0,y:0,r:r.s.range*.5,l:.6,cap:2});});
  const roar=w.bz>0?1:0,A=Math.min(180,(v.A+(v.oxy?.3*v.oxy*Math.min(20,nb):0))*(Q.wide[0]+Q.wide[1]*h0)*(roar?1.5:1));w.A=A;
  const twin=v.twin&&h0>=1,spin=v.ring&&(v.spin||h0>=3);w.tw=twin?1:0;
  const S=r.s.range,L=S*v.L*(w.lm=(Q.len[0]+Q.len[1]*h0)*(roar?1.45:1)),t=nearest(r,L+4),h=A*Math.PI/360,burn=(e,k)=>{e.brn=v.B;e.brk=Math.max(k||1,e.brk||0);},blow=()=>{for(const e of r.e.slice())if(open(e)&&e.brn>0){fx({k:'fburst',x:e.x,y:e.y,r:10,l:.55,cap:16});hit(r,e,D*2.5);}};
  if(spin){w.a+=1.7*dt;w.on=1;w.up=Math.min(1,w.up+dt*3);}else if(t){const d=near(t.a,w.a);w.a+=Math.max(-3.2*dt,Math.min(3.2*dt,d));}
  if(w.on>0){if(!spin)w.on-=dt;w.up=Math.min(1,w.up+dt*3);
    for(const e of r.e){if(!open(e)||e.d>L*w.up+e.sz*.5)continue;const q=h+Math.min(.6,e.sz*.5/Math.max(4,e.d));if(Math.abs(near(e.a,w.a))<=q)burn(e,1);else if(twin&&Math.abs(near(e.a,w.a+Math.PI))<=q)burn(e,.45+.14*v.twin);}
    if(w.on<=0)w.cd=2.5;
    if(v.scorch&&(w.sk=(w.sk||0)-dt)<=0&&w.up>.6){w.sk=.45;const B=w.a+(twin&&G.rnd()<.5?Math.PI:0)+(G.rnd()-.5)*h*1.5,d=L*(.45+.5*G.rnd());patch(r,'fire',Math.cos(B)*d,Math.sin(B)*d,8,v.hell?4+.5*v.hell:4,.1+.05*v.scorch);}}
  else{w.up=Math.max(0,w.up-dt*3);w.cd-=dt;if(w.cd<=0){if(t&&Math.abs(near(t.a,w.a))<.35){w.on=3;w.up=0;}else w.cd=0;}}
  if(v.back){every(r,w,'bk',11-.8*v.back,dt,()=>{w.bd=.6;});if(w.bd>0&&(w.bd-=dt)<=0)blow();}
  const I=WP.INF;w.tr=w.tr||[];w.lp=w.lp||[];
  /* blauwe kern: een felle straal dwars door de vlam, verder dan de vlam zelf */
  w.core=0;if(v.blue&&w.on>0){w.core=Math.min(L*1.15,S*1.05)*w.up;if((w.ck=(w.ck||0)-dt)<=0){w.ck=.25;for(const s of twin?[0,Math.PI]:[0]){const a=w.a+s;onLine(r,0,0,Math.cos(a)*w.core,Math.sin(a)*w.core,3,e=>{burn(e,1+.15*v.blue);hit(r,e,D*(I.core[0]+I.core[1]*v.blue)*(s?.6:1));});}}}
  /* overspringen: vuur gaat van brandende vijanden naar de buren */
  for(const q of w.lp)q.t+=dt;w.lp=w.lp.filter(q=>q.t<.4);
  if(v.hell&&(w.hk=(w.hk||0)-dt)<=0){w.hk=I.leap[0]-I.leap[1]*v.hell;const l=r.e.filter(e=>open(e)&&e.brn>0);let n=2+v.hell;const used=new Set();
    for(let i=0;i<l.length&&n>0;i++){const a=l[(i+(w.ho=(w.ho||0)+1))%l.length],b=around(r,a.x,a.y,I.leap[2]+v.hell,1,o=>o===a||o.brn>0||used.has(o))[0];if(!b)continue;n--;used.add(b);w.lp.push({x:a.x,y:a.y,X:b.x,Y:b.y,t:0});burn(b);hit(r,b,D*.15);}}
  /* vuursporen: wat brandt laat vuur achter waar het loopt */
  if(v.smoke){for(const q of w.tr)q.t-=dt;w.tr=w.tr.filter(q=>q.t>0);
    for(const e of r.e)if(open(e)&&e.brn>0&&w.tr.length<70){if(e.tx===undefined||(e.x-e.tx)**2+(e.y-e.ty)**2>20){e.tx=e.x;e.ty=e.y;w.tr.push({x:e.x,y:e.y,t:1.2+.3*v.smoke,l:1.2+.3*v.smoke,s:G.rnd()*99});}}
    if((w.tk=(w.tk||0)-dt)<=0){w.tk=.4;const got=new Set();for(const q of w.tr)area(r,q.x,q.y,4,e=>{if(q.l-q.t>.5)got.add(e);});for(const e of got){burn(e);slow(r,e,.7);hit(r,e,D*(I.trail[0]+I.trail[1]*v.smoke));}}}
  /* hittegolf vanaf twee trappen: een ring van hitte rolt over het veld */
  if(v.temp){if(h0>=2&&!w.hw)every(r,w,'hc',I.wave[0]-I.wave[1]*v.temp,dt,()=>{w.hw={d:6,h:new Set()};});const q=w.hw;if(q){q.d+=S*1.5*dt;for(const e of r.e.slice())if(open(e)&&e.d<=q.d&&!q.h.has(e.id)){q.h.add(e.id);burn(e);hit(r,e,D*I.wave[2]*(1+v.temp));}if(q.d>S)w.hw=null;}}
  /* zonnevuur: bij drie trappen stijgt een zon op, vaart naar de dichtste groep en barst over het hele veld */
  if(v.sunfire){if(h0>=2.5&&!w.su)every(r,w,'sc',I.sun,dt,()=>{const b=best(r,S,e=>around(r,e.x,e.y,28,20,()=>false).length)||nearest(r,S);if(b)w.su={X:b.x,Y:b.y,x:0,y:0,t:0,k:0};});const q=w.su;if(q){q.t+=dt/2.4;const u=Math.min(1,q.t),m=u*u*(3-2*u);q.x=q.X*m;q.y=q.Y*m;
      if((q.k-=dt)<=0){q.k=.3;area(r,q.x,q.y,16,e=>{burn(e);hit(r,e,D*I.sunhit);});}
      if(q.t>=1){fx({k:'nova2',x:q.x,y:q.y,r:S*1.1,l:1,cap:3});for(const e of r.e.slice())if(open(e)&&e.d<=S){burn(e);hit(r,e,D*(1.5+.5*v.sunfire));}w.su=null;}}}
  if(v.erupt)every(r,w,'er',10,dt,()=>{w.vn=[];for(let i=0;i<2+v.erupt;i++){const e=rndE(r,S);if(e){w.pl.push({x:e.x,y:e.y,t:-.3-i*.12,d:0});if(v.vein&&w.vn.length<3)w.vn.push({x:e.x,y:e.y,t:5,s:G.rnd()*99});}}});
  for(const q of w.pl){q.t+=dt;if(q.t>0&&!q.d){q.d=1;area(r,q.x,q.y,9,e=>{burn(e);hit(r,e,D*1.6*(q.m||1));});patch(r,'fire',q.x,q.y,9,4,.25);}}w.pl=w.pl.filter(q=>q.t<.7);
  if(w.vn&&w.vn.length){for(const q of w.vn)q.t-=dt;w.vn=w.vn.filter(q=>q.t>0);if((w.vk=(w.vk||0)-dt)<=0){w.vk=.5;for(const q of w.vn)onLine(r,0,0,q.x,q.y,3,e=>{burn(e);hit(r,e,D*.5*(.25+.1*v.vein));});}}
  ticks(r,dt,'brn',e=>{if(!hit(r,e,D*.5*(v.heat?Math.min(1.3+.2*v.heat,1+.2*e.brh):1)*(e.brk||1)))return;if(v.ember)r.ov=Math.max(r.ov||0,Math.min(r.s.hp*.5,(r.ov||0)+r.s.hp*.0015*v.ember));if(v.wild&&e.dead){fx({k:'fburst',x:e.x,y:e.y,r:8+1.5*v.wild,l:.55,cap:14});area(r,e.x,e.y,8+1.5*v.wild,q=>{burn(q);hit(r,q,D*.25);});}});
  w.lit=r.e.filter(e=>!e.dead&&e.brn>0);
  /* vuurwervel: loopt van vijand naar vijand en laat vuur achter */
  if(v.whirl)every(r,w,'wc',12-v.whirl,dt,()=>{const q=r.fl.filter(q=>q.k==='fire'),o=q[Math.floor(G.rnd()*q.length)]||nearest(r,S);w.wh.push({x:o.x,y:o.y,t:6,l:6,k:0,z:1,s:G.rnd()*99});});
  for(const q of w.wh){q.t-=dt;q.k-=dt;const e=around(r,q.x,q.y,70,1,()=>false)[0];if(e){const dx=e.x-q.x,dy=e.y-q.y,l=Math.hypot(dx,dy),m=Math.min(l,17*dt);if(l>.1){q.x+=dx/l*m;q.y+=dy/l*m;}}if(q.k<=0){q.k=.25;area(r,q.x,q.y,8*q.z,e=>{burn(e);if(hit(r,e,D*.32)&&v.gust&&q.z<2){q.z=Math.min(2,q.z*(1.03+.01*v.gust));q.t=Math.min(q.l,q.t+.4);}});if(G.rnd()<.35)patch(r,'fire',q.x,q.y,7*q.z,3,.2);}}w.wh=w.wh.filter(q=>q.t>0);
  /* een kring van vuur op de helft van het bereik */
  if(v.fwall){every(r,w,'fw',20-1.6*v.fwall,dt,()=>{w.wl={t:6,k:0};});if(w.wl){const q=w.wl,R=S*.55;q.t-=dt;if((q.k-=dt)<=0){q.k=.25;for(const e of r.e.slice())if(open(e)&&Math.abs(e.d-R)<3+e.sz*.5){burn(e);slow(r,e,.4);hit(r,e,D*.35);}}if(q.t<=0)w.wl=null;}}
  /* al het vuur is één: alle brandende grond barst tegelijk */
  if(v.flare){if(w.ft>0)w.ft-=dt;every(r,w,'fc',(14-v.flare)*(1-.07*h0),dt,()=>{w.ft=.7;for(const q of r.fl)if(q.k==='fire'){fx({k:'fburst',x:q.x,y:q.y,r:q.r*1.35,l:.6,cap:16});area(r,q.x,q.y,q.r*1.35,e=>{burn(e);hit(r,e,D*1.2);});}});}
  if(w.sf>0)w.sf-=dt*1.4;
  if(v.volcano){w.lb=w.lb||[];every(r,w,'vc',16,dt,()=>{for(let i=0,k=Math.round((4+2*v.volcano)*(.7+.12*h0));i<k;i++){const e=G.rnd()<.6?rndE(r,S):null,a=e?e.a:G.rnd()*TAU,d=e?e.d:S*(.3+.7*G.rnd());w.lb.push({x:Math.cos(a)*d,y:Math.sin(a)*d,t:-i*.08});}});for(const q of w.lb){q.t+=dt/.9;if(q.t>=1){fx({k:'fburst',x:q.x,y:q.y,r:9,l:.55,cap:14});area(r,q.x,q.y,7,e=>{burn(e);hit(r,e,D*1.8);});patch(r,'fire',q.x,q.y,7,4,.2);}}w.lb=w.lb.filter(q=>q.t<1);}},
prism(r,w,v,dt){
  const n=v.N,R=r.s.range;let keep=0;const old=w.b;w.b=old.filter(b=>open(b.e)&&b.e.d<=R+3).slice(0,n);if(v.memo)for(const b of old)if(!w.b.includes(b)){keep=Math.max(keep,b.t*.18*v.memo);if(b.e.dead){w.from=[b.e.x,b.e.y];}}
  if(v.memo)w.keep=keep=Math.max(keep,w.keep||0);
  while(w.b.length<n){const b=best(r,R,e=>w.b.some(q=>q.e===e)?-1e300:WP.PRS.near&&w.b.length%2?-e.d:e.hp);if(!b||w.b.some(q=>q.e===b))break;w.b.push({e:b,t:keep,k:0,s:[]});w.keep=0;if(v.memo&&w.from){const q=Math.max(8,7+v.memo);fx({k:'pflow',x:w.from[0],y:w.from[1],x2:b.x,y2:b.y,r:q,l:.45,cap:6});w.from=null;area(r,b.x,b.y,q,o=>hit(r,o,v.D*.25*v.memo));}if(w.st0>0){fx({k:'pbloom',x:b.x,y:b.y,r:6+w.st0*1.6,l:.6,cap:12});hit(r,b,v.D*w.st0*(1+.8*v.store)/8);w.st0=0;}}
  if(v.store&&!w.b.length)w.st0=Math.min(8,(w.st0||0)+dt);
  const K=WP.PRS;
  const zap=(e,d)=>{if(hit(r,e,d)&&v.melt){fx({k:'pbloom',x:e.x,y:e.y,r:12,l:.55,cap:12});area(r,e.x,e.y,12,o=>hit(r,o,v.D*(.8+.3*v.melt)));return true;}return e.dead;};
  /* wit: een vijand die drie kleuren tegelijk heeft gevangen licht op */
  const flash=e=>{e.rbm=0;e.rbf=r.t+K.cool;fx({k:'pflash',x:e.x,y:e.y,r:v.burst?K.fr+v.burst:Math.max(6,e.sz*1.4),l:.45,cap:14});const d=v.D*K.flash;
    if(v.burst)area(r,e.x,e.y,K.fr+v.burst,o=>{if(o!==e)zap(o,d*(.15+.12*v.burst));});
    if(v.garden)for(const o of around(r,e.x,e.y,28,3,o=>o===e||o.rbf>r.t)){o.rbm=(o.rbm||0)|(1<<(v.garden%8))|(1<<((v.garden+3)%8));o.rbt=r.t;fx({k:'pspill',x:e.x,y:e.y,x2:o.x,y2:o.y,l:.45,cap:12,g:v.garden});zap(o,d*(.1+.07*v.garden));}
    zap(e,d);};
  const tint=(e,c)=>{if(!v.crystal||e.dead||e.rbf>r.t)return;if(!(r.t-e.rbt<K.hold))e.rbm=0;e.rbt=r.t;e.rbm|=1<<c;let m=e.rbm,k=0;while(m){m&=m-1;k++;}if(k>=3)flash(e);};
  const nova=e=>{if(!v.nova||!(w.nv===undefined||w.nv<=0))return;w.nv=1.5;fx({k:'nova',x:e.x,y:e.y,r:26,l:.9,cap:3});area(r,e.x,e.y,26,o=>hit(r,o,v.D*(3+v.nova)));};if(w.nv>0)w.nv-=dt;
  const nc=3+Math.min(5,v.split||0);
  for(const [bi,b] of w.b.entries()){b.t+=dt;b.k+=dt;b.h=Math.min(1,b.t/v.H);const e=b.e;
    /* het brekingspunt glijdt naar het doel, zodat de waaier rustig beweegt */
    const q=w.ap[bi]||(w.ap[bi]={x:e.x,y:e.y,op:K.open[0],s:bi*2}),go=Math.min(1,dt*7);q.x+=(e.x-q.x)*go;q.y+=(e.y-q.y)*go;q.s+=dt*K.speed;
    const want=K.open[0]+(K.open[1]-K.open[0])*b.h*(bi?.7:1);q.op+=Math.max(-dt*.2,Math.min(dt*.6,want-q.op));
    const d0=Math.hypot(q.x,q.y),A=Math.atan2(q.y,q.x)+K.sway*Math.sin(q.s),L=Math.max(R*.5,R*1.12-d0),m=bi?Math.min(nc,3+(nc>5)):nc;
    b.fan=[];for(let i=0;i<m;i++){const a=A+q.op*(2*i/(m-1)-1),c=Math.round(i*7/(m-1));b.fan.push([q.x,q.y,q.x+Math.cos(a)*L,q.y+Math.sin(a)*L,c]);}
    if(b.k<.25)continue;b.k-=.25;const d=v.D*.25*(K.dmg||1)*(1+(v.F-1)*b.h)*(v.lens&&b===w.b[0]?1+(.5+.14*v.lens)*(n-w.b.length+(n===1?.4:0)):1);if(v.glass&&G.rnd()<.5)patch(r,'fire',e.x,e.y,7,3,.15+.08*v.glass).lt=1;
    const seen=new Map(),wd=K.wide*(1+.14*(v.pierce||0));
    for(const [x,y,X,Y,c] of b.fan)onLine(r,x,y,X,Y,wd,o=>{if(o===e)return;const l=seen.get(o);l?l.push(c):seen.set(o,[c]);});
    b.s=[];b.s2=[];let sp=0;
    for(const [o,cs] of seen){const c=cs[0],warm=c<3,cold=c===4||c===5;zap(o,d*(K.ray+.05*(v.pierce||0))*(v.hue&&warm?1+.08*v.hue:1));if(v.hue&&cold&&!o.dead)slow(r,o,.6);if(v.hue){if(warm)o.pwm=r.t+.35;else if(cold)o.pcl=r.t+.35;}for(const k of cs)tint(o,k);
      if(v.spect&&sp<4&&!o.dead){const near2=around(r,o.x,o.y,20,2,p=>p===e||seen.has(p));if(near2.length)sp++;for(const p of near2){b.s2.push([o,p,(c+3)%8]);zap(p,d*(.07+.06*v.spect));tint(p,(c+3)%8);}}}
    if(v.sun&&b.h>=1){const k=1+.08*v.sun;onLine(r,0,0,Math.cos(e.a)*(R+3),Math.sin(e.a)*(R+3),5,o=>{if(o!==e&&zap(o,d*k))nova(o);});if(zap(e,d*k))nova(e);continue;}
    zap(e,d);}
  w.ap.length=Math.max(w.b.length,Math.min(w.ap.length,n));w.pln=v.lens&&w.b.length?n-w.b.length+(n===1?1:0):0;
  if(v.mirror){if(w.pmf>0)w.pmf-=dt;if(w.pmk>0)w.pmk-=dt;if(r.sinceHit<dt*1.5&&!(w.pmk>0)){const e=nearest(r,R);if(e){w.pmk=.35;w.pmf=.5;fx({k:'pray',x:0,y:0,x2:e.x,y2:e.y,l:.35,cap:10,w:5});fx({k:'pbloom',x:e.x,y:e.y,r:9,l:.45,cap:12});}}}
  if(v.reson){if(w.rs>0)w.rs-=dt;const b=w.b[0];if(b&&b.h>=1&&(w.rk=(w.rk||0)-dt)<=0){w.rk=4-.4*v.reson;w.rs=.35;fx({k:'pwave',x:0,y:0,r:R,l:.9,cap:2});let k=0;for(const e of r.e.slice())if(k<12&&open(e)&&e.rbm&&r.t-e.rbt<K.hold){k++;flash(e);}}}
  if(v.sweep){const nb=v.disco?3:1,turn=(q,m)=>{q.a+=TAU/1.2/nb*dt;q.t-=dt;for(const e of r.e.slice())if(open(e)&&e.d<=R&&!q.h.has(e.id)){const z=(((e.a-q.s)%TAU+TAU)%TAU)%(TAU/nb);if(z<=q.a-q.s){q.h.add(e.id);if(v.blind){freeze(r,e,.4+.2*v.blind);e.pbl=r.t+.4+.2*v.blind;}zap(e,v.D*(v.disco?2.5+.4*v.disco:2.2)*m);}}};
    if(w.sq){turn(w.sq,1);w.sw=w.sq.t;w.sa=w.sq.a;if(w.sq.t<=0){if(v.after)w.af={s:w.sq.s,w:1};w.sq=null;w.sw=0;}}else every(r,w,'sc',17-1.2*v.sweep,dt,()=>{const a=nearest(r,R).a;w.sq={a,s:a,t:1.2,h:new Set()};});
    if(w.af){const q=w.af;if(!q.h){if((q.w-=dt)<=0){q.a=q.s;q.t=1.2;q.h=new Set();}}else{turn(q,.2+.12*v.after);if(q.t<=0)w.af=null;}}}
  if(v.halo){const H=R*.96;w.hs=w.hs||new Set();for(const e of r.e.slice())if(open(e)&&e.d<=H&&!w.hs.has(e.id)){w.hs.add(e.id);if(e.d>H-8){fx({k:'pbloom',x:e.x,y:e.y,r:8,l:.4,cap:12});zap(e,v.D*(.8+.35*v.halo));}}if(w.hs.size>400)w.hs=new Set(r.e.map(e=>e.id));}},
cryo(r,w,v,dt){
  const R=v.S,S=r.s.range,K=WP.ICE,late=1+.03*(v.inf||0),life=2.5+.6*(v.icy||0)+.3*(v.glacier||0),wide=R*K.wide*(1+.1*(v.icy||0)),need=K.need-.2*(v.snap||0);let nf=0;const cold=[];for(const e of r.e){if(e.dead)continue;if(e.fz>0){nf++;cold.push(e);if(!e.fzs){e.fzs=1;if(v.numb&&e.w0!==undefined&&(e.nb||1)>.5){const k=Math.max(.5/(e.nb||1),1-.02*(1+v.numb));e.nb=(e.nb||1)*k;e.w0*=k;}}}else e.fzs=0;}
  if(v.armor){const b=w.dp===undefined||w.ds!==r.s?r.s.defP:w.dp;w.dp=b;w.ds=r.s;r.s.defP=1-(1-b)*(1-.006*v.armor*Math.min(10,nf));w.nf=Math.min(10,nf);}
  const chill=(e,q)=>{if(e.T.heavy||e.fz>0||e.thw>r.t)return;e.icc=(e.icc||0)+q;if(e.icc>=need){e.icc=0;freeze(r,e,v.F,1);}};
  /* de straal: een kop die over de grond naar de dikste groep loopt, liefst een die nog niet vastzit */
  const n=v.hop?2:1;while(w.bs.length<n)w.bs.push({x:0,y:-8,e:null,q:0,on:0});w.bs.length=n;
  w.rt-=dt;const pick=w.rt<=0;if(pick)w.rt=.6;
  w.bs.forEach((h,i)=>{
    if(pick||!h.e||!open(h.e)||h.e.d>S){const o=w.bs[1-i];let b=null,bn=-1e9;for(const e of r.e){if(!open(e)||e.d>S)continue;let c=0;for(const q of r.e)if(!q.dead&&(q.x-e.x)**2+(q.y-e.y)**2<R*R*1.6)c+=q.fz>0?.25:1;if(e.T.boss||e.T.heavy)c+=2;c-=Math.hypot(e.x-h.x,e.y-h.y)*.03;if(e===h.e)c+=.8;if(o&&o.e&&(o.e.x-e.x)**2+(o.e.y-e.y)**2<R*R*4)c-=6;if(c>bn){bn=c;b=e;}}h.e=b;}
    const e=h.e;if(!e){h.on=Math.max(0,h.on-dt*3);return;}if(h.on<=0){const l=Math.hypot(e.x,e.y)||1;h.x=e.x/l*9;h.y=e.y/l*9;}h.on=Math.min(1,h.on+dt*3);
    const dx=e.x-h.x,dy=e.y-h.y,l=Math.hypot(dx,dy),m=K.move*dt;if(l>m){h.x+=dx/l*m;h.y+=dy/l*m;}else{h.x=e.x;h.y=e.y;}
    let p=null;for(let j=w.tr.length-1;j>=0;j--)if(w.tr[j].i===i){p=w.tr[j];break;}
    if(p&&p.t>life-1.5&&(p.x-h.x)**2+(p.y-h.y)**2<6){p.t=life;}else{w.tr.push({i,x:h.x,y:h.y,t:life,j:p&&(p.x-h.x)**2+(p.y-h.y)**2<200?1:0,px:p?p.x:h.x,py:p?p.y:h.y});if(w.tr.length>K.pts)w.tr.shift();}
  });
  for(const q of w.tr)q.t-=dt;w.tr=w.tr.filter(q=>q.t>0);
  w.k-=dt;if(w.k<=0){w.k+=.25;
    /* het spoor: traag, en na een tijdje vast */
    for(const e of r.e){if(!open(e))continue;let on=0;for(const q of w.tr){const ex=q.x-q.px,ey=q.y-q.py,u=q.j?Math.max(0,Math.min(1,((e.x-q.px)*ex+(e.y-q.py)*ey)/(ex*ex+ey*ey||1))):1,X=(q.j?q.px+ex*u:q.x)-e.x,Y=(q.j?q.py+ey*u:q.y)-e.y,d=wide*(1+.012*(v.glacier||0)*(life-q.t))+e.sz*.5;if(X*X+Y*Y<d*d){on=1;break;}}
      if(on){slow(r,e,.5);chill(e,.25);if(v.slide&&!(e.sld>r.t)){e.sld=r.t+3;const x0=e.x,y0=e.y;push(e,1.5+.7*v.slide);fx({k:'slip',x:x0,y:y0,l:.5,cap:10});}}
      else if(e.icc>0)e.icc=Math.max(0,e.icc-.1);
      if(v.eternal&&e.d<=S)chill(e,.25*(.2+.12*v.eternal));}
    /* de straal zelf */
    w.bs.forEach((h,i)=>{if(!h.e||h.on<.5)return;const m=i?.25+.1*v.hop:1,got=new Set();
      area(r,h.x,h.y,R*.55,e=>{got.add(e);chill(e,.3);hit(r,e,v.D*K.beam*m*late*(far(e)?2.2:1));});
      onLine(r,0,0,h.x,h.y,2,e=>{if(!got.has(e))hit(r,e,v.D*K.line*m*late);});});
    /* ijs springt over naar de buren, en wie vastzit is een muur voor wie erachter loopt */
    for(let i=0;i<cold.length&&i<40;i++){const c=cold[i];if(c.dead||!(c.fz>0))continue;for(const o of r.e){if(o===c||!open(o)||o.fz>0)continue;const dx=o.x-c.x,dy=o.y-c.y,g=(c.sz+o.sz)*.5+K.touch,q=dx*dx+dy*dy;if(q>(g+2)**2)continue;if(q<g*g){chill(o,K.spread);if(o.fz>0)fx({k:'leap',x:c.x,y:c.y,x2:o.x,y2:o.y,l:.45,cap:14});}if(!far(o)&&o.d>c.d&&o.d-c.d<g+2&&Math.abs(near(o.a,c.a))*o.d<g)wall(r,o,.3);}}
  }
  /* de klap: waar de straal staat barst het ijs open, en de scherven vriezen nieuwe vijanden vast */
  w.cd-=dt*(v.heart?1+.012*v.heart*Math.min(12,nf):1);
  if(w.cd<=0){if(w.bs.some(h=>h.e&&h.on>=1)){w.cd+=v.R;w.bs.forEach((h,i)=>{if(!h.e||h.on<1)return;const m=i?.25+.1*v.hop:1,x=h.x,y=h.y;
      const set=[],seen=new Set();area(r,x,y,R,e=>{if(e.fz>0){set.push(e);seen.add(e);}});
      for(let j=0;j<set.length&&set.length<K.group;j++){const c=set[j];for(const o of cold)if(!seen.has(o)&&!o.dead&&o.fz>0&&(o.x-c.x)**2+(o.y-c.y)**2<81){seen.add(o);set.push(o);if(set.length>=K.group)break;}}
      if(set.length>=3){const fresh=[];for(const c of set){if(c.dead)continue;fx({k:'shatter',x:c.x,y:c.y,l:.5,cap:14,s:c.id});hit(r,c,v.D*K.shatter*m*late*(far(c)?2.2:1));if(c.dead)continue;if(!c.T.boss){c.fz=.001;}for(const o of around(r,c.x,c.y,13,2,o=>seen.has(o)||o.fz>0)){seen.add(o);fresh.push(o);}}for(const o of fresh){o.thw=0;freeze(r,o,v.F,1);}}
      fx({k:'ice',x,y,r:R,l:.7});land(r,w,x,y,R);if(v.field)patch(r,'storm',x,y,R,5,.08+.05*v.field);if(v.spikes)w.sp.push({x,y,r:R,t:-.45});
      area(r,x,y,R,e=>{if(!seen.has(e)){e.thw=0;freeze(r,e,v.F,1);}hit(r,e,v.D*K.surge*m*late*(far(e)?2.2:1));});});}else w.cd=0;}
  for(const q of w.sp){const o=q.t;q.t+=dt;if(o<0&&q.t>=0){fx({k:'echo',x:q.x,y:q.y,r:q.r*1.15,l:.7,cap:4});area(r,q.x,q.y,q.r,e=>{chill(e,.9);hit(r,e,v.D*(.3+.12*v.spikes));});}}w.sp=w.sp.filter(q=>q.t<.6);
  if(v.hail)every(r,w,'hc',11,dt,()=>{for(let i=0;i<3+2*v.hail;i++){const e=rndE(r,S);if(e)w.hl.push({x:e.c*Math.max(8,e.d-e.sp*.5),y:e.s*Math.max(8,e.d-e.sp*.5),t:-i*.1});}});
  for(const q of w.hl){q.t+=dt;if(q.t>=.5){fx({k:'shatter',x:q.x,y:q.y,l:.4,cap:12,s:q.x});area(r,q.x,q.y,6,e=>hit(r,e,v.D*.8));}}w.hl=w.hl.filter(q=>q.t<.5);
  if(v.ice){w.i-=dt;if(w.i<=0){const e=best(r,S,q=>q.fz>0?q.hp:-1);if(e&&e.fz>0){w.i=1.9-.2*v.ice;fx({k:'icicle',x:e.x,y:e.y,l:.3,cap:8});hit(r,e,v.D*.8);}else w.i=0;}}
  /* lawine: een front dat van de toren af rolt en alles voor zich uit duwt */
  if(v.aval){every(r,w,'ac',19-1.4*v.aval,dt,()=>{const e=best(r,S,e=>{let n=0;for(const o of r.e)if(open(o)&&Math.abs(near(o.a,e.a))<.5)n++;return n;});w.av={a:e.a,d:6,h:new Set()};if(v.ball)w.bw={a:e.a,d:6,R:5,h:new Set()};});
    const q=w.av;if(q){q.d+=26*dt;for(const e of r.e.slice())if(open(e)&&Math.abs(near(e.a,q.a))<.5&&Math.abs(e.d-q.d)<4+e.sz*.5){if(!far(e))at(e,e.a,Math.min(112,q.d+4));if(!q.h.has(e.id)){q.h.add(e.id);freeze(r,e,.6,1);hit(r,e,v.D*1.2);}}if(q.d>S*.85)w.av=null;}}
  if(w.bw){const q=w.bw;q.d+=20*dt;const x=Math.cos(q.a)*q.d,y=Math.sin(q.a)*q.d;area(r,x,y,q.R,e=>{if(q.h.has(e.id))return;q.h.add(e.id);q.R=Math.min(14,q.R+.6);freeze(r,e,v.F,1);hit(r,e,v.D*(1+.4*v.ball));});if(q.d>112){w.bw=null;}}
  if(v.comet)every(r,w,'cm',24-1.8*v.comet,dt,()=>{const b=best(r,S,e=>{let n=0;for(const o of r.e)if((o.x-e.x)**2+(o.y-e.y)**2<900)n++;return n;});w.co={x:b.x,y:b.y,t:0};});
  if(w.co){w.co.t+=dt;if(w.co.t>=1){const q=w.co;w.co=null;fx({k:'ice',x:q.x,y:q.y,r:30,l:.9});area(r,q.x,q.y,30,e=>{freeze(r,e,v.F,1);hit(r,e,v.D*6);});patch(r,'ice',q.x,q.y,22,8,0);fx({k:'ice',x:0,y:0,r:S,l:1});for(const e of r.e)if(open(e)&&e.d<=S)freeze(r,e,v.F,1);if(v.a3)some(r,()=>true,Math.round(v.a3));}}
  /* standbeelden: houden de rest tegen en barsten */
  if(w.stt&&w.stt.length){for(const q of w.stt){q.t-=dt;area(r,q.x,q.y,5,e=>slow(r,e,.3));if(q.t<=0){fx({k:'shatter',x:q.x,y:q.y,l:.5,cap:12,s:q.x});area(r,q.x,q.y,10,e=>hit(r,e,v.D));}}w.stt=w.stt.filter(q=>q.t>0);}
},
/* gif: lagen stapelen in een vijand tot hij barst; de sporen besmetten anderen, die ook weer kunnen barsten.
   w.so = sporen in de lucht, w.bq = wie er nu barst, w.po = plassen, w.st = sporen op de grond (voor de combines), w.inf = zieke vijanden, e.vl = lagen gif, e.vt = seconden gif */
venom(r,w,v,dt){
  const K=WP.VEN,R=r.s.range,mx=K.cap+(v.potency||0),full=v.conf?17:13;w.o+=dt;w.cap=mx;
  const dose=(e,n)=>{if(e.dead)return;if(!(e.vt>0)){e.vl=0;e.vk=.5;e.vc=G.rnd()*1.5;w.inf.push(e);}e.vl=Math.min(mx,Math.max(e.vl+(n||0),1));e.vt=v.B;if(e.vl>=mx&&!(e.vcd>r.t)){e.vcd=r.t+K.cool;w.bq.push(e);}};
  w.dose=dose;
  const pool=(x,y,q,t)=>{if(!v.splash)return;for(const o of w.po)if((o.x-x)**2+(o.y-y)**2<(o.r*.6)**2){o.t=Math.max(o.t,t);o.g=Math.min(full,Math.max(o.g,q)+(v.spread?.4:0));return;}if(w.po.length>=10)w.po.shift();w.po.push({x,y,r:q*.3,g:q,t,l:t,k:.3,q:1+G.rnd()*2,id:G.rnd()*99});};
  const P0=4.8+.6*(v.splash||1),size=v.S/6,T=6,lob=(x0,y0,e,t,s)=>{if(w.sh.length<40){const d=e.fz>0?0:e.sp*.5,l=Math.max(e.T.stop||8,e.d-d);w.sh.push({x0,y0,x:e.c*l,y:e.s*l,t:t||0,s:s||1});}};
  const rupture=(x,y,q,m)=>{fx({k:'venom',x,y,r:q,l:.6,cap:12});area(r,x,y,q,e=>{dose(e,1);hit(r,e,v.D*m);});};
  const reach=K.reach+8*(v.spread||0);
  /* n sporen vanaf een plek: liefst naar wie al het volst zit, zodat de volgende barst */
  const spores=(x,y,n,from,gen)=>{const l=around(r,x,y,reach,12,q=>q===from||q.vcd>r.t).sort((a,b)=>(b.vt>0?b.vl:0)-(a.vt>0?a.vl:0));for(let i=0;i<n&&i<l.length&&w.so.length<60;i++)w.so.push({x0:x,y0:y,x:l[i].x,y:l[i].y,e:l[i],t:-.04*i,g:gen||0});};
  const stream=(x,y,a,L,sp,seen)=>{if(w.st.length<14)w.st.push({x,y,a,L,sp,seen:seen||new Set(),p:[x,y],g:0,t:2.6,k:.5,id:G.rnd()*99});};
  if(v.symb)w.pow=1+.004*v.symb*Math.min(25,w.inf.length);else w.pow=1;
  w.cd-=dt;if(w.cd<=0){const e=best(r,R,q=>{let n=0;for(const o of r.e)if((o.x-q.x)**2+(o.y-q.y)**2<v.S*v.S*1.4&&!(o.vt>1))n+=o.k==='swarm'?.3:1;return n*22-q.d;});if(e){w.cd+=v.R;w.a=e.a;w.n=1;lob(0,0,e);for(let i=Math.floor((v.more||0)+G.rnd());i>0;i--){const o=rndE(r,R);if(o)lob(0,0,o,-.12*i,.8);}}else w.cd=0;}w.n=Math.max(0,w.n-dt*4);
  for(const q of w.sh){q.t+=dt/.5;if(q.t<1)continue;const S=(v.splash?v.S:K.drop)*q.s;fx({k:'splat',x:q.x,y:q.y,r:S,l:.4,cap:14});area(r,q.x,q.y,S,e=>{dose(e,K.add*q.s);hit(r,e,v.D*.6);});}w.sh=w.sh.filter(q=>q.t<1);
  /* sporen vliegen in een boog en landen in een vijand */
  for(const q of w.so){q.t+=dt/K.flight;const e=q.e;if(open(e)){q.x=e.x;q.y=e.y;}if(q.t<1)continue;
    if(open(e)){dose(e,K.sadd);hit(r,e,v.D*K.shit);if(v.delta&&q.g<1&&G.rnd()<.2*v.delta){fx({k:'vsip',x:q.x,y:q.y,r:8,l:.35,cap:10});spores(q.x,q.y,1,e,q.g+1);}}
    if(w.st.length<14)w.st.push({x:q.x,y:q.y,a:0,L:0,sp:0,h:1,seen:new Set(),p:[q.x0,q.y0,q.x,q.y],g:0,t:.9,k:.5,id:G.rnd()*99});}
  w.so=w.so.filter(q=>q.t<1);
  /* stromen: kruipen over de grond van vijand naar vijand, steeds verder naar achteren */
  for(const q of w.st){if(q.L>0){let b=null,bn=1e9;const hd=Math.hypot(q.x,q.y);for(const e of r.e){if(!open(e)||q.seen.has(e.id))continue;const dx=e.x-q.x,dy=e.y-q.y,d=Math.hypot(dx,dy);if(d>42||e.d<hd-6)continue;const c=d-(e.d-hd)*.35+Math.abs(near(Math.atan2(dy,dx),q.a))*5;if(c<bn){bn=c;b=e;}}
      if(b){const A=Math.atan2(b.y-q.y,b.x-q.x),D=near(A,q.a);q.a+=Math.max(-9*dt,Math.min(9*dt,D));q.idle=0;}else{q.idle=(q.idle||0)+dt;q.a+=near(Math.atan2(q.y,q.x),q.a)*Math.min(1,dt*2);if(q.idle>.35)q.L=0;}
      const m=Math.min(q.L,32*dt),w0=Math.sin(w.o*9+q.id)*.5;q.x+=Math.cos(q.a+w0)*m;q.y+=Math.sin(q.a+w0)*m;q.L-=m;q.g+=m;if(q.g>=3.5){q.g=0;q.p.push(q.x,q.y);}if(Math.hypot(q.x,q.y)>116)q.L=0;
      area(r,q.x,q.y,3.2,e=>{if(q.seen.has(e.id))return;q.seen.add(e.id);dose(e,1);slow(r,e,.8);hit(r,e,v.D*.4);if(v.under)push(e,1+.6*v.under);if(q.sp>0){q.sp--;q.sd=(q.sd||1)*-1;stream(q.x,q.y,q.a+q.sd*.9,q.L*.7,0,q.seen);}});
      if(!(q.L>0)){q.p.push(q.x,q.y);if(v.bloom)w.bm.push({x:q.x,y:q.y,t:1.3});}}
    else q.t-=dt;
    if((q.k-=dt)<=0){q.k=.5;for(let i=0;i+3<q.p.length;i+=2)onLine(r,q.p[i],q.p[i+1],q.p[i+2],q.p[i+3],1.6,e=>{dose(e,0);slow(r,e,.7);});}}
  w.st=w.st.filter(q=>q.L>0||q.t>0);
  for(const q of w.bm){q.t-=dt;if(q.t<=0){rupture(q.x,q.y,11,.8+.3*v.bloom);pool(q.x,q.y,4*size,4);}}w.bm=w.bm.filter(q=>q.t>0);
  /* plassen: groeien, stromen samen, koken over */
  for(const o of w.po){o.t-=dt;if(v.spread)o.g=Math.min(full,o.g+(.3+.15*v.spread)*dt);o.r+=(o.g-o.r)*Math.min(1,dt*5);o.k-=dt;
    if(o.k<=0){o.k=.5;const p=.35*(1+(v.conf?.2*v.conf*Math.min(1,o.r/full):0));area(r,o.x,o.y,o.r,e=>{e.vp=o;dose(e,G.rnd()<.5?1:0);slow(r,e,.8);hit(r,e,v.D*.5*p);});}
    if(v.geyser&&o.r>=6&&(o.q-=dt)<=0){const e=around(r,o.x,o.y,o.r+30,1,q=>(q.x-o.x)**2+(q.y-o.y)**2<o.r*o.r)[0];if(e){o.q=3.6-.3*v.geyser;o.sp=1;fx({k:'gush',x:o.x,y:o.y,r:o.r,l:.7,cap:6});area(r,o.x,o.y,o.r,q=>{dose(q,1);hit(r,q,v.D*(.4+.1*v.geyser));});lob(o.x,o.y,e,0,.8);}else o.q=.3;}if(o.sp>0)o.sp-=dt*2;}
  if(v.conf)for(let i=0;i<w.po.length;i++){const a=w.po[i];if(a.t<=0)continue;for(let j=i+1;j<w.po.length;j++){const b=w.po[j];if(b.t<=0)continue;const d=Math.hypot(a.x-b.x,a.y-b.y);if(d>(a.r+b.r)*.8)continue;const q=a.g*a.g+b.g*b.g,k=b.g*b.g/q;a.x+=(b.x-a.x)*k;a.y+=(b.y-a.y)*k;a.g=Math.min(full,Math.sqrt(q));a.t=Math.max(a.t,b.t)+.5;a.l=Math.max(a.l,a.t);b.t=0;fx({k:'splat',x:b.x,y:b.y,r:b.r,l:.35,cap:14});}}
  w.po=w.po.filter(o=>o.t>0);
  /* zieke vijanden */
  if(v.pandemic){w.pn=w.pn||new Set();for(const e of r.e)if(!w.pn.has(e.id)){w.pn.add(e.id);dose(e,0);e.vl=Math.min(mx,v.pandemic);}if(w.pn.size>400)w.pn=new Set(r.e.map(e=>e.id));}
  const L=w.inf;for(let i=0;i<L.length;i++){const e=L[i];
    if(e.dead){if(e.vt>0){
        /* wie ziek sterft geeft zijn lagen door met sporen; met Rupture barst hij ook */
        spores(e.x,e.y,Math.min(3,Math.ceil(e.vl/2)),e);
        if(v.burst){const n=e.vl;fx({k:'vburst',x:e.x,y:e.y,r:8+v.burst,l:.45,cap:12});area(r,e.x,e.y,8+v.burst,q=>{dose(q,1);hit(r,q,v.D*.3*n);});}
        if(v.shell)fx({k:'vgulp',x:e.x,y:e.y,l:.5,cap:8});
        if(v.shell&&++w.k>=25){w.k=0;if((r.block||0)<3){r.block=(r.block||0)+1;w.shd=1;}}}e.vt=0;continue;}
    e.vt-=dt;if(!(e.vt>0)){e.vl=0;continue;}
    if(e.vmu>0)e.vmu-=dt;
    if((e.vk-=dt)<=0){e.vk=.5;dose(e,K.grow);if(v.contagion)for(const q of around(r,e.x,e.y,8+1.5*v.contagion,12,q=>q===e||q.vt>v.B*.5&&q.vl>=e.vl).sort((a,b)=>b.d-a.d).slice(0,2)){fx({k:'spore',x:e.x,y:e.y,x2:q.x,y2:q.y,l:.3,cap:14});dose(q,1);}hit(r,e,v.D*K.dot*e.vl);}
    if(v.carrier&&(e.vc-=dt)<=0&&e.d<R*1.05){e.vc=2.9-.3*v.carrier;pool(e.x,e.y,3.6*size,4);}}
  if(w.cht>0){w.cht-=dt;if(!(w.cht>0))w.chn=0;}
  for(const e of w.bq.splice(0,K.max)){if(!open(e)||!(e.vt>0))continue;if(v.outbreak){w.chn=Math.min(K.chain,(w.chn||0)+1);w.cht=K.link;}
    const up=v.outbreak?1+(.04+.02*v.outbreak)*(w.chn-1):1,n=Math.floor(e.vl)*up,x=e.x,y=e.y,q=(K.rad+(v.burst||0))*(1+.04*(w.chn||0));
    fx({k:'vburst',x,y,r:q,l:.55,cap:12,n});hit(r,e,v.D*K.burst*n*(e.T.boss?K.boss:1));
    if(v.under)fx({k:'vswirl',x,y,r:q+6,l:.5,cap:6});
    if(v.outbreak){if(w.chn>1&&w.vln)fx({k:'vlink',x:w.vln[0],y:w.vln[1],x2:x,y2:y,l:.6,cap:12,g:w.chn});w.vln=[x,y];
      /* elke zesde schakel: een grote uitbarsting */
      if(w.chn%6===0&&!(w.vbg>r.t)){w.vbg=r.t+2.5;const Q=K.big+2*v.outbreak;fx({k:'vquake',x,y,r:Q,l:.9,cap:3});area(r,x,y,Q,o=>{dose(o,1);hit(r,o,v.D*(.4+.15*v.outbreak));});pool(x,y,P0*size*1.6,T);}}e.vl=1;if(v.mutate&&!e.dead){e.vmu=5;pool(e.x,e.y,3*size,3);}
    area(r,x,y,q,o=>{if(o===e)return;hit(r,o,v.D*K.splash*n);dose(o,1);if(v.under&&!o.T.boss&&!o.T.heavy)drag(o,x,y,Math.min(.8,(1.5+1.2*v.under)/Math.max(2,Math.hypot(o.x-x,o.y-y))));});
    spores(x,y,K.spores+Math.floor((v.burst||0)/2),e);pool(x,y,P0*size*K.pool,T);if(v.bloom)w.bm.push({x,y,t:1.3});}
  {let j=0;for(const e of L)if(e.vt>0&&!e.dead)L[j++]=e;L.length=j;}
  if(v.host){if(!w.ho||!open(w.ho)||!(w.ho.vt>0)){w.ho=null;for(const e of L)if(open(e)&&(!w.ho||e.hp>w.ho.hp))w.ho=e;}if((w.hk=(w.hk||0)-dt)<=0&&w.ho){w.hk=1;const h=w.ho;for(const e of around(r,h.x,h.y,24,8,q=>q===h)){fx({k:'spore',x:h.x,y:h.y,x2:e.x,y2:e.y,l:.35,cap:14});dose(e,.5);hit(r,e,v.D*h.vl*(.3+.1*v.host));}}}else w.ho=null;
  /* de toren groeit mee */
  if(v.roots&&(w.vtk=(w.vtk||0)-dt)<=0){w.vtk=.5;for(const o of w.po.slice(0,8))onLine(r,0,0,o.x,o.y,1.8,e=>{dose(e,.4);hit(r,e,v.D*(.05+.02*v.roots));});}
  if(v.shell){const b=r.block||0;if(b<(w.vshb||0)){fx({k:'vquake',x:0,y:0,r:30+2*v.shell,l:.8,cap:3});area(r,0,0,30+2*v.shell,e=>{dose(e,2);slow(r,e,1);hit(r,e,v.D*(2+v.shell*.5));});}w.vshb=r.block||0;}
  if(v.symb&&w.inf.length&&(w.vsk=(w.vsk||0)-dt)<=0){w.vsk=.9;for(const e of around(r,0,0,34,1+Math.floor(v.symb/2),()=>false)){fx({k:'spore',x:e.x*.22,y:e.y*.22,x2:e.x,y2:e.y,l:.3,cap:14});dose(e,.5);hit(r,e,v.D*(.2+.06*v.symb));}}
  if(v.roots){const n=Math.min(8,w.po.length);if(n&&r.hp<r.s.hp)r.hp=Math.min(r.s.hp,r.hp+r.s.hp*.0005*v.roots*n*dt);}
  if(v.moat&&(w.mk-=dt)<=0){w.mk=.5;area(r,0,0,8+4+.8*v.moat,e=>{dose(e,1);slow(r,e,1);hit(r,e,v.D*.3);});}
  if(v.swamp){if(w.bt>0)w.bt-=dt;if((w.hb-=dt)<=0){if(nearest(r,R)){w.hb=13-v.swamp;w.bt=.7;fx({k:'vbeat',x:0,y:0,r:R,l:.7,cap:2});for(const o of w.po)rupture(o.x,o.y,o.r*1.1,1.2);for(const e of L.slice())if(!e.dead){hit(r,e,v.D*e.vl);dose(e,2);}if(v.a3)some(r,e=>e.vt>0,Math.round(v.a3));}else w.hb=0;}}
  /* vloed: een golf die tot achteraan rolt */
  if(v.flood){every(r,w,'fc',24-2*v.flood,dt,()=>{w.fd={d:8,h:new Set()};});const q=w.fd;if(q){q.d+=30*dt;for(const e of r.e.slice())if(open(e)&&e.d<=q.d&&e.d>q.d-6&&!q.h.has(e.id)){q.h.add(e.id);dose(e,1);slow(r,e,1.5);hit(r,e,v.D*2);}if(q.d>116)w.fd=null;}}},
mortar(r,w,v,dt){
  const K=WP.MRT,S=r.s.range,reach=S*1.33,size=Math.min(34,v.S*K.wide);
  for(const k of ['mn','pt','sn','cr','bw','al','wv','cg','fl','cn','er','sp'])w[k]=w[k]||[];w.sal=w.sal||0;
  const foes=()=>r.e.filter(e=>open(e)&&e.d<=reach);
  /* waar een vijand is als de granaat neerkomt */
  const ahead=(e,t)=>{const d=Math.max(e.T.stop||8,e.d-(e.fz>0?0:e.sp)*t);return {x:e.c*d,y:e.s*d,a:e.a,d};};
  /* het doel: de dikste groep */
  const target=l=>{let b=null,bn=-1e18;const n=Math.min(l.length,24);for(let i=0;i<n;i++){const e=l.length>24?l[Math.floor(G.rnd()*l.length)]:l[i];let c=e.T.boss?6:e.T.heavy?2:1;for(const o of l)if(o!==e&&(o.x-e.x)**2+(o.y-e.y)**2<size*size*4)c+=1;c+=G.rnd()*.5;if(c>bn){bn=c;b=e;}}return b;};
  const strong=l=>l.reduce((b,o)=>!b||(o.T.boss?1e12:0)+o.hp>(b.T.boss?1e12:0)+b.hp?o:b,null);
  const add=(x,y,t,o)=>{if(w.sh.length<110)w.sh.push(Object.assign({x,y,t,m:1,R:1},o));};
  /* een salvo is een patroon: 0 = lijn dwars op hun pad, 1 = ring die dichttrekt, 2 = ster die lijn voor lijn afgaat */
  const salvo=()=>{const l=foes();if(!l.length)return false;const boss=l.find(o=>o.T.boss),close=l.reduce((b,o)=>o.d<(b?b.d:S*.4)?o:b,null),e=w.ans&&l.includes(w.ans)?w.ans:boss&&w.sal%3===0?boss:close&&w.sal%2?close:target(l),c=ahead(e,1),n=Math.max(1,v.N+K.more),gap=size*K.gap*(e.T.boss?K.boss:Math.min(1,.35+l.length/(n*3)));
    const list=[0];if(v.oil)list.push(1);if(v.mstar)list.push(2);const kind=list[w.sal%list.length];w.sal++;
    const u=Math.cos(c.a),q=Math.sin(c.a),P=[],T=[];let line=null;
    if(kind===0)for(let i=0;i<n;i++){const j=i?(i%2?1:-1)*Math.ceil(i/2):0;P.push([c.x-q*j*gap,c.y+u*j*gap]);T.push(-i*.08);}
    else if(kind===1){for(let i=1;i<n;i++){const a=c.a+i*TAU/Math.max(3,n-1),h=gap*(1.5-.6*i/n);P.push([c.x+Math.cos(a)*h,c.y+Math.sin(a)*h]);T.push(-i*.08);}line=P.slice();P.push([c.x,c.y]);T.push(-n*.08);}
    else{const h=gap*2.2,V=[0,1,2,3,4].map(i=>{const a=c.a+i*TAU*2/5;return [c.x+Math.cos(a)*h,c.y+Math.sin(a)*h];}),per=Math.max(2,Math.ceil(n/4));
      for(let s=0;s<5;s++)for(let i=0;i<per;i++){const A=V[s],B=V[(s+1)%5],k=i/per;P.push([A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k]);T.push(-s*.3-i*.05);}line=V.concat([V[0]]);}
    const heavy=kind===2?n/P.length:1;
    P.forEach(([x,y],i)=>add(x,y,T[i],{cx:c.x,cy:c.y,sv:1,m:heavy,R:kind===2?.8:1,odd:i%2}));
    if(kind===1&&v.cage&&w.cg.length<3)w.cg.push({p:line,x:c.x,y:c.y,h:gap*1.5,t:-(1+n*.08),l:.8+.3*v.cage,k:0});
    w.ans=null;
    w.pt.push({k:kind===2?0:kind,p:line||[...P].sort((a,b)=>(a[0]*-q+a[1]*u)-(b[0]*-q+b[1]*u)),c:[c.x,c.y],t:1.1+n*.08+(kind===2?1:0),l:1.1+n*.08+(kind===2?1:0)});
    if(v.wave&&w.wv.length<6)w.wv.push({x:c.x,y:c.y,t:-1,d:.5,R:size*(2+.25*v.wave),m:.1+.08*v.wave,push:2+.6*v.wave,hit:new Set()});
    /* Minefield: een paar granaten gaan niet af en wachten voor hen op de grond */
    if(v.mines)for(let i=Math.ceil(v.mines/2);i>0;i--){const o=l[Math.floor(G.rnd()*l.length)],a=o.a+(G.rnd()-.5)*.5,d=Math.max(14,o.d*(.45+.35*G.rnd()));add(Math.cos(a)*d,Math.sin(a)*d,-.2-i*.1,{dud:1,m:.6+.12*v.mines});}
    if(v.nuke&&w.sal%Math.max(3,9-v.nuke)===0)add(c.x,c.y,-.5,{cx:c.x,cy:c.y,m:2+.5*v.nuke,R:3.2,big:1,gen:0,sv:1});
    return true;};
  /* een baas die een zware aanval opzet krijgt meteen een salvo: de kanonniers antwoorden */
  for(const e of r.e){const c=e.ti&&e.ti.cast;if(c&&c.brk&&!c.mt&&!e.dead&&e.d<=reach){c.mt=1;w.cd=0;w.ans=e;}}
  w.cd-=dt;if(w.cd<=0){if(salvo())w.cd+=v.R*K.reload;else w.cd=0;}
  /* de grote finale: salvo's plus een spiraal van granaten van de rand naar de toren */
  if(v.war){if(w.wr>0){w.wr-=dt;if((w.wq=(w.wq||0)-dt)<=0){w.wq=1;salvo();}if((w.wz=(w.wz||0)-dt)<=0){w.wz=.08;const d=Math.max(16,reach*w.wr/4);w.wa=(w.wa||0)+.62;add(Math.cos(w.wa)*d,Math.sin(w.wa)*d,.35,{m:.6,R:.9,lo:1});}}else every(r,w,'wc',38-3*v.war,dt,()=>{w.wr=4;});}
  /* de rollende barrage: rijen granaten die van buiten naar de toren lopen */
  if(v.carpet)every(r,w,'cp',20-1.6*v.carpet,dt,()=>{const l=foes();if(!l.length)return;const e=target(l),u=e.c,q=e.s,rows=K.rows+Math.floor(G.rnd()*2),far_=Math.min(reach,Math.max(e.d+12,S*.8));
    for(let j=0;j<rows;j++){const d=far_-j*13;if(d<14)break;const P=[];for(let i=0;i<7;i++){const h=(i-3)*size*K.gap,x=u*d-q*h,y=q*d+u*h;P.push([x,y]);add(x,y,-.45*j-i*.02,{m:K.row});}w.pt.push({k:0,p:P,c:[u*d,q*d],t:1.1+.45*j,l:1.1+.45*j});}});
  if(w.pt.length>10)w.pt.splice(0,w.pt.length-10);for(const q of w.pt)q.t-=dt;w.pt=w.pt.filter(q=>q.t>0);
  const life=K.life,sense=K.sense,link=size*K.link*(1+.08*(v.echo||0));
  const charge=(x,y,m,R)=>{if(w.mn.length>=K.max)w.mn.shift();w.mn.push({x,y,m,R,t:life,a:0,f:0,n:0});};
  /* splinterwaaier achter een dikke vijand */
  const fan=e=>{if(!v.mshard||e.fan>r.t)return;e.fan=r.t+.8;const a=Math.atan2(e.y,e.x),x=e.x,y=e.y,m=v.D*(.15+.08*v.mshard);for(let i=-2;i<=2;i++){const b=a+i*.3,X=x+Math.cos(b)*30,Y=y+Math.sin(b)*30;if(w.sp.length<40)w.sp.push({x,y,X,Y,t:.3});onLine(r,x,y,X,Y,2,o=>{if(o!==e)hit(r,o,m);});}};
  /* de klap. sub: scherven en sprongen, zonder optillen. Geeft terug hoeveel vijanden geraakt zijn */
  const bang=(x,y,R,m,sub)=>{let got=0;fx({k:'blast',x,y,r:R,l:.45,cap:14});area(r,x,y,R,e=>{got++;slow(r,e,K.slow);
      hit(r,e,v.D*m*(e.T.boss?K.big:1));if(far(e)){if(!sub)fan(e);return;}
      if(!sub&&!e.dead&&v.lift&&!(e.air>r.t)&&w.al.length<7&&G.rnd()<.06+.05*v.lift){e.air=r.t+1.6;freeze(r,e,.85);w.al.push({e,t:0});}else if(!sub)push(e,K.nudge);});return got;};
  /* een reuzeninslag stuurt een ring over het hele veld */
  const clap=(x,y)=>{if(v.clap&&w.wv.length<6)w.wv.push({x,y,t:0,d:.9,R:reach*1.3,m:.3+.15*v.clap,push:8,hit:new Set(),big:1});};
  /* Uplift: omhoog, en bij het neerkomen een klap op de rest */
  for(const q of w.al){q.t+=dt/.85;if(q.t<1||q.e.dead)continue;const e=q.e;fx({k:'blast',x:e.x,y:e.y,r:11,l:.45,cap:14,c:'#fff0c4'});area(r,e.x,e.y,11,o=>{if(o!==e){hit(r,o,v.D*(.5+.2*v.lift));e.rx_shock=o.rx_shock=r.t+4;}});hit(r,e,v.D*.4);}
  w.al=w.al.filter(q=>q.t<1&&!q.e.dead);
  /* ladingen: gaan af als er iemand bij komt, en steken elkaar aan */
  const boom=q=>{q.gone=1;const R=size*q.R*K.cr;bang(q.x,q.y,R,q.m*K.charge*(1+(v.echo?.08*v.echo:0)*Math.min(8,q.n))*(q.lp?1+.12*v.mhop:1),1);
    let next=0;for(const o of w.mn){if(o.gone||o.f>0||o.j||(o.x-q.x)**2+(o.y-q.y)**2>link*link)continue;o.f=.12;o.n=q.n+1;next++;fx({k:'zap',x:q.x,y:q.y,x2:o.x,y2:o.y,l:.3,cap:20,c:'#ffe9b0',w:1.4});}
    if(v.sink&&!next&&q.n>=2&&w.sn.length<3)w.sn.push({x:q.x,y:q.y,t:1.2,R:R*2.6});};
  w.sk=(w.sk||0)-dt;const look=w.sk<=0;if(look)w.sk=.1;
  for(const q of w.mn){if(q.gone)continue;q.a+=dt;
    if(q.j){q.j.t+=dt/.3;const e=q.j.e,p=Math.min(1,q.j.t);q.x=q.j.x+(e.x-q.j.x)*p;q.y=q.j.y+(e.y-q.j.y)*p;q.p=p;if(p>=1){q.j=null;q.lp=1;boom(q);}continue;}
    if(q.f>0){q.f-=dt;if(q.f<=0)boom(q);continue;}q.t-=dt;if(!look||q.a<.3)continue;
    if(v.mhop){const o=around(r,q.x,q.y,22,1,()=>false)[0];if(o)q.j={e:o,x:q.x,y:q.y,t:0};continue;}
    let on=0;area(r,q.x,q.y,sense,()=>on=1);if(on)boom(q);}
  w.mn=w.mn.filter(q=>!q.gone&&(q.t>0||q.f>0||q.j));
  for(const q of w.sn){q.t-=dt;for(const e of around(r,q.x,q.y,q.R,14,e=>e.T.boss)){const d=Math.hypot(e.x-q.x,e.y-q.y);if(d>1.5){drag(e,q.x,q.y,Math.min(1,(4+2*(v.sink||0))*dt*2/d));e.rx_grip=r.t+4;}}}w.sn=w.sn.filter(q=>q.t>0);
  /* schokgolven */
  for(const q of w.wv){q.t+=dt;if(q.t<0)continue;const R=q.R*Math.min(1,q.t/q.d);for(const e of r.e.slice()){if(!open(e)||q.hit.has(e)||(e.x-q.x)**2+(e.y-q.y)**2>R*R)continue;q.hit.add(e);push(e,q.push);e.rx_grip=r.t+4;hit(r,e,v.D*q.m);}}
  w.wv=w.wv.filter(q=>q.t<q.d);
  /* brandende loopgraven: kraters die dicht bij elkaar liggen worden verbonden */
  if(v.trench){for(const q of w.cr)q.t-=dt;w.cr=w.cr.filter(q=>q.t>0);w.tk=(w.tk||0)-dt;if(w.tk<=0){w.tk=.5;const d=v.D*(.05+.03*v.trench)*.5,seen=new Set(),burn=e=>{if(seen.has(e))return;seen.add(e);slow(r,e,.7);e.rx_fire=r.t+4;hit(r,e,d);};for(const q of w.cr){area(r,q.x,q.y,5,burn);if(q.to&&q.to.t>0)onLine(r,q.x,q.y,q.to.x,q.to.y,2.5,burn);}}}else w.cr.length=0;
  /* de boorgranaat: kruipt onder de groep door en breekt erachter omhoog */
  if(v.burrow)every(r,w,'bt',9-.8*v.burrow,dt,()=>{const l=foes();if(!l.length)return;const e=target(l),d=Math.min(reach,e.d+10);w.bw.push({x:e.c*d,y:e.s*d,t:0});});
  for(const q of w.bw){q.t+=dt/1.1;if(q.t<1)continue;const R=size*1.7;bang(q.x,q.y,R,1.1+.35*v.burrow,0);w.er.push({x:q.x,y:q.y,R,t:.7});onLine(r,0,0,q.x,q.y,3,e=>{hit(r,e,v.D*.3);});land(r,w,q.x,q.y,R);}
  w.bw=w.bw.filter(q=>q.t<1);
  /* de breuklijn: barst open vanaf de toren, stuk voor stuk */
  if(v.fault)every(r,w,'fa',13-v.fault,dt,()=>{const l=foes();if(!l.length)return;const e=target(l);w.fl.push({a:e.a,d:12,k:0,max:Math.min(reach,e.d+30),t:1.4});});
  for(const q of w.fl){if(q.d<q.max){q.k-=dt;if(q.k<=0){q.k=.09;q.d+=11;const j=(q.d%22<11?1:-1)*3;bang(Math.cos(q.a)*q.d-Math.sin(q.a)*j,Math.sin(q.a)*q.d+Math.cos(q.a)*j,9,.5+.2*v.fault,1);}}else q.t-=dt;}
  w.fl=w.fl.filter(q=>q.t>0);
  /* de lichtkooi: als de ring is ingeslagen houden muren vast wat erin staat */
  for(const q of w.cg){q.t+=dt;if(q.t<0||q.t>q.l)continue;for(const e of around(r,q.x,q.y,q.h,16,far)){slow(r,e,.4);const d=Math.hypot(e.x-q.x,e.y-q.y);if(d>q.h*.45)drag(e,q.x,q.y,Math.min(1,14*dt/d));}if((q.k-=dt)<=0){q.k=.4;const p=q.p;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];onLine(r,a[0],a[1],b[0],b[1],2,e=>{hit(r,e,v.D*.06*v.cage);});}}}
  w.cg=w.cg.filter(q=>q.t<q.l);
  /* het hemelanker */
  if(v.anchor){if(w.an){const q=w.an;q.t+=dt/2.4;if(!q.e.dead){q.x=q.e.x;q.y=q.e.y;}if(q.t>=1){const R=Math.min(40,size*2.4);bang(q.x,q.y,R,3+1.2*v.anchor,0);w.er.push({x:q.x,y:q.y,R,t:.7});land(r,w,q.x,q.y,R);clap(q.x,q.y);w.an=null;}}
    else every(r,w,'ac',15-1.4*v.anchor,dt,()=>{const e=strong(foes());if(e)w.an={e,x:e.x,y:e.y,t:0};});}else w.an=null;
  /* de clusterbus: barst hoog boven de groep en regent twee ringen */
  if(v.canister)every(r,w,'ca',12-v.canister,dt,()=>{const l=foes();if(!l.length)return;const e=target(l),c=ahead(e,1.3);w.cn.push({x:c.x,y:c.y,t:0});});
  for(const q of w.cn){q.t+=dt/.8;if(q.t<1)continue;for(const [n,h,d] of [[6,1.2,0],[11,2.4,.45]])for(let i=0;i<n;i++){const a=i*TAU/n+d*3;add(q.x+Math.cos(a)*size*h,q.y+Math.sin(a)*size*h,-d,{x0:q.x,y0:q.y,dur:.55,m:.2+.06*v.canister,R:.7,lo:1});}}
  w.cn=w.cn.filter(q=>q.t<1);
  for(const q of w.er)q.t-=dt;w.er=w.er.filter(q=>q.t>0);for(const q of w.sp)q.t-=dt;w.sp=w.sp.filter(q=>q.t>0);
  for(let i=w.sh.length-1;i>=0;i--){const b=w.sh[i];b.t+=dt/(b.dur||(b.big?1.5:1));if(b.t<1)continue;w.sh.splice(i,1);
    if(b.dud){charge(b.x,b.y,b.m,1);continue;}
    const R=Math.min(34,size*b.R),got=bang(b.x,b.y,R,b.m*K.shell,b.hop!==undefined);land(r,w,b.x,b.y,R);
    if(!got&&!b.lo&&!b.big&&b.gen===undefined)charge(b.x,b.y,b.m,1);
    /* Skipping Shells: doorstuiteren, van de toren weg, tegen de stroom in */
    if(v.trench&&b.sv&&w.cr.length<16&&!w.cr.some(q=>(q.x-b.x)**2+(q.y-b.y)**2<40)){const q={x:b.x,y:b.y,t:7,to:null};let best_=(size*2.6)**2;for(const o of w.cr){const d=(o.x-b.x)**2+(o.y-b.y)**2;if(d<best_){best_=d;q.to=o;}}w.cr.push(q);}
    const n=b.hop!==undefined?b.hop:v.skip&&b.sv&&!b.big&&b.odd?Math.ceil(v.skip/2):0;
    if(n>0){const l=Math.hypot(b.x,b.y)||1,dx=b.dx!==undefined?b.dx:b.x/l,dy=b.dy!==undefined?b.dy:b.y/l,h=size*1.5;add(b.x+dx*h,b.y+dy*h,0,{x0:b.x,y0:b.y,dur:.38,dx,dy,hop:n-1,m:b.hop!==undefined?b.m*.8:b.m*(.2+.05*v.skip),R:Math.max(.5,b.R*.75),lo:1});}
    if(b.big)clap(b.x,b.y);
    /* de splijtgranaat: in vieren, en die weer in drieen */
    if(b.gen!==undefined&&b.gen<2){const n=b.gen?3:4,far_=b.gen?size*1.3:size*2.3;for(let j=0;j<n;j++){const a=b.x*.13+j*TAU/n+b.gen;add(b.x+Math.cos(a)*far_,b.y+Math.sin(a)*far_,0,{x0:b.x,y0:b.y,dur:.5,gen:b.gen+1,m:b.m*(b.gen?.4:.35),R:b.gen?.7:1.4});}
      if(!b.gen&&v.zone)for(let j=0;j<6;j++){const a=j*TAU/6;charge(b.x+Math.cos(a)*size*1.7,b.y+Math.sin(a)*size*1.7,.5+.2*v.zone,1.2);}}}},
drone(r,w,v,dt){
  const t0=r.t;  const R=r.s.range,mk=w.mark,pow=1+(v.line?(.015+.005*v.line)*mk:0),D=v.D*pow;w.o+=dt*.9;w.fast-=dt;if(w.hw>0)w.hw-=dt;if(w.mu>0)w.mu-=dt;
  /* onderdelen: elke kill door een drone brengt de fabriek dichter bij het volgende Mark */
  const dead=w.dead=q=>{w.kills++;if(q&&v.litter&&w.fg.length<22&&G.rnd()<.05+.05*v.litter)w.fg.push({x:q.x,y:q.y,a:q.a+(G.rnd()-.5)*2,t:5+.6*(v.ace||0),cd:.2,e:null,i:G.rnd()*TAU});if(v.line&&w.mark<10+2*(v.master||0)&&++w.parts>=15+5*w.mark){w.parts=0;w.mark++;w.mu=1.6;fx({k:'mark',s:'MARK '+(w.mark+1),x:FX,y:FY,l:1.6,cap:1});}};
  const blow=(x,y,q,m,cap)=>{fx({k:'blast',x,y,r:q,l:.5,cap,c:'#6dffb0'});area(r,x,y,q,o=>{if(hit(r,o,D*m))dead();});};
  /* ---------- de fabriek bouwt: de eerste drie drones zijn er altijd, daarna een voor een ---------- */
  const n=Math.min(40,v.N);if(w.d.length>n)w.d.length=n;const born=(x,y)=>({x,y,a:-TAU/4,ca:0,cd:G.rnd()*.5,e:null,n:0,off:0,ch:1,ht:0,hits:[]});
  while(w.d.length<(v.factory?Math.min(3,n):n))w.d.push(born(0,0));
  w.nx=v.factory&&w.d.length<n?'d':null;if(!w.nx)w.bp=0;else{w.bp+=dt/((4.4-.4*v.factory)*(v.swarm?1/(1+.15*v.swarm):1));if(w.bp>=1){w.bp=0;w.ln=.5;w.d.push(born(FX,FY));}}
  if(w.ln>0)w.ln-=dt;
  /* ---------- squads: de leider (drone 0) verdeelt de roedel; bij een baas valt de helft samen aan (Alpha) ---------- */
  const sn=w.d.length,count=new Map();for(const q of w.d)if(q.e)count.set(q.e,(count.get(q.e)||0)+1);const on=e=>(v.pack?1+v.W*(count.get(e)||1):1)*(v.a1&&e.mk>r.t?v.a1:1),sq=v.pack?Math.max(Math.min(3,Math.ceil(sn/2)),Math.ceil(sn/3)):0;
  if(v.pack){w.tg.length=sq;const boss=v.alpha?best(r,R,e=>e.T.boss?1:-1):null,B=boss&&boss.T.boss?boss:null,used=new Map();for(const e of w.tg)if(e&&open(e))used.set(e,(used.get(e)||0)+1);
    for(let k=0;k<sq;k++){let e=w.tg[k];if(e&&e.dead&&v.howl){w.hw=2;w.hx=[e.x,e.y];}if(B&&k%2===0)w.tg[k]=B;else if(!e||!open(e)||e.d>R+4||used.get(e)>1&&r.e.length>sq){if(e&&used.has(e))used.set(e,used.get(e)-1);e=w.tg[k]=best(r,R,o=>{let c=o.d+(used.get(o)||0)*500;for(const u of used.keys())if(u!==o&&(u.x-o.x)**2+(u.y-o.y)**2<900)c+=45;return -c;});if(e)used.set(e,(used.get(e)||0)+1);}}}else w.tg.length=0;
  if(v.fort)every(r,w,'hc',18-1.4*v.fort,dt,()=>{w.fast=3;w.hunt=.8;if(v.pincer)for(const e of w.tg)if(e&&open(e))freeze(r,e,.4+.3*v.pincer);});if(w.hunt>0)w.hunt-=dt;
  const all=w.fast>0?2:1,rate=all*(w.hw>0?1+.06*v.howl:1),fly=(q,x,y,s)=>{const dx=x-q.x,dy=y-q.y,l=Math.hypot(dx,dy),m=Math.min(l,s*dt);if(l>.01){q.x+=dx/l*m;q.y+=dy/l*m;}q.ma=Math.atan2(dy,dx);return l;};
  /* ---------- Fenrir: de hele roedel klikt samen en stormt twee keer door de grootste groep ---------- */
  let F=w.fen;if(v.fenrir&&!F)every(r,w,'fc',16,dt,()=>{const t=best(r,R,e=>{let c=0;for(const o of r.e)if((o.x-e.x)**2+(o.y-e.y)**2<600)c++;return c*8-e.d*.1;});if(t){F=w.fen={x:Math.cos(t.a+.7)*30,y:Math.sin(t.a+.7)*30,a:t.a,t:1,run:0,left:2,jaw:0,hit:new Set()};fx({k:'mark',s:'FENRIR',x:F.x,y:F.y,l:1.2,cap:1});}});
  if(F){if(F.run<=0){F.t-=dt;F.jaw=Math.min(1,F.jaw+dt*3);const t=best(r,R,e=>{let c=0;for(const o of r.e)if((o.x-e.x)**2+(o.y-e.y)**2<600)c++;return c*8-Math.hypot(e.x-F.x,e.y-F.y)*.2;});if(t)F.to=Math.atan2(t.y-F.y,t.x-F.x);F.a+=near(F.to??F.a,F.a)*Math.min(1,dt*9);if(F.t<=0){if(F.left-->0){const L=t?Math.hypot(t.x-F.x,t.y-F.y)+22:40;F.run=L/95;F.hit.clear();}else F=w.fen=null;}}
    else{F.run-=dt;F.x+=Math.cos(F.a)*95*dt;F.y+=Math.sin(F.a)*95*dt;let any=0;area(r,F.x+Math.cos(F.a)*6,F.y+Math.sin(F.a)*6,13,o=>{if(F.hit.has(o))return;F.hit.add(o);any=1;fx({k:'bolt',x:F.x,y:F.y,x2:o.x,y2:o.y,l:.2,cap:26,w:1.4});slow(r,o,1.5);if(hit(r,o,D*(3+v.fenrir)))dead();});if(any){F.jaw=0;if(!(F.bt>r.t)){F.bt=r.t+.3;fx({k:'bite',x:F.x+Math.cos(F.a)*13,y:F.y+Math.sin(F.a)*13,a:F.a,l:.4,cap:3,s:1.5});}}F.jaw=Math.min(1,F.jaw+dt*7);if(F.run<=0){F.t=.45;}}}
  const heat=v.over?.03*v.over:0;
  w.d.forEach((q,i)=>{q.cd-=dt;q.g=0;q.s=v.pack?i%sq:-2;q.L=i===0&&v.alpha?2:0;q.B=v.heavy&&i%4===1?1:0;q.E=v.elite&&i>=sn-v.elite?1:0;
    if(F){/* plek in de grote wolf */const u=i/sn*TAU,k=9+(i%3)*2;q.in=fly(q,F.x+Math.cos(u)*k,F.y+Math.sin(u)*k,Math.max(190,v.V*2))<4?1:0;q.a=q.ca=F.a;q.on=0;q.e=null;return;}
    const p0=q.e;if(v.pack){const e=w.tg[q.s]||null;if(q.e!==e)q.e=e;}else if(!q.e||!open(q.e)||q.e.d>R+4){q.e=best(r,R,e=>-(e.d+(count.get(e)||0)*500));if(q.e)count.set(q.e,(count.get(q.e)||0)+1);}
    if(q.e!==p0){q.ht=0;q.pn=1;}
    const e=q.e,m0=(q.L===2?1.3+.3*v.alpha:1)*(q.E?2:1),g=w.o*(e?1.5:.6)+(v.pack&&e?Math.floor(i/sq)*TAU/3+q.s:i*TAU/n),O=e?11+e.sz+(n>14&&!v.pack?i%3*3:0)-(q.lp>0?7*Math.sin(q.lp/.22*Math.PI):0):24+(n>10?i%3*5:0);if(q.lp>0)q.lp-=dt;
    const l=fly(q,(e?e.x:0)+Math.cos(g)*O,(e?e.y:0)+Math.sin(g)*O,v.V*(q.pn&&v.pounce?1.7:1));q.on=e&&l<6?1:0;q.a=e&&l<14?Math.atan2(e.y-q.y,e.x-q.x):q.ma;q.ca=e?Math.atan2(e.y-q.y,e.x-q.x):q.a;
    if(q.cd>0)return;if(!e||(e.x-q.x)**2+(e.y-q.y)**2>=(17+e.sz+(n>14?6:0))**2){q.cd=0;return;}
    q.cd+=v.R/rate;q.n++;let d=D*on(e)*m0*(1+heat*q.ht);q.ht=Math.min(6,q.ht+1);if(q.pn){q.pn=0;if(v.pounce){d*=1.5+.3*v.pounce;q.lp=.22;fx({k:'bite',x:e.x,y:e.y,a:q.ca,l:.3,cap:10});}}
    const big=q.B;fx({k:'bolt',x:q.x,y:q.y,x2:e.x,y2:e.y,l:.2,cap:26,w:(m0>1?1.5:1)*(big?1.5:1),c:q.E?'#eafff4':undefined});if(hit(r,e,d))dead(q);else push(e,.35);
    if(v.duo){const o=around(r,e.x,e.y,20,1,o=>o===e)[0];if(o){fx({k:'bolt',x:q.x,y:q.y,x2:o.x,y2:o.y,l:.2,cap:26,w:.8});if(hit(r,o,d*(.3+.1*v.duo)))dead(q);}}
    if(big){const m=(.8+.2*v.heavy)*m0;blow(e.x,e.y,8,m,12);if(v.frag)for(let j=0;j<3;j++){const a=G.rnd()*TAU;blow(e.x+Math.cos(a)*8,e.y+Math.sin(a)*8,5,m*(.1+.06*v.frag),16);}}
    if(r.s.fuse&&WP.FH[r.s.fuse.key])WP.FH[r.s.fuse.key](r,e,d,q);});
  /* ---------- verdedigers ---------- zeshoeken die aan elkaar klikken tot een muur tussen de toren en het gevaar. w.df = {x, y, ch = lading, br = kapot, on = vastgeklikt},
     w.wl = {a, d, ram, rh}. Een lege plaat laat los, vliegt naar de fabriek (of de toren) en klikt weer aan als hij vol is. Tijdens het alarm staan ze in een ring. */
  const DF=w.df||(w.df=[]),dn=Math.min(12,2+(v.guard||0)+Math.ceil((v.swarm||0)/2)),wl=w.wl||(w.wl={a:-TAU/4,d:18,ram:0}),CW=5.2,CB=7,home=v.factory?[FX,FY]:[0,0];
  if(DF.length>dn)DF.length=dn;const nd=(x,y)=>({x,y,a:wl.a,ch:1,br:0,on:0,fl:0,ck:0});while(DF.length<Math.min(2,dn))DF.push(nd(0,0));if(DF.length<dn){w.db=(w.db||0)+dt;if(w.db>=2.5){w.db=0;DF.push(nd(home[0],home[1]));}}
  /* waar komt het gevaar vandaan: dichtbij telt zwaar */
  let tx=0,ty=0,nd0=1e9;for(const e of r.e){if(e.dead||e.d>R*1.25)continue;const k=(far(e)?3:1)/(e.d+4)**2;tx+=e.c*k;ty+=e.s*k;if(Math.abs(near(e.a,wl.a))<.9)nd0=Math.min(nd0,e.d);}
  if(tx||ty)wl.a+=Math.max(-1.5*dt,Math.min(1.5*dt,near(Math.atan2(ty,tx),wl.a)*dt*4));const wd=Math.max(17,Math.min(R*.62,nd0-7));wl.d+=Math.max(-14*dt,Math.min(14*dt,wd-wl.d));
  const ring=v.pincer&&w.fast>0,ax=Math.cos(wl.a),ay=Math.sin(wl.a);wl.ring=ring?1:0;
  if(wl.ram>0)wl.ram-=dt;const ro=wl.ram>0?Math.sin((1-wl.ram/.6)*Math.PI)*13:0;
  let k=0,up=0;for(const q of DF){if(q.fl>0)q.fl-=dt;if(q.ck>0)q.ck-=dt;q.ch=Math.min(1,q.ch+dt/(q.br?6-.6*(v.guard||0):14));if(q.br&&q.ch>=.99)q.br=0;
    if(q.br){q.on=0;fly(q,home[0]+Math.cos(w.o*2+DF.indexOf(q))*5,home[1]+Math.sin(w.o*2+DF.indexOf(q))*5,60);q.a=q.ma;continue;}
    let X,Y;if(ring){const a=wl.a+w.o*.5+k*TAU/Math.max(1,DF.length);X=Math.cos(a)*18;Y=Math.sin(a)*18;q.ta=a;}
    else{const c=WP.CELLS[k],o=wl.d+ro-c[0]*CW*.866,s=c[1]*CW;X=ax*o-ay*s;Y=ay*o+ax*s;q.ta=wl.a;q.c=c;}k++;
    const was=q.on,l=fly(q,X,Y,was?260:75);q.on=l<1||was&&l<9?1:0;if(q.on&&!was){q.ck=.35;if(!ring)fx({k:'click',x:X,y:Y,r:CW*.6,a:wl.a,l:.35,cap:12});}q.a=q.on||l<6?q.ta:q.ma;if(q.on)up++;}
  w.up=up;
  const hurt=(q,n)=>{q.ch-=n;if(q.ch<=0){q.ch=0;q.br=1;q.on=0;}};
  for(const q of DF){if(!q.on)continue;const B2=(ring?9:CB)**2;
    for(let i=r.eb.length-1;i>=0&&q.on;i--){const b=r.eb[i];if((b.x-q.x)**2+(b.y-q.y)**2>B2)continue;r.eb.splice(i,1);w.blk=(w.blk||0)+1;q.fl=.35;fx({k:'burn',x:b.x,y:b.y,l:.3,cap:14});hurt(q,.3);}
    let n=0;for(const e of around(r,q.x,q.y,CB+1,4,()=>false)){if(e.fz>0||e.d<Math.hypot(q.x,q.y)-2)continue;at(e,e.a,e.d+e.sp*dt*(far(e)?.25:.8)/Math.max(1,e.hb===t0?4:1));e.hb=t0;n++;}if(n){q.fl=Math.max(q.fl,.12);hurt(q,dt*.05*n);if((q.z=(q.z||0)-dt)<=0){q.z=.5;area(r,q.x,q.y,CB+1,e=>{if(hit(r,e,D*.3))dead(q);});}}}
  /* ramstoot */
  if(v.pups&&!ring&&up>=3)every(r,w,'rm',9,dt,()=>{const M=[ax*wl.d,ay*wl.d];if(!around(r,M[0]+ax*8,M[1]+ay*8,18,1,()=>false).length){w.rm=.4;return;}wl.ram=.6;wl.rh=new Set();});
  if(wl.ram>.25&&wl.rh)for(const q of DF)if(q.on)area(r,q.x+ax*2,q.y+ay*2,6,e=>{if(wl.rh.has(e))return;wl.rh.add(e);push(e,6);if(hit(r,e,D*(1+.35*v.pups)*(1+.1*up)))dead(q);});
  /* ---------- pups ---------- */
  for(const q of w.fg){q.t-=dt;q.cd-=dt*all;if(!q.e||!open(q.e))q.e=around(r,q.x,q.y,60,3,()=>false)[Math.floor(q.i*3/TAU)]||around(r,q.x,q.y,60,1,()=>false)[0]||null;const t=q.e,g=w.o*4+q.i;const l=t?fly(q,t.x+Math.cos(g)*6,t.y+Math.sin(g)*6,v.V*1.3):fly(q,q.x+Math.cos(q.a+dt)*9,q.y+Math.sin(q.a+dt)*9,v.V*.6);q.a=t?Math.atan2(t.y-q.y,t.x-q.x):q.ma;if(t&&q.cd<=0&&l<8+t.sz){q.cd=.4;fx({k:'bolt',x:q.x,y:q.y,x2:t.x,y2:t.y,l:.16,cap:26,w:.7});if(hit(r,t,D*.25*(q.m||1)))dead();}if(q.t<=0&&v.ace)blow(q.x,q.y,7,.3+.12*v.ace,12);}w.fg=w.fg.filter(q=>q.t>0);
  /* ---------- de raketten van de fabriek ---------- */
  if(v.battery){every(r,w,'bt',9-.8*v.battery,dt,()=>{const l=(v.pack?w.tg.filter(e=>e&&open(e)):[]).slice(0,8);w.ro=.7;l.forEach((e,i)=>w.rk.push({x:FX,y:FY,e,tx:e.x,ty:e.y,d:1.3,a:-TAU/4+(i-l.length/2)*.35,w:i*.08}));});if(w.ro>0)w.ro-=dt;}
  for(let i=w.rk.length-1;i>=0;i--){const k=w.rk[i];if(k.w>0){k.w-=dt;continue;}if(!k.e.dead){k.tx=k.e.x;k.ty=k.e.y;}const dx=k.tx-k.x,dy=k.ty-k.y,l=Math.hypot(dx,dy),m=85*dt;k.a=Math.atan2(dy,dx);if(l>m){k.x+=dx/l*m;k.y+=dy/l*m;continue;}w.rk.splice(i,1);blow(k.tx,k.ty,8,k.d,12);}}
};
/* ---------- DE CHAOS ---------- g3 en inf: losse inslagen over het hele veld, bovenop alles wat het wapen al doet.
   Het aantal per seconde groeit met elk niveau tot WP.MAXC; daarna wordt elke inslag zwaarder en groter, zodat het soepel blijft. */
WP.MAXC=6;
WP.MAGP=1.5; /* afstelling Magnetar: schade van klappen */
/* plekken in de muur van verdedigers: [rij naar achteren, plek opzij] in een honingraat */
WP.CELLS=[[0,0],[0,1],[0,-1],[1,.5],[1,-.5],[0,2],[0,-2],[1,1.5],[1,-1.5],[2,0],[2,1],[2,-1]];
const LOOSE={
constel(r,w,v,e,m,z){if(w.fall)w.fall(e,.5*m*z);},
ironwood(r,w,v,e,m,z){const R=6*z;fx({k:'spray',x:e.x,y:e.y,r:R,l:.45,cap:10,s:G.rnd()*TAU,n:8});area(r,e.x,e.y,R,o=>hit(r,o,v.D*.5*m));},
hydra(r,w,v,e,m,z){const R=5*z;fx({k:'jaws',x:e.x,y:e.y,r:R,l:.45,cap:16});area(r,e.x,e.y,R,o=>{if(hit(r,o,v.D*.5*m)&&w.eat)w.eat(o);});},
magnet(r,w,v,e,m,z){if(e.mag>0||e.pcd>r.t)return;const o=around(r,e.x,e.y,v.J,1,o=>o===e||o.mag>0||o.pcd>r.t)[0];if(!o)return;for(const [q,p] of [[e,1],[o,-1]]){pole(q,p,2.5);q.pm=.45*m;q.mlo=1;q.mgen=2;}},
mortar(r,w,v,e,m,z){if(w.sh.length<60)w.sh.push({x:e.x+(G.rnd()-.5)*10,y:e.y+(G.rnd()-.5)*10,t:0,m:.55*m,R:.75*z,lo:1});},
tesla(r,w,v,e,m,z){const seg=[e.x+(G.rnd()-.5)*30,e.y-34,e.x,e.y],l=[e,...around(r,e.x,e.y,v.J*.6,2,o=>o===e)];for(let i=1;i<l.length;i++)seg.push(e.x,e.y,l[i].x,l[i].y);fx({k:'arc',p:seg,l:.26,cap:16,s:G.rnd()*99});for(const o of l){charge(r,o);if(v.static)slow(r,o,1);hit(r,o,v.D*.45*m);}},
inferno(r,w,v,e,m,z){if(w.pl.length<30)w.pl.push({x:e.x,y:e.y,t:-.25,d:0,m:.4*m});},
prism(r,w,v,e,m,z){const c=Math.cos(e.a),q=Math.sin(e.a),L=r.s.range*1.05;fx({k:'pray',x:0,y:0,x2:c*L,y2:q*L,l:.45,cap:24,w:6*z});onLine(r,0,0,c*L,q*L,2.5*z,o=>hit(r,o,v.D*.55*m));},
cryo(r,w,v,e,m,z){const R=7*z;fx({k:'zap',x:e.x+8,y:e.y-26,x2:e.x,y2:e.y,l:.2,cap:24,c:'#dff7ff',w:1.6});fx({k:'ice',x:e.x,y:e.y,r:R,l:.5,cap:12});area(r,e.x,e.y,R,o=>{freeze(r,o,.35,1);hit(r,o,v.D*.32*m);});},
venom(r,w,v,e,m,z){const d=Math.max(e.T.stop||8,e.d-(e.fz>0?0:e.sp*.5));if(w.sh.length<40)w.sh.push({x0:0,y0:0,x:e.c*d,y:e.s*d,t:0,s:.75*z});area(r,e.x,e.y,4,o=>hit(r,o,v.D*.4*m));},
drone(r,w,v,e,m,z){const [x,y]=WP.FAC;if(w.fg.length<26){const a=e?Math.atan2(e.y-y,e.x-x):0;w.fg.push({x,y,a:a+(G.rnd()-.5)*1.6,t:4,cd:.2,e:null,i:G.rnd()*TAU,m});}else for(const q of w.fg)if(G.rnd()<.2){q.t=Math.max(q.t,2);q.m=Math.max(q.m||1,m);}}
};
WP.chaos=v=>.27*(v.g3||0)+.18*(v.inf||0);
const loose=(r,w,v,dt)=>{const n=WP.chaos(v);if(!n)return;const k=Math.min(WP.MAXC,n);w.ch=Math.min(3,(w.ch||0)+k*dt);while(w.ch>=1){w.ch--;const e=rndE(r,r.s.range);if(!e){w.ch=0;return;}LOOSE[v.id](r,w,v,e,n/k,1+Math.min(.8,.01*(v.inf||0)));}};
const NEW={constel:()=>({sr:[],gr:[],wv:[],fs:[],ev:{cl:[],br:[],co:[],end:0},ro:0,fg:null,zo:null,cd:.5,sq:0,nb:0,big:0,lit:0}),ironwood:()=>({rt:[],sh:[],sp:[],cn:[],tp:[],lf:[],br:[],qz:[],bu:[],kl:0,kb:0,vn:0,rg:0}),hydra:()=>({hd:[],n:4,k:0,kl:0,kb:0,kh:0,B:[],yg:[],sk:[],xh:[]}),magnet:()=>({cd:.6,a:0,k:0,th:[],po:[],st:[],bo:[]}),tesla:()=>({cd:.5,n:0,th:4,a:0,py:[],bl:[]}),inferno:()=>({cd:.5,on:0,up:0,a:-Math.PI/2,pl:[],wh:[],h:0,em:[],lit:[],lm:.9}),prism:()=>({b:[],ap:[],sw:0,sa:0}),cryo:()=>({cd:1.5,sh:[],bs:[],tr:[],rt:0,k:0,i:1,sp:[],hl:[],stt:[]}),venom:()=>({cd:.4,a:0,n:0,o:0,sh:[],so:[],bq:[],cap:5,po:[],st:[],bm:[],inf:[],k:0,mk:0,hb:3,bt:0}),mortar:()=>({cd:.8,sh:[],mn:[],sn:[],pt:[],sal:0}),drone:()=>({d:[],fg:[],rk:[],o:0,fast:0,kills:0,tg:[],mark:0,parts:0,bp:0,fen:null})};
WP.step=function(r,dt){
  const v=r.s.w;r.cc=r.cc||[];r.fl=r.fl||[];
  if(!v){r.wp=r.net=r.chl=null;}else{if(!r.wp||r.wp.id!==v.id){r.wp={id:v.id,w:NEW[v.id]()};r.fl.length=0;}const f=r.s.fuse,o=r.wp.w;RUN[v.id](r,o,v,dt);{const u=v.id==='tesla'?v:r.s.w2&&r.s.w2.id==='tesla'?r.s.w2:null;if(u)net(r,o,u,dt,u===v?1:WP.ARC.fuse*(u.pw||1)*r.s.fuse.m*(r.s.fuse.lm||1));else r.net=r.chl=null;}loose(r,o,v,dt);for(const id in r.s.tw){const t=WP.TOWER[id];if(t.step)t.step(r,dt,r.s.tw[id]);}for(const u of [v,r.s.w2])if(u&&RUSH[u.id]&&u[KEYR[u.id]])r.fire+=dt*r.s.aspd*RUSH[u.id](r,o,u);if(f){if(o.fk!==f.key){o.fk=f.key;o.f={};}if(WP.FS[f.key])WP.FS[f.key](r,o,r.s.w2,dt*f.sp,o.f,v);if(WP.FT&&f.c[1])WP.FT[f.key](r,o,r.s.w2,dt,o.f,f.c,v);}else if(o.fk){o.fk=o.f=null;}}
  fields(r,dt);control(r,dt);
  const E=r.e;let j=0;for(let i=0;i<E.length;i++)if(!E[i].dead)E[j++]=E[i];E.length=j;
};
if(typeof module!=='undefined'&&module.exports)module.exports=WP;
})(typeof window!=='undefined'?window:globalThis);
