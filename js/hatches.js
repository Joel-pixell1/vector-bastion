/* VECTOR BASTION - het gebied Hatch Bay: vier luiken in de vloer, elk op een baan naar de toren. Laden na scavenger.js. Alleen regels; beeld en aanklikken in hatches-draw.js.
   Vijanden trekken naar de dichtste baan en lopen over het luik. Een klik zet het open: wie erop staat valt, raakt een deel van zijn leven kwijt en klimt aan de rand van het veld weer naar boven. Daarna laadt het luik op.
   Wie niet klikt: een vol luik gaat na een tijd vanzelf open als er genoeg op staan. Bosses en vliegers vallen niet. Eigen vijand: Welder, last het luik dicht waar hij op staat. Eigen event: Lockmaster, alle luiken op slot; versla je hem, dan blijven ze alle vier een tijd open.
   Stand: r.op.hb = [{q: seconden tot hij weer kan, o: nog zo lang open, j: dichtgelast, w: zo lang al klaar}]. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,X=BT.x,OP=LK.OP,FL=LK.FL,AE=LK.AE,TAU=Math.PI*2,{fx,free,flies,adiff}=OP.x;
const P=OP.P.bay={n:4,at:.5,r:.155,lane:.16,near:1.05,bend:1.2,open:.9,every:8,auto:5,min:4,hit:.45,down:1.3,run:6};      /* at en r = plek en straal als deel van het bereik; every = seconden opladen; auto = zo lang na het opladen gaat hij vanzelf bij min vijanden; hit = deel van het leven; down = seconden onder de vloer */
OP.A.bay={id:'bay',n:'Hatch Bay',lv:19,c:'#8fb4ff',wk:LK.PC.K.week+1,d:'Enemies cross four hatches in the floor. Tap one to open it: everything on it drops, loses 45% health and climbs back in at the edge.',s:'Floor hatches',coin:.95,foe:'welder',mod:{eHp:1.3,eAtk:1.15}};
const st=OP.bay=r=>r.op.hb||(r.op.hb=Array.from({length:P.n},()=>({q:0,o:0,j:0,w:0})));
const ang=OP.bayAng=i=>i*TAU/P.n;
OP.bayAt=(r,i)=>{const d=r.s.range*P.at,a=ang(i);return {a,d,x:Math.cos(a)*d,y:Math.sin(a)*d,r:r.s.range*P.r};};
OP.openHatch=(r,i)=>{if(!r||r.over||!r.op||r.op.a!=='bay')return false;const h=st(r)[i];if(!h||h.q>0||h.o>0||h.j>0)return false;h.o=P.open*FL.pace();h.q=P.every*FL.pace();h.w=0;const p=OP.bayAt(r,i);fx({k:'hbopen',i,x:p.x,y:p.y});return true;};
const falls=e=>!e.dead&&!e.T.boss&&!e.T.heavy&&!e.T.stop&&!e.evt&&!(e.gh>0)&&!(e.po>0)&&!flies(e)&&!(e.hf>0)&&e.k!=='welder';
const onIt=(p,e)=>(e.x-p.x)**2+(e.y-p.y)**2<(p.r+e.sz*.3)**2;
OP.AR.bay={step(r,dt){const q=r.op,l=st(r),R=r.s.range,PS=l.map((h,i)=>OP.bayAt(r,i));
  for(const h of l){h.q=Math.max(0,h.q-dt);h.o=Math.max(0,h.o-dt);h.j=q.hz>0?1:0;}if(q.hz>0)q.hz-=dt;if(q.ab>0)for(const h of l)h.o=Math.max(h.o,.1);
  for(const e of r.e){if(e.dead)continue;
    if(e.hf>0){e.hf-=dt;e.gh=1;e.d=e.hd;if(e.hf<=0){e.gh=0;e.hf=0;e.d=R*1.04;X.turn(e,ang(e.hi)+(G.rnd()-.5)*.5);fx({k:'hbout',x:e.x,y:e.y});}continue;}
    if(e.T.boss||e.evt||e.gh>0||flies(e)||e.rd!==undefined||e.d>R*P.near||e.d<R*(P.at-P.r)||!free(e))continue;
    /* naar de baan toe buigen */
    let i=0,m=9;for(let j=0;j<P.n;j++){const w=Math.abs(adiff(e.a,ang(j)));if(w<m){m=w;i=j;}}const lim=P.lane*(.35+.65*((e.id*37)%10)/10);if(m>lim)X.turn(e,e.a-Math.sign(adiff(e.a,ang(i)))*Math.min(m-lim,P.bend*dt*e.sp/Math.max(14,e.d)));
    if(e.k==='welder'&&onIt(PS[i],e)){l[i].j=1;e.d=Math.max(e.d,R*P.at);X.turn(e,e.a);e.cd=9;}}
  l.forEach((h,i)=>{const p=PS[i];if(h.j)h.o=0;if(!(h.q>0)&&!(h.o>0)&&!h.j){h.w+=dt;if(h.w>P.auto*FL.pace()){let n=0;for(const e of r.e)if(falls(e)&&onIt(p,e))n++;if(n>=P.min)OP.openHatch(r,i);}}
    if(!(h.o>0))return;for(const e of r.e.slice()){if(!falls(e)||!onIt(p,e))continue;fx({k:'hbfall',x:e.x,y:e.y,px:p.x,py:p.y,s:e.sz,c:e.T.col});G.hurt(r,e,e.max*P.hit,'dot');if(r.over)return;if(!e.dead){e.hf=P.down;e.hd=e.d;e.hi=i;e.gh=1;}}});}};
D.EN.welder={sides:4,cash:2,coin:3,no:1,nw:1,w:Infinity,cap:.1,n:'Welder',hp:2.4,atk:1.2,spd:6,size:2.9,col:'#ffcf8f',max:2,area:'bay',d:'Stops on a hatch and seals it. Destroy it to free the hatch.'};
X.ACT.welder=()=>{};
AE.add('bay',{k:'lockmaster',n:'Lockmaster',at:.8,c:'#ff5d73',d:'Locks all hatches. Destroy it to open all four.',won:'Hatches open',end:'The Lockmaster left',
  hold(r){r.op.hz=.3;},win(r){r.op.hz=0;r.op.ab=P.run*FL.pace();}});
{const f=OP.enter;OP.enter=(r,a)=>{f(r,a);r.op.hb=undefined;r.op.hz=0;for(const e of r.e)if(e.hf>0){e.hf=0;e.gh=0;}};}
if(typeof module!=='undefined'&&module.exports)module.exports=P;
})(typeof window!=='undefined'?window:globalThis);
