/* Ice episode: why ice floats. Drawing area: y 230-1290. Captions sit at y ~1410.
   One idea runs through it: freezing water keeps its weight but takes more room.
   Blue = water, pale white-blue = ice, mustard = the extra room. */

/* ----- small tools ----- */
const TAU=Math.PI*2, fr=v=>v-Math.floor(v), smooth=u=>{ u=clamp(u); return u*u*(3-2*u); };
const ov=(x,y,rx,ry,r=0)=>{ const p=new Path2D(); p.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),r,0,TAU); return p; };
const line=(p,lw=LW,color=C.ink,a=1)=>{ if(a<=0)return; ctx.save(); ctx.globalAlpha*=a; ctx.lineCap=ctx.lineJoin='round'; ctx.lineWidth=lw; ctx.strokeStyle=color; ctx.stroke(p); ctx.restore(); };
const seg=(q,lw,color,a)=>line(path(q,false),lw,color,a);
const fillp=(p,color,a=1)=>{ if(a<=0)return; ctx.save(); ctx.globalAlpha*=a; ctx.fillStyle=color; ctx.fill(p); ctx.restore(); };
const lin=(x0,y0,x1,y1,...cs)=>{ const g=ctx.createLinearGradient(x0,y0,x1,y1); cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c)); return g; };
const rad=(x,y,r,...cs)=>{ const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(1,r)); cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c)); return g; };
const full=f=>{ ctx.fillStyle=f; ctx.fillRect(-1200,-1800,3500,5600); };
const clipTo=(p,fn)=>{ ctx.save(); ctx.clip(p); fn(); ctx.restore(); };
const fade=(a,fn)=>{ if(a<=0)return; ctx.save(); ctx.globalAlpha*=clamp(a); fn(); ctx.restore(); };
function cam(z,fx,fy,tx,ty,fn){ ctx.save(); ctx.translate(tx,ty); ctx.scale(z,z); ctx.translate(-fx,-fy); fn(); ctx.restore(); }
function ring(x,y,r,p,color=C.white,lw=16,sq=1){ if(p<=0||p>=1)return; line(ov(x,y,r*p,r*p*sq),lw*(1-p*.6),color,1-p); }
function chhaya(p,{dy=20,blur=30,a=.34}={}){ ctx.save(); ctx.shadowColor=`rgba(18,14,34,${a})`; ctx.shadowBlur=blur; ctx.shadowOffsetY=dy; ctx.fillStyle='#1a1428'; ctx.fill(p); ctx.restore(); }
function mod(q){ const p=new Path2D(), n=q.length; p.moveTo(q[0][0],q[0][1]); for(let i=1;i<n-1;i++) p.quadraticCurveTo(q[i][0],q[i][1],(q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2); p.lineTo(q[n-1][0],q[n-1][1]); return p; }
const dhakka=(v,len=.3,amp=10)=>v>0&&v<len?Math.sin(v*85)*amp*(1-v/len):0;          // short shake after a hit

/* ----- water and ice ----- */
const PANI=['#8BE3F7','#3FB6E8','#1C7FC4','#0F4F8F'], BARF=['#FFFFFF','#DDF5FD','#A9DDF2','#72BBDD'];
const taral=(x0,x1,y,t,amp)=>{ const q=[]; for(let i=0;i<=28;i++){ const x=lerp(x0,x1,i/28); q.push([x,y+Math.sin(x*.018+t*3.6)*amp+Math.sin(x*.041-t*5.2)*amp*.45]); } return q; };
function pani(x0,x1,y,bottom,t,{amp=7,a=1,cols=PANI,lw=8}={}){ const q=taral(x0,x1,y,t,amp); fillp(path([...q,[x1,bottom],[x0,bottom]]),lin(0,y,0,bottom,...cols),a); seg(q.map(v=>[v[0],v[1]+13]),7,'#E4FBFF',.8*a); if(lw) seg(q,lw,C.ink,a); }
/* fill any shape with ice: facets, glints and a few trapped bubbles */
function himani(p,x,y,w,h,{a=1,lw=10,seed=0,ink=C.ink}={}){
  if(a<=0)return; fillp(p,lin(x,y,x+w*.5,y+h,...BARF),a);
  clipTo(p,()=>{ for(let i=0;i<7;i++){ const cx=x+w*rnd(i,seed+1), cy=y+h*rnd(i,seed+2), s=Math.max(w,h)*(.16+.22*rnd(i,seed+3)); fillp(path([[cx-s*.7,cy-s*.2],[cx+s*.1,cy-s*.6],[cx+s*.8,cy+s*.1],[cx-s*.1,cy+s*.55]]),i%2?'#FFFFFF':'#8FCFEA',(i%2?.34:.26)*a); }
    for(let i=0;i<4;i++){ const cx=x+w*rnd(i,seed+5), cy=y+h*(.1+.8*rnd(i,seed+6)), L=Math.min(w,h)*.3; seg([[cx-L*.5,cy+L*.5],[cx,cy],[cx+L*.35,cy-L*.45]],5,'#FFFFFF',.75*a); } });
  if(lw) line(p,lw,ink,a); }
/* an ice cube, side s, centred on 0,0 */
function dali(s,seed=0){ const p=rrect(-s/2,-s/2,s,s,s*.17); himani(p,-s/2,-s/2,s,s,{lw:Math.max(7,s*.045),seed}); const q=rrect(-s*.36,-s*.36,s*.72,s*.72,s*.12); line(q,s*.025,'#FFFFFF',.85); seg([[-s*.33,s*.08],[-s*.33,-s*.2],[-s*.27,-s*.33],[-s*.04,-s*.34]],s*.055,C.white,.95); }
function chheenta(x,y,v,{n=12,pw=560,r=14,col='#6FD3F2',w=170}={}){ if(v<=0||v>.9)return; for(let i=0;i<n;i++){ const k=(i/(n-1)-.5)*2, sp=pw*(.65+.6*rnd(i,41)), px=x+k*w+k*sp*.55*v, py=y-sp*1.25*v+1150*v*v; if(py>y+6) continue; boond(px,py,r*(.65+.6*rnd(i,42)),col,Math.atan2(k*sp*.55,sp*1.25-2300*v)); } }
function boond(x,y,r,col,rot=0){ at(x,y,{r:rot},()=>{ const p=new Path2D(); p.moveTo(0,-r*1.7); p.bezierCurveTo(r*.3,-r*.9,r,-r*.5,r,r*.1); p.arc(0,r*.1,r,0,Math.PI); p.bezierCurveTo(-r,-r*.5,-r*.3,-r*.9,0,-r*1.7); p.closePath(); shape(p,col,{off:0,lw:5}); fillp(circle(-r*.35,0,r*.25),C.white,.9); }); }
function sitara(str,x,y,s,{r=-.06,size=110,cols=['#FFF6C8','#FFD23E','#F79A1C'],color=C.red}={}){ if(s<=0)return; at(x,y,{s,r},()=>{ ctx.font=`800 ${size}px Baloo`; const w=ctx.measureText(str).width*.72+size*.35, q=[]; for(let i=0;i<24;i++){ const a=i*TAU/24, k=(i%2?1:.77)*(1+.1*rnd(i,3)); q.push([Math.cos(a)*w*k,Math.sin(a)*size*1.05*k]); } shape(path(q),lin(0,-size,0,size,...cols),{off:8,lw:12}); text(str,0,size*.06,size,{color,outline:C.white,olw:.14}); }); }
function machhli(x,y,s,dir,t,cols=['#FFD08A','#F2803A','#B8421E'],seed=0){ at(x,y,{s,r:.06*Math.sin(t*3+seed)*dir},()=>{ ctx.scale(dir,1); const w=Math.sin(t*9+seed*2)*16; const tl=new Path2D(); tl.moveTo(-74,0); tl.quadraticCurveTo(-120,-20+w,-156,-54+w); tl.quadraticCurveTo(-136,w,-156,54+w); tl.quadraticCurveTo(-120,20+w,-74,0); tl.closePath(); shape(tl,cols[1],{off:0,lw:9}); const fn=new Path2D(); fn.moveTo(-30,-44); fn.quadraticCurveTo(6,-92,44,-44); fn.closePath(); shape(fn,cols[1],{off:0,lw:9});
  const b=new Path2D(); b.moveTo(112,4); b.bezierCurveTo(80,-62,-30,-72,-92,-4); b.bezierCurveTo(-30,64,80,60,112,4); b.closePath(); shape(b,lin(0,-60,0,60,...cols),{off:0,lw:10}); clipTo(b,()=>{ for(let i=0;i<3;i++) for(let k=0;k<3;k++){ const e=new Path2D(); e.arc(-50+i*36+(k%2)*16,-24+k*24,15,-1.2,1.2); line(e,5,'#FFF1C8',.75); } }); const gl=new Path2D(); gl.arc(50,2,34,-1.0,1.0); line(gl,6,C.ink,.7); fillp(circle(80,-10,8),C.ink); }); }

/* ----- 1. an ice cube is pushed under and comes back ----- */
SCENES.gilaas=s=>{
  const t=s.T, bf=s.word('h1','बर्फ़'), pn=s.word('h1','पानी'), db=s.word('h1','डूबती'), ky=s.word('h1','क्यों'), nh=s.word('h1','नहीं'), SY=690, hit=bf-.10;
  full(lin(0,0,0,1240,'#FF7A4D','#FFA35C','#FFD98A')); rays(540,800,'#FFF0B8',{n:20,rot:t*.06,alpha:.25});
  const z=1+.016*s.t+.05*ease.io(span(ky,-.1,.4)), sh=dhakka(hit,.25,6);
  cam(z,540,820,540,820+sh,()=>{
    /* table with a woven check cloth */ fillp(rrect(-300,1232,1700,1400,0),'#C4362B'); for(let i=0;i<16;i++) fillp(rrect(-300+i*112,1232,42,1400,0),'#FFE9C4',.5); for(let i=0;i<9;i++) fillp(rrect(-300,1270+i*100,1700,36,0),'#8E1F1C',.42); seg([[-300,1232],[1400,1232]],12);
    fillp(ov(560,1246,330,34),'#3A0E14',.42);
    const g=y=>lerp(318,252,(y-470)/760), G=path([[540-g(470),470],[540+g(470),470],[540+g(1230),1216],[540+g(1230)-20,1236],[540-g(1230)+20,1236],[540-g(1230),1216]]);
    fillp(G,'rgba(255,255,255,.28)');
    /* water body with its surface seen a little from above */
    const ry=40, sur=ov(540,SY,g(SY)-16,ry), body=new Path2D(); body.moveTo(540-g(SY)+16,SY); body.ellipse(540,SY,g(SY)-16,ry,0,Math.PI,0,true); body.lineTo(540+g(1200)-18,1206); body.lineTo(540-g(1200)+18,1206); body.closePath();
    fillp(sur,lin(0,SY-ry,0,SY+ry,'#BFF1FC','#7FDCF5')); fillp(body,lin(0,SY,0,1206,...PANI));
    /* cube: falls, plunges, bobs up; later it is pushed down and springs back */
    const S=236, yf=SY+S*.5-S*.085+6, push=ease.io(span(db,-.12,.22))*(1-ease.back(span(nh,-.10,.26))), tu=Math.max(0,hit);
    const y=hit<0?lerp(yf,-240,Math.pow(clamp(-hit/.34),.8)):yf+250*Math.exp(-3.1*tu)*Math.sin(8.2*tu)+7*Math.sin(t*3.2)*span(hit,.6,1.2)+250*push, rot=.05*Math.sin(t*2.3)+.30*Math.exp(-2.6*tu)*Math.cos(5*tu)*(hit<0?1:1);
    at(540,y,{r:rot},()=>dali(S,3));
    fillp(body,lin(0,SY,0,1206,'rgba(127,220,245,.30)','rgba(28,127,196,.42)','rgba(15,79,143,.5)')); 
    for(let i=0;i<20;i++){ const u=fr(t*(.5+.4*rnd(i,2))+rnd(i,3)), on=(hit>0?clamp(1.3-Math.abs(tu-.6))*.8:0)+.9*clamp(push*1.3); line(circle(430+220*rnd(i,4)+Math.sin(t*5+i)*9,lerp(1170,SY+60,u),6+11*rnd(i,5)),5,'#E9FCFF',Math.min(1,on)*Math.sin(u*Math.PI)); }
    { const f=new Path2D(); f.ellipse(540,SY,g(SY)-16,ry,0,0,Math.PI); line(f,9); line(ov(540,SY,g(SY)-16,ry),5,C.ink,.5); }
    for(const v of [hit,nh-.10]) for(let i=0;i<3;i++) ring(540,SY,270,span(v,i*.12,.7+i*.12),C.white,12,.16);
    chheenta(540,SY,hit); chheenta(540,SY,nh-.02,{n:9,pw:420});
    /* glass over everything */ line(G,13); line(ov(540,470,g(470),38),12); line(ov(540,470,g(470)-12,27),4,C.white,.8); seg([[262,560],[300,1120]],20,C.white,.75); seg([[306,560],[318,720]],9,C.white,.6); seg([[806,600],[778,1060]],8,C.white,.45);
    if(push>.02) arrow(540,y-S*.5-250,540,y-S*.5-18,span(db,-.10,.14)*(nh<-.06?1:0),{color:C.red,lw:44});
  });
  const off=1-span(db,-.22,-.06);
  if(bf>.18) tag('बर्फ़',222,350,118,{fill:C.white,s:pop(bf,.18)*off,r:-.05}); if(bf>.3) arrow(300,442,442,640,span(bf,.3,.5)*(off>.5?1:0),{color:C.white,lw:20});
  if(pn>-.05) tag('पानी',880,386,118,{fill:'#7FDCF5',s:pop(pn,-.05)*off,r:.05}); if(pn>.1) arrow(850,478,770,790,span(pn,.1,.3)*(off>.5?1:0),{color:C.white,lw:20});
  if(ky>-.06) at(850,345,{r:.10+.05*Math.sin(t*5)},()=>text('?',0,0,350*pop(ky,-.06),{color:C.red,outline:C.white,olw:.12}));
};

/* ----- 2. solid wax goes straight to the bottom of melted wax ----- */
function mombatti(x,y,h,t,i){ const w=78; shape(rrect(x-w/2,y-h,w,h,10),lin(x-w/2,0,x+w/2,0,...[['#FFC7D6','#F2789A','#B23E66'],['#CDEBFF','#7FB6E8','#3F6FB0'],['#FFF3D2','#F2CF8A','#B98A3E']][i%3]),{off:0,lw:9}); const d=new Path2D(); d.moveTo(x-w/2,y-h+4); d.lineTo(x-w/2,y-h+50); d.quadraticCurveTo(x-22,y-h+92,x-10,y-h+40); d.quadraticCurveTo(x+6,y-h+20,x+w/2,y-h+34); d.lineTo(x+w/2,y-h+4); d.closePath(); fillp(d,'#FFFFFF',.45); fillp(circle(x,y-h-60,190),rad(x,y-h-60,190,'rgba(255,214,120,.55)','rgba(255,180,80,0)')); seg([[x,y-h],[x,y-h-26]],8); [[1,'#E2412B','#FFB02A'],[.6,'#FFD84F','#FFF6CE']].forEach(([k,a,b],n)=>at(x+3*Math.sin(t*7+i*2)*k,y-h-18,{r:.07*Math.sin(t*6+i)},()=>{ const H=(96+9*Math.sin(t*11+i))*k, w=27*k, f=new Path2D(); f.moveTo(0,-H); f.bezierCurveTo(w*.5,-H*.66,w*1.25,-H*.34,w,-w*.4); f.arc(0,-w*.4,w,0,Math.PI); f.bezierCurveTo(-w*1.25,-H*.34,-w*.5,-H*.66,0,-H); f.closePath(); shape(f,lin(0,-H,0,0,a,b),{off:0,lw:n?0:7}); })); }
function tukda(s){ /* a stub of solid wax with a wick, centred */ seg([[6,-s*.42],[2,-s*.56],[16,-s*.68]],11); const b=rrect(-s*.43,-s*.4,s*.86,s*.84,s*.1); shape(b,lin(-s*.4,0,s*.43,0,'#FFFDF2','#FFF0C6','#E9C67C'),{off:0,lw:11}); shape(ov(0,-s*.38,s*.43,s*.12),lin(0,-s*.5,0,-s*.26,'#FFFFFF','#FFEDBC'),{off:0,lw:9}); fillp(rrect(-s*.32,-s*.18,s*.09,s*.46,s*.04),C.white,.95); }
SCENES.mom=s=>{
  const t=s.T, jm=s.word('m1','जमा'), pg=s.word('m1','पिघले'), db=s.word('m1','डूब'), jt=s.word('m1','जाता'), SY=690, BY=1206, S=230;
  full(lin(0,0,0,1920,'#8E2F6B','#5A1B57','#260B36')); rays(540,760,'#FFC36B',{n:16,rot:-t*.05,alpha:.08}); const land=jt+.02, sh=dhakka(land,.28,9);
  cam(1+.02*s.t+.06*ease.io(span(db,-.3,.4)),540,900,540,870+sh,()=>{
    fillp(rrect(-300,1236,1700,1400,0),lin(0,1236,0,1920,'#8A4B2A','#4A2413')); for(let i=0;i<6;i++) seg([[-300,1290+i*92],[1400,1282+i*92]],5,'#3A1A0C',.5); seg([[-300,1236],[1400,1236]],12);
    mombatti(116,1236,420,t,0); mombatti(970,1236,330,t,1); fillp(ov(540,1250,370,32),'#1A0712',.5);
    const J=path([[214,520],[866,520],[866,1190],[822,1236],[258,1236],[214,1190]]); fillp(J,'rgba(255,255,255,.14)');
    const sink=db-.02, k=clamp(sink/(jt-db>0?.3:.3)), enter=ease.in(span(db,-.26,-.02)), y=db<-.26?352+10*Math.sin(t*4):sink<0?lerp(352,SY-30,enter):lerp(SY-30,BY-S*.44,smooth(span(db,-.02,(db-jt)+.04)));
    const W=new Path2D(); W.rect(232,SY,616,BY-SY); pani(232,848,SY,BY+14,t,{amp:sink>0?12*Math.exp(-sink*2)+4:5,cols:['#FFF0B0','#FFCF5C','#F7A52E','#D9781A'],lw:0});
    at(540,y,{r:db<-.26?.05*Math.sin(t*3):.16*Math.sin(Math.max(0,sink)*7)*Math.exp(-Math.max(0,land)*6)*(land>0?0.6:1)},()=>tukda(S));
    clipTo(W,()=>{ fillp(W,lin(0,SY,0,BY,'rgba(255,214,110,.22)','rgba(240,150,40,.34)')); for(let i=0;i<14;i++){ const u=fr(t*.9+rnd(i,3)); line(circle(440+200*rnd(i,4),lerp(Math.min(y,BY),SY+30,u),6+9*rnd(i,5)),5,'#FFF8DC',span(sink,0,.15)*(1-span(land,.5,1.0))*Math.sin(u*Math.PI)); } });
    seg(taral(232,848,SY,t,sink>0?12*Math.exp(-sink*2)+4:5),9); chheenta(540,SY,sink,{col:'#FFD468',n:11,pw:480}); for(let i=0;i<3;i++) ring(540,BY-10,330,span(land,i*.09,.6+i*.09),'#FFF1B8',18,.22);
    line(path([[214,520],[214,1190],[258,1236],[822,1236],[866,1190],[866,520]],false),13); line(ov(540,520,326,30),12); line(ov(540,520,312,20),4,C.white,.7); seg([[256,590],[256,1130]],20,C.white,.7); seg([[826,620],[826,900]],9,C.white,.45);
    if(land>.0) [-1,1].forEach(d=>arrow(540+d*205,830,540+d*205,1100+10*Math.sin(t*8),span(land,.02,.25),{color:C.red,lw:30}));
  });
  if(jm>-.06) tag('जमा मोम',832,300,84,{fill:'#FFF3D2',s:pop(jm,-.06)*(1-span(db,-.3,-.12)),r:.04}); if(pg>-.06) tag('पिघला मोम',540,1262-210,100,{fill:C.mustard,s:pop(pg,-.06)*(1-span(db,-.3,-.12)),r:-.03});
  if(land>-.02) sitara('डूबा!',540,340,pop(land,-.02,.32),{size:130});
};

/* ----- 3. side by side: wax shrinks, water swells ----- */
SCENES.ulta=s=>{
  const t=s.T, mo=s.word('u1','मोम'), jk=s.word('u1','जमकर'), sk=s.word('u1','सिकुड़ता'), pn=s.word('u1','पानी'), ph=s.word('u1','फैलता'), L0=640, B=1196;
  full(lin(0,0,0,1920,'#FFB347','#F58A2B','#B84E12')); const sp=lerp(1500,540,ease.out(span(s.t,-.05,.35))); const R=path([[sp+60,-200],[2400,-200],[2400,2200],[sp-60,2200]]); fillp(R,lin(0,0,0,1920,'#4BA8F0','#1F6CC8','#0E3A80')); seg([[sp+60,-200],[sp-60,2200]],14,C.white); clipTo(R,()=>{ ctx.save(); ctx.globalAlpha=.2; for(let i=0;i<22;i++) fillp(circle(600+rnd(i,1)*520,fr(rnd(i,2)+t*.05)*2000,7+9*rnd(i,3)),C.white); ctx.restore(); });
  const f1=ease.io(span(jk,-.05,.5)), d1=ease.io(span(sk,-.12,.45)), w2=pn-.30, f2=ease.io(span(w2,-.05,.45)), d2=ease.back(span(ph,-.10,.42));
  const box=(x,fn)=>{ const w=312, g=path([[x-w/2,430],[x+w/2,430],[x+w/2,1196],[x+w/2-26,1222],[x-w/2+26,1222],[x-w/2,1196]]); fillp(ov(x,1234,200,24),'#1A1428',.4); fillp(g,'rgba(255,255,255,.22)'); clipTo(path([[x-w/2+13,-100],[x+w/2-13,-100],[x+w/2-13,1196],[x+w/2-30,1210],[x-w/2+30,1210],[x-w/2+13,1196]]),()=>fn(x-w/2+13,x+w/2-13)); line(path([[x-w/2,440],[x-w/2,1196],[x-w/2+26,1222],[x+w/2-26,1222],[x+w/2,1196],[x+w/2,440]],false),12); line(ov(x,440,w/2,22),11); line(ov(x,440,w/2-12,13),4,C.white,.8); seg([[x-w/2+38,500],[x-w/2+38,1120]],16,C.white,.7); };
  box(276,(a,b)=>{ const y=L0+62*d1; pani(a,b,y,1220,t,{amp:6*(1-f1),cols:['#FFF0B0','#FFCF5C','#F7A52E','#D9781A'],a:1}); if(f1>0){ const q=[]; for(let i=0;i<=16;i++){ const u=i/16; q.push([lerp(a,b,u),y+34*d1*Math.sin(u*Math.PI)]); } const p=path([...q,[b,1220],[a,1220]]); fillp(rrect(a,y-16,b-a,60,0),'#F58A2B',0); fillp(p,lin(a,0,b,0,'#FFFDF2','#FFF0C6','#F0D08A'),f1); seg(q,10,C.ink,f1); for(let i=0;i<5;i++) fillp(ov(a+40+220*rnd(i,1),y+110+380*rnd(i,2),26,9,-.4),C.white,.8*f1); } });
  box(804,(a,b)=>{ const y=L0-52*d2; if(f2<1) pani(a,b,y,1220,t,{amp:6*(1-f2)}); if(f2>0){ const q=[]; for(let i=0;i<=16;i++){ const u=i/16; q.push([lerp(a,b,u),y-26*d2*Math.sin(u*Math.PI)]); } himani(path([...q,[b,1230],[a,1230]]),a,y,b-a,1220-y,{a:f2,lw:0,seed:9}); seg(q,10,C.ink,f2); } });
  /* the level they both started at */ const dl=span(s.t,.25,.6); if(dl>0) stroke([[84,L0],[lerp(84,996,dl),L0]],{lw:9,color:C.ink,dash:[6,24]}); 
  if(sk>-.1){ const b=10*Math.sin(t*8); arrow(276,488+b,276,L0+66,span(sk,-.1,.2),{color:C.red,lw:36}); }
  if(ph>-.1){ const b=10*Math.sin(t*8); [-76,76].forEach(d=>arrow(804+d,L0+330,804+d,L0+30-b,span(ph,-.1,.2),{color:C.red,lw:36})); for(let i=0;i<2;i++) ring(804,L0-30,300,span(ph,i*.1,.6+i*.1),C.white,16); }
  if(mo>-.06) tag('मोम',276,306,118,{fill:'#FFF3D2',s:pop(mo,-.06)*(1-span(sk,-.16,-.02)),r:-.03}); if(sk>-.02) tag('सिकुड़ा',276,306,118,{fill:'#FF8A6A',s:pop(sk,-.02),r:-.03});
  if(pn>-.06) tag('पानी',804,306,118,{fill:'#7FDCF5',s:pop(pn,-.06)*(1-span(ph,-.16,-.02)),r:.03}); if(ph>-.02) tag('फैला',804,306,126,{fill:C.mustard,s:pop(ph,-.02),r:.03});
};

/* ----- molecules: one crowd, two states. Each has a place in the liquid and a corner in the ice ring lattice ----- */
const A0=138, KAN=(()=>{ /* corners of six-sided rings, centred so that one ring sits at 0,0 */
  const o=[], w=Math.sqrt(3)*A0; for(let r=-7;r<=7;r++) for(let c=-6;c<=6;c++){ const cx=(c+(r&1?.5:0))*w, cy=r*1.5*A0; o.push({x:cx,y:cy-A0,up:1},{x:cx,y:cy+A0,up:0}); }
  const q=o.filter(p=>Math.abs(p.x)<900&&Math.abs(p.y)<1150); const P=q.map((p,i)=>[p.x*.70+(rnd(i,1)-.5)*50,p.y*.70+(rnd(i,2)-.5)*50]);
  for(let k=0;k<90;k++) for(let i=0;i<P.length;i++) for(let j=i+1;j<P.length;j++){ const dx=P[j][0]-P[i][0], dy=P[j][1]-P[i][1], d=Math.hypot(dx,dy)||1, m=109; if(d<m){ const f=(m-d)/d*.24; P[i][0]-=dx*f; P[i][1]-=dy*f; P[j][0]+=dx*f; P[j][1]+=dy*f; } }
  q.forEach((p,i)=>{ p.lx=P[i][0]; p.ly=P[i][1]; }); return q; })();
function anu(x,y,a1,a2,l1,l2,R,a=1){ const H=(an,l)=>{ const hx=x+Math.cos(an)*l, hy=y+Math.sin(an)*l; shape(circle(hx,hy,R*.52),rad(hx-R*.15,hy-R*.18,R*.7,'#FFFFFF','#DDEBF7'),{off:0,lw:6}); }; fade(a,()=>{ H(a1,l1); if(l2>R*.6) H(a2,l2); shape(circle(x,y,R),rad(x-R*.35,y-R*.4,R*1.5,'#FFB09A','#F0553C','#B32A1C'),{off:0,lw:7}); fillp(ov(x-R*.36,y-R*.42,R*.24,R*.14,-.6),C.white,.9); if(l2<=R*.6) H(a2,l2); }); }
/* k = 0 liquid, 1 ice. live = how strongly they still move */
function bheed(t,k,live=1){ const R=40; KAN.forEach((p,i)=>{ const u=smooth(k*1.35-.35*Math.min(1,Math.hypot(p.x,p.y)/900)); const wx=(Math.sin(t*2.6+i*1.7)+.6*Math.sin(t*4.1+i*2.9))*9*live, wy=(Math.cos(t*2.3+i*2.3)+.6*Math.cos(t*3.7+i*1.3))*9*live; const jig=u*Math.sin(t*16+i*5)*1.8; const x=lerp(p.lx+wx,p.x+jig,u), y=lerp(p.ly+wy,p.y,u); const sp=(rnd(i,7)>.5?1:-1)*(1.2+1.4*rnd(i,8)), la=rnd(i,9)*TAU+t*sp;
    /* in ice: upper corners hold two hydrogens in the sheet, lower corners one, so each link carries exactly one */
    const i1=p.up?Math.PI/6:Math.PI/2, i2=p.up?Math.PI*5/6:Math.PI/2+.0, near=(a,b)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a)); const a1=lerp(la,near(la,i1),u), a2=lerp(la+1.82,near(la+1.82,i2),u); anu(x,y,a1,a2,lerp(R*1.02,R*1.25,u),lerp(R*1.02,p.up?R*1.25:R*.12,u),R); }); }

/* ----- 4. dive into a drop: the molecules tumble close together ----- */
SCENES.kan=s=>{
  const t=s.T, pn=s.word('k1','पानी'), nn=s.word('k1','नन्हे'), kn=s.word('k1','कण'), ps=s.word('k1','पास-पास'), gh=s.word('k1','घूमते');
  full(lin(0,0,0,1920,'#FF9DB0','#F0647F','#9C2F58')); dots(C.white,{gap:88,r:6,alpha:.16,dy:t*20}); const z=ease.in(span(nn,-.20,.30)), dz=1+13*z;
  const D=new Path2D(); D.moveTo(0,-330); D.bezierCurveTo(70,-190,214,-60,214,96); D.arc(0,96,214,0,Math.PI); D.bezierCurveTo(-214,-60,-70,-190,0,-330); D.closePath();
  at(540,760,{s:(.9*pop(s.t,-.05,.38))*dz},()=>{ if(z<1) chhaya(D,{dy:24,blur:40}); fillp(D,lin(0,-330,0,310,'#7FE3F7','#2FA3DF','#115A9E')); line(D,12/Math.sqrt(dz)); if(z<.9){ fillp(ov(-96,60,26,78,.25),C.white,.85*(1-z)); fillp(ov(-60,172,16,24,.5),C.white,.7*(1-z)); } });
  if(z>.35) fade(span(z,.35,.95),()=>{ full(lin(0,0,0,1920,'#1AA7B8','#0B6FA3','#08305F')); for(let i=0;i<9;i++) fillp(ov(140*i-20+60*Math.sin(t*.7+i),220+200*rnd(i,2),120,26,-.3),C.white,.06); cam(lerp(.66,.98,ease.out(span(nn,-.05,.5)))+.02*Math.max(0,kn),0,0,540,780,()=>bheed(t,0,1)); fillp(rrect(-100,1270,1300,900,0),lin(0,1270,0,1420,'rgba(8,40,84,0)','rgba(8,40,84,.72)','rgba(8,40,84,.9)')); });
  if(kn>-.08) tag('नन्हे कण',540,330,118,{fill:C.mustard,s:pop(kn,-.08)*(1-span(ps,-.14,.0)),r:-.03});
  if(ps>-.06){ tag('पास-पास',540,330,124,{fill:C.white,s:pop(ps,-.06),r:.02}); const b=12*Math.sin(t*8), k=span(ps,-.02,.2)*(gh<.25?1:0); arrow(120,780,330+b,780,k,{color:C.white,lw:36}); arrow(960,780,750-b,780,k,{color:C.white,lw:36}); }
};

/* ----- 5. freezing: they lock into six-cornered rings with a hole in the middle ----- */
SCENES.jaal=s=>{
  const t=s.T, jm=s.word('k2','जमते'), cc=s.word('k2','छह'), kn=s.word('k2','कोनों'), gh=s.word('k2','घेरे'), bn=s.word('k2','बनाते'), bi=s.word('k2','बीच'), jg=s.word('k2','जगह'), ch=s.word('k2','छूट');
  full(lin(0,0,0,1920,'#1AA7B8','#0B6FA3','#08305F')); const k=ease.io(span(jm,.02,.78)); fade(k,()=>full(rad(540,760,1250,'#6B5BD6','#3A2E9E','#181350')));
  const zin=ease.io(span(bi,-.15,.55)), z=.98+.02*s.t+.62*zin, V=i=>{ const a=-Math.PI/2+i*TAU/6; return [Math.cos(a)*A0,Math.sin(a)*A0]; }, HX=path([0,1,2,3,4,5].map(V));
  cam(z,0,0,540,780,()=>{
    /* frost spreading */ if(k>0&&k<1) ring(0,0,1400,k,'#DDF5FD',60); 
    /* every ring's hole */ if(bi>-.1) for(let r=-3;r<=3;r++) for(let c=-3;c<=3;c++){ const cx=(c+(r&1?.5:0))*Math.sqrt(3)*A0, cy=r*1.5*A0, d=Math.hypot(cx,cy), g=span(bi,-.1+d/2600,.25+d/2600); at(cx,cy,{s:.66*ease.back(g)*(1+.03*Math.sin(t*6))},()=>{ fillp(HX,d<1?lin(0,-A0,0,A0,'#FFE88A','#F4B32E'):lin(0,-A0,0,A0,'#8C7CF0','#6A58DC')); if(d<1) line(HX,9); }); }
    /* links */ const lk=span(gh,-.35,.25); if(lk>0) KAN.forEach((p,i)=>{ if(!p.up) return; KAN.forEach(q=>{ if(q.up) return; const d=Math.hypot(p.x-q.x,p.y-q.y); if(d<A0*1.1&&d>1){ const f=clamp(lk*1.6-Math.hypot(p.x,p.y)/1500); if(f>0) seg([[p.x,p.y],[lerp(p.x,q.x,f),lerp(p.y,q.y,f)]],15,'#BFEFFF',.9); } }); });
    bheed(t,k,1-k);
    /* count the six corners of the middle ring */ if(cc>-.1&&bi<.1) fade(1-span(bi,-.1,.1),()=>{ const e=span(gh,-.25,.15); if(e>0){ const q=[0,1,2,3,4,5,6].map(V), n=e*6, pts=q.slice(0,Math.floor(n)+1); if(n<6){ const a=q[Math.floor(n)], b=q[Math.floor(n)+1]; pts.push([lerp(a[0],b[0],fr(n)),lerp(a[1],b[1],fr(n))]); } seg(pts,30,C.ink); seg(pts,17,C.mustard); }
      for(let i=0;i<6;i++){ const [x,y]=V(i), v=cc+.02-i*.085; if(v>-.05) at(x,y,{s:pop(v,-.05,.25)},()=>{ shape(circle(0,0,46),C.mustard,{off:0,lw:9}); text(String(i+1),0,6,68); }); } });
    if(jg>-.05){ const b=.5+.5*Math.sin(t*6); for(let i=0;i<2;i++) ring(0,0,A0*1.5,fr(jg*.9+i/2)*.98,C.white,10); [0,1,2,3,4,5].forEach(i=>{ const a=i*TAU/6; arrow(0,0,Math.cos(a)*(66+5*b),Math.sin(a)*(66+5*b),span(ch,-.05,.25),{color:C.ink,lw:10}); }); }
  });
  fillp(rrect(-100,1270,1300,900,0),lin(0,1270,0,1420,'rgba(20,16,70,0)','rgba(20,16,70,.72)','rgba(20,16,70,.9)'));
  if(gh>-.06) tag('छह कोने',540,330,118,{fill:C.mustard,s:pop(gh,-.06)*(1-span(bi,-.2,-.05)),r:-.02}); if(jg>-.06) tag('खाली जगह',540,330,124,{fill:C.white,s:pop(jg,-.06),r:.02});
};

/* ----- 6. eleven glasses of water freeze; the bulges fill a twelfth ----- */
const GW=164, GH=186, GX=i=>177+(i%4)*242, GY=i=>538+Math.floor(i/4)*238;      // centre x, rim y
SCENES.ginti=s=>{
  const t=s.T, n1=s.word('g1','11'), pn=s.word('g1','पानी'), se=s.word('g1','से'), kr=s.word('g1','करीब'), n2=s.word('g1','12'), bf=s.word('g1','बर्फ़'), bt=s.word('g1','बनती');
  full(lin(0,0,0,1920,'#FFE27A','#FFC233','#A85A10')); rays(540,1130,'#FFF6CE',{n:22,rot:t*.05,alpha:.28}); const cz=1+.012*s.t; cam(cz,540,780,540,780,()=>{
    [1,2,3].forEach(r=>{ const y=GY((r-1)*4)+GH+10; fillp(rrect(30,y+6,1020,26,10),'#8A4B2A'); fillp(rrect(30,y+20,1020,12,6),'#5A2C15'); line(rrect(30,y+6,1020,26,10),8); });
    const sl=i=>clamp((kr-.16-i*.075)/.42);                                          // 0..1 flight of one slice
    for(let i=0;i<12;i++){ const last=i===11, born=last?pop(kr,-.16,.34):pop(s.t,.02+i*.055,.3); if(born<=0) continue; at(GX(i),GY(i)+GH,{s:born},()=>{ const w=GW/2, g=path([[-w,-GH],[w,-GH],[w-14,0],[-w+14,0]]), inn=path([[-w+7,-GH-60],[w-7,-GH-60],[w-7,-GH],[w-20,-7],[-w+20,-7],[-w+7,-GH]]);
        fillp(ov(0,6,w,12),'#5A2C15',.35); fillp(g,'rgba(255,255,255,.45)'); const fz=last?1:ease.io(span(pn,.0+i*.022,.30+i*.022)), bulge=last?0:(GH-14)/11*ease.back(span(pn,.16+i*.022,.44+i*.022))*(sl(i)>0?0:1);
        if(!last) clipTo(inn,()=>{ if(fz<1) pani(-w,w,-GH+7,0,t+i,{amp:3*(1-fz),lw:6}); if(fz>0){ const p=rrect(-w-4,-GH+7,w*2+8,GH,0); himani(p,-w,-GH+7,w*2,GH,{a:fz,lw:0,seed:i}); seg([[-w,-GH+7],[w,-GH+7]],7,C.ink,fz); } });
        if(!last&&bulge>1) { const p=rrect(-w+9,-GH+7-bulge,w*2-18,bulge+2,5); shape(p,lin(0,-GH-16,0,-GH+8,'#FF9A7A','#E2412B'),{off:0,lw:6}); }
        if(last){ let h=0; for(let j=0;j<11;j++) h+=sl(j)>=1?1:0; const H1=(GH-14)*h/11; if(h>0) clipTo(inn,()=>{ himani(rrect(-w-4,-7-H1,w*2+8,H1+10,0),-w,-7-H1,w*2,GH,{lw:0,seed:31}); for(let j=1;j<h;j++) seg([[-w,-7-(GH-14)*j/11],[w,-7-(GH-14)*j/11]],3,'#4FA3CC',.7); seg([[-w,-7-H1],[w,-7-H1]],7); }); }
        line(g,8); seg([[-w+20,-GH+38],[-w+30,-44]],9,C.white,.85); }); }
    /* slices fly over and stack up */ for(let i=0;i<11;i++){ const u=sl(i); if(u<=0||u>=1) continue; const x0=GX(i), y0=GY(i)+10, x1=GX(11), y1=GY(11)+GH-7-(GH-14)*(i+.5)/11, v=ease.io(u), x=lerp(x0,x1,v), y=lerp(y0,y1,v)-170*Math.sin(v*Math.PI); at(x,y,{r:.35*Math.sin(v*Math.PI)*(i%2?1:-1)},()=>shape(rrect(-GW/2+14,-9,GW-28,18,5),lin(0,-9,0,9,'#FF9A7A','#E2412B'),{off:0,lw:6})); }
    if(bf>-.1){ const X=GX(11), Y=GY(11)+GH/2; for(let i=0;i<2;i++) ring(X,Y,250,span(bf,-.1+i*.1,.55+i*.1),C.red,18); line(rrect(X-GW/2-16,Y-GH/2-16,GW+32,GH+32,22),11+4*Math.sin(t*7),C.red,span(bf,-.1,.1)); } });
  /* counter */ const c=Math.min(11,1+Math.floor(s.t/.055)), two=n2>-.05, sz=two?1+.14*Math.exp(-Math.max(0,n2)*6)*Math.sin(Math.max(0,n2)*26):1; at(540,346,{s:pop(s.t,-.05,.3)*sz,r:-.02},()=>{ const b=rrect(-350,-104,700,208,40); chhaya(b,{dy:16,blur:24,a:.3}); shape(b,two?lin(0,-112,0,112,'#FFFFFF','#CDEEFA'):lin(0,-112,0,112,'#9CE6F8','#3FB6E8'),{off:0,lw:12}); text(two?'12':String(c),-196,12,200,{color:two?C.red:C.ink}); text(two?'गिलास बर्फ़':'गिलास पानी',122,8,84,{max:372}); });
};

/* ----- 7. same weight, more room; then the block goes into water ----- */
SCENES.tarazu=s=>{
  const t=s.T, vz=s.word('w1','वज़न'), ut=s.word('w1','उतना'), jg=s.word('w1','जगह'), zy=s.word('w1','ज़्यादा'), is=s.word('w1','इसलिए'), bf=s.word('w1','बर्फ़'), tr=s.word('w1','तैरती');
  full(lin(0,0,0,1920,'#9BE08A','#3FA66A','#125C48')); dots(C.white,{gap:92,r:6,alpha:.14,dx:-t*16});
  const go=ease.io(span(is,-.12,.34)), BW=238, WH=300, IH=WH*12/11;
  if(go<1) at(0,-1500*go,{},()=>{ const tilt=.16*Math.exp(-3.4*s.t)*Math.cos(s.t*9); cam(1+.05*ease.io(span(jg,-.1,.5)),540,760,540,760,()=>{
    /* stand */ fillp(ov(540,1262,260,26),'#0B3A2C',.45); shape(path([[520,330],[560,330],[572,1200],[508,1200]]),lin(508,0,572,0,'#FFE9A6','#D99A26','#8A5A10'),{off:0,lw:11}); shape(path([[400,1258],[430,1196],[650,1196],[680,1258]]),lin(0,1196,0,1258,'#FFD65C','#B8720E'),{off:0,lw:12});
    at(540,330,{r:tilt},()=>{ const b=path([[-330,-10],[-40,-34],[40,-34],[330,-10],[330,12],[40,22],[-40,22],[-330,12]]); chhaya(b,{dy:12,blur:16,a:.3}); shape(b,lin(0,-34,0,22,'#FFF1B8','#E5A52A','#9A640F'),{off:0,lw:11}); shape(circle(0,-4,32),lin(0,-36,0,28,'#FF8A6A','#C0301C'),{off:0,lw:10}); });
    [-1,1].forEach(d=>{ const hx=540+d*322*Math.cos(tilt), hy=332+d*322*Math.sin(tilt), py=hy+720-90, ice=d>0; seg([[hx,hy],[hx-165,py]],7); seg([[hx,hy],[hx+165,py]],7); seg([[hx,hy],[hx,hy+16]],14); const pan=new Path2D(); pan.moveTo(hx-182,py); pan.quadraticCurveTo(hx,py+104,hx+182,py); pan.closePath(); chhaya(pan,{dy:18,blur:22,a:.3});
      const h=ice?IH:WH; if(ice) himani(rrect(hx-BW/2,py-h,BW,h,10),hx-BW/2,py-h,BW,h,{seed:5,lw:10}); else { const g=rrect(hx-BW/2,py-h-34,BW,h+34,10); fillp(g,'rgba(255,255,255,.3)'); clipTo(g,()=>pani(hx-BW/2,hx+BW/2,py-h,py+4,t,{amp:4})); line(g,10); seg([[hx-BW/2+26,py-h+40],[hx-BW/2+26,py-40]],12,C.white,.7); }
      if(ice&&jg>-.1){ const e=span(jg,-.1,.2); fade(e,()=>{ const p=rrect(hx-BW/2,py-IH,BW,IH-WH,6); fillp(p,C.mustard,.9); line(p,9); }); }
      shape(pan,lin(0,py,0,py+60,'#FFE9A6','#E0A02A','#8A5A10'),{off:0,lw:11}); });
    const yl=332+630-WH; if(jg>-.1) stroke([[118,yl],[lerp(118,1000,span(jg,-.1,.2)),yl]],{lw:9,dash:[6,22],color:C.ink});
    if(zy>-.1){ const b=8*Math.sin(t*9); arrow(862,yl-190,862,yl-46+b,span(zy,-.1,.15),{color:C.red,lw:28}); }
  }); });
  if(go>0){ const SY=lerp(1500,620,go), S=540, k=ease.in(span(is,.20,.48)), H=S*1.0, top=SY-H/12, y0=lerp(-1250,0,k)+(is>.48?70*Math.exp(-(is-.48)*3.4)*Math.sin((is-.48)*9):0)+6*Math.sin(t*3);
    at(0,0,{},()=>{ const X=540-S/2, b=rrect(X,top+y0-(is<.2?2000:0),S,H,46);
      pani(-60,1140,SY,2300,t,{amp:11,cols:['#8BE3F7','#3FB6E8','#1268A8','#0A3566']}); if(is>.2) chhaya(b,{dy:14,blur:30,a:.22}); if(is>.2) himani(b,X,top+y0,S,H,{seed:12,lw:13});
      clipTo(b,()=>{ const q=taral(-60,1140,SY,t,11); fillp(path([...q,[1140,2300],[-60,2300]]),lin(0,SY,0,1300,'rgba(110,210,242,.34)','rgba(20,104,168,.50)')); for(let i=1;i<12;i++) seg([[X,top+y0+H*i/12],[X+S,top+y0+H*i/12]],i===1?0.1:4,'#2A7FB0',.5*span(tr,-.15,.15)); });
      line(b,13); seg(taral(-60,1140,SY,t,11),9); for(let i=0;i<16;i++){ const u=fr(t*.35+rnd(i,2)); line(circle(1080*rnd(i,3)+Math.sin(t*2+i)*10,lerp(1900,SY+50,u),6+9*rnd(i,4)),5,'#DDF8FF',.6*Math.sin(u*Math.PI)); }
      for(let i=0;i<2;i++) ring(540,SY,620,span(is,.46+i*.12,1.1+i*.12),C.white,14,.12); chheenta(540,SY,is-.46,{n:12,pw:560,r:18,w:330});
      if(tr>-.1) [-1,1].forEach(d=>arrow(540+d*390,1230,540+d*390,960+14*Math.sin(t*7),span(tr,-.1,.2),{color:C.white,lw:34})); });
    if(tr>.02){ tag('1 हिस्सा ऊपर',540,430,104,{fill:C.mustard,s:pop(tr,.02),r:-.02}); } if(tr>.28) tag('11 हिस्से नीचे',540,870,92,{fill:'#7FDCF5',s:pop(tr,.28),r:.02}); }
  if(go<.3){ if(ut>-.06) tag('वज़न बराबर',540,1120,96,{fill:C.white,s:pop(ut,-.06)*(1-span(jg,-.2,-.06))*(1-go*3),r:-.02}); if(zy>-.06) tag('ज़्यादा जगह',812,412,76,{fill:C.mustard,s:pop(zy,-.06)*(1-span(is,-.2,-.08)),r:.03}); }
};

/* ----- 8. the same push cracks a full bottle; leave some room ----- */
const BP=(w,top=430)=>{ const p=new Path2D(); p.moveTo(-54,top); p.lineTo(54,top); p.lineTo(54,top+120); p.bezierCurveTo(60,top+220,w,top+230,w,top+350); p.lineTo(w,1180); p.quadraticCurveTo(w,1214,w-34,1214); p.lineTo(-w+34,1214); p.quadraticCurveTo(-w,1214,-w,1180); p.lineTo(-w,top+350); p.bezierCurveTo(-w,top+230,-60,top+220,-54,top+120); p.closePath(); return p; };
SCENES.botal=s=>{
  const t=s.T, ph=s.word('b1','फैलाव'), fz=s.word('b1','फ्रीज़र'), lb=s.word('b1','लबालब'), bo=s.word('b1','बोतल'), fo=s.word('b1','फोड़'), th=s.word('b1','थोड़ी'), jg=s.word('b1','जगह'), ch=s.word('b1','छोड़िए'), hit=fo+.02;
  full(lin(0,0,0,1920,'#F3ECFF','#C9B8F5','#7A63C4')); const sh=dhakka(hit,.35,13), sl=ease.io(span(th,-.28,.12));
  at(sh,0,{},()=>{ /* freezer: ribbed walls, lamp, frosty shelf, icicles */ for(let i=0;i<9;i++) seg([[40+i*125,-50],[40+i*125,1230]],8,'#A995E6',.35); fillp(circle(540,150,420),rad(540,150,420,'rgba(255,255,255,.95)','rgba(255,255,255,0)'));
    fillp(rrect(-60,1222,1200,900,0),lin(0,1222,0,1920,'#E9F6FF','#8FA8E0','#4B4A9E')); seg([[-60,1222],[1140,1222]],12); for(let i=0;i<9;i++) fillp(ov(20+i*135,1226,92,22+10*rnd(i,2)),'#FFFFFF'); 
    { const ic=new Path2D(); ic.moveTo(-60,-40); ic.lineTo(-60,140); for(let i=0;i<12;i++){ const x=-60+i*100, d=(i<4||i>7?70:22)+70*rnd(i,5)*(i<4||i>7?1:.4); ic.bezierCurveTo(x+22,150,x+34,150+d*.5,x+44,150+d); ic.quadraticCurveTo(x+50,162+d,x+56,150+d); ic.bezierCurveTo(x+66,150+d*.5,x+78,150,x+100,140); } ic.lineTo(1200,-40); ic.closePath(); shape(ic,lin(0,0,0,300,'#FFFFFF','#BFE6F5'),{off:0,lw:9}); }
    for(let i=0;i<22;i++){ const u=fr(t*.09+rnd(i,3)); at(1080*rnd(i,4)+30*Math.sin(t+i),lerp(160,1200,u),{r:t+i,a:.9*Math.sin(u*Math.PI)},()=>{ for(let k=0;k<3;k++) at(0,0,{r:k*Math.PI/3},()=>seg([[-11,0],[11,0]],4,'#FFFFFF')); }); } });
  /* bottle 1: glass, full to the top */
  if(sl<1) at(540-1100*sl+sh,0,{},()=>{ const sk=(fo>-.45&&fo<0)?Math.sin(t*70)*5*span(fo,-.45,0):0; at(sk,0,{},()=>{ const b=BP(170), k=ease.io(span(ph,-.1,ph-fo+.0+0)), kk=clamp((ph+.1)/((ph-fo)+.1)); fillp(ov(0,1222,220,24),'#3A2A78',.35); chhaya(b,{dy:16,blur:28,a:.26}); fillp(b,lin(-170,0,170,0,'#D9F4E6','#F4FFF8','#A9DCC4'));
      clipTo(b,()=>{ pani(-180,180,hit<0?452:452,1230,t,{amp:2,lw:0}); const q=1-ease.io(kk); /* ice grows in from the walls */ const core=BP(Math.max(.1,170*q),452+300*(1-q)); const ring1=new Path2D(); ring1.rect(-200,440,400,800); if(kk>0) fade(span(kk,0,.15),()=>{ ctx.save(); const all=new Path2D(); all.rect(-200,440,400,800); if(q>.05){ const c2=new Path2D(); c2.rect(-200,440,400,800); c2.addPath(core,new DOMMatrix([Math.max(.02,q),0,0,1,0,0])); ctx.clip(c2,'evenodd'); } himani(all,-180,440,360,790,{lw:0,seed:21}); ctx.restore(); }); });
      if(hit<0){ [-1,1].forEach(d=>[820,960,1100].forEach((y,i)=>arrow(d*(70),y,d*(146+8*Math.sin(t*9+i)),y,span(ph,-.05+i*.05,.25+i*.05),{color:C.red,lw:22}))); }
      line(b,13); seg([[-126,820],[-126,1130]],18,C.white,.85); shape(rrect(-68,372,136,72,14),lin(-68,0,68,0,'#FF8A6A','#D8402C','#8E1F16'),{off:0,lw:11}); for(let i=0;i<5;i++) seg([[-46+i*23,386],[-46+i*23,430]],5,'#6E140C',.6);
      if(lb>-.1&&hit<0){ line(ov(0,478,88+7*Math.sin(t*8),50),11,C.red,span(lb,-.1,.1)); }
      if(hit>0){ const e=span(hit,0,.07), cr=[[[-20,700],[36,780],[-24,850],[54,930],[-10,1010],[40,1100],[0,1200]],[[36,780],[120,760],[170,800]],[[-24,850],[-110,880],[-170,850]],[[54,930],[130,970],[170,950]],[[-10,1010],[-100,1040],[-170,1090]],[[-20,700],[-70,640],[-130,650]]]; cr.forEach(q=>{ const n=Math.max(2,Math.ceil(q.length*e)); seg(q.slice(0,n),20); seg(q.slice(0,n),8,C.white); });
        for(let i=0;i<16;i++){ const d=i%2?1:-1, v=Math.min(hit,1.2), a=(rnd(i,6)-.5)*1.5, x=d*(160+ (380+300*rnd(i,7))*v*Math.cos(a)), y=720+440*rnd(i,8)+Math.sin(a)*420*v+760*v*v; if(y<1250) at(x,y,{r:i+v*9},()=>shape(path([[-24,12],[4,-26],[24,16]]),'#D9F4E6',{off:0,lw:6})); } } }); });
  if(hit>-.02&&sl<.5) sitara('कड़ाक!',822,500,pop(hit,-.02,.3)*(1-span(th,-.3,-.12)),{size:92,r:.08}); if(lb>-.06&&hit<0) { tag('लबालब',842,478,86,{fill:'#7FDCF5',s:pop(lb,-.06)*(1-span(fo,-.12,0)),r:.03}); }
  if(fz>-.06&&lb<0) tag('फ्रीज़र',842,478,98,{fill:C.white,s:pop(fz,-.06)*(1-span(lb,-.16,-.04)),r:-.03});
  /* bottle 2: with room at the top, the ice has somewhere to go */
  if(sl>0) at(540+1100*(1-sl),0,{},()=>{ const b=BP(178), f=ease.io(span(th,-.05,.55)), y=lerp(806,752,ease.io(span(jg,-.1,.6))); fillp(ov(0,1222,226,24),'#3A2A78',.35); chhaya(b,{dy:16,blur:28,a:.26}); fillp(b,lin(-178,0,178,0,'#DFF4FF','#FFFFFF','#B9DDF2')); clipTo(b,()=>{ if(f<1) pani(-190,190,y,1230,t,{amp:4}); himani(rrect(-200,y,400,480,0),-180,y,360,470,{a:f,lw:0,seed:27}); seg([[-200,y],[200,y]],9,C.ink,f); const e=span(jg,-.1,.15); if(e>0){ const g=new Path2D(); g.rect(-200,440,400,y-446); fade(e*(.55+.25*Math.sin(t*7)),()=>fillp(g,'#FFD23E')); } }); line(b,13); [900,985,1070].forEach(yy=>seg([[-172,yy],[172,yy]],6,'#3C7FB0',.45)); seg([[-132,840],[-132,1140]],18,C.white,.85); shape(rrect(-68,372,136,72,14),lin(-68,0,68,0,'#8BE3F7','#1C7FC4','#0F4F8F'),{off:0,lw:11}); for(let i=0;i<5;i++) seg([[-46+i*23,386],[-46+i*23,430]],5,'#08305F',.6); });
  if(jg>-.06){ tag('खाली जगह',830,470,74,{fill:C.mustard,s:pop(jg,-.06),r:.03}); arrow(760,540,640,650,span(jg,.05,.25),{color:C.ink,lw:20}); }
  if(ch>-.04) at(226,690,{s:pop(ch,-.04),r:-.04},()=>{ shape(circle(0,0,104),lin(0,-104,0,104,'#8FE07A','#3E9A44'),{off:7,lw:12}); seg([[-48,4],[-14,42],[52,-38]],40); seg([[-48,4],[-14,42],[52,-38]],22,C.white); });
};

/* ----- 9. Anchar lake, Kashmir: ice above, water and fish below ----- */
function pahad(y,h,seed,col,snow,n=7){ const q=[[-300,y]], W0=1700; for(let i=0;i<=n*2;i++) q.push([-300+W0*i/(n*2),y-h*(i%2?.72+.38*rnd(i,seed):.30+.16*rnd(i,seed+1))]); q.push([1400,y]); const p=path(q); fillp(p,col); clipTo(p,()=>{ for(let i=1;i<=n*2;i+=2){ const [x,yy]=q[i+1], d=h*.34; fillp(path([[x,yy-10],[x+d*.9,yy+d],[x+d*.45,yy+d*.74],[x+d*.12,yy+d*1.12],[x-d*.25,yy+d*.7],[x-d*.55,yy+d*1.0],[x-d*.95,yy+d*.86]]),snow); } }); line(p,7,C.ink,.75); }
function ghaas(x,y,h,t,col){ for(let i=0;i<4;i++){ const q=[]; for(let k=0;k<=6;k++) q.push([x+i*20-30+Math.sin(t*1.6+k*.8+i)*(k*4.5),y-h*(.7+.3*rnd(i,x))*k/6]); line(mod(q),20); line(mod(q),11,col); } }
function naav(x,y,s){ at(x,y,{s},()=>{ const b=new Path2D(); b.moveTo(-330,-56); b.quadraticCurveTo(-290,34,-190,40); b.lineTo(190,40); b.quadraticCurveTo(300,34,350,-70); b.quadraticCurveTo(230,-16,60,-14); b.lineTo(-110,-14); b.quadraticCurveTo(-250,-16,-330,-56); b.closePath(); chhaya(b,{dy:12,blur:18,a:.35}); shape(b,lin(0,-60,0,40,'#D98A4A','#8A4B2A','#4A2413'),{off:0,lw:11}); seg([[-270,2],[-180,14],[190,14],[290,-10]],6,'#3A1A0C',.6); seg([[-120,-14],[-120,8]],14,'#4A2413'); seg([[80,-14],[80,8]],14,'#4A2413'); }); }
SCENES.jheel=s=>{
  const t=s.T, ks=s.word('d1','कश्मीर'), an=s.word('d1','आंचार'), cl=s.word('d1','चलिए'), ma=s.word('d1','मछुआरे'), up=s.word('d1','ऊपर'), jm=s.word('d1','जमी'), ka=s.word('d1','काटकर'), ne=s.word('d1','नीचे'), ml=s.word('d1','मछली'), pk=s.word('d1','पकड़ते'), SY=900, TH=104, HX0=430, HX1=650;
  full('#F7B7A3'); const dn=ease.io(span(cl,.15,ma>-9?cl-ma+.0+.35>.16?.95:.95:.95)), fy=lerp(690,1130,dn), z=lerp(1.02,1.0,dn)+.008*s.t;
  cam(z,540,fy,540,770,()=>{
    fillp(rrect(-400,-900,1900,1810,0),lin(0,-100,0,900,'#7FA6E8','#F5B7C4','#FFE0B0')); fillp(circle(800,430,300),rad(800,430,300,'rgba(255,250,214,.95)','rgba(255,236,170,0)')); shape(circle(800,430,76),rad(780,410,100,'#FFFDE8','#FFD97A'),{off:0,lw:9});
    for(let i=0;i<4;i++){ const x=fr(rnd(i,3)+t*.008)*1500-200; fillp(ov(x,330+70*i,150,17),'#FFFFFF',.55); }
    pahad(880,520,2,'#8FA0D6','#FFFFFF',5); pahad(890,330,6,'#5F78B8','#EAF4FF',7);
    /* bare poplars on the far bank */ fillp(rrect(-400,852,1900,60,0),'#DCE9F5'); for(let i=0;i<10;i++){ const x=-60+i*130+40*rnd(i,1), h=130+90*rnd(i,2); seg([[x,866],[x,866-h]],9,'#4A3550'); for(let k=0;k<5;k++){ const y=866-h*(.3+k*.15), l=30-k*3; seg([[x,y],[x-l*.5,y-l]],5,'#4A3550'); seg([[x,y-8],[x+l*.5,y-8-l]],5,'#4A3550'); } }
    /* water below */ fillp(rrect(-400,SY+20,1900,2200,0),lin(0,SY,0,1900,'#4FC3DE','#1F86B8','#0D4A82','#07264F'));
    const cut=span(ka,-.12,.16), lift=ease.back(span(ka,.14,.56)); if(lift>0) fade(.6*clamp(lift),()=>fillp(path([[HX0+8,SY],[HX1-8,SY],[HX1+190,1800],[HX0-190,1800]]),lin(0,SY,0,1800,'rgba(255,250,210,.85)','rgba(255,250,210,0)')));
    { const bd=[[-400,1690]]; for(let i=0;i<=16;i++) bd.push([-400+i*120,1690+34*Math.sin(i*1.3)+20*rnd(i,2)]); for(let i=0;i<11;i++) ghaas(-20+i*116,1700+20*Math.sin(i),130+130*rnd(i,4),t+i,i%2?'#3E9A6A':'#2C7A5C'); const q=mod(bd); const p=new Path2D(q); p.lineTo(1520,2900); p.lineTo(-400,2900); p.closePath(); fillp(p,lin(0,1690,0,2250,'#8A6A4E','#4A3440','#2A2034')); line(q,9); for(let i=0;i<14;i++) shape(ov(60+i*78,1760+50*rnd(i,7),20+14*rnd(i,8),12+7*rnd(i,9)),'#B09070',{off:0,lw:6}); } for(let i=0;i<20;i++){ const u=fr(t*.16+rnd(i,5)); line(circle(1080*rnd(i,6),lerp(1800,SY+TH+20,u),5+8*rnd(i,7)),4,'#CFF4FF',.6*Math.sin(u*Math.PI)); }
    /* fish */ const caught=span(pk,-.25,.45); const F=[[200,1270,.72,1],[860,1330,.86,-1],[300,1480,.62,1],[760,1180,.58,-1]]; F.forEach(([x,y,sc,d],i)=>{ const X=fr((x+d*t*(46+12*i)+4000)/1500)*1500-210; fade(span(dn,.25,.6),()=>machhli(X,y+16*Math.sin(t*1.4+i*2),sc*(1+.08*Math.sin(Math.max(0,ml)*9)*Math.exp(-Math.max(0,ml)*3)),d,t,i%2?['#E6EEF5','#9FB6CC','#55708F']:['#FFD08A','#F2803A','#B8421E'],i)); });
    /* ice sheet with a hole */ const sheet=()=>{ const a=-400, b=1500, q=[[a,SY],[b,SY]]; for(let i=30;i>=0;i--) q.push([lerp(a,b,i/30),SY+TH+(i%2?8:-6)*(1+rnd(i,4))]); const p=path(q); fillp(p,lin(0,SY,0,SY+TH,...BARF)); clipTo(p,()=>{ for(let i=0;i<26;i++){ const x=-380+i*74, y=SY+TH*rnd(i,5), w=50+40*rnd(i,6); fillp(path([[x-w,y-20],[x,y-46],[x+w,y+8],[x-8,y+44]]),i%2?'#FFFFFF':'#8FCFEA',i%2?.4:.3); if(i%3===0) seg([[x,y+26],[x+30,y-10]],5,'#FFFFFF',.8); } }); line(p,10); fillp(rrect(a,SY-9,b-a,20,8),'#FFFFFF'); };
    const hole=new Path2D(); hole.rect(HX0,SY-40,HX1-HX0,TH+80); const out=new Path2D(); out.rect(-400,SY-60,HX0+400,TH+140); out.rect(HX1,SY-60,1500-HX1,TH+140);
    if(ka<-.12) sheet(); else { clipTo(out,sheet); [HX0,HX1].forEach(x=>seg([[x,SY-4],[x,SY+TH]],10)); }
    if(lift>0){ const q=taral(HX0+6,HX1-6,SY+14,t,4); fillp(path([...q,[HX1-6,SY+TH],[HX0+6,SY+TH]]),'#6FD3F2',.6); seg(q,8); }
    /* the block that is sawn out */
    if(ka>=-.12){ const mv=clamp(span(ka,.16,.72)), cx=(HX0+HX1)/2, cy=SY+TH/2, bx=lerp(cx,850,clamp(span(ka,.34,.72))), by=lerp(cy,SY-TH/2-10,clamp(span(ka,.14,.6)))-150*Math.sin(mv*Math.PI); at(bx,by,{r:.10*Math.sin(mv*Math.PI)},()=>{ ctx.translate(-cx,-cy); clipTo(hole,sheet); [HX0+5,HX1-5].forEach(x=>seg([[x,SY-4],[x,SY+TH]],10)); seg([[HX0+5,SY-8],[HX1-5,SY-8]],8); }); }
    if(ka>-.2&&cut<1) [HX0,HX1].forEach((x,i)=>{ const y=lerp(SY-30,SY+TH+10,cut)+20*Math.sin(t*40+i); seg([[x,SY-14],[x,Math.min(y,SY+TH)]],14,C.red); for(let k=0;k<6;k++) fillp(circle(x+(rnd(k,t*9|0)-.5)*90,SY-20-60*rnd(k,(t*9|0)+2),7),C.white); });
    if(lift>0) chheenta(540,SY+30,ka-.2,{n:8,pw:420,r:13,w:80}); naav(196,SY-36,.60); /* net and pole lying in the boat, then lowered */ 
    if(ne>-.2){ const d=ease.io(span(ne,-.2,.35)), r=ease.io(span(pk,.0,.55)), ny=lerp(lerp(SY-520,1210,d),1010,r); seg([[540,ny-60],[610,ny-1100]],30); seg([[540,ny-60],[610,ny-1100]],16,'#C98A4B'); const nt=new Path2D(); nt.moveTo(540-118,ny-60); nt.bezierCurveTo(540-120,ny+110,540+120,ny+110,540+118,ny-60); nt.closePath(); fillp(nt,'rgba(255,255,255,.22)'); if(caught>0) machhli(lerp(330,540,ease.io(caught)),lerp(1310,ny+6,ease.io(caught)),.62,1,t*1.4,['#FFE08A','#F2A63A','#B8621E'],7); clipTo(nt,()=>{ for(let i=-6;i<8;i++){ seg([[540+i*36-150,ny-70],[540+i*36+50,ny+110]],5,'#FFF6DC',.9); seg([[540+i*36+150,ny-70],[540+i*36-50,ny+110]],5,'#FFF6DC',.9); } }); line(nt,8); line(ov(540,ny-60,118,26),18); line(ov(540,ny-60,118,26),8,'#FFD65C'); }
  });
  if(ks>-.06) tag('कश्मीर',300,330,118,{fill:C.white,s:pop(ks,-.06)*(1-span(an,-.16,-.03)),r:-.03}); if(an>-.06) tag('आंचार झील',400,330,110,{fill:C.mustard,s:pop(an,-.06)*(1-span(ma,-.15,.05)),r:-.03});
  if(jm>-.1&&ka<.1) tag('ऊपर बर्फ़',776,390,104,{fill:C.white,s:pop(jm,-.1)*(1-span(ka,-.12,.02)),r:.03}); if(ne>-.05) tag('नीचे पानी',284,1200,98,{fill:'#7FDCF5',s:pop(ne,-.05),r:-.03});
};

/* ----- 10. ice is spread-out water; it becomes the lake's roof ----- */
SCENES.ant=s=>{
  const t=s.T, ya=s.word('e1','यानी'), fl=s.word('e1','फैला'), hu=s.word('e1','पानी'), vh=s.word('e1','वह'), db=s.word('e1','डूबती'), nh=s.word('e1','नहीं'), jh=s.word('e1','झील'), ct=s.word('e1','छत'), bn=s.word('e1','बनती');
  full(lin(0,0,0,1300,'#1B1046','#5A2280','#C2568A')); for(let i=0;i<46;i++) fillp(circle(1080*rnd(i,1),640*rnd(i,2),2.4+3.4*rnd(i,3)),C.white,.45+.45*Math.sin(t*2+i*2)); shape(circle(880,330,70),rad(860,310,90,'#FFFDF0','#FFE9A6'),{off:0,lw:9}); fillp(circle(880,330,230),rad(880,330,230,'rgba(255,240,190,.35)','rgba(255,240,190,0)'));
  const rise=ease.io(span(vh,-.45,.15)), SY=lerp(1560,640,rise), sp=ease.out(span(jh,-.08,.85)), TH=120;
  /* lake */ if(rise>0){ at(0,SY-640,{},()=>{ pahad(650,250,4,'#3A2A78','#CDB8F0',6); }); pani(-60,1140,SY,2500,t,{amp:9*(1-sp),cols:['#3FD6C6','#149A9E','#0B5C78','#062A48'],lw:sp>.95?0:8});
    const gl=span(ct,-.2,.5); fade(.5*gl,()=>{ for(let i=0;i<5;i++){ const x=90+i*225+20*Math.sin(t*.6+i); fillp(path([[x,SY+TH],[x+80,SY+TH],[x+190,1500],[x-60,1500]]),lin(0,SY+TH,0,1500,'rgba(214,255,244,.55)','rgba(214,255,244,0)')); } });
    fade(rise,()=>{ const dy=SY-640; for(let i=0;i<10;i++) ghaas(20+i*118,1330+dy,110+150*rnd(i,4),t+i,i%2?'#57C27A':'#2F9A74'); const bd=[]; for(let i=0;i<=14;i++) bd.push([-60+i*90,1318+dy+22*Math.sin(i*1.5)+12*rnd(i,2)]); const q=mod(bd), p=new Path2D(q); p.lineTo(1200,2600+dy); p.lineTo(-60,2600+dy); p.closePath(); fillp(p,lin(0,1310+dy,0,1920+dy,'#6A4A7A','#3A2458','#1E1238')); line(q,9); [[260,960,.66,1],[820,1080,.80,-1],[560,1180,.52,1]].forEach(([x,y,sc,d],i)=>{ const X=fr((x+d*(t-40)*(60+14*i)+3000)/1500)*1500-210; machhli(X,y+14*Math.sin(t*1.5+i*2)+(SY-640),sc,d,t,[['#FFD08A','#F2803A','#B8421E'],['#FFB3C6','#EE5F8A','#9C2A58'],['#FFF0A8','#F2C23A','#B8821E']][i],i+3); }); }); }
  /* drop -> crystal plate */ const g=ease.back(span(fl,-.06,.40)), c=span(fl,-.06,.25), fall=ease.in(span(vh,-.05,.22)), bob=vh>.22?60*Math.exp(-(vh-.22)*3.2)*Math.sin((vh-.22)*9):0, y=lerp(640,SY+58,fall)+bob*(1-sp)+5*Math.sin(t*3)*(1-sp);
  const flat=ease.io(span(vh,-.05,.25)), R=lerp(168,252,g);
  if(sp<=0||true){ const w=lerp(R*.94,820,sp), h=lerp(lerp(R,70,flat),TH/2,sp); const top=sp>0?lerp(y-h,SY-14,sp):y-h;
    if(c<1&&ya>-.2) at(540,y-10,{s:pop(s.t,-.05,.35),a:1-c},()=>{ const D=new Path2D(); D.moveTo(0,-250); D.bezierCurveTo(54,-150,160,-50,160,66); D.arc(0,66,160,0,Math.PI); D.bezierCurveTo(-160,-50,-54,-150,0,-250); D.closePath(); chhaya(D,{dy:20,blur:34}); shape(D,lin(0,-250,0,226,...PANI),{off:0,lw:12}); fillp(ov(-74,44,20,58,.25),C.white,.85); });
    if(c>0) fade(c,()=>{ const q=flat<1?[0,1,2,3,4,5].map(i=>{ const a=-Math.PI/2+i*TAU/6; return [540+Math.cos(a)*R,y+Math.sin(a)*R]; }):null, fl2=(a,b)=>lerp(a,b,flat); const sq=[[540,top],[540+w,top],[540+w,top+2*h],[540,top+2*h],[540-w,top+2*h],[540-w,top]], p=path(q?q.map((v,i)=>[fl2(v[0],sq[i][0]),fl2(v[1],sq[i][1])]):sq);
      if(sp<=0&&flat<.5) chhaya(p,{dy:20,blur:34}); himani(p,540-Math.max(w,R),top,2*Math.max(w,R),2*h,{seed:14,lw:12}); if(flat<1) fade(1-flat,()=>{ for(let k=1;k<=2;k++){ const r=R*(k===1?.66:.34); line(path([0,1,2,3,4,5].map(i=>{ const a=-Math.PI/2+i*TAU/6; return [540+Math.cos(a)*r,y+Math.sin(a)*r]; })),8,'#3C9FCB',.8); } for(let i=0;i<6;i++){ const a=-Math.PI/2+i*TAU/6; seg([[540+Math.cos(a)*R*.34,y+Math.sin(a)*R*.34],[540+Math.cos(a)*R*.95,y+Math.sin(a)*R*.95]],7,'#3C9FCB',.7); } });
      if(flat>=1&&sp>0){ fillp(rrect(540-w,top-10,2*w,22,10),C.white); } }); }
  if(fl>-.05&&vh<0){ for(let i=0;i<6;i++){ const a=i*TAU/6+Math.PI/6*0, r0=R+26, r1=R+108+10*Math.sin(t*8); arrow(540+Math.cos(a)*r0,640+Math.sin(a)*r0,540+Math.cos(a)*r1,640+Math.sin(a)*r1,span(fl,.02,.25)*(vh<-.1?1:0),{color:C.mustard,lw:26}); } }
  if(rise>.5){ for(let i=0;i<2;i++) ring(540,SY,520,span(vh,.2+i*.12,.9+i*.12),C.white,13,.14); chheenta(540,SY,vh-.2,{n:10,pw:420}); }
  /* snow on the roof during the tail */ for(let i=0;i<24;i++){ const u=fr(t*.13+rnd(i,8)); fillp(circle(1080*rnd(i,9)+24*Math.sin(t*1.3+i),lerp(-40,SY-20,u),4+5*rnd(i,10)),C.white,.85*span(jh,-.2,.4)*(1-span(u,.94,1))); }
  if(hu>-.3) tag('फैला हुआ पानी',540,1070,100,{fill:C.mustard,s:pop(hu,-.3)*(1-span(vh,-.5,-.3)),r:-.02}); if(ct>-.06) tag('झील की छत',470,430,126,{fill:C.white,s:pop(ct,-.06)*(1+.03*Math.sin(t*5)),r:-.03});
};
