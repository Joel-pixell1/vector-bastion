/* VECTOR BASTION - het gebied Power Grid: de vloer is een net van twaalf vakken om de toren. Laden na special-waves-more.js. Alleen regels; beeld in power-grid-draw.js.
   Om de paar seconden laden twee vakken zichtbaar op en ontladen dan. Blauw raakt iedereen die erin staat; elke derde keer is rood en gooit iedereen erin een stuk naar voren.
   Eigen vijand: Insulator, het vak waar hij in staat ontlaadt niet. Eigen event: Grid Breaker, zolang die er staat is alles rood; versla je hem, dan ontlaadt het hele net in een keer.
   Stand: r.op.gr = {t: seconden tot de ontlading, n: hoeveelste, c: vakken, red: rood}. Vak = hoek 0..5 + 6 voor de buitenste ring. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,X=BT.x,OP=LK.OP,FL=LK.FL,AE=LK.AE,{fx,free}=OP.x,TAU=Math.PI*2;
const P=OP.P.power={every:5,warn:1.7,in:.27,mid:.6,hit:.34,boss:.01,jump:7,red:3,busy:.55,fast:.45};      /* in, mid = grenzen van de ringen, als deel van het bereik; hit = deel van het leven; red = elke zoveelste is rood; busy = kans op het drukste vak; fast = maal de wachttijd na een gewonnen event */
OP.A.power={id:'power',n:'Power Grid',lv:13,c:'#5fd4ff',wk:LK.PC.K.week+1,d:'The floor is a live grid. Blue cells shock everyone standing in them. Red cells throw enemies towards your tower. Cells light up before they fire.',s:'Live floor',coin:.95,foe:'insul',mod:{eHp:1.25,eAtk:1.15}};
OP.cellOf=(r,e)=>{const q=e.d/r.s.range;if(q<P.in||q>1)return -1;return Math.floor((((e.a+TAU/12)%TAU+TAU)%TAU)/(TAU/6))%6+(q>P.mid?6:0);};
const solid=e=>!e.dead&&!e.evt&&!(e.gh>0)&&!(e.po>0);
const pick=(r,o)=>{const m=new Array(12).fill(0);for(const e of r.e)if(solid(e)){const c=OP.cellOf(r,e);if(c>=0)m[c]+=e.k==='swarm'?.2:1;}
  o.c=[];for(let i=0;i<2;i++){let c=-1;if(G.rnd()<P.busy){let b=0;m.forEach((v,j)=>{if(v>b&&!o.c.includes(j)){b=v;c=j;}});}while(c<0||o.c.includes(c))c=Math.floor(G.rnd()*12);o.c.push(c);}
  o.red=r.op.gb>0||(o.n+1)%P.red===0;};
/* cells = lijst; red = naar voren gooien, anders een schok */
const fire=(r,cells,red)=>{const off=new Set();for(const e of r.e)if(e.k==='insul'&&solid(e))off.add(OP.cellOf(r,e));
  for(const c of cells){if(off.has(c)){fx({k:'gridoff',c});continue;}fx({k:'gridhit',c,red:red?1:0});}
  for(const e of r.e.slice()){if(!solid(e))continue;const c=OP.cellOf(r,e);if(c<0||!cells.includes(c)||off.has(c))continue;
    if(red){if(!e.T.boss&&!e.T.heavy&&!e.T.stop&&free(e)){e.d=Math.max(14,e.d-P.jump);X.turn(e,e.a);}}
    else{G.hurt(r,e,e.max*(e.T.boss?P.boss:P.hit),'dot');if(r.over)return;}}};
OP.AR.power={step(r,dt){const q=r.op,o=q.gr||(q.gr={t:P.every,n:0,c:[],red:false});if(q.gb>0)q.gb-=dt;
  o.t-=dt*(q.ab>0?1/P.fast:1);if(o.t<=P.warn&&!o.c.length)pick(r,o);if(o.t>0)return;const c=o.c,red=o.red;o.n++;o.t=P.every;o.c=[];fire(r,c,red);}};
D.EN.insul={sides:6,cash:2,coin:3,no:1,nw:1,w:Infinity,cap:.1,n:'Insulator',hp:2.4,atk:1.3,spd:6,size:3,col:'#e8d27a',max:2,area:'power',d:'The cell it stands in does not fire. Destroy it to switch that cell back on.'};
X.ACT.insul=()=>{};
AE.add('power',{k:'gridbrk',n:'Grid Breaker',at:.62,c:'#ff5d73',d:'Turns every cell red. Destroy it and the whole grid fires at once.',won:'Grid discharged',end:'The breaker shut down',
  hold(r){r.op.gb=.3;},win(r){r.op.gb=0;fire(r,[0,1,2,3,4,5,6,7,8,9,10,11],false);if(r.op.gr){r.op.gr.c=[];r.op.gr.t=P.every;}}});
{const f=OP.enter;OP.enter=(r,a)=>{f(r,a);r.op.gr=undefined;r.op.gb=0;};}
if(typeof module!=='undefined'&&module.exports)module.exports=P;
})(typeof window!=='undefined'?window:globalThis);
