/* Pressure cooker episode. Drawing area: y 230-1290. Captions sit at y ~1410. */

/* ----- props for this episode ----- */
function cookerOut(lift=0){                       // outside view, base at 0,0, about 400 wide
  shape(rrect(150,-196,190,46,20),C.ink,{lw:0,off:0});                    // handle
  shape(rrect(-190,-150,60,34,14),C.ink,{lw:0,off:0});
  const b=new Path2D(); b.moveTo(-160,-210); b.lineTo(160,-210); b.lineTo(160,-40); b.quadraticCurveTo(160,0,120,0); b.lineTo(-120,0); b.quadraticCurveTo(-160,0,-160,-40); b.closePath();
  shape(b,C.steel); stroke([[-120,-170],[-120,-60]],{lw:14,color:C.white});
  const l=new Path2D(); l.moveTo(-172,-210); l.quadraticCurveTo(-150,-292,0,-296); l.quadraticCurveTo(150,-292,172,-210); l.closePath(); shape(l,C.steelDark);
  shape(rrect(-14,-326,28,34,4),C.steel,{off:0}); shape(rrect(-38,-392-lift,76,64,14),C.ink,{lw:0,off:0}); shape(rrect(-20,-412-lift,40,26,8),C.red,{off:0,lw:7});
}
function potOut(){ const b=new Path2D(); b.moveTo(-170,-230); b.lineTo(170,-230); b.lineTo(150,-36); b.quadraticCurveTo(146,0,110,0); b.lineTo(-110,0); b.quadraticCurveTo(-146,0,-150,-36); b.closePath();
  shape(b,C.steel); stroke([[-122,-186],[-112,-70]],{lw:14,color:C.white}); shape(rrect(-196,-252,392,34,16),C.steelDark); }
/* cut-open vessel: x centre, y base, inner width w, height h, water level 0..1 */
function cut(x,y,w,h,t,{level=.55,boil=0,water=C.water,rim=true}={}){
  const wy=y-h*level, wave=boil*9+2, p=new Path2D(); p.moveTo(x-w/2,wy);
  for(let i=0;i<=24;i++) p.lineTo(x-w/2+w*i/24, wy+Math.sin(i*.9+t*9)*wave+Math.sin(i*2.1-t*7)*wave*.6);
  p.lineTo(x+w/2,y-34); p.quadraticCurveTo(x+w/2,y,x+w/2-34,y); p.lineTo(x-w/2+34,y); p.quadraticCurveTo(x-w/2,y,x-w/2,y-34); p.closePath(); shape(p,water,{lw:6,off:0});
  if(boil>0) bubbles(x-w/2+14,wy,w-28,y-wy-14,t,{amount:boil,r:19,speed:.8+boil*.5});
  const v=new Path2D(), o=26; v.moveTo(x-w/2-(rim?46:0)-o,y-h); v.lineTo(x-w/2,y-h); v.lineTo(x-w/2,y-34); v.quadraticCurveTo(x-w/2,y,x-w/2+34,y); v.lineTo(x+w/2-34,y); v.quadraticCurveTo(x+w/2,y,x+w/2,y-34); v.lineTo(x+w/2,y-h); v.lineTo(x+w/2+(rim?46:0)+o,y-h);
  v.lineTo(x+w/2+(rim?46:0)+o,y-h+o); v.lineTo(x+w/2+o,y-h+o); v.lineTo(x+w/2+o,y-30); v.quadraticCurveTo(x+w/2+o,y+o,x+w/2-34,y+o); v.lineTo(x-w/2+34,y+o); v.quadraticCurveTo(x-w/2-o,y+o,x-w/2-o,y-30); v.lineTo(x-w/2-o,y-h+o); v.lineTo(x-w/2-(rim?46:0)-o,y-h+o); v.closePath();
  shape(v,C.steel,{lw:8,off:0}); return wy;
}
function lidCut(x,y,w,open=0){                    // y = rim height
  const l=new Path2D(); l.moveTo(x-w/2-60,y); l.quadraticCurveTo(x-w/2+20,y-118,x-18,y-124); l.lineTo(x-18,y-98); l.quadraticCurveTo(x-w/2+40,y-92,x-w/2-4,y); l.closePath(); shape(l,C.steelDark,{lw:8,off:0});
  const r=new Path2D(); r.moveTo(x+w/2+60,y); r.quadraticCurveTo(x+w/2-20,y-118,x+18,y-124); r.lineTo(x+18,y-98); r.quadraticCurveTo(x+w/2-40,y-92,x+w/2+4,y); r.closePath(); shape(r,C.steelDark,{lw:8,off:0});
  shape(rrect(x-24,y-160,48,66,6),C.steel,{lw:7,off:0}); shape(rrect(x-52,y-228-open,104,76,16),C.ink,{lw:0,off:0}); shape(rrect(x-26,y-252-open,52,32,8),C.mustard,{lw:7,off:0});
}
function bowl(x,y,w,soft,t){                      // soft 0 = hard grains, 1 = creamy daal
  if(soft>.5) steam(x,y-60,w*.6,220,t,{amount:(soft-.5)*1.2,r:30});
  const top=new Path2D(); top.ellipse(x,y,w/2,w*.17,0,0,Math.PI*2); shape(top,soft>.02?C.mustard:C.brown,{lw:8,off:0});
  ctx.save(); ctx.globalAlpha=1; ctx.clip(top); if(soft<=.98){ ctx.globalAlpha=1-soft; ctx.fillStyle=C.brown; ctx.fill(top); }
  ctx.globalAlpha=1; for(let i=0;i<34;i++){ const a=rnd(i,21)*6.28, r=Math.sqrt(rnd(i,22))*w*.46, gx=x+Math.cos(a)*r, gy=y+Math.sin(a)*r*.33, g=(1-soft*.85)*w*.052;
    ctx.save(); ctx.globalAlpha=1-soft*.6; const e=new Path2D(); e.ellipse(gx,gy,g*1.25,g*.8,rnd(i,23)*3,0,6.3); shape(e,C.mustard,{lw:4,off:0}); ctx.restore(); }
  ctx.restore();
  const b=new Path2D(); b.moveTo(x-w/2,y); b.quadraticCurveTo(x-w*.42,y+w*.42,x-w*.16,y+w*.44); b.lineTo(x+w*.16,y+w*.44); b.quadraticCurveTo(x+w*.42,y+w*.42,x+w/2,y); b.ellipse(x,y,w/2,w*.17,0,0,Math.PI); b.closePath(); shape(b,C.red,{off:6});
}
function mountains(shift=0){
  const m=(pts,col,snow)=>{ const p=path([[-80,1290],...pts,[1160,1290]]); shape(p,col,{lw:8,off:0}); snow.forEach(([x,y,s])=>{ shape(path([[x,y],[x+s*.55,y+s*.62],[x+s*.26,y+s*.5],[x+s*.05,y+s*.74],[x-s*.2,y+s*.5],[x-s*.52,y+s*.62]]),C.white,{lw:7,off:0}); }); };
  ctx.save(); ctx.translate(-shift*.4,0); m([[-80,760],[170,470],[420,760],[640,400],[930,760],[1160,560]],'#6E7FA3',[[170,470,190],[640,400,240]]); ctx.restore();
  ctx.save(); ctx.translate(-shift,0); m([[-80,980],[120,850],[330,960],[620,800],[900,960],[1160,860]],C.brown,[]); ctx.restore();
}
function flags(t,p){ const N=9; const pt=i=>{const u=i/N; return [lerp(-20,1100,u), 175+Math.sin(u*Math.PI)*95+Math.sin(t*3+i)*5];};
  const q=[]; for(let i=0;i<=N*p;i++)q.push(pt(i)); if(q.length>1)stroke(q,{lw:6});
  for(let i=0;i<N*p-1;i++){ const [x,y]=pt(i+.5), k=Math.sin(t*5+i)*10; shape(path([[x-36,y],[x+36,y],[x+34+k,y+84],[x-34+k,y+84]]),[C.night,C.white,C.red,C.leaf,C.mustard][i%5],{lw:6,off:0}); } }

/* ----- scenes ----- */
SCENES.race=s=>{
  bg(C.mustard); rays(540,900,C.red,{rot:s.t*.05,alpha:.28}); const t=s.T, base=1005, k=pop(s.t+.3,0,.3), c=s.word('h1','cooker'), three=s.word('h1','teen');
  [[265,'a'],[735,'b']].forEach(([x])=>{ burner(x,base+96,330); flame(x,base+98,70,t); });
  steam(265,base-250,250,360,t,{amount:.8,r:40});
  at(265,base,{s:k*.94},potOut); at(735+Math.sin(t*50)*(c>0?3:0),base,{s:k*.94*(c>0?1+.07*Math.exp(-c*4)*Math.sin(c*22):1)},()=>cookerOut(Math.max(0,Math.sin(t*16))*6));
  tag('KHULA BARTAN',265,base+215,48,{fill:C.white,s:pop(s.t+.25,0)}); tag('COOKER',735,base+215,46,{fill:C.white,s:pop(s.t+.25,0)});
  if(three>0){ at(735,420,{s:pop(three,0,.35),r:-.09},()=>{ shape(circle(0,0,178),C.red,{off:10,lw:11}); text('3×',4,-14,190,{color:C.white}); text('JALDI',4,100,58,{color:C.white}); }); }
  else { const q=s.on('h1'); text('=',505,base-120,170*Math.max(0,ease.back(span(q,.1,.4))),{color:C.ink}); }
};
SCENES.open=s=>{
  bg(C.teal); dots(C.white,{alpha:.1,dy:-s.t*20}); const t=s.T, hot=s.word('o1','100'), tez=s.word('o2','tez'), no=s.word('o2','nahi'), bh=s.word('o3','bhaap');
  const pow=1+1.0*ease.out(span(tez,0,.5)), boil=ease.io(span(hot,-.5,.5))*.75+.25*span(tez,0,.6), temp=lerp(28,100,ease.io(span(s.t,.1,s.t-hot+.05)));
  const vap=span(hot,0,.6)*.5+.5*span(bh,-.1,.5);
  steam(400,650,400,420,t,{amount:vap*1.25,r:58,speed:1+span(bh,0,.4)*.5});
  burner(400,1210,560); flame(400,1212,92,t,pow); cut(400,1040,480,370,t,{level:.62,boil});
  const kick=tez>0&&no<0?Math.sin(t*60)*4:0;
  thermometer(880,360,620,temp+(tez>0?Math.abs(Math.sin(t*11))*1.2:0),{min:0,max:140,shake:kick,marks:[{v:100,side:-1,color:C.mustard,size:78}]});
  if(no>-.3) at(880,300,{s:pop(no,-.3),r:.05},()=>{ shape(rrect(-150,-62,300,120,26),C.red,{off:8}); text('STOP',4,6,86,{color:C.white}); });
  if(bh>0) tag('BHAAP',400,360,82,{fill:C.white,s:pop(bh,0),r:-.05});
};
SCENES.seal=s=>{
  bg(C.red); rays(430,900,C.ink,{alpha:.1,rot:s.t*.03}); const t=s.T, lk=s.word('s1','lock'), dbl=s.word('s2','double'), f=ease.in(span(lk,-.32,.03)), hit=lk>0?Math.exp(-lk*7)*Math.sin(lk*50)*14:0;
  const rim=690, press=ease.io(span(s.on('s2'),0,s.on('s2')-dbl+.15));
  ctx.save(); ctx.translate(0,hit);
  burner(430,1210,600); flame(430,1212,84,t,1.2); 
  if(f<1) steam(430,rim-10,420,330,t,{amount:.8*(1-f),r:50});
  const wy=cut(430,1040,540,350,t,{level:.5,boil:lk>0?lerp(.8,.25,press):.8}); 
  if(lk>0) gas(165,rim-58,530,wy-rim+46,t,Math.round(lerp(8,34,press)),{r:19,speed:lerp(.7,1.5,press)});
  lidCut(430,lerp(rim-330,rim,f),540); ctx.restore();
  at(845,430,{s:pop(s.on('s2'),-.1)},()=>gauge(0,0,170,press+(press>.95?Math.sin(t*40)*.012:0)));
  if(dbl>0) tag('2× PRESSURE',430,320,74,{fill:C.mustard,s:pop(dbl,0),r:-.04});
};
SCENES.push=s=>{
  const t=s.T, bu=s.word('p1','bulbule'), no=s.word('p1','nahi'), deg=s.word('p2','120'); bg(C.night); 
  const surf=700; gas(0,240,1080,surf-250,t,46,{r:21,speed:.95,color:C.white});
  const p=new Path2D(); p.moveTo(-20,surf); for(let i=0;i<=30;i++)p.lineTo(i*38,surf+Math.sin(i*.8+t*4)*6); p.lineTo(1110,1940); p.lineTo(-20,1940); p.closePath(); shape(p,C.water,{off:0});
  const ht=ease.io(span(s.on('p2'),.1,s.on('p2')-deg+.2)); if(ht>0) for(const [c,top,k] of [[C.pink,830,0],[C.red,1040,2]]){ const y=lerp(1960,top,ht), q=new Path2D(); q.moveTo(-20,1960); for(let i=0;i<=30;i++)q.lineTo(i*38,y+Math.sin(i*.6+t*3+k)*26); q.lineTo(1120,1960); q.closePath(); shape(q,c,{lw:7,off:0}); }
  /* bubble tries to grow, gets squeezed */
  const g=ease.out(span(bu,-.25,.35)), q=ease.in(span(no,-.12,.1)), wob=Math.sin(t*26)*.05*(1-q);
  if(s.on('p2')<.2){ const R=175*g*(1-q)+(q>0?14*(1-span(no,.1,.4)):0);
    if(R>2) at(390,980,{},()=>{ ctx.scale(1+wob,1-wob); shape(circle(0,0,R),C.white,{alpha:.95}); if(R>90){ stroke([[-R*.5,-R*.3],[-R*.25,-R*.58]],{lw:14,color:C.sky}); } });
    const ap=span(bu,.15,.55); for(let i=0;i<4;i++){ const x=120+i*180, d=q*50+Math.sin(t*14+i)*8; arrow(x,540+d,x,690+d,ap,{color:C.mustard,lw:26}); }
    if(no>0) tag('BLOCKED',390,980,96,{fill:C.red,color:C.white,s:pop(no,0),r:-.07}); }
  const k=pop(s.on('p2'),0), temp=lerp(100,121,ease.io(span(s.on('p2'),.3,s.on('p2')-deg+.15)));
  if(k>0){ ctx.save(); ctx.translate(0,(1-Math.min(1,k))*300); thermometer(730,370,640,temp,{min:20,max:135,w:92,marks:[{v:100,side:-1,color:C.white,size:70},{v:120,side:-1,color:C.mustard,size:deg>0?118:76,alpha:deg>-.4?1:.0}]}); ctx.restore();
    for(let i=0;i<5;i++){ const y=((t*.5+i/5)%1); arrow(150+i%2*90,1240-y*420,150+i%2*90,1180-y*420,1,{color:C.white,lw:16}); } }
};
SCENES.result=s=>{
  bg(C.cream); dots(C.red,{alpha:.12}); const t=s.T, d=s.word('r1','20'), g=s.word('r1','gal'), tt=s.t, done=span(tt,.2,tt-g), full=done/3;
  tag('+20°',540,320,124,{fill:C.mustard,s:pop(d,-.05),r:-.04});
  bowl(285,690,370,full*.5,t); bowl(795,690,370*(1+(g>0?.08*Math.exp(-g*5):0)),ease.io(done),t);
  const bar=(y,label,p,L,col)=>{ text(label,90,y-58,48,{align:'left'}); shape(rrect(90,y-26,L,58,29),C.white,{off:0}); if(p>.02){ ctx.save(); ctx.clip(rrect(90,y-26,L,58,29)); ctx.fillStyle=col; ctx.fillRect(90,y-26,L*p,58); ctx.restore(); shape(rrect(90,y-26,L,58,29),null); } };
  bar(1050,'KHULA BARTAN  100°',full,870,C.water); bar(1200,'COOKER  120°',done,290,C.red);
  if(g>0) tag('READY!',560,1204,70,{fill:C.leaf,color:C.white,s:pop(g,0),r:-.03});
};
SCENES.whistle=s=>{
  const t=s.T, up=s.word('w2','uthta'), st=s.word('w2','bhaap'), ct=s.word('w2','control'), lim=s.word('w2','Limit'); bg(C.pink); rays(540,900,C.white,{alpha:.3,rot:-s.t*.04});
  const on=ease.out(span(up,0,.18))*(1-ease.io(span(ct,-.1,.25))), lift=on*(66+Math.sin(t*38)*16);
  const pr=lerp(.62,1,span(lim,0,.5))-.45*ease.io(span(st,.2,ct>0?1.4:1.6));
  /* steam jets */
  if(on>0) for(const d of [-1,1]) for(let i=0;i<16;i++){ const q=((t*1.7+rnd(i,31+d))%1); ctx.save(); ctx.globalAlpha=on*(1-q)*.95; shape(circle(540+d*(110+q*430),880-q*q*150+(rnd(i,33+d)-.5)*120*q-lift*.4,24+q*78),C.white,{lw:6,off:0}); ctx.restore(); }
  /* vent, lid, weight */
  shape(rrect(478,850,124,170,10),C.steel); 
  const l=new Path2D(); l.moveTo(-60,1340); l.quadraticCurveTo(120,1010,540,1000); l.quadraticCurveTo(960,1010,1140,1340); l.closePath(); shape(l,C.steelDark); shape(rrect(-60,1330,1200,700,0),C.steel,{off:0});
  for(let i=0;i<3;i++){ const q=((t*1.3+i/3)%1); arrow(540,1290-q*160,540,1230-q*160,1,{color:C.red,lw:30}); }
  at(540,880-lift,{s:pop(s.t+.28,0),r:on*Math.sin(t*44)*.05},()=>{ shape(rrect(-150,-270,300,280,34),C.ink,{lw:0,off:0}); shape(rrect(-150,-150,300,54,0),C.red,{off:0}); shape(rrect(-64,-350,128,90,20),C.steelDark); stroke([[-108,-236],[-108,-176]],{lw:16,color:C.white}); });
  if(s.word('w1','controller')>0&&s.on('w2')<0) tag('CONTROLLER',540,330,92,{fill:C.mustard,s:pop(s.word('w1','controller'),0),r:-.03});
  else if(s.on('w1')>.1&&s.on('w2')<0) text('?',830,470,300*pop(s.word('w1','seeti'),0),{color:C.red,outline:C.ink,olw:.09});
  if(s.on('w2')>-.05) at(850,390,{s:pop(s.on('w2'),.04)},()=>gauge(0,0,150,clamp(pr,0,1),{labels:['OK','MAX']}));
  if(ct>0) tag('SAFE',300,390,92,{fill:C.leaf,color:C.white,s:pop(ct,0),r:-.05});
};
SCENES.leh=s=>{
  const t=s.T, d=s.word('l1','88'), kam=s.word('l1','kam'), ka=s.word('l2','kachche'); bg(C.sky); mountains(s.t*7); flags(t,ease.out(span(s.word('l1','Leh'),-.2,.5)));
  shape(rrect(-20,1230,1130,760,0),C.leaf,{off:0}); if(s.on('l2')<0){
  steam(370,800,300,260,t,{amount:span(d,0,.5)*.9,r:44}); burner(370,1236,440); flame(370,1238,70,t); cut(370,1100,380,280,t,{level:.62,boil:ease.io(span(d,-.4,.3))});
  thermometer(880,520,500,lerp(20,88,ease.io(span(s.word('l1','toh'),-.2,s.word('l1','toh')-d+.05))),{min:0,max:120,marks:[{v:88,side:-1,color:C.red,size:112,alpha:d>-.05?1:0}]});
  if(kam>-.3&&d<-.05) tag('HAWA KA PRESSURE KAM',400,690,52,{fill:C.white,s:pop(kam,-.3)});
  } else { bowlRice(540,900,640,t); if(ka>0) tag('KACHCHE!',540,560,140,{fill:C.red,color:C.white,s:pop(ka,0),r:-.05}); }
  if(s.word('l1','Leh')>0&&s.on('l2')<0) tag('LEH · 3,500 m',400,500,84,{fill:C.mustard,s:pop(s.word('l1','Leh'),0)});
};
function bowlRice(x,y,w,t){ const top=new Path2D(); top.ellipse(x,y,w/2,w*.17,0,0,7); shape(top,C.steel,{off:0});
  for(let i=0;i<120;i++){ const a=rnd(i,41)*6.28,r=Math.sqrt(rnd(i,42)),gx=x+Math.cos(a)*r*w*.44,gy=y-(1-r*r)*w*.13+Math.sin(a)*r*w*.13,e=new Path2D(); e.ellipse(gx,gy,w*.034,w*.012,rnd(i,43)*3.1,0,6.3); shape(e,C.white,{lw:4,off:0}); }
  const b=new Path2D(); b.moveTo(x-w/2,y); b.quadraticCurveTo(x-w*.42,y+w*.4,x-w*.16,y+w*.42); b.lineTo(x+w*.16,y+w*.42); b.quadraticCurveTo(x+w*.42,y+w*.4,x+w/2,y); b.ellipse(x,y,w/2,w*.17,0,0,Math.PI); b.closePath(); shape(b,C.night,{off:6}); }
SCENES.end=s=>{
  bg(C.mustard); rays(540,860,C.red,{rot:s.T*.05,alpha:.28}); const t=s.T, sh=s.word('e1','shauk'), z=s.word('e1','zaroorat');
  ctx.save(); ctx.translate(0,60); mountains(0); ctx.restore(); shape(rrect(-20,1230,1130,760,0),C.leaf,{off:0}); burner(500,1216,480); flame(500,1218,70,t);
  steam(500,690,60,330,t,{amount:span(z,.1,.5),r:40,speed:1.4}); at(500,1130,{s:1.22*pop(s.t+.2,0)},()=>cookerOut(z>0?14+Math.sin(t*40)*6:0));
  if(sh>0&&z<0) at(540,400,{s:pop(sh,0)},()=>{ tag('SHAUK',0,0,120,{fill:C.white}); const x=span(s.word('e1','nahi'),-.05,.2); if(x>0) stroke([[-230,40],[lerp(-230,230,x),lerp(40,-40,x)]],{lw:24,color:C.red}); });
  if(z>0) tag('ZAROORAT',540,400,150,{fill:C.red,color:C.white,s:pop(z,0),r:-.04});
};
