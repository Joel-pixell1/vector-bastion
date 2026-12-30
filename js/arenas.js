/* VECTOR BASTION - de arena's: elke tier is een arena met een eigen gebied, vijanden, boss en kaarten. Laden na boss-strength.js, voor quests-packs.js.
   Er is een ladder: arena n = tier n (S.tier, S.maxTier en S.best blijven dus wat ze waren). De volgende gaat open als de boss op de doelwave valt (D.tierNeed).
   AN.L = de gebieden op volgorde. Een nieuwe arena: het gebied in OP.A zetten en hier bijschrijven. Na de laatste beginnen ze opnieuw, zwaarder.
   Opslag: S.arx = tot en met deze arena open omdat Glacier en Volcano vroeger op level opengingen; S.arg = arena's waarvan het Arena Pack al gegeven is; S.arp = packs die klaarliggen.
   In een gevecht: r.ac = stand van de arena-kaarten. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,OP=LK.OP,BT=LK.BT,AN=LK.AN={},TAU=Math.PI*2;
/* voor de latere arena's: DIE = een vijand van die soort sterft, ANY = elke vijand, FX en KILL = kaarten per stap en per kill, MUL = kaarten die alle schade maal iets doen */
AN.DIE={};AN.ANY=[];AN.FX={};AN.KILL={};AN.MUL={};
AN.L=['grid','frost','volcano'];
const ROM=['','','II','III','IV','V','VI','VII','VIII','IX','X'];
AN.area=t=>AN.L[(t-1)%AN.L.length];
AN.name=t=>{const n=Math.floor((t-1)/AN.L.length)+1;return OP.A[AN.area(t)].n+(n>1?' '+(ROM[n]||n):'');};
AN.need=t=>D.tierNeed(t+1);
AN.top=()=>Math.max(G.S.maxTier,G.S.arx||0);
AN.open=t=>t>=1&&t<=AN.top();
AN.cards=t=>D.CARDS.filter(c=>c.ar===t);
/* de boss van een gebied staat ook op de doelwave van zijn arena (glacier.js, volcano.js) */
AN.gate=w=>{const r=G.run;return !!r&&!r.trial&&w%50!==0&&w===AN.need(r.tier);};

/* ---------- MOEILIJKHEID ---------- bovenop de gewone groei per tier: meer leven en hardere klappen vanaf arena 2, een sprong bij 11 */
AN.HARD={hp:.7,atk:.25,hpMax:7,atkMax:3.5,far:1.5};
AN.hard=t=>{const h=AN.HARD,n=Math.max(0,t-1),k=t>10?h.far:1;return {hp:Math.min(h.hpMax,1+h.hp*n)*k,atk:Math.min(h.atkMax,1+h.atk*n)*(t>10?1.2:1)};};
{const f=G.mods;G.mods=function(run,...a){const M=f(run,...a);if(run&&!run.trial&&run.tier>1&&!AN.flat){const h=AN.hard(run.tier);M.eHp*=h.hp;M.eAtk*=h.atk;}return M;};}

/* ---------- KEUZE ---------- het gebied hoort bij de arena en is geen losse keuze meer */
{const f=OP.pick;OP.pick=r=>{const o=f();if(!AN.free)o.a=AN.area(r&&r.tier||G.S.tier);return o;};}     /* AN.free: alleen in de tests */
{const f=OP.open;OP.open=(k,id)=>{if(k!=='a')return f(k,id);if(AN.free)return !!OP.A[id];if(id===OP.DEF.a)return true;for(let t=1;t<=AN.top();t++)if(AN.area(t)===id)return true;return false;};}
G.pickTier=t=>{const S=G.S;t=Math.floor(t);if(!AN.open(t))return false;S.tier=t;S.tp=t<S.maxTier?1:2;return true;};

/* ---------- DE POORT ---------- */
AN.win=t=>{const S=G.S;if(t<S.maxTier)return;while(S.maxTier<=t){S.maxTier++;AN.pay();G.emit('tier',S.maxTier);}G.checkGoals();G.recalc();};
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(r.trial)return;
  if(e.T.boss&&!e.evt&&(e.k==='boss'||e.k==='titan')){const w=e.aw||r.wave;if(w%10===0&&w>=AN.need(r.tier))AN.win(r.tier);}
  if(r.s&&r.s.M.xShatter)shatter(r,e);if(AN.DIE[e.k])AN.DIE[e.k](r,e);for(const f of AN.ANY)f(r,e);if(r.s&&!e.evt&&e.k!=='swarm')for(const k in AN.KILL)if(r.s.M[k])AN.KILL[k](r,st(r),r.s.M[k],e);};}

/* ---------- ARENA PACK ---------- een keer per arena: een nieuwe kaart van die arena en vier gewone, waarvan een Rare of beter */
AN.pay=(S=G.S)=>{if(!Array.isArray(S.arg))S.arg=[];if(!Array.isArray(S.arp))S.arp=[];for(let t=2;t<=S.maxTier;t++)if(AN.cards(t).length&&!S.arg.includes(t)){S.arg.push(t);S.arp.push(t);}};
{const f=G.fresh;G.fresh=()=>{const S=f();S.arx=0;S.arb=[];S.arg=[];S.arp=[];return S;};}
{const f=G.parse;G.parse=s=>{const S=f(s),o=JSON.parse(s);if(o.arx===undefined)S.arx=S.lv>=19?3:S.lv>=14||S.lv0>=21?2:0;AN.pay(S);return S;};}
AN.openPack=()=>{const S=G.S;if(!S.arp.length||!G.has('cards'))return null;const t=S.arp.shift(),W=[6,3,1.5,.5];let l=AN.cards(t).filter(c=>!S.cards[c.id]);if(!l.length)l=AN.cards(t).filter(c=>!G.cardMax(c));
  const out=[];if(l.length){let x=G.rnd()*l.reduce((n,c)=>n+W[c.r],0),k=l[0];for(const c of l){k=c;if((x-=W[c.r])<0)break;}
    const b=G.cardLv(k.id);S.cards[k.id]=(S.cards[k.id]||0)+1;const v=G.cardLv(k.id);out.push({id:k.id,r:k.r,nw:b===0,up:b>0&&v>b,l:v,c:S.cards[k.id]});if(b===0&&S.eq.length<G.cardSlots())S.eq.push(k.id);}
  const o=out.concat(G.draw(5-out.length,null,1));o.arena=t;G.recalc();return o;};
{const f=G.cardOpen;G.cardOpen=c=>c.ar?G.S.cards[c.id]>0||AN.open(c.ar):f(c);}

/* ---------- DE KAARTEN ---------- */
const K=AN.K={icicle:6,snap:15,shatter:[8,15],ember:[6,3],magma:[10,5,9],erupt:[20,8,.7]};
const hitD=s=>s.dmg*(1+s.critC*(s.critD-1)),power=s=>hitD(s)*Math.sqrt(Math.max(1,s.aspd));
const seen=(r,e)=>!e.dead&&!(e.gh>0)&&e.d<=r.s.range,near=r=>{let b=null;for(const e of r.e)if(seen(r,e)&&(!b||e.d<b.d))b=e;return b;};
const st=r=>r.ac||(r.ac={ic:2,sn:5,sh:0,em:0,mg:4,er:8,fx:[],pool:[],rock:[]});
AN.EFF={};
AN.x={st,near,seen,power,hitD};
const fx=AN.x.fx=(a,o)=>{if(G.fx&&a.fx.length<30)a.fx.push({t:0,...o});};
function shatter(r,e){const a=st(r);if(a.busy||e.k==='swarm'||++a.sh<K.shatter[0])return;a.sh=0;a.busy=1;fx(a,{k:'burst',x:e.x,y:e.y,l:.5});
  const d=power(r.s)*r.s.M.xShatter,q=K.shatter[1]**2;for(const o of r.e.slice())if(o!==e&&!o.dead&&(o.x-e.x)**2+(o.y-e.y)**2<q)G.hurt(r,o,d,'rail');a.busy=0;}
{const f=G.step;G.step=function(r,dt){f(r,dt);if(r.over||G.run!==r)return;for(const e of r.e)if(e.T.boss&&e.aw===undefined)e.aw=r.wave;
  const s=r.s,M=s.M;let any=M.xIcicle||M.xSnap||M.xShatter||M.xEmber||M.xMagma||M.xErupt;if(!any)for(const k in AN.EFF)if(M[k]){any=1;break;}if(!any){r.ac=null;return;}const a=st(r);
  if(M.xIcicle&&(a.ic-=dt)<=0){const e=near(r);if(e){a.ic=K.icicle;fx(a,{k:'icicle',x:e.x,y:e.y,l:.35});G.hurt(r,e,power(s)*M.xIcicle,'rail');}}
  if(M.xSnap&&(a.sn-=dt)<=0&&near(r)){a.sn=K.snap;fx(a,{k:'snap',l:.8});for(const e of r.e)if(seen(r,e)&&!e.T.heavy)e.snT=M.xSnap*(e.T.boss?.5:1);}
  if(M.xEmber){if(a.sc===undefined)a.sc=r.shots;if(r.shots-a.sc>=K.ember[0]){a.sc=r.shots;const e=near(r);if(e){e.emT=K.ember[1];e.emD=power(s)*M.xEmber/K.ember[1];fx(a,{k:'ember',x:e.x,y:e.y,l:.3});}}
    for(const e of r.e.slice())if(e.emT>0&&!e.dead){const q=Math.min(dt,e.emT);e.emT-=dt;G.hurt(r,e,e.emD*q,'dot');}}
  if(M.xMagma){if((a.mg-=dt)<=0){const e=near(r);if(e){a.mg=K.magma[0];const d=Math.max(12,e.d-e.sp*.5);a.pool.push({x:e.c*d,y:e.s*d,t:-.5});}}
    for(let i=a.pool.length-1;i>=0;i--){const p=a.pool[i];p.t+=dt;if(p.t>=K.magma[1]){a.pool.splice(i,1);continue;}if(p.t<0)continue;const d=hitD(s)*M.xMagma*dt;for(const e of r.e.slice())if(!e.dead&&!(e.gh>0)&&(e.x-p.x)**2+(e.y-p.y)**2<K.magma[2]**2)G.hurt(r,e,d,'dot');}}
  if(M.xErupt){if((a.er-=dt)<=0){const l=r.e.filter(e=>seen(r,e)).sort((p,q)=>q.hp-p.hp);if(l.length){a.er=K.erupt[0];const n=K.erupt[1];if(l.length>n)for(let i=0;i<n;i++){const j=i+Math.floor(G.rnd()*(l.length-i));[l[i],l[j]]=[l[j],l[i]];}for(let i=0;i<n;i++){const e=l[i%Math.min(n,l.length)];a.rock.push({e,x:e.x,y:e.y,t:-i*.09});}}}
    for(let i=a.rock.length-1;i>=0;i--){const p=a.rock[i];p.t+=dt;if(!p.e.dead){p.x=p.e.x;p.y=p.e.y;}if(p.t<K.erupt[2])continue;a.rock.splice(i,1);fx(a,{k:'land',x:p.x,y:p.y,l:.35});if(!p.e.dead)G.hurt(r,p.e,power(s)*M.xErupt,'rail');}}
  for(const k in AN.FX)if(M[k])AN.FX[k](r,a,M[k],dt,s);
};}
{const f=OP.mul;OP.mul=(r,e)=>{let m=f(r,e);if(e.sok)m*=e.sok;if(e.lnk>r.t)m*=AN.LINK;if(r.ac&&r.s)for(const k in AN.MUL)if(r.s.M[k])m*=AN.MUL[k](r,r.ac,r.s.M[k],e);return m;};}
AN.LINK=.6;
if(typeof module!=='undefined'&&module.exports)module.exports=AN;
})(typeof window!=='undefined'?window:globalThis);
