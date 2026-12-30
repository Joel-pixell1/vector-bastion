/* VECTOR BASTION - Pack Battles: korte losse gevechten waar je een card pack mee wint. Laden na portals.js. Alleen regels.
   Je gewone gevecht staat zolang stil in r.held en gaat daarna precies zo verder; de opslag bewaart altijd dat gewone gevecht. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,TAU=Math.PI*2,{note,fx}=BT.x,add=BT.api.add;
/* hp en atk: stage 1; up en upA: per stage erbij; time: seconden voor een gewone stage */
const PB=G.PB={hp:3000,up:1.28,atk:5,upA:1.2,time:90,titan:180,wave:180};
/* m = deel van de kracht, zodat elke soort ongeveer even zwaar is; b = bosses, t = seconden */
const T=D.PBT={
 duel:{n:'Duel',d:'Destroy the boss.',m:1},
 swarm:{n:'Swarm',d:'Swarms keep coming until the boss falls.',m:.85,sw:1},
 two:{n:'Twin Bosses',d:'Two bosses attack at the same time.',m:.45,b:2,sim:1},
 clock:{n:'Countdown',d:'Destroy the boss within 40 seconds.',m:1,t:40},
 noreg:{n:'No Repairs',d:'Your Health Regen does not work.',m:1},
 wpn:{n:'Weapon Only',d:'Only your special weapon and your cards do damage.',m:.35,shut:1},
 bare:{n:'Bare Hands',d:'Your cards and modules do not work.',m:.35,am:.45,rule:'nocard'},
 rage:{n:'Berserk',d:'The boss grows stronger every second.',m:.9,rage:1},
 blind:{n:'Blind Spot',d:'Your Range is halved.',m:.6,mod:{range:-.5}},
 three:{n:'Gauntlet',d:'Three bosses, one after another.',m:.45,b:3,t:130},
 titan:{n:'Titan',d:'Defeat a Titan for a better pack.',m:.8}
};
for(const k in T){const q=T[k];q.id=k;D.TRIAL['pk_'+k]={id:'pk_'+k,n:q.n,d:q.d,mod:q.mod,rule:q.rule,r:{}};}
const ORDER=['duel','swarm','two','clock','noreg','wpn','rage','blind','three','titan'];
PB.twist=n=>{let k=ORDER[(n-1)%10];if(k==='wpn'&&!LK.WP.cur())k='bare';return T[k];};
PB.stage=()=>(G.S.pb||0)+1;
PB.power=n=>({hp:PB.hp*Math.pow(PB.up,n-1),atk:PB.atk*Math.pow(PB.upA,n-1)});
PB.on=r=>!!(r&&r.trial&&r.trial.pk);
PB.open=()=>G.has('packb');
/* Zijroutes: eigen tegenstanders, een eigen regel die bepaalde kaarten sterker maakt (cw), eigen beloning. need = totaal aantal gewonnen gevechten */
const DEF={c_hp:1,c_regen:1,c_defA:1,c_defP:1,c_steal:1,c_phoenix:1};
const R=PB.R={
 scrap:{n:'Scrapyard',col:'#ffb454',need:2,rule:'Common cards count 3x, Rare cards 2x.',cw:c=>c.r===0?3:c.r===1?2:1,atk:1,hp:1,
  foes:[['Tinker','swarm'],['Rivet','armor'],['The Pair','twin'],['Hotwire','rage'],['Stacker','trio'],['Junk King','swarm','armor']],
  rew:s=>s%2?{gems:10}:{packs:1}},
 wall:{n:'Bulwark',col:'#5ce1c6',need:6,rule:'Defense cards count 3x. Enemies hit harder.',cw:c=>DEF[c.id]?3:1,atk:1.6,hp:1,
  foes:[['Hammer','fierce'],['Ember','rage'],['Iron Fists','twin','fierce'],['Siege','swarm','fierce'],['Anvil','armor','fierce'],['Ram','trio']],
  rew:s=>s%3?{gems:15}:{packs:1}},
 high:{n:'High Table',col:'#b98cff',need:12,rule:'Epic and Legendary cards count 2x.',cw:c=>c.r>=2?2:1,atk:1,hp:1.2,
  foes:[['Warden','armor'],['Mender','heal'],['Triumvir','trio'],['Duchess','rush'],['Regent','twin','heal'],['Sovereign','armor','rage']],
  rew:s=>s%5?{gems:10}:{level:1}}
};
const TR={armor:{n:'Armored',hp:1.3},fierce:{n:'Fierce',am:1.4},swarm:{n:'Swarms',m:.85,sw:1},twin:{n:'Twin bosses',m:.45,b:2,sim:1},trio:{n:'Three in a row',m:.45,b:3,t:130},
 rage:{n:'Grows stronger',m:.9,rage:1},heal:{n:'Repairs itself',m:.85,heal:.006},rush:{n:'45 second limit',m:.7,t:45}};
D.TRIAL.pk_opp={id:'pk_opp',n:'Card fight',d:'',r:{}};
function foe(f){const q={id:'opp',n:f[0],m:1,am:1,d:f.slice(1).map(k=>TR[k].n).join(', ')};for(const k of f.slice(1)){const t=TR[k];q.m*=(t.m||1)*(t.hp||1);q.am*=t.am||1;for(const x of ['b','t','sim','sw','rage','heal'])if(t[x])q[x]=t[x];}return q;}
const P=()=>{const S=G.S,o=S.pbr||(S.pbr={});o.s=o.s||{};o.p=o.p||{};return o;};
PB.wins=()=>{const o=P();return (G.S.pb||0)+(o.dw||0)+Object.values(o.s).reduce((a,b)=>a+b,0);};
PB.today=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate();};
/* wat er op een route nu klaarstaat */
PB.info=id=>{
  const o=P();
  if(id==='main'){const n=PB.stage(),q=PB.twist(n);return {id,n:'Main Line',open:true,stage:n,pow:n,q,cr:'',rule:'',col:'#5ce0ff',rew:n%10?{packs:1}:{level:1}};}
  if(id==='daily'){const d=PB.today(),h=(d*7919)%9973,keys=['','scrap','wall','high'],cr=keys[h%4],rt=R[cr],all=Object.keys(R).flatMap(k=>R[k].foes),f=all[h%all.length],names=['Vex','Nyx','Orin','Kade','Sable','Juno','Rook','Lyra','Dax','Mira','Zeph'],q=foe([names[h%names.length],...f.slice(1)]);
    return {id,n:'Daily Rival',open:true,done:o.day===d,pow:Math.max(1,(G.S.pb||0)-2),q,cr,rule:rt?rt.rule:'',col:'#ff6ec7',rew:{packs:1}};}
  const rt=R[id],s=(o.s[id]||0)+1,pow=Math.max(o.p[id]||1,(G.S.pb||0)-3);
  return {id,n:rt.n,open:PB.wins()>=rt.need,left:Math.max(0,rt.need-PB.wins()),stage:s,pow,q:foe(rt.foes[(s-1)%rt.foes.length]),cr:id,rule:rt.rule,col:rt.col,rew:rt.rew(s)};
};
/* hoe sterk een kaart in dit gevecht telt */
PB.cardW=(tr,c)=>tr&&tr.cr&&R[tr.cr]?R[tr.cr].cw(c):1;
G.startPack=function(route){
  if(!PB.open()||PB.on(G.run))return false;
  const i=PB.info(route||'main');if(!i.open||i.done)return false;
  const n=i.pow,q=i.q,held=G.run&&!G.run.over?G.run:null,p=PB.power(n),S=G.S,rt=R[i.id];
  const r=G.newRun(1,{id:'pk_'+(i.id==='main'?q.id:'opp'),pk:n,l:n,goal:1e9,rt:i.id,cr:i.cr},true);S.st.runs--;
  r.held=held;r.wave=PB.wave;r.nextPerk=1e9;r.perkQ=0;r.cash=0;r.cometT=1e9;r.e=[];r.eHp=p.hp/75*(rt?rt.hp:1);r.eAtk=p.atk*(q.am||1)*(rt?rt.atk:1);
  const A=G.rnd()*TAU;r.bt={w:r.wave,p:{k:'front',n:0,A,boss:true},c:0,sw:0,st:[],vol:[],l:[],jam:0,pd:0,main:1,more:0,po:[]};
  const t=q.t||(q.id==='titan'?PB.titan:PB.time),label=i.id==='daily'?i.n:i.n+' '+i.stage;
  r.pk={q,T:t,T0:t,left:q.b||1,all:q.b||1,list:[],in:.6,A,sw:3,end:0,id:i.id,label,stage:i.stage,rew:i.rew,rule:i.rule,hpx:rt?rt.hp:1};
  note(label+': '+q.n,i.rule||q.d,q.id==='titan'?'#ffffff':i.col,1);
  return true;
};
function boss(r){
  const k=r.pk,q=k.q,i=k.all-k.left,ti=q.id==='titan',hp=PB.power(r.trial.pk).hp*q.m*k.hpx,a=k.A+i*(q.sim?Math.PI:2.1);k.left--;
  const e=add(r,r.bt,ti?'titan':'boss',a,r.s.range,1);if(!e)return;
  e.bw=ti?50*(1+Math.max(0,Math.floor((r.trial.pk/10-1)%4))):10*(1+(r.trial.pk*2+i)%4);e.hp=e.max=hp/(ti?BT.TK.hp:BT.BK.hp);k.list.push(e);
  if(!ti)BT.bossIn(r,e);
}
/* voor de gewone stap: de wave staat stil */
function before(r,dt){
  const k=r.pk;r.wt=0;r.phase=0;r.left=r.tot=1;r.cash=0;if(k.q.shut)r.fire=0;if(k.q.id==='noreg')r.s.regen=0;
  if(k.end>0)return;
  if((k.in-=dt)<=0&&k.left>0){if(k.q.sim)while(k.left>0)boss(r);else if(!k.list.length||k.list.every(e=>e.dead))boss(r);}
  if(k.q.sw&&(k.sw-=dt)<=0){k.sw=6;const b=r.bt;b.sw=Math.min(30,10+Math.floor(r.trial.pk/2));b.swT=1.4;b.swA=G.rnd()*TAU;b.swW=0;}
  if(k.q.rage)for(const e of k.list)if(!e.dead)e.atk*=1+.04*dt;
  if(k.q.heal)for(const e of k.list)if(!e.dead)e.hp=Math.min(e.max,e.hp+e.max*k.q.heal*dt);
}
{const f=G.step;G.step=function(r,dt){
  if(!PB.on(r)||r.over)return f(r,dt);
  const k=r.pk;before(r,dt);f(r,dt);if(r.over||G.run!==r)return;
  if(k.end>0){if((k.end-=dt)<=0)G.packEnd(true);return;}
  if(!k.left&&k.list.every(e=>e.dead)){k.end=1;for(const e of r.e)e.dead=true;return;}
  if((k.T-=dt)<=0){k.late=1;G.packEnd(false);}
};}
/* na een verlies: een korte regel met wat had geholpen */
PB.tip=(late,left,cr)=>{
  const S=G.S,eq=new Set(S.eq),own=c=>G.cardLv(c.id)>0,near=left<=.15?'So close. ':'';
  if(cr){const w=R[cr].cw,on=S.eq.filter(id=>D.CARD[id]&&w(D.CARD[id])>1).length,more=D.CARDS.find(c=>w(c)>1&&own(c)&&!eq.has(c.id));
    if(on<3&&more)return near+'Cards with the bonus here: '+on+'. Try '+more.n+'.';}
  const list=late?['c_boss','c_dmg','c_aspd','c_crit','c_wrath','c_haste']:['c_hp','c_defP','c_steal','c_regen','c_phoenix','c_defA'],c=list.map(id=>D.CARD[id]).find(c=>c&&own(c)&&!eq.has(c.id));
  return near+(late?'You needed more damage.':'Your defense was too weak.')+(c?' Try the '+c.n+' card.':late?' Upgrade damage in your Workshop.':' Upgrade health in your Workshop.');
};
G.packEnd=function(win,silent){
  const r=G.run;if(!PB.on(r)||r.over)return;r.over=true;const S=G.S,n=r.trial.pk,k=r.pk,o=P();let max=0,hp=0;
  for(const e of k.list){max+=e.max;hp+=e.dead?0:Math.max(0,e.hp);}
  const left=max?hp/max*(1/k.all)*k.list.length+k.left/k.all:1,cr=r.trial.cr;
  G.run=r.held;if(r.held)r.held.dirty=true;
  let level=0,opened=[];const rew=k.rew;
  if(win){const was=Object.keys(R).filter(id=>PB.wins()>=R[id].need);
    if(k.id==='main')S.pb=n;else if(k.id==='daily'){o.day=PB.today();o.dw=(o.dw||0)+1;}else{o.s[k.id]=(o.s[k.id]||0)+1;o.p[k.id]=n+1;}
    if(rew.level){level=S.lv;S.lvp.push(S.lv);}if(rew.packs)S.packs+=rew.packs;if(rew.gems)S.gems+=rew.gems;
    opened=Object.keys(R).filter(id=>PB.wins()>=R[id].need&&!was.includes(id)).map(id=>R[id].n);}
  if(!silent)G.emit('packend',{n,route:k.id,label:k.label,win:!!win,level,packs:rew.packs||0,gems:rew.gems||0,opened,late:!!k.late,q:k.q,left,tip:win?'':PB.tip(!!k.late,left,cr)});
};
/* alles wat een gevecht beeindigt ziet eerst de Pack Battle; bij een stille stop (Ascend) telt daarna het gewone gevecht */
{const f=G.endRun;G.endRun=function(win,silent){if(!PB.on(G.run))return f(win,silent);G.packEnd(false,silent);if(silent)return f(win,silent);};}
if(typeof module!=='undefined'&&module.exports)module.exports=PB;
})(typeof window!=='undefined'?window:globalThis);
