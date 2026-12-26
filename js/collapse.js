/* VECTOR BASTION - de modus Collapse: een veld sluit zich langzaam om de toren. Laden na turrets-more.js. Alleen regels; beeld in collapse-draw.js.
   Elke vernietigde vijand duwt het terug, een hele wave samen net zoveel als het in een wave dichttrekt; bosses en een Core Burst duwen veel verder. Vijanden buiten de ring nemen minder schade.
   Ligt de ring om de toren zelf, dan kost dat steeds meer health tot je hem weer weg duwt. Loopt in speltijd. Stand: r.op.clp = 1 (rand van het bereik) tot 0 (toren). */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,OP=LK.OP,FL=LK.FL,CO=LK.CO={};
const K=CO.K={start:1,v:.045,push:1,boss:.35,titan:.6,burst:.3,out:.5,in:10,hurt:{every:1,min:.03,add:.012,max:.15}};      /* v = deel per seconde; push = wat een hele wave terugduwt, als deel van wat hij in een wave dichttrekt; out = schade buiten de ring; hurt = deel van het leven per tik */
OP.M.collapse={id:'collapse',n:'Collapse',lv:17,c:'#ff7a9c',i:'range',wk:LK.PC.K.week+1,d:'A field closes in on your tower. Every enemy you destroy pushes it back. Enemies outside it take half damage.',s:'Push it back',coin:1};
const on=CO.on=r=>!!(r&&r.op&&r.op.m==='collapse'&&!r.trial),T=D.WAVE_T+D.WAVE_CD;
CO.v=()=>K.v;
CO.R=r=>K.in+Math.max(0,r.op.clp)*(r.s.range-K.in);
const push=(r,n)=>{if(r.op.clp===undefined)return;r.op.clp=Math.min(1,Math.max(0,r.op.clp)+n);r.op.clk=1;};
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(!on(r)||r.over)return;if(e.T.boss){push(r,K[e.k]||K.boss);return;}const b=D.EN[e.k];if(!(e.T.cash>0)||e.k==='swarm'||e.evt||!b)return;push(r,Math.min(1,e.T.cash/(b.cash||1))*CO.v(r)*T*K.push/Math.max(6,r.tot||8));};}
{const f=FL.burst;FL.burst=r=>{const o=f(r);if(o&&on(r))push(r,K.burst);return o;};}
{const f=OP.mul;OP.mul=(r,e)=>f(r,e)*(on(r)&&r.op.clp!==undefined&&e.d-e.sz*.5>CO.R(r)?K.out:1);}
/* een tik schade: altijd voelbaar, maar begrensd, zoals een klap van een vijand */
const tick=r=>{const o=r.op,s=r.s,c=Math.min(K.hurt.max,K.hurt.min+K.hurt.add*(o.cln||0)),a=G.rnd()*Math.PI*2;o.cln=(o.cln||0)+1;r.eb.push({x:Math.cos(a)*5.5,y:Math.sin(a)*5.5,d:5.5,c:Math.cos(a),s:Math.sin(a),atk:(s.hp*c+s.defA)/Math.max(.02,1-s.defP),e:{dead:true,k:'field',T:{}},cap:c,wc:0});if(G.fx)G.fx('field',{});};
{const f=G.step;G.step=function(r,dt){
  if(!on(r)||r.over||G.run!==r){f(r,dt);return;}
  const o=r.op;if(o.clp===undefined)o.clp=K.start;f(r,dt);if(r.over)return;
  if(o.clk>0)o.clk=Math.max(0,o.clk-dt*3);if(r.wave<2)return;      /* de eerste wave staat hij stil */
  o.clp=Math.max(0,o.clp-CO.v(r)*dt);if(o.clp>0){o.clt=K.hurt.every*.5;if(o.clp>.1)o.cln=0;return;}
  o.clt=(o.clt||0)-dt;if(o.clt<=0){o.clt=K.hurt.every;tick(r);}
};}
{const f=OP.keep;OP.keep=r=>{const o=f(r);return on(r)&&r.op.clp!==undefined?{...o,clp:+r.op.clp.toFixed(3)}:o;};}
{const f=OP.back;OP.back=(r,x)=>{f(r,x);if(on(r)&&x.clp>=0)r.op.clp=Math.min(1,+x.clp);};}
if(typeof module!=='undefined'&&module.exports)module.exports=CO;
})(typeof window!=='undefined'?window:globalThis);
