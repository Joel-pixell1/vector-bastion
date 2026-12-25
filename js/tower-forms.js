/* VECTOR BASTION - vormen: elke speciale toren heeft er twee, die opengaan met de marks van die toren zelf. Laden na boss-attacks.js. Alleen regels; beeld in tower-forms-draw.js.
   Vrij te wisselen per gevecht. Opslag: S.op.f = {toren: 0, 1 of 2}; het gevecht onthoudt zijn vorm in r.op.f. ALLE sterktes staan in OP.FM.
   Lancer 2 en Nexus 1 rekenen mee in towers.js zelf, omdat ze het vuur van de toren veranderen. */
(function(root){
'use strict';
const LK=root.LK,G=LK.G,OP=LK.OP,TW=OP.TW,{fx,adiff}=OP.x,TAU=Math.PI*2;
const K=OP.FM={marks:[3,6],
  vent:{every:4,at:.95,r:.6,part:.2},spool:{slow:2,more:.55},
  twin:{part:.55,apart:.5},heavy:{every:2.5,all:1.2,boss:1.7},
  quake:{sl:1.4},after:{t:.8,part:.45},
  six:{n:6,part:.8},link:{part:.16,w:2.4,every:.5},
  nova:{at:1,left:.4,part:2.2,r:.8,cd:6},undying:{hp:.25,need:.25,heal:.35,cd:45}};
OP.FORM={
 vulcan:[{n:'Venting',d:'At full speed it vents its heat every 4 seconds and burns everything nearby.'},{n:'Long Spool',d:'Takes twice as long to speed up, but ends up much faster.'}],
 lancer:[{n:'Twin Lance',d:'Every lance is followed by a second, weaker one in another direction.'},{n:'Siege Lance',d:'Fires less often, but each lance hits far harder, most of all against bosses.'}],
 citadel:[{n:'Tremor',d:'Every shockwave also slows the enemies it hits.'},{n:'Aftershock',d:'A second, weaker shockwave follows each one.'}],
 nexus:[{n:'Six Outposts',d:'Six outposts instead of four, each a little weaker.'},{n:'Laser Grid',d:'Beams connect the outposts and cut enemies that cross them.'}],
 reaver:[{n:'Harvest',d:'With enough added damage it explodes and uses up part of that damage.'},{n:'Undying',d:'Below 25% health it uses its added damage to repair itself. Once every 45 seconds.'}]
};
const st=()=>G.S.op.f&&typeof G.S.op.f==='object'?G.S.op.f:(G.S.op.f={});
OP.formOpen=(t,i)=>!i||!!OP.FORM[t]&&!!OP.FORM[t][i-1]&&OP.open('t',t)&&OP.marks('t',t)>=K.marks[i-1];
OP.form=t=>{const i=st()[t]|0;return OP.formOpen(t,i)?i:0;};
OP.setForm=(t,i)=>{if(!OP.formOpen(t,i))return false;st()[t]=i;return true;};
{const f=OP.pick;OP.pick=()=>{const o=f(),i=o.u?0:OP.form(o.t);return i?{...o,f:i}:o;};}
{const f=OP.title;OP.title=r=>{const s=f(r),o=r.op;return o&&o.f&&OP.FORM[o.t]&&!o.u?s.replace(OP.T[o.t].n,OP.T[o.t].n+' '+OP.FORM[o.t][o.f-1].n):s;};}
const dps=s=>s.dmg*(1+s.critC*(s.critD-1))*s.aspd,ok=(r,e)=>!e.dead&&!(e.gh>0)&&!(e.po>0)&&e.d<=r.s.range;
const all=(r,R,d,c,f)=>{let n=0;for(const e of r.e.slice())if(ok(r,e)&&e.d<=R){n++;G.hurt(r,e,d,'twr');if(f&&!e.dead)f(e);}if(n)fx({k:'form',r:R,c});return n;};
const STEP={
 vulcan1(r,dt){const o=r.op,c=K.vent;o.t3=Math.min(c.every,(o.t3||0)+dt);if(o.q<c.at||o.t3<c.every)return;if(all(r,r.s.range*c.r,dps(r.s)*c.every*c.part,'#ffb347'))o.t3=0;},
 vulcan2(r,dt,q0){const o=r.op,c=K.spool;if(o.q>q0)o.q=q0+(o.q-q0)/c.slow;r.fire+=dt*r.s.aspd*(r.rapid>0?4:1)*c.more*o.q*o.q;},
 /* de tweede lans kiest de richting met de meeste vijanden, weg van de eerste */
 lancer1(r,dt,q0,t0){const o=r.op,c=K.twin,w=TW.lancer.w;if(!(o.t2===0&&t0>0))return;const l=r.e.filter(e=>ok(r,e)&&e.k!=='swarm'&&Math.abs(adiff(e.a,o.a2))>c.apart).slice(0,40);let b=null,bn=0;for(const e of l){let n=e.T.boss?3:0;for(const q of l)if(q.x*e.c+q.y*e.s>0&&Math.abs(q.x*e.s-q.y*e.c)<w+q.sz*.5)n++;if(n>bn){bn=n;b=e;}}
  if(!b)return;const x=b.c,y=b.s,d=dps(r.s)*TW.lancer.every*TW.lancer.part*c.part;fx({k:'lance',a:b.a,r:r.s.range});for(const e of r.e.slice())if(ok(r,e)&&e.x*x+e.y*y>0&&Math.abs(e.x*y-e.y*x)<w+e.sz*.5)G.hurt(r,e,d,'twr');},
 citadel1(r,dt,q0,t0){if(r.op.t2===0&&t0>0)for(const e of r.e)if(ok(r,e)&&!e.T.boss)LK.WP.lib.slow(r,e,K.quake.sl);},
 citadel2(r,dt,q0,t0){const o=r.op,c=K.after;if(o.t2===0&&t0>0)o.t3=c.t;else if(o.t3>0){o.t3-=dt;if(o.t3<=0)all(r,r.s.range,dps(r.s)*TW.citadel.every*TW.citadel.part*c.part,'#6dffb0');}},
 nexus2(r,dt){const o=r.op,c=K.link;if(!o.ps||o.ps[0].x===undefined)return;const d=dps(r.s)*c.part*c.every;for(const e of r.e.slice()){if(!ok(r,e)||e.lkT>r.t)continue;
   for(let i=0;i<o.ps.length;i++){const p=o.ps[i],q=o.ps[(i+1)%o.ps.length],X=q.x-p.x,Y=q.y-p.y,L=X*X+Y*Y,u=Math.max(0,Math.min(1,((e.x-p.x)*X+(e.y-p.y)*Y)/L)),w=c.w+e.sz*.5;if((p.x+X*u-e.x)**2+(p.y+Y*u-e.y)**2<w*w){e.lkT=r.t+c.every;G.hurt(r,e,d,'twr');break;}}}},
 reaver1(r,dt){const o=r.op,c=K.nova;o.t3=Math.max(0,(o.t3||0)-dt);if(o.q>=c.at&&!(o.t3>0)&&all(r,r.s.range*c.r,dps(r.s)*c.part,'#ff5d73')){o.q*=c.left;o.t3=c.cd;}},
 reaver2(r,dt){const o=r.op,c=K.undying;o.t3=Math.max(0,(o.t3||0)-dt);if(r.hp<r.s.hp*c.hp&&o.q>=c.need&&!(o.t3>0)){r.hp=Math.min(r.s.hp,r.hp+r.s.hp*c.heal);r.inv=Math.max(r.inv||0,.8);o.q=0;o.t3=c.cd;fx({k:'form',r:16,c:'#ff5d73'});}}
};
for(const t in OP.FORM){const T=OP.T[t],f=T.step;T.step=(r,dt)=>{const o=r.op,q=o.q||0,t0=o.t2||0;f(r,dt);const s=o.f&&STEP[t+o.f];if(s&&!r.over)s(r,dt,q,t0);};}
/* gemeld als hij opengaat */
G.listeners.push((t,d)=>{if(t!=='mark'||d.k!=='t'||!OP.FORM[d.id])return;K.marks.forEach((m,i)=>{if(d.n>=m&&d.n-d.add<m)G.emit('form',{t:d.id,i:i+1});});});
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
