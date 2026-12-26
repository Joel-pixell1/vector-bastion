/* VECTOR BASTION - de modus Deflector, open vanaf level 10: een boog die om de toren draait en alles terugslaat wat hij raakt. Laden na bumpers.js. Alleen regels; beeld en besturing in deflector-draw.js.
   De speler stuurt hem met muis of vinger (DF.aim); zonder besturing draait hij zelf naar de dichtstbijzijnde vijand, maar langzamer. Hij houdt ook schoten tegen. Bosses en zware vijanden voelen hem, maar vliegen niet weg.
   Stand: r.op.df = {a: hoek, w: waar hij heen moet, m: seconden besturing over, h: 1 na een klap, loopt terug naar 0}. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,X=LK.BT.x,OP=LK.OP,DF=LK.DF={},TAU=Math.PI*2,{fx,free,flies,adiff}=OP.x;
const K=DF.K={f:.62,min:20,half:.44,auto:.85,hand:9,keep:2.5,hit:.12,boss:.006,wait:.55,v:46,t:.34,thick:1.6,see:20};
/* f = plek als deel van het bereik; half = halve boog; auto en hand = radialen per seconde; keep = zo lang blijft hij staan waar jij hem zette; hit = deel van het leven; wait = rust per vijand; v en t = worp; see = zo ver voor de boog kijkt hij vooruit */
OP.M.deflect={id:'deflect',n:'Deflector',lv:10,c:'#7dc8ff',i:'deflect',wk:LK.PC.K.week+1,d:'A shield circles your tower and follows your finger. It throws enemies back, damages them and stops their shots. Enemies are tougher.',s:'Steer a shield',coin:.95,mod:{eHp:1.35,eAtk:1.15}};
const on=DF.on=r=>!!(r&&r.op&&r.op.m==='deflect'&&!r.trial);
const st=DF.st=r=>r.op.df||(r.op.df={a:-TAU/4,w:-TAU/4,m:0,h:0});
DF.rad=r=>Math.max(K.min,r.s.range*K.f);
/* richting van de speler */
DF.aim=(r,a)=>{if(!on(r)||r.over||!isFinite(a))return false;const o=st(r);o.w=a;o.m=K.keep;return true;};
const can=e=>!(e.dead||e.gh>0||e.po>0||e.evt),light=e=>!(e.T.boss||e.T.heavy||e.T.stop||e.gr||flies(e))&&free(e);
{const f=G.step;G.step=function(r,dt){f(r,dt);if(!on(r)||r.over||G.run!==r)return;const o=st(r),R=DF.rad(r);
  if(o.h>0)o.h=Math.max(0,o.h-dt*4);
  if(o.m>0)o.m-=dt;else{let b=null,bd=1e9;for(const e of r.e){if(!can(e)||e.d<R-1||e.d>R+K.see||e.dfW>r.t)continue;const v=e.d-R+Math.abs(adiff(e.a,o.a))*5;if(v<bd){bd=v;b=e;}}if(b)o.w=b.a;}
  const v=adiff(o.w,o.a),m=(o.m>0?K.hand:K.auto)*dt;o.a=(o.a+Math.max(-m,Math.min(m,v))+TAU)%TAU;
  for(const e of r.e.slice()){
    if(e.dfT>0&&!e.dead){e.dfT-=dt;if(free(e)){e.d=Math.min(r.s.range*1.2,e.d+K.v*dt*Math.min(1,.35+e.dfT/K.t));X.turn(e,e.a);}continue;}
    if(e.dfW>r.t||!can(e)||Math.abs(e.d-R)>K.thick+e.sz*.6||Math.abs(adiff(e.a,o.a))>K.half+e.sz*.5/R)continue;
    e.dfW=r.t+K.wait;if(light(e))e.dfT=K.t;o.h=1;fx({k:'dfhit',x:e.x,y:e.y,a:e.a});G.hurt(r,e,e.max*(e.T.boss?K.boss:K.hit),'dot');if(r.over)return;}
  for(let i=r.eb.length-1;i>=0;i--){const q=r.eb[i];if(Math.abs(q.d-R)>K.thick||Math.abs(adiff(Math.atan2(q.s,q.c),o.a))>K.half)continue;r.eb.splice(i,1);o.h=1;fx({k:'dfstop',x:q.c*R,y:q.s*R});}};}
if(typeof module!=='undefined'&&module.exports)module.exports=DF;
})(typeof window!=='undefined'?window:globalThis);
