/* VECTOR BASTION - een boss of Titan die even stilstaat nadat zijn eigen aanval is mislukt: Clamp, Duelist en Mirror Image (e.wkT = seconden te gaan, e.wkD = hoe lang in totaal).
   Zolang hij stilstaat krijgt hij meer schade. Laden na rampart.js. Alleen regels; beeld in stun-draw.js. */
(function(root){
'use strict';
const LK=root.LK,BT=LK.BT,OP=LK.OP,{speed}=BT.api,K=BT.STUN={boss:1.6,titan:1.8};      /* maal schade */
const busy=e=>e.gh>0||e.sh>50||e.st===2||e.st===4||e.ti&&(e.ti.enter>0||e.ti.sh>0);
for(const k of ['boss','titan']){const f=BT[k];BT[k]=(r,e,dt,b)=>{if(e.wkT>0&&!busy(e)){e.wkT-=dt;speed(e,0);e.cd=Math.max(e.cd,.3);return;}f(r,e,dt,b);};}
{const f=OP.mul;OP.mul=(r,e)=>f(r,e)*(e.wkT>0?(e.ti?K.titan:K.boss):1);}
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
