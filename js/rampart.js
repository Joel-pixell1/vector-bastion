/* VECTOR BASTION - het gebied Old Rampart: een ring van zes muurdelen met openingen ertussen. Laden na pacts.js. Alleen regels; beeld in rampart-draw.js.
   Een muurdeel houdt vijanden tegen tot het kapot is; daarna bouwt het zichzelf na een tijd weer op. Een verslagen boss herstelt de hele ring. Bosses lopen er dwars doorheen.
   Stand: r.op.ra = [{h: deel dat over is, z: seconden tot herbouw, t: tijd van de laatste klap}]. Eigen vijand: Wrecker. Eigen event: Battering Ram. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,X=BT.x,OP=LK.OP,FL=LK.FL,AE=LK.AE,{fx,adiff,flies,free}=OP.x,TAU=Math.PI*2;
const P=OP.P.rampart={n:6,f:.52,min:24,gap:.14,hp:.4,low:.004,back:22,spike:.12,fuse:1.3,bomb:.65};     /* hp = sterkte als deel van je health, low = minste slijtage per vijand per seconde */
OP.A.rampart={id:'rampart',n:'Old Rampart',lv:33,c:'#d9b48a',wk:LK.PC.K.week,d:'A broken wall circles your tower. Enemies must break through it or find a gap. Wall sections rebuild themselves, and at once when a boss falls.',s:'Outer wall',coin:1,foe:'wrecker',mod:{eHp:1.25,eAtk:1.2}};
OP.rad=r=>Math.max(P.min,r.s.range*P.f);
/* het muurdeel in deze richting, of -1 in een opening */
OP.seg=a=>{const q=((a%TAU)+TAU)%TAU/(TAU/P.n),i=Math.floor(q),m=(q-i)*TAU/P.n;return m<P.gap/2||m>TAU/P.n-P.gap/2?-1:i;};
const hurt=(r,i,k)=>{const w=r.op.ra[i];if(!(w.h>0))return;w.h-=k;w.t=r.t;if(w.h<=0){w.h=0;w.z=P.back*FL.pace();const a=(i+.5)*TAU/P.n,R=OP.rad(r);fx({k:'crumble',x:Math.cos(a)*R,y:Math.sin(a)*R});}};
OP.wall=hurt;
const full=r=>{for(const w of r.op.ra||[]){w.h=1;w.z=0;}};
OP.AR.rampart={step(r,dt){const o=r.op,R=OP.rad(r);if(!o.ra)o.ra=Array.from({length:P.n},()=>({h:1,z:0,t:-9}));
  for(const w of o.ra)if(!(w.h>0)){w.z-=dt;if(w.z<=0)w.h=1;}
  for(const e of r.e){e.wl=0;if(e.dead||flies(e)||e.gh>0)continue;const u=2+e.sz*.5;if(e.d>R+u||e.d<R-2)continue;const i=OP.seg(e.a);if(i<0||!(o.ra[i].h>0))continue;
    if(e.T.boss){hurt(r,i,1);continue;}if(!free(e))continue;
    e.d=R+u;X.turn(e,e.a);e.wl=1;hurt(r,i,Math.max(P.low,e.atk/(r.s.hp*P.hp))*dt);
    if(o.ab>0)G.hurt(r,e,e.max*P.spike*dt,'dot');}},
 kill(r,e){if(e.T.boss)full(r);}};

/* ---------- SAPPER ---------- */
D.EN.wrecker={sides:4,cash:2,coin:3,no:1,nw:1,w:Infinity,cap:.1,n:'Wrecker',hp:2.4,atk:1.4,spd:10,size:2.6,col:'#e8c49c',max:2,area:'rampart',d:'Runs to the wall and blows a hole in it. Destroy it before its charge goes off.'};
X.ACT.wrecker=(r,e,dt)=>{const o=r.op;if(!o||!o.ra)return;if(e.st===0){if(e.wl){e.st=4;e.q=0;e.at=OP.seg(e.a);e.v0=e.w0!==undefined?e.w0:e.sp;X.speed(e,0);}return;}
  if(e.st!==4)return;e.cd=1;e.q+=dt;if(e.q<P.fuse)return;if(e.at>=0)hurt(r,e.at,P.bomb);fx({k:'blast',x:e.x,y:e.y,r:9});e.st=3;X.speed(e,e.v0);};

/* ---------- BATTERING RAM ---------- */
AE.add('rampart',{k:'bram',n:'Battering Ram',at:.68,c:'#ff9a6b',orbit:.2,d:'Smashes your wall, section by section. Destroy it to rebuild the whole wall, with spikes for a while.',won:'Wall reinforced',end:'The ram moved on',
  hold(r,e,dt){if(!r.op.ra)return;e.ic=(e.ic||0)+dt/e.p;if(e.ic<2.6)return;const i=OP.seg(e.a);if(i<0||!(r.op.ra[i].h>0))return;e.ic=0;hurt(r,i,1);fx({k:'ramhit',x:e.x,y:e.y,a:e.a,d:e.d-OP.rad(r)});},
  win(r){r.op.ab=AE.K.boost*FL.pace();full(r);}});
{const f=OP.enter;OP.enter=(r,a)=>{f(r,a);for(const e of r.e){e.wl=0;if(e.k==='wrecker'&&e.st===4){e.st=3;X.speed(e,e.v0);}}};}
})(typeof window!=='undefined'?window:globalThis);
