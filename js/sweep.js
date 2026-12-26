/* VECTOR BASTION - Core Burst Sweep: twee stralen draaien samen anderhalve keer rond de toren en raken alles waar ze langs gaan. Laden na special-waves-early.js. Alleen regels; beeld in sweep-draw.js.
   Open met 2 marks, dus de eerste keuze naast Nova. De schade groeit mee met Damage en Attack Speed. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,TAU=Math.PI*2,SW=LK.SW={};
const K=SW.K={n:2,turns:1.5,part:2};      /* part = seconden gewoon vuur per keer dat een straal langskomt */
OP.B.sweep={id:'sweep',n:'Sweep',marks:2,c:'#ff8ad8',i:'light',d:'Two beams circle your tower for 5 seconds and hit everything in range up to three times.',s:'Circling beams'};
/* hoek van straal i, of null als er geen loopt */
SW.at=(r,i,back=0)=>r.op&&r.op.b==='sweep'&&r.cbT>0&&r.cbD>0?-TAU/4+Math.max(0,1-(r.cbT+back)/r.cbD)*K.turns*TAU+i*TAU/K.n:null;
const wrap=a=>((a%TAU)+TAU)%TAU;
{const f=G.step;G.step=function(r,dt){const on=!r.trial&&!r.over&&r.op&&r.op.b==='sweep'&&r.cbT>0,a0=on?SW.at(r,0):0;f(r,dt);if(!on||r.over)return;
  const a1=r.cbT>0?SW.at(r,0):-TAU/4+K.turns*TAU,da=a1-a0;if(!(da>0))return;const s=r.s,d=s.dmg*s.aspd*(1+s.critC*(s.critD-1))*K.part*Math.max(1,r.cbD/5);
  for(const e of r.e.slice()){if(e.dead||e.gh>0||e.po>0||e.d>s.range)continue;for(let i=0;i<K.n;i++)if(wrap(e.a-a0-i*TAU/K.n)<Math.min(da,TAU)){G.hurt(r,e,d,'dot');if(G.fx&&G.run===r)G.fx('sweep',{x:e.x,y:e.y});break;}}};}
if(typeof module!=='undefined'&&module.exports)module.exports=SW;
})(typeof window!=='undefined'?window:globalThis);
