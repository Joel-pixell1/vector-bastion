/* VECTOR BASTION - Champions: een grote, losse tegenstander op wave 6 en 16, elk gevecht een andere van drie. Laden na turntable.js. Alleen regels; beeld in champions-draw.js.
   Het eerste half uur speelt zich vooral af onder wave 12 en daar was elk gevecht hetzelfde. Een Champion komt er als extra bij en betaalt goed in cash, dus hem snel verslaan loont. In je allereerste gevecht komt hij nog niet.
   Crusher: breekt in vieren. Racer: rijdt rondjes op de rand van het bereik en duikt dan op de toren. Strongbox: elke kwart die eraf gaat valt er cash uit. Stand: r.chw = laatste wave met een Champion. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,X=BT.x,TAU=Math.PI*2,{speed,turn}=X,{fx}=LK.OP.x;
const K=BT.CHP={waves:[6,16],at:5,sec:3.5,          /* at = seconden in de wave; sec = minstens zoveel seconden gewoon vuur, voor wie al sterk is */
  crush:{n:4,off:.34},race:{at:.86,laps:1.15,v:.62,dive:2.4},box:{step:4,pay:7}};
const N=K.N={
 crusher:{n:'Crusher',hp:9,atk:2.6,spd:4.6,size:4.6,col:'#ff8a5c',cash:16,d:'Breaks into four when you destroy it.'},
 racer:{n:'Racer',hp:6,atk:3,spd:11,size:3.8,col:'#6fe3ff',cash:24,d:'Laps around your range, then dives at the tower.'},
 strongbox:{n:'Strongbox',hp:11,atk:2,spd:4,size:4.4,col:'#ffd166',cash:6,d:'Drops cash with every quarter of its health you take.'}};
for(const k in N)D.EN[k]={sides:4,coin:5,no:1,nw:1,late:1,cap:.09,w:K.waves[0],...N[k]};
const IDS=Object.keys(N);
BT.champ=w=>{const i=K.waves.indexOf(w);if(i<0)return null;const l=LK.IN?IDS.filter(LK.IN.ok):IDS;return l.length?l[(BT.salt()+i)%l.length]:null;};
const kill=r=>D.EC*(1+r.wave*.06)*r.s.cash,pay=(r,n)=>{const c=kill(r)*n;r.cash+=c;return c;};
const send=(r,k)=>{const e=X.add(r,r.bt,k,G.rnd()*TAU,X.born(r),1);if(!e)return null;const s=r.s,m=s.dmg*s.aspd*(1+s.critC*(s.critD-1))*K.sec;e.hp=e.max=Math.max(e.max,m);e.bo=e.bt=e.elc=1;e.st=0;e.q=0;e.nq=K.box.step-1;return e;};
Object.assign(X.ACT,{
 crusher(){},
 racer(r,e,dt){const c=K.race,R=r.s.range*c.at;
  if(e.st===0){if(e.d>R)return;e.st=5;e.q=0;e.dir=G.rnd()<.5?-1:1;speed(e,0);e.d=R;turn(e,e.a);return;}
  if(e.st===5){const v=c.v*(e.sl>0?.6:1)*dt;e.d+=(R-e.d)*Math.min(1,dt*2);turn(e,e.a+e.dir*v);e.q+=v;if(e.q>=c.laps*TAU){e.st=3;speed(e,(e.w0!==undefined?e.w0:e.T.spd)*c.dive);X.fx({k:'dash',x:e.x,y:e.y,a:e.a});}}},
 strongbox(r,e){while(e.nq>0&&e.hp<=e.max*e.nq/K.box.step){e.nq--;fx({k:'chcash',x:e.x,y:e.y,v:pay(r,K.box.pay)});}}
});
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(r.over||!N[e.k])return;fx({k:'chdown',x:e.x,y:e.y,c:N[e.k].col});
  if(e.k==='strongbox')while(e.nq-->0)fx({k:'chcash',x:e.x,y:e.y,v:pay(r,K.box.pay)});
  if(e.k==='crusher')for(let i=0;i<K.crush.n;i++){const o=X.add(r,r.bt,'basic',e.a+(i-(K.crush.n-1)/2)*K.crush.off*20/Math.max(20,e.d),e.d+(i%2?3:0),1.5);if(!o)break;o.bo=o.bt=o.elc=1;}};}
{const f=G.step;G.step=function(r,dt){f(r,dt);if(r.over||r.trial||G.run!==r||r.chw===r.wave||!(G.S.st.runs>1))return;const k=BT.champ(r.wave);if(!k)return;
  if(r.wt<K.at&&r.phase!==1||r.sv&&r.sv.k)return;if(send(r,k))r.chw=r.wave;};}
{const f=G.snap;G.snap=r=>{const o=f(r);if(r.chw)o.chw=r.chw;return o;};}{const f=G.resume;G.resume=o=>{const r=f(o);if(r&&o.chw>0)r.chw=o.chw;return r;};}
K.send=send;
if(typeof module!=='undefined'&&module.exports)module.exports=K;
})(typeof window!=='undefined'?window:globalThis);
