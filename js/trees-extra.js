/* VECTOR BASTION - uitbreiding van de drie bomen. Laden na data.js en voor core.js.
   Voegt knopen toe aan D.TREES en regels aan D.EFF. Bestaande knopen en hun id's veranderen niet.
   Nieuw in een knoop:  all:1  = alle ouders zijn nodig (standaard is één ouder genoeg)
                        k      = sluitsteengroep, je kiest er één per groep
                        big:1  = grote knoop (groter tekenen)
                        nolink:1 = geen lijnen naar de ouders tekenen
   Regels (id begint met x) hebben een tekst t met {v} en een uitleg h voor de code. */
(function (root) {
'use strict';
function extend(D) {
/* ---------- REGELS ---------- alle waarden zijn optelbaar over knopen en niveaus.
   p:1 = {v} is een percentage. cap = hoogste totaal. h = wanneer en hoe toepassen. */
const R=(id,t,h,o)=>{D.EFF[id]=Object.assign({n:t.replace('{v}%','').replace('{v}',''),t,h,rule:1},o||{});};
R('xFirst','First shot at each enemy deals +{v}% damage','treffer: vijand nog niet eerder geraakt, schade x(1+v)',{p:1});
R('xExec','Destroys enemies below {v}% health, bosses too','elke schade: daarna hp <= v*maxHp, ook bazen',{p:1,cap:.4});
R('xRamp','+{v}% damage per second of firing, max 20 stacks','tik: teller s van 0 tot 20, schade x(1+v*s)',{p:1});
R('xOver','{v}% of overkill damage hits the nearest enemy','dood door schot: rest*v op dichtstbijzijnde vijand, springt door zolang er vijanden sterven',{p:1,cap:1});
R('xFar','Shots deal +{v}% damage in the outer 30% of your range','treffer: afstand > 0,7*bereik, schade x(1+v)',{p:1});
R('xNear','Shots deal +{v}% damage in the inner 30% of your range','treffer: afstand < 0,3*bereik, schade x(1+v)',{p:1});
R('xNth','Every tenth shot deals +{v}% damage','schot: teller, schade x(1+v)',{p:1});
R('xRapCrit','+{v}% critical chance during rapid fire','treffer: tijdens snelvuur critC + v',{p:1});
R('xBounceUp','+{v}% damage per bounce','stuiter: schade x(1+v)^stuiternummer',{p:1});
R('xSplit','Critical hits have {v}% chance to fire again','kritieke treffer door gewoon schot: kans v op een extra schot, dat zelf niet splitst',{p:1,cap:.5});
R('xWaveHeal','Restore {v}% health each wave','golfstart: hp += v*maxHp',{p:1,cap:1});
R('xLowRegen','+{v}% regeneration below 40% health','tik: hp < 0,4*maxHp, herstel x(1+v)',{p:1});
R('xHitCap','Hits deal at most {v}% of your health','klap: laagste waarde van alle bronnen telt, niet optellen',{p:1,min:1});
R('xWrath','+{v}% damage below 50% health','treffer: hp < 0,5*maxHp, schade x(1+v)',{p:1});
R('xOverheal','Excess regeneration becomes a shield, max {v}% of health','tik: overschot van herstel naar schild, hoogstens v*maxHp, schild vangt eerst op',{p:1,cap:1});
R('xWallThorn','+{v}% thorn damage while the wall stands','klap: wallHp > 0, doornschade x(1+v)',{p:1});
R('xThornAura','Nearby enemies take {v}% of thorn damage per second','tik per seconde: afstand < 0,5*bereik, doornschade*v (bazen een tiende)',{p:1});
R('xShockSlow','Shockwaves slow by {v}%','schokgolf: snelheid x(1-v), niet op heavy',{p:1,cap:.6});
R('xMineSplit','Mines have {v}% chance to leave another mine','mijnontploffing: kans v op nieuwe mijn, die zelf niet splitst',{p:1,cap:.8});
R('xOrbBoss','Orbs remove {v}% boss health per second','satelliet raakt baas: hooguit 1x per seconde v*maxHp',{p:1,cap:.05});
R('xGold','{v}% of enemies give 20x coins','vijand maken: kans v, geen baas, coin x20, gouden kleur',{p:1,cap:.1});
R('xMile','Every 100 waves pays {v} extra waves of coins','golf%100==0: glans van de laatste golf * v');
R('xRecord','+{v}% coins beyond your best wave','glans: golf > record aan het begin van dit gevecht, x(1+v)',{p:1});
R('xRecDust','+{v}% AP after a new best wave','Supernova: in deze ronde een sfeerrecord verbeterd, dust x(1+v)',{p:1});
R('xCash','{v}% of unspent cash becomes coins','einde gevecht: min(vonken*v, 0,1*glans van dit gevecht)',{p:1,cap:.5});
R('xFree2','Free upgrades have {v}% chance to count twice','gratis upgrade: kans v op +2 in plaats van +1',{p:1,cap:1});
R('xGem','Bosses have {v}% chance for an extra gem','baas dood: kans v op +1 gems',{p:1,cap:.5});
R('xStart','Start at {v}% of your best wave','start: golf = max(startW, v*record), geen glans voor overgeslagen golven',{p:1,cap:.5});
R('xEarly','+{v}% game speed until half your best wave','step: golf < 0,5*record, extra stap met kans v, boven op het maximum',{p:1,cap:1});
R('xPassive','Always earn {v}% of your coin income','tickLabs: rate.cpm*v/60*dt, niet offline',{p:1,cap:.25});
R('xLab2','Research has {v}% chance to count twice','lab klaar: kans v op +1 extra niveau, niet boven max',{p:1,cap:.5});
R('xUwEcho','Ultimate weapons have {v}% chance to repeat','activering: kans v op een tweede keer; bij een wapen met een duur is de duur dubbel, niet voor Kettingflits en Zoeklicht',{p:1,cap:.7});
R('xUwCrit','Ultimate weapons use {v}% of critical chance','wapenschade: kans critC*v, schade x critD',{p:1,cap:1});
R('xUwPair','+{v}% ultimate weapon damage while two are active','wapenschade: 2 of meer wapens met een duur actief, x(1+v)',{p:1});
R('xKillCd','Kills cut ultimate weapon cooldowns by {v}s','dood: afkoeltimers - v',{d:3,cap:.15});
R('xPerk2','Perks have {v}% chance to count twice','zegen kiezen: kans v op 2 niveaus, niet boven max',{p:1,cap:.5});
R('xCardAll','+{v}% damage and health per maxed card','statistieken: dmg en hp x(1+v)^aantal kaarten op max',{p:1});
/* koppelingen: een stat versterkt een andere. "vertienvoudiging" = log10 van de totale vermenigvuldiger */
R('xHpDmg','+{v}% damage per 10x health','statistieken: dmg x(1+v)^log10(hp-vermenigvuldiger)',{p:1,link:1});
R('xDmgHp','+{v}% health per 10x damage','statistieken: hp x(1+v)^log10(dmg-vermenigvuldiger); reken met waarden voor alle koppelingen',{p:1,link:1});
R('xCritUw','{v}% of critical factor boosts ultimate weapons','statistieken: uwD x(1+v*(critD-1))',{p:1,link:1});
R('xCoinDmg','+{v}% damage per 10x coin bonus','statistieken: dmg x(1+v)^log10(coins-vermenigvuldiger)',{p:1,link:1});
R('xLabDust','+{v}% AP per 10x lab speed','Supernova: dust x(1+v)^log10(lab-vermenigvuldiger)',{p:1,link:1});
R('xSpeedCoin','+{v}% coins per 1x speed above 2x','statistieken: coins x(1+v*(speed-2)), speed = maximale snelheid',{p:1,link:1});
R('xRegenUw','+{v}% ultimate weapon damage per 10x regeneration','statistieken: uwD x(1+v)^log10(regen-vermenigvuldiger)',{p:1,link:1});
R('xBreadth','+{v}% damage, health, coins per branch with 60 levels','statistieken: x(1+v)^aantal takken; eindeloze knopen tellen voor hooguit 10',{p:1,link:1});
R('xFocus','+{v}% damage per 10 levels in your highest branch','statistieken: dmg x(1+v)^(niveaus in de hoogste tak/10); eindeloze knopen tellen voor hooguit 10',{p:1,link:1});
/* sluitsteenregels */
R('xNoMulti','Multishot disabled','schot: multiC = 0',{flag:1});
R('xAbsCrit','Double critical chance, other hits deal half','treffer: critC x2 (hoogstens 100%), niet kritiek = schade x0,5',{flag:1});
R('xSlowUw','Double ultimate weapon cooldowns','afkoeltijd x2, na alle kortingen',{flag:1});
R('xGamble','-25% coins until your best wave','glans: golf <= record aan het begin, x0,75',{flag:1});
R('xOnlyBoss','Only bosses give coins, 35x as many','dood: glans x0 voor gewoon, x35 voor bazen',{flag:1});
R('xSecond','Two keystones per group in Ascension','boom: maximum per k-groep is 2 in plaats van 1, alleen in nova',{flag:1});

/* ---------- SUPERNOVA ----------
   Per tak: linkerarm 0-5, rechterarm 6-11, kroon 12-18. Getallen in ouders: 'b7' = bestaande knoop 7. */
const P_NOVA=[[5,-195,['b7']],[6,-262,[0]],[7,-215,[1]],[7,-335,[1]],[8,-275,[2,3]],[9,-275,[4]],
 [5,195,['b8']],[6,262,[6]],[7,215,[7]],[7,335,[7]],[8,275,[8,9]],[9,275,[10]],
 [9,-85,['b15']],[9,85,['b15']],[10,0,[12,13]],[11,-150,[14]],[11,0,[14]],[11,150,[14]],[12,0,[15,16,17]]];
const B={big:1};
const N={
na:[
 ['Boss Damage',{bossD:.08},12],['Overkill',{xOver:.03},10],['Rend Damage',{rendD:.05},12],['Tenth Shot',{xNth:.15},12],['Overkill Transfer',{xOver:.15,dmg:'^1.2'},4,B],['Execute',{xExec:.02},5,B],
 ['Damage per Meter',{dpm:.08},12],['Long Range Damage',{xFar:.05},10],['Rapid Fire Critical',{xRapCrit:.01},10],['Rapid Fire Chance',{rapidC:.005},10],['Sustained Fire',{xRamp:.01,aspd:.02},4,B],['Split Shot',{xSplit:.03},6,B],
 ['Damage Amplifier II',{dmg:'^1.2'},12],['Critical Factor II',{critD:.06},15],['Damage Amplifier III',{dmg:'^1.25'},12],
 ['Single Barrel',{dmg:4,xNoMulti:1},1,{k:'na2'}],['All or Critical',{critD:.6,xAbsCrit:1},1,{k:'na2'}],['Specialist',{xFocus:.12,hp:-.4},1,{k:'na2'}],['Infinite Assault',{dmg:'^1.3',bossD:.02},0]],
nd:[
 ['Thorn Damage II',{thorn:.05},12],['Thorn Field',{xThornAura:.001},10],['Armor Plating',{defA:.15},12],['Last Stand',{xWrath:.05},12],['Thorn Field Amplifier',{xThornAura:.005,thorn:.1},4,B],['Scorched Ground',{xWrath:.15,xMineSplit:.05},5,B],
 ['Regeneration II',{regen:.12},12],['Overheal Shield',{xOverheal:.03},10],['Wave Recovery',{xWaveHeal:.01},10],['Emergency Repair',{xLowRegen:.15},10],['Shield Capacity',{xOverheal:.1,regen:'^1.15'},4,B],['Damage Limiter',{xHitCap:.35},1,B],
 ['Health Amplifier II',{hp:'^1.2'},12],['Wall Strength II',{wall:.08},15],['Health Amplifier III',{hp:'^1.25'},12],
 ['Second Life',{revive:1,hp:-.4},1,{k:'nd2'}],['Fortified Wall',{wall:2,xWallThorn:1,regen:-.6},1,{k:'nd2'}],['Berserker',{xWrath:3,defA:-.5},1,{k:'nd2'}],['Infinite Fortitude',{hp:'^1.3',regen:.05},0]],
ne:[
 ['Cash Bonus II',{cash:.1},12],['Cash Conversion',{xCash:.01},10],['Battle Discount II',{runCost:-.01},10],['Double Upgrade',{xFree2:.03},10],['Cash Exchange',{xCash:.05,cash:'^1.2'},4,B],['Upgrade Surplus',{xFree2:.1,freeU:.02},5,B],
 ['Bounty Targets',{xGold:.0005},10],['Coin Bonus II',{coins:.04},12],['Centennial Bonus',{xMile:.3},10],['Record Bonus',{xRecord:.03},10],['Bounty Hunter',{xGold:.003,coins:'^1.05'},4,B],['Milestone Payout',{xMile:1.5,xRecord:.05},5,B],
 ['Coin Amplifier III',{coins:'^1.08'},12],['Workshop Discount II',{wsCost:-.01},12],['Coin Amplifier IV',{coins:'^1.1'},12],
 ['High Stakes',{xRecord:3,xGamble:1},1,{k:'ne2'}],['Boss Contract',{xOnlyBoss:1},1,{k:'ne2'}],['War Economy',{xCoinDmg:.35,coins:-.3},1,{k:'ne2'}],['Infinite Capital',{coins:'^1.12'},0]],
nt:[
 ['Wave Skip II',{waveSkip:.004},10],['Starting Wave',{startW:2},10],['Early Game Speed',{xEarly:.03},10],['Quick Start',{xStart:.01},8],['Advanced Start',{xStart:.03,startW:5},4,B],['Fast Forward',{xEarly:.08},5,B],
 ['Lab Speed II',{lab:.04},12],['Lab Discount II',{labCost:-.015},10],['Double Research',{xLab2:.015},10],['Offline Income II',{off:.08},12],['Passive Income',{xPassive:.01},5,B],['Passive Income II',{xPassive:.02},4,B],
 ['Lab Amplifier III',{lab:'^1.06'},12],['Wave Skip III',{waveSkip:.005},10],['Lab Amplifier IV',{lab:'^1.08'},12],
 ['Time Is Money',{xSpeedCoin:.12,lab:-.25},1,{k:'nt2'}],['Research Focus',{xLabDust:.4,speed:-.5},1,{k:'nt2'}],['Slow Field',{eSpd:-.2,aspd:-.15},1,{k:'nt2'}],['Infinite Research',{lab:'^1.04',off:.02},0]],
nw:[
 ['Mine Damage II',{mineD:.12},12],['Secondary Mine',{xMineSplit:.02},10],['Shock Slow',{xShockSlow:.01},10],['Orb Damage II',{orbD:.12},12],['Seismic Charge',{xShockSlow:.06,mineD:'^1.2'},4,B],['Boss Orbs',{xOrbBoss:.002},5,B],
 ['Weapon Damage II',{uwD:.1},12],['Weapon Critical',{xUwCrit:.02},10],['Cooldown on Kill',{xKillCd:.003},10],['Weapon Synergy',{xUwPair:.04},10],['Fire Control',{xUwCrit:.1,uwD:'^1.15'},4,B],['Weapon Echo',{xUwEcho:.03},6,B],
 ['Weapon Amplifier III',{uwD:'^1.2'},12],['Weapon Duration II',{uwT:.02},12],['Weapon Amplifier IV',{uwD:'^1.25'},12],
 ['Heavy Ordnance',{uwD:7,xSlowUw:1},1,{k:'nw2'}],['Combined Arms',{xUwPair:1.5,dmg:-.4},1,{k:'nw2'}],['Regenerative Weapons',{xRegenUw:.35,regen:-.4},1,{k:'nw2'}],['Infinite Firepower',{uwD:'^1.3'},0]],
nf:[
 ['Gem Bonus II',{gems:.05},12],['Boss Gems',{xGem:.01},10],['Alloy Bonus II',{shards:.08},12],['Module Power III',{modP:.01},10],['Gem Hunter',{xGem:.04,gems:'^1.08'},4,B],['Power Cell Bonus',{stones:.05,shards:.1},5,B],
 ['Perk Power II',{perkP:.02},10],['Double Perk',{xPerk2:.01},10],['Card Power II',{cardP:.01},10],['Card Mastery',{xCardAll:.002},10],['Perk Surplus',{xPerk2:.05,perkP:.03},4,B],['Full Collection',{xCardAll:.006},5,B],
 ['Balanced Growth',{dmg:'^1.1',hp:'^1.1'},12],['Salvage Bonus',{shards:.08,gems:.03},12],['Ascension Yield',{coins:'^1.05',dust:.03},12],
 ['Extended Loadout',{cardS:2,cardP:-.2},1,{k:'nf2'}],['Generalist',{xBreadth:.25,modP:-.15},1,{k:'nf2'}],['Perk Gambler',{perkN:1,xPerk2:.2,perkP:-.25},1,{k:'nf2'}],['Infinite Growth',{dmg:'^1.08',hp:'^1.08',coins:'^1.04'},0]]};
/* bruggen tussen buurtakken: brug 1 heeft beide armen nodig */
const BR_NOVA=[
 [['Attack and Health',{dmg:.1,hp:.1},15],['Power Conversion',{xHpDmg:.03,xDmgHp:.03},6,B],['Combat Mastery',{dmg:'^1.3',hp:'^1.3'},8,B]],
 [['Health and Coins',{hp:.1,coins:.03},15],['Risk Premium',{xWrath:.1,xRecord:.05},6,B],['Defensive Economy',{hp:'^1.3',coins:'^1.06'},8,B]],
 [['Coins and Research',{coins:.03,lab:.03},15],['Applied Research',{xLabDust:.05},6,B],['Economic Mastery',{coins:'^1.06',lab:'^1.05'},8,B]],
 [['Weapons and Research',{uwD:.1,lab:.03},15],['Cooldown Control',{xKillCd:.005,uwCd:-.01},6,B],['Weapon Research',{uwD:'^1.3',lab:'^1.05'},8,B]],
 [['Weapons and Alloy',{uwD:.1,shards:.05},15],['Echo Loader',{xUwEcho:.015,stones:.03},6,B],['Weapon Engineering',{uwD:'^1.3',modP:.03},8,B]],
 [['Damage and Cards',{dmg:.1,cardP:.01},15],['Critical Split',{superC:.01,xSplit:.01},6,B],['Tactical Mastery',{dmg:'^1.3',cardP:.02},8,B]]];

/* ---------- SINGULARITEIT ---------- linkerarm 0-4, rechterarm 5-9, kroon 10-14 */
const P_SING=[[4,-235,['b4']],[5,-190,[0]],[5,-310,[0]],[6,-250,[1,2]],[7,-250,[3]],
 [4,235,['b5']],[5,190,[5]],[5,310,[5]],[6,250,[6,7]],[7,250,[8]],
 [7,0,['b9']],[8,-140,[10]],[8,0,[10]],[8,140,[10]],[9,0,[11,12,13]]];
const S={
sg:[['Critical Factor III',{critD:.1},15],['Super Critical Factor II',{superD:.1},15],['Rend Damage III',{rendD:.12},15],['Super Critical Chance II',{superC:.01,critD:.1},10,B],['Execute II',{xExec:.01},5,B],
 ['Orb Damage III',{orbD:.2},15],['Mine Damage III',{mineD:.2},15],['Bounce Damage',{xBounceUp:.02},10],['Weapon Amplifier VII',{uwD:'^1.4'},8,B],['Close Range Damage',{xNear:.2},5,B],
 ['Damage Amplifier VIII',{dmg:'^1.6'},10],['Overcharge',{dmg:19,aspd:-.4},1,{k:'sg'}],['Weapon Platform',{uwD:19,dmg:-.75},1,{k:'sg'}],['Critical Transfer',{xCritUw:.5,critD:-.2},1,{k:'sg'}],['Infinite Force',{dmg:'^1.7',uwD:'^1.7'},0]],
sh:[['Thorn Damage III',{thorn:.15},15],['Thorn Field II',{xThornAura:.002},10],['Shock Slow II',{xShockSlow:.02},10],['Emergency Repair II',{xLowRegen:.4,regen:'^1.3'},8,B],['Enemy Slow II',{eSpd:-.01},10,B],
 ['Wall Strength IV',{wall:.15},15],['Regeneration Amplifier II',{regen:'^1.2'},15],['Defense Amplifier II',{defA:'^1.2'},15],['Shield Capacity II',{xOverheal:.03,hp:'^1.3'},8,B],['Death Defy II',{defy:.02},8,B],
 ['Health Amplifier VIII',{hp:'^1.6'},10],['Heavy Armor',{hp:19,dmg:-.6},1,{k:'sh'}],['Rapid Repair',{regen:29,hp:-.5},1,{k:'sh'}],['Health to Damage',{xHpDmg:.2,hp:-.5},1,{k:'sh'}],['Infinite Defense',{hp:'^1.7',regen:'^1.5'},0]],
si:[['Coin Bonus III',{coins:.1},15],['Bounty Targets II',{xGold:.001},10],['Cash Amplifier',{cash:'^1.3'},15],['Discount Package',{runCost:-.02,wsCost:-.015},10,B],['Record Ascension',{xRecDust:.05},8,B],
 ['Lab Speed III',{lab:.08},15],['Lab Discount III',{labCost:-.02},10],['Resource Bonus II',{gems:.08,shards:.1},12],['Coin Amplifier VIII',{coins:'^1.15'},10,B],['Passive Income III',{xPassive:.015},5,B],
 ['Ascension Amplifier III',{dust:'^1.2'},10],['Coin Focus',{coins:3,dust:-.35},1,{k:'si'}],['Ascension Focus',{dust:1.2,coins:-.6},1,{k:'si'}],['Research Grant',{lab:1.5,coins:-.5},1,{k:'si'}],['Infinite Income',{coins:'^1.15',dust:'^1.08'},0]],
sj:[['Starting Wave III',{startW:15},10],['Wave Skip V',{waveSkip:.008},10],['Starting Levels III',{start:2},10],['Quick Start II',{xStart:.02},5,B],['Fast Forward II',{xEarly:.05},5,B],
 ['Card Power IV',{cardP:.03},12],['Module Power V',{modP:.03},12],['Early Perks II',{perkW:1},5],['Card Slot III',{cardS:1},1,B],['Card Mastery II',{xCardAll:.008},5,B],
 ['Transcendence Yield II',{dark:'^1.1'},10],['Dual Keystones',{xSecond:1,dark:-.25},1,{k:'sj'}],['Transcendence Focus',{dark:.8,dust:-.35},1,{k:'sj'}],['Overclock',{speed:1.5,dark:-.15},1,{k:'sj'}],['Infinite Automation',{dark:'^1.06'},0]]};
const BR_SING=[
 [['Dual Amplifier',{dmg:'^1.25',hp:'^1.25'},12],['Power Conversion II',{xHpDmg:.03,xDmgHp:.03},8,B]],
 [['Protected Assets',{hp:'^1.25',coins:'^1.06'},12],['Retained Capital',{keepWs:.03,xRecDust:.05},6,B]],
 [['Yield and Research',{dust:'^1.06',lab:'^1.05'},12],['Applied Research II',{xLabDust:.08},6,B]],
 [['Weapons and Cards',{uwD:'^1.25',cardP:.02},12],['Generalist II',{xBreadth:.05},6,B]]];

/* ---------- EEUWIGHEID ---------- */
const P_ETER=[[3,-170,['b1']],[3,170,['b2']],[6,-110,['b6']],[6,110,['b6']],[7,0,[2,3]]];
const E={
et:[['First Strike',{xFirst:.5},8],['Wave Recovery II',{xWaveHeal:.05},8],['Pure Offense',{dmg:999,hp:-.9},1,{k:'et'}],['Pure Defense',{hp:999,dmg:-.9},1,{k:'et'}],['Infinite Power II',{dmg:'^3',hp:'^3',uwD:'^3'},0]],
eu:[['Bounty Targets III',{xGold:.002},8],['Record Ascension II',{xRecDust:.1},8],['Coin Specialization',{coins:9,dark:-.4},1,{k:'eu'}],['Transcendence Specialization',{dark:1.5,coins:-.7},1,{k:'eu'}],['Infinite Wealth II',{coins:'^1.4',dark:'^1.15'},0]],
ev:[['Quick Start III',{xStart:.03},5],['Double Research II',{xLab2:.05},5],['Maximum Speed',{speed:2,eon:-.2},1,{k:'ev'}],['Maximum Yield',{eon:.6,speed:-1},1,{k:'ev'}],['Infinite Time II',{eon:'^1.08',lab:'^1.1'},0]]};
const BR_ETER=[[['Coins to Damage',{xCoinDmg:.15},6,B]],[['Speed to Coins',{xSpeedCoin:.05},6,B]],[['Speed and Damage',{speed:.2,dmg:'^2'},6,B]]];

/* ---------- ENGELSE TERMEN ---------- namen van de bestaande knopen en takken, en de effectnamen */
const EN={
na:'Damage|Attack Speed|Critical Factor|Damage Amplifier|Range|Critical Chance|Focused Damage|Multishot and Bounce|Boss Hunter|High Output|Super Critical|Precision|Rapid Assault|Rend Damage II|Peak Output|Infinite Damage',
nd:'Health|Regeneration|Absolute Defense|Health Amplifier|Thorn Damage|Defense Percent|Reinforced Core|Orb Damage|Lifesteal|Dense Core|Wall Strength|Heavy Plating|Fast Recovery|Death Defy|Peak Durability|Infinite Health',
ne:'Coin Bonus|Cash Bonus|Workshop Discount|Coin Amplifier|Interest|Starting Levels|High Yield|Free Upgrades|Battle Discount|Coin Amplifier II|Ascension Bonus|Trader|Harvester|Workshop Retention|Peak Income|Infinite Coins',
nt:'Auto Perk|Auto Workshop|Lab Speed|Game Speed|Offline Income|Auto Lab|Instant Waves|XP Bonus II|Lab Amplifier|Wave Skip|Lab Discount|Accelerated Play|Patient Research|Game Speed II|Lab Amplifier II|Infinite Lab Speed',
nw:'Weapon Damage|Weapon Cooldown|Weapon Duration|Weapon Amplifier|Mine Damage|Orb Damage Bonus|Weapon Overcharge|Power Cell Yield|Enemy Slow|Weapon Amplifier II|Weapon Cooldown II|Artillery|Extended Activation|Enemy Health Reduction|Peak Firepower|Infinite Weapon Damage',
nf:'Gem Bonus|Card Power|Alloy Bonus|Card Slot|Early Perks|Module Power|Perk Choice|Perk Power|Enemy Attack Reduction|Card Slot II|Module Power II|Card Specialist|Module Specialist|Resource Yield|Loadout Power|Infinite Fortune',
sg:'Damage Amplifier IV|Damage Amplifier V|Weapon Amplifier V|Damage Amplifier VI|Critical Mass|Boss Damage II|Damage Amplifier VII|Weapon Amplifier VI|Enemy Health Reduction II|Infinite Pressure',
sh:'Health Amplifier IV|Health Amplifier V|Regeneration Amplifier|Health Amplifier VI|Defense Amplifier|Wall Strength III|Health Amplifier VII|Enemy Attack Reduction II|Revive|Infinite Resilience',
si:'Coin Amplifier V|Ascension Amplifier|Lab Amplifier V|Coin Amplifier VI|Workshop Discount III|Ascension Amplifier II|Workshop Retention II|Resource Bonus|Coin Amplifier VII|Infinite Economy',
sj:'Auto Ascension|Starting Levels II|Game Speed III|Starting Wave II|Card Power III|Module Power IV|Wave Skip IV|Perk Choice II|Transcendence Yield|Infinite Transcendence',
et:'Core Power|Omega Damage|Omega Health|Omega Weapons|Critical Factor IV|Defense Percent II|Infinite Power',
eu:'Core Wealth|Omega Ascension|Omega Transcendence|Omega Coins|Resource Bonus III|Omega Research|Infinite Wealth',
ev:'Auto Transcendence|Game Speed IV|Workshop Retention III|Starting Wave IV|Card Slot IV|Wave Skip VI|Infinite Time'};
const EN_BRANCH={na:'Attack',nd:'Defense',ne:'Economy',nt:'Time',nw:'Weapons',nf:'Fortune',sg:'Offense',sh:'Resilience',si:'Wealth',sj:'Automation',et:'Power',eu:'Prosperity',ev:'Continuity'};
const EN_EFF={dmg:'damage',aspd:'attack speed',critD:'critical factor',superD:'super critical factor',range:'range',dpm:'damage per meter',rendD:'rend damage',bossD:'boss damage',hp:'health',regen:'health regeneration',thorn:'thorn damage',defA:'absolute defense',wall:'wall health',mineD:'mine damage',orbD:'orb damage',cash:'cash',coins:'coins',pkgA:'recovery package health',uwD:'ultimate weapon damage',uwCd:'ultimate weapon cooldown',uwT:'ultimate weapon duration',eHp:'enemy health',eAtk:'enemy attack',eSpd:'enemy speed',lab:'lab speed',dust:'Ascension Points',dark:'Transcendence Points',eon:'Omega Points',gems:'gems',stones:'Power Cells',shards:'Alloy',wsCost:'workshop cost',runCost:'battle upgrade cost',labCost:'lab cost',off:'offline income',cardP:'card power',modP:'module power',critC:'critical chance',superC:'super critical chance',multiC:'multishot chance',multiN:'multishot targets',bounceC:'bounce chance',bounceN:'bounce targets',rapidC:'rapid fire chance',defP:'defense',steal:'lifesteal',orbs:'orbs',defy:'death defy chance',freeA:'free attack upgrades',freeD:'free defense upgrades',freeU:'free utility upgrades',interest:'interest per wave',skip:'enemy level skip chance',waveSkip:'wave skip chance',speed:'maximum game speed',perkN:'perk choices',perkW:'perk interval reduction',cardS:'card slots',offH:'offline hours',start:'starting levels',startW:'starting wave',aRun:'automatic battle upgrades',aWs:'automatic workshop',aPerk:'automatic perk selection',aLab:'automatic lab',aNova:'automatic Ascension',aSing:'automatic Transcendence',rush:'next wave starts when the field is clear',keepWs:'workshop levels kept on Ascension',revive:'revives',perkP:'perk power'};
function english(){
  for(const k in EN_EFF)if(D.EFF[k])D.EFF[k].n=EN_EFF[k];
  for(const t of Object.values(D.TREES)){for(const b of t.specs)if(EN[b.id]){b.n=EN_BRANCH[b.id];EN[b.id].split('|').forEach((n,i)=>{t.by[b.id+i].n=n;});}}
}

/* ---------- SAMENVOEGEN ---------- kosten sluiten aan op NOVA_C, SING_C en ETER_C in data.js */
const COST={nova:[0,1,3,12,60,350,2500,3e4,6e5,1.5e7,4e8,1.2e10,4e11],sing:[0,1,4,20,120,900,1e4,1.5e5,2.5e6,5e7],eter:[0,1,3,12,60,400,3e3,3e4]};
const GEO={nova:[118,2.2],sing:[118,2.6],eter:[125,3]};
const growth=(m,inf)=>m===1?1:!m?inf:m<=5?2.4:m<=8?1.9:m<=10?1.7:m<=12?1.55:m<=15?1.45:1.35;
function put(key,o,s,par,all,ang,r,lat,dep,b){
  const t=D.TREES[key],opt=s[3]||{};
  if(t.by[o.id]) throw new Error('dubbele knoop '+o.id);
  const nd={id:o.id,n:s[0],eff:s[1],max:s[2]||1e9,c:COST[key][dep]*(s[2]===1?4:1),g:growth(s[2],GEO[key][1]),k:opt.k,b,col:o.col,dep,par,
    x:Math.cos(ang)*r-Math.sin(ang)*lat,y:Math.sin(ang)*r+Math.cos(ang)*lat,extra:1};
  if(all)nd.all=1; if(opt.big)nd.big=1; if(o.br)nd.bridge=1;
  t.nodes.push(nd); t.by[nd.id]=nd;
}
const rad=(key,dep)=>70+dep*GEO[key][0];
function grow(key,data,pat){
  const sp=D.TREES[key].specs;
  sp.forEach((b,bi)=>data[b.id].forEach((s,i)=>{
    const [dep,lat,par]=pat[i],ang=-Math.PI/2+bi*2*Math.PI/sp.length;
    put(key,{id:b.id+'x'+i,col:b.col},s,par.map(p=>typeof p==='string'?b.id+p.slice(1):b.id+'x'+p),0,ang,rad(key,dep),lat,dep,bi);
  }));
}
function bridge(key,data,deps,from){
  const sp=D.TREES[key].specs,n=sp.length;
  data.forEach((list,bi)=>{const a=sp[bi].id,c=sp[(bi+1)%n].id,ang=-Math.PI/2+(bi+.5)*2*Math.PI/n;
    list.forEach((s,i)=>put(key,{id:'br_'+a+c+i,col:'#e8ecff',br:1},s,i?['br_'+a+c+(i-1)]:[a+from[0],c+from[1]],i?0:1,ang,rad(key,deps[i][0]),0,deps[i][1],bi));});
}
grow('nova',N,P_NOVA); bridge('nova',BR_NOVA,[[8,7],[9.6,9],[11.2,11]],['x7','x1']);
grow('sing',S,P_SING); bridge('sing',BR_SING,[[6.5,6],[8,8]],['x5','x0']);
grow('eter',E,P_ETER); bridge('eter',BR_ETER,[[5,5]],['x1','x0']);
/* einddoel onderaan de laatste boom, vraagt de drie eindeloze knopen */
D.TREES.eter.nodes.push(D.TREES.eter.by.eind={id:'eind',n:'Final Upgrade',eff:{dmg:'^10',hp:'^10',coins:'^2'},max:1,c:1e6,g:1,b:0,col:'#ffffff',dep:8,par:['et6','eu6','ev6'],all:1,x:0,y:rad('eter',9.2),big:1,nolink:1,extra:1});
english();
const AS={xFirst:'dmg',xExec:'dmg',xRamp:'aspd',xOver:'dmg',xFar:'range',xNear:'range',xNth:'dmg',xRapCrit:'critC',xBounceUp:'bounceC',xSplit:'multiC',xWaveHeal:'regen',xLowRegen:'regen',xHitCap:'defP',xWrath:'dmg',xOverheal:'hp',xWallThorn:'wall',xThornAura:'thorn',xShockSlow:'eSpd',xMineSplit:'mineD',xOrbBoss:'orbD',xGold:'coins',xMile:'coins',xRecord:'coins',xRecDust:'dust',xCash:'cash',xFree2:'freeU',xGem:'gems',xStart:'startW',xEarly:'speed',xPassive:'coins',xLab2:'lab',xUwEcho:'uwD',xUwCrit:'uwD',xUwPair:'uwD',xKillCd:'uwCd',xPerk2:'perkP',xCardAll:'cardP',xHpDmg:'dmg',xDmgHp:'hp',xCritUw:'uwD',xCoinDmg:'dmg',xLabDust:'dust',xSpeedCoin:'coins',xRegenUw:'uwD',xBreadth:'dmg',xFocus:'dmg',xNoMulti:'multiC',xAbsCrit:'critC',xSlowUw:'uwCd',xGamble:'coins',xOnlyBoss:'bossD',xSecond:'perkN'};
for(const k in AS)D.EFF[k].as=AS[k];
/* controle: welke effecten in de bomen kent de code nog niet? geef de lijst id's die de code gebruikt */
D.treeUnsupported=known=>{const k=new Set(known),out=[];
  Object.values(D.TREES).forEach(t=>t.nodes.forEach(n=>Object.keys(n.eff).forEach(e=>{if(!k.has(e))out.push(n.id+':'+e);})));return out;};
/* icoon: regels lenen het icoon van de stat waar ze bij horen, bijvoorbeeld LKUI.iconFor(D.EFF[id].as||id) */
return D;
}
if(typeof module!=='undefined'&&module.exports)module.exports=extend;
else extend(root.LK.D);
})(typeof window!=='undefined'?window:globalThis);
