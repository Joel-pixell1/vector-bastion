/* VECTOR BASTION - drie nieuwe aanvallen voor Titans en twee nieuwe soorten bosses. Laden na expedition.js. Alleen regels; beeld in boss-attacks-draw.js.
   Seekers: langzame bommen die je tower moet neerschieten; een Core Burst vernietigt ze allemaal. Suppressors: palen om de tower die je kanonnen vertragen tot ze kapot zijn.
   Siphon: de Titan trekt health uit de tower en geneest ervan, tot je genoeg schade doet of een Core Burst gebruikt. ALLE sterktes staan in K.
   Titans krijgen ze op diepte (wave + 100 per hogere tier): de eerste keer steeds een nieuwe, later twee. De volgorde van de Titans zelf blijft, want de relics hangen eraan. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,FL=LK.FL,TAU=Math.PI*2,{add,fx,note,turn}=BT.api,{DO,NAME,TIP,TELL,sfx}=BT.TX,{DO:BO,fan,shot,run}=BT.BX;
const K=BT.AK={from:150,TIER:100,
  seek:{n:4,hp:.007,v:7,min:.035,max:.07,tell:1.4},     /* hp = deel van het leven van de Titan; min/max = deel van het leven van de tower */
  sup:{n:3,hp:.009,at:.5,slow:.13,life:22,tell:1.6},
  sip:{t:5,dps:.024,heal:.005,brk:.03,floor:.05,tell:1.6},
  boss:{w:120,seek:.02,min:.02,max:.04,sup:.03,bolt:.075,three:.034}};
Object.assign(D.EN,{
 seeker:{n:'Seeker',hp:1,atk:1,spd:K.seek.v,size:2,sides:4,col:'#ff9f5a',cash:0,coin:0,no:1,nw:1,sub:1,d:'Explodes when it reaches the tower. A Core Burst destroys it.'},
 suppressor:{n:'Suppressor',hp:1,atk:.3,spd:0,size:2.2,sides:4,col:'#b48cff',cash:0,coin:0,no:1,nw:1,sub:1,heavy:1,stop:1,d:'Slows the guns of your tower until it is destroyed.'}});
/* seekers waaieren uit vanaf de boss en worden daarna een voor een neergehaald */
const seek=(r,e,n,hp,min,max)=>{for(let i=0;i<n;i++){const o=add(r,r.bt,'seeker',e.a+(i-(n-1)/2)*.32,Math.max(16,e.d-2),1);if(!o)break;o.hp=o.max=e.max*hp;o.own=e;o.bm=[min,max];o.elc=1;}fx({k:'launch',x:e.x,y:e.y});};
const sup=(r,e,n,hp)=>{const a=G.rnd()*TAU,d=Math.max(18,r.s.range*K.sup.at);for(let i=0;i<n;i++){const o=add(r,r.bt,'suppressor',a+i/n*TAU,d,1);if(!o)break;o.hp=o.max=e.max*hp;o.own=e;o.sp=0;o.q=K.sup.life;o.elc=1;sfx({k:'plant',x:e.x,y:e.y,x2:o.x,y2:o.y,c:'#b48cff'});}};
BT.ACT=BT.ACT||BT.api.ACT;
BT.api.ACT.seeker=(r,e)=>{if(e.d>9)return;const s=r.s,w=r.bar&&G.barAt?G.barAt(r,e.a):null;e.dead=true;sfx({k:'boom',x:e.x,y:e.y,c:'#ff9f5a'});if(w){G.hitBar(r,w,e.atk,1);return;}
  const T=(s.hp*e.bm[0]+s.defA)/Math.max(.02,1-s.defP);r.eb.push({x:e.c*5.5,y:e.s*5.5,d:5.5,c:e.c,s:e.s,atk:Math.max(e.atk,T),e,cap:e.bm[1]});};
BT.api.ACT.suppressor=(r,e,dt)=>{e.q-=dt;e.cd=1;if(!e.own||e.own.dead||e.q<=0)e.dead=true;};
/* ---------- TITANS ---------- */
Object.assign(NAME,{seek:'Seekers',sup:'Suppressors',sip:'Siphon'});
Object.assign(TIP,{seek:'Shoot them down or use your Core Burst',sup:'Your guns are slower until they are destroyed',sip:'Deal damage or use your Core Burst to break it'});
for(const k of ['seek','sup','sip'])TELL[k]=()=>K[k].tell;
DO.seek=(r,e)=>seek(r,e,K.seek.n+e.ti.ph,K.seek.hp,K.seek.min,K.seek.max);
DO.sup=(r,e)=>sup(r,e,K.sup.n+(e.ti.ph>1?1:0),K.sup.hp);
DO.sip=(r,e)=>{e.ti.run={k:'sip',t:K.sip.t,hp0:e.hp,got:0,f:(r,e,dt,R)=>{const c=K.sip,s=r.s;R.t-=dt;
  if(!(r.inv>0)){const x=Math.min(Math.max(0,r.hp-s.hp*c.floor),s.hp*c.dps*dt);r.hp-=x;r.sinceHit=0;if(x>0){const h=Math.min(e.max*c.heal*dt,e.max-e.hp);e.hp+=h;R.got+=h;}}
  R.p=(R.hp0+R.got-e.hp)/(e.max*c.brk);if(R.p>=1){broken(e);return true;}return R.t<=0;}};};
const broken=e=>{e.ti.run=null;e.ti.cd=BT.TK.rest*.8;sfx({k:'broken',x:e.x,y:e.y,c:e.ti.c});note('Attack broken','','#8dffb8');};
/* welke erbij komen: 150 seekers, 200 suppressors, 250 siphon, daarna steeds twee van de drie */
BT.extra=n=>{const l=['seek','sup','sip'],i=Math.floor((n-K.from)/50);return i<0?[]:i<3?[l[i]]:[l[i%3],l[(i+1)%3]];};
{const f=BT.titan;BT.titan=(r,e,dt,b)=>{const n=!e.ti;f(r,e,dt,b);if(n&&e.ti&&!r.trial){const l=e.ti.list=e.ti.list.slice();BT.extra((e.bw||r.wave)+K.TIER*(r.tier-1)).forEach((k,i)=>l.splice(1+i*2,0,k));}};}
/* ---------- TWEE BOSSES ---------- om de andere boss vanaf wave 120, naast de zes gewone */
const NEW=BT.BOSS2=[
 {id:'lance',n:'Arbalest',c:'#ffd166',d:'Aims for a while, then fires one heavy bolt',hold:.72},
 {id:'harb',n:'Harbinger',c:'#ff9f5a',d:'Launches Seekers that explode on your tower',hold:.66}];
const J=K.boss,bolt=(r,e,o,cap)=>{shot(r,e,e.a+o,e.d,1,cap);sfx({k:'bolt',x:e.x,y:e.y,c:'#ffd166'});};
BO.lance={A(r,e){bolt(r,e,0,J.bolt);},B(r,e){run(e,3,.5,()=>bolt(r,e,0,J.three));},C(r,e){sup(r,e,2,J.sup);run(e,2,.6,()=>bolt(r,e,0,J.bolt*.8));}};
BO.harb={A(r,e){seek(r,e,2+e.ph,J.seek,J.min,J.max);},B(r,e){run(e,3,.4,i=>fan(r,e,5,.14,BT.BK.salvo.cap,(i%2)*.07));},C(r,e){seek(r,e,6,J.seek,J.min,J.max);}};
{const f=BT.bossOf;BT.bossOf=w=>{const i=Math.floor(w/10)-1-Math.floor(w/50);return w>=J.w&&i%5===1?NEW[0]:w>=J.w&&i%5===3?NEW[1]:f(w);};}
/* ---------- CORE BURST EN DE KANONNEN ---------- */
{const f=FL.burst;FL.burst=r=>{if(!f(r))return false;for(const e of r.e){if(e.dead)continue;if(e.k==='seeker'){e.dead=true;sfx({k:'boom',x:e.x,y:e.y,c:'#8dffb8'});}else if(e.ti&&e.ti.run&&e.ti.run.k==='sip')broken(e);}return true;};}
{const f=G.step;G.step=function(r,dt){if(r.s&&!r.over){let n=0;for(const e of r.e)if(e.k==='suppressor'&&!e.dead)n++;if(n)r.fire=Math.max(-1,r.fire-dt*r.s.aspd*Math.min(.52,K.sup.slow*n));}f(r,dt);};}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
