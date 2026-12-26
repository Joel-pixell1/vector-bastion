/* VECTOR BASTION - gewone bosses: zes soorten, elk met een vaste aanval, een tweede aanval en een eigen laatste fase. Vanaf hogere waves ook Elites, die twee soorten combineren.
   Laden na titans.js. Alleen regels; het beeld staat in bosses-draw.js. Leven en slagkracht blijven die van het spel (D.soft, BT.K.boss) maal hp en atk hieronder. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,TAU=Math.PI*2,{add,shotAt,fx,speed,turn}=BT.api;
const BK=BT.BK={on:true,hp:1.2,fight:[18,110],over:.8,least:[8,50],ramp:70,TIER:25,     /* [wave 1, vanaf wave ramp]. is de toren te sterk voor een boss, dan krijgt die meer health, maar niet evenveel: 10x zo sterk is nog steeds bijna 2x zo snel klaar. least = minste seconden gewoon vuur */
  atk:1.15,tell:1.1,close:.36,heavy:1,rest:2.7,faster:.82,     /* rust tussen aanvallen; onder 66% en 33% leven telkens keer faster */
  hit:{w0:.35,w:80,bend:.3,min:.35},         /* klappen: cap = deel van het leven van de toren. Een sterke verdediging verzacht (bend), maar nooit verder dan min. Op wave 1 maal w0, vanaf w voluit */
  second:20,                                 /* vanaf deze wave ook de tweede aanval */
  ram:{v:30,atk:1.2,cap:.13}, salvo:{n:5,rows:3,atk:.1,cap:.011}, shrap:{n:9,cap:.011}, strafe:{n:12,cap:.012}, blink:{cap:.022}, brood:{n:6}, guard:{sh:12}, twin:{hp:.14},
  elite:{w:80,tier:40,hp:1.25,rest:.85}};    /* w = eerste wave in tier 1, tier = eerste wave in hogere tiers */
D.EN.half={n:'Core Fragment',hp:1,atk:2,spd:6,size:3.2,sides:4,col:'#5ce1c6',cash:0,coin:0,no:1,nw:1,sub:1,d:'A piece of a Twin Core that fights on.'};
const KIND=BT.BOSSES=[
 {id:'ram',n:'Breaker',c:'#ff7a4c',d:'Takes aim, then rams the tower'},
 {id:'salvo',n:'Gunship',c:'#c792ff',d:'Stays at a distance and fires salvos',hold:.62},
 {id:'brood',n:'Foundry',c:'#ff7d95',d:'Builds Swarmlings until it falls',hold:.75},
 {id:'guard',n:'Bulwark',c:'#6cb8ff',d:'Raises a shield that absorbs hits'},
 {id:'twin',n:'Twin Core',c:'#5ce1c6',d:'Sheds fragments that fight on'},
 {id:'phase',n:'Phantom',c:'#f07ad8',d:'Fades out and returns from another side'}
];
/* de waves van een Titan tellen niet mee, zodat 10, 20, 30, 40, 60 en 70 allemaal anders zijn */
const at=w=>Math.max(0,Math.floor(w/10)-1-Math.floor(w/50));
/* elk gevecht een andere volgorde, maar alleen met bosses die je al tegenkwam: een nieuwe komt altijd op zijn eigen wave. Binnen een gevecht ligt het vast, ook na hervatten (r.bm) */
const known=()=>{const r=G.run;if(!r||r.trial)return 1;if(!r.bm){const b=r.best0||0;r.bm=b<20?1:Math.min(KIND.length,at(b)+1);}return r.bm;};
{const f=G.snap;G.snap=r=>r.bm>1?{...f(r),bm:r.bm}:f(r);}{const f=G.resume;G.resume=o=>{const r=f(o);if(r)r.bm=o.bm||1;return r;};}
BT.bossOf=w=>{const i=at(w),m=known();return KIND[(m===KIND.length||i<m?(i+BT.salt())%m:i)%KIND.length];};
/* om en om een Elite: de tweede soort schuift mee, zodat de paren blijven wisselen */
BT.eliteOf=(w,tier=1,trial)=>{const E=BK.elite,i=at(w);if(trial||w<(tier>1?E.tier:E.w)||i%2!==(E.w/10-1-1)%2)return null;const j=(i+1+Math.floor(i/2)%5)%6;return KIND[KIND[j]===BT.bossOf(w)?(j+1)%6:j];};
BT.bossName=(w,tier,trial)=>{const K=BT.bossOf(w),E=BT.eliteOf(w,tier,trial);return E?{n:'Elite '+K.n,d:'Also has the attacks of a '+E.n}:{n:K.n,d:K.d};};
/* schot met een vast deel van het leven van de toren als doel. wc = wat het van een muur van Barrier afhaalt */
const shot=(r,e,a,d,m,cap)=>{const s=r.s,H=BK.hit,q=cap*Math.min(1,H.w0+(1-H.w0)*(e.bw||r.wave)/H.w),n0=e.atk*m*(1-s.defP)-s.defA,T=q*s.hp,k=r.eb.length;let u=m;
  if(!r.trial&&n0<T){const n=Math.max(T*1e-6,n0),h=T*Math.max(H.min,Math.pow(n/T,H.bend));u=Math.max(m,(h+s.defA)/Math.max(.02,1-s.defP)/e.atk);}
  shotAt(r,e,a,d,u,cap);if(r.eb.length>k)r.eb[k].wc=Math.min(1,cap*4);};
const free=(r,e,n,hpM)=>{for(let i=0;i<n;i++)add(r,r.bt,'swarm',e.a+(i-(n-1)/2)*.09,e.d+(i%2)*3,hpM);};
const run=(e,n,gap,f)=>{e.bs.run={n,gap,f,i:0,t:0};};
const blink=(r,e,j)=>{const x=e.x,y=e.y;turn(e,e.a+(G.rnd()<.5?-1:1)*(1.2+G.rnd()*1.4));fx({k:'blink',x,y,x2:e.x,y2:e.y});for(let i=-1;i<=1;i++)shot(r,e,e.a+i*.14,e.d,BK.salvo.atk,BK.blink.cap*j);};
const fan=(r,e,n,w,cap,o=0)=>{for(let j=0;j<n;j++)shot(r,e,e.a+(j-(n-1)/2)*w+o,e.d+2,BK.salvo.atk,cap);};
const split=(r,e,s)=>{const o=add(r,r.bt,'half',e.a+s,e.d,1);if(o){o.hp=o.max=e.max*BK.twin.hp;o.sw=s>0?.05:-.05;o.own=e;}};
const ward=(r,e,n)=>{e.sh=n;fx({k:'ward',x:e.x,y:e.y,r:12});};
/* A = vaste aanval, B = tweede aanval, C = laatste fase (onder 33% leven, meteen en daarna om de beurt) */
const DO={
 ram:{A(r,e){e.st=2;e.q=2;speed(e,BK.ram.v);fx({k:'dash',x:e.x,y:e.y,a:e.a});},
  B(r,e){run(e,2,.45,i=>fan(r,e,BK.shrap.n,.13,BK.shrap.cap,i*.065));},
  C(r,e){e.rm=2;DO.ram.A(r,e);}},                                            /* drie keer achter elkaar rammen, met een stap terug ertussen */
 salvo:{A(r,e){run(e,BK.salvo.rows+e.ph,.32,i=>fan(r,e,BK.salvo.n,.13,BK.salvo.cap,(i%2)*.06));},
  B(r,e){const c=G.rnd()<.5?-1:1;run(e,BK.strafe.n,.17,()=>{turn(e,e.a+c*.09);shot(r,e,e.a,e.d,BK.salvo.atk,BK.strafe.cap);});},   /* zijwaarts vliegen en vuren */
  C(r,e){run(e,16,.14,i=>{for(const s of [-1,1])shot(r,e,e.a+s*(.08+i*.045),e.d+1,BK.salvo.atk,BK.salvo.cap);});}},                   /* twee stralen die uit elkaar waaieren */
 brood:{A(r,e){free(r,e,BK.brood.n+e.ph*2,1.2);fx({k:'launch',x:e.x,y:e.y});},
  B(r,e){fx({k:'launch',x:e.x,y:e.y});if(BT.fly)BT.fly(r,'drill',e.a,6,{from:e.d,sp:['arm','bomb',null]});else free(r,e,6,2);},
  C(r,e){fx({k:'launch',x:e.x,y:e.y});if(BT.fly)BT.fly(r,'orbit',e.a,12,{from:e.d,lead:1});else free(r,e,12,1.5);}},
 guard:{A(r,e){ward(r,e,BK.guard.sh+e.ph*4);},
  B(r,e){ward(r,e,BK.guard.sh/2);DO.ram.A(r,e);},                            /* ramt met het schild omhoog */
  C(r,e){ward(r,e,BK.guard.sh*1.5);run(e,6,.75,i=>{if(e.sh>=1)fan(r,e,5,.16,BK.salvo.cap,(i%2)*.08);else e.bs.run.n=0;});}},          /* vuurt zolang het schild staat */
 twin:{A(r,e){free(r,e,3,1);fan(r,e,3,.12,BK.salvo.cap);},
  B(r,e){run(e,4,.38,()=>{fan(r,e,2,.16,BK.salvo.cap);for(const o of r.e)if(o.k==='half'&&!o.dead&&o.own===e)shot(r,o,o.a,o.d,BK.salvo.atk*2,BK.salvo.cap*1.5);});},
  C(r,e){for(const s of [-.6,.6])split(r,e,s);DO.twin.B(r,e);}},
 phase:{A(r,e){e.gh=0;blink(r,e,1);},
  B(r,e){e.gh=0;run(e,3,.55,()=>blink(r,e,.8));},
  C(r,e){e.gh=0;run(e,5,.4,()=>blink(r,e,.75));}}
};
BT.BX={DO,fan,shot,run};BT.OWN={};
/* de volgende aanval: eigen soort A en B om en om, een Elite wisselt ook van soort, in de laatste fase komt C erbij */
const next=(r,e)=>{const s=e.bs,w=e.bw||r.wave,l=w>=BK.second||r.tier>1?(e.ph>1?['C','A','B']:['A','B']):['A'],id=e.el&&s.n%2?e.el:e.bid;s.at=[id,l[(e.el?s.n>>1:s.n)%l.length]];s.n++;if(e.ph>1&&s.c3===undefined){s.c3=1;s.at=[e.bid,l.includes('C')?'C':'A'];}};
/* snelheid tussen de aanvallen: een schutter blijft op afstand */
const go=(r,e)=>{const s=e.bs;return s.hold&&e.d<=Math.max(16,r.s.range*((s.t2||0)<30?s.hold:BK.close))?0:e.v0;};
BT.boss=(r,e,dt,b)=>{
  if(!e.bs){const w=e.bw||r.wave,K=BT.bossOf(w),E=BT.eliteOf(w,r.tier,r.trial);e.bk=e.bid=K.id;e.tn=BT.bossName(w,r.tier,r.trial).n;if(E){e.el=E.id;e.ec=E.c;}e.v0=e.sp;e.ph=0;e.st=0;
    {const s=r.s,k=Math.min(1,(w+(r.tier-1)*BK.TIER)/BK.ramp),lp=q=>q[0]+(q[1]-q[0])*k,F=lp(BK.fight),m=r.trial?0:s.dmg*s.aspd*(1+s.critC*(s.critD-1))*s.bossD*F*(K.id==='guard'||e.el==='guard'?.6:1),o=e.max*BK.hp*(E?BK.elite.hp:1),h=m>o?Math.max(o*Math.pow(m/o,BK.over),m*lp(BK.least)/F):o;e.hp*=h/e.max;e.max=h;}
    e.atk*=BK.atk;e.bs={c:K.c,cd:1,t:0,cast:0,run:null,hold:K.hold||0,n:0,at:[K.id,'A']};}
  const s=e.bs,id=e.bid;if(BT.OWN[id])return BT.OWN[id](r,e,dt,b);      /* eigen beweging, serpent.js */
  if(s.hold&&e.st!==2&&e.sp>0&&!go(r,e))speed(e,0);
  /* dichtbij klaar met wachten: zware schoten in plaats van tegen de toren aan staan, even hard en even vaak als die klappen */
  if(s.hold&&s.t2>=30&&!go(r,e)&&(s.cl=(s.cl||0)+dt)>=1.4){s.cl=0;shotAt(r,e,e.a,e.d,1,BK.heavy);}
  if(e.ph<2&&e.hp<=e.max*[.66,.33][e.ph]){e.ph++;fx({k:'phase',x:e.x,y:e.y,c:s.c});s.cd=Math.min(s.cd,.5);if(id==='twin')split(r,e,e.ph%2?.35:-.35);}
  if(e.st===2){e.q-=dt;const hit=e.d<=12,w=e.hold>r.t;if(hit||w||e.q<=0){e.st=0;speed(e,e.v0);if(hit||w)fx({k:'slam',x:e.x,y:e.y});if(hit&&!w)shot(r,e,e.a,5.5,BK.ram.atk,BK.ram.cap);if(e.rm>0){e.rm--;e.st=4;e.q=1.2;speed(e,-24);}}return;}
  if(e.st===4){e.q-=dt;if(e.q<=0||e.d>=r.s.range*.72){e.st=0;speed(e,0);s.cast=1;s.at=['ram','A'];s.t=BK.tell*.4;e.st=1;e.q=BK.tell-s.t;}return;}
  if(s.run){const q=s.run;q.t-=dt;let k=0;while(s.run&&q.t<=0&&q.n>0&&k++<3){q.t+=q.gap;q.n--;q.f(q.i++);}if(q.n<=0&&s.run===q)s.run=null;return;}
  if(s.cast){s.t+=dt;if(s.at[0]==='phase'&&s.t>BK.tell*.45)e.gh=1;if(s.t>=BK.tell){s.cast=0;e.st=0;e.gh=0;s.cd=BK.rest*(s.hold&&s.t2>=30?.8:1)*Math.pow(BK.faster,e.ph)*(e.el?BK.elite.rest:1);speed(e,go(r,e));DO[s.at[0]][s.at[1]](r,e);}else if(e.st===1)e.q=BK.tell-s.t;return;}
  s.t2=(s.t2||0)+dt;speed(e,go(r,e));   /* na 30 s komt ook een schutter dichterbij, maar nooit op de toren */
  s.cd-=dt;if(s.cd<=0&&e.d<=r.s.range){next(r,e);const ram=s.at[0]==='ram'&&s.at[1]!=='B'||s.at[0]==='guard'&&s.at[1]==='B';if(ram&&e.d<=14)s.at=['ram','B'];s.cast=1;s.t=0;speed(e,0);if(ram&&e.d>14){e.st=1;e.q=BK.tell;}}
};
if(typeof module!=='undefined'&&module.exports)module.exports=BK;
})(typeof window!=='undefined'?window:globalThis);
