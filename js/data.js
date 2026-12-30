/* VECTOR BASTION - alle speldata. Balans en inhoud pas je hier aan, de regels staan in core.js en combat.js. */
(function (root) {
'use strict';
const D = {};
D.VERSION = 1;

/* ---------- EFFECTEN ----------
   m:1 = vermenigvuldiger (bronnen worden met elkaar vermenigvuldigd), m:0 = optellen.
   Een getal is lineair per niveau, '^1.2' is samengesteld (1.2 tot de macht niveau). */
D.EFF = {
  dmg:{n:'damage',m:1}, aspd:{n:'attack speed',m:1}, critD:{n:'critical factor',m:1}, superD:{n:'super crit factor',m:1},
  range:{n:'range',m:1}, dpm:{n:'damage per meter',m:1}, rendD:{n:'rend damage',m:1}, bossD:{n:'boss damage',m:1},
  hp:{n:'health',m:1}, regen:{n:'health regen',m:1}, thorn:{n:'thorn damage',m:1}, defA:{n:'absolute defense',m:1},
  wall:{n:'wall health',m:1}, mineD:{n:'land mine damage',m:1}, orbD:{n:'orb damage',m:1},
  cash:{n:'cash',m:1}, coins:{n:'coins',m:1}, pkgA:{n:'package recovery',m:1},
  uwD:{n:'ultimate weapon damage',m:1}, uwCd:{n:'ultimate weapon cooldown',m:1,neg:1}, uwT:{n:'ultimate weapon duration',m:1},
  eHp:{n:'enemy health',m:1,neg:1}, eAtk:{n:'enemy attack',m:1,neg:1}, eSpd:{n:'enemy speed',m:1,neg:1},
  lab:{n:'lab speed',m:1}, dust:{n:'Ascension Points',m:1}, dark:{n:'Transcendence Points',m:1}, eon:{n:'Omega Points',m:1},
  gems:{n:'gems from battles',m:1}, stones:{n:'Power Cells from battles',m:1}, shards:{n:'Alloy',m:1},
  wsCost:{n:'workshop cost',m:1,neg:1}, runCost:{n:'battle upgrade cost',m:1,neg:1}, labCost:{n:'lab cost',m:1,neg:1},
  off:{n:'offline income',m:1}, cardP:{n:'card strength',m:1}, modP:{n:'module strength',m:1},
  critC:{n:'critical chance',p:1}, superC:{n:'super crit chance',p:1}, multiC:{n:'multishot chance',p:1}, multiN:{n:'multishot targets'},
  bounceC:{n:'bounce chance',p:1}, bounceN:{n:'bounce targets'}, rapidC:{n:'rapid fire chance',p:1}, defP:{n:'defense',p:1},
  steal:{n:'lifesteal',p:1,d:2}, orbs:{n:'orbs'}, defy:{n:'death defy chance',p:1},
  freeA:{n:'free attack upgrade chance',p:1}, freeD:{n:'free defense upgrade chance',p:1}, freeU:{n:'free utility upgrade chance',p:1},
  interest:{n:'interest per wave',p:1}, skip:{n:'enemy level skip chance',p:1}, waveSkip:{n:'wave skip chance',p:1},
  speed:{n:'max game speed',u:'x'}, perkN:{n:'perk choice'}, perkW:{n:'waves less between perks'}, cardS:{n:'card slot'},
  offH:{n:'hours of offline progress'}, start:{n:'free starting levels per battle upgrade'}, startW:{n:'starting wave'},
  aRun:{n:'auto battle upgrades',flag:1}, aWs:{n:'auto workshop',flag:1}, aPerk:{n:'auto perk selection',flag:1},
  aLab:{n:'auto lab',flag:1}, aNova:{n:'auto Ascension',flag:1}, aSing:{n:'auto Transcendence',flag:1},
  rush:{n:'next wave starts when the field is clear',flag:1}, keepWs:{n:'workshop levels kept on Ascension',p:1},
  revive:{n:'revive per battle'}, perkP:{n:'perk strength',m:1},
};

/* ---------- WERKPLAATS / GEVECHTSUPGRADES ----------
   v(L) waarde, max, c/g = kosten glans en groei, r/rg = kosten vonken en groei, un = ontgrendelprijs, w = gewicht voor autokoop */
const lin=(a,b)=>L=>a+b*L;
const geo=(a,b,g)=>L=>a*(1+b*L)*Math.pow(g,L);
const U=(id,cat,n,d,v,max,c,g,r,rg,un,f,w)=>({id,cat,n,d,v,max,c,g,r,rg,un,f,w:w||1});
const INF=1e9;
D.UPS=[
 U('dmg','a','Damage','Damage of every shot.',geo(5,.35,1.018),INF,8,1.085,8,1.085,0,'n',.35),
 U('aspd','a','Attack Speed','Shots per second.',lin(1,.04),100,10,1.11,12,1.12,0,'2',.8),
 U('critC','a','Critical Chance','Chance for a shot to be critical.',lin(.02,.006),113,20,1.09,18,1.1,0,'p'),
 U('critD','a','Critical Factor','Damage multiplier of a critical shot.',lin(1.5,.1),200,18,1.1,18,1.11,0,'x'),
 U('range','a','Range','How far the tower can shoot.',lin(38,.5),90,30,1.12,15,1.12,0,'m',2),
 U('dpm','a','Damage / Meter','Extra damage for every meter to the target.',lin(0,.0012),200,60,1.11,30,1.11,300,'p2',1.5),
 U('multiC','a','Multishot Chance','Chance to hit several targets with one shot.',lin(0,.005),144,90,1.11,40,1.13,1200,'p'),
 U('multiN','a','Multishot Targets','Extra targets of a multishot.',lin(1,1),8,900,3.2,300,2.6,1200,'i'),
 U('rapidC','a','Rapid Fire Chance','Chance for a shot to start rapid fire: 4x attack speed.',lin(0,.002),88,250,1.11,80,1.11,6e3,'p2'),
 U('rapidT','a','Rapid Fire Duration','How long rapid fire lasts.',lin(.8,.05),90,500,1.12,80,1.12,6e3,'s'),
 U('bounceC','a','Bounce Chance','Chance for a shot to bounce to another enemy.',lin(0,.006),128,800,1.09,120,1.1,3e4,'p'),
 U('bounceN','a','Bounce Targets','How many times a shot can bounce.',lin(1,1),7,6e3,3.6,600,2.8,3e4,'i'),
 U('bossD','a','Boss Damage','Extra damage against bosses and titans.',lin(1,.05),200,3e3,1.1,150,1.1,1e5,'x',1.5),
 U('superC','a','Super Crit Chance','Chance for a critical shot to become a super crit.',lin(0,.003),133,2e4,1.1,400,1.11,1e6,'p'),
 U('superD','a','Super Crit Factor','Extra multiplier of a super crit.',lin(1.5,.08),200,2e4,1.11,400,1.11,1e6,'x'),
 U('rendC','a','Rend Chance','Chance for a hit to tear the armor.',lin(0,.01),80,2e5,1.12,900,1.12,2e7,'p'),
 U('rendD','a','Rend Damage','Extra damage taken per tear, up to 20 tears.',lin(.02,.002),200,2e5,1.11,900,1.11,2e7,'p'),

 U('hp','d','Health','How much damage the tower can take.',geo(100,.3,1.018),INF,6,1.085,8,1.085,0,'n',.35),
 U('regen','d','Health Regen','Health recovered every second.',geo(.6,.4,1.018),INF,8,1.085,9,1.085,0,'n',.6),
 U('defP','d','Defense %','Share of all damage that is blocked.',lin(0,.005),100,10,1.1,8,1.11,0,'p'),
 U('defA','d','Defense Absolute','Fixed amount removed from every hit.',geo(0.5,.5,1.018),INF,14,1.09,11,1.09,0,'n',1.5),
 U('thorn','d','Thorn Damage','Attackers lose this share of their max health per hit.',lin(0,.002),75,150,1.13,40,1.13,500,'p'),
 U('steal','d','Lifesteal','Share of your damage returned as health.',lin(0,.0001),100,300,1.13,60,1.13,2e3,'p2'),
 U('kbC','d','Knockback Chance','Chance for a hit to push an enemy back.',lin(0,.006),80,500,1.12,70,1.12,5e3,'p',1.5),
 U('kbF','d','Knockback Force','How far enemies are pushed back.',lin(1,.08),60,500,1.12,70,1.12,5e3,'m',1.5),
 U('orbs','d','Orbs','Orbs that circle the tower and hit enemies.',lin(0,1),6,2500,4,500,2.8,1e4,'i',.8),
 U('orbD','d','Orb Damage','Damage of an orb, as a multiple of your damage.',lin(3,.25),200,2e3,1.1,150,1.1,1e4,'x'),
 U('shockS','d','Shockwave Size','How far a shockwave pushes enemies.',lin(4,.15),80,5e3,1.12,200,1.12,8e4,'m',1.5),
 U('shockF','d','Shockwave Frequency','Seconds between two shockwaves.',L=>24-.2*L,80,5e3,1.13,200,1.13,8e4,'s',1.5),
 U('mineC','d','Land Mine Chance','Chance for a killed enemy to leave a land mine.',lin(0,.005),80,2e4,1.12,300,1.12,4e5,'p'),
 U('mineD','d','Land Mine Damage','Damage of a land mine, as a multiple of your damage.',lin(5,.5),200,2e4,1.1,300,1.1,4e5,'x'),
 U('defy','d','Death Defy','Chance to survive a fatal hit.',lin(0,.007),80,1e5,1.14,600,1.14,5e6,'p'),
 U('wall','d','Wall Health','A wall around the tower, as a share of your health.',lin(0,.02),150,5e5,1.11,1200,1.11,1e8,'p'),
 U('wallR','d','Wall Rebuild','Share of the wall restored every second.',lin(0,.0002),150,5e5,1.11,1200,1.11,1e8,'p2'),

 U('cash','u','Cash Bonus','Multiplies all cash.',lin(1,.03),200,15,1.09,12,1.11,0,'x',.7),
 U('cashW','u','Cash / Wave','Cash at the end of every wave.',lin(0,2),200,15,1.09,12,1.11,0,'n'),
 U('coins','u','Coins / Kill Bonus','Multiplies all coins.',lin(1,.02),250,30,1.095,25,1.13,0,'x',.45),
 U('coinW','u','Coins / Wave','Coins at the end of every wave.',lin(0,.5),250,25,1.09,25,1.13,0,'n'),
 U('freeA','u','Free Attack Upgrade','Chance per wave for a free attack upgrade.',lin(0,.004),100,200,1.13,60,1.15,1500,'p'),
 U('freeD','u','Free Defense Upgrade','Chance per wave for a free defense upgrade.',lin(0,.004),100,200,1.13,60,1.15,1500,'p'),
 U('freeU','u','Free Utility Upgrade','Chance per wave for a free utility upgrade.',lin(0,.004),100,200,1.13,60,1.15,1500,'p',1.5),
 U('interest','u','Interest / Wave','Interest on your cash after every wave.',lin(0,.001),100,800,1.12,100,1.13,8e3,'p',1.5),
 U('pkgC','u','Package Chance','Chance per wave for a recovery package.',lin(0,.007),100,1e4,1.12,200,1.12,1e5,'p'),
 U('pkgA','u','Recovery Amount','Share of your health a package restores.',lin(.1,.005),100,1e4,1.12,200,1.12,1e5,'p'),
 U('skipA','u','Enemy Attack Skip','Chance that enemy attack does not grow this wave.',lin(0,.0025),100,1e6,1.14,1500,1.15,3e8,'p'),
 U('skipH','u','Enemy Health Skip','Chance that enemy health does not grow this wave.',lin(0,.0025),100,1e6,1.14,1500,1.15,3e8,'p'),
];
for(const u of D.UPS)if(!u.un)u.c*=2;   /* de eerste Workshop-upgrades: elk gevecht betaalt er een paar */
/* Workshop: de eerste WL levels stijgen WG keer sneller in prijs; daarna loopt de prijs weer met de gewone groei verder */
D.WL=25;D.WG=1.045;
D.UP={}; D.UPS.forEach(u=>D.UP[u.id]=u);
D.FREE_MAX=.75;
D.CATS={a:'Attack',d:'Defense',u:'Utility'};

/* ---------- VIJANDEN ---------- */
D.EN={
 basic:{n:'Basic',hp:1,atk:1,spd:7,size:2.2,sides:4,col:'#8ea4c8',cash:1,coin:0,d:'Moves straight at the tower.'},
 fast:{n:'Fast',hp:.6,atk:.9,spd:14,size:1.8,sides:4,col:'#ffd166',cash:1.3,coin:2,d:'Twice as fast, but fragile.'},
 tank:{n:'Tank',hp:5,atk:2.2,spd:4,size:3.6,sides:4,col:'#ff7b6b',cash:3.5,coin:4,d:'Slow and very tough.'},
 ranged:{n:'Ranged',hp:1.2,atk:.8,spd:7,size:2.2,sides:4,col:'#c792ff',cash:1.8,coin:2,stop:26,d:'Keeps its distance and shoots.'},
 split:{n:'Splitter',hp:2.4,atk:1.2,spd:6,size:3,sides:4,col:'#5ce1c6',cash:2,coin:3,t:3,w:120,d:'Breaks into three fragments.'},
 mini:{n:'Fragment',hp:.4,atk:.5,spd:10,size:1.4,sides:4,col:'#5ce1c6',cash:.4,coin:0,no:1,d:'What remains of a splitter.'},
 shield:{n:'Shielded',hp:1.8,atk:1.4,spd:6,size:2.8,sides:4,col:'#6cb8ff',cash:2.5,coin:3,t:4,w:200,d:'Its shield absorbs most of the first eight hits.'},
 vamp:{n:'Vampire',hp:2,atk:1.6,spd:8,size:2.4,sides:4,col:'#ff4d88',cash:2.5,coin:4,t:6,w:300,d:'Heals itself with every hit.'},
 heal:{n:'Healer',hp:2.2,atk:.7,spd:5,size:2.6,sides:4,col:'#9dff8a',cash:3,coin:4,stop:40,t:8,w:400,d:'Repairs enemies around it.'},
 ghost:{n:'Phantom',hp:1.5,atk:1.5,spd:8,size:2.4,sides:4,col:'#e6e9ff',cash:3,coin:4,t:10,w:500,d:'Cannot be hit from time to time.'},
 anchor:{n:'Anchor',hp:4,atk:2,spd:6,size:3.2,sides:4,col:'#ffa94d',cash:4,coin:4,t:12,w:650,heavy:1,d:'Cannot be slowed or pushed back.'},
 eater:{n:'Devourer',hp:3,atk:2,spd:5,size:3,sides:4,col:'#b05cff',cash:5,coin:5,t:14,w:800,d:'Grows stronger as long as it lives.'},
 boss:{n:'Boss',hp:22,atk:4,spd:4.2,size:5.5,sides:4,col:'#ff3d5a',cash:15,coin:5,boss:1,no:1,d:'Appears every 10 waves.'},
 titan:{n:'Titan',hp:75,atk:7,spd:3.4,size:8,sides:4,col:'#ffffff',cash:60,coin:20,boss:1,heavy:1,no:1,d:'Appears every 50 waves and drops Power Cells.'},
};

/* ---------- TIERS ---------- */
/* geen laatste tier: na tier 25 groeit elke volgende tier met een vaste factor */
const tq=t=>t<=25?(t-1)*(t-1):576+48*(t-25);
/* aanval groeit per tier ongeveer zo snel als Health van de toren; was 40 en 1.09, waardoor Health na 10 uur niets meer deed */
D.TA=7;D.TA2=1.06;
D.tierHp=t=>Math.pow(60,t-1)*Math.pow(1.1,tq(t));
D.tierAtk=t=>Math.pow(D.TA,t-1)*Math.pow(D.TA2,tq(t));
D.tierCoin=t=>Math.pow(2.1,t-1);
D.tierNeed=t=>90+10*t;               /* golf op vorige tier om de volgende te openen */
/* 26 december: vijanden 15% minder leven en 10% minder schade, coins +10% en bosses in tier 1 en 2 nog eens 15% minder leven en schade (D.BE), omdat Core Burst, Charges, turrets en de andere hulp eruit zijn */
D.waveHp=w=>5.95*(1+.12*w)*Math.pow(1.026,w)*(w>600?Math.pow(1.022,w-600):1);
D.waveAtk=w=>4.5*(1+.07*w)*Math.pow(1.023,w)*(w>600?Math.pow(1.022,w-600):1);
/* begin: in tier 1 groeien vijanden per golf harder, zodat upgraden kiezen is; loopt af tot niets in tier 4 en hoger */
D.EH=.11;D.EA=.11;D.EW=120;D.EWA=60;D.EC=.7;D.B0=.2;D.BW=250;D.BT=2.6;D.SCAR=.1;D.SCAR0=.07;D.SCARX=.6;   /* SCAR: een Titan die jou verslaat houdt een deel van zijn schade voor het volgende gevecht */
D.early=(w,t,a)=>t>3?1:Math.pow(1+Math.min(w,a===D.EA?D.EWA:D.EW)*a,1-(t-1)/3);
D.S0=.12;D.SW=300;D.BE=.85;
D.soft=(k,t,w)=>(t<3?D.BE:1)*(t===1?Math.min(1,D.B0+w/D.BW)*(k==='titan'?D.BT:1):k==='titan'?Math.min(1,D.S0+w/D.SW):Math.min(1,.6+w/100));
/* coins: de standaardvijand geeft niets, alle andere en bosses wel (KC), en elke gehaalde golf betaalt (WC) */
D.KC=.55;D.WC=1.1;D.waveCoin=(w,t)=>D.WC*(1+w*.012)*D.tierCoin(t);
D.WAVE_T=16; D.WAVE_CD=4;
D.MILE=[10,25,50,75,100,150,200,300,400,500,650,800,1000,1250,1500,2000,2500,3000];
D.mileW=i=>i<D.MILE.length?D.MILE[i]:3000+500*(i-D.MILE.length+1);

/* ---------- LAB ---------- */
const L=(id,n,eff,max,c,g,t,tg,req)=>({id,n,eff,max,c,g,t,tg,req});  /* t in minuten */
D.LABS=[
 L('l_dmg','Damage',{dmg:.04},INF,200,1.16,3,1.055),
 L('l_hp','Health',{hp:.04},INF,200,1.16,3,1.055),
 L('l_coin','Coins / Kill Bonus',{coins:.03},INF,300,1.18,5,1.06),
 L('l_speed','Game Speed',{speed:.25},12,1e3,4,15,1.75),
 L('l_cash','Cash Bonus',{cash:.03},100,250,1.18,3,1.07),
 L('l_aspd','Attack Speed',{aspd:.01},60,1500,1.25,10,1.1),
 L('l_regen','Health Regen',{regen:.05},100,400,1.18,4,1.07),
 L('l_crit','Critical Factor',{critD:.02},100,2e3,1.2,8,1.07),
 L('l_lab','Lab Speed',{lab:.02},60,2e3,1.3,12,1.1),
 L('l_ws','Workshop Discount',{wsCost:-.005},60,3e3,1.28,12,1.09),
 L('l_run','Battle Discount',{runCost:-.005},60,2e3,1.28,10,1.09),
 L('l_perk','Perk Strength',{perkP:.01},50,1e4,1.3,20,1.1,{t:2}),
 L('l_perkw','Perk Frequency',{perkW:1},10,2e4,3.2,60,1.55,{t:2}),
 L('l_def','Defense Absolute',{defA:.05},100,1e3,1.18,5,1.07),
 L('l_thorn','Thorn Damage',{thorn:.01},50,1e4,1.25,15,1.1,{t:2}),
 L('l_boss','Boss Damage',{bossD:.03},100,2e4,1.2,12,1.08,{t:2}),
 L('l_orb','Orb Damage',{orbD:.04},100,2e4,1.2,12,1.08,{t:2}),
 L('l_off','Offline Income',{off:.05},30,5e3,1.5,20,1.17),
 L('l_offh','Alloy Recovery',{shards:.05},12,1e4,3,45,1.5),
 L('l_uwd','Weapon Damage',{uwD:.05},150,1e5,1.18,15,1.065,{t:3}),
 L('l_uwc','Weapon Cooldown',{uwCd:-.005},40,2e5,1.4,40,1.13,{t:3}),
 L('l_super','Super Crit Factor',{superD:.02},100,5e5,1.2,15,1.075,{t:4}),
 L('l_rend','Rend Damage',{rendD:.02},100,1e6,1.2,15,1.075,{t:5}),
 L('l_wall','Wall Health',{wall:.03},100,2e6,1.2,15,1.075,{t:5}),
 L('l_mine','Land Mine Damage',{mineD:.04},100,5e5,1.2,12,1.075,{t:4}),
 L('l_card','Card Strength',{cardP:.01},50,1e6,1.4,45,1.11,{t:4}),
 L('l_mod','Module Strength',{modP:.01},50,5e6,1.4,45,1.11,{t:5}),
 L('l_ehp','Enemy Health Reduction',{eHp:-.004},50,1e8,1.5,90,1.1,{t:6}),
 L('l_eatk','Enemy Attack Reduction',{eAtk:-.004},50,1e8,1.5,90,1.1,{t:6}),
 L('l_skip','Wave Skip',{waveSkip:.005},40,1e9,1.6,120,1.11,{t:7}),
 L('l_dust','Ascension Points',{dust:.03},100,1e8,1.3,60,1.06,{nova:1}),
 L('l_dark','Transcendence Points',{dark:.03},100,1e13,1.5,120,1.05,{sing:1}),
 L('l_eon','Omega Points',{eon:.03},100,1e20,2,240,1.04,{eter:1}),
 L('l_deep','Advanced Combat',{dmg:'^1.05',hp:'^1.05'},200,1e10,1.7,90,1.035,{t:8}),
];
D.LAB={}; D.LABS.forEach(l=>D.LAB[l.id]=l);
D.LAB_SLOTS=[0,100,400,1200,3000];

/* ---------- KAARTEN ---------- e = effect op niveau 1, s = extra per niveau (1-7) */
const C=(id,n,r,e,s)=>({id,n,r,e,s});
D.RAR=['Common','Rare','Epic','Legendary'];
D.CARDS=[
 C('c_dmg','Damage',0,{dmg:.3},{dmg:.2}), C('c_hp','Health',0,{hp:.3},{hp:.2}), C('c_aspd','Attack Speed',0,{aspd:.1},{aspd:.05}),
 C('c_regen','Health Regen',0,{regen:.4},{regen:.3}), C('c_cash','Cash',0,{cash:.3},{cash:.15}), C('c_coin','Coins',0,{coins:.15},{coins:.07}),
 C('c_range','Range',0,{range:.06},{range:.03}), C('c_defA','Plating',0,{defA:.4},{defA:.3}),
 C('c_crit','Critical',1,{critC:.03,critD:.1},{critC:.01,critD:.05}), C('c_steal','Lifesteal',1,{steal:.001},{steal:.0006}), C('c_free','Free Upgrades',1,{freeA:.05,freeD:.05,freeU:.05},{freeA:.025,freeD:.025,freeU:.025}),
 C('c_boss','Boss Hunter',1,{bossD:.4},{bossD:.25}), C('c_orb','Extra Orb',1,{orbs:1,orbD:.2},{orbD:.2}), C('c_slow','Slow Aura',1,{eSpd:-.06},{eSpd:-.02}),
 C('c_multi','Multishot',1,{multiC:.06},{multiC:.03}), C('c_mine','Land Mines',1,{mineC:.05,mineD:.5},{mineC:.01,mineD:.4}),
 C('c_defP','Fortress',2,{defP:.08},{defP:.03}), C('c_super','Super Crit',2,{superC:.04,superD:.15},{superC:.015,superD:.08}), C('c_perk','Perk Boost',2,{perkP:.25},{perkP:.1}),
 C('c_uw','Arsenal',2,{uwD:.8},{uwD:.5}), C('c_skip','Wave Skip',2,{waveSkip:.05},{waveSkip:.02}), C('c_lab','Research',2,{lab:.1},{lab:.05}),
 C('c_weak','Weaken',2,{eHp:-.12,eAtk:-.12},{eHp:-.04,eAtk:-.04}),
 C('c_phoenix','Second Wind',3,{revive:1,hp:.5},{hp:.4}), C('c_midas','Midas',3,{coins:.35},{coins:.15}), C('c_wrath','Berserker',3,{dmg:.8},{dmg:.5}), C('c_haste','Overdrive',3,{aspd:.35,uwCd:-.05},{aspd:.13,uwCd:-.02}), C('c_star','Ascendant',3,{dust:.15},{dust:.08}),
];
D.CARD={}; D.CARDS.forEach(c=>D.CARD[c.id]=c);
D.CARD_COP=[1,3,8,16,28,48,80];       /* totaal exemplaren nodig per niveau */
/* zeldzame kaarten komen weinig langs en hebben daarom minder exemplaren nodig */
D.CARD_COPS=[D.CARD_COP,D.CARD_COP,[1,2,4,7,11,16,24],[1,2,3,4,5,6,8]];D.WPN_COPS={2:[1,2,3,5,7,10,14],3:[1,2,3,4,5,6,7]};D.cop=c=>c.weapon?D.WPN_COPS[c.r]:D.CARD_COPS[c.r];   /* speciale wapens komen zelden uit een pack, dus minder exemplaren per niveau */
D.CARD_W=[80,17,2.5,.5];D.CARD_PITY=500;
D.CARD_SLOT=[0,30,80,200,400,800,1500,3000,6000,12000];
D.LVSLOT=[5,10,15,20,25,30,35,40,45,50,60,70,80,90,100];   /* levels die een gratis kaartplek geven, los van de gekochte */
D.PACK=20;

/* ---------- ULTIEME WAPENS ---------- elk drie sporen: v(L), max */
const T=(n,v,max,f)=>({n,v,max,f});
D.UWS=[
 {id:'chain',n:'Arc Lightning',col:'#7cc4ff',d:'Shots can trigger lightning that jumps between enemies.',tr:[T('Damage',L=>6*Math.pow(1.17,L),INF,'x'),T('Chance',L=>.04+.008*L,30,'p'),T('Jumps',L=>3+L,12,'i')]},
 {id:'missile',n:'Guided Missiles',col:'#ff8a5c',d:'Missiles that seek out the strongest enemies.',tr:[T('Damage',L=>18*Math.pow(1.17,L),INF,'x'),T('Quantity',L=>3+L,15,'i'),T('Cooldown',L=>60-1.5*L,24,'s')]},
 {id:'wave',n:'Shockfront',col:'#ff5c8a',d:'Hits everything on the field. Kills are worth extra coins.',tr:[T('Damage',L=>30*Math.pow(1.17,L),INF,'x'),T('Coin Bonus',L=>1.2+.08*L,30,'x'),T('Cooldown',L=>120-3*L,24,'s')]},
 {id:'gold',n:'Coin Surge',col:'#ffd166',d:'For a short time, every kill is worth far more.',tr:[T('Bonus',L=>4+.2*L,30,'x'),T('Duration',L=>12+1.2*L,25,'s'),T('Cooldown',L=>180-4*L,25,'s')]},
 {id:'chrono',n:'Stasis Field',col:'#a78bff',d:'Slows all enemies within range.',tr:[T('Slow',L=>.35+.015*L,25,'p'),T('Duration',L=>8+.8*L,25,'s'),T('Cooldown',L=>120-2.5*L,24,'s')]},
 {id:'poison',n:'Toxic Zone',col:'#8aff80',d:'Deals damage to enemies every second.',tr:[T('Damage / s',L=>5*Math.pow(1.17,L),INF,'x'),T('Duration',L=>12+1*L,25,'s'),T('Cooldown',L=>90-2*L,24,'s')]},
 {id:'hole',n:'Singularity',col:'#b05cff',d:'Pulls enemies in and holds them.',tr:[T('Size',L=>16+1.2*L,25,'m'),T('Duration',L=>8+.8*L,25,'s'),T('Cooldown',L=>150-3.2*L,25,'s')]},
 {id:'spot',n:'Tracking Beam',col:'#fff3b0',d:'Enemies in the beam take more damage and drop more coins.',tr:[T('Damage Bonus',L=>1.5+.15*L,40,'x'),T('Angle',L=>30+2*L,30,'g'),T('Coin Bonus',L=>1.2+.04*L,30,'x')]},
 {id:'dome',n:'Reactive Dome',col:'#5ce1c6',d:'Absorbs hits, then bursts.',tr:[T('Hits',L=>6+2*L,30,'i'),T('Burst Damage',L=>15*Math.pow(1.17,L),INF,'x'),T('Cooldown',L=>110-2.4*L,25,'s')]},
];
D.UW={}; D.UWS.forEach(u=>D.UW[u.id]=u);
D.UW_COST=[5,20,60,140,280,500,850,1400,2200];
D.uwCost=(tr,L)=>Math.ceil((tr===2?4:3)*Math.pow(tr===0?1.14:1.2,L));

/* ---------- MODULES ---------- */
D.MR=['Common','Rare','Epic','Legendary','Mythic','Ancestral'];
D.MRC=['#b4bdce','#3d8dff','#a34dff','#ffb42b','#ff4f6e','#3ddfb0'];
D.MT={gun:{n:'Cannon',eff:'dmg',b:.25},armor:{n:'Armor',eff:'hp',b:.25},gen:{n:'Generator',eff:'coins',b:.1},core:{n:'Core',eff:'uwD',b:.3}};
D.MNAMES={
 gun:[['Railgun',{critD:.25}],['Splitter Barrel',{multiC:.08,multiN:1}],['Pulse Driver',{aspd:.12}]],
 armor:[['Aegis Plate',{defP:.03}],['Reactive Armor',{thorn:.3}],['Nano Weave',{regen:.6,steal:.0015}]],
 gen:[['Mint Engine',{coins:.12}],['Phase Drive',{waveSkip:.06}],['Power Bank',{cash:.6,freeU:.1}]],
 core:[['Quick Loader',{uwCd:-.06}],['Capacitor',{uwT:.15}],['Disruptor',{eHp:-.06}]]};
D.MSUB={gun:{dmg:.08,aspd:.03,critC:.015,critD:.08,range:.03,superC:.015,bossD:.12,rendD:.08},armor:{hp:.08,regen:.12,defA:.15,defP:.008,thorn:.08,orbD:.15,wall:.1,steal:.0005},
 gen:{coins:.04,cash:.12,freeA:.02,freeD:.02,interest:.005,lab:.03,gems:.05,shards:.08},core:{uwD:.1,uwCd:-.015,uwT:.04,mineD:.12,eSpd:-.015,dust:.03,eAtk:-.012,stones:.03}};
D.MINV=60;
D.modCost=l=>Math.ceil(8*Math.pow(1.09,l));

/* ---------- ZEGENS (perks) ---------- */
const P=(id,n,e,max,o)=>Object.assign({id,n,e,max},o||{});
D.PERKS=[
 P('p_dmg','Damage',{dmg:.25},8),P('p_hp','Health',{hp:.25},8),P('p_coin','Coins',{coins:.12},6),P('p_cash','Cash',{cash:.3},6),
 P('p_def','Defense',{defP:.03},4),P('p_regen','Regeneration',{regen:.6},6),P('p_crit','Critical',{critC:.04,critD:.1},4),P('p_aspd','Attack Speed',{aspd:.08},5),
 P('p_orb','Extra Orb',{orbs:1},2),P('p_uw','Ultimate Damage',{uwD:.35},5),P('p_uwc','Ultimate Cooldown',{uwCd:-.06},4),P('p_free','Free Upgrades',{freeA:.08,freeD:.08,freeU:.08},4),
 P('p_boss','Boss Damage',{bossD:.35},5),P('p_abs','Plating',{defA:.5},5),P('p_int','Interest',{interest:.02},3),P('p_skip','Wave Skip',{waveSkip:.05},3),
 P('t_glass','Glass Cannon',{dmg:.8,hp:-.35},1,{x:1}),P('t_greed','Greed',{coins:.45,eHp:.5},1,{x:1}),P('t_slow','Heavy Field',{eSpd:-.25,dmg:-.2},1,{x:1}),
 P('t_wall','Stronghold',{hp:1,aspd:-.15},1,{x:1}),P('t_blood','Blood Money',{coins:.35,regen:-.6},1,{x:1}),P('t_calm','Suppression',{eAtk:-.35,cash:-.4},1,{x:1}),
];
D.PERK={}; D.PERKS.forEach(p=>D.PERK[p.id]=p);
D.PERK_EVERY=30;

/* ---------- BOMEN ----------
   Elke tak volgt hetzelfde patroon: [diepte, zijwaarts, ouder(s)]. k = sleutelsteen, kiest één van twee. */
const PAT_NOVA=[[1,0,[]],[2,-62,[0]],[2,62,[0]],[3,0,[1,2]],[3,-128,[1]],[3,128,[2]],[4,0,[3]],[4,-135,[4]],[4,135,[5]],[5,-72,[6,7]],[5,72,[6,8]],[6,-165,[9]],[6,165,[10]],[6,0,[9,10]],[7,0,[13]],[8,0,[14]]];
const PAT_SING=[[1,0,[]],[2,-70,[0]],[2,70,[0]],[3,0,[1,2]],[3,-150,[1]],[3,150,[2]],[4,-75,[3]],[4,75,[3]],[5,0,[6,7]],[6,0,[8]]];
const PAT_ETER=[[1,0,[]],[2,-80,[0]],[2,80,[0]],[3,0,[1,2]],[4,-90,[3]],[4,90,[3]],[5,0,[4,5]]];
/* knoop: [naam, effect, max, opties] */
const NOVA=[
 {id:'na',n:'Attack',col:'#ff6b6b',nodes:[
  ['Firepower',{dmg:.25},10],['Rapid Loader',{aspd:.02},10],['Precision Lens',{critD:.05},10],['Focused Fire',{dmg:'^1.15'},10],['Long Barrel',{range:.02,dpm:.05},10],['Target Lock',{critC:.01},8],
  ['Overpressure',{dmg:'^1.2'},10],['Ricochet',{multiC:.02,bounceC:.02},8],['Boss Hunter',{bossD:.1},15],['High Yield',{dmg:'^1.25'},10],['Double Critical',{superC:.01,superD:.05},10],
  ['Executioner',{critD:.8,aspd:-.15},1,{k:'na'}],['Barrage',{aspd:.3,critD:-.2},1,{k:'na'}],['Armor Breach',{rendD:.06,dmg:'^1.15'},15],['Annihilation',{dmg:'^1.35'},15],['Infinite Firepower',{dmg:'^1.4'},0]]},
 {id:'nd',n:'Defense',col:'#5cb8ff',nodes:[
  ['Reinforced Hull',{hp:.25},10],['Repair Drones',{regen:.12},10],['Hard Plating',{defA:.2},10],['Dense Core',{hp:'^1.15'},10],['Reactive Spikes',{thorn:.05},10],['Deflection',{defP:.004},10],
  ['Composite Armor',{hp:'^1.2'},10],['Orbital Guard',{orbD:.12},12],['Siphon',{steal:.0002},10],['Titanium Frame',{hp:'^1.25'},10],['Rampart',{wall:.1,defA:.2},12],
  ['Juggernaut',{hp:.8,regen:-.3},1,{k:'nd'}],['Regenerator',{regen:1.5,hp:-.15},1,{k:'nd'}],['Last Stand',{defy:.01,hp:'^1.15'},15],['Unbreakable',{hp:'^1.35'},15],['Infinite Hull',{hp:'^1.4'},0]]},
 {id:'ne',n:'Economy',col:'#ffd166',nodes:[
  ['Coin Yield',{coins:.2},10],['Cash Flow',{cash:.1},10],['Bulk Discount',{wsCost:-.015},10],['Compound Growth',{coins:'^1.1'},10],['Savings',{interest:.002},10],['Head Start',{start:1},10],
  ['High Margin',{coins:'^1.12'},10],['Dividends',{freeA:.01,freeD:.01,freeU:.01},10],['Wholesale',{runCost:-.02},10],['Reserves',{coins:'^1.15'},10],['Efficient Ascension',{dust:.05},10],
  ['Merchant',{coins:.5,dmg:-.3},1,{k:'ne'}],['Investor',{dust:.35,coins:-.15},1,{k:'ne'}],['Legacy',{keepWs:.03,coins:'^1.08'},10],['Golden Age',{coins:'^1.18'},15],['Infinite Wealth',{coins:'^1.2'},0]]},
 {id:'nt',n:'Time',col:'#6fe7ff',nodes:[
  ['Perk Automation',{aPerk:1},1],['Workshop Automation',{aWs:1},1],['Fast Research',{lab:.05},10],['Overclock',{speed:.1},5],['Night Shift',{off:.1},10],['Lab Automation',{aLab:1},1],
  ['Rush Protocol',{rush:1},1],['Extended Shift',{xp:.03},8],['Archive',{lab:'^1.07'},10],['Wave Skip',{waveSkip:.01},12],['Lean Research',{labCost:-.03},10],
  ['Turbo',{speed:.75,hp:-.2},1,{k:'nt'}],['Patience',{lab:.4,off:.5},1,{k:'nt'}],['Acceleration',{speed:.1},5],['Parallel Research',{lab:'^1.1'},12],['Infinite Knowledge',{lab:'^1.06'},0]]},
 {id:'nw',n:'Weapons',col:'#c07bff',nodes:[
  ['Weapon Systems',{uwD:.2},10],['Cooling',{uwCd:-.01},10],['Sustained Fire',{uwT:.03},10],['Heavy Ordnance',{uwD:'^1.15'},10],['Minefield',{mineD:.15},12],['Orbital Strike',{orbD:.15},12],
  ['Overcharge',{uwD:'^1.2'},10],['Salvage',{stones:.04},10],['Suppression',{eSpd:-.01},10],['Critical Mass',{uwD:'^1.25'},10],['Quick Cycle',{uwCd:-.01},12],
  ['Artillery',{uwD:1.5,dmg:-.3},1,{k:'nw'}],['Resonance',{uwT:.3,uwCd:-.12,uwD:-.3},1,{k:'nw'}],['Weakening',{eHp:-.01},15],['Superconductor',{uwD:'^1.35'},15],['Infinite Arsenal',{uwD:'^1.4'},0]]},
 {id:'nf',n:'Fortune',col:'#7dffa8',nodes:[
  ['Gem Finder',{gems:.08},10],['Card Mastery',{cardP:.02},10],['Scavenger',{shards:.1},10],['Extra Card Slot',{cardS:1},1],['Early Perks',{perkW:1},5],['Fine Tuning',{modP:.02},10],
  ['Wider Choice',{perkN:1},1],['Stronger Perks',{perkP:.03},10],['Dulled Claws',{eAtk:-.01},15],['Second Card Slot',{cardS:1},1],['Masterwork',{modP:.03},10],
  ['Collector',{cardP:.25},1,{k:'nf'}],['Engineer',{modP:.3},1,{k:'nf'}],['Rich Veins',{gems:.08,stones:.03},15],['Good Fortune',{cardP:.02,modP:.02},15],['Infinite Fortune',{dmg:'^1.12',hp:'^1.12',coins:'^1.06'},0]]},
];
const SING=[
 {id:'sg',n:'Force',col:'#ff7b9c',nodes:[['Bent Space',{dmg:'^1.5'},10],['Compression',{dmg:'^1.6'},10],['Tidal Force',{uwD:'^1.6'},10],['Collapse',{dmg:'^1.8'},10],['Pinpoint',{critD:.15},20],['Titan Slayer',{bossD:.25},20],['Accretion',{dmg:'^2'},10],['Jet Stream',{uwD:'^2'},10],['Event Horizon',{eHp:-.02},15],['Infinite Force',{dmg:'^2'},0]]},
 {id:'sh',n:'Stability',col:'#6fb5ff',nodes:[['Frozen Hull',{hp:'^1.5'},10],['Inertia',{hp:'^1.6'},10],['Closed Loop',{regen:'^1.5'},10],['Absolute Zero',{hp:'^1.8'},10],['Resistance',{defA:'^1.4'},15],['Void Wall',{wall:.25},20],['Impenetrable',{hp:'^2'},10],['Pacify',{eAtk:-.02},15],['Failsafe',{revive:1},2],['Infinite Stability',{hp:'^2'},0]]},
 {id:'si',n:'Growth',col:'#ffd98a',nodes:[['Coin Leak',{coins:'^1.25'},10],['Efficient Ascent',{dust:'^1.2'},10],['Old Knowledge',{lab:'^1.12'},10],['Coin Flood',{coins:'^1.3'},10],['Deep Discount',{wsCost:-.025},15],['Rich Ascent',{dust:'^1.25'},10],['Memory',{keepWs:.05},8],['Recycling',{gems:.15,stones:.1,shards:.2},10],['Prosperity',{coins:'^1.35'},12],['Infinite Growth',{coins:'^1.25',dust:'^1.12'},0]]},
 {id:'sj',n:'Automation',col:'#8dffd2',nodes:[['Eternal Cycle',{aNova:1},1],['Flying Start',{start:3},10],['Faster Clock',{speed:.2},5],['Leap Forward',{startW:10},10],['Card Memory',{cardP:.05},10],['Module Memory',{modP:.05},10],['Wave Breaker',{waveSkip:.015},10],['Full Choice',{perkN:1},1],['Rich Transcendence',{dark:'^1.15'},10],['Infinite Cycle',{dark:'^1.1'},0]]},
];
const ETER=[
 {id:'et',n:'Law of Force',col:'#fff1a8',nodes:[['First Law',{dmg:'^4',hp:'^4'},5],['Perpetual Fire',{dmg:'^5'},8],['Perpetual Hull',{hp:'^5'},8],['Perpetual Arsenal',{uwD:'^5'},8],['Broken Limits',{critD:.5},10],['Solid Ground',{defP:.004},5],['Infinite Power',{dmg:'^4',hp:'^4'},0]]},
 {id:'eu',n:'Law of Wealth',col:'#ffb45c',nodes:[['Second Law',{coins:'^2'},5],['Ascension Seed',{dust:'^1.8'},8],['Transcendence Seed',{dark:'^1.6'},8],['Perpetual Yield',{coins:'^2.2'},8],['Deep Reserves',{gems:.3,stones:.3,shards:.5},8],['Perpetual Research',{lab:'^1.35'},8],['Infinite Yield',{coins:'^1.6',dust:'^1.4'},0]]},
 {id:'ev',n:'Law of Time',col:'#a9b7ff',nodes:[['Third Law',{aSing:1},1],['Prime Clock',{speed:.25},4],['Preservation',{keepWs:.1},5],['Far Start',{startW:25},8],['Final Card Slots',{cardS:1},2],['Wave Runner',{waveSkip:.03},5],['Infinite Time',{eon:'^1.15'},0]]},
];
const NOVA_C=[0,1,3,12,60,350,2500,3e4,6e5], SING_C=[0,1,4,20,120,900,1e4], ETER_C=[0,1,3,12,60,400];
function buildTree(specs,pat,costs,step,inf){
  const nodes=[]; const by={};
  specs.forEach((b,bi)=>{
    const ang=-Math.PI/2+bi*2*Math.PI/specs.length;
    b.nodes.forEach((s,i)=>{
      const [dep,lat,par]=pat[i]; const o=s[3]||{}; const r=70+dep*step;
      const max=s[2]||INF;
      const g=max===1?1:max>=INF?inf:max<=5?2.4:max<=8?1.9:max<=10?1.7:max<=12?1.55:max<=15?1.45:1.35;
      const node={id:b.id+i,n:s[0],eff:s[1],max,c:costs[dep]*(max===1?4:1),g,k:o.k,b:bi,col:b.col,dep,
        par:par.map(p=>b.id+p),x:Math.cos(ang)*r-Math.sin(ang)*lat,y:Math.sin(ang)*r+Math.cos(ang)*lat};
      nodes.push(node); by[node.id]=node;
    });
  });
  return {nodes,by,specs};
}
D.TREES={nova:buildTree(NOVA,PAT_NOVA,NOVA_C,118,2.2),sing:buildTree(SING,PAT_SING,SING_C,118,2.6),eter:buildTree(ETER,PAT_ETER,ETER_C,125,3)};
D.PRES={
 nova:{n:'Ascension',cur:'dust',cn:'Ascension Points',ab:'AP',verb:'Ascend',col:'#46b8ff',lose:'Resets: coins and workshop levels.'},
 sing:{n:'Transcendence',cur:'dark',cn:'Transcendence Points',ab:'TP',verb:'Transcend',col:'#b07bff',lose:'Resets: coins, workshop, Ascension Points and the Ascension tree.'},
 eter:{n:'Omega',cur:'eons',cn:'Omega Points',ab:'OP',verb:'Start Omega',col:'#ffd24a',lose:'Resets: everything from Ascension and Transcendence.'},
};
D.KEEP='You keep: lab, cards, weapons, modules, tiers and goals.';
D.DUST0=4e4;D.FIRST_AP=4;   /* eerste Ascension: rond level 15, met genoeg punten voor een paar knopen */
D.dustFor=c=>c<D.DUST0?0:Math.pow(c/1.3e5,.36)*3;
D.DARK0=300;D.FIRST_TP=3;   /* eerste Transcendence: rond 35 tot 50 uur */
D.darkFor=d=>d<D.DARK0?0:Math.pow(d/D.DARK0,.42)*2;
D.EON0=150;D.FIRST_OP=2;   /* eerste Omega: rond 190 tot 220 uur */
D.eonFor=k=>k<D.EON0?0:Math.pow(k/D.EON0,.42)*2;

/* ---------- BEPROEVINGEN ---------- mod = regels, r = beloning per niveau */
D.TRIALS=[
 {id:'b_glass',n:'Glass Tower',d:'Your health is divided by 10.',mod:{hp:-.9},r:{hp:'^1.25'}},
 {id:'b_slow',n:'Low Power',d:'You shoot half as fast.',mod:{aspd:-.5},r:{aspd:.03}},
 {id:'b_poor',n:'Budget Cuts',d:'You earn 80% less cash.',mod:{cash:-.8},r:{coins:'^1.1'}},
 {id:'b_swift',n:'Rush Hour',d:'Enemies are twice as fast.',mod:{eSpd:1},r:{dmg:'^1.25'}},
 {id:'b_nouw',n:'Disarmed',d:'Ultimate weapons do not work.',rule:'nouw',r:{uwD:'^1.3'}},
 {id:'b_noperk',n:'No Perks',d:'You get no perks.',rule:'noperk',r:{perkP:.04}},
 {id:'b_boss',n:'Boss Rush',d:'A boss appears every 5 waves.',rule:'boss',r:{bossD:.15}},
 {id:'b_nocard',n:'Bare Hands',d:'Cards and modules do not work.',rule:'nocard',r:{cardP:.03,modP:.03}},
 {id:'b_dark',n:'Blackout',d:'Half range, and enemies hit twice as hard.',mod:{range:-.5,eAtk:1},r:{dust:'^1.12'}},
 {id:'b_all',n:'Worst Case',d:'Half health and attack speed, enemies are faster and tougher.',mod:{hp:-.5,aspd:-.5,eSpd:.5,eHp:1},r:{dark:'^1.12'}},
];
D.TRIAL={}; D.TRIALS.forEach(t=>D.TRIAL[t.id]=t);
D.TRIAL_MAX=INF;
D.trialTier=l=>3+l;  D.trialWave=l=>80+10*l;

/* ---------- PRESTATIES ---------- */
const A=(id,n,stat,u,vals)=>({id,n,stat,u,vals});
D.ACH=[
 A('a_kill','Exterminator','kills','enemies destroyed',[100,1e3,1e4,1e5,5e5,2e6,1e7,5e7]),
 A('a_boss','Boss Hunter','bosses','bosses destroyed',[5,50,250,1e3,5e3,2e4,1e5]),
 A('a_wave','Survivor','waves','waves cleared',[50,500,5e3,2e4,1e5,3e5,1e6]),
 A('a_best','High Point','bestWave','highest wave',[25,50,100,200,300,500,750,1000,1500,2000]),
 A('a_tier','Climber','tier','tier reached',[2,3,4,5,6,8,10,12,14,16,18,20]),
 A('a_coin','Tycoon','coins','coins earned',[1e4,1e6,1e8,1e10,1e13,1e16,1e20,1e25,1e30]),
 A('a_run','Persistent','runs','battles',[5,25,100,500,2e3]),
 A('a_nova','Ascended','novas','Ascensions',[1,3,10,25,75,200]),
 A('a_sing','Transcended','sings','Transcendences',[1,3,10,25,60]),
 A('a_eter','Omega','eters','Omega resets',[1,3,10,25]),
 A('a_card','Collector','cards','card levels',[5,20,50,100,150,190]),
 A('a_lab','Researcher','labs','research completed',[5,25,100,300,800,1500,2500]),
 A('a_uw','Arsenal','uws','weapons unlocked',[1,3,5,7,9]),
 A('a_gem','Catcher','comets','gem drops caught',[1,10,50,250,1000]),
 A('a_trial','Challenger','trials','challenges cleared',[1,10,30,75,150]),
];
/* ---------- QUESTS ---------- b = gewoon tempo per uur aan het begin; daarna telt het eigen tempo van de speler */
D.QK={kills:{n:'Destroy {0} enemies',b:1500},waves:{n:'Clear {0} waves',b:150},bosses:{n:'Destroy {0} bosses',b:12},runUps:{n:'Buy {0} battle upgrades',b:250},wsUps:{n:'Buy {0} Workshop upgrades',b:20},coins:{n:'Earn {0} coins',b:1500},runs:{n:'Finish {0} battles',b:8},
 comets:{n:'Collect the Gem Courier {0} times',b:4},labs:{n:'Complete {0} research projects',b:3,on:(S,G)=>G.labUnlocked()},perksGot:{n:'Choose {0} perks',b:4,on:S=>S.st.bestWave>=30}};
for(const k in D.EN)if(!D.EN[k].boss){D.EN[k].q='k_'+k;if(k!=='basic')D.QK['k_'+k]={n:'Destroy {0} enemies of type '+D.EN[k].n,b:0};}
/* opdrachten met een voorwaarde: tellen alleen in gevechten waarin je in de categorieen 'no' niets hebt gekocht; h = zwaar */
for(const [id,b,no,h,n] of [['x_wd','waves','d',0,'Clear {0} waves without buying Defense upgrades'],['x_wa','waves','a',0,'Clear {0} waves without buying Attack upgrades'],['x_wu','bosses','u',0,'Destroy {0} bosses without buying Utility upgrades'],['x_kd','kills','d',0,'Destroy {0} enemies without buying Defense upgrades'],
 ['x_oa','waves','du',1,'Clear {0} waves while buying only Attack upgrades'],['x_od','waves','au',1,'Clear {0} waves while buying only Defense upgrades'],['x_ba','bosses','a',1,'Destroy {0} bosses without buying Attack upgrades'],['x_bo','bosses','du',1,'Destroy {0} bosses while buying only Attack upgrades']])D.QK[id]={n,b:0,of:b,no,h};
D.QH=[[1.25,1.75,2.5],[1.25,1.75,2.5],[1,1.25,1.5],[2.5]];D.QG=8;D.QX=22;   /* uren tempo per plek (3e = voorwaarde, 4e = zwaar), gems per uur gewoon en met voorwaarde */
/* Speed quest: altijd precies een, zonder klok. min = hoeveel minuten gewoon spelen het doel kost, g = gems */
D.SPQ={ids:['kills','waves','bosses','runUps','coins'],min:[8,10,12],g:1};
D.nice=x=>{x=Math.max(1,x);if(x<20)return Math.round(x);const p=Math.pow(10,Math.floor(Math.log10(x))-1);return Math.round(x/p/5)*5*p||x;};
const sumv=o=>Object.values(o).reduce((a,b)=>a+b,0);
D.MAIN=[{n:'Buy 5 upgrades during a battle',v:S=>S.st.runUps,add:1,goal:5,p:1,s:'home'},{n:'Reach wave 25',v:S=>S.st.bestWave,goal:25,g:20,s:'home'},{n:'Buy 5 upgrades in the Workshop',v:S=>sumv(S.ws),add:1,goal:5,p:1,s:'workshop'},{n:'Open 3 card packs',v:S=>S.st.packs,add:1,goal:3,g:20,s:'cards'},{n:'Reach wave 40',v:S=>S.st.bestWave,goal:40,p:1,s:'home'},
 {n:'Complete a research project in the Lab',v:S=>S.st.labs,lk:'lab',goal:1,g:20,s:'lab'},{n:'Reach tier 2',v:S=>S.maxTier,goal:2,p:2,s:'home'},{n:'Equip a module',v:S=>Object.values(S.modEq).filter(x=>x).length,lk:'modules',goal:1,g:30,s:'modules'},{n:'Unlock an ultimate weapon',v:S=>Object.keys(S.uw).length,lk:'uw',goal:1,p:2,s:'uw'},{n:'Ascend for the first time',v:S=>S.st.novas,lk:'tree',goal:1,p:3,s:'tree'},{n:'Unlock 5 skills in the Skill Tree',v:S=>Object.keys(S.tree.nova).length,lk:'tree',goal:5,p:2,s:'tree'}];

/* ---------- UITLEG ---------- een korte zin per kaart, onderzoek en module; getallen staan in de tooltip */
const DC={c_dmg:'Every shot hits harder.',c_hp:'The tower can take more damage.',c_aspd:'The tower shoots faster.',c_regen:'The tower repairs itself faster.',c_cash:'More cash to spend during a battle.',c_coin:'More coins from enemies and waves.',c_range:'The tower reaches enemies earlier.',c_defA:'Every hit on the tower is weakened by a larger fixed amount.',
 c_crit:'Shots are more often critical, and criticals hit harder.',c_steal:'Damage heals the tower. Less from enemies with far more health than the tower.',c_free:'Chance per wave, separately for Attack, Defense and Utility.',c_boss:'Bosses and titans go down faster.',c_orb:'Adds an orb that circles the tower and damages enemies.',c_slow:'All enemies move slower.',c_multi:'Shots hit several targets more often.',c_mine:'Destroyed enemies leave stronger mines more often.',
 c_defP:'Blocks a larger share of all damage.',c_super:'Chance that a critical shot becomes super critical.',c_perk:'Not for Extra Orb and perks with a downside.',c_uw:'All ultimate weapons deal more damage.',c_skip:'Never skips a boss wave. Skipped waves pay most of their coins.',c_lab:'Research finishes sooner.',c_weak:'Enemies have less health and hit softer.',
 c_phoenix:'Once per battle, the tower comes back after it falls.',c_midas:'A large boost to all coins.',c_wrath:'A large boost to all damage.',c_haste:'Faster shooting and shorter weapon cooldowns.',c_star:'More points from every Ascension.'};
for(const c of D.CARDS)c.d=DC[c.id]||'';
const DL={l_dmg:'Permanently raises the damage of every shot.',l_hp:'Permanently raises the health of the tower.',l_coin:'Permanently raises all coins you earn.',l_speed:'Raises the maximum game speed.',l_cash:'More cash during battles.',l_aspd:'The tower shoots faster.',l_regen:'The tower repairs itself faster.',l_crit:'Critical shots hit harder.',l_lab:'All research goes faster.',l_ws:'Workshop upgrades cost fewer coins.',l_run:'Battle upgrades cost less cash.',l_perk:'Perks give a stronger bonus.',l_perkw:'You get perks after fewer waves.',l_def:'Removes a larger fixed amount from every hit.',l_thorn:'Attackers lose more health when they hit you.',l_boss:'More damage against bosses and titans.',l_orb:'Orbs hit harder.',l_off:'Earn a little more while the game is closed, up to 10% of your normal income.',l_offh:'More Alloy to upgrade modules.',l_uwd:'All ultimate weapons deal more damage.',l_uwc:'Ultimate weapons recharge sooner.',l_super:'Super crits hit harder.',l_rend:'Every tear in the armor of an enemy counts for more.',l_wall:'The wall around the tower holds longer.',l_mine:'Land mines explode with more force.',l_card:'All equipped cards are stronger.',l_mod:'All equipped modules are stronger.',l_ehp:'Enemies have less health.',l_eatk:'Enemies hit softer.',l_skip:'Waves are skipped more often.',l_dust:'More points from every Ascension.',l_dark:'More points from every Transcendence.',l_eon:'More points from every Omega.',l_deep:'Multiplies damage and health with every level.'};
for(const l of D.LABS)l.d=DL[l.id]||'';
D.MT.gun.d='Raises the damage of the tower.';D.MT.armor.d='Raises the health of the tower.';D.MT.gen.d='Raises all coins you earn.';D.MT.core.d='Raises the damage of ultimate weapons.';
const DM={gun:['Critical shots hit harder.','Shots split over more targets.','The tower shoots faster.'],armor:['Blocks a share of all damage.','Attackers lose more health when they hit you.','Repairs the tower and returns damage as health.'],gen:['Extra coins on top of the main bonus.','Skips waves more often.','More cash and more free upgrades.'],core:['Weapons recharge sooner.','Weapons stay active longer.','Enemies have less health.']};
for(const t in DM)DM[t].forEach((x,i)=>D.MNAMES[t][i][2]=x);

root.LK=root.LK||{}; root.LK.D=D;
if(typeof module!=='undefined') module.exports=D;
})(typeof window!=='undefined'?window:globalThis);
