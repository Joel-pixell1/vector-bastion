/* VECTOR BASTION - portalen en tactieken van de vijand. Laden na later-enemies.js. Alleen regels; tekenen staat in portals-draw.js.
   Tactieken gebruiken de gewone vijanden van de wave en houden hun cash en coins, dus de economie blijft gelijk. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,TAU=Math.PI*2,{note,speed,turn}=BT.x;
const PT=BT.PT={on:true,boss:1.5,       /* boss: seconden waarin hij uit zijn portaal stapt, onkwetsbaar */
 share:.35,                             /* deel van de gewone waves met een tactiek, als alles vrij is */
 front:1.35,rear:.6,lead:2.2,guard:.75,near:.8,amb:.55};   /* kracht per rol; amb = afstand van de kleine portalen, als deel van het bereik */
/* w = wave waarop hij voor het eerst komt (de eerste twee gevechten zeker); daarna mag hij vaker, per gevecht op andere waves */
const T=BT.TACTICS={
 pincer:{w:14,n:'Pincer',d:'Two groups attack from opposite sides at once',c:'#ffb86b'},
 wall:{w:22,n:'Shield Wall',d:'Tough enemies in front, shooters behind them',c:'#d08cff'},
 spear:{w:27,n:'Spearhead',d:'A fast wedge heads straight for your tower',c:'#8dffb8'},
 decoy:{w:33,n:'Decoy',d:'A swarm distracts you while others attack from behind',c:'#ff7d95'},
 ambush:{w:43,n:'Ambush',d:'Small portals open close to your tower',c:'#f07ad8'},
 escort:{w:54,n:'Escort',d:'Destroy the guards first, their leader is protected',c:'#7fb2ff'},
 ring:{w:64,n:'Encirclement',d:'They surround you, then close in together',c:'#ff5d73'}
};
/* Encirclement: at = afstand van de ring (net buiten bereik), wait = hooguit zoveel seconden wachten, v = snelheid daarna */
const RING=PT.ring={at:1.07,wait:9,v:1.35};
const paths=()=>{const o=G.run&&G.run.op;return !!o&&!G.run.trial&&/^(cross|rail|storm|gate)$/.test(o.a);};      /* daar lopen vijanden al een vaste weg */
const IDS=Object.keys(T),hash=(w,s)=>{const v=Math.sin(w*91.7+s*271.3)*43758.5453;return v-Math.floor(v);};
BT.tacticOf=w=>{
  if(w%5===0)return null;const z=BT.salt()*.37,S=G.S&&G.S.btSeen||{};const no=k=>k==='ring'&&paths();for(const k of IDS)if(T[k].w===w&&!no(k)&&!(S['tc_'+k]>=2))return k;      /* zwermen en bosses hebben hun eigen wave */
  const l=IDS.filter(k=>w>T[k].w&&!no(k));if(!l.length||hash(w,1+z)>=PT.share*Math.min(1,.5+l.length/8))return null;return l[Math.floor(hash(w,2+z)*l.length)];
};
{const f=BT.plan;BT.plan=(w,tier)=>{
  const p=f(w,tier),k=PT.on?BT.tacticOf(w):null;if(!k)return p;const A=p.A;p.tac=k;p.flow=false;p.k=k;
  if(k==='wall'){p.n=2;p.ga=[A,A+Math.PI*.8];}
  else if(k==='decoy'){p.n=2;p.ga=[A+Math.PI-.3,A+Math.PI+.3];p.st=[.42,.6];}
  else if(k==='ambush'){p.n=4;p.ga=[A,A+Math.PI*.9,A+Math.PI*.45,A+Math.PI*1.4];p.quiet=1;}
  else if(k==='pincer'){p.n=2;p.ga=[A,A+Math.PI];p.st=[.1,.1];}
  else if(k==='spear'){p.n=2;p.ga=[A,A+2.1];p.st=[.08,.5];}
  else if(k==='ring'){p.n=1;p.ga=[A];p.st=[.05];}
  else{p.n=2;p.ga=[A,A+2.4];}
  return p;
};}
BT.portal=(r,o)=>{const b=r.bt;b.po=b.po||[];if(b.po.length<12)b.po.push({t:0,...o,x:Math.cos(o.a)*o.d,y:Math.sin(o.a)*o.d});};
const told={};
BT.tacStart=(r,b)=>{const p=b.p,q=T[p.tac];b.po=[];b.rg=0;if(!q)return;told[p.tac]=(told[p.tac]||0)+1;{const S=G.S.btSeen||(G.S.btSeen={}),k='tc_'+p.tac;S[k]=Math.min(9,(+S[k]||0)+1);}note(q.n,told[p.tac]<3?q.d:'',q.c);
  if(p.tac==='decoy'){b.sw=Math.min(26,8+Math.floor(r.wave*.15));b.swT=1.6;b.swA=p.A;b.swW=0;}
  if(p.tac==='ambush')b.am=p.ga.map((a,j)=>({a,j}));};
/* het portaal van een hinderlaag gaat open voor zijn groep komt */
BT.tacStep=(r,b,dt,start)=>{
  if(b.po)for(let i=b.po.length-1;i>=0;i--)if((b.po[i].t+=dt)>=b.po[i].l)b.po.splice(i,1);
  if(b.am&&b.p.tac==='ambush'&&r.phase===0)for(let i=b.am.length-1;i>=0;i--){const q=b.am[i];if(r.wt>=start(q.j)-1.1){b.am.splice(i,1);BT.portal(r,{a:q.a,d:r.s.range*PT.amb,r:5.5,l:3.4,c:T.ambush.c});}}
  if(b.rg){const q=b.rg,D0=r.s.range*RING.at;let far=0,n=0;q.t+=dt;for(const e of r.e)if(e.rg&&!e.dead){n++;if(e.d>D0+3)far++;}
    if(q.all&&(!far||!n)||q.t>RING.wait){for(const e of r.e)if(e.rg){e.rg=0;e.sp*=RING.v;}b.rg=0;if(n)BT.x.fx({k:'ringgo'});}
    else for(const e of r.e)if(e.rg&&!e.dead&&e.d<D0){e.d=D0;turn(e,e.a);}}
  for(const e of r.e){if(e.dead)continue;
    if(e.gl){let n=0;for(const o of r.e)if(o.gd===e&&!o.dead)n++;e.gn=n;if(n||r.t<e.gt)e.sh=99;else{if(e.sh>50)e.sh=0;e.gl=0;}}
    if(e.gd){const m=e.gd;if(m.dead||m.d<r.s.range*.3){e.gd=null;continue;}if(e.fz>0||e.netT>0||m.fz>0)continue;
      const a=m.a+Math.PI+e.go,x=m.x+Math.cos(a)*9,y=m.y+Math.sin(a)*9;e.d=Math.hypot(x,y);turn(e,Math.atan2(y,x));}}
};
const look=(e,k,hp,sp,sz)=>{const o=e.T;e.k=k;e.T=BT.typeOf(k,o);e.hp*=hp;e.max*=hp;e.sp=sp;e.sz=D.EN[k].size*sz;e.sw=0;e.sh=0;};
/* geeft true als de tactiek de vijand zelf heeft geplaatst; anders gaat het verder zoals altijd */
BT.tacBirth=(r,e,b,j,i,m,B)=>{
  const k=b.p.tac,A=b.p.ga[j],v=7*r.s.M.eSpd;
  if(k==='wall'){const f=Math.ceil(m*.55),front=i<f,n=front?f:m-f,o=(front?i:i-f)-(n-1)/2,w=front?6.5:7.5,d=B+(front?0:9);
    look(e,front?'tank':'ranged',front?PT.front:PT.rear,v*.85,1);e.d=Math.min(118,d+Math.abs(o)*(front?.5:.3));turn(e,A+o*w/B);return true;}
  if(k==='escort'){if(i===0||!b.ld||b.ld.dead){look(e,'tank',PT.lead,v*.75,1.45);e.sh=99;e.gl=1;e.gn=0;e.gt=r.t+1.5;b.ld=e;e.d=Math.min(118,B+9);turn(e,A);return true;}
    const n=m-1;look(e,'basic',PT.guard,v,1);e.gd=b.ld;e.go=n<2?0:((i-1)/(n-1)-.5)*3.8;e.d=b.ld.d;turn(e,A);return true;}
  if(k==='pincer'){const o=i-(m-1)/2;look(e,i%4===1?'fast':'basic',1,v,1);e.d=Math.min(118,B+Math.abs(o)*1.1);turn(e,A+o*5/B);return true;}
  if(k==='spear'){const w=Math.ceil(i/2),o=i%2?w:-w;look(e,i?i%3?'basic':'fast':'tank',i?.85:1.25,v*1.3,i?1:1.2);e.d=Math.min(118,B+w*3.4);turn(e,A+o*3.6/B);return true;}
  if(k==='ring'){if(!b.rg)b.rg={t:0,all:0};look(e,i%4===0?'tank':'basic',i%4===0?1.1:.95,v*1.25,1);e.rg=1;e.d=B;turn(e,A+i/m*TAU);if(i>=m-1)b.rg.all=1;return true;}
  if(k==='ambush'){e.hp*=PT.near;e.max*=PT.near;e.d=Math.min(r.s.range*PT.amb+(i%2)*2.5,B);turn(e,A+((i%3)-1)*.09);return false;}
  return false;
};
/* een boss stapt uit zijn portaal */
/* niet recht boven de toren: daar hangt zijn balk */
BT.bossIn=(r,e)=>{if(!PT.on||e.k!=='boss')return false;const K=BT.BK.on?BT.bossOf(e.bw||r.wave):null,up=Math.atan2(Math.sin(e.a+TAU/4),Math.cos(e.a+TAU/4));e.d=r.s.range*.92;turn(e,Math.abs(up)<.7?-TAU/4+(up<0?-.7:.7):e.a);if(K)e.tn=BT.bossName(e.bw||r.wave,r.tier,r.trial).n;e.po=PT.boss;e.gh=1;e.pv=e.sp;speed(e,0);BT.portal(r,{a:e.a,d:e.d,r:15,l:PT.boss+1.1,c:K?K.c:e.T.col,big:1});return true;};
BT.bossOut=(r,e,dt)=>{if(!(e.po>0))return false;e.po-=dt;if(e.po<=0){e.gh=0;speed(e,e.pv);BT.x.fx({k:'arrive',x:e.x,y:e.y,c:e.T.col});}return true;};
if(typeof module!=='undefined'&&module.exports)module.exports=PT;
})(typeof window!=='undefined'?window:globalThis);
