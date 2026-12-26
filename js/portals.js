/* VECTOR BASTION - portalen: een boss stapt uit zijn portaal op het veld. Laden na later-enemies.js. Alleen regels; tekenen staat in portals-draw.js. */
(function(root){
'use strict';
const LK=root.LK,BT=LK.BT,TAU=Math.PI*2,{speed,turn}=BT.x;
const PT=BT.PT={on:true,boss:1.5};       /* boss: seconden waarin hij uit zijn portaal stapt, onkwetsbaar */
BT.portal=(r,o)=>{const b=r.bt;b.po=b.po||[];if(b.po.length<12)b.po.push({t:0,...o,x:Math.cos(o.a)*o.d,y:Math.sin(o.a)*o.d});};
BT.portStep=(b,dt)=>{if(b.po)for(let i=b.po.length-1;i>=0;i--)if((b.po[i].t+=dt)>=b.po[i].l)b.po.splice(i,1);};
/* een boss stapt uit zijn portaal */
/* niet recht boven de toren: daar hangt zijn balk */
BT.bossIn=(r,e)=>{if(!PT.on||e.k!=='boss')return false;const K=BT.BK.on?BT.bossOf(e.bw||r.wave):null,up=Math.atan2(Math.sin(e.a+TAU/4),Math.cos(e.a+TAU/4));e.d=r.s.range*.92;turn(e,Math.abs(up)<.7?-TAU/4+(up<0?-.7:.7):e.a);if(K)e.tn=BT.bossName(e.bw||r.wave,r.tier,r.trial).n;e.po=PT.boss;e.gh=1;e.pv=e.sp;speed(e,0);BT.portal(r,{a:e.a,d:e.d,r:15,l:PT.boss+1.1,c:K?K.c:e.T.col,big:1});return true;};
BT.bossOut=(r,e,dt)=>{if(!(e.po>0))return false;e.po-=dt;if(e.po<=0){e.gh=0;speed(e,e.pv);BT.x.fx({k:'arrive',x:e.x,y:e.y,c:e.T.col});}return true;};
if(typeof module!=='undefined'&&module.exports)module.exports=PT;
})(typeof window!=='undefined'?window:globalThis);
