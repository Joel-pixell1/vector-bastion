/* VECTOR BASTION - Charges: de speler legt zelf ladingen neer. Laden na rover.js. Alleen regels; beeld en besturing in charges-draw.js.
   Klik op een lege plek binnen het bereik: de toren schiet er een lading heen, die ontploft zodra een vijand hem raakt. Een kleine voorraad vult zichzelf aan, dus de plek telt en niet het aantal klikken.
   Wie niets neerlegt verliest niets. Vijf soorten, een vijfde keuze bij Operations (OP.C). Stand in r.ch = {n: voorraad, q: aanvullen 0..1, l: wat er ligt}. Opslag: snap.ch. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,OP=LK.OP,FL=LK.FL,CH=LK.CH={},{fx,free}=OP.x;
const K=CH.K={lv:5,max:[[5,2],[10,3],[20,4]],every:16,fly:.35,near:12,reach:1,lie:6,touch:2.2,boss:.6,mark:1.35,
  blast:{r:9,dmg:1.3},cryo:{r:10,dmg:.8,t:2.2},gravity:{r:16,dmg:.9,t:1.1,hit:8},marker:{r:12,dmg:.5,t:6},volt:{r:9,dmg:1.05,n:8,far:24,keep:.93}};
/* lie = zoveel tegelijk op het veld; every = echte seconden per lading; dmg = seconden vuur van de toren; r = straal; touch = hoe dichtbij een vijand moet komen; volt: n = zoveel vijanden, far = hooguit zo ver van de vorige, keep = schade die per sprong overblijft */
D.SYS.push({id:'charges',lv:K.lv,n:'Charges',i:'mine',d:'Tap an empty spot in battle to place an explosive charge there.'});D.SYSL.charges=K.lv;
const C=OP.C={
 blast:{n:'Blast',lv:K.lv,c:'#ffb86b',i:'mine',d:'Explodes when an enemy touches it and damages everything close by.',s:'Explosion'},
 volt:{n:'Volt',lv:7,c:'#fff27a',i:'bolt',d:'Lightning jumps from the enemy that touches it to seven more.',s:'Jumps between enemies'},
 cryo:{n:'Cryo',lv:12,c:'#9fe8ff',i:'moon',d:'Freezes the enemies around it for 2 seconds. Less damage than Blast.',s:'Freezes'},
 gravity:{n:'Gravity',lv:15,c:'#c79bff',i:'hole',d:'Pulls enemies together, then explodes in the middle.',s:'Pulls together'},
 marker:{n:'Marker',lv:19,c:'#8dffb8',i:'targets',d:'Enemies it hits take 35% more damage from everything for 6 seconds.',s:'More damage taken'}
};
for(const id in C)C[id].id=id;OP.SETS.c=C;OP.DEF.c='blast';
CH.on=r=>!!(r&&!r.trial&&!r.over&&G.S.lv>=K.lv&&!(r.op&&r.op.m==='rover'));
CH.max=()=>{let n=0;for(const [l,v] of K.max)if(G.S.lv>=l)n=v;return n;};
CH.kind=r=>C[(r&&r.op&&r.op.c)||'blast']||C.blast;
const st=CH.st=r=>r.ch||(r.ch={n:CH.max(),q:0,l:[]});
/* neerleggen op x,y; false = daar of nu niet */
CH.put=(r,x,y)=>{if(!CH.on(r))return false;const o=st(r),d=Math.hypot(x,y);if(o.n<1||o.l.length>=K.lie||d<K.near||d>r.s.range*K.reach||!isFinite(d))return false;for(const q of o.l)if(!q.g&&(q.x-x)**2+(q.y-y)**2<9)return false;
  o.n--;o.l.push({x,y,t:K.fly});fx({k:'chput',x,y});return true;};
const ok=e=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&!e.evt&&!e.late;
const fire=r=>{const s=r.s;return s.dmg*(1+s.critC*(s.critD-1))*s.aspd;};
/* Volt: van vijand naar vijand, steeds de dichtstbijzijnde die nog niet geraakt is */
const volt=(r,q,R,dmg)=>{const v=K.volt,l=[[q.x,q.y]],hit=new Set();let x=q.x,y=q.y,d=fire(r)*dmg;for(let i=0;i<v.n;i++){let b=null,bd=(i?v.far:R+3)**2;for(const e of r.e){if(!ok(e)||hit.has(e))continue;const w=(e.x-x)**2+(e.y-y)**2;if(w<bd){bd=w;b=e;}}if(!b)break;hit.add(b);x=b.x;y=b.y;l.push([x,y]);G.hurt(r,b,d*(b.T.boss?K.boss:1),'twr');d*=v.keep;if(r.over)break;}fx({k:'chvolt',l});};
const boom=(r,q,R,dmg,id)=>{if(id==='volt'){volt(r,q,R,dmg);if(CH.after&&!r.over)CH.after(r,q,R,dmg,id);return;}fx({k:'chboom',x:q.x,y:q.y,r:R,id});const d=fire(r)*dmg;for(const e of r.e.slice()){if(!ok(e))continue;const w=R+e.sz*.5;if((e.x-q.x)**2+(e.y-q.y)**2>w*w)continue;
  if(id==='cryo')LK.WP.lib.freeze(r,e,K.cryo.t);if(id==='marker')e.chM=r.t+K.marker.t;G.hurt(r,e,d*(e.T.boss?K.boss:1),'twr');if(r.over)return;}if(CH.after)CH.after(r,q,R,dmg,id);};      /* CH.after: field-perks.js */
CH.boom=boom;
{const f=G.step;G.step=function(r,dt){f(r,dt);if(!CH.on(r)||G.run!==r)return;const o=st(r),m=CH.max(),id=CH.kind(r).id,v=K[id];
  if(o.n<m){o.q+=dt/(K.every*FL.pace());if(o.q>=1){o.n++;o.q=o.n<m?o.q-1:0;}}
  for(let i=o.l.length-1;i>=0;i--){const q=o.l[i];if(q.t>0){q.t-=dt;continue;}
   if(q.g>0){q.g-=dt;for(const e of r.e){if(!ok(e)||e.T.heavy||e.T.boss||!free(e))continue;const X=q.x-e.x,Y=q.y-e.y,L=Math.hypot(X,Y);if(L>v.r||L<1.5)continue;const n=Math.min(L-1,26*dt),x=e.x+X/L*n,y=e.y+Y/L*n;e.d=Math.max(e.T.stop||8,Math.hypot(x,y));LK.BT.x.turn(e,Math.atan2(y,x));}
    if(q.g<=0){o.l.splice(i,1);boom(r,q,v.hit,v.dmg,id);if(r.over)return;}continue;}
   let h=false;for(const e of r.e)if(ok(e)&&(e.x-q.x)**2+(e.y-q.y)**2<(K.touch+e.sz*.6)**2){h=true;break;}
   if(!h)continue;if(v.hit){q.g=v.t;fx({k:'chpull',x:q.x,y:q.y,r:v.r,t:v.t});continue;}o.l.splice(i,1);boom(r,q,v.r,v.dmg,id);if(r.over)return;}
};}
{const f=OP.mul;OP.mul=(r,e)=>f(r,e)*(e.chM>r.t?K.mark:1);}
{const f=G.opens;G.opens=l=>{const o=f(l);for(const q of Object.values(C))if(q.lv===l&&l>K.lv)o.push({n:q.n+' charge',d:q.d+(l<OP.K.lv?' Choose it on the home screen, under Loadout.':''),i:q.i});if(l>K.lv&&K.max.some(m=>m[0]===l))o.push({n:'+1 charge',d:'You can hold one more charge in battle.',i:'mine'});return o;};}
{const f=G.snap;G.snap=r=>{const o=f(r);if(o.op&&r.op.c)o.op.c=r.op.c;if(r.ch)o.ch=[r.ch.n,+r.ch.q.toFixed(2),r.ch.l.map(q=>[+q.x.toFixed(1),+q.y.toFixed(1)])];return o;};}
{const f=G.resume;G.resume=o=>{const r=f(o),v=o.ch;if(!r)return r;if(r.op)r.op.c=C[(o.op||{}).c]?o.op.c:'blast';if(CH.on(r)&&Array.isArray(v)&&Number.isFinite(v[0]+v[1])){const m=CH.max();r.ch={n:Math.max(0,Math.min(m,Math.floor(v[0]))),q:Math.max(0,Math.min(1,v[1])),l:(Array.isArray(v[2])?v[2]:[]).slice(0,40).filter(p=>Array.isArray(p)&&Number.isFinite(p[0]+p[1])).map(p=>({x:p[0],y:p[1],t:0}))};}return r;};}
if(typeof module!=='undefined'&&module.exports)module.exports=CH;
})(typeof window!=='undefined'?window:globalThis);
