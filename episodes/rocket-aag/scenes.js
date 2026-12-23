/* Rocket episode: how an engine burns where there is no air. Drawing area: y 230-1290, x 60-1020. */

const NAVY='#141B3C', LOXC='#7FD3F0', FUELC='#F2873A', SMOKE='#B9B4C7';
const mix=(a,b,p)=>{ const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)), A=h(a),B=h(b); return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],clamp(p))).toString(16).padStart(2,'0')).join(''); };

/* ----- props for this episode ----- */
/* stars; vx, vy = drift in px per second */
function stars(t,{n=90,vx=0,vy=0,alpha=1}={}){ ctx.save(); ctx.fillStyle=C.white; for(let i=0;i<n;i++){ const d=.35+rnd(i,201)*.9, x=(((rnd(i,202)*1400+vx*t*d)%1400)+1400)%1400-160, y=(((rnd(i,203)*2400+vy*t*d)%2400)+2400)%2400-60; ctx.globalAlpha=alpha*(.45+.5*Math.abs(Math.sin(t*2.2+i*1.7))); ctx.beginPath(); ctx.arc(x,y,3+rnd(i,204)*5*d,0,7); ctx.fill(); } ctx.restore(); }
/* an oxygen molecule: two joined atoms */
function o2(x,y,r,rot=0,a=1){ if(r<1||a<=0)return; ctx.save(); ctx.globalAlpha*=a; ctx.translate(x,y); ctx.rotate(rot); for(const d of [-1,1]) shape(circle(d*r*.72,0,r),LOXC,{lw:Math.max(3,r*.17),off:0}); ctx.fillStyle=LOXC; ctx.fillRect(-r*.3,-r*.5,r*.6,r); for(const d of [-1,1]){ ctx.save(); ctx.translate(d*r*.78,0); ctx.rotate(-rot); text('O',0,r*.1,r*1.15); ctx.restore(); } ctx.restore(); }
/* single tall flame, base at x,y */
function blaze(x,y,h,t,{w=.5}={}){ if(h<4)return; for(const [col,k] of [[C.red,1],[C.mustard,.68],[C.white,.36]]){ const H1=h*k*(1+.05*Math.sin(t*15+k*5)), b=h*w*k*.62, sw=Math.sin(t*8+k)*h*.05, p=new Path2D(); p.moveTo(x-b*.55,y); p.bezierCurveTo(x-b*1.35,y-H1*.3,x-b*.55+sw*.4,y-H1*.62,x+sw,y-H1); p.bezierCurveTo(x+b*.5+sw*.4,y-H1*.62,x+b*1.35,y-H1*.3,x+b*.55,y); p.quadraticCurveTo(x,y+b*.32,x-b*.55,y); p.closePath(); k===1?shape(p,col,{lw:Math.max(5,h*.026),off:0}):(ctx.fillStyle=col,ctx.fill(p)); } }
/* clay lamp, flame power 0..1 */
function diya(x,y,t,pw){ const b=new Path2D(); b.moveTo(x-235,y); b.quadraticCurveTo(x-215,y+150,x-70,y+168); b.lineTo(x+70,y+168); b.quadraticCurveTo(x+190,y+150,x+275,y-14); b.lineTo(x+215,y); b.closePath(); shape(b,'#C9643A',{off:7});
  const o=new Path2D(); o.ellipse(x-4,y,232,46,0,0,7); shape(o,'#8E3F22',{off:0}); const q=new Path2D(); q.ellipse(x-4,y+7,186,28,0,0,7); shape(q,C.mustard,{lw:6,off:0}); for(let i=-3;i<=3;i++) shape(circle(x+i*58,y+92-Math.abs(i)*5,13),C.white,{lw:5,off:0});
  stroke([[x+60,y+8],[x+150,y-6],[x+214,y-34]],{lw:18,color:C.ink}); stroke([[x+60,y+8],[x+150,y-6],[x+208,y-30]],{lw:8,color:C.white}); if(pw>.02) blaze(x+214,y-30,330*pw,t,{w:.5}); }
/* exhaust: long flame spreading sideways, because nothing outside squeezes it */
function plume(w,len,t,spread=1){ for(const [col,k] of [[C.red,1],[C.mustard,.72],[C.white,.4]]){ const L=len*k*(1+.05*Math.sin(t*31+k*7)), e=w*(.5+spread*1.1*k), p=new Path2D(); p.moveTo(-w*.5*(.5+.5*k),0); p.bezierCurveTo(-w*.6-e*.5,L*.3,-e*1.05,L*.62,-e*.62+Math.sin(t*24)*w*.06,L*.86); for(let i=0;i<=6;i++){ const u=i/6; p.lineTo(lerp(-e*.62,e*.62,u),L*(.86+.14*Math.sin(u*Math.PI)+(i%2?.09:-.02)*(1+.6*Math.sin(t*19+i*2)))); } p.bezierCurveTo(e*1.05,L*.62,w*.6+e*.5,L*.3,w*.5*(.5+.5*k),0); p.closePath(); k===1?shape(p,col,{lw:8,off:0}):(ctx.fillStyle=col,ctx.fill(p)); } }
function hull(){ const p=new Path2D(); p.moveTo(0,-330); p.bezierCurveTo(74,-262,96,-170,96,-80); p.lineTo(96,168); p.quadraticCurveTo(96,200,62,200); p.lineTo(-62,200); p.quadraticCurveTo(-96,200,-96,168); p.lineTo(-96,-80); p.bezierCurveTo(-96,-170,-74,-262,0,-330); p.closePath(); return p; }
/* rocket pointing up, centre at 0,0. xray 0..1 opens the side and shows the two tanks */
function rocket(t,{power=1,xray=0,spread=1,glow=0,turn=0}={}){
  if(power>0) at(0,240,{},()=>plume(112,300*power,t,spread));
  shape(path([[-42,196],[42,196],[66,250],[-66,250]]),C.steelDark,{off:0});
  for(const d of [-1,1]){ const f=new Path2D(); f.moveTo(d*92,30); f.quadraticCurveTo(d*178,110,d*182,244); f.lineTo(d*92,188); f.closePath(); shape(f,C.teal,{off:0}); }
  const h=hull(); shape(h,C.white,{off:0,lw:0}); ctx.save(); ctx.clip(h); ctx.fillStyle=C.teal; ctx.fillRect(-120,-340,240,150); ctx.fillStyle=C.mustard; ctx.fillRect(-120,-190,240,22); ctx.fillRect(-120,150,240,18); ctx.globalAlpha=.16; ctx.fillStyle=C.ink; ctx.fillRect(48,-340,70,560); ctx.restore();
  if(xray<1){ ctx.save(); ctx.globalAlpha*=1-xray; shape(circle(0,-96,44),C.steel,{lw:8,off:0}); shape(circle(0,-96,28),LOXC,{lw:6,off:0}); shape(rrect(-13,-20,26,132,13),C.teal,{lw:6,off:0}); ctx.restore(); }
  if(xray>0){ ctx.save(); ctx.globalAlpha*=xray; shape(rrect(-78,-156,156,300,26),'#33406F',{lw:7,off:0}); const wob=Math.sin(t*5)*4;
    shape(rrect(-62,-142,124,146,30),C.white,{lw:6,off:0}); ctx.save(); ctx.clip(rrect(-62,-142,124,146,30)); ctx.fillStyle=mix(LOXC,'#FFFFFF',glow*(.35+.35*Math.sin(t*14))); ctx.fillRect(-70,-112+wob,140,130); ctx.restore(); shape(rrect(-62,-142,124,146,30),null,{lw:7});
    shape(rrect(-62,16,124,116,28),C.white,{lw:6,off:0}); ctx.save(); ctx.clip(rrect(-62,16,124,116,28)); ctx.fillStyle=FUELC; ctx.fillRect(-70,40-wob,140,110); ctx.restore(); shape(rrect(-62,16,124,116,28),null,{lw:7});
    at(0,-60,{r:turn},()=>{ text('O',-14,4,58); text('2',20,20,36); }); at(0,80,{r:turn},()=>text('FUEL',0,4,38)); ctx.restore(); }
  shape(h,null,{lw:10}); stroke([[-66,-60],[-66,90]],{lw:10,color:C.white,alpha:.9*(1-xray)}); }
/* jet flying to the right, centre at 0,0; on 0..1 = engine running */
function plane(t,{on=1}={}){
  shape(path([[-300,-26],[-384,-176],[-316,-176],[-196,-40]]),C.red,{off:0}); shape(path([[-290,14],[-392,60],[-330,64],[-196,34]]),C.steelDark,{off:0});
  const b=new Path2D(); b.moveTo(-326,-16); b.quadraticCurveTo(-200,-76,60,-78); b.lineTo(190,-78); b.bezierCurveTo(300,-74,356,-22,360,8); b.bezierCurveTo(340,52,250,66,150,66); b.lineTo(-60,66); b.quadraticCurveTo(-230,52,-326,-16); b.closePath(); shape(b,C.white,{off:6}); ctx.save(); ctx.clip(b); ctx.fillStyle=C.red; ctx.fillRect(-340,18,720,16); ctx.restore(); shape(b,null);
  for(let i=0;i<7;i++) shape(rrect(-170+i*54,-46,26,34,10),LOXC,{lw:5,off:0}); shape(path([[252,-50],[296,-34],[312,-10],[250,-10]]),LOXC,{lw:6,off:0});
  shape(path([[60,34],[-100,170],[-168,170],[-70,34]]),C.steel,{off:0});
  shape(rrect(-92,92,206,96,40),C.steelDark,{off:0}); const e=new Path2D(); e.ellipse(112,140,20,50,0,0,7); shape(e,C.ink,{lw:7,off:0}); for(let i=0;i<4;i++){ const a=t*22*on+i*Math.PI/2; stroke([[112,140],[112+Math.cos(a)*15,140+Math.sin(a)*42]],{lw:6,color:C.steel}); }
  if(on>.05) at(-96,140,{r:Math.PI/2},()=>plume(52,150*on,t,.15)); }
/* big propellant tank, cut open. x = centre, y = top */
function tank(x,y,w,h,col,level,t,name,{lw=10}={}){ const o=()=>rrect(x-w/2,y,w,h,w*.34); shape(rrect(x-w*.17,y-w*.13,w*.34,w*.2,w*.05),C.steelDark,{lw:lw*.8,off:0}); shape(o(),'#D3DBE2',{off:8,lw:0}); ctx.save(); ctx.clip(o()); const ly=y+h-(h-34)*level; ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x-w/2-20,y+h+20); for(let i=0;i<=16;i++)ctx.lineTo(x-w/2-20+i*(w+40)/16,ly+Math.sin(i*.9+t*5)*8); ctx.lineTo(x+w/2+20,y+h+20); ctx.closePath(); ctx.fill(); ctx.lineWidth=7; ctx.strokeStyle=C.ink; ctx.stroke();
  if(level>.15) bubbles(x-w/2+20,ly,w-40,y+h-ly-20,t,{amount:.45,r:13,speed:.6}); for(const k of [.3,.86]){ ctx.fillStyle=C.steelDark; ctx.globalAlpha=.75; ctx.fillRect(x-w/2,y+h*k,w,h*.03); ctx.globalAlpha=1; } ctx.restore(); shape(o(),null,{lw}); stroke([[x-w*.36,y+h*.2],[x-w*.36,y+h*.56]],{lw:14,color:C.white,alpha:.8}); if(name) tag(name,x,y+h*.6,w*.2,{fill:C.white}); }
function snow(x,y,r,rot=0,color=C.white){ for(let i=0;i<3;i++){ const a=rot+i*Math.PI/3, c=Math.cos(a), s=Math.sin(a); stroke([[x-c*r,y-s*r],[x+c*r,y+s*r]],{lw:r*.42}); } for(let i=0;i<3;i++){ const a=rot+i*Math.PI/3, c=Math.cos(a), s=Math.sin(a); stroke([[x-c*r,y-s*r],[x+c*r,y+s*r]],{lw:r*.2,color}); for(const d of [-1,1]) for(const b of [-1,1]){ const px=x+c*r*.62*d,py=y+s*r*.62*d,a2=a+(d<0?Math.PI:0)+b*.8; stroke([[px,py],[px+Math.cos(a2)*r*.32,py+Math.sin(a2)*r*.32]],{lw:r*.16,color}); } } }
function strike(x,y,r,p){ if(p<=0)return; const a=ease.out(p); for(const [lw,c] of [[34,C.ink],[20,C.red]]) stroke([[x-r,y+r*.42],[lerp(x-r,x+r,a),lerp(y+r*.42,y-r*.42,a)]],{lw,color:c}); }

/* ----- scenes ----- */
SCENES.diya=s=>{
  const t=s.T, ha=s.word('h1','hawa'), bu=s.word('h1','bujh'), sp=s.word('h1','space'), ro=s.word('h1','rocket'), aa=s.word('h1','aag'), wipe=ease.io(span(sp,-.32,.12));
  if(wipe<1){ bg('#6B2A4A'); rays(700,820,C.mustard,{alpha:.26*(1-span(bu,-.1,.5)),rot:s.t*.06}); shape(rrect(-140,1160,1380,1500,0),'#3F1730',{off:0});
    const pw=1-ease.io(span(bu,-.3,.45)); diya(480,985,t,pw*pop(s.t+.3,0));
    /* the air leaves, then the flame dies */
    for(let i=0;i<26;i++){ const a=rnd(i,211)*6.28, r=260+rnd(i,212)*300, go=ease.in(span(ha,.05+rnd(i,213)*.25,.65+rnd(i,213)*.25)), x=600+Math.cos(a)*r*(1+go*2.4)+Math.sin(t*2+i)*14, y=690+Math.sin(a)*r*.72*(1+go*2.4)+Math.cos(t*2.3+i)*14; if(go<1&&y<1130) shape(circle(x,y,17),C.sky,{lw:5,off:0,alpha:1-go}); }
    if(bu>.1) for(let i=0;i<7;i++){ const q=((t*.8+i/7)%1); shape(circle(694+Math.sin(q*7+i)*28,940-q*420,16+q*34),SMOKE,{lw:5,off:0,alpha:(1-q)*span(bu,.1,.4)}); }
    if(ha>-.1) at(540,370,{s:pop(ha,-.1),r:-.04},()=>{ tag('HAWA',0,0,128,{fill:C.sky}); strike(0,0,215,span(ha,.2,.45)); }); }
  if(wipe>0){ ctx.save(); ctx.clip(circle(540,800,wipe*1900)); bg(NAVY); rays(540,820,'#3B4DA0',{alpha:.3,rot:s.t*.05}); stars(t,{vy:330}); const pw=ease.back(span(ro,-.12,.25));
    at(540+Math.sin(t*37)*3,760+(1-ease.out(span(sp,-.2,.4)))*700,{s:1.12,r:.16+Math.sin(t*2)*.02},()=>rocket(t,{power:pw*1.12,spread:1}));
    if(aa>-.05) tag('AAG KAISE?',510,325,128,{fill:C.mustard,s:pop(aa,-.05),r:-.05}); ctx.restore(); if(wipe<1) shape(circle(540,800,wipe*1900),null,{lw:16}); }
};
SCENES.oxygen=s=>{
  const t=s.T, hw=s.word('g1','hawa'), no=s.word('g1','nahi'), ox=s.word('g1','oxygen'), wa=s.word('b1','wahan'), nx=s.word('b1','nahi'), sp=ease.io(span(wa,-.25,.2)); bg('#2F8F5B'); rays(540,960,C.mustard,{alpha:.22,rot:s.t*.05});
  const fed=ease.out(span(ox,.1,.7)), h=lerp(300,520,fed);
  if(sp<1){ shape(rrect(-140,1180,1380,1500,0),'#1C5C3A',{off:0}); shape(rrect(330,1130,420,60,20),C.brown,{off:0}); blaze(540,1140,h,t,{w:.55});
    if(hw>-.1) at(275,400,{s:pop(hw,-.1),r:-.05},()=>{ tag('HAWA',0,0,104,{fill:C.sky}); strike(0,0,190,span(no,-.02,.22)); });
    if(ox>-.1){ tag('OXYGEN',770,400,96,{fill:LOXC,s:pop(ox,-.05),r:.04}); for(let i=0;i<14;i++){ const q=((t*.95+i/14)%1), e=ease.in(q), side=i%2?1:-1, x0=540+side*(330+rnd(i,221)*170), y0=560+rnd(i,222)*330; o2(lerp(x0,540,e),lerp(y0,1010,e),32*(1-.6*e)*span(ox,0,.3),t*1.5+i,1-span(q,.88,1)); } } }
  if(sp>0){ ctx.save(); ctx.clip(rrect(-140,lerp(-1300,-400,sp),1380,lerp(0,2900,sp),0)); bg('#232B63'); stars(t,{vx:-40});
    for(let i=0;i<15;i++){ const x=130+rnd(i,223)*820, y=470+rnd(i,224)*720, p=span(nx,-.55+rnd(i,225)*.35,-.35+rnd(i,225)*.35); if(p<1) o2(x+Math.sin(t*2+i)*18,y,34*(1+p*.7),t+i,1-p); else { const b=span(nx,-.35+rnd(i,225)*.35,-.05+rnd(i,225)*.35); if(b<1) for(let k=0;k<6;k++){ const a=k*1.05, r=40+b*46; stroke([[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a)*(r+20),y+Math.sin(a)*(r+20)]],{lw:8,color:LOXC,alpha:1-b}); } } }
    if(nx>-.1) at(540,800,{s:pop(nx,-.1),r:-.04},()=>{ tag('0',0,-70,330,{fill:C.red,color:C.white}); tag('OXYGEN',0,215,104,{fill:C.white}); }); else tag('SPACE',540,350,110,{fill:C.white,s:pop(wa,0),r:.03}); ctx.restore(); }
};
SCENES.saath=s=>{
  const t=s.T, ro=s.word('g2','rocket'), ap=s.word('g2','apni'), sa=s.word('g2','saath'); bg('#4A2C82'); rays(540,800,C.pink,{alpha:.12,rot:-s.t*.05}); stars(t,{vy:420,n:70});
  const up=ease.out(span(s.t,-.1,.6)), x=ease.io(span(ap,-.15,.3)), z=lerp(1.05,1.5,x);
  at(540+Math.sin(t*39)*2.5,lerp(1500,lerp(800,840,x),up),{s:z,r:Math.sin(t*2.4)*.025},()=>rocket(t,{power:.8,xray:x,spread:.8,glow:sa>0?1:0}));
  /* oxygen goes into its own tank */
  if(ap>-.1) for(let i=0;i<12;i++){ const p=ease.io(span(ap,-.1+i*.06,.5+i*.06)), side=i%2?1:-1; if(p<1) o2(lerp(540+side*560,540,p),lerp(330+rnd(i,231)*420,745,p)-Math.sin(p*Math.PI)*110,40*(1-.45*p),t*2+i,1-span(p,.9,1)); }
  if(sa>-.05) tag('SAATH!',540,300,140,{fill:C.mustard,s:pop(sa,-.05)*(1+.05*Math.exp(-sa*4)*Math.sin(sa*30)),r:-.04});
};
SCENES.tanks=s=>{
  const t=s.T, fu=s.word('g3','fuel'), ox=s.word('g3','oxygen'), th=s.word('g3','thandi'), li=s.word('g3','liquid'), b2=s.on('b2'), aa=s.word('b2','aag'); bg('#F4B942'); dots(C.red,{alpha:.14,dx:s.t*20});
  /* pipes to the engine, off the bottom */
  for(const [x,c,l] of [[285,FUELC,span(fu,.2,.8)],[770,LOXC,span(ox,.2,.8)]]){ shape(rrect(x-38,1060,76,1400,0),C.steel,{off:0}); if(l>0){ ctx.fillStyle=c; ctx.fillRect(x-20,1066,40,1400*l); } }
  const sh=th>0&&th<.9?Math.sin(t*58)*5*(1-th/.9):0;
  at(0,0,{},()=>{ tank(285,430,350,660,FUELC,.82*ease.io(span(fu,-.2,.5)),t,fu>-.05?'FUEL':null); });
  at(sh,0,{},()=>{ tank(770,430,350,660,LOXC,.82*ease.io(span(ox,-.2,.5)),t+3,ox>-.05?'OXYGEN':null); });
  /* frost: ice crust and falling cold fog */
  const fr=ease.out(span(th,-.1,.6)); if(fr>0){ const p=new Path2D(); p.moveTo(588,1030); for(let i=0;i<=8;i++){ const x=588+i*45.5; p.lineTo(x,1030+(i%2?92:26)*fr*(.8+.4*rnd(i,241))+20); } p.lineTo(952,1030); p.quadraticCurveTo(770,1060,588,1030); p.closePath(); shape(p,'#EAFAFF',{lw:7,off:0,alpha:fr}); for(let i=0;i<9;i++){ const a=i*.7+.2; at(770+Math.cos(a)*(205+rnd(i,242)*20),740+Math.sin(a)*355,{s:pop(th,i*.05)},()=>snow(0,0,38,t*.8+i)); } }
  if(th>.05&&b2<-.02) tag('−183°',770,360,138,{fill:C.night,color:C.white,s:pop(th,.05),r:.04});
  if(li>0&&b2<-.02) tag('LIQUID',770,585,82,{fill:C.white,s:pop(li,0),r:-.05});
  if(b2>=-.02){ tag('−183°',770,360,138,{fill:C.night,color:C.white,r:.04}); if(aa>-.12) at(528,900,{s:pop(aa,-.12)},()=>{ shape(circle(0,-60,235),C.red,{off:10,lw:12}); blaze(0,90,300,t,{w:.56}); text('?',6,-10,240,{color:C.ink,outline:C.white,olw:.16}); }); }
};
/* engine sliced open: chamber, throat, bell */
function engineWall(d){ const m=[[150,392],[150,610],[62,730],[118,830],[210,960],[284,1110]], o=[[330,1110],[252,950],[160,816],[108,730],[196,618],[196,392]]; return path([...m,...o].map(([x,y])=>[540+d*x,y])); }
function engineHole(){ return path([[390,392],[390,610],[478,730],[422,830],[330,960],[256,1110],[824,1110],[750,960],[658,830],[602,730],[690,610],[690,392]]); }
SCENES.engine=s=>{
  const t=s.T, du=s.word('g4','dono'), mi=s.word('g4','milte'), fire=s.word('g4','aag'), te=s.word('g4','teen'), on=fire>0; bg(on?'#8C1D2F':'#3C2148'); if(on) rays(540,640,C.mustard,{alpha:.3,rot:s.t*.25,n:22}); else dots(C.pink,{alpha:.12,dy:s.t*20});
  const shk=on?(3+10*Math.exp(-fire*3)):0; ctx.save(); ctx.translate(Math.sin(t*71)*shk,Math.cos(t*83)*shk);
  if(on){ const L=ease.out(span(fire,0,.3)); at(540,1096,{},()=>plume(540,1500*L,t,.35)); }
  shape(engineHole(),on?C.red:'#241430',{lw:0,off:0});
  ctx.save(); ctx.clip(engineHole());
  if(!on){ const n=Math.round(46*span(mi,-.35,.5)); for(let i=0;i<n;i++){ const life=.9, q=((t+rnd(i,251)*life)/life)%1, side=i%2?1:-1, x=540+side*lerp(118,8,ease.out(q))+Math.sin(t*9+i*2)*34, y=420+q*330; shape(circle(x,y,15+rnd(i,252)*9),i%2?LOXC:FUELC,{lw:4,off:0}); } }
  else { ctx.fillStyle=C.mustard; ctx.beginPath(); ctx.ellipse(540,560,138+Math.sin(t*40)*6,200,0,0,7); ctx.fill(); ctx.fillStyle=C.white; ctx.beginPath(); ctx.ellipse(540,540,92+Math.sin(t*47)*7,142,0,0,7); ctx.fill(); ctx.fillStyle=C.mustard; ctx.beginPath(); ctx.moveTo(498,700); ctx.lineTo(582,700); ctx.lineTo(720,1130); ctx.lineTo(360,1130); ctx.closePath(); ctx.fill(); ctx.fillStyle=C.white; ctx.beginPath(); ctx.moveTo(516,700); ctx.lineTo(564,700); ctx.lineTo(632,1130); ctx.lineTo(448,1130); ctx.closePath(); ctx.fill();
    for(let i=0;i<22;i++){ const q=((t*2.6+rnd(i,253))%1); ctx.globalAlpha=.8; ctx.fillStyle=i%2?C.red:C.white; ctx.beginPath(); ctx.arc(540+(rnd(i,254)-.5)*lerp(110,430,q),720+q*390,9+rnd(i,255)*9,0,7); ctx.fill(); ctx.globalAlpha=1; } }
  ctx.restore();
  for(const d of [-1,1]) shape(engineWall(d),C.steel,{lw:10,off:0}); shape(rrect(330,336,420,70,16),C.steelDark,{off:0});
  /* feed pipes */
  const fl=span(du,-.25,.3); for(const [d,c,n] of [[-1,FUELC,'FUEL'],[1,LOXC,'OXYGEN']]){ const pts=[[540+d*760,470],[540+d*330,470],[540+d*330,290],[540+d*110,290],[540+d*110,345]]; stroke(pts,{lw:84}); stroke(pts,{lw:62,color:C.white}); const L=1500; ctx.save(); ctx.lineDashOffset=0; stroke(pts,{lw:44,color:c,dash:[Math.max(1,fl*L),L*2]}); ctx.restore(); if(fl>=1) stroke(pts,{lw:12,color:C.white,dash:[22,74],alpha:.8});
    tag(n,540+d*330,590,62,{fill:C.white,s:pop(s.t,.05+(d>0?.08:0))}); }
  ctx.restore();
  if(on&&fire<.16){ ctx.save(); ctx.globalAlpha=1-fire/.16; bg(C.white); ctx.restore(); }
  if(te>-.02) tag('3,000°+',540,985,170,{fill:C.white,color:C.red,s:pop(te,-.02)*(1+.03*Math.sin(t*20)),r:-.05});
};
SCENES.taraazu=s=>{
  const t=s.T, tw=s.word('g5','Twist'), fu=s.word('g5','fuel'), zy=s.word('g5','zyada'), ox=s.word('g5','oxygen'); bg('#BFE3E0'); rays(540,520,C.white,{alpha:.5,rot:s.t*.04});
  shape(rrect(-140,1215,1380,1400,0),'#5FA8A2',{off:0});
  /* tilt: level, then fuel side down, then oxygen lands and wins */
  const a=.0-.13*ease.back(span(fu,.12,.6))+.40*ease.back(span(ox,.02,.5))+Math.sin(t*3)*.008, px=540, py=500, B=315;
  shape(path([[420,1220],[500,1130],[524,520],[556,520],[580,1130],[660,1220]]),C.brown,{off:6});
  const ends=[-1,1].map(d=>[px+d*B*Math.cos(a),py+d*B*Math.sin(a)]);
  stroke(ends,{lw:44}); stroke(ends,{lw:24,color:C.mustard}); shape(circle(px,py,40),C.red,{off:0});
  ends.forEach(([x,y],i)=>{ const Y=y+430; stroke([[x-138,Y],[x,y],[x+138,Y]],{lw:8}); const p=new Path2D(); p.moveTo(x-165,Y); p.quadraticCurveTo(x,Y+88,x+165,Y); p.closePath();
    if(i===0&&fu>-.2){ const k=ease.in(span(fu,-.2,.14)); tank(x,lerp(-300,Y-172,k),150,172,FUELC,.8,t,null,{lw:8}); tag('FUEL',x,lerp(-300,Y-172,k)+92,46,{fill:C.white}); }
    if(i===1&&ox>-.22){ const k=ease.in(span(ox,-.22,.04)); tank(x,lerp(-500,Y-352,k),236,352,LOXC,.86,t,null,{lw:9}); tag('OXYGEN',x,lerp(-500,Y-352,k)+200,56,{fill:C.white}); }
    shape(p,C.steel,{off:0}); });
  if(ox>.1) for(let i=0;i<8;i++){ const q=span(ox,.1,.6), an=-Math.PI+i*.45, X=ends[1][0], Y=ends[1][1]+440; shape(circle(X+Math.cos(an)*(150+q*90),Y+Math.sin(an)*40*q,22*(1-q)),C.white,{lw:5,off:0}); }
  if(fu<-.3) at(540,820,{s:pop(tw,-.02),r:-.05+Math.sin(t*9)*.02},()=>tag('TWIST!',0,0,230,{fill:C.red,color:C.white}));
  if(ox>.15) tag('ZYADA BHAARI',540,345,104,{fill:C.mustard,s:pop(ox,.15),r:.03});
};
SCENES.plane=s=>{
  const t=s.T, sp=s.word('b3','space'), ha=s.word('g6','hawa'), le=s.word('g6','leta'), kh=s.word('g6','khatam'), ba=s.word('g6','band'), out=ease.io(span(kh,-.35,.35)), off=ease.io(span(ba,-.12,.12)); bg(mix('#58B4DE','#1B1F4E',out)); if(out>0) stars(t,{vx:-120,alpha:out});
  if(out<1){ const g=s.on('g6'); for(let i=0;i<4;i++){ const x=(((rnd(i,261)*1500-t*260*(1+rnd(i,262)))%1500)+1500)%1500-200, y=950+i*95+out*900; ctx.save(); ctx.globalAlpha=1-out; const c=new Path2D(); c.moveTo(x-120,y+34); c.bezierCurveTo(x-170,y+20,x-150,y-40,x-88,y-34); c.bezierCurveTo(x-70,y-90,x+20,y-88,x+36,y-42); c.bezierCurveTo(x+110,y-60,x+150,y+30,x+90,y+34); c.closePath(); shape(c,C.white,{lw:7,off:0}); ctx.restore(); } }
  const fall=ease.in(span(ba,0,1.0)), zoom=ease.io(span(ha,-.3,.2)), X=lerp(470,430,zoom), Y=lerp(700,730,zoom)+Math.sin(t*2.6)*10+fall*150, r=lerp(-.22,-.08,zoom)+fall*.3, S=1.12;
  const ex=X+S*(112*Math.cos(r)-140*Math.sin(r))+30, ey=Y+S*(112*Math.sin(r)+140*Math.cos(r));
  at(X,Y,{s:S,r},()=>plane(t,{on:1-off}));
  /* oxygen from outside air is pulled into the intake */
  const n=Math.round(16*(1-out)); if(zoom>0) for(let i=0;i<16;i++){ if(rnd(i,263)>1-out*1.02) continue; const q=((t*.9+i/16)%1), e=ease.in(q); o2(lerp(1230,ex,e),lerp(ey-330+rnd(i,264)*640,ey,e),34*(1-.6*e)*zoom,t*2+i,1-span(q,.93,1)); }
  if(sp>-.05&&s.on('g6')<-.02) tag('SPACE?',760,330,128,{fill:C.mustard,s:pop(sp,-.05),r:.05});
  if(le>-.2&&kh<-.1) tag('HAWA SE',720,360,110,{fill:LOXC,s:pop(le,-.2),r:-.04});
  if(off>0) for(let i=0;i<9;i++){ const q=((t*.8+i/9)%1); shape(circle(X-90-q*260,Y+150-q*130+Math.sin(i*3+t)*20,18+q*44),SMOKE,{lw:6,off:0,alpha:(1-q)*off}); }
  if(ba>-.05) tag('ENGINE BAND',540,350,124,{fill:C.red,color:C.white,s:pop(ba,-.05),r:-.04});
};
SCENES.dhakka=s=>{
  const t=s.T, ki=s.word('b4','kisko'), g=s.on('g7'), ga=s.word('g7','gas'), pe=s.word('g7','peeche'), aa=s.word('g7','aage'); bg('#0F5E63'); stars(t,{vx:-lerp(120,900,span(aa,-.1,.4)),n:70,alpha:.9});
  const go=ease.io(span(aa,-.1,.6)), X=lerp(690,745,go)+Math.sin(t*41)*(g>0?3:1), Y=770+Math.sin(t*2.2)*10, on=g>.3;
  /* its own exhaust, thrown backwards */
  const pow=ease.out(span(ga,-.2,.3)); if(pow>0) for(let i=0;i<46;i++){ const q=((t*1.25+rnd(i,271))%1), x=X-300-q*820*pow, y=Y+(rnd(i,272)-.5)*(70+q*620); ctx.save(); ctx.globalAlpha=Math.min(1,(1-q)*2.2); shape(circle(x,y,18+q*30),[C.red,C.mustard,C.white][i%3],{lw:6,off:0}); ctx.restore(); }
  at(X,Y,{s:1.05*pop(s.t+.25,0),r:Math.PI/2},()=>rocket(t,{power:.35+.35*pow,spread:.9}));
  if(ki>-.35&&ga<-.05){ at(165,770,{s:pop(ki,-.02),r:Math.sin(t*5)*.08},()=>text('?',0,16,400,{color:C.mustard,outline:C.ink,olw:.13})); }
  if(ga>-.05&&pe<-.05) tag('APNI GAS',330,430,112,{fill:C.mustard,s:pop(ga,-.05),r:-.04});
  if(pe>-.05){ arrow(430,1130,110,1130,ease.out(span(pe,-.05,.3)),{color:C.mustard,lw:42}); tag('GAS',270,430,122,{fill:C.mustard,s:pop(pe,-.05),r:-.04}); }
  if(aa>-.4){ arrow(620,1130,985,1130,ease.out(span(aa,-.05,.3)),{color:C.white,lw:42}); tag('ROCKET',780,430,122,{fill:C.white,s:pop(aa,-.4),r:.03}); }
};
SCENES.end=s=>{
  const t=s.T, ha=s.word('e1','hawa'), ro=s.word('e1','rocket'), ap=s.word('e1','apni'), sa=s.word('e1','saath'), d=ease.io(span(ro,-.3,.15)), split=lerp(2400,765,d); bg('#6CC3E8'); rays(200,240,C.white,{alpha:.25,rot:s.t*.04});
  const Y=lerp(770,520,d), S=lerp(1.1,.74,d), X=lerp(430,400,d);
  at(X,Y+Math.sin(t*2.5)*8,{s:S,r:-.05},()=>plane(t,{on:1}));
  const ex=X+S*150, ey=Y+S*134; for(let i=0;i<13;i++){ const q=((t*.9+i/13)%1), e=ease.in(q); o2(lerp(1240,ex,e),lerp(ey-240*S+rnd(i,281)*440*S,ey,e),34*lerp(1,.8,d)*(1-.6*e)*ease.out(span(ha,-.2,.2)),t*2+i,1-span(q,.93,1)); }
  if(ha>-.05) tag('HAWA SE',lerp(720,800,d),lerp(400,315,d),lerp(116,84,d),{fill:C.white,s:pop(ha,-.05),r:.03});
  if(d>0){ ctx.save(); ctx.clip(rrect(-160,split,1420,2600,0)); bg('#2B2360'); stars(t,{vx:-500,n:110}); const k=ease.out(span(ro,-.1,.4));
    at(lerp(-300,540,k)+Math.sin(t*43)*2.5,1075,{s:1.02,r:Math.PI/2+Math.sin(t*2)*.02},()=>rocket(t,{power:.75,spread:.7,xray:ease.io(span(ap,-.1,.35)),glow:sa>0?1:0,turn:-Math.PI/2}));
    if(ap>0) for(let i=0;i<6;i++){ const an=t*1.4+i*1.047; o2(600+Math.cos(an)*270,1075+Math.sin(an)*165,30*pop(ap,i*.05),t+i); }
    if(sa>-.3) tag('APNI SAANS',540,858,92,{fill:C.mustard,s:pop(sa,-.3)*(1+.06*Math.exp(-Math.max(0,sa)*4)*Math.sin(sa*28)),r:-.03}); ctx.restore(); stroke([[-160,split],[1260,split]],{lw:16}); }
};
