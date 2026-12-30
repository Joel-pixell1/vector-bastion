/* VECTOR BASTION - spelregels: toestand, berekeningen, aankopen, prestige, opslaan. Geen schermcode. */
(function (root) {
'use strict';
const LK=root.LK=root.LK||{}; const D=LK.D||require('./data.js');
const G=LK.G={}; const INF=1e9;
G.now=()=>Date.now();
G.rnd=Math.random;
G.listeners=[]; G.emit=(t,d)=>{for(const f of G.listeners)f(t,d);};

/* ---------- getallen ---------- */
const SUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
G.fmt=function(x,d){
  if(x===Infinity)return '∞'; if(!isFinite(x))return '0'; if(x<0)return '-'+G.fmt(-x,d);
  if(x<1e3){ if(d!==undefined)return x.toFixed(d); return x<10&&x%1>.005?x.toFixed(2):x<100&&x%1>.05?x.toFixed(1):String(Math.floor(x+1e-9)); }
  let e=Math.floor(Math.log10(x)/3+1e-9); let v=x/Math.pow(10,e*3); if(v>=999.5){v/=1000;e++;}
  if(G.S&&G.S.set.sci&&e>1){const p=Math.floor(Math.log10(x)+1e-9);return (x/Math.pow(10,p)).toFixed(2)+'e'+p;}
  const s=e<SUF.length?SUF[e]:String.fromCharCode(97+Math.floor((e-SUF.length)/26))+String.fromCharCode(97+(e-SUF.length)%26);
  return (v<10?v.toFixed(2):v<100?v.toFixed(1):v.toFixed(0))+s;
};
const nl=(x,d)=>x.toFixed(d);
G.fval=function(v,f){switch(f){case'p':return nl(v*100,1)+'%';case'p2':return nl(v*100,2)+'%';case'x':return 'x'+(v<1e3?nl(v,2):G.fmt(v));case'2':return nl(v,2);case'm':return nl(v,1)+'m';case's':return nl(v,1)+'s';case'i':return String(Math.round(v));case'g':return Math.round(v)+'°';default:return G.fmt(v);}};
G.ftime=function(s){s=Math.max(0,Math.round(s));const d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);if(d)return d+'d '+h+'h';if(h)return h+'h '+m+'m';if(m)return m+'m '+(s%60)+'s';return s+'s';};

/* ---------- beginstand ---------- */
G.fresh=()=>({v:D.VERSION,t0:G.now(),last:G.now(),play:0,
  coins:0,gems:40,stones:0,shards:0,dust:0,dark:0,eons:0,
  ws:{},un:{},fix:{multi:1,back:1,two:1,wslot:1,wxp:1,free:1,cut:1},tier:1,maxTier:1,best:{},mile:{},
  cyc:{coins:0,dust:0,dark:0,t:0,tDust:0,tDark:0},
  tree:{nova:{},sing:{},eter:{}},
  labs:{},labRep:[],labQ:[null],labSlots:1,
  cards:{},cardSlots:1,eq:[],decks:[[],[],[]],pity:0,
  uw:{},uwOffer:null,uwOff:{},
  mods:[],modEq:{gun:null,armor:null,gen:null,core:null},modId:1,recyc:-1,
  trials:{},trialOn:null,pb:0,day:null,ach:{},seen:{},tut:0,
  q:null,pbr:{s:{},p:{},day:0,dw:0},packs:0,lv:1,xp:0,lvp:[],gift:1,
  st:{kills:0,bosses:0,waves:0,bestWave:0,coins:0,runs:0,novas:0,sings:0,eters:0,labs:0,comets:0,trials:0,runUps:0,perksGot:0,packs:0,merged:0,won:0},
  rate:{cpm:0,gpm:0,xpm:0},run:null,
  auto:{run:false,ws:false,perk:false,lab:false,restart:false,nova:false,sing:false,novaX:2,singX:2,cat:{a:1,d:1,u:1},prio:{},died:[]},
  permW:{},
  set:{speed:1,snd:.35,mus:0,fx:2,sci:false,num:true,buy:1,shake:true}});
G.S=null;

/* ---------- effecten optellen ---------- */
function applyEff(M,eff,L,pw){
  for(const k in eff){const v=eff[k],E=D.EFF[k];pw=pw||1;
    if(E.m){ let f; if(typeof v==='string')f=Math.pow(parseFloat(v.slice(1)),L*pw); else f=1+v*L*pw; M[k]*=Math.max(.02,f);} else M[k]+=v*L*(E.flag?1:pw);}
}
/* leven van een muur van Barrier: de stand van nu, in een gevecht met alles wat daar gekocht is */
G.barHp=()=>((G.run&&!G.run.over?G.run.s:G.stats(null)).hp)*G.BAR.PART;
G.effText=function(eff,L){
  const o=[];const free=eff.freeA&&eff.freeA===eff.freeD&&eff.freeA===eff.freeU;
  for(const k in eff){const v=eff[k],E=D.EFF[k];
    if(free&&k.startsWith('free')){if(k==='freeA')o.push('+'+(v*L*100).toFixed(1)+'% free upgrade chance');continue;}
    if(E.rule){const q=E.p?v*L*100:v*L;o.push(E.t.replace('{w}',()=>G.fmt(G.barHp())).replace('{v}',String(+q.toFixed(E.d||(Math.abs(q)<1?2:1)))).replace(/\.$/,''));continue;}
    if(E.flag){o.push(E.n[0].toUpperCase()+E.n.slice(1));continue;}
    if(E.m){const f=typeof v==='string'?Math.pow(parseFloat(v.slice(1)),L):Math.max(.02,1+v*L);o.push((f>=2.995?'x'+(f<100?f.toFixed(2):G.fmt(f)):(f>=1?'+':'')+(Math.abs(f-1)<.1?((f-1)*100).toFixed(1):String(+((f-1)*100).toFixed(Math.abs(f-1)<1?1:0)))+'%')+' '+E.n);}
    else if(E.p)o.push((v>=0?'+':'')+(v*L*100).toFixed(Math.abs(v*L)<.01?2:1)+'% '+E.n);
    else o.push((v>=0?'+':'')+(Math.round(v*L*100)/100)+(E.u||'')+' '+(Math.abs(v*L)===1?E.n.replace(/s$/,''):E.n));}
  return o.join(Object.keys(eff).some(k=>D.EFF[k].rule)?'. ':', ');
};
/* wat een perk echt geeft, met perk-sterkte erbij; zelfde uitzonderingen als G.mods */
G.perkNow=(p,n)=>{const M=G.run&&G.run.s?G.run.s.M:G.M,w=p.x||p.e.orbs?1:M.perkP,e={};for(const k in p.e)e[k]=p.e[k]*(n||1)*w;return e;};
G.cardEff=function(c,l){const e={};for(const k in c.e)e[k]=c.e[k];for(const k in c.s)e[k]=(e[k]||0)+c.s[k]*(l-1);return e;};
G.modMain=function(m){return D.MT[m.t].b*Math.pow(1.75,m.r)*(1+.06*m.l);};
/* wat de kaart echt doet: met de kaartsterkte uit lab en bomen erbij, hele muren, mijnen en golven, en nooit meer dan het maximum */
G.cardNow=function(c,l){const e=G.cardEff(c,l),w=c.e.orbs||c.e.revive?1:G.M?G.M.cardP:1;for(const k in e){const E=D.EFF[k];e[k]*=w;if(k==='xBarrier')e[k]=Math.min(9,Math.floor(e[k]+1e-9));if(k==='xMineWave'||k==='xSprint')e[k]=Math.floor(e[k]+1e-9);if(E.cap)e[k]=Math.min(E.cap,e[k]);}return e;};
G.mods=function(run){
  const S=G.S,M={};for(const k in D.EFF)M[k]=D.EFF[k].m?1:0;
  const tr=run?run.trial:null,T=tr?D.TRIAL[tr.id]:null;
  for(const l of D.LABS){const L=S.labs[l.id]||0;if(L)applyEff(M,l.eff,L);}
  for(const k in D.TREES){const t=D.TREES[k],o=S.tree[k];for(const id in o)if(o[id])applyEff(M,t.by[id].eff,o[id]);}
  for(const t of D.TRIALS){const L=S.trials[t.id]||0;if(L)applyEff(M,t.r,L);}
  let a=0;for(const k in S.ach)a+=S.ach[k];applyEff(M,{dmg:.03,hp:.03,coins:.02},a);
  let ms=0;for(const k in S.mile)ms+=S.mile[k];applyEff(M,{coins:.01,dmg:.01,hp:.01},ms);
  if(run)for(const id in run.perks)0; /* zegens volgen hieronder, na zegenkracht */
  if(!T||T.rule!=='nocard'){
    for(const id of S.eq){const c=D.CARD[id];if(c&&G.cardLv(id))applyEff(M,G.cardEff(c,G.cardLv(id)),1,c.e.orbs||c.e.revive?1:M.cardP*(G.PB?G.PB.cardW(tr,c):1));}
    for(const t in S.modEq){const m=S.modEq[t]&&S.mods.find(x=>x.id===S.modEq[t]);if(!m)continue;
      M[D.MT[t].eff]*=1+G.modMain(m)*M.modP;
      const u=D.MNAMES[t][m.u];if(m.r>=2)for(const k in u[1])applyEff(M,{[k]:u[1][k]},1,k==='multiN'?1:(.6+.4*(m.r-1))*M.modP);
      for(const s of m.s)applyEff(M,{[s[0]]:G.subVal(m,s)},1,D.EFF[s[0]].uw||s[0]==='orbs'?1:M.modP);}
  }
  if(run)for(const id in run.perks)applyEff(M,D.PERK[id].e,run.perks[id],D.PERK[id].x||D.PERK[id].e.orbs?1:M.perkP);
  if(run&&M.xPerkAll){let n=0;for(const id in run.perks)n+=run.perks[id];M.dmg*=1+M.xPerkAll*n;M.hp*=1+M.xPerkAll*n;}   /* Perk Power */
  if(T&&T.mod)applyEff(M,T.mod,1);
  if(T&&T.rule==='nouw')M.uwD*=1e-9;
  G.treeRules(M);for(const [f,id] of [['aPerk','autoPerk'],['aWs','autoWs'],['aLab','autoLab']])M[f]=G.has(id)?1:0;
  M.uwCd=Math.max(.3,M.uwCd);M.wsCost=Math.max(.1,M.wsCost);M.runCost=Math.max(.15,M.runCost);M.eSpd=Math.max(.35,M.eSpd);M.eHp=Math.max(.01,M.eHp);M.eAtk=Math.max(.01,M.eAtk);
  return M;
};
/* Regels uit de bomen: eerst plafonds, dan koppelingen op waarden van voor alle koppelingen */
G.branchLv=function(tk){const t=D.TREES[tk],o=G.S.tree[tk],n=t.specs.map(()=>0);for(const id in o){const q=t.by[id];if(q&&!q.bridge)n[q.b]+=q.max>=INF?Math.min(10,o[id]):o[id]*(q.w||1);}return n;};
G.treeRules=function(M){
  for(const k in D.EFF)if(D.EFF[k].cap&&M[k]>D.EFF[k].cap)M[k]=D.EFF[k].cap;
  const l=x=>Math.max(0,Math.log10(Math.max(1,x))),hp=M.hp,dmg=M.dmg,coins=M.coins,regen=M.regen,p=(v,n)=>Math.pow(1+v,n);
  if(M.xHpDmg)M.dmg*=p(M.xHpDmg,l(hp));if(M.xDmgHp)M.hp*=p(M.xDmgHp,l(dmg));if(M.xCoinDmg)M.dmg*=p(M.xCoinDmg,l(coins));
  if(M.xCritUw)M.uwD*=1+M.xCritUw*Math.max(0,M.critD-1);if(M.xRegenUw)M.uwD*=p(M.xRegenUw,l(regen));
  if(M.xLabDust)M.dust*=p(M.xLabDust,l(M.lab));if(M.xSpeedCoin)M.coins*=1+M.xSpeedCoin*Math.max(0,M.speed);
  if(M.xRecDust&&G.S.cyc.rec)M.dust*=1+M.xRecDust;
  if(M.xBreadth||M.xFocus){const n=G.branchLv('nova');if(M.xBreadth){const f=p(M.xBreadth,n.filter(x=>x>=60).length);M.dmg*=f;M.hp*=f;M.coins*=f;}if(M.xFocus)M.dmg*=p(M.xFocus,Math.max(...n)/10);}
  if(M.xCardAll){const f=p(M.xCardAll,D.CARDS.filter(c=>G.cardLv(c.id)>=7).length);M.dmg*=f;M.hp*=f;}
};
/* Eindwaarden: werkplaats + gevechtsniveaus, daarna alle bronnen */
/* hoogste waarde per upgrade (zelfde grenzen als G.stats): daarboven doet een niveau niets meer */
G.CAP={aspd:25,critC:1,range:105,multiC:1,multiN:14,rapidC:.5,bounceC:.95,bounceN:12,superC:1,rendC:1,defP:.95,thorn:.6,steal:.05,kbC:.6,orbs:12,mineC:.75,defy:.85,interest:.35,pkgC:1,skipA:.5,skipH:.5};
G.full=(id,run)=>{if(G.lvl(id,run)>=D.UP[id].max)return true;const s=run&&run.s;if(!s)return false;if(s.M.xNoMulti&&(id==='multiC'||id==='multiN'))return true;return id==='shockF'?s.shockF<=4:G.CAP[id]!==undefined&&s[id]>=G.CAP[id]-1e-9;};
G.lvl=(id,run)=>Math.min(D.UP[id].max,(G.S.ws[id]||0)+(run?(run.lv[id]||0):0));
G.stats=function(run){
  const M=run?G.mods(run):G.M,s={M},W=id=>(G.S.un[id]||!D.UP[id].un)?D.UP[id].v(G.lvl(id,run)):D.UP[id].v(0);
  s.dmg=Math.min(1e290,W('dmg')*M.dmg); s.aspd=Math.min(25,W('aspd')*M.aspd); s.critC=Math.min(1,W('critC')+M.critC); s.critD=W('critD')*M.critD;
  s.range=Math.min(105,W('range')*M.range); s.dpm=W('dpm')*M.dpm; s.multiC=Math.min(1,W('multiC')+M.multiC); s.multiN=Math.min(14,Math.round(W('multiN')+M.multiN));
  s.rapidC=Math.min(.5,W('rapidC')+M.rapidC); s.rapidT=W('rapidT')+M.rapidT; s.bounceC=Math.min(.95,W('bounceC')+M.bounceC); s.bounceN=Math.min(12,W('bounceN')+M.bounceN);
  s.bossD=W('bossD')*M.bossD; s.superC=Math.min(1,W('superC')+M.superC); s.superD=W('superD')*M.superD; s.rendC=Math.min(1,W('rendC')+M.rendC); s.rendN=20+Math.floor(M.rendMax); s.rendD=W('rendD')*M.rendD;
  s.hp=Math.min(1e290,W('hp')*M.hp); s.regen=W('regen')*M.regen*M.hp; s.defP=Math.min(.95,W('defP')+M.defP); s.defA=W('defA')*M.defA*M.hp+s.hp*M.xPlate;
  s.thorn=Math.min(.6,W('thorn')*M.thorn); s.steal=Math.min(.05,W('steal')+M.steal); s.kbC=Math.min(.6,W('kbC')+M.kbC); s.kbF=W('kbF')+M.kbF;
  s.orbs=Math.min(12,Math.round(W('orbs')+M.orbs)); s.orbD=W('orbD')*M.orbD; s.shockS=W('shockS')+M.shockS; s.shockF=Math.max(4,W('shockF')+M.shockF); s.shock=!!G.S.un.shockS||M.xShockD>0;
  s.mineC=Math.min(.75,W('mineC')+M.mineC); s.mineD=W('mineD')*M.mineD; s.defy=Math.min(.85,W('defy')+M.defy); s.wall=W('wall')*M.wall*s.hp; s.wallR=W('wallR')*M.wallR*s.wall; if(!G.S.un.wall)s.wall=0;
  s.cash=W('cash')*M.cash; s.cashW=W('cashW')*M.cash*M.cashW; s.coins=W('coins')*M.coins; s.coinW=W('coinW')*s.coins*M.coinW; s.xp=W('xp')*M.xp;
  for(const k of ['freeA','freeD','freeU'])s[k]=Math.min(D.FREE_MAX,W(k)+M[k]);   /* alle bronnen samen hooguit driekwart */
  s.interest=Math.min(.35,W('interest')+M.interest);
  s.pkgC=Math.min(1,W('pkgC')+M.pkgC); s.pkgA=W('pkgA')*M.pkgA; s.skipA=Math.min(.5,W('skipA')+M.skip+M.skipA); s.skipH=Math.min(.5,W('skipH')+M.skip+M.skipH); s.waveSkip=Math.min(.6,M.waveSkip);
  if(M.xNoMulti)s.multiC=0;if(M.xAbsCrit)s.critC=Math.min(1,s.critC*2);
  return s;
};
/* voor het scherm: naam, waarde, uitleg, zeldzaamheid en slot van één sub-effect */
G.subText=function(id,v){const E=D.EFF[id],a=Math.abs(v),q=E.m||E.p?a*100:a;return (v<0?'-':'+')+String(+q.toFixed(q<1?2:1))+(E.m||E.p?'%':E.u||'');};
G.subInfo=function(m,s){const d=D.SUBD[s[0]],v=G.subVal(m,s);return {id:s[0],n:d[0],d:d[1],v,t:G.subText(s[0],v),r:G.subRar(m,s),lock:(m.k||[]).includes(m.s.indexOf(s))};};
/* ---------- level ---------- het level opent systemen, snelheid, onderzoek en kaarten; het daalt nooit */
G.has=id=>G.S.lv>=D.SYSL[id];
G.xpMul=()=>{const r=G.run;return r&&!r.over&&r.s&&r.s.xp?r.s.xp:D.UP.xp.v(G.lvl('xp'))*G.M.xp;};
/* quests, hoofdquests en mijlpalen: een deel van je level, dat kleiner wordt naarmate je level stijgt */
G.xpPart=f=>f*D.xpNeed(G.S.lv)/(1+Math.max(0,G.S.lv-10)/10);
/* Power Cells van voor Ultimate Weapons liggen klaar tot die opengaan; tot dan zie je ze niet */
G.addCells=function(n){const S=G.S;if(!G.has('uw')){S.cellH=(S.cellH||0)+n;return 0;}S.stones+=n;return n;};
/* wat er moet gebeuren op het moment dat een onderdeel opengaat */
G.openSys=function(l){const S=G.S;if(l===D.SYSL.quests){S.q=null;G.checkDay();}if(l===D.SYSL.uw&&S.cellH){S.stones+=S.cellH;S.cellH=0;}};
G.addXp=function(n){const S=G.S;S.xp+=n*G.xpMul();let k=0;while(S.xp>=D.xpNeed(S.lv)&&k++<500){S.xp-=D.xpNeed(S.lv);S.lv++;S.lvp.push(S.lv);G.openSys(S.lv);G.emit('level',S.lv);}if(k)G.recalc();};
/* wat er op een level opengaat */
G.opens=l=>D.SYS.filter(s=>s.lv===l).map(s=>({n:s.n,d:s.d,i:s.i,sys:s.id})).concat(D.LVSLOT.includes(l)?[{n:'+1 card slot',d:'You can equip one more card.',i:'cards',slot:1}]:[],D.LABS.filter(x=>x.req&&x.req.lv===l).map(x=>({n:x.n+' research',d:x.d,i:'lab'})),D.CARDS.filter(c=>c.lv===l&&l>2).map(c=>({n:c.n+' card',d:c.d,i:c.id,card:c.id})));
G.nextSys=()=>D.SYS.find(s=>s.lv>G.S.lv);
/* opslag van voor de levels: XP uit wat er al gespeeld is, en nooit lager dan wat al open was */
G.migrate=function(S){let x=(S.st.waves*D.XP.wave(1)+S.st.bosses*D.XP.boss(1)+(S.q?S.q.done:0)*20)*(1+.15*(S.maxTier-1)*.5),l=1;while(x>=D.xpNeed(l)&&l<500){x-=D.xpNeed(l);l++;}
  const at=(c,k)=>{if(c&&l<D.SYSL[k]){l=D.SYSL[k];x=0;}};at(S.st.runs>0||Object.keys(S.cards).length,'cards');at(S.set.speed>1,'speed15');at(S.set.speed>1.5||S.st.bestWave>=50,'speed2');at(S.st.bestWave>=20||Object.keys(S.labs).length||S.labQ.some(q=>q),'lab');at(S.maxTier>1||S.mods.length,'modules');at(Object.keys(S.uw).length,'uw');at(S.st.novas>0,'tree');at(S.st.sings>0,'trial');
  S.lv=l;S.xp=x;S.lvp=[];for(let i=Math.max(2,l-9);i<=l;i++)S.lvp.push(i);};
G.recalc=function(){G.M=G.mods(null);G.maxSpeed=Math.max(1,1+(G.has('speed15')?.5:0)+(G.has('speed2')?.5:0)+Math.floor(G.M.speed*20+1e-6)/20);if(G.run)G.run.dirty=true;};

/* ---------- werkplaats ---------- */
function geoSum(c,g,L,n){return c*Math.pow(g,L)*(Math.pow(g,n)-1)/(g-1);}
function wsSum(u,L,n){const k=Math.max(0,Math.min(n,D.WL-L));return (k?geoSum(u.c,u.g*D.WG,L,k):0)+(n>k?geoSum(u.c*Math.pow(D.WG,D.WL),u.g,L+k,n-k):0);}
G.wsCost=(id,n)=>Math.ceil(wsSum(D.UP[id],G.S.ws[id]||0,n||1)*G.M.wsCost);
G.unlocked=id=>!D.UP[id].un||!!G.S.un[id];
G.bulk=function(id,want,run){
  const S=G.S,u=D.UP[id],L=run?(run.lv[id]||0):(S.ws[id]||0),left=u.max-G.lvl(id,run);
  if(want!=='max')return Math.max(0,Math.min(want,left));
  if(!run){const fit=(c,g,at,h)=>Math.floor(Math.log(1+h*(g-1)/(c*Math.pow(g,at)))/Math.log(g)+1e-9),h=S.coins/G.M.wsCost,m=Math.max(0,D.WL-L);let n=m?Math.min(m,fit(u.c,u.g*D.WG,L,h)):0;if(n>=m)n+=fit(u.c*Math.pow(D.WG,D.WL),u.g,L+n,Math.max(0,h-wsSum(u,L,m)));return Math.max(1,Math.min(left,n));}
  const have=run.cash,c=u.r*Math.pow(u.rg,L)*G.M.runCost,g=u.rg;
  return Math.max(1,Math.min(left,Math.floor(Math.log(1+have*(g-1)/c)/Math.log(g)+1e-9)));
};
G.buyWs=function(id,want){const S=G.S;if(!G.unlocked(id))return false;let n=G.bulk(id,want||1);if(n<1)return false;const c=G.wsCost(id,n);if(S.coins<c)return false;S.coins-=c;S.ws[id]=(S.ws[id]||0)+n;G.misAdd('wsUps',n);if(G.run)G.run.dirty=true;return true;};
G.nextUnlock=cat=>D.UPS.find(u=>u.cat===cat&&u.un&&!G.S.un[u.id]);
/* wat zonder level niets doet (Orbs, Thorns, Wall ...) krijgt bij het ontgrendelen level 1 */
G.first=function(S){S=S||G.S;for(const u of D.UPS)if(u.un&&S.un[u.id]&&!S.ws[u.id]&&u.v(0)===0)S.ws[u.id]=1;};
G.unlockUp=function(cat){const u=G.nextUnlock(cat);if(!u||G.S.coins<u.un)return false;G.S.coins-=u.un;for(const v of D.UPS)if(v.cat===cat&&v.un===u.un)G.S.un[v.id]=1;G.first();if(G.run)G.run.dirty=true;G.emit('unlock',u);return true;};
/* Auto Workshop en Auto Lab delen dezelfde coins. Zonder sparen kocht de Workshop alles weg: nieuwe upgrades en onderzoek kwamen nooit.
   Daarom spaart hij voor het goedkoopste doel dat binnen een uur inkomen ligt, en koopt intussen alleen wat hooguit 5% daarvan kost. */
G.nextLab=function(max){const S=G.S;let b=null,bt=Infinity;for(const l of D.LABS){if((S.labs[l.id]||0)>=l.max||l.id===G.labNo||!G.labOpen(l)||S.labQ.some(q=>q&&q.id===l.id)||G.labCost(l.id)>max)continue;const t=G.labTime(l.id);if(t<bt){bt=t;b=l;}}return b;};
G.saving=function(){const g=G.goal();return g?g.c:Infinity;};
G.goal=function(){
  const S=G.S,reach=S.coins+((S.rate.avg===undefined?S.rate.cpm:S.rate.avg)||0)*60||Infinity,goals=[];
  for(const c in S.auto.cat){const u=S.auto.cat[c]&&G.nextUnlock(c);if(u)goals.push({c:u.un,n:u.n+' unlock'});}
  if(G.M.aLab&&S.auto.lab&&S.labQ.some((q,i)=>i<S.labSlots&&!q)){const l=G.nextLab(Infinity);if(l)goals.push({c:G.labCost(l.id),n:l.n+' research'});}
  return goals.filter(g=>g.c<=reach).sort((a,b)=>a.c-b.c)[0]||null;
};
/* Wat de Workshop nu het liefst koopt: prijs maal gewicht, lager voor High, en lager voor aanval of verdediging als het de laatste
   gevechten daaraan ontbrak (baas in leven bij het einde = aanval, anders verdediging). Off wordt nooit gekocht. */
G.wsPick=function(cap){
  const S=G.S,P=S.auto.prio,died=S.auto.died||[],need={};for(const c of died)need[c]=(need[c]||1)+.2;
  let b=null,bs=Infinity;for(const u of D.UPS){const v=P[u.id];if(v===0||!S.auto.cat[u.cat]||!G.unlocked(u.id)||(S.ws[u.id]||0)>=u.max)continue;const p=G.wsCost(u.id);if(p>(v===2?cap*5:cap))continue;const s=p*u.w/(need[u.cat]||1)/(v===2?6:1);if(s<bs){bs=s;b=u;}}
  return b;
};
G.autoWs=function(limit){
  const S=G.S;let n=0;
  for(const c of ['a','d','u'])while(S.auto.cat[c]){const u=G.nextUnlock(c);if(!u||S.coins<u.un||!G.unlockUp(c))break;}
  const cap=G.saving()*.05;
  for(let i=0;i<(limit||40);i++){
    const b=G.wsPick(cap);
    if(!b)break; let k=1;while(k<50&&G.wsCost(b.id,k*2)<Math.min(S.coins*.05,cap)&&(S.ws[b.id]||0)+k*2<=b.max)k*=2;
    if(!G.buyWs(b.id,k))break;n++;
  }
  return n;
};

/* ---------- lab ---------- */
G.labCost=id=>{const l=D.LAB[id],L=G.S.labs[id]||0;return Math.ceil(l.c*Math.pow(l.g,L)*G.M.labCost);};
G.labTime=id=>{const l=D.LAB[id],L=G.S.labs[id]||0;return l.t*60*Math.pow(l.tg,L)/G.M.lab;};
G.labOpen=l=>{const r=l.req,S=G.S;return !r||(!r.lv||S.lv>=r.lv)&&(!r.nova||S.st.novas>0)&&(!r.sing||S.st.sings>0)&&(!r.eter||S.st.eters>0);};
G.labUnlocked=()=>G.has('lab');
G.startLab=function(slot,id){const S=G.S,l=D.LAB[id];if(!G.labUnlocked()||slot>=S.labSlots||S.labQ[slot]||S.labQ.some(q=>q&&q.id===id)||(S.labs[id]||0)>=l.max||!G.labOpen(l))return false;const c=G.labCost(id);if(S.coins<c)return false;S.coins-=c;const t=G.labTime(id);S.labQ[slot]={id,left:t,tot:t,c,p:presN()};if(G.labNo===id)G.labNo=null;return true;};
/* stoppen: geen level, niets telt, de coins komen terug. Behalve als er na de start een reset was: dan zijn die coins van voor de reset */
const presN=()=>G.S.st.novas+G.S.st.sings+G.S.st.eters;
G.labBack=q=>q.p!==undefined&&q.p!==presN()?0:q.c===undefined?G.labCost(q.id):q.c;
G.stopLab=function(slot,id){const S=G.S,q=S.labQ[slot];if(!q||q.id!==id)return false;S.coins+=G.labBack(q);S.labQ[slot]=null;if(S.labRep)S.labRep[slot]=null;G.labNo=id;return true;};
G.rushCost=q=>Math.max(1,Math.ceil(q.left/60/6));
G.rushLab=function(slot){const S=G.S,q=S.labQ[slot];if(!q)return false;const c=G.rushCost(q);if(S.gems<c)return false;S.gems-=c;q.left=0;G.tickLabs(0);return true;};
G.buyLabSlot=function(){const S=G.S;if(S.labSlots>=5)return false;const c=D.LAB_SLOTS[S.labSlots];if(S.gems<c)return false;S.gems-=c;S.labSlots++;S.labQ.push(null);return true;};
G.autoLab=function(){const S=G.S,part=G.M.aWs&&S.auto.ws?1:.5;/* koopt de Workshop ook zelf, dan mag onderzoek alles gebruiken wat die spaart */for(let i=0;i<S.labSlots;i++)if(!S.labQ[i]){const b=G.nextLab(S.coins*part);if(b)G.startLab(i,b.id);}};
G.tickLabs=function(dt,off){
  const S=G.S;let any=false;
  if(G.M.xPassive&&!off&&S.rate.cpm){const c=S.rate.cpm*G.M.xPassive/60*dt;S.coins+=c;S.cyc.coins+=c;S.st.coins+=c;}
  for(let i=0;i<S.labSlots;i++){let r=dt;while(S.labQ[i]&&r>=0){const q=S.labQ[i];if(q.left>r){q.left-=r;break;}r-=q.left;S.labQ[i]=null;S.labs[q.id]=Math.min(D.LAB[q.id].max,(S.labs[q.id]||0)+(G.M.xLab2&&G.rnd()<G.M.xLab2?2:1));S.st.labs++;G.labNo=null;G.misAdd('labs',1);any=true;G.emit('lab',q.id);
      const rep=S.labRep&&S.labRep[i];G.M=G.mods(null);if(rep===q.id)G.startLab(i,q.id);if(!S.labQ[i]&&G.M.aLab&&S.auto.lab)G.autoLab();}}
  if(any)G.recalc();
};

/* ---------- kaarten ---------- */
G.cardLv=id=>{const n=G.S.cards[id]||0,q=D.CARD[id]?D.cop(D.CARD[id]):D.CARD_COP;let l=0;while(l<7&&n>=q[l])l++;return l;};
G.cardMax=c=>(G.S.cards[c.id]||0)>=D.cop(c)[6];
G.lvSlots=l=>D.LVSLOT.filter(x=>x<=l).length;
G.cardSlots=()=>Math.min(D.CARDS.length,G.S.cardSlots+G.lvSlots(G.S.lv)+(G.M?G.M.cardS:0));
G.buyPack=function(n){
  const S=G.S,c=D.PACK*n;if(S.gems<c)return null;S.gems-=c;return draw(n);
};
G.openFree=function(n){const S=G.S;n=Math.min(n,S.packs);if(!(n>0))return null;S.packs-=n;return draw(n);};
/* kansen: een zeldzaamheid zonder open kaart telt mee bij de lagere */
G.cardOpen=c=>G.S.lv>=c.lv||G.S.cards[c.id]>0;
G.odds=w=>{w=(w||D.CARD_W).slice();for(let r=3;r>0;r--)if(!D.CARDS.some(c=>!c.weapon&&c.r===r&&G.cardOpen(c))){w[r-1]+=w[r];w[r]=0;}return w;};
G.openLevel=function(){const S=G.S;if(!S.lvp.length||!G.has('cards'))return null;const l=S.lvp.shift(),p=D.lvPack(l);const o=draw(p.n,p.w,p.min);o.lv=l;return o;};
G.pick=pool=>pool[Math.floor(G.rnd()*pool.length)];   /* weapon-cards.js geeft elke kaart een eigen gewicht */
/* speciale wapens hebben een eigen kans per kaart, los van de zeldzaamheden */
G.wpnPool=()=>D.CARDS.filter(c=>c.weapon&&G.cardOpen(c)&&!G.cardMax(c));
G.wpnOdds=()=>D.CARDS.some(c=>c.weapon&&G.cardOpen(c)&&!G.cardMax(c))?D.WPN_W||0:0;
function draw(n,w0,min){
  const S=G.S,out=[],W=G.odds(w0),leg=W[3]>0;S.st.packs+=n;
  for(let i=0;i<n;i++){
    if(leg)S.pity++;let r;
    const wq=S.pity<D.CARD_PITY&&G.wpnOdds()>0&&G.rnd()*100<D.WPN_W;
    if(S.pity>=D.CARD_PITY){r=3;}else if(!wq){let x=G.rnd()*100;r=0;while(r<3&&x>=W[r]){x-=W[r];r++;}while(r>0&&!W[r])r--;if(min&&i===n-1&&!out.some(o=>o.r>=min))while(r<min&&W[r+1]>0)r++;if(!w0&&n===10&&i===9&&!out.some(o=>o.r>=1)&&r<1)r=1;}
    if(r===3&&!wq)S.pity=0;
    /* is een zeldzaamheid compleet, dan een lagere, en anders hooguit Rare: complete Commons maken Epic en Legendary niet makkelijker */
    const of=q=>D.CARDS.filter(c=>!c.weapon&&G.cardOpen(c)&&c.r===q&&!G.cardMax(c));let pool=wq?G.wpnPool():of(r);for(let q=r-1;q>=0&&!pool.length;q--)pool=of(q);if(!pool.length&&r===0)pool=of(1);
    if(!pool.length){S.gems+=D.PACK/2;out.push({r,refund:D.PACK/2});continue;}
    const k=G.pick(pool),b=G.cardLv(k.id);S.cards[k.id]=(S.cards[k.id]||0)+1;const l=G.cardLv(k.id);
    out.push({id:k.id,r:k.r,nw:b===0,up:b>0&&l>b,l,c:S.cards[k.id]});
    if(b===0&&k.weapon);else if(b===0&&S.eq.length<G.cardSlots())S.eq.push(k.id);
  }
  G.recalc();return out;
}
G.draw=draw;
G.toggleCard=function(id){const S=G.S,i=S.eq.indexOf(id);if(i>=0)S.eq.splice(i,1);else{if(!G.cardLv(id)||S.eq.length>=G.cardSlots())return false;S.eq.push(id);}G.recalc();return true;};
G.buyCardSlot=function(){const S=G.S;if(S.cardSlots>=D.CARD_SLOT.length)return false;const c=D.CARD_SLOT[S.cardSlots];if(S.gems<c)return false;S.gems-=c;S.cardSlots++;return true;};

/* ---------- ultieme wapens ---------- */
G.uwCount=()=>Object.keys(G.S.uw).length;
G.uwPrice=()=>D.UW_COST[G.uwCount()];
G.uwOffer=function(){const S=G.S,left=D.UWS.filter(u=>!S.uw[u.id]).map(u=>u.id);if(!left.length)return [];if(!S.uwOffer||S.uwOffer.some(i=>S.uw[i])||S.uwOffer.length<Math.min(3,left.length)){for(let i=left.length-1;i>0;i--){const j=Math.floor(G.rnd()*(i+1));[left[i],left[j]]=[left[j],left[i]];}S.uwOffer=left.slice(0,3);}return S.uwOffer;};
G.buyUw=function(id){const S=G.S,c=G.uwPrice();if(!G.has('uw')||S.uw[id]||S.stones<c||!G.uwOffer().includes(id))return false;S.stones-=c;S.uw[id]=[0,0,0];S.uwOffer=null;G.recalc();return true;};
G.upUw=function(id,t){const S=G.S,w=S.uw[id];if(!w||w[t]>=D.UW[id].tr[t].max)return false;const c=D.uwCost(t,w[t]);if(S.stones<c)return false;S.stones-=c;w[t]++;G.recalc();return true;};
G.uwVal=function(id,t){const b=D.UW[id].tr[t].v(G.S.uw[id]?G.S.uw[id][t]:0),k='uw_'+id+'_'+t,E=D.EFF[k],r=G.run,M=r&&!r.over&&r.s?r.s.M:G.M;if(!E||!M)return b;
  return E.m?b*M[k]:E.neg?Math.max(b*.5,b+M[k]):Math.min(E.max||INF,E.p||E.u?b+M[k]:Math.floor(b+M[k]));};

/* ---------- modules ---------- */
G.modUnlocked=()=>G.has('modules');
G.newMod=function(r,t){const ts=Object.keys(D.MT);t=t||ts[Math.floor(G.rnd()*4)];const m={id:G.S.modId++,t,r,l:0,u:Math.floor(G.rnd()*3),s:[]};G.rollSubs(m);return m;};
/* sub-effecten: m.s = [[id, 1, zeldzaamheid]], oud = [id, sterkte]. m.k = vastgezette plekken */
G.subVal=(m,s)=>s.length>2?D.SUBS[m.t][s[0]][s[2]]:(D.MSUB[m.t][s[0]]||0)*s[1];
G.subRar=(m,s)=>s.length>2?s[2]:Math.min(5,Math.max(0,s[1]-1));
G.subOpen=id=>{const w=D.EFF[id].uw,n=D.SUBN[id];return w?!!G.S.uw[w]:!n||G.unlocked(n)||G.S.st.novas+G.S.st.sings+G.S.st.eters>0;};
G.subPool=(m,r,skip)=>Object.keys(D.SUBS[m.t]).filter(id=>D.SUBS[m.t][id][r]!==null&&G.subOpen(id)&&!(skip||[]).includes(id));
G.subOdds=m=>{const w=D.SUBW.slice(0,m.r+1),t=w.reduce((a,b)=>a+b,0);return w.map(x=>x/t);};
G.subCount=m=>Math.min(1+m.r,5);
G.rollSub=function(m,skip){let x=G.rnd(),r=0;const o=G.subOdds(m);while(r<m.r&&x>=o[r])x-=o[r++];let p=G.subPool(m,r,skip);for(let q=0;!p.length&&q<=m.r;q++)p=G.subPool(m,r=q,skip);return [p[Math.floor(G.rnd()*p.length)],1,r];};
G.rollSubs=function(m){const n=G.subCount(m),k=m.k||[],keep=k.map(i=>m.s[i][0]),o=[];
  for(let i=0;i<n;i++)o.push(k.includes(i)?m.s[i]:G.rollSub(m,keep.concat(o.map(q=>q[0]))));m.s=o;};
G.rollRar=()=>{const x=G.rnd();return x<.03?2:x<.25?1:0;};
G.addMod=function(m){const S=G.S;if(m.r<=S.recyc){S.shards+=G.scrap(m);return false;}if(S.mods.length>=D.MINV){S.shards+=G.scrap(m);return false;}S.mods.push(m);if(!S.modEq[m.t]){S.modEq[m.t]=m.id;G.recalc();}return true;};
G.scrap=m=>{let x=5*Math.pow(3.2,m.r);for(let i=0;i<m.l;i++)x+=D.modCost(i)*.8;return Math.floor(x);};
G.buyMod=function(){const S=G.S;if(!G.modUnlocked()||S.gems<30||S.mods.length>=D.MINV)return null;S.gems-=30;const m=G.newMod(G.rollRar());S.mods.push(m);if(!S.modEq[m.t]){S.modEq[m.t]=m.id;G.recalc();}return m;};
G.scrapMod=function(id){const S=G.S,i=S.mods.findIndex(m=>m.id===id);if(i<0||Object.values(S.modEq).includes(id))return false;S.shards+=G.scrap(S.mods[i]);S.mods.splice(i,1);return true;};
G.lvlMod=function(id){const S=G.S,m=S.mods.find(x=>x.id===id);if(!m||m.l>=20+20*m.r)return false;const c=D.modCost(m.l);if(S.shards<c)return false;S.shards-=c;m.l++;G.recalc();return true;};
G.rerollCost=(m,n)=>20*Math.pow(2,m.r+(n===undefined?(m.k||[]).length:n));
G.lockSub=function(id,i){const m=G.S.mods.find(x=>x.id===id);if(!m||!m.s[i])return false;m.k=m.k||[];const j=m.k.indexOf(i);if(j>=0)m.k.splice(j,1);else m.k.push(i);return true;};
G.reroll=function(id){const S=G.S,m=S.mods.find(x=>x.id===id),k=m&&m.k||[];if(!m||k.length>=m.s.length||S.shards<G.rerollCost(m))return false;S.shards-=G.rerollCost(m);G.rollSubs(m);G.recalc();return true;};
G.mergeWith=function(id){const S=G.S,m=S.mods.find(x=>x.id===id);if(!m||m.r>=5)return [];const eq=Object.values(S.modEq);return S.mods.filter(x=>x.id!==id&&x.t===m.t&&x.r===m.r&&!eq.includes(x.id)).sort((a,b)=>a.l-b.l).slice(0,2);};
G.merge=function(id){const S=G.S,o=G.mergeWith(id);if(o.length<2)return false;const m=S.mods.find(x=>x.id===id);for(const x of o){let c=0;for(let i=0;i<x.l;i++)c+=D.modCost(i);S.shards+=Math.floor(c);S.mods.splice(S.mods.indexOf(x),1);}m.r++;m.k=[];
  /* alles blijft staan, het zwakste effect stijgt één zeldzaamheid en een vrije plek wordt gevuld */
  const w=m.s.slice().sort((a,b)=>G.subRar(m,a)-G.subRar(m,b))[0];if(w&&G.subRar(m,w)<m.r){if(w.length>2)w[2]++;else w[1]++;}
  while(m.s.length<G.subCount(m))m.s.push(G.rollSub(m,m.s.map(s=>s[0])));
  S.st.merged++;G.recalc();return true;};
G.equipMod=function(id){const S=G.S,m=S.mods.find(x=>x.id===id);if(!m)return false;S.modEq[m.t]=S.modEq[m.t]===id?null:id;G.recalc();return true;};

/* ---------- bomen ---------- */
G.nodeCost=function(tk,id){const n=D.TREES[tk].by[id],L=G.S.tree[tk][id]||0;return Math.ceil(n.c*Math.pow(n.g,L));};
G.nodeOpen=function(tk,id){const n=D.TREES[tk].by[id],o=G.S.tree[tk];if(n.k){let c=0;for(const m of D.TREES[tk].nodes)if(m.k===n.k&&m.id!==id&&o[m.id])c++;if(c>=(tk==='nova'&&G.M.xSecond?2:1))return false;}return !n.par.length||(n.all?n.par.every(p=>o[p]>0):n.par.some(p=>o[p]>0));};
G.buyNode=function(tk,id,want){const S=G.S,cur=D.PRES[tk].cur,n=D.TREES[tk].by[id];if(!G.nodeOpen(tk,id))return 0;let k=0;const lim=want==='max'?1000:want||1;while(k<lim&&(S.tree[tk][id]||0)<n.max){const c=G.nodeCost(tk,id);if(S[cur]<c)break;S[cur]-=c;S.tree[tk][id]=(S.tree[tk][id]||0)+1;k++;}if(k)G.recalc();return k;};
G.treeSpent=function(tk){let s=0;const o=G.S.tree[tk];for(const id in o){const n=D.TREES[tk].by[id];for(let i=0;i<o[id];i++)s+=Math.ceil(n.c*Math.pow(n.g,i));}return s;};
G.respec=function(tk){const S=G.S;S[D.PRES[tk].cur]+=G.treeSpent(tk);S.tree[tk]={};S.eq=S.eq.slice();G.recalc();S.eq.length=Math.min(S.eq.length,G.cardSlots());G.endRun(false,true);G.recalc();S.tp=0;S.tier=G.fitTier();};

/* ---------- prestige ---------- */
G.gain=function(tk){const S=G.S,M=G.M;return Math.floor(tk==='nova'?D.dustFor(S.cyc.coins)*M.dust+(!S.st.novas&&S.cyc.coins>=D.DUST0?D.FIRST_AP:0):tk==='sing'?D.darkFor(S.cyc.dust)*M.dark+(!S.st.sings&&S.cyc.dust>=D.DARK0?D.FIRST_TP:0):D.eonFor(S.cyc.dark)*M.eon+(!S.st.eters&&S.cyc.dark>=D.EON0?D.FIRST_OP:0));};
G.canPres=tk=>G.has('tree')&&G.gain(tk)>=1;
G.presNext=function(tk){const S=G.S;return tk==='nova'?S.cyc.coins/D.DUST0:tk==='sing'?S.cyc.dust/D.DARK0:S.cyc.dark/D.EON0;};
G.prestige=function(tk){
  if(!G.canPres(tk))return 0;const S=G.S,g=G.gain(tk),keep=G.M.keepWs;G.endRun(false,true);
  const ws={};if(tk==='nova'&&keep>0)for(const k in S.ws)ws[k]=Math.floor(S.ws[k]*Math.min(.9,keep));
  S.coins=0;S.ws=ws;G.first();S.cyc.coins=0;S.cyc.t=0;S.cyc.rec=0;
  if(tk==='nova'){S.dust+=g;S.cyc.dust+=g;S.st.novas++;}
  else{S.dust=0;S.tree.nova={};S.cyc.dust=0;S.cyc.tDust=0;
    if(tk==='sing'){S.dark+=g;S.cyc.dark+=g;S.st.sings++;}
    else{S.dark=0;S.tree.sing={};S.cyc.dark=0;S.cyc.tDark=0;S.eons+=g;S.st.eters++;}}
  G.recalc();S.eq.length=Math.min(S.eq.length,G.cardSlots());G.recalc();S.tp=0;S.tier=G.fitTier();
  G.checkGoals();G.emit('prestige',{tk,g});return g;
};

/* ---------- tier ----------
   Vanzelf: doel gehaald = het volgende gevecht een tier hoger, te zwaar = een stap terug.
   Kiest de speler zelf een tier, dan blijft het die: S.tp = 1 een lagere, 2 de hoogste (die gaat nog wel omhoog als het doel gehaald is). */
G.pickTier=t=>{const S=G.S;t=Math.floor(t);if(!(t>=1&&t<=S.maxTier))return false;S.tier=t;S.tp=t<S.maxTier?1:2;return true;};
G.fitTier=function(){const S=G.S,s=G.stats(null),w=15;let t=S.maxTier;
  while(t>1&&(D.waveHp(w)*D.tierHp(t)*s.M.eHp>s.dmg*Math.max(1,s.critC*s.critD)*6||D.waveAtk(w)*D.tierAtk(t)*s.M.eAtk*(1-s.defP)-s.defA>s.hp*.5))t--;return t;};
G.moveTier=function(r){const S=G.S;if(r.trial||r.tier!==S.tier)return;
  if(S.tp!==1&&r.wave>=D.tierNeed(r.tier+1)){S.tier=Math.min(S.maxTier,r.tier+1);S.tp=0;}
  else if(!S.tp&&r.hp<=0&&r.tier>1&&r.wave-r.sw0<15)S.tier=Math.min(r.tier-1,G.fitTier());};

/* ---------- mijlpalen, prestaties, missies ---------- */
G.mileRew=(t,i)=>({gems:5+2*i+Math.floor(t*1.5),stones:i<2?0:1+Math.floor(i*.7+t*.5)});
G.onWave=function(run,w){
  const S=G.S;S.st.waves++;G.misAdd('waves',1);{const x=D.XP.wave(run.tier);run.xpB=(run.xpB||0)+x;G.addXp(x);}
  if(run.trial)return;
  const t=run.tier;if(w>(S.best[t]||0)){S.best[t]=w;if(!S.cyc.rec){S.cyc.rec=1;if(G.M.xRecDust)G.recalc();}}
  if(w>S.st.bestWave)S.st.bestWave=w;
  let m=S.mile[t]||0;while(G.has('quests')&&w>=D.mileW(m)){const r=G.mileRew(t,m);S.gems+=r.gems;r.stones=G.addCells(r.stones);m++;S.mile[t]=m;G.addXp(G.xpPart(D.XP.mile));G.emit('mile',{t,w:D.mileW(m-1),r});G.recalc();}
  /* de volgende tier (arena) gaat open als de boss op de doelwave valt: arenas.js */
};
G.achStat=function(k){const S=G.S;if(k==='tier')return S.maxTier;if(k==='cards'){let s=0;for(const c of D.CARDS)s+=G.cardLv(c.id);return s;}if(k==='uws')return G.uwCount();if(k==='trials'){let s=0;for(const t in S.trials)s+=S.trials[t];return s;}return S.st[k]||0;};
G.checkGoals=function(){if(!G.has('quests'))return;const S=G.S;let ch=false;for(const a of D.ACH){let l=S.ach[a.id]||0;const v=G.achStat(a.stat);while(l<a.vals.length&&v>=a.vals[l]){l++;S.ach[a.id]=l;S.gems+=5+5*l;ch=true;G.emit('ach',{a,l});}}if(ch)G.recalc();};
G.day=()=>{const d=new Date(G.now());return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate();};
/* Quests: 3 gewone (gems), 1 zware (kaartpakje) en een hoofdlijn. Er komt altijd een nieuwe; het doel volgt je eigen tempo van de laatste uren. */
G.qRate=function(id){const q=G.S.q;id=D.QK[id].of||id;const T=(G.S.play-q.t)/3600;return ((q.c[id]||0)+D.QK[id].b*.5)/(T+.5);};
G.newQuest=function(i){
  const S=G.S,L=D.QH[i],h=L[Math.floor(G.rnd()*L.length)],used=S.q.l.map(x=>x&&x.id);
  const slot=id=>{const k=D.QK[id];return i<2?!k.no:!!k.no&&!!k.h===(i===3);},p=Object.keys(D.QK).filter(id=>slot(id)&&!used.includes(id)&&(!D.QK[id].on||D.QK[id].on(S,G))&&G.qRate(id)*h>=3),id=p[Math.floor(G.rnd()*p.length)];
  S.q.l[i]={id,goal:D.nice(G.qRate(id)*h),n:0,g:i===3?0:Math.round((i===2?D.QX:D.QG)*h),p:i===3?2:0};
};
/* voor level 3 bestaan er geen quests: niets telt, niets staat klaar. Bij het opengaan begint alles op nul (b = beginstand van de hoofdlijn) */
G.checkDay=function(){const S=G.S,dicht=!G.has('quests');if(!S.q||dicht&&(S.q.l.length||Object.keys(S.q.c).length||S.q.m))S.q={l:[],c:{},t:S.play,m:0,e:null,done:0,b:D.MAIN.map(x=>x.add?x.v(S,G):0)};if(dicht)return;const q=S.q;
  G.tickSpeed();
  if(S.play-q.t>10*3600){q.t=S.play-5*3600;for(const k in q.c)q.c[k]/=2;}
  for(let i=0;i<4;i++)if(!q.l[i]||!D.QK[q.l[i].id])G.newQuest(i);};
/* telt dit gevecht mee voor een opdracht met een voorwaarde? */
G.qOk=function(id,r){const no=D.QK[id].no;return !no||!!r&&!r.trial&&![...no].some(c=>r.bc&&r.bc[c]);};
G.misAdd=function(id,n){const q=G.S.q;if(!q||!D.QK[id]||!G.has('quests'))return;q.c[id]=(q.c[id]||0)+n;const p=q.sp;if(p&&p.id===id&&!(G.run&&G.run.trial)){p.n+=n;if(p.n>=p.goal){G.S.gems+=p.g;q.spN=(q.spN||0)+1;G.newSpeed();G.emit('speed',p);}}for(const m of q.l)if(m&&D.QK[m.id]&&(m.id===id||D.QK[m.id].of===id&&G.qOk(m.id,G.run))&&m.n<m.goal){m.n=Math.min(m.goal,m.n+n);if(m.n>=m.goal)G.emit('mis',m);}};
G.claimMis=function(i){const S=G.S,m=S.q&&S.q.l[i];if(!m||m.n<m.goal)return null;S.gems+=m.g;S.packs+=m.p;S.q.done++;G.addXp(G.xpPart(m.p?D.XP.hard:D.XP.quest));G.newQuest(i);return m;};
/* Speed quest: geen klok, altijd een actief. Gehaald: meteen betaald en de volgende staat klaar */
G.newSpeed=function(){const S=G.S,q=S.q,o=q.sp&&q.sp.last,L=D.SPQ.ids.filter(x=>x!==o),id=L[Math.floor(G.rnd()*L.length)],m=D.SPQ.min[Math.floor(G.rnd()*D.SPQ.min.length)];q.sp={id,last:id,goal:Math.max(id==='waves'?2:1,D.nice(Math.floor(G.qRate(id)*m/60))),n:0,g:D.SPQ.g};};
G.tickSpeed=function(){const q=G.S.q;if(!q||!G.has('quests'))return;const p=q.sp;if(!p||!p.id||!D.SPQ.ids.includes(p.id)){G.newSpeed();return;}delete p.left;delete p.wait;};   /* oude opslag: klok weg, voortgang blijft */
G.swapSpeed=function(){if(!G.S.q||!G.has('quests'))return false;G.newSpeed();return true;};
G.swapMis=function(i){const m=G.S.q.l[i];if(!m||m.n>=m.goal)return false;G.newQuest(i);return true;};
/* hoofdlijn: eerst een vaste reeks die het spel uitlegt, daarna zonder einde per tier */
G.mainQ=function(){const S=G.S,q=S.q;let o;if(q.m<D.MAIN.length){const w=D.MAIN[q.m],i=q.m;o=w;
    if(w.lk&&!G.has(w.lk)){const l=D.SYSL[w.lk];o={n:'Reach level '+l,v:()=>S.lv,goal:l,s:'home',wait:1};}
    else if(w.add&&q.b&&q.b[i])o=Object.assign({},w,{v:()=>w.v(S,G)-q.b[i]});}else{
    if(!q.e){const t=S.maxTier,w=[40,80,120].find(w=>w<D.tierNeed(t+1)&&(S.best[t]||0)<w);q.e=w?{t,w}:{t:t+1};}
    const e=q.e;o=e.w?{n:'Reach wave '+e.w+' in arena '+e.t,v:()=>S.best[e.t]||0,goal:e.w,p:1,s:'home'}:{n:'Reach arena '+e.t,v:()=>S.maxTier,goal:e.t,p:3,s:'home'};}
  const v=Math.min(o.goal,o.v(S,G));return {n:o.n,v,goal:o.goal,g:o.g||0,p:o.p||0,s:o.s,ok:v>=o.goal&&!o.wait&&G.has('quests')};};
G.claimMain=function(){const S=G.S,m=G.mainQ();if(!m.ok)return null;S.gems+=m.g;S.packs+=m.p;S.q.m++;S.q.e=null;S.q.done++;G.addXp(G.xpPart(D.XP.main));return m;};

/* ---------- beproevingen ---------- */
G.trialOpen=()=>G.has('trial');
G.startTrial=function(id){const L=G.S.trials[id]||0;if(!G.trialOpen()||L>=D.TRIAL_MAX||D.trialTier(L)>G.S.maxTier)return false;G.endRun(false,true);G.newRun(D.trialTier(L),{id,l:L,goal:D.trialWave(L)});return true;};

/* ---------- autokoop in gevecht ---------- */
G.runCost=(run,id,n)=>{const u=D.UP[id];return geoSum(u.r,u.rg,run.lv[id]||0,n||1)*G.M.runCost;};
G.buyRun=function(run,id,want){if(!G.unlocked(id)||G.full(id,run))return false;const n=G.bulk(id,want||1,run);if(n<1)return false;const c=G.runCost(run,id,n);if(run.cash<c)return false;run.cash-=c;run.lv[id]=(run.lv[id]||0)+n;(run.bc=run.bc||{})[D.UP[id].cat]=1;run.dirty=true;G.S.st.runUps+=n;G.misAdd('runUps',n);return true;};
G.aRunOpen=()=>G.has('auto');
G.autoRun=function(run){const S=G.S;for(let i=0;i<12;i++){let b=null,bc=Infinity;for(const u of D.UPS){if(!S.auto.cat[u.cat]||!G.unlocked(u.id)||G.full(u.id,run))continue;const c=G.runCost(run,u.id)*u.w*(u.id==='dmg'||u.id==='hp'?.6:1);if(c<bc){bc=c;b=u;}}if(!b)return;let k=1;while(k<20&&G.runCost(run,b.id,k*2)<run.cash*.1&&G.lvl(b.id,run)+k*2<=b.max)k*=2;if(!G.buyRun(run,b.id,k))return;}};

/* ---------- offline ---------- */
D.OFF=.05;D.OFF_H=24;   /* klein extraatje: 5% van je gemiddelde inkomen, hooguit 24 uur. Lab en Skill Tree brengen het langzaam naar bijna 10% */
G.offHours=()=>D.OFF_H;
G.offPart=()=>D.OFF*(2-1/Math.max(1,G.M.off));
/* weg geweest: coins, gems en XP tellen tot offHours, onderzoek loopt altijd door. Klok teruggezet: niets erbij en niets eraf */
G.offline=function(sec){
  const S=G.S;if(!(sec>0))return {sec:0,cap:0,c:0,g:0,x:0,lv:0,e:0,labs:0};const l0=S.lv,cap=Math.min(sec,G.offHours()*3600),e=G.offPart(),cm=S.rate.avg===undefined?S.rate.cpm:S.rate.avg,xm=(S.rate.xpa===undefined?S.rate.xpm:S.rate.xpa)||0,lb=Object.assign({},S.labs);
  const c=cm*cap/60*e,g=Math.min(60,Math.floor(cap/3600*G.M.gems));
  S.coins+=c;S.cyc.coins+=c;S.st.coins+=c;S.gems+=g;S.cyc.t+=sec;/* hooguit de XP van een level tegelijk */const x=Math.min(xm*cap/60*e*G.xpMul(),D.xpNeed(S.lv));G.addXp(x/G.xpMul());const b=S.st.labs;G.tickLabs(sec,true);
  return {sec,cap,c,g,e,x,lv:S.lv-l0,labs:S.st.labs-b,done:D.LABS.filter(l=>(S.labs[l.id]||0)>(lb[l.id]||0)).map(l=>[l.n,S.labs[l.id]])};
};

/* ---------- opslaan ---------- */
const KEY='vectorbastion'+(root.LKDEV&&!root.LKFile?'_dev':'');
const merge=(b,o)=>{for(const k in o){if(o[k]===undefined)continue;if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k]))merge(b[k],o[k]);else b[k]=o[k];}return b;};
const fix=(k,v)=>typeof v==='number'&&!isFinite(v)?0:v;
G.ser=function(){const S=G.S;S.last=G.now();{let q=G.run;if(q&&q.trial&&q.trial.pk)q=q.held;S.run=q&&!q.over?G.snap(q):null;}return JSON.stringify(S,fix);};
/* In het Windows-programma staat de opslag in bestanden (zie app/main.js), in een browser in localStorage. */
const file=()=>root.LKFile||null;
const res=r=>{if(r&&!r.ok)G.emit('saveerr',r.err);else G.lastSave=G.now();return !!(r&&r.ok);};
G.save=function(sync){if(G.noSave||!G.S)return false;try{const s=G.ser();if(file()){if(sync)return res(file().saveSync(s));file().save(s).then(res,e=>G.emit('saveerr',e));return true;}
  const o=root.localStorage,p=o.getItem(KEY);if(p&&(!G._bk||G.now()-G._bk>6e5)){o.setItem(KEY+'_reserve',p);G._bk=G.now();}o.setItem(KEY,s);G.lastSave=G.now();return true;}catch(e){G.emit('saveerr',e);return false;}};
/* 1.10.1, op verzoek: een keer terug naar tier 1, vlak voor de Titan van wave 50. Level, kaarten, gems, quests, onderzoek en ontgrendelingen blijven.
   raw = de opslag van vlak ervoor; die gaat als aparte kopie naar de map backups en wordt bij terugzetten niet nog eens teruggedraaid */
const BACK={ws:{dmg:15,aspd:6,regen:6,cash:6,cashW:15,coinW:11,defP:10,hp:1,xp:8,coins:1,dpm:6,defA:3,multiC:1},coins:180,cyc:7600,
 run:{tier:1,trial:null,wave:47,lv:{cashW:34,cash:24,dmg:42,aspd:18,xp:10,coinW:7,coins:12,range:4,hp:24,regen:21,defP:8,defA:4},perks:{p_regen:1},cash:260,coins:0,cq:0,kills:430,gems:0,stones:0,shards:0,hpP:1,hpW:47,atkW:47,perkQ:0,nextPerk:60,rev:0,t:930,real:465,fsUsed:0,pgUsed:0,xpB:0,bc:{u:1,a:1,d:1},ez:-1}};
function setBack(S,raw){const f={tier:S.maxTier,wave:S.best[S.maxTier]||0};
  for(const id in S.ws){const n=Math.min(S.ws[id],BACK.ws[id]||0);if(n>0)S.ws[id]=n;else delete S.ws[id];}
  S.coins=Math.min(S.coins,BACK.coins);S.cyc.coins=Math.min(S.cyc.coins,BACK.cyc);S.best={1:49};S.st.bestWave=49;S.tier=S.maxTier=1;S.scar={};S.run=JSON.parse(JSON.stringify(BACK.run));
  const o=JSON.parse(raw);o.fix={...o.fix,back:1};G.rawBack=JSON.stringify(o);return f;}
G.parse=function(s){const o=JSON.parse(s);if(!o||typeof o!=='object'||!o.st||!o.ws||typeof o.coins!=='number')throw new Error('geen geldige opslag');const S=merge(G.fresh(),o);if(o.lv===undefined&&(o.st.waves>0||o.st.runs>0))G.migrate(S);/* 1.9.1: spelers van voor de grotere wapenkans krijgen een keer een Level Up Pack van hun eigen level */if(o.gift===undefined&&o.st.runs>0&&S.lv>1){S.lvp.push(S.lv);G.gave=1;}/* 1.10.1: Multishot Chance ging van 0.8% naar 0.6% per level. Eenmalig: levels blijven, per verloren procentpunt een kaartpakket */if(!o.fix||!o.fix.multi){const l=S.ws.multiC||0;S.fix={...S.fix,multi:1};if(l>0){const p=Math.max(1,Math.min(20,Math.ceil(l*.2-1e-9)));S.packs+=p;S.fix.show={l,a:l*.008,b:l*.006,p};}}if(!o.fix||!o.fix.back){S.fix={...S.fix,back:1};if(S.st.bestWave>=50&&!S.st.novas&&!S.st.sings&&!S.st.eters){const f=setBack(S,s);S.fix.show={...S.fix.show,back:f};}}/* 1.14.0: twee gratis kaartpakketten, een keer, voor wie al speelde */if((!o.fix||!o.fix.two)&&o.st.runs>0){S.fix={...S.fix,two:1};S.packs+=2;G.gave=2;}/* 1.16.1: het wapen ligt een keer los klaar, zodat je het zelf laat fuseren */if(!o.fix||!o.fix.wslot){S.fix={...S.fix,wslot:1};if(S.wpn){S.wpn=S.wpn2=null;G.loose=1;}}/* 1.17.0: gratis upgrades gingen van 0.75% naar 0.4% per level. Eenmalig: levels blijven, per verloren procentpunt een kaartpakket */if(!o.fix||!o.fix.free){const w=S.ws,l=(w.freeA||0)+(w.freeD||0)+(w.freeU||0);S.fix={...S.fix,free:1};if(l>0){const p=Math.max(1,Math.min(20,Math.ceil(l*.35-1e-9))),m=Math.max(w.freeA||0,w.freeD||0,w.freeU||0);S.packs+=p;S.fix.show={...S.fix.show,fr:{m,p}};}}/* balans-2: kansen geven minder per level. Eenmalig: levels blijven, per verloren procentpunt een kaartpakket */if(!o.fix||!o.fix.cut){S.fix={...S.fix,cut:1};let v=0;const l=[];for(const [id,a] of [['critC',.01],['multiC',.006],['rapidC',.0025],['bounceC',.009],['superC',.004]]){const n=S.ws[id]||0;if(!n)continue;const q=n*(a+1e-12-(D.UP[id].v(1)-D.UP[id].v(0)));v+=q;l.push([id,D.UP[id].v(0)+n*a,D.UP[id].v(n)]);}if(l.length){const p=Math.max(1,Math.min(30,Math.ceil(v*100-1e-6)));S.packs+=p;S.fix.show={...S.fix.show,cut:{p,l}};}}/* 1.16.1: weapon-cards.js rekent de ervaring om zonder een level te verliezen */S.fix.wxp=o.fix&&o.fix.wxp?1:0;/* 30 december: speciale wapens hadden een paar uur minder exemplaren nodig. Eenmalig, alleen voor wie toen speelde: het niveau van toen blijft */if(!o.fix||!o.fix.wcop){S.fix.wcop=1;if(o.last>=Date.UTC(2026,11,30,8))for(const c of D.CARDS)if(c.weapon&&S.cards[c.id]>0){const q=c.r===2?[1,2,3,5,7,10,14]:[1,2,3,4,5,6,7],l=q.filter(x=>S.cards[c.id]>=x).length;S.cards[c.id]=Math.max(S.cards[c.id],D.cop(c)[l-1]);}}G.first(S);/* automatisering die je level nog niet heeft staat uit, zodat je haar later zelf aanzet */for(const [k,id] of [['restart','autoNext'],['run','auto'],['perk','autoPerk'],['ws','autoWs'],['lab','autoLab']])if(S.lv<D.SYSL[id])S.auto[k]=false;return S;};
G.load=function(){let l=[];G.loadBad=0;
  if(file()){const r=file().load();l=r.list;G.loadBad=r.bad;G.fromDemo=!!r.demo;}else try{l=[root.localStorage.getItem(KEY),root.localStorage.getItem(KEY+'_reserve')].filter(Boolean);}catch(e){}
  for(const s of l)try{G.S=G.parse(s);break;}catch(e){G.loadBad++;}
  const nw=!G.S;if(nw)G.S=G.fresh();G.clean();G.recalc();G.checkDay();return !nw;};
G.clean=function(){const S=G.S;for(const k in D.TREES)for(const id in S.tree[k]){const n=D.TREES[k].by[id];if(!n)delete S.tree[k][id];else S.tree[k][id]=Math.min(n.max,S.tree[k][id]);}S.eq=S.eq.filter(i=>D.CARD[i]);for(const c of ['coins','gems','stones','shards','dust','dark','eons'])if(!(S[c]>=0))S[c]=0;while(S.labQ.length<S.labSlots)S.labQ.push(null);S.maxTier=Math.max(1,Math.floor(S.maxTier)||1);S.tier=Math.max(1,Math.min(S.maxTier,Math.floor(S.tier)||1));};
G.exp=()=>'VB1.'+root.btoa(unescape(encodeURIComponent(G.ser())));
const keepOld=n=>{const s=G.ser();if(file()){const r=file().special(n,s);if(r&&r.ok===false)throw new Error('backup failed');}else try{root.localStorage.setItem(KEY+'_'+n,s);}catch(e){}};
G.imp=function(t){t=t.trim();if(!t.startsWith('VB1.'))throw new Error('not a Vector Bastion code');const S=G.parse(decodeURIComponent(escape(root.atob(t.slice(4)))));keepOld('before-import');G.run=null;G.S=S;G.clean();G.recalc();G.checkDay();};
/* een reservekopie terugzetten: eerst een kopie van nu, dan het bestand schrijven; daarna laadt het venster opnieuw */
G.restore=function(t){G.parse(t);keepOld('before-restore');G.noSave=true;const r=file().saveSync(t);if(r&&r.ok===false){G.noSave=false;throw new Error(r.err);}};
G.wipe=function(){keepOld('before-reset');G.run=null;G.S=G.fresh();G.recalc();G.checkDay();};
G.init=function(S){G.S=S||G.fresh();G.run=null;G.recalc();G.checkDay();};
if(typeof module!=='undefined')module.exports=G;
})(typeof window!=='undefined'?window:globalThis);
