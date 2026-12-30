/* VECTOR BASTION - what a Reaction looks like. Load after impact-draw.js. Looks only. Plain lines and polygons, softer when it is busy. */
(() => {
  const TAU=Math.PI*2,C=Math.cos,S=Math.sin,{G,RX}=LK,list=[];let run=null;
  const LIFE={steam:.9,blast:1,conduct:.55,shatter:.7,impact:.55,rail:.45};
  RX.fx=f=>{if(!LKUI.drawReactions)return;f.t=0;f.l=f.l||LIFE[f.k];list.push(f);if(list.length>16)list.shift();};
  const poly=(g,n,r,a,x,y)=>{g.beginPath();for(let i=0;i<n;i++){const q=a+i/n*TAU;g[i?'lineTo':'moveTo'](x+C(q)*r,y+S(q)*r);}g.closePath();};
  const line=(g,c,w,a)=>{g.globalAlpha=a*.16;g.strokeStyle=c;g.lineWidth=w*3.5;g.stroke();g.globalAlpha=a;g.lineWidth=w;g.stroke();};
  const fill=(g,c,a)=>{g.globalAlpha=a;g.fillStyle=c;g.fill();};
  const rnd=(i,s)=>{const v=S(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v);};
  /* the enemy's own shape in ice blue: drawn apart, coloured in, then laid over it */
  let ice=null;
  const tint=(g,e,z,al)=>{const q=Math.max(7,e.sz*z),d=Math.min(2,devicePixelRatio||1),S=Math.ceil(q*4*d);if(!ice)ice=document.createElement('canvas');ice.width=ice.height=S;const o=ice.getContext('2d');
    LKUI.drawEnemy(o,e.k,S/2,S/2,q*d,e.face===undefined?Math.atan2(-e.y,-e.x):e.face,0,0);o.globalCompositeOperation='source-in';o.fillStyle='#9fe8ff';o.fillRect(0,0,S,S);
    g.globalAlpha=al;g.drawImage(ice,e.x*z-S/d/2,e.y*z-S/d/2,S/d,S/d);};
  const LOOK=LKUI.RXLOOK={
    /* two octagons that open, and small diamonds that drift outward */
    steam(g,f,k,z,a){const x=f.x*z,y=f.y*z,R=f.R*z,o=1-(1-k)**3;
      poly(g,8,R*o,.39,x,y);fill(g,'#dff6ff',.1*(1-k)*a);line(g,'#dff6ff',3.2,(1-k)*a);
      poly(g,8,R*o*.62,0,x,y);line(g,'#9fe8ff',2.2,(1-k)*a);
      if(f.lv>=3){poly(g,8,R*o*1.22,.39,x,y);line(g,'#ff8a3c',1,(1-k)*.7*a);}
      for(let i=0;i<8;i++){const q=i/8*TAU+rnd(i,3),d=R*(.25+o*(.7+rnd(i,7)*.4));poly(g,4,z*1.3*(1-k*.6),0,x+C(q)*d,y+S(q)*d);line(g,'#ffffff',1,(1-k)*.8*a);}},
    /* a green hexagon fills up, then breaks into orange and green triangles */
    blast(g,f,k,z,a){const x=f.x*z,y=f.y*z,R=f.R*z;
      if(k<.35){const q=k/.35;poly(g,6,R*(.4+.6*q),q*.5,x,y);fill(g,'#b4f03c',.2*a);line(g,'#b4f03c',3,a);poly(g,3,R*.45*q,-q*2,x,y);line(g,'#ff8a3c',2.6,a);return;}
      const q=(k-.35)/.65,o=1-(1-q)**2;poly(g,6,R*(1+.35*o),.5,x,y);line(g,'#b4f03c',3,(1-q)*a);
      for(let i=0;i<9;i++){const w=i/9*TAU+.2,d=R*(.2+o*(.9+rnd(i,2)*.3));poly(g,3,z*3*(1-q*.6),w+q*3,x+C(w)*d,y+S(w)*d);line(g,i%2?'#b4f03c':'#ff8a3c',2.2,(1-q)*a);}
      if(f.lv>=3){poly(g,6,R*o*.6,-.3,x,y);line(g,'#ff8a3c',1.4,(1-q)*a);}},
    /* a jagged line from enemy to enemy, with a diamond around each */
    conduct(g,f,k,z,a){const P=f.pts.map(p=>[p[0]*z,p[1]*z]),n=Math.min(P.length,1+Math.floor(k*3*P.length)),j=Math.floor(k*12);
      for(let s=0;s<(f.lv>=3?2:1);s++){g.beginPath();g.moveTo(P[0][0],P[0][1]);for(let i=1;i<n;i++){const [x0,y0]=P[i-1],[x1,y1]=P[i],L=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/L,ny=(x1-x0)/L;
        for(let m=1;m<4;m++){const o=(rnd(i*7+m,j+s*9)-.5)*z*5;g.lineTo(x0+(x1-x0)*m/4+nx*o,y0+(y1-y0)*m/4+ny*o);}g.lineTo(x1,y1);}
        line(g,s?'#9fe8ff':'#c79bff',s?1.6:3,(1-k*k)*a);}
      for(let i=0;i<n;i++){poly(g,4,z*(3.2+2*k),0,P[i][0],P[i][1]);line(g,'#9fe8ff',1.3,(1-k)*a);}},
    /* two triangles that turn against each other inside a thin ring */
    plasma(g,f,k,z,a){const x=f.x*z,y=f.y*z,R=f.R*z,t=f.t,out=Math.min(1,(1-k)*5)*a,grow=Math.min(1,t*6);
      poly(g,12,R*grow,t*.6,x,y);fill(g,'#c79bff',.07*out);line(g,'#c79bff',1.6,.8*out);
      poly(g,3,R*.62*grow,t*4,x,y);line(g,'#ff8a3c',2.4,out);poly(g,3,R*.62*grow,-t*4,x,y);line(g,'#c79bff',2.4,out);
      poly(g,4,R*.14*(1+.3*S(t*14)),0,x,y);fill(g,'#ffffff',.8*out);
      if(f.lv>=3){poly(g,6,R*1.18*grow,-t,x,y);line(g,'#ff8a3c',1,.6*out);}},
    /* a thin hexagon that stays around the brittle enemy, with cracks */
    brittle(g,f,k,z,a){const e=f.e;if(e.dead||!(e.rxb>0)){f.t=f.l;return;}const x=e.x*z,y=e.y*z,R=(e.sz*.9+2)*z;
      poly(g,6,R,.5,x,y);line(g,'#d8f6ff',1.6,.85*a);g.beginPath();for(let i=0;i<3;i++){const q=i/3*TAU+e.id;g.moveTo(x+C(q)*R*.3,y+S(q)*R*.3);g.lineTo(x+C(q+.25)*R,y+S(q+.25)*R);}line(g,'#b4f03c',1.2,.8*a);},
    /* the brittle shell breaks into sharp pieces */
    shatter(g,f,k,z,a){const x=f.x*z,y=f.y*z,R=f.R*z,o=1-(1-k)**3;
      poly(g,6,R*o,.5,x,y);line(g,'#d8f6ff',2.6,(1-k)*a);
      for(let i=0;i<10;i++){const q=i/10*TAU+rnd(i,4),d=R*(.2+o*(.8+rnd(i,6)*.6)),px=x+C(q)*d,py=y+S(q)*d;g.beginPath();g.moveTo(px+C(q)*z*3,py+S(q)*z*3);g.lineTo(px+C(q+2.5)*z*1.6,py+S(q+2.5)*z*1.6);g.lineTo(px+C(q-2.5)*z*1.6,py+S(q-2.5)*z*1.6);g.closePath();line(g,i%3?'#d8f6ff':'#b4f03c',1.6,(1-k)*a);}},
    /* small squares that spin above a stumbling enemy */
    nerve(g,f,k,z,a){const e=f.e;if(e.dead){f.t=f.l;return;}const x=e.x*z,y=e.y*z,R=(e.sz+2.5)*z,al=Math.min(1,(1-k)*4)*a;
      for(let i=0;i<3;i++){const q=f.t*7+i/3*TAU;poly(g,4,z*1.4,q,x+C(q)*R,y+S(q)*R*.6);line(g,i?'#c79bff':'#b4f03c',1.6,al);}},
    /* a burning diamond with a tail on its way */
    meteor(g,f,k,z,a){const x=(f.x+(f.tx-f.x)*k)*z,y=(f.y+(f.ty-f.y)*k)*z,q=Math.atan2(f.ty-f.y,f.tx-f.x),R=z*(f.lv>=3?4.2:3.2);
      g.beginPath();g.moveTo(f.x*z+(x-f.x*z)*.4,f.y*z+(y-f.y*z)*.4);g.lineTo(x,y);line(g,'#ff8a3c',3,.7*a);
      poly(g,4,R,q+f.t*14,x,y);fill(g,'#ff8a3c',.5*a);line(g,'#ffd166',2.2,a);poly(g,4,R*1.7,q,x,y);line(g,'#7d95ff',1.2,.7*a);},
    /* where something lands: a square and a diamond that open */
    impact(g,f,k,z,a){const x=f.x*z,y=f.y*z,R=f.R*z,o=1-(1-k)**3,c=f.col||'#ff8a3c';
      poly(g,4,R*o*1.15,0,x,y);line(g,c,2.6,(1-k)*a);poly(g,4,R*o*.8,.79,x,y);line(g,'#ffd166',1.8,(1-k)*a);},
    /* ice: the frozen enemy turns ice blue for a moment (the hexagons are only the icon in the collection) */
    wall(g,f,k,z,a){if(f.e){if(!f.e.dead)tint(g,f.e,z,.6*Math.min(1,f.t*9)*Math.min(1,(1-k)*2.5)*a);return;}const x=f.x*z,y=f.y*z,R=f.R*z,up=Math.min(1,f.t*7),al=Math.min(1,(1-k)*5)*a;
      poly(g,6,R*up,0,x,y);fill(g,'#9fe8ff',.14*al);line(g,'#9fe8ff',3,al);poly(g,6,R*.62*up,.52,x,y);line(g,'#d8f6ff',1.6,al);
      g.beginPath();for(let i=0;i<6;i+=2){const q=i/6*TAU;g.moveTo(x,y);g.lineTo(x+C(q)*R*up,y+S(q)*R*up);}line(g,'#d8f6ff',1,.6*al);
      if(f.lv>=3){poly(g,6,R*1.22*up,0,x,y);line(g,'#7d95ff',1,.5*al);}},
    /* threads between the infected, with a drop that travels along each */
    contagion(g,f,k,z,a){const L=f.list,h=L[0],al=Math.min(1,(1-k)*4)*a,up=Math.min(1,f.t*5);
      for(let i=1;i<L.length;i++){const o=L[i];if(o.dead)continue;const x0=h.x*z,y0=h.y*z,x1=o.x*z,y1=o.y*z;g.beginPath();g.moveTo(x0,y0);g.lineTo(x0+(x1-x0)*up,y0+(y1-y0)*up);line(g,'#b4f03c',1.4,.7*al);
        const p=(f.t*1.7+i*.23)%1;poly(g,4,z*1.3,0,x0+(x1-x0)*p,y0+(y1-y0)*p);fill(g,'#b4f03c',al);poly(g,3,(o.sz+1.6)*z,f.t*2,x1,y1);line(g,'#b4f03c',1.2,.7*al);}},
    /* a straight bolt from the tower to the edge */
    rail(g,f,k,z,a){const x=f.x*z,y=f.y*z,al=(1-k*k)*a,n=Math.hypot(x,y)||1,nx=-y/n*f.w*z,ny=x/n*f.w*z;
      g.beginPath();g.moveTo(0,0);g.lineTo(x,y);line(g,'#7d95ff',5*(1-k*.6),al);g.beginPath();g.moveTo(0,0);g.lineTo(x,y);line(g,'#ffffff',1.4,al);
      for(const m of [-1,1]){g.beginPath();g.moveTo(nx*m,ny*m);g.lineTo(x+nx*m,y+ny*m);line(g,'#c79bff',1,.6*al);}
      for(let i=1;i<6;i++){poly(g,4,z*(2+4*k),0,x*i/6,y*i/6);line(g,'#7d95ff',1.2,al);}}};
  LKUI.drawReactions=(view,r,dt)=>{
    if(run!==r){run=r;list.length=0;}const {g,w,h,d}=view;if(!w||r.trial||!G.has('react'))return;const z=Math.min(w*.43,h*.43)/r.s.range,sp=Math.min(3,G.S.set.speed||1),load=LKUI.calm?LKUI.calm.load:0,a=1-.4*load;
    g.save();g.setTransform(d,0,0,d,0,0);g.translate(w/2,h/2);g.lineJoin='round';
    /* a small diamond under an enemy for every effect it carries, so you see what can react */
    for(const e of r.e){if(e.dead)continue;let n=0;const marks=[];for(const k in RX.ELEM)if(e['rx_'+k]>r.t)marks[n++]=RX.ELEM[k].col;
      for(let i=0;i<n;i++){poly(g,4,z*1.05,0,e.x*z+(i-(n-1)/2)*z*2.6,(e.y+e.sz+1.8)*z);fill(g,marks[i],.85*a);}}
    /* effects on the same group of enemies: each one after the first is fainter */
    const seen=[];for(let i=list.length-1;i>=0;i--){const f=list[i];f.t+=dt*Math.sqrt(sp);const k=f.t/f.l;if(k>=1){list.splice(i,1);continue;}const o=f.e||(f.pts?{x:f.pts[0][0],y:f.pts[0][1]}:f.list?f.list[0]:f);let near=0;for(const q of seen)if(Math.hypot(q.x-o.x,q.y-o.y)<16)near++;seen.push(o);LOOK[f.k](g,f,k,z,f.k==='wall'?a:a/(1+.9*near));}
    g.restore();
  };
  /* ---------- the collection, a tab under Quests ---------- */
  const st=document.createElement('style');st.textContent=`.rxg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:8px 0 18px}.rxt{display:grid;justify-items:center;align-content:start;gap:5px;padding:10px 8px;border-radius:var(--r);box-shadow:inset 0 0 0 1px var(--line);text-align:center}.rxt canvas{width:84px;height:84px}.rxt b{font:600 15px/1.15 var(--cond);color:var(--ink)}.rxt.none b{color:#6a7286}.rxt em{font:500 13px/1.2 var(--cond);font-style:normal;color:#8c96ac}.rxt p{margin:0;font:400 13px/1.25 var(--cond);color:#8c96ac}.rxt i{display:flex;gap:5px;padding-top:2px}.rxt i s{width:7px;height:7px;transform:rotate(45deg);box-shadow:inset 0 0 0 1px #4a5368}.rxt i s.on{background:#9fe8ff;box-shadow:none}`;document.head.appendChild(st);
  /* where each effect comes from */
  const FROM={fire:'Inferno',cold:'Cryo Cannon, Stasis Rounds, Stasis Field, shock slow, Time Pulse',poison:'Venom, Toxic Zone',shock:'Tesla Coil, Arc Lightning, Spark',grip:'Magnetar, Ironwood, Singularity'};
  const el=k=>`<span style="color:${RX.ELEM[k].col}">${RX.ELEM[k].n}</span>`;
  /* the icon is the battle effect itself, held still */
  const still=id=>{const foe=(x,y)=>({x,y,d:1,sz:2,id:1,rxb:1e12}),R=13;
    return {steam:[{R,x:0,y:0},.3],blast:[{R,x:0,y:0},.55],conduct:[{pts:[[-12,8],[-3,-9],[6,5],[13,-7]]},.34],plasma:[{R,x:0,y:0},.3],brittle:[{e:{x:0,y:0,sz:10,id:2,rxb:1}},.2],
      shatter:[{R,x:0,y:0},.3],nerve:[{e:{x:0,y:2,sz:8}},.2],meteor:[{x:-22,y:14,tx:14,ty:-9},.75],wall:[{R,x:0,y:0},.3],contagion:[{list:[foe(0,0),foe(-12,-9),foe(12,-7),foe(2,13)]},.4],rail:[{x:24,y:-24,w:4},.2]}[id];};
  const icon=(c,id)=>{const d=Math.min(3,devicePixelRatio||1),w=c.clientWidth*d;if(!w)return;c.width=c.height=w;const g=c.getContext('2d'),[f,k]=still(id),z=w/36;g.save();g.translate(w/2,w/2);if(id==='rail')g.translate(-w*.32,w*.32);g.scale(d/2,d/2);
    const q={...f,t:k,l:1,lv:1};LOOK[id](g,q,k,z/(d/2),1);g.restore();g.globalAlpha=1;if(c.dataset.none){g.globalCompositeOperation='source-in';g.fillStyle='#2c3446';g.fillRect(0,0,w,w);g.globalCompositeOperation='source-over';}};
  const paint=()=>{for(const c of document.querySelectorAll('[data-rx]'))icon(c,c.dataset.rx);};
  LKUI.reactHTML=()=>{requestAnimationFrame(paint);const found=RX.LIST.filter(q=>RX.uses(q.id)).length;
    return `<p class="note">Two effects on the same enemy react. ${found} of ${RX.LIST.length} found. A Reaction grows stronger the more it happens.</p><div class="rxg">${RX.LIST.map(q=>{const n=RX.uses(q.id),lv=RX.level(q.id),next=RX.K.lv[lv];
      return `<div class="rxt${n?'':' none'}"><canvas data-rx="${q.id}"${n?'':' data-none="1"'}></canvas><b>${n?q.n:'Not found yet'}</b><em>${el(q.a)} + ${el(q.b)}</em>${n?`<p>${q.d}</p><i>${RX.K.lv.map((_,i)=>`<s${i<lv?' class="on"':''}></s>`).join('')}</i><p>${next?`${n} / ${next} to level ${lv+1}`:'Highest level'}</p>`:''}</div>`;}).join('')}</div><h2>Effects</h2>${Object.keys(FROM).map(k=>`<p class="note">${el(k)}: ${FROM[k]}</p>`).join('')}`;};

  {const f=LKUI.drawWeapons;LKUI.drawWeapons=(view,r,time,dt)=>{f(view,r,time,dt);LKUI.drawReactions(view,r,dt);};}
  G.listeners.push((t,o)=>{if(t!=='reaction')return;const q=o.q,e=RX.ELEM;LKUI.loud({i:'uw',t:o.first?`Reaction found: ${q.n}`:`${q.n} is level ${o.lv}`,s:`${e[q.a].n} and ${e[q.b].n}. ${q.d}`,say:[o.first?`Reaction: ${q.n}`:`${q.n} level ${o.lv}`]});});
})();
