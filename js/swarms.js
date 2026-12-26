/* VECTOR BASTION - formaties van Swarmlings en drie bijzondere soorten. Laden na portals.js. Alleen regels; tekenen staat in battle-draw.js (sw_arm, sw_bomb, sw_lead).
   Een formatie is een baan: pos(f, p) geeft hoek en afstand na p meters vliegen. Vertragen, bevriezen en stoppen werken gewoon door, want p volgt wat de vijand echt aflegt.
   Wordt een Swarmling weggeslagen of meegetrokken, dan laat hij de formatie los en vliegt hij recht op de toren af. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,TAU=Math.PI*2,{add,turn,speed,born,fx,ACT,atWall,shotAt}=BT.x;
/* w = wave waarop hij voor het eerst komt (elke tier hoger telt als TIER waves), v = snelheid, gap = afstand tussen twee in de rij */
const SW=BT.SW={on:true,TIER:25,plain:.3,
 F:{helix:{w:14,v:1.1,gap:3.4,pair:2},split:{w:24,v:1.2,gap:3},orbit:{w:36,v:1.5,gap:3.6},feint:{w:48,v:1.45,gap:3.2},drill:{w:60,v:1.2,gap:1.7}},
 S:{arm:{w:30,hp:2,sh:3,sz:1.75},bomb:{w:40,hp:1.8,sz:1.9,atk:2.5,cap:.05},lead:{w:52,hp:7,sz:2.5}}};
const sm=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x);},rin=(r,k)=>Math.max(r.s.range*k,G.BAR.R+5);
const POS={
 line:(f,p,i)=>[f.A+f.c*.012*p,f.B-p],
 cloud:(f,p,i)=>[f.A+Math.cos(i*2.4)*Math.sqrt(i+.5)*.075,f.B-p],
 helix:(f,p,i)=>{const d=f.B-p;return [f.A+f.c*.006*p+5.5*Math.sin(p*.15+(i%2)*Math.PI)/Math.max(14,d)*sm((d-8)/14),d];},
 drill:(f,p,i)=>{const d=f.B-p,q=p*.55+i*2.1;return [f.A+2.6*Math.sin(q)/Math.max(10,d),d+1.4*Math.cos(q)];},
 split:(f,p,i)=>{const d0=Math.min(f.B,.95*f.R),q=p-(f.B-d0);if(q<=0)return [f.A,f.B-p];const L=1.2*f.R,k=q/L,s=i%2?1:-1;return k<1?[f.A+s*1.5*sm(k),d0-(d0-f.ri)*k-(L-d0+f.ri)*Math.sin(TAU*k)/(2*TAU)]:[f.A+s*1.5,f.ri-(q-L)];},
 /* ronde bochten van straal c, van recht naar rond en terug; begin en eind liggen waar de scherpe hoek ze ook had, dus hij doet er even lang over */
 orbit:(f,p,i)=>{const ro=Math.min(f.ro,f.B-1),q=p-(f.B-ro),c=Math.min(3,f.B-ro,ro*.3),L=ro*TAU*.5+i*(f.n>14?2.6:5),h=u=>Math.PI/4*(u+c)/c;if(q<=-c)return [f.A,f.B-p];
  if(q<c)return [f.A+f.c*c*(1-Math.cos(h(q)))/ro,ro+c-c*Math.sin(h(q))];if(q<L-c)return [f.A+f.c*q/ro,ro];if(q<L+c)return [f.A+f.c*(L-c+c*Math.sin(h(q-L)))/ro,ro-c*(1-Math.cos(h(q-L)))];return [f.A+f.c*L/ro,ro-(q-L)];},
 /* een lus: hij duikt door, draait dan pas weg en komt van opzij terug (vroeger keerde hij op de plaats om) */
 feint:(f,p,i)=>{const d0=Math.min(f.B,f.ri+.11*f.R),q=p-(f.B-d0);if(q<=0)return [f.A,f.B-p];const L=1.9*f.R,k=q/L;return k<1?[f.A+f.c*2.2*sm(k),d0+f.R*(.3*Math.sin(Math.PI*k)-2.84*k*(1-k)**3)]:[f.A+f.c*2.2,d0-(q-L)];}
};
const deep=(w,t)=>w+(t-1)*SW.TIER;
SW.open=(w,t=1)=>Object.keys(SW.F).filter(k=>deep(w,t)>=SW.F[k].w);
/* een nieuwe formatie zie je meteen op haar eigen wave; daarna wisselen ze af en komt nooit twee keer achter elkaar dezelfde */
SW.pick=(r,big)=>{const l=SW.open(r.wave,r.tier),b=r.bt;if(!l.length)return big?'cloud':'line';if(r.tier===1)for(const k of l)if(SW.F[k].w===r.wave)return k;if(!big&&G.rnd()<SW.plain)return 'line';const m=l.filter(k=>k!==b.lf),q=m.length?m:l;return b.lf=q[Math.floor(G.rnd()*q.length)];};
const special=(e,k)=>{const q=SW.S[k];e.sk=k;e.hp*=q.hp;e.max=e.hp;e.sz=q.sz;if(q.sh)e.sh=q.sh;};
/* maak een formatie: a = hoek, m = aantal, from = afstand waar hij begint (standaard de rand) */
SW.POS=POS;
BT.fly=(r,k,a,m,o={})=>{
  const b=r.bt,q=SW.F[k]||{v:1,gap:3.4},R=r.s.range,w=deep(r.wave,r.tier),B=o.from||born(r),f={k,A:a,B,R,n:m,c:o.c||(G.rnd()<.5?-1:1),ri:rin(r,.62),ro:rin(r,.68),ld:null},l=[];
  for(let i=0;i<m;i++){const row=q.pair?Math.floor(i/q.pair):i,p=k==='cloud'?-4-Math.sin(i*2.4)*Math.sqrt(i+.5)*2.2:-row*q.gap,e=add(r,b,'swarm',a,Math.min(150,B-p),o.hp||1);if(!e)break;
    e.fo=f;e.fi=i;e.fp=p;e.sp=D.EN.swarm.spd*r.s.M.eSpd*q.v;const [x,d]=POS[k](f,p,i);e.d=d;turn(e,x);e.px=e.d;l.push(e);}
  if(l.length>3){
    const S=SW.S;if(w>=S.lead.w&&k!=='line'&&k!=='cloud'&&(o.lead||G.rnd()<.45)){const e=l[Math.floor(l.length/2)];special(e,'lead');f.ld=e;}
    l.forEach((e,i)=>{if(e.sk)return;if(o.sp){const s=o.sp[i%o.sp.length];if(s)special(e,s);}else if(w>=S.bomb.w&&i%7===4)special(e,'bomb');else if(w>=S.arm.w&&i%5===1)special(e,'arm');});}
  return l;
};
/* aangeroepen door battle.js voor elke sliert en elke zwerm. false = de oude manier */
BT.form=(r,q)=>{if(!SW.on)return false;const k=SW.pick(r,q.big);if(k==='line'||k==='cloud'&&deep(r.wave,r.tier)<SW.S.arm.w)return false;
  if(q.big&&q.m>16){const h=Math.ceil(q.m/2);BT.fly(r,k,q.a,h,{c:1});BT.fly(r,k,q.a+(k==='orbit'?Math.PI:.9),q.m-h,{c:-1});}else BT.fly(r,k,q.a,q.m,{c:q.c});return true;};
const crash=e=>{e.dead=true;if(e.sk==='bomb'){e.boom=1;fx({k:'boom',x:e.x,y:e.y,r:8});}else fx({k:'splat',x:e.x,y:e.y});};
ACT.swarm=(r,e,dt)=>{
  const S=e.sk&&SW.S[e.sk],m=S&&S.atk||1,w=atWall(r,e);
  if(w){G.hitBar(r,w,e.atk*m,.04*m);crash(e);return;}
  if(e.d<=8.5+(r.wallHp>0?4:0)){shotAt(r,e,e.a,5.5,m,S&&S.cap||.02);crash(e);return;}
  const f=e.fo;if(!f)return;const go=e.px-e.d;
  if(f.ld&&f.ld.dead&&e!==f.ld||go<-.05||go>Math.max(e.sp,1)*dt*2.5+.05){e.fo=null;if(f.ld&&f.ld.dead){speed(e,D.EN.swarm.spd*r.s.M.eSpd*.7);const s=(G.rnd()-.5)*.5;if(e.w0!==undefined)e.w1=s;else e.sw=s;}return;}
  e.fp+=go;const [a,d]=POS[f.k](f,e.fp,e.fi);e.d=Math.max(5,d);turn(e,a);e.px=e.d;
};
if(typeof module!=='undefined'&&module.exports)module.exports=SW;
})(typeof window!=='undefined'?window:globalThis);
