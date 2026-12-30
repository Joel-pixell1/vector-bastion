/* VECTOR BASTION - Challenge twists: every Challenge level adds tricks you can see, a final stand and better rewards.
   Load last. Rules only. Levels already cleared and their bonuses stay; Pack Battles are not touched. */
(function(root){
'use strict';
const LK=root.LK,D=LK.D,G=LK.G,BT=LK.BT,AN=LK.AN,TAU=Math.PI*2;
const TT=G.TT={
  /* from: deel van de doelwave waarop de 1e, 2e, 3e en 4e truc losbreekt */
  from:[.08,.35,.62,.8],hard:.5,
  /* sterke toren: op de doelwave zijn de vijanden minstens zo sterk als op dit deel van je eigen record */
  rec:.7,recUp:.05,recMax:.9,capHp:1e7,capAtk:1e5,gems:30,gemsUp:10,packEach:3,
  N:{shield:{n:'Aegis',d:'Some enemies carry a shield.',c:'#6fdcff'},
     split:{n:'Fracture',d:'Destroyed enemies break into pieces.',c:'#ff6ec7'},
     surge:{n:'Overdrive',d:'A pulse sweeps in and enemies rush.',c:'#ffb454'},
     link:{n:'Tether',d:'Linked enemies repair each other.',c:'#6dffa0'},
     volley:{n:'Backlash',d:'Destroyed enemies fire shards back.',c:'#ff5d5d'},
     twin:{n:'Twins',d:'Every boss brings a twin.',c:'#b98cff'},
     dark:{n:'Eclipse',d:'Darkness closes in around your tower.',c:'#8ea4ff'}},
  SET:{b_glass:['volley','split','twin'],b_slow:['shield','split','link'],b_poor:['split','link','shield'],b_swift:['surge','split','volley'],
       b_nouw:['link','shield','surge'],b_noperk:['surge','link','twin'],b_boss:['twin','volley','shield'],b_nocard:['volley','surge','split'],
       b_dark:['dark','surge','volley'],b_all:['shield','surge','twin','link']}
};
const on=r=>!!(r&&r.trial&&!r.trial.pk&&TT.SET[r.trial.id]);
/* hoeveel trucs een level heeft: 1, dan 2, vanaf level 4 alles */
TT.list=(id,l)=>{const s=TT.SET[id]||[];return s.slice(0,l<1?1:l<3?2:s.length);};
TT.reward=l=>({gems:TT.gems+TT.gemsUp*l,pack:(l+1)%TT.packEach===0?1:0});
const has=(r,k)=>!!(r.tw&&r.tw.on[k]);
const boss2=(r,a,d,hp)=>{const e=BT.api.add(r,r.bt,'boss',a,d,1);if(e){e.bw=r.wave;e.hp=e.max=e.max*hp;e.atk*=.7;e.tw_seen=1;}return e;};

/* de wave-kracht van de arena telt voor de helft ook in een Challenge */
{const f=G.mods;G.mods=function(run,...a){const M=f(run,...a);if(on(run)){const h=AN.hard(run.tier);M.eHp*=Math.pow(h.hp,TT.hard);M.eAtk*=Math.pow(h.atk,TT.hard);}return M;};}

/* hoeveel sterker de vijanden op de doelwave worden, afgeleid van het beste record van de speler. Nooit zwakker dan gewoon. */
TT.boost=(trial,tier)=>{const S=G.S,fr=Math.min(TT.recMax,TT.rec+TT.recUp*trial.l),g=trial.goal,h=AN.hard(tier);let hp=0,atk=0;
  for(const t in S.best){const w=Math.floor((S.best[t]||0)*fr),n=+t;if(!w||!n)continue;const a=AN.hard(n);
    hp=Math.max(hp,D.waveHp(w)*D.tierHp(n)*a.hp);atk=Math.max(atk,D.waveAtk(w)*D.tierAtk(n)*a.atk);}
  return {hp:Math.max(1,Math.min(TT.capHp,hp/(D.waveHp(g)*D.tierHp(tier)*Math.pow(h.hp,TT.hard)))),atk:Math.max(1,Math.min(TT.capAtk,atk/(D.waveAtk(g)*D.tierAtk(tier)*Math.pow(h.atk,TT.hard))))};};
function before(r,dt){
  const w=r.tw||(r.tw={on:{},n:0,ring:0,st:4,lt:1,final:null}),l=r.trial.l,set=TT.list(r.trial.id,l);
  while(w.n<set.length&&r.wave>=Math.max(3,r.trial.goal*TT.from[w.n])){const k=set[w.n++],q=TT.N[k];w.on[k]=1;BT.api.note(q.n,q.d,q.c,1);}
  /* slotgevecht: de laatste wave blijft staan tot alle wachters weg zijn */
  if(!w.final&&r.wave>=r.trial.goal){
    const n=l<1?2:3,A=G.rnd()*TAU;w.final=[];
    for(let i=0;i<n;i++){const e=boss2(r,A+i*TAU/n,r.s.range*1.05,.55);if(e){e.tw_final=1;w.final.push(e);}}
    BT.api.note('Final Stand','Destroy them all to win.','#ffffff',1);
  }
  if(w.final&&w.final.some(e=>!e.dead))r.wt=Math.min(r.wt,D.WAVE_T*.9);
}
function after(r,dt){
  const w=r.tw,l=r.trial.l,E=r.e;if(!w)return;
  let ring=0;
  if(has(r,'surge')){
    if(w.ring>0){w.ring-=r.s.range*.75*dt;ring=w.ring;if(w.ring<=r.s.range*.15)w.ring=0;}
    else if((w.st-=dt)<=0){w.st=Math.max(6,10-l*.5);w.ring=r.s.range*1.2;}
  }
  /* elke nieuwe wave een keer opschalen, ook de baas die er al staat */
  let grow=null;
  if(w.wv!==r.wave){w.wv=r.wave;const b=w.boost||(w.boost=TT.boost(r.trial,r.tier)),p=Math.min(1,r.wave/r.trial.goal);grow={hp:Math.pow(b.hp,p),atk:Math.pow(b.atk,p)};r.eHp*=grow.hp;r.eAtk*=grow.atk;}
  for(const e of E){if(e.dead)continue;
    if(!e.tw_seen){e.tw_seen=1;if(grow){e.hp*=grow.hp;e.max*=grow.hp;e.atk*=grow.atk;}
      if(has(r,'shield')&&(e.T.boss||e.id%3===0)){e.sh=Math.max(e.sh,e.T.boss?20+6*l:4+l);}
      if(has(r,'twin')&&e.T.boss&&!e.tw_final&&e.k==='boss'){const t=boss2(r,e.a+Math.PI,e.d,.6);if(t){t.tw_of=e;if(has(r,'shield'))t.sh=20+6*l;}}
    }
    if(ring&&!e.tw_rush&&e.d>=ring&&!e.T.boss){e.tw_rush=2.2;e.tw_sp=e.sp;e.sp*=2.2+.1*Math.min(8,l);}
    else if(e.tw_rush){e.tw_rush-=dt;if(e.tw_rush<=0){e.tw_rush=0;e.sp=e.tw_sp;}}
    const p=e.tw_link;
    if(p){if(p.dead)e.tw_link=null;else{e.hp=Math.min(e.max,e.hp+e.max*(e.T.boss?.008:.03+.004*Math.min(8,l))*dt);}}
  }
  if(has(r,'link')&&(w.lt-=dt)<=0){w.lt=1.2;
    let n=0;for(const e of E)if(!e.dead&&e.tw_link)n++;
    const max=2*Math.min(7,2+l);
    for(const a of E){if(n>=max)break;if(a.dead||a.tw_link||a.d>r.s.range*1.1)continue;
      let b=null,bd=900;for(const o of E){if(o===a||o.dead||o.tw_link)continue;const q=(o.x-a.x)**2+(o.y-a.y)**2;if(q<bd){bd=q;b=o;}}
      if(b){a.tw_link=b;b.tw_link=a;n+=2;}}
  }
}
{const f=G.step;G.step=function(r,dt){if(!on(r)||r.over)return f(r,dt);before(r,dt);f(r,dt);if(!r.over&&G.run===r)after(r,dt);};}
{const f=G.onKill;G.onKill=(r,e,src)=>{if(f)f(r,e,src);if(!on(r)||r.over||!r.tw||e.T.boss||e.tw_child)return;
  const l=r.trial.l;
  if(has(r,'split')&&G.rnd()<Math.min(.6,.3+.05*l))for(const s of [-1,1]){
    const c=BT.api.add(r,r.bt,'basic',e.a+s*.08,Math.max(12,e.d+2),1);
    if(c){c.hp=c.max=e.max*.3;c.atk=e.atk*.5;c.sz=e.sz*.65;c.tw_child=1;c.tw_seen=1;c.x=c.c*c.d;c.y=c.s*c.d;}}
  if(has(r,'volley')&&r.eb.length<40&&G.rnd()<Math.min(.55,.25+.04*l))
    r.eb.push({x:e.x,y:e.y,d:e.d,c:e.c,s:e.s,atk:e.atk*.6,e,cap:.02,tw:1});
};}
/* de beloning bij winst */
{const f=G.endRun;G.endRun=function(win,silent){const r=G.run;
  if(win&&on(r)&&!r.over){const q=TT.reward(r.trial.l),S=G.S;S.gems+=q.gems;r.gems+=q.gems;if(q.pack){S.packs=(S.packs||0)+1;r.trialPack=1;}}
  return f(win,silent);};}
if(typeof module!=='undefined'&&module.exports)module.exports=TT;
})(typeof window!=='undefined'?window:globalThis);
