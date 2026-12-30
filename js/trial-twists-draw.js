/* VECTOR BASTION - what the Challenge twists look like. Load after trial-twists.js. Looks only. */
(() => {
  const TAU=Math.PI*2,C=Math.cos,S=Math.sin,{G}=LK,TT=G.TT;
  const poly=(g,n,r,a,x,y)=>{g.beginPath();for(let i=0;i<n;i++){const q=a+i/n*TAU;g[i?'lineTo':'moveTo'](x+C(q)*r,y+S(q)*r);}g.closePath();};
  const line=(g,c,w,a)=>{g.globalAlpha=a*.18;g.strokeStyle=c;g.lineWidth=w*3.5;g.stroke();g.globalAlpha=a;g.lineWidth=w;g.stroke();};
  const seg=(g,x0,y0,x1,y1)=>{g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);};
  const f0=LKUI.drawBattle;
  LKUI.drawBattle=(view,r,time,dt,speed)=>{f0(view,r,time,dt,speed);
    const {g,w,h,d}=view,q=r&&r.tw;if(!w||!q||!r.trial||r.trial.pk||!r.s)return;
    const z=Math.min(w*.43,h*.43)/r.s.range,N=TT.N;
    g.save();g.setTransform(d,0,0,d,0,0);g.translate(w/2,h/2);g.lineJoin='miter';g.lineCap='butt';
    if(q.on.dark){const R=r.s.range*z,br=.04*S(time*.8),f=g.createRadialGradient(0,0,R*(.3+br),0,0,R);f.addColorStop(0,'rgba(3,4,10,0)');f.addColorStop(1,'rgba(2,3,8,.96)');g.fillStyle=f;g.fillRect(-w/2,-h/2,w,h);
      poly(g,6,R*(.5+br),time*.08,0,0);line(g,N.dark.c,1,.35);}
    if(q.ring>0){const R=q.ring*z;poly(g,12,R,time*.3,0,0);line(g,N.surge.c,2.5,.8);poly(g,12,R*1.06,-time*.3,0,0);line(g,N.surge.c,1,.35);}
    for(const e of r.e){if(e.dead)continue;const x=e.x*z,y=e.y*z,s=Math.max(5,e.sz*z);
      const p=e.tw_link;if(p&&!p.dead&&e.id<p.id){const px=p.x*z,py=p.y*z;seg(g,x,y,px,py);line(g,N.link.c,1.6,.75);
        const k=(time*1.4+e.id*.13)%1;for(const u of [k,1-k]){poly(g,4,3,0,x+(px-x)*u,y+(py-y)*u);g.fillStyle=N.link.c;g.globalAlpha=.9;g.fill();}}
      if(e.sh>0&&q.on.shield){poly(g,6,s*2.1,time*1.2+e.id,x,y);line(g,N.shield.c,1.8,.9);}
      if(e.tw_child){poly(g,3,s*1.9,-time*3+e.id,x,y);line(g,N.split.c,1.3,.85);}
      if(e.tw_rush){for(const o of [-.6,0,.6]){const ox=-e.s*s*o,oy=e.c*s*o;seg(g,x+ox+e.c*s,y+oy+e.s*s,x+ox+e.c*s*(3.6-Math.abs(o)*2),y+oy+e.s*s*(3.6-Math.abs(o)*2));line(g,N.surge.c,1.2,.75);}}
      const t=e.tw_of;if(t&&!t.dead){g.setLineDash([6,7]);g.lineDashOffset=-time*30;seg(g,x,y,t.x*z,t.y*z);line(g,N.twin.c,1.4,.55);g.setLineDash([]);poly(g,4,s*1.9,time,x,y);line(g,N.twin.c,1.6,.8);}
    }
    for(const b of r.eb)if(b.tw){const x=b.x*z,y=b.y*z;poly(g,3,6.5,Math.atan2(-b.s,-b.c),x,y);g.globalAlpha=.55;g.fillStyle=N.volley.c;g.fill();line(g,N.volley.c,1.4,1);seg(g,x,y,x+b.c*14,y+b.s*14);line(g,N.volley.c,1,.45);}
    const F=(q.final||[]).filter(e=>!e.dead);
    if(F.length){g.beginPath();F.forEach((e,i)=>g[i?'lineTo':'moveTo'](e.x*z,e.y*z));if(F.length>2)g.closePath();line(g,'#ffffff',1.2,.35+.2*S(time*4));
      for(const e of F){const s=Math.max(8,e.sz*z);poly(g,3,s*2.4,time*.9,e.x*z,e.y*z);line(g,'#ffffff',1.4,.8);poly(g,3,s*2.4,-time*.9+Math.PI/3,e.x*z,e.y*z);line(g,'#ffffff',1.4,.45);}}
    g.restore();g.globalAlpha=1;
  };
  /* in de lijst: welke trucs het volgende level heeft */
  LKUI.twistLine=(id,l)=>{const s=TT.SET[id];if(!s)return '';const n=TT.list(id,l).length,next=n<s.length?(l<1?2:4):0;
    return `<p class="note">${TT.list(id,l).map(k=>`<span style="color:${N(k).c}">\u25c6 ${N(k).n}</span>`).join(' &nbsp;')}${next?` &nbsp;<span style="opacity:.6">more at level ${next}</span>`:''}</p>`;};
  const N=k=>TT.N[k];
})();
