/* VECTOR BASTION - Titans: elke 50 waves een eigen gevecht, met entree, aangekondigde aanvallen en vier fases.
   Laden direct na battle.js. Alleen regels; het beeld staat in titans-draw.js.
   ALLE sterktes staan in TK hieronder. De basis (D.BT, D.soft) en de wonden (D.SCAR) blijven van het spel zelf. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,TAU=Math.PI*2,{add,shotAt,fx,note,speed,turn,born,ACT}=BT.api;
const TK=BT.TK={
  on:true,
  hp:1.2, atk:.7,             /* maal de basiskracht uit D.BT, D.soft en BT.K.titan. Lager dan 1, omdat fases, breken en zware aanvallen het gevecht zelf al zwaarder maken */
  enter:3,                    /* seconden entree, onkwetsbaar */
  shift:1.6,                  /* seconden onkwetsbaar bij een nieuwe fase */
  rest:5.2, faster:.84,       /* rust tussen aanvallen; elke fase keer faster */
  hold:[.8,.66,.52,0],        /* waar hij blijft staan, als deel van het bereik; in de laatste fase loopt hij door */
  wait:26,                    /* na zoveel seconden in een fase schuift hij toch op */
  grow:.12,                   /* elke zware aanval die raakt maakt de volgende zoveel sterker: treuzelen verliest */
  beam:{tell:2.8,atk:5,min:.13,max:.45,brk:.05},     /* min/max: deel van het leven van de toren. brk: deel van zijn leven dat je tijdens het laden moet afnemen */
  pulse:{tell:2.4,atk:3,min:.08,max:.3,brk:.045,jam:2.5},
  volley:{tell:1,atk:.12,cap:.014,rows:4,n:7}, storm:{tell:1.2,atk:.12,cap:.012,t:3,rate:11},
  node:{n:3,hp:2.2,more:1}, escort:{n:2}, swarm:{n:18}
};
D.EN.node={n:'Shield Node',hp:1,atk:.3,spd:0,size:2.1,sides:4,col:'#7fb2ff',cash:0,coin:0,no:1,nw:1,sub:1,heavy:1,stop:1,d:'Protects a Titan until it is destroyed.'};
/* vier Titans die elkaar afwisselen; elke ronde krijgt een Titan er een aanval van een ander bij */
const KIND=BT.TITANS=[
 {id:'siege',n:'Siege Titan',c:'#ff5a6e',d:'Break its beam before it fires',a:['beam','volley','escort']},
 {id:'hive',n:'Hive Titan',c:'#7fb2ff',d:'Destroy the nodes that shield it',a:['nodes','swarm','volley']},
 {id:'storm',n:'Storm Titan',c:'#c79bff',d:'It never stays in one place',a:['storm','leap','beam'],orbit:.11},
 {id:'grav',n:'Gravity Titan',c:'#ffb04a',d:'Its pulse shuts down your weapons',a:['pulse','nodes','storm','escort']}
];
const MORE=['pulse','beam','swarm','leap','nodes','storm'],ROM=['','',' II',' III',' IV',' V',' VI',' VII',' VIII',' IX',' X'];
BT.titanOf=w=>{const i=Math.max(0,Math.floor(w/50)-1),k=KIND[i%4],m=Math.floor(i/4)+1,a=k.a.slice();for(let j=0;j<m-1&&j<MORE.length;j++){const x=MORE[(i+j)%MORE.length];if(!a.includes(x))a.push(x);}return {k,m,a,n:k.n+(ROM[m]===undefined?' '+m:ROM[m])};};
const NAME={beam:'Siege Beam',pulse:'Gravity Pulse',volley:'Volley',storm:'Spiral Storm',nodes:'Shield Nodes',escort:'Escort',swarm:'Swarm Call',leap:'Phase Jump'};
const TIP={beam:'Deal enough damage to break it',pulse:'Deal enough damage to break it',nodes:'The Titan is protected until they fall'};
const sfx=o=>fx({...o,k:'t_'+o.k});

/* klap op de toren: minstens min en hoogstens max van zijn leven. Een muur van Barrier vangt hem op */
function strike(r,e,q){
  const s=r.s,w=r.bar&&e.d>G.BAR.R?G.barAt(r,e.a):null;
  if(w){G.hitBar(r,w,e.atk*q.atk,1.2);return;}
  const k=1+TK.grow*e.ti.hits++,floor=(s.hp*q.min*k+s.defA)/Math.max(.02,1-s.defP);
  r.eb.push({x:e.c*5.5,y:e.s*5.5,d:5.5,c:e.c,s:e.s,atk:Math.max(e.atk*q.atk*k,floor),e,cap:Math.min(.6,q.max*k)});   /* komt de volgende stap aan, langs Wall, Dome en schilden */
}
/* escorte is extra, dus zonder cash en coins: de economie blijft gelijk */
const FT={},free=k=>FT[k]||(FT[k]={...D.EN[k],cash:0,coin:0});
const nodes=(r,e)=>{let n=0;for(const o of r.e)if(o.k==='node'&&!o.dead&&o.own===e)n++;return n;};
const DO={
 beam(r,e){strike(r,e,TK.beam);sfx({k:'beam',x:e.x,y:e.y,a:e.a,c:e.ti.c});},
 pulse(r,e,b){strike(r,e,TK.pulse);b.jam=Math.max(b.jam,TK.pulse.jam);sfx({k:'pulse',x:e.x,y:e.y,a:e.a,c:e.ti.c});},
 volley(r,e){e.ti.run={k:'volley',n:TK.volley.rows+e.ti.ph,t:0};},
 storm(r,e){e.ti.run={k:'storm',t:TK.storm.t+e.ti.ph*.5,q:0,a:e.a,dir:G.rnd()<.5?-1:1};},
 nodes(r,e,b){const n=TK.node.n+Math.min(3,e.ti.ph*TK.node.more);for(let i=0;i<n;i++){const o=add(r,b,'node',e.a,e.d,TK.node.hp*(e.max/(r.eHp*75))/.4);if(!o)break;o.own=e;o.oa=i/n*TAU;o.sp=0;}},
 escort(r,e,b){const l=r.wave<100?['charger','raider']:r.wave<200?['charger','blinker','warden']:['warden','disruptor','charger','carrier'],n=TK.escort.n+e.ti.ph;for(let i=0;i<n;i++){const o=add(r,b,l[i%l.length],e.a+(i-(n-1)/2)*.24,e.d+5);if(!o)break;o.T=free(o.k);o.st=0;o.q=0;o.cap=o.T.stop?.05:.12;if(o.k==='raider')o.dir=i%2?1:-1;}},
 swarm(r,e,b){const n=TK.swarm.n+e.ti.ph*5,B=born(r);for(let i=0;i<n;i++)add(r,b,'swarm',e.a+i/n*TAU,B+(i%3)*4,1.4);sfx({k:'ring',x:0,y:0,r:B,c:e.ti.c});},
 leap(r,e){const x=e.x,y=e.y;turn(e,e.a+Math.PI*(.7+G.rnd()*.6));sfx({k:'leap',x,y,x2:e.x,y2:e.y,c:e.ti.c});}
};
const TELL={beam:()=>TK.beam.tell,pulse:()=>TK.pulse.tell,volley:()=>TK.volley.tell,storm:()=>TK.storm.tell};

function init(r,e){
  const q=BT.titanOf(e.bw||r.wave),K=q.k;e.bk='titan';e.tn=q.n;e.tid=K.id;e.v0=e.sp;e.ph=0;
  e.hp*=TK.hp;e.max*=TK.hp;e.atk*=TK.atk;
  e.ti={c:K.c,list:q.a,i:0,ph:0,enter:TK.enter,sh:0,cd:2,hits:0,pt:0,run:null,cast:null,mark:q.m,orbit:K.orbit||0};
  e.gh=1;speed(e,0);e.d=Math.min(e.d,r.s.range*1.02+4);turn(e,e.a);
  {const w=G.scar&&!r.trial?G.scar(r):0;note(q.n,w>=.01?`Wounded in your last battles: -${Math.round(w*100)}% health`:K.d,K.c,1);}sfx({k:'enter',x:e.x,y:e.y,c:K.c});
}
BT.titan=(r,e,dt,b)=>{
  if(!e.ti)init(r,e);const t=e.ti,rg=r.s.range;
  if(t.enter>0){t.enter-=dt;if(t.enter<=0){e.gh=0;speed(e,e.v0*1.6);fx({k:'arrive',x:e.x,y:e.y,c:t.c,titan:true});}return;}
  /* nieuwe fase: hij breekt open, is even onraakbaar en komt dichterbij */
  if(t.sh>0){t.sh-=dt;if(t.sh<=0){e.gh=0;t.cd=.6;}return;}
  if(t.ph<3&&e.hp<=e.max*[.75,.5,.25][t.ph]){t.ph++;e.ph=t.ph;t.pt=0;t.sh=TK.shift;t.cast=t.run=null;e.gh=1;speed(e,0);fx({k:'phase',x:e.x,y:e.y,c:t.c});if(t.ph===3)note('Overdrive',e.tn,t.c,1);return;}
  t.pt+=dt;const n=nodes(r,e);e.sh=n?99:e.sh>50?0:e.sh;
  /* lopen: naar zijn plek, of door als het te lang duurt */
  const far=rg*TK.hold[Math.min(3,t.ph+Math.floor(t.pt/TK.wait))];
  speed(e,t.cast?0:e.d>far?e.v0*(t.ph===3?1.7:1.5):0);
  if(t.orbit&&!t.cast&&e.d>14)turn(e,e.a+t.orbit*dt*(1+.3*t.ph));
  /* aanval die doorloopt */
  const R=t.run;if(R&&R.f){if(R.f(r,e,dt,R))t.run=null;return;}if(R){
    if(R.k==='volley'){R.t-=dt;if(R.t<=0){R.t=.34;R.n--;const v=TK.volley,m=(v.n-1)/2;for(let j=-m;j<=m;j++)shotAt(r,e,e.a+j*.15+(R.n%2)*.075,e.d+2,v.atk,v.cap);if(R.n<=0)t.run=null;}}
    else{R.t-=dt;R.q+=dt*TK.storm.rate;while(R.q>=1){R.q--;R.a+=R.dir*.21;for(let j=0;j<2+(t.ph>1);j++)shotAt(r,e,R.a+j*TAU/(2+(t.ph>1)),Math.max(26,Math.min(e.d,rg*.8)),TK.storm.atk,TK.storm.cap);}if(R.t<=0)t.run=null;}
    return;}
  const c=t.cast;if(c){
    if(c.brk&&c.hp0-e.hp>=c.brk){t.cast=null;t.cd=TK.rest*.8;sfx({k:'broken',x:e.x,y:e.y,c:t.c});note('Attack broken','','#8dffb8');e.rend=(e.rend||0)+1;return;}
    c.t+=dt;if(c.t>=c.T){t.cast=null;t.cd=TK.rest*Math.pow(TK.faster,t.ph+t.mark-1);DO[c.k](r,e,b);}
    return;}
  t.cd-=dt;if(t.cd<=0&&e.d<=rg){
    let k=t.list[t.i++%t.list.length];if(k==='nodes'&&n)k=t.list[t.i++%t.list.length];
    const q=TK[k],T=TELL[k]?TELL[k]():.8;t.cast={k,n:NAME[k],t:0,T,hp0:e.hp,brk:q&&q.brk?e.max*q.brk:0};
    const S=G.S,z=S.btSeen||(S.btSeen={});if(!z['t_'+k]&&TIP[k]){z['t_'+k]=1;note(NAME[k],TIP[k],t.c);}
  }
};
BT.TX={DO,NAME,TIP,TELL,strike,sfx};
/* schildknopen draaien om hun Titan en vallen met hem weg */
ACT.node=(r,e,dt)=>{const o=e.own;if(!o||o.dead){e.dead=true;return;}e.oa+=dt*.9;const m=o.sz*2.25,x=o.x+Math.cos(e.oa)*m,y=o.y+Math.sin(e.oa)*m;e.d=Math.max(6,Math.hypot(x,y));turn(e,Math.atan2(y,x));};
if(typeof module!=='undefined'&&module.exports)module.exports=TK;
})(typeof window!=='undefined'?window:globalThis);
