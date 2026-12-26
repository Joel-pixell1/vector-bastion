/* VECTOR BASTION - de modus Perimeter: vier posten rond de toren houden vijanden tegen en schieten mee. Laden na champions.js. Alleen regels; beeld in perimeter-draw.js.
   Wie langs een post komt, buigt ernaartoe en moet er eerst langs. Bosses lopen door en beuken er in het voorbijgaan op. Elke post die staat geeft coins. Valt er een boss, dan stijgt elke post die nog staat een rang en komt een kapotte terug, een rang lager.
   Een post die half kapot is zet zelf een schild op en herstelt een deel; daarna laadt dat weer op. Stand: r.op.pm = [{h: leven 0..1, n: rang 1..5, s: schild nog, c: wachttijd, cd: tot het volgende schot}]. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,X=LK.BT.x,PM=LK.PM={},{fx,adiff,flies,free}=OP.x,TAU=Math.PI*2;
const K=PM.K={n:4,at:.68,wide:.62,bend:1.1,near:30,size:5,hp:.55,low:.003,boss:.22,part:.05,rank:.012,max:5,rate:1.25,reach:.46,coin:.06,shield:5,wait:20,fix:.3,self:.5};
/* at = plek als deel van het bereik; wide = hoek waarin vijanden naar een post trekken; hp = sterkte als deel van je health; low = minste slijtage per vijand per seconde; boss = schade per seconde van een boss die langsloopt; part/rank = deel van de schade van de toren per post, en erbij per rang; coin = per post die staat; self = onder dit leven gaat het schild aan */
OP.M.perimeter={id:'perimeter',n:'Perimeter',lv:21,c:'#7de8c8',i:'wall',wk:LK.PC.K.week+1,d:'Four posts around your tower stop enemies and fire at them. Each one still standing pays 6% more coins. When a boss falls they rank up. A damaged post shields itself once in a while.',s:'Hold your posts',coin:.86,mod:{eHp:1.2,eAtk:1.15}};
const on=PM.on=r=>!!(r&&r.op&&r.op.m==='perimeter'&&!r.trial);
const st=PM.st=r=>r.op.pm||(r.op.pm=Array.from({length:K.n},()=>({h:1,n:1,s:0,c:0,cd:0})));
PM.ang=i=>i*TAU/K.n;PM.at=(r,i)=>{const d=r.s.range*K.at,a=PM.ang(i);return {x:Math.cos(a)*d,y:Math.sin(a)*d,a,d};};
PM.up=r=>st(r).filter(p=>p.h>0).length;
const hurt=PM.hurt=(r,i,k)=>{const p=st(r)[i];if(!(p.h>0)||p.s>0)return;p.h-=k;p.t=r.t;if(p.h<=0){p.h=0;p.c=0;r.dirty=true;const q=PM.at(r,i);fx({k:'pmdown',x:q.x,y:q.y,i});}};
PM.shield=(r,i)=>{if(!on(r)||r.over)return false;const p=st(r)[i];if(!p||!(p.h>0)||p.c>0)return false;p.s=K.shield;p.c=K.wait;p.h=Math.min(1,p.h+K.fix);const q=PM.at(r,i);fx({k:'pmshield',x:q.x,y:q.y});return true;};
{const f=G.mods;G.mods=function(run){const M=f(run);if(on(run))M.coins*=1+K.coin*PM.up(run);return M;};}
const out=e=>e.dead||e.gh>0||e.po>0||e.evt||e.gid||e.rd!==undefined||flies(e);
{const f=G.step;G.step=function(r,dt){f(r,dt);if(!on(r)||r.over||G.run!==r)return;const l=st(r),R=r.s.range*K.at;
  for(let i=0;i<K.n;i++){const p=l[i];if(p.s>0)p.s-=dt;if(p.c>0)p.c-=dt;else if(p.h>0&&p.h<K.self)PM.shield(r,i);}
  for(const e of r.e){if(out(e)||e.d>R+K.near||e.d<R-K.size*.5)continue;let i=-1,m=K.wide;for(let j=0;j<K.n;j++){if(!(l[j].h>0))continue;const w=Math.abs(adiff(e.a,PM.ang(j)));if(w<m){m=w;i=j;}}
    if(i<0)continue;const c=K.size+1+e.sz*.5,w=adiff(e.a,PM.ang(i)),s=w*R;
    if(e.T.boss){if(Math.abs(s)<c+4&&e.d<R+c)hurt(r,i,K.boss*dt);continue;}if(!free(e))continue;
    /* buigt naar de post en stopt tegen de rand ervan; de volgenden sluiten er in een boog omheen aan */
    if(Math.abs(s)>c*.75){X.turn(e,e.a-Math.sign(w)*Math.min(Math.abs(w),K.bend*dt*(e.sp||0)/R));}
    if(Math.abs(s)<c){const q=R+Math.sqrt(c*c-s*s)*.95;if(e.d<=q){e.d=q;X.turn(e,e.a);hurt(r,i,Math.max(K.low,e.atk/(r.s.hp*K.hp))*dt);}}}
  /* de posten schieten op wie het dichtst bij ze is */
  const s=r.s,hit=s.dmg*(1+s.critC*(s.critD-1))*s.aspd/K.rate,D=r.s.range*K.reach;for(let i=0;i<K.n;i++){const p=l[i];if(!(p.h>0))continue;p.cd-=dt;if(p.cd>0)continue;const q=PM.at(r,i);let b=null,bd=D*D;for(const e of r.e){if(e.dead||e.gh>0||e.po>0||e.late&&e!==r.tgt||e.d>r.s.range)continue;const v=(e.x-q.x)**2+(e.y-q.y)**2;if(v<bd){bd=v;b=e;}}
    if(!b){p.cd=.15;continue;}p.cd=1/K.rate;p.f=Math.atan2(b.y-q.y,b.x-q.x);fx({k:'pmshot',i,x:q.x,y:q.y,x2:b.x,y2:b.y});G.hurt(r,b,hit*(K.part+K.rank*(p.n-1)),'twr');if(r.over)return;}};}
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(!on(r)||r.over||!e.T.boss)return;let u=0;for(const p of st(r)){if(p.h>0){if(p.n<K.max){p.n++;u++;}p.h=1;}else{p.h=1;p.n=Math.max(1,p.n-1);p.s=K.shield;}}r.dirty=true;fx({k:'pmrank',n:u});};}
{const f=OP.keep;OP.keep=r=>{const o=f(r);return on(r)&&r.op.pm?{...o,pm:r.op.pm.map(p=>[+p.h.toFixed(3),p.n,Math.max(0,+p.c.toFixed(1))])}:o;};}
{const f=OP.back;OP.back=(r,x)=>{f(r,x);const v=x.pm;if(on(r)&&Array.isArray(v)&&v.length===K.n&&v.every(p=>Array.isArray(p)&&p.every(Number.isFinite))){r.op.pm=v.map(p=>({h:Math.max(0,Math.min(1,p[0])),n:Math.max(1,Math.min(K.max,Math.floor(p[1]))),s:0,c:Math.min(K.wait,p[2]||0),cd:0}));r.dirty=true;}};}
if(typeof module!=='undefined'&&module.exports)module.exports=PM;
})(typeof window!=='undefined'?window:globalThis);
