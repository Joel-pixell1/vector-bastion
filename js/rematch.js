/* VECTOR BASTION - Boss Rematch en Nemesis. Laden na alle andere regels. Alleen regels; beeld in rematch-view.js.
   Rematch: een verslagen boss opnieuw bevechten op steeds hogere levels. Zelfde opzet als een Pack Battle: het gewone gevecht wacht in r.held.
   Het lopende gevecht staat in S.rm.live en gaat na opnieuw openen verder. Winnen geeft voorgoed een mark van die boss, verliezen kost niets.
   Nemesis: wie je gewone gevecht beeindigt komt in een later gevecht terug, met wat hij leerde. Nooit meer dan een tegelijk. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,PB=G.PB,TAU=Math.PI*2,{note,fx}=BT.x,add=BT.api.add,speed=BT.api.speed;
const RM=G.RM={
  /* level 1 = zoveel seconden gewoon vuur van je toren; een keer gemeten bij je eerste rematch, daarna vast: sterker worden = hoger komen */
  sec:30,hp:1.22,hit:.01,atk:1.16,time:120,
  /* eigen boss, bonus per gewonnen level */
  B:{ram:{m:'dmg',v:.01,n:'damage'},salvo:{m:'aspd',v:.005,n:'attack speed'},brood:{m:'coins',v:.02,n:'coins'},guard:{m:'hp',v:.015,n:'health'},
     twin:{m:'xp',v:.015,n:'XP'},phase:{m:'critD',v:.01,n:'critical damage'},lance:{m:'bossD',v:.02,n:'damage to bosses'},harb:{m:'regen',v:.015,n:'health regen'}},
  /* vanaf welk level een boss anders gaat vechten */
  T:[[3,'two','Second attack'],[5,'borrow','Borrows attacks'],[8,'fast','Relentless'],[11,'ward','Aegis'],[14,'copy','Mirror'],[18,'twice','Frenzy']],
  /* van welke wave je een soort zeker al tegenkwam (voor oude saves) */
  old:{ram:10,salvo:20,brood:40,guard:40,twin:60,phase:70,lance:130,harb:150}};
const KIND={};for(const k of BT.BOSSES.concat(BT.BOSS2))if(RM.B[k.id])KIND[k.id]=k;
RM.KIND=KIND;
const data=()=>{const S=G.S,o=S.rm||(S.rm={});o.seen=o.seen||{};o.l=o.l||{};return o;};
RM.data=data;
RM.open=()=>PB.open();
RM.seen=id=>!!data().seen[id]||Math.max(0,...Object.values(G.S.best||{}))>RM.old[id];
RM.level=id=>(data().l[id]||0)+1;
RM.traits=l=>RM.T.filter(t=>l>=t[0]);
RM.next=l=>RM.T.find(t=>t[0]>l);
RM.rew=(id,l)=>l%10===0?{packs:1}:{gems:3+Math.min(12,Math.floor(l/2))};
RM.on=r=>!!(r&&r.trial&&r.trial.rm);
/* welke soort boss er nu gemaakt wordt: rematch en nemesis kiezen die zelf */
let FORCE=null;
const forced=()=>FORCE||(RM.on(G.run)?G.run.trial.rm:null);
{const f=BT.bossOf;BT.bossOf=w=>{const q=forced();return q?KIND[q.id]:f(w);};}
{const f=BT.eliteOf;BT.eliteOf=(w,...a)=>{const q=forced();if(!q)return f(w,...a);if(!(q.l>=5))return null;const l=Object.keys(KIND).slice(0,6).filter(k=>k!==q.id);return KIND[l[q.l%l.length]];};}
{const f=BT.bossName;BT.bossName=(w,...a)=>{const q=forced();return q?{n:KIND[q.id].n,d:KIND[q.id].d}:f(w,...a);};}

/* ---------- REMATCH ---------- */
D.TRIAL.pk_rm={id:'pk_rm',n:'Boss Rematch',d:'',r:{}};
const anchor=r=>{const o=data(),s=r.s;return o.base||(o.base={hp:Math.max(50,s.dmg*s.aspd*(1+s.critC*(s.critD-1))*s.bossD*RM.sec),atk:(s.hp*RM.hit+s.defA)/Math.max(.05,1-s.defP)});};
function spawn(r,share){
  const k=r.pk,q=r.trial.rm,e=add(r,r.bt,'boss',k.A+(k.list.length?Math.PI:0),r.s.range,1);if(!e)return null;
  e.bw=q.l>=3?40:12;e.hp=e.max=k.H*share/BT.BK.hp;e.atk=k.Atk/BT.BK.atk;e.bt=1;e.arcs=1;k.list.push(e);BT.bossIn(r,e);return e;
}
RM.start=function(id,live){
  const boss=KIND[id];if(!boss||!RM.open()||PB.on(G.run)||!live&&!RM.seen(id))return false;
  const l=live?live.l:RM.level(id),held=G.run&&!G.run.over?G.run:null;
  const r=G.newRun(1,{id:'pk_rm',pk:l,l,goal:1e9,rt:'rm',rm:{id,l}},true);G.S.st.runs--;
  const b=anchor(r);r.held=held;r.wave=PB.wave;r.nextPerk=1e9;r.perkQ=0;r.cash=0;r.cometT=1e9;r.e=[];
  const H=b.hp*Math.pow(RM.hp,l-1),Atk=b.atk*Math.pow(RM.atk,l-1),A=G.rnd()*TAU,tr=RM.traits(l);r.eHp=H/250;r.eAtk=Atk*.4;
  r.bt={w:r.wave,p:{k:'front',n:0,A,boss:true},c:0,sw:0,st:[],vol:[],l:[],jam:0,pd:0,main:1,more:0,po:[]};
  const nx=RM.next(l);
  r.pk={q:{id:'rm',n:boss.n+' · Level '+l,d:boss.d,m:1},T:RM.time,T0:RM.time,left:0,all:1,list:[],in:0,A,sw:3,end:0,id:'rm',label:boss.n+' '+l,stage:l,rew:RM.rew(id,l),
    rule:tr.length?tr.map(t=>t[2]).join(' · '):boss.d,hpx:1,H,Atk,rm:{ph:0,copy:0,was:0,n:0},wait:live?3:0};
  const e=spawn(r,1);if(!e){G.run=held;return false;}
  if(live){k0(r,e,live);}
  else{data().live=snapLive(r);note(boss.n+' · Level '+l,nx&&l+1>=nx[0]?'Next level: '+nx[2]:boss.d,boss.c,1);}
  return true;
};
/* een opgeslagen rematch: health van boss, spiegelbeeld en toren, en de klok */
function k0(r,e,v){
  const k=r.pk,m=k.rm;e.hp=e.max*v.hp;m.ph=v.ph||0;m.copy=v.copy?1:0;
  if(v.tw>0){const t=spawn(r,.35);if(t)t.hp=t.max*v.tw;}
  if(v.hp<=0){e.dead=true;}
  k.T=v.t;r.hp=r.s.hp*Math.max(.02,v.th);r.rev=v.rev||0;
}
function snapLive(r){
  const k=r.pk,a=k.list[0],b=k.list[1],f=e=>e&&!e.dead?Math.max(0,e.hp/e.max):0;
  return {id:r.trial.rm.id,l:r.trial.rm.l,hp:f(a),tw:f(b),copy:k.rm.copy,ph:a&&a.ph||0,t:k.T,th:Math.max(0,r.hp/r.s.hp),rev:r.rev};
}
RM.restore=function(){
  RM.ready=true;const v=G.S&&G.S.rm&&G.S.rm.live;if(!v||PB.on(G.run))return false;
  if(!(v.t>0)||!KIND[v.id]||!RM.start(v.id,v)){data().live=null;return false;}
  return true;
};
/* hoger level, andere gevechten */
function fight(r,dt){
  const k=r.pk,m=k.rm,l=r.trial.rm.l,e=k.list[0];
  for(const o of k.list){const s=o.bs;if(!s||o.dead)continue;
    if(l>=8&&!s.cast&&!s.run)s.cd-=dt*.45;
    if(l>=18&&o.wasCast&&!s.cast){o.again=!o.again;if(o.again)s.cd=Math.min(s.cd,.35);}o.wasCast=s.cast;
    if(l>=11&&o.ph>(o.wph||0)){o.wph=o.ph;o.sh=(o.sh||0)+14+l;fx({k:'ward',x:o.x,y:o.y,r:14});}}
  if(l>=14&&!m.copy&&e&&!e.dead&&e.bs&&e.hp<e.max*.5){m.copy=1;if(spawn(r,.35))note('Mirror','',KIND[r.trial.rm.id].c);}
}
{const f=G.step;G.step=function(r,dt){
  if(!RM.on(r)||r.over)return f(r,dt);
  if(r.pk.wait>0){r.pk.wait-=dt;return;}
  fight(r,dt);f(r,dt);
};}
{const f=G.packEnd;G.packEnd=function(win,silent){
  const r=G.run;if(!RM.on(r))return f(win,silent);if(r.over)return;r.over=true;
  const S=G.S,o=data(),k=r.pk,{id,l}=r.trial.rm,B=RM.B[id];o.live=null;
  let hp=0,max=0;for(const e of k.list){max+=e.max;hp+=e.dead?0:Math.max(0,e.hp);}
  G.run=r.held;if(r.held)r.held.dirty=true;
  const rew=k.rew;if(win){o.l[id]=Math.max(o.l[id]||0,l);if(rew.gems)S.gems+=rew.gems;if(rew.packs)S.packs+=rew.packs;G.recalc();}
  if(!silent)G.emit('rmend',{id,l,win:!!win,late:!!k.late,left:max?hp/max:1,gems:win&&rew.gems||0,packs:win&&rew.packs||0,n:KIND[id].n,bonus:B.n,v:B.v*l,new:win?RM.T.find(t=>t[0]===l+1):null});
};}

/* ---------- NEMESIS ---------- */
const NM=G.NM={from:30,at:.8,hp:2,hpUp:.6,atk:1,atkUp:.15,max:5,stay:180,rest:900,c:'#ff3d6e',
  names:['Vex','Nyx','Orin','Kade','Sable','Juno','Rook','Lyra','Dax','Mira','Zeph','Korr','Vale','Iris']};
/* wat hij kan leren: van wat hem het meeste pijn deed, anders iets nieuws */
NM.L={plate:{n:'Plating',d:'A shield that keeps coming back.'},shell:{n:'Weapon Shell',d:'Your weapons do 35% less damage to it.'},ground:{n:'Grounded',d:'Orbs, mines and thorns do 60% less damage to it.'},
  swift:{n:'Swift',d:'Moves and attacks faster.'},mend:{n:'Regrowth',d:'Repairs itself.'},brood:{n:'Escort',d:'Calls Swarmlings.'}};
const CAT={shot:'plate',over:'plate',rail:'plate',back:'plate',orb:'ground',mine:'ground',shock:'ground',thorn:'ground',dot:'ground',exec:'plate',purge:'ground'};
G.nmHurt=(e,d,src)=>{const c=CAT[src]||'shell',h=e.nm;h[c]=(h[c]||0)+d;return e.nl&&e.nl.includes(c)?d*(c==='shell'?.65:c==='ground'?.4:1):d;};
const learn=(n,hurt)=>{const have=n.learn,best=Object.keys(hurt||{}).sort((a,b)=>hurt[b]-hurt[a]).find(k=>!have.includes(k));const rest=['swift','mend','brood','plate'].filter(k=>!have.includes(k));
  const k=best||rest[Math.floor(G.rnd()*rest.length)];if(k)have.push(k);return k;};
NM.cur=()=>data().nm||null;
NM.name=n=>n.n+(n.rank>1?' · Rank '+n.rank:'');
NM.shape=n=>n.look?(D.EN[n.look]||{}).n:KIND[n.kind].n;
NM.waveFor=(n,tier)=>{let w=Math.max(20,Math.round(n.wave*NM.at*(tier>n.tier?.5:1)));if(w%10===0)w+=3;return w;};
const boss=r=>r.nmE&&!r.nmE.dead?r.nmE:null;
function arrive(r,v){
  const n=NM.cur(),b=r.bt;if(!n||!b)return;
  const e=add(r,b,'boss',G.rnd()*TAU,r.s.range,1);if(!e)return;
  e.bw=Math.max(20,r.wave);e.nemesis=1;e.arcs=1;e.nk={id:n.kind,l:0};e.look=n.look;e.nl=n.learn.slice();e.nm={};e.rank=n.rank;e.age0=v?v.t:0;e.frac=v?v.hp:1;r.nmE=e;r.nm={on:1};
  FORCE=e.nk;try{BT.bossIn(r,e);}finally{FORCE=null;}
  note('Nemesis: '+NM.name(n),n.learn.length?'Learned: '+n.learn.map(k=>NM.L[k].n).join(', '):'It remembers you',NM.c,1);
}
/* bosses.js rekent zijn health naar jouw kracht; pas daarna komt de rang erbovenop */
{const f=BT.boss;BT.boss=(r,e,dt,b)=>{
  if(!e.nemesis)return f(r,e,dt,b);
  const first=!e.bs;FORCE=e.nk;
  try{f(r,e,dt,b);}finally{FORCE=null;}
  if(first){const q=NM.hp+NM.hpUp*(e.rank-1);e.hp*=q;e.max*=q;e.atk*=NM.atk+NM.atkUp*(e.rank-1);e.hp=e.max*e.frac;e.bs.c=NM.c;const n=NM.cur();e.tn='Nemesis '+(n?n.n:'');}
};}
function hunt(r,dt){
  const n=NM.cur();
  if(!r.nm){if(n&&!n.rest&&r.wave>=NM.waveFor(n,r.tier)&&RM.open())arrive(r);return;}
  if(r.nm.back){const v=r.nm.back;r.nm=null;arrive(r,v);return;}
  const e=boss(r);if(!e||!e.bs)return;
  e.age0+=dt;const h=e.nl;
  if(h.includes('plate')){e.pl=(e.pl===undefined?0:e.pl)-dt;if(e.pl<=0){e.pl=8;e.sh=Math.max(e.sh||0,8+4*e.rank);fx({k:'ward',x:e.x,y:e.y,r:12});}}
  if(h.includes('mend'))e.hp=Math.min(e.max,e.hp+e.max*.006*dt);
  if(h.includes('swift')){if(!e.bs.cast&&!e.bs.run)e.bs.cd-=dt*.5;if(e.d>18&&!e.bs.cast&&e.st!==2)e.d-=e.v0*.4*dt;}
  if(h.includes('brood')){e.br=(e.br===undefined?3:e.br)-dt;if(e.br<=0){e.br=7;for(let i=0;i<4+e.rank;i++)add(r,r.bt,'swarm',e.a+(i-2)*.1,e.d+(i%2)*3,1.2);fx({k:'launch',x:e.x,y:e.y});}}
  if(e.age0>NM.stay){e.dead=true;r.nm={done:1};r.nmE=null;fx({k:'blink',x:e.x,y:e.y,x2:e.x*2,y2:e.y*2});note(n.n+' withdrew','',NM.c);}
}
{const f=G.step;G.step=function(r,dt){f(r,dt);if(!r.over&&!r.trial&&G.run===r)hunt(r,dt);};}
{const f=G.onKill;G.onKill=(r,e,src)=>{
  if(f)f(r,e,src);
  if(e.k==='boss'&&!r.trial&&!r.pk&&!e.nemesis&&KIND[e.bid])data().seen[e.bid]=1;
  if(!e.nemesis||r.trial)return;
  const S=G.S,o=data(),n=o.nm;r.nm={done:1};r.nmE=null;if(!n)return;
  const gems=8+6*n.rank,coins=Math.floor(r.coins*.1*n.rank),packs=n.rank>=2?1:0;
  S.gems+=gems;r.gems+=gems;S.packs+=packs;S.coins+=coins;S.cyc.coins+=coins;S.st.coins+=coins;r.coins+=coins;
  o.nmW=(o.nmW||0)+n.rank;o.nm=null;o.nmAfter=S.play+NM.rest;r.dirty=true;G.recalc();
  note(n.n+' destroyed','+'+gems+' gems'+(packs?' and a card pack':''),NM.c,1);fx({k:'nova',x:0,y:0});
  G.emit('nmwin',{n:n.n,rank:n.rank,gems,coins,packs});
};}
/* wat het gevecht beeindigde */
function ended(r){
  const o=data(),n=o.nm,e=boss(r);
  if(n&&e){n.rank=Math.min(NM.max,n.rank+1);const k=learn(n,e.nm);n.wave=Math.max(n.wave,r.wave);n.lost=(n.lost||0)+1;if(n.lost>=3){n.rest=1;n.lost=0;}
    return {n:n.n,grew:n.rank,learned:k&&NM.L[k].n};}
  if(n){if(n.rest&&r.wave>=NM.waveFor(n,r.tier))n.rest=0;return null;}
  if(r.wave<NM.from||!RM.open()||G.S.play<(o.nmAfter||0))return null;
  const big=r.e.find(q=>!q.dead&&q.k==='boss'&&KIND[q.bid]);
  let kind,look=null;
  if(big)kind=big.bid;else{const T=D.EN[r.killer];look=T&&!T.sub&&!T.boss&&r.killer!=='titan'?r.killer:'basic';kind=D.EN[look].stop?'salvo':'ram';}
  const name=NM.names[Math.floor(G.rnd()*NM.names.length)];
  o.nm={n:name,kind,look,rank:1,wave:r.wave,tier:r.tier,learn:[],lost:0};
  return {n:name,born:1,shape:NM.shape(o.nm)};
}
{const f=G.endRun;G.endRun=function(win,silent){
  const r=G.run;if(r&&!r.over&&!r.trial&&!win&&!silent&&r.hp<=0)r.nmNews=ended(r);
  return f(win,silent);
};}

/* ---------- BONUSSEN ---------- */
{const f=G.mods;G.mods=function(run){const M=f(run),o=G.S&&G.S.rm;if(!o)return M;
  for(const id in o.l){const B=RM.B[id];if(!B||!(B.m in M))continue;if(B.m==='critD'&&!D.EFF.critD.m)M[B.m]+=B.v*o.l[id];else M[B.m]*=1+B.v*o.l[id];}
  if(o.nmW){M.dmg*=1+.005*o.nmW;M.hp*=1+.005*o.nmW;}
  return M;};}

/* ---------- BEWAREN ---------- */
{const f=G.ser;G.ser=function(){const r=G.run;if(G.S.rm&&RM.ready)G.S.rm.live=RM.on(r)&&!r.over?snapLive(r):null;return f();};}
{const f=G.snap;G.snap=r=>{const o=f(r),e=boss(r);if(e)o.nm={hp:e.bs?e.hp/e.max:e.frac,t:e.age0};else if(r.nm)o.nm=r.nm.back||r.nm;return o;};}
{const f=G.resume;G.resume=o=>{const r=f(o);if(r&&o.nm)r.nm=o.nm.done?{done:1}:{back:o.nm};return r;};}
})(typeof window!=='undefined'?window:globalThis);
