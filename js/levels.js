/* VECTOR BASTION - level en XP. Laden na modules-extra.js en voor core.js.
   Het level is de enige sleutel voor systemen, snelheid, onderzoek en kaarten. Het heeft geen maximum en daalt nooit. */
(function (root) {
'use strict';
function extend(D) {
/* XP voor het volgende level */
D.xpNeed=l=>Math.round((80+45*Math.pow(l,1.5)+12*Math.pow(l,1.9)*Math.max(0,l-10)/18)/5)*5;
D.XP={wave:t=>10*(1+.15*(t-1)),boss:t=>15*(1+.15*(t-1)),quest:.04,hard:.1,main:.08,mile:.03}   /* wave en boss: vast aantal; de rest: deel van wat je level kost, zodat ze altijd even veel waard zijn */;
/* systemen */
D.SYS=[{id:'cards',lv:2,n:'Cards',i:'cards',d:'Equip cards that make your tower stronger.'},{id:'quests',lv:3,n:'Quests',i:'quests',d:'Finish quests for gems and card packs.'},
 {id:'speed15',lv:4,n:'Game speed x1.5',i:'speed',d:'Battles run faster.'},{id:'lab',lv:6,n:'Lab',i:'lab',d:'Research that keeps running while you are away.'},
 {id:'bulk',lv:5,n:'Bulk buying',i:'plus',d:'Buy 10, 100 or as many levels as you can afford with one click.'},{id:'speed2',lv:8,n:'Game speed x2',i:'speed',d:'Battles run faster. The Lab can raise it further.'},
 {id:'modules',lv:10,n:'Modules',i:'module',d:'Equipment for your tower with its own sub-effects.'},{id:'uw',lv:12,n:'Ultimate Weapons',i:'missile',d:'Powerful weapons that fire by themselves.'},
 {id:'daily',lv:7,n:'Daily Contracts',i:'check',d:'Three tasks a day for gems, and a card pack for all three.'},{id:'packb',lv:9,n:'Pack Battles',i:'pack',d:'Short boss fights that you win card packs with.'},{id:'tree',lv:15,n:'Skill Tree and Ascension',i:'tree',d:'Start again for points that make you permanently stronger.'},{id:'autoNext',lv:20,n:'Auto battle',i:'auto',d:'Starts the next battle for you. Turn it on under Automation.'},{id:'auto',lv:25,n:'Auto battle upgrades',i:'auto',d:'Buys upgrades during a battle for you. Turn it on under Automation.'},{id:'autoPerk',lv:35,n:'Auto perks',i:'auto',d:'Chooses perks for you. Turn it on under Automation.'},
 {id:'autoWs',lv:45,n:'Auto Workshop',i:'auto',d:'Buys Workshop upgrades for you. Turn it on under Automation.'},{id:'autoLab',lv:55,n:'Auto Lab',i:'auto',d:'Starts new research for you. Turn it on under Automation.'},
 {id:'ops',lv:11,n:'Special Towers',i:'battle',d:'Choose a special tower for every battle. The first one is Monolith.'},{id:'trial',lv:50,n:'Challenges',i:'trial',d:'Battles with one strict rule and a permanent reward.'}];
D.SYSL={};for(const s of D.SYS)D.SYSL[s.id]=s.lv;
/* onderzoek: het level neemt de plaats van de tier in */
const T2L={2:9,3:13,4:18,5:20,6:30,7:36,8:45};for(const l of D.LABS)if(l.req&&l.req.t)l.req={lv:T2L[l.req.t]};
/* kaarten: wanneer ze in een pack kunnen zitten */
/* elke kaart kan vanaf je eerste pack vallen; alleen kaarten die zonder iets anders niets doen wachten daarop */
const C={uw:12,echo:12,capacitor:12,lab:6,salvage:10};for(const c of D.CARDS)c.lv=C[c.id.slice(2)]||2;
for(const c of D.CARDS)if(!c.lv)throw new Error('kaart zonder level '+c.id);
/* Level Up Pack: meer kaarten en betere kansen naarmate het level stijgt */
D.lvPack=l=>{const q=l/(l+60),w=[80*(1-.6*q),17*(1+q),2.5*(1+2.5*q),.5*(1+3*q)],t=w.reduce((a,b)=>a+b,0);return {n:Math.min(6,2+Math.floor(l/15)),w:w.map(x=>x/t*100),min:l%50===0?2:l%10===0?1:0};};
/* automatisering hangt aan je level; de drie oude automatische knopen in de Skill Tree geven iets anders */
for(const [eff,name,neu] of [['aPerk','Research Boost',{lab:.25}],['aWs','Standby Power',{off:.5}],['aLab','Research Discount',{labCost:-.1}]]){const n=D.TREES.nova.nodes.find(x=>x.eff[eff]);if(!n)throw new Error('knoop '+eff);n.eff=neu;n.n=name;}
/* XP Bonus: Workshop, Lab en Skill Tree */
D.EFF.xp={n:'XP',m:1,d:'You reach the next level sooner.'};
const up=Object.assign({},D.UP.coins,{id:'xp',n:'XP Bonus',d:'Multiplies all XP.',v:L=>1+.02*L,max:200});D.UPS.splice(D.UPS.indexOf(D.UP.coinW)+1,0,up);D.UP.xp=up;
const lab=Object.assign({},D.LAB.l_coin,{id:'l_xp',n:'XP Bonus',eff:{xp:.02},max:100,d:'Permanently raises all XP you earn.'});D.LABS.splice(D.LABS.indexOf(D.LAB.l_coin)+1,0,lab);D.LAB.l_xp=lab;
for(const [k,name,neu,eff] of [['nova','Interest','XP Bonus',{xp:.1}],['nova','Salvage Bonus',0,{xp:.04}],['sing','Resource Bonus II',0,{xp:.08}],['eter','Resource Bonus III',0,{xp:.15}]]){const n=D.TREES[k].nodes.find(x=>x.n===name);if(!n)throw new Error('knoop '+name);n.eff=neu?eff:Object.assign({},n.eff,eff);if(neu)n.n=neu;}
return D;
}
if(typeof module!=='undefined'&&module.exports)module.exports=extend;
else extend(root.LK.D);
})(typeof window!=='undefined'?window:globalThis);
