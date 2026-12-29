/* VECTOR BASTION - bijzondere waves: ongeveer een op de tien waves heeft een eigen karakter. Laden na gate.js. Alleen regels; beeld in special-waves-draw.js.
   Stampede (12), Golden (22), Linked (33), Iron (43), Shatter (53). Een nieuwe soort komt de eerste keer op haar eigen moment, daarna wisselen ze af.
   Ben je klaar voor de volgende wave begint, dan betaalt de laatste vijand een bonus. Nooit op een bosswave, een zwermwave.
   Stand: r.sv = {w: wave, k: soort, id: hoogste id bij het begin, n: aantal gemerkt, p: vorige om te koppelen}; op vijanden e.sv = soort, e.sv2 = partner. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,X=BT.x,EV=LK.EV,OP=LK.OP,FL=LK.FL,SV=LK.SV={};
const K=SV.K={p:.85,bonus:2.5,link:.5,shard:2};
const N=SV.N={
 stampede:{w:12,n:'Stampede',c:'#ff9d5c',d:'Weak but very fast, all from one side.',hp:.75,atk:1,sp:1.45,sz:.95,pay:1,mix:[['basic',10],['fast',8]]},
 golden:{w:22,n:'Golden Wave',c:'#ffd166',d:'Every third enemy carries extra coins.',hp:1.3,atk:1,sp:1.1,sz:1.1,pay:3,each:3},
 linked:{w:33,n:'Linked Wave',c:'#7fd6ff',d:'Destroy one and its partner loses half its health.',hp:1.3,atk:1,sp:1,sz:1,pay:1},
 iron:{w:43,n:'Iron Wave',c:'#b9c6d6',d:'Half as many, but twice as tough.',hp:2.1,atk:1.7,sp:.85,sz:1.35,pay:2,half:1},
 shatter:{w:53,n:'Shatter Wave',c:'#c79bff',d:'Every enemy breaks into two fragments.',hp:.85,atk:1,sp:1,sz:1.1,pay:1.2}
};
const hash=(a,b)=>{const v=Math.sin(a*91.7+b*47.3)*43758.5453;return v-Math.floor(v);},SPOT=[2,3,6,8];
const seen=()=>G.S.btSeen||(G.S.btSeen={});
/* welke soort hoort bij deze wave, of null. Vast per gevecht, dus ook na hervatten hetzelfde */
SV.of=(r,w=r.wave)=>{if(r.trial||w<12)return null;const z=EV.salt(r)%97,T=Math.floor(w/10),l=Object.keys(N).filter(k=>w>=N[k].w&&(seen()['sv_'+k]||!LK.IN||LK.IN.may())).sort((a,b)=>N[a].w-N[b].w),fresh=l.find(k=>!seen()['sv_'+k]);
  if(!l.length)return null;
  /* hooguit een per tien waves */
  const o=Math.floor(hash(T,z)*SPOT.length);let at=-1;for(let i=0;i<SPOT.length&&at<0;i++){const d=SPOT[(o+i)%SPOT.length];if(T*10+d>=12)at=d;}
  if(w%10!==at)return null;
  if(fresh)return fresh;if(hash(T+.5,z)>K.p)return null;return l[(T+Math.floor(z))%l.length];};
const TT=new Map(),paid=(T,m,lo)=>{let a=TT.get(T);if(!a)TT.set(T,a={});return a[m]||(a[m]={...T,cash:T.cash*(m>1?1+(m-1)*.5:1),coin:Math.max(T.coin,lo||0)*m});};
const SKIP={mini:1,half:1,node:1,mirror:1,swarm:1};
const fits=e=>!e.dead&&e.bt&&!e.T.boss&&!e.T.sub&&!SKIP[e.k]&&!e.evt&&!e.gid&&!e.elt&&!OP.x.flies(e);
function open(r){const k=SV.of(r),p=r.bt&&r.bt.p;r.sv={w:r.wave,k:null,id:r.id,n:0,i:0};if(!k||p&&(p.boss||p.swarm))return;const q=N[k],s=r.sv;s.k=k;if(LK.IN&&!seen()['sv_'+k])LK.IN.met();seen()['sv_'+k]=1;
  if(q.mix){r.mix=q.mix;r.mixS=q.mix.reduce((a,m)=>a+m[1],0);if(p&&!p.ga)r.bt.p={...p,k:'front',flow:false,n:p.flow?2:p.n,ga:[p.A,p.A+.12,p.A-.12]};}
  if(q.half&&r.left===r.tot){r.left=r.tot=Math.max(4,Math.ceil(r.tot/2));}
  if(G.fx)G.fx('special',{k:'start',s:k});}
function mark(r,e,s){const q=N[s.k];e.sv='';if(s.n>=70||q.each&&(s.i++%q.each))return;e.sv=s.k;s.n++;e.hp*=q.hp;e.max*=q.hp;e.atk*=q.atk;e.sz*=q.sz;X.speed(e,(e.w0!==undefined?e.w0:e.sp)*q.sp);if(q.pay>1)e.T=paid(e.T,q.pay,q.each?.75:0);
  if(s.k==='linked'){const o=s.p;if(o&&!o.dead&&!o.sv2){o.sv2=e;e.sv2=o;s.p=null;}else s.p=e;}if(q.on)q.on(r,e,s);}
/* geen event op een bijzondere wave: een ding tegelijk */
{const f=EV.fits;EV.fits=r=>f(r)&&!(r.sv&&r.sv.w===r.wave?r.sv.k:SV.of(r));}
{const f=G.step;G.step=function(r,dt){f(r,dt);if(r.trial||r.over)return;if(!r.sv||r.sv.w!==r.wave)open(r);const s=r.sv;if(!s.k)return;
  for(let i=0;i<r.e.length;i++){const e=r.e[i];if(e.sv===undefined&&e.id>s.id&&fits(e))mark(r,e,s);}};}
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);const s=r.sv,k=e.sv;if(!k||r.over)return;
  if(k==='linked'&&e.sv2){const o=e.sv2;e.sv2=null;o.sv2=null;if(!o.dead&&!(o.gh>0)){if(G.fx)G.fx('special',{k:'snap',x:e.x,y:e.y,X:o.x,Y:o.y});G.hurt(r,o,o.max*K.link,'dot');}}
  if(k==='shatter'&&r.bt)for(let i=0;i<K.shard;i++){const m=X.add(r,r.bt,'mini',e.a+(i?.09:-.09),e.d+1.5,.45);if(m)m.sv='';}
  if(!s||s.k!==k||s.w!==r.wave)return;
  /* de laatste, op tijd: de bonus komt bij wat deze vijand zelf betaalt */
  if(r.left<=0&&!s.ok&&!r.e.some(o=>o.sv&&!o.dead&&o!==e)){s.ok=1;r.cfK=(r.cfK||0)+D.waveCoin(r.wave,r.tier)*r.s.coins*K.bonus;if(G.fx)G.fx('special',{k:'clear',s:k,x:e.x,y:e.y});}};}
if(typeof module!=='undefined'&&module.exports)module.exports=SV;
})(typeof window!=='undefined'?window:globalThis);
