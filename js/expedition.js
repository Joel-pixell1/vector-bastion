/* VECTOR BASTION - Expedition: een modus waarin je onderweg je route kiest. Laden na weekly.js. Alleen regels; het keuzevenster staat in expedition-ui.js.
   Een sector duurt tien waves en eindigt met de boss. In de tweede helft kies je uit twee volgende sectoren: een rustige, of een met een regel en een dubbele beloning.
   De beloning van een sector krijg je als hij af is; wat blijft, geldt tot het einde van dit gevecht. Niet gekozen = de rustige.
   Stand: r.op.v = {n: sector, u: regel, g: beloning, k: 1 of 2, b: {dmg, hp, coins} opgeteld, off: twee sectoren of 0, p: keuze, ok: zelf gekozen}. Gebieden verdienen hier geen marks: je loopt er halverwege binnen. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,EX=LK.EX={};
const K=EX.K={len:10,ask:6};
OP.M.voyage={id:'voyage',n:'Expedition',lv:24,c:'#7de3ff',i:'route',d:'Every ten waves you travel to another battlefield. You choose the route, its danger and its reward.',s:'Choose your route',coin:.8};
EX.RULE={
 calm:{n:'Quiet sector',mod:{}},
 dense:{n:'Enemies have 35% more health',mod:{eHp:1.35}},
 fierce:{n:'Enemies hit 50% harder',mod:{eAtk:1.5}},
 swift:{n:'Enemies move 25% faster',mod:{eSpd:1.25}}
};
/* t = tekst op de keuze bij 1x en 2x */
EX.GIFT={
 dmg:{t:k=>`+${10*k}% damage`,b:.1},hp:{t:k=>`+${12*k}% health`,b:.12},coins:{t:k=>`+${6*k}% coins`,b:.06},
 perk:{t:k=>k>1?'2 perks':'1 perk',f(r,k){r.perkQ+=k;}},
 heal:{t:k=>`Repairs ${35*k}%`,f(r,k){r.hp=Math.min(r.s.hp,r.hp+r.s.hp*.35*k);}}
};
const some=l=>l.splice(Math.floor(G.rnd()*l.length),1)[0],on=r=>!!(r&&r.op&&r.op.v&&!r.trial);
const fresh=()=>({n:1,u:'calm',g:'dmg',k:1,b:{dmg:0,hp:0,coins:0},off:0,p:0,ok:0});
/* uit een opslag: alleen wat klopt */
LK.WK.route=v=>{const o=fresh(),ok=q=>q&&OP.A[q.a]&&EX.RULE[q.u]&&EX.GIFT[q.g];o.n=Math.max(1,v.n|0);if(EX.RULE[v.u])o.u=v.u;if(EX.GIFT[v.g])o.g=v.g;o.k=v.k===2?2:1;for(const k in o.b)o.b[k]=Math.max(0,+(v.b||{})[k]||0);if(Array.isArray(v.off)&&v.off.length===2&&v.off.every(ok))o.off=v.off.map(q=>({a:q.a,u:q.u,g:q.g,k:q.k===2?2:1}));o.p=v.p===1?1:0;o.ok=v.ok?1:0;return o;};
{const f=G.mods;G.mods=function(run){const M=f(run),o=run&&run.op;if(o&&!run.trial&&o.m==='voyage'){const v=o.v||(o.v=fresh());for(const k in v.b)M[k]*=1+v.b[k];const m=EX.RULE[v.u].mod;for(const k in m)M[k]*=m[k];}return M;};}
OP.routeSig=r=>on(r)?[r.op.a,r.op.v.off?1:0,r.op.v.ok,r.op.v.n].join():'';
OP.route=(r,i)=>{if(!on(r)||!r.op.v.off||!r.op.v.off[i])return false;r.op.v.p=i;r.op.v.ok=1;return true;};
/* twee andere gebieden, twee verschillende beloningen */
function offer(r){const a=Object.keys(OP.A).filter(k=>k!==r.op.a),g=Object.keys(EX.GIFT),u=Object.keys(EX.RULE).slice(1),v=r.op.v;v.off=[{a:some(a),u:'calm',g:some(g),k:1},{a:some(a),u:some(u),g:some(g),k:2}];v.p=0;G.emit('route',r);}
function travel(r){const v=r.op.v,q=EX.GIFT[v.g],n=(v.off||[])[v.p];if(q.b)v.b[v.g]=+(v.b[v.g]+q.b*v.k).toFixed(3);else q.f(r,v.k);const got=q.t(v.k);
  if(!n){offer(r);return travel2(r,v,r.op.v.off[0],got);}travel2(r,v,n,got);}
function travel2(r,v,n,got){v.n++;v.u=n.u;v.g=n.g;v.k=n.k;v.off=0;v.p=v.ok=0;OP.enter(r,n.a);G.emit('sector',{n:v.n,a:n.a,got});}
{const f=G.step;G.step=function(r,dt){f(r,dt);if(!on(r)||r.over)return;const v=r.op.v,s=Math.floor((r.wave-1)/K.len)+1;
  if(v.s0===undefined)v.s0=s-v.n;
  if(s-v.s0>v.n)travel(r);else if(!v.off&&(r.wave-1)%K.len>=K.ask-1)offer(r);};}
if(typeof module!=='undefined'&&module.exports)module.exports=EX;
})(typeof window!=='undefined'?window:globalThis);
