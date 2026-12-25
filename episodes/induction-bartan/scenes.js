/* Induction episode: why iron heats and aluminium does not. Drawing area: y 230-1290. Captions sit at y ~1410. */

/* ----- colours and props for this episode ----- */
const ALU='#E3E9EB', ALUD='#B3C0C6', IRON='#54525F', IROND='#35333E', HOT='#FF4F24', GLOW='#FFC23A', CU='#E08443', CUD='#9A4A1F', GLASS='#2E2A38', SPARK='#FFD84A', POLE='#2F6FD0';
const hexRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const blend=(a,b,p)=>{ const x=hexRgb(a),y=hexRgb(b),q=clamp(p); return '#'+x.map((v,i)=>Math.round(lerp(v,y[i],q)).toString(16).padStart(2,'0')).join(''); };
const frac=v=>v-Math.floor(v);
const oval=(x,y,rx,ry)=>{ const p=new Path2D(); p.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,Math.PI*2); return p; };
/* induction stove; 0,0 = middle of the glass. d = depth of the glass on screen */
function chulha(w,{d=w*.2,on=1,ring=0,t=0,base=true}={}){
  const f=w*.1; if(base){ shape(rrect(-w/2,d/2-6,w,f,16),C.steel,{off:0}); shape(circle(-w*.41,d/2+f*.45,f*.17),on>.5?'#4FD16A':'#6B6472',{lw:5,off:0});
    shape(rrect(-w*.16,d/2+f*.2,w*.32,f*.5,8),C.ink,{lw:0,off:0}); [0,1,2].forEach(i=>{ ctx.fillStyle=on>.5?HOT:'#4B4454'; ctx.fillRect(-w*.12+i*w*.09,d/2+f*.36,w*.055,f*.18); }); [.3,.38].forEach(k=>shape(circle(w*k,d/2+f*.45,f*.16),C.white,{lw:5,off:0})); }
  shape(path([[-w*.43,-d/2],[w*.43,-d/2],[w/2,d/2],[-w/2,d/2]]),GLASS,{off:0});
  shape(oval(0,0,w*.33,d*.36),null,{lw:6,ink:ring?blend('#7C7488',SPARK,.5+.5*Math.sin(t*7)):'#7C7488'}); stroke([[-w*.38,-d*.36],[-w*.3,-d*.36]],{lw:7,color:C.white,alpha:.5}); }
/* flat iron tawa; 0,0 = resting point, heat 0..1 */
function tawa(w,heat=0,t=0){ const ry=w*.12, c=blend(IRON,HOT,heat); stroke([[w*.42,-w*.07],[w*.74,-w*.17]],{lw:44}); stroke([[w*.42,-w*.07],[w*.74,-w*.17]],{lw:26,color:C.brown});
  const b=new Path2D(); b.ellipse(0,0,w*.5,ry,0,0,Math.PI); b.lineTo(-w*.5,-w*.075); b.ellipse(0,-w*.075,w*.5,ry,0,Math.PI,0,true); b.closePath(); shape(b,blend(IROND,'#C42E12',heat),{off:0}); shape(oval(0,-w*.075,w*.5,ry),c,{off:0});
  if(heat>0){ ctx.save(); ctx.globalAlpha=heat*(.8+.2*Math.sin(t*6)); ctx.fillStyle='#FF8A2E'; ctx.fill(oval(0,-w*.075,w*.37,ry*.7)); ctx.fillStyle=GLOW; ctx.fill(oval(0,-w*.075,w*.2,ry*.36)); ctx.restore(); } else stroke([[-w*.3,-w*.1],[-w*.12,-w*.125]],{lw:8,color:C.steelDark}); }
/* aluminium patila; 0,0 = middle of the base */
function patila(w,{col=ALU,t=0,water=true,h=w*.6}={}){ const b=new Path2D(); b.moveTo(-w*.42,-h); b.bezierCurveTo(-w*.4,-h*.84,-w*.52,-h*.7,-w*.5,-h*.4); b.bezierCurveTo(-w*.48,-h*.08,-w*.36,0,-w*.28,0); b.lineTo(w*.28,0); b.bezierCurveTo(w*.36,0,w*.48,-h*.08,w*.5,-h*.4); b.bezierCurveTo(w*.52,-h*.7,w*.4,-h*.84,w*.42,-h); b.closePath(); shape(b,col,{off:0});
  ctx.save(); ctx.clip(b); ctx.fillStyle=ALUD; ctx.globalAlpha=.75; ctx.beginPath(); ctx.ellipse(w*.34,-h*.3,w*.17,h*.62,.12,0,7); ctx.fill(); ctx.restore(); stroke([[-w*.4,-h*.6],[-w*.41,-h*.32]],{lw:15,color:C.white}); [.52,.44].forEach(k=>{ ctx.save(); ctx.strokeStyle='#8C9AA1'; ctx.lineWidth=5; ctx.beginPath(); ctx.ellipse(0,-h*k-h*.06,w*.46,w*.05,0,.35,Math.PI-.35); ctx.stroke(); ctx.restore(); }); shape(b,null);
  shape(oval(0,-h,w*.49,w*.1),col,{off:0}); const m=oval(0,-h,w*.4,w*.072); shape(m,water?C.water:ALUD,{lw:7,off:0}); if(water){ ctx.save(); ctx.clip(m); stroke([...Array(9)].map((_,i)=>[-w*.3+i*w*.075,-h+Math.sin(i+t*3)*5]),{lw:6,color:C.white,alpha:.8}); ctx.restore(); } }
/* iron kadhai with two ring handles; heat 0..1 glows from the base up */
function kadhai(w,heat=0,t=0){ const h=w*.42; [-1,1].forEach(d=>{ ctx.save(); ctx.strokeStyle=C.ink; ctx.lineWidth=34; ctx.beginPath(); ctx.arc(d*w*.53,-h*.86,w*.075,0,7); ctx.stroke(); ctx.strokeStyle=IRON; ctx.lineWidth=17; ctx.stroke(); ctx.restore(); });
  const b=new Path2D(); b.moveTo(-w*.5,-h); b.bezierCurveTo(-w*.47,-h*.3,-w*.34,0,-w*.24,0); b.lineTo(w*.24,0); b.bezierCurveTo(w*.34,0,w*.47,-h*.3,w*.5,-h); b.closePath(); shape(b,IRON,{off:0});
  if(heat>0){ ctx.save(); ctx.clip(b); const g=ctx.createLinearGradient(0,0,0,-h*1.05*(.25+.75*heat)); g.addColorStop(0,GLOW); g.addColorStop(.28,HOT); g.addColorStop(.7,'rgba(255,79,36,.55)'); g.addColorStop(1,'rgba(255,79,36,0)'); ctx.globalAlpha=Math.min(1,heat*1.4)*(.92+.08*Math.sin(t*7)); ctx.fillStyle=g; ctx.fillRect(-w,-h*1.2,2*w,h*1.3); ctx.restore(); } stroke([[-w*.4,-h*.76],[-w*.34,-h*.42]],{lw:13,color:C.steel,alpha:.8}); shape(b,null);
  shape(oval(0,-h,w*.5,w*.1),IROND,{off:0}); shape(oval(0,-h+6,w*.42,w*.072),'#E0912F',{lw:7,off:0}); for(let i=0;i<7;i++){ const u=frac(t*(.5+.3*rnd(i,3))+rnd(i,4)); if(heat>.3) shape(circle((rnd(i,5)-.5)*w*.66,-h+6+(rnd(i,6)-.5)*w*.07,(7+12*rnd(i,7))*Math.sin(u*Math.PI)),GLOW,{lw:4,off:0}); } }
/* heat: wavy lines going up */
function lehar(x,y,w,rise,t,amt,{n=5,color=HOT,lw=17}={}){ if(amt<=0)return; for(let i=0;i<n;i++){ const px=x+(n>1?(i/(n-1)-.5):0)*w, u=frac(t*.75+i*.37), y0=y-u*rise*.55, L=rise*.45*amt; const q=[...Array(12)].map((_,k)=>[px+Math.sin(k*.75+t*4+i)*13,y0-k/11*L]); ctx.save(); ctx.globalAlpha*=Math.sin(u*Math.PI)*amt; stroke(q,{lw:lw+12}); stroke(q,{lw,color}); ctx.restore(); } }
/* flat copper coil seen at a slant */
function kundli(R,turns,ky,p,t,live=0){ if(p<=0)return; const N=Math.round(turns*44*p), q=[...Array(N+1)].map((_,i)=>{ const u=i/(turns*44), a=u*turns*Math.PI*2, r=R*(.16+.84*u); return [Math.cos(a)*r,Math.sin(a)*r*ky]; }); if(q.length<2)return;
  stroke(q,{lw:30}); stroke(q,{lw:17,color:CU}); ctx.save(); ctx.translate(0,-3); stroke(q,{lw:4,color:'#F7C08D'}); ctx.restore();
  if(live>0){ ctx.save(); ctx.globalAlpha=live; ctx.setLineDash([26,70]); ctx.lineDashOffset=-t*330; ctx.strokeStyle=SPARK; ctx.lineWidth=13; ctx.lineCap='round'; ctx.stroke(path(q,false)); ctx.restore(); } }
/* bar magnet, centre 0,0, upright */
function chhad(w,h){ shape(rrect(-w/2,-h/2,w,h,12),HOT,{off:0,lw:0}); ctx.save(); ctx.clip(rrect(-w/2,-h/2,w,h,12)); ctx.fillStyle=C.red; ctx.fillRect(-w,-h,2*w,h); ctx.fillStyle=POLE; ctx.fillRect(-w,0,2*w,h); ctx.restore(); shape(rrect(-w/2,-h/2,w,h,12),null); stroke([[-w/2,0],[w/2,0]]); text('N',0,-h*.27,w*.72,{color:C.white}); text('S',0,h*.29,w*.72,{color:C.white}); }
/* spinning magnet with speed ghosts */
function ghoom(w,h,a,speed){ const g=Math.round(clamp(speed)*4); for(let i=g;i>0;i--) at(0,0,{r:a-i*.2,a:.17},()=>chhad(w,h)); at(0,0,{r:a},()=>chhad(w,h)); }
/* horseshoe magnet, tips at y=0 */
function naal(r){ const p=new Path2D(); p.moveTo(-r,0); p.lineTo(-r,-r*1.25); p.arc(0,-r*1.25,r,Math.PI,0); p.lineTo(r,0); ctx.save(); ctx.lineCap='butt'; ctx.strokeStyle=C.ink; ctx.lineWidth=r*.72+18; ctx.stroke(p); ctx.strokeStyle=C.red; ctx.lineWidth=r*.72; ctx.stroke(p); ctx.restore(); [-1,1].forEach(d=>shape(rrect(d*r-r*.36-4,-r*.5,r*.72+8,r*.5+5,4),C.white,{off:0})); ctx.save(); ctx.strokeStyle='#FF9C86'; ctx.lineWidth=11; ctx.lineCap='round'; ctx.beginPath(); ctx.arc(0,-r*1.25,r*1.17,3.5,4.4); ctx.stroke(); ctx.restore(); }
/* whirl of current: rings with arrow heads, slanted by ky */
function bhanwar(R,ky,t,amt,{color=SPARK,lw=20,rings=3,speed=3.2}={}){ for(let k=0;k<rings;k++){ const g=ease.back(span(amt,k*.2,k*.2+.5)); if(g<=0)continue; const r=R*(.3+.7*k/(rings-1||1))*g, a0=t*speed*(1.5-k*.28)+k*2.1; for(const o of [0,Math.PI]){ const q=[...Array(22)].map((_,i)=>{ const a=a0+o+i/21*2.2; return [Math.cos(a)*r,Math.sin(a)*r*ky]; }); stroke(q,{lw:lw+13}); stroke(q,{lw,color});
      const [x,y]=q[21], a=a0+o+2.2, dx=-Math.sin(a), dy=Math.cos(a)*ky, l=Math.hypot(dx,dy)||1, ux=dx/l, uy=dy/l, s=lw*1.75; shape(path([[x+ux*s*1.3,y+uy*s*1.3],[x-uy*s,y+ux*s*Math.max(.6,ky)],[x+uy*s,y-ux*s*Math.max(.6,ky)]]),color,{lw:7,off:0}); } } }
function bijli(x,y,s,a=1){ at(x,y,{s,a},()=>shape(path([[10,-90],[-52,14],[-8,14],[-24,92],[52,-22],[6,-22],[34,-90]]),SPARK,{lw:8,off:0})); }
function kaata(x,y,r,p,{lw=30,color=C.red}={}){ const a=span(p,0,.5), b=span(p,.5,1); [[lw+16,C.ink],[lw,color]].forEach(([w,c])=>{ if(a>0)stroke([[x-r,y-r],[x-r+2*r*a,y-r+2*r*a]],{lw:w,color:c}); if(b>0)stroke([[x+r,y-r],[x+r-2*r*b,y-r+2*r*b]],{lw:w,color:c}); }); }
function chamak(x,y,r0,p,n=9,color=SPARK){ if(p<=0||p>=1)return; for(let i=0;i<n;i++){ const a=i*Math.PI*2/n+.3, d=r0+p*110; stroke([[x+Math.cos(a)*d,y+Math.sin(a)*d],[x+Math.cos(a)*(d+44),y+Math.sin(a)*(d+44)]],{lw:14,color,alpha:1-p}); } }

/* ----- scenes ----- */
SCENES.chulha=s=>{
  const t=s.T, lo=s.word('h1','लोहे'), tp=s.word('h1','गरम'), al=s.word('h1','एल्युमिनियम'), th=s.word('h1','ठंडा'), ky=s.word('h1','क्यों'), hot=ease.io(span(tp,-.25,.45)), cut=748;
  /* split screen: hot half above, cool half below */
  bg(C.sky); ctx.save(); ctx.beginPath(); ctx.rect(-10,cut,1100,1300); ctx.clip(); rays(500,1080,C.white,{alpha:.3,rot:-t*.04}); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.moveTo(-10,-10); ctx.lineTo(1090,-10); ctx.lineTo(1090,cut-22); ctx.lineTo(-10,cut+22); ctx.closePath(); ctx.clip(); bg(blend('#F7D58A','#F59A2F',hot)); rays(500,520,blend('#FFF0C4','#FFE08A',hot),{alpha:.5,rot:t*.06}); ctx.restore(); stroke([[-20,cut+22],[1100,cut-22]],{lw:14});
  at(500,585,{s:pop(s.t+.4,0)},()=>chulha(640,{t,ring:hot>0?1:0})); const drop=ease.in(span(s.t,-.2,.2)), bn=s.t>.2?Math.exp(-(s.t-.2)*7)*Math.abs(Math.sin((s.t-.2)*16))*26:0;
  lehar(500,500,330,300,t,hot,{n:5}); at(500,lerp(60,600,drop)-bn,{},()=>tawa(470,hot,t)); 
  tag('लोहा',185,345,84,{fill:C.white,s:pop(lo,0),r:-.06}); if(tp>0) tag('गरम',880,350,96,{fill:C.red,color:C.white,s:pop(tp,0),r:.06});
  at(500,1155,{s:pop(s.t+.3,0)},()=>chulha(640,{t,ring:1})); const d2=ease.in(span(s.t,0,.42)), b2=(s.t>.42?Math.exp(-(s.t-.42)*7)*Math.abs(Math.sin((s.t-.42)*16))*22:0)+(al>0?Math.exp(-al*5)*Math.abs(Math.sin(al*13))*34:0), shv=th>0?Math.sin(t*46)*6*Math.exp(-th*1.6):0;
  { ctx.save(); ctx.beginPath(); ctx.rect(-10,cut+16,1100,1300); ctx.clip(); at(500+shv,lerp(700,1168,d2)-b2,{},()=>patila(420,{t})); ctx.restore(); }
  if(al>-.05) tag('एल्युमिनियम',500,822,58,{fill:C.white,s:pop(al,-.05),r:-.02}); if(th>-.05) tag('ठंडा',165,1000,88,{fill:'#5B8FE8',color:C.white,s:pop(th,-.05),r:-.08});
  if(ky>-.05) text('?',880,985,330*pop(ky,-.05),{color:C.red,outline:C.white,olw:.12});
};
SCENES.kundli=s=>{
  const t=s.T, ag=s.word('k1','आग'), no=s.word('k1','नहीं'), ta=s.word('k1','ताँबे'), ku=s.word('k1','कुंडली'); bg(C.cream); dots(C.red,{alpha:.13,dx:s.t*22});
  const w=860, d=330, up=ease.io(span(ta,-.3,.35)), Y=885, tilt=Math.sin(t*2)*.012;
  at(540,Y,{s:pop(s.t+.35,0)},()=>{ /* open box, then the glass that lifts off */
    if(up>0){ shape(path([[-w*.43,-d/2],[w*.43,-d/2],[w/2,d/2],[-w/2,d/2]]),'#5A4A3C',{off:0}); shape(path([[-w*.39,-d/2+26],[w*.39,-d/2+26],[w*.452,d/2-24],[-w*.452,d/2-24]]),'#3D3129',{lw:6,off:0}); at(0,0,{},()=>kundli(310,5,.41,ease.io(span(ta,-.05,.62)),t,span(ku,.1,.5))); }
    ctx.save(); ctx.translate(0,-up*395+Math.sin(t*3)*6*up); ctx.rotate(tilt*up*2); ctx.globalAlpha=1-.12*up; chulha(w,{d,on:1,t,base:false,ring:1}); ctx.restore();
    /* front of the stove stays put */ const f=w*.1; shape(rrect(-w/2,d/2-6,w,f,16),C.steel,{off:0}); shape(circle(-w*.41,d/2+f*.45,15),'#4FD16A',{lw:5,off:0}); shape(rrect(-w*.16,d/2+f*.2,w*.32,f*.5,8),C.ink,{lw:0,off:0}); [0,1,2].forEach(i=>{ ctx.fillStyle=HOT; ctx.fillRect(-w*.12+i*w*.09,d/2+f*.36,w*.055,f*.18); }); [.3,.38].forEach(k=>shape(circle(w*k,d/2+f*.45,14),C.white,{lw:5,off:0})); });
  const fl=pop(ag,-.3)*(1-ease.in(span(ta,-.28,-.02))); if(fl>0){ at(540,905,{s:fl},()=>flame(0,0,330,t,1)); if(no>-.05) at(540,790,{s:fl},()=>kaata(0,0,150,span(no,-.05,.25),{lw:42})); }
  if(up>.6) for(let i=0;i<3;i++){ const u=frac(t*1.1+i/3); arrow(200+i*340,785-u*60,200+i*340,725-u*60,1,{color:C.mustard,lw:20}); }
  if(up>.1) tag('काँच',190,290,76,{fill:C.white,s:pop(ta,.05),r:-.05}); if(ku>-.05) tag('ताँबे की कुंडली',540,1216,82,{fill:CU,color:C.white,s:pop(ku,-.05),r:-.02});
};
SCENES.palat=s=>{
  const t=s.T, bi=s.word('k2','बिजली'), mi=s.word('k2','मिलते'), ch=s.word('k2','चुंबक'), hr=s.word('k2','हर'), n=s.word('k2','20,000'), pl=s.word('k2','पलटता'); bg('#4A2F8F'); dots(C.white,{alpha:.1,dy:-s.t*26});
  const live=span(mi,-.1,.2), cx=540, cy=1080;
  at(cx,cy,{s:pop(s.t+.35,0)},()=>{ shape(oval(0,10,455,176),'#2C1C5C',{off:0}); kundli(410,5.5,.37,1,t,live); }); if(bi>0){ const z=1-span(ch,0,.25); [[120,860,1],[950,870,1.1]].forEach(([x,y,k],i)=>bijli(x+Math.sin(t*30+i)*4,y,pop(bi,i*.1)*k*z)); }
  /* turns slowly once, then faster and faster */
  const u=Math.max(0,hr+.35), a=u<1.4?u*u*5.4:1.4*1.4*5.4+(u-1.4)*15.12, sp=span(u,.3,1.4), up=Math.cos(a);
  const f=ease.out(span(ch,-.05,.45)); if(f>0) for(const d of [-1,1]) for(let k=1;k<=3;k++){ const ex=[125,195,270][k-1], rx=[62,130,206][k-1]*f, ry=[130,225,325][k-1]*f, col=up>0?SPARK:'#7FD6FF', p=oval(cx+d*ex,775,rx,ry); ctx.save(); ctx.globalAlpha=.9*f*(.45+.55*Math.abs(up)); shape(p,null,{lw:17}); shape(p,null,{lw:8,ink:col});
      const q=frac(t*.5+k*.3); [0,.5].forEach(o=>{ const g=(q+o)*Math.PI*2*(up>0?d:-d), X=cx+d*ex+Math.cos(g)*rx, Yy=775+Math.sin(g)*ry, s2=up>0?d:-d, dx=-Math.sin(g)*rx*s2, dy=Math.cos(g)*ry*s2, l=Math.hypot(dx,dy); at(X,Yy,{r:Math.atan2(dy/l,dx/l)},()=>shape(path([[26,0],[-20,-22],[-20,22]]),col,{lw:6,off:0})); }); ctx.restore(); }
  if(ch>-.1) at(cx,775,{s:pop(ch,-.1)},()=>ghoom(140,400,a,sp)); 
  if(hr>-.1){ const v=Math.round(20000*Math.pow(span(hr,0,hr-n+.35),2.2)/100)*100, S=v>=20000; at(cx,330,{s:pop(hr,-.1)*(n>0?1+.12*Math.exp(-Math.max(0,n-.35)*6)*(S?1:0):1)},()=>{ shape(rrect(-330,-82,660,164,30),C.ink,{lw:0,off:0}); shape(rrect(-314,-66,628,132,20),S?C.mustard:C.white,{lw:0,off:0}); text(v.toLocaleString('en-US')+(S?'+':''),0,8,128); }); }
  if(ch>.1&&hr<-.1) tag('चुंबक',cx,330,112,{fill:C.white,s:pop(ch,.1)*(1-span(hr,-.25,-.1)),r:-.04}); if(pl>-.1) tag('हर सेकंड',875,478,62,{fill:C.white,s:pop(pl,-.1),r:.05});
};
SCENES.bhanwar=s=>{
  const t=s.T, ch=s.word('b1','चुंबक'), ta=s.word('b1','तले'), bi=s.word('b1','बिजली'), bh=s.word('b1','भँवर'); bg(C.teal); rays(540,690,C.white,{alpha:.12,rot:t*.05});
  const Y=700, rx=430, ry=176, sw=ease.out(span(bi,-.2,.9)), flip=Math.sin(t*9)>0?1:-1;
  /* magnet below keeps turning, its pull goes through the glass */
  at(540,1120,{s:pop(s.t+.35,0)},()=>ghoom(104,300,t*13,1));
  for(let i=0;i<5;i++){ const x=230+i*155, u=frac(t*1.5+i*.21), k=span(ch,-.2,.2), y=flip>0?lerp(1010,900,u):lerp(900,1010,u); ctx.save(); ctx.globalAlpha=k*Math.sin(u*Math.PI); if(i!==2)arrow(x,y+42*flip,x,y-42*flip,1,{color:'#BFF3EE',lw:20}); ctx.restore(); }
  /* see-through pan, solid base */
  at(540,Y,{s:pop(s.t+.25,0)},()=>{ ctx.save(); const b=new Path2D(); b.moveTo(-rx,0); b.lineTo(-rx-26,-275); b.lineTo(rx+26,-275); b.lineTo(rx,0); b.closePath(); ctx.globalAlpha=.26; ctx.fillStyle=C.white; ctx.fill(b); ctx.globalAlpha=1; stroke([[-rx,0],[-rx-26,-275]]); stroke([[rx,0],[rx+26,-275]]); shape(oval(0,-275,rx+26,74),null); ctx.restore();
    const hl=span(ta,-.1,.15)*(1-span(ta,.3,.8)), b2=new Path2D(); b2.ellipse(0,40,rx,ry,0,0,Math.PI); b2.lineTo(-rx,0); b2.ellipse(0,0,rx,ry,0,Math.PI,0,true); b2.closePath(); shape(b2,'#6E7F86',{off:0}); shape(oval(0,0,rx,ry),blend('#AEBBC0',C.white,hl),{off:0});
    bhanwar(330,.4,t,sw,{lw:24}); });
  if(bi>-.15&&bi<1.1){ const z=1-span(bi,.7,1); bijli(170,1080,pop(bi,-.15)*1.1*z); bijli(915,1080,pop(bi,-.05)*1.1*z); }
  if(ta>-.1&&bh<-.05) tag('तला',540,Y,104,{fill:C.mustard,s:pop(ta,-.1)*(1-span(bi,-.2,-.05))}); if(bh>-.1) tag('बिजली के भँवर',540,286,88,{fill:SPARK,s:pop(bh,-.1),r:-.03});
};
/* a slice of pan base, very close up: charges run through a lane at the bottom edge. lane = its thickness */
function tukda(y0,y1,lane,t,{metal,laneCol,n=54,jam=0,speed=260,seed=1,r=17}={}){
  const p=rrect(-60,y0,1200,y1-y0,0); shape(p,metal,{off:0,lw:0}); ctx.save(); ctx.clip(p); for(let i=0;i<26;i++){ ctx.fillStyle=i%2?'rgba(255,255,255,.10)':'rgba(0,0,0,.10)'; ctx.fillRect(rnd(i,seed+9)*1100-40,y0+rnd(i,seed+10)*(y1-y0),60+rnd(i,seed+11)*130,9); }
  if(laneCol){ ctx.fillStyle=laneCol; ctx.fillRect(-60,y1-lane,1200,lane); } ctx.restore(); stroke([[-60,y0],[1140,y0]],{lw:12}); stroke([[-60,y1],[1140,y1]],{lw:12});
  const m=Math.min(r+8,lane*.42); for(let i=0;i<n;i++){ const v=speed*(.75+.5*rnd(i,seed+1)), x=frac(rnd(i,seed+2)+t*v/1200)*1200-60, y=y1-m-(lane-2*m)*rnd(i,seed+3); shape(circle(x+jam*Math.sin(t*47+i*2.3)*9,y+jam*Math.cos(t*53+i*1.7)*6,r),SPARK,{lw:5,off:0}); } }
/* small pan at the top with a beam that shows which part is blown up below */
function kahan(y0,a,draw,t){ if(a<=0)return; ctx.save(); ctx.globalAlpha=a; ctx.fillStyle='rgba(255,255,255,.17)'; ctx.fill(path([[745,385],[855,385],[1140,y0],[-60,y0]])); ctx.restore(); at(800,385,{a,s:1},()=>{ draw(); shape(rrect(-58,-20,116,28,8),null,{lw:9,ink:blend(C.red,C.mustard,.5+.5*Math.sin(t*6))}); }); }
SCENES.loha=s=>{
  const t=s.T, bh=s.word('l1','भँवर'), ba=s.word('l1','बाल'), pa=s.word('l1','परत'), si=s.word('l1','सिमट'), va=s.word('l1','वहाँ'), ru=s.word('l1','रुकावट'), isl=s.word('l1','इसलिए'), tp=s.word('l1','गरम'); bg('#5A1F33'); dots(C.white,{alpha:.07,dx:-s.t*18});
  const y0=430, y1=930, sq=ease.io(span(si,-.75,.25)), heat=ease.io(span(isl,-.05,1.0)), z=1+.75*ease.io(span(va,-.05,.5))*(1-ease.io(span(isl,-.25,.25))), lane=lerp(y1-y0-6,60,sq);
  lehar(540,y0-20,760,230,t,span(heat,.55,1),{n:7,color:GLOW,lw:19});
  kahan(y0,1-span(va,-.05,.2),()=>kadhai(250,0,t),t);
  ctx.save(); ctx.translate(540,900); ctx.scale(z,z); ctx.translate(-540,-900);
  tukda(y0,y1,lane,t*(1-.0*sq),{metal:IRON,laneCol:sq>.2?blend('#6A5560',HOT,.35*sq+.65*span(ru,0,.6)):null,n:62,jam:sq*span(va,-.1,.4),speed:lerp(260,120,0),seed:3});
  if(heat>0){ const top=y1-(y1-y0)*heat, g=ctx.createLinearGradient(0,y1,0,top-90); g.addColorStop(0,GLOW); g.addColorStop(.35,HOT); g.addColorStop(.85,'rgba(226,65,43,.85)'); g.addColorStop(1,'rgba(226,65,43,0)'); ctx.save(); ctx.beginPath(); ctx.rect(-60,y0,1200,y1-y0); ctx.clip(); ctx.globalAlpha=.93; ctx.fillStyle=g; ctx.fillRect(-60,top-90,1200,y1-top+90); ctx.restore(); stroke([[-60,y0],[1140,y0]],{lw:12}); stroke([[-60,y1],[1140,y1]],{lw:12});
    for(let i=0;i<30;i++){ const v=130*(.7+.6*rnd(i,81)); shape(circle(frac(rnd(i,82)+t*v/1200)*1200-60+Math.sin(t*47+i)*8,y1-14-32*rnd(i,83)+Math.cos(t*51+i)*5,15),C.white,{lw:5,off:0}); } }
  /* sparks where the charges rub */
  const jm=sq*span(ru,-.15,.2); if(jm>0) for(let i=0;i<9;i++){ const u=frac(t*2.6+rnd(i,71)), x=80+rnd(i+Math.floor(t*2.6+rnd(i,71))*7,72)*920; ctx.save(); ctx.globalAlpha=jm*(1-u); for(let k=0;k<4;k++){ const a=-Math.PI*(.15+.7*k/3), d=14+u*62; stroke([[x+Math.cos(a)*d,y1-60+Math.sin(a)*d],[x+Math.cos(a)*(d+22),y1-60+Math.sin(a)*(d+22)]],{lw:9,color:GLOW}); } ctx.restore(); }
  ctx.restore();
  /* one hair, as thick as the lane */
  const hin=ease.out(span(ba,-.2,.5)), hout=ease.in(span(va,-.3,.05)); if(hin>0&&hout<1){ const q=[...Array(30)].map((_,i)=>[lerp(-80,1160,i/29*hin)-hout*1300,1045+Math.sin(i*.42+t*1.6)*17]); stroke(q,{lw:74}); stroke(q,{lw:56,color:'#6B4028'}); ctx.save(); ctx.translate(0,-12); stroke(q,{lw:9,color:'#A86C46'}); ctx.restore();
    tag('बाल',190,1175,92,{fill:C.white,s:pop(ba,0)*(1-hout),r:-.05}); if(pa>-.1) tag('पतली परत',720,1175,84,{fill:SPARK,s:pop(pa,-.1)*(1-hout),r:.03}); }
  if(va<0) tag('लोहा',270,320,104,{fill:C.white,s:pop(s.word('l1','लोहे'),0)*(1-span(va,-.2,0)),r:-.03});
  if(ru>-.1&&isl<.1) tag('रुकावट',540,1165,124,{fill:HOT,color:C.white,s:pop(ru,-.1)*(1-span(isl,-.1,.1)),r:Math.sin(t*30)*.012-.03}); 
  if(tp>-.1) tag('गरम!',540,1130,150,{fill:C.red,color:C.white,s:pop(tp,-.1),r:-.04});
  if(isl>-.1&&tp<-.1) [230,540,850].forEach((x,i)=>arrow(x,1230-frac(t*1.4+i*.3)*80,x,1130-frac(t*1.4+i*.3)*80,span(isl,-.1,.2),{color:GLOW,lw:28}));
};
SCENES.alu=s=>{
  const t=s.T, al=s.word('a1','एल्युमिनियम'), kh=s.word('a1','खुला'), ra=s.word('a1','रास्ता'), ru=s.word('a1','रुकावट'), kam=s.word('a1','कम'), isl=s.word('a1','इसलिए'), ga=s.word('a1','गर्मी'), bh=s.word('a1','बहुत'); bg('#2D7FB8'); dots(C.white,{alpha:.12,dx:s.t*30});
  const y0=430, y1=850, open=ease.io(span(kh,-.35,.35)), lane=lerp(60,300,open), sw=ease.io(span(isl,-.15,.3));
  kahan(y0,1,()=>patila(215,{t}),t);
  tukda(y0,y1,lane,t,{metal:ALU,laneCol:'#A9D4EC',n:46,speed:lerp(330,470,open),seed:23,r:18});
  /* smooth stream lines */ for(let i=0;i<4;i++){ const y=y1-lane*(i+.5)/4; ctx.save(); ctx.globalAlpha=.75*open; ctx.setLineDash([90,130]); ctx.lineDashOffset=-t*620-i*60; ctx.strokeStyle=C.white; ctx.lineWidth=9; ctx.lineCap='round'; ctx.stroke(path([[-60,y],[1140,y]],false)); ctx.restore(); }
  if(al>-.1&&ru<.0) tag('एल्युमिनियम',300,325,80,{fill:C.white,s:pop(al,-.1)*(1-span(ru,-.15,0)),r:-.02}); if(ru>0) tag('रुकावट कम',310,325,88,{fill:SPARK,s:pop(ru,0),r:-.03});
  if(open>0&&sw<1){ ctx.save(); ctx.globalAlpha=1-sw; arrow(960,y1-lane/2,960,y1-lane+14,open,{color:C.red,lw:20}); arrow(960,y1-lane/2,960,y1-14,open,{color:C.red,lw:20}); ctx.restore(); }
  /* below: the turning magnet, then heat bars */
  if(sw<1) at(540,1165,{s:pop(s.t+.3,0)*(1-sw)},()=>ghoom(86,235,t*13,1)); if(sw<1) for(const x of [200,340,740,880]){ const u=frac(t*1.5+x*.003); ctx.save(); ctx.globalAlpha=Math.sin(u*Math.PI)*(1-sw); arrow(x,1190-u*150,x,1100-u*150,1,{color:C.white,lw:20}); ctx.restore(); }
  if(ra>-.05&&sw<1) tag('खुला रास्ता',540,950,92,{fill:C.leaf,color:C.white,s:pop(ra,-.05)*(1-sw),r:-.03});
  if(sw>0){ const g=ease.out(span(ga,-.1,.7)), bar=(y,name,v,col)=>{ const e=ease.out(sw); text(name,90,y-62,62,{align:'left',color:C.white,outline:C.ink,olw:.2,alpha:e}); shape(rrect(90,y-22,880*e,84,20),'#1E5B86',{off:0}); const L=880*v*g; if(L>4){ ctx.save(); ctx.clip(rrect(90,y-22,880,84,20)); ctx.fillStyle=col; ctx.fillRect(90,y-22,L,84); ctx.fillStyle=GLOW; ctx.globalAlpha=.5; for(let i=0;i<8;i++) ctx.fillRect(90+((i*130+t*240)%Math.max(1,L)),y-22,18*v,84); ctx.restore(); stroke([[90+L,y-22],[90+L,y+62]],{lw:8}); shape(rrect(90,y-22,880,84,20),null); } };
    bar(1010,'लोहा',.97,HOT); bar(1205,'एल्युमिनियम',.057,HOT); if(ga>0) tag('गर्मी',850,935,76,{fill:C.red,color:C.white,s:pop(ga,0),r:.05}); if(bh>.1) tag('बहुत कम',640,1226,72,{fill:C.white,s:pop(bh,.1),r:-.02}); }
};
/* seven-segment digit */
function ank(ch,x,y,w,col,off){ const h=w*1.8, k=w*.17, S={'0':'abcdef','1':'bc','2':'abged','-':'g',' ':''}[ch], seg={a:[0,0,w,k],d:[0,h-k,w,k],g:[0,(h-k)/2,w,k],f:[0,0,k,h/2],b:[w-k,0,k,h/2],e:[0,h/2,k,h/2],c:[w-k,h/2,k,h/2]}; for(const q in seg){ const [a,b,c,d]=seg[q]; ctx.fillStyle=S.includes(q)?col:off; ctx.beginPath(); ctx.roundRect(x+a+3,y+b+3,c-6,d-6,8); ctx.fill(); } }
SCENES.band=s=>{
  const t=s.T, ai=s.word('p1','ऐसा'), pe=s.word('p1','पहचानकर'), bd=s.word('p1','बंद'); bg(C.pink); rays(540,560,C.white,{alpha:.35,rot:t*.05});
  const off=bd>0?1:0, jolt=bd>0?Math.exp(-bd*8)*Math.sin(bd*60)*10:0, det=pe>-.15&&!off;
  ctx.save(); ctx.translate(0,jolt); at(540,640,{s:pop(s.t+.3,0),r:ai>0&&ai<.5?Math.sin(ai*30)*.035*(1-ai/.5):0},()=>patila(400,{t}));
  /* scanning beam checks the base */ if(ai>-.1&&!off){ const x=540+Math.sin((ai+.1)*5.2-1.57)*190; ctx.save(); ctx.globalAlpha=.55; ctx.fillStyle='#FF6A5A'; ctx.fill(path([[x-14,415],[x+14,415],[x+46,650],[x-46,650]])); ctx.restore(); stroke([[x,415],[x,650]],{lw:8,color:C.red}); }
  shape(rrect(40,650,1000,46,14),GLASS,{off:0}); shape(rrect(70,690,940,560,44),'#3A3546',{off:0,lw:12}); shape(rrect(150,745,780,270,26),'#15121B',{off:0,lw:8});
  const c0=off?'#2A2532':'#FF5B3D', c1='#2A2532'; if(!det) [...'1200'].forEach((ch,i)=>ank(ch,250+i*155,790,100,c0,c1)); else if(Math.sin(t*16)>-.35){ at(500,960,{},()=>{ stroke([[-190,-130],[-150,0],[150,0],[190,-130]],{lw:20,color:'#FF5B3D'}); stroke([[-215,-130],[215,-130]],{lw:20,color:'#FF5B3D'}); }); text('?',790,890,220,{color:'#FF5B3D'}); }
  [[250,'−'],[540,''],[830,'+']].forEach(([x,q],i)=>{ shape(circle(x,1130,i===1?82:62),i===1?(off?'#6B6472':'#4FD16A'):C.steel,{off:0}); if(q)text(q,x,1136,96); }); { ctx.save(); ctx.strokeStyle=C.ink; ctx.lineWidth=14; ctx.lineCap='round'; ctx.beginPath(); ctx.arc(540,1136,36,-1.05,Math.PI+1.05); ctx.stroke(); ctx.restore(); stroke([[540,1084],[540,1130]],{lw:14}); }
  ctx.restore(); if(bd>-.02) tag('बंद!',540,880,190,{fill:C.red,color:C.white,s:pop(bd,-.02),r:-.06}); if(ai>0&&pe<.1) tag('एल्युमिनियम',540,292,68,{fill:C.white,s:pop(ai,0)*(1-span(pe,-.1,.1)),r:-.03});
};
/* pan seen from below */
function tala(r,col,dark){ shape(circle(0,0,r),dark,{off:6,lw:11}); shape(circle(0,0,r*.8),col,{off:0}); [.6,.4,.2].forEach(k=>{ ctx.save(); ctx.strokeStyle=dark; ctx.lineWidth=7; ctx.beginPath(); ctx.arc(0,0,r*k,0,7); ctx.stroke(); ctx.restore(); }); ctx.save(); ctx.strokeStyle=C.white; ctx.globalAlpha=.7; ctx.lineWidth=13; ctx.lineCap='round'; ctx.beginPath(); ctx.arc(0,0,r*.7,3.6,4.5); ctx.stroke(); ctx.restore(); }
SCENES.jaanch=s=>{
  const t=s.T, ka=s.word('j1','कैसे'), ta=s.word('j1','तले'), ch=s.word('j1','चुंबक'), ks=s.word('j1','कसकर'), cp=s.word('j1','चिपक'), ja=s.word('j1','जाए'), to=s.word('j1','तो'), cl=s.word('j1','चलेगा'); bg('#2E9468'); 
  const A=1-ease.in(span(ta,-.3,.02)), B=ease.out(span(ta,-.02,.35))*(1-ease.in(span(to,-.28,.02))), D=ease.out(span(to,-.22,.12));
  rays(540,D>0?760:700,C.white,{alpha:.12,rot:-t*.05});
  if(A>0){ ctx.save(); ctx.translate(0,(1-A)*900); shape(rrect(-40,1000,1160,44,8),C.brown,{off:0}); shape(rrect(-40,1044,1160,70,0),'#6E3A20',{off:0}); at(255,1000,{s:pop(s.t+.2,0)*.98,r:Math.sin(t*3)*.012},()=>kadhai(330)); at(760,1000,{s:pop(s.t+.1,0)},()=>patila(370,{t,water:false}));
      [[255,650],[760,600]].forEach(([x,y],i)=>text('?',x,y+Math.sin(t*4+i)*10,270*pop(ka,-.35+i*.14),{color:C.mustard,outline:C.ink,olw:.12})); ctx.restore(); }
  if(B>0){ const hit=cp>0?Math.exp(-cp*7)*Math.sin(cp*44)*12:0, L=290, R=790, Y=800;
    at(L+hit,Y,{s:B},()=>tala(212,IRON,IROND)); at(R,Y,{s:B},()=>tala(212,ALU,ALUD)); if(ta>.1){ tag('लोहा',L,1105,76,{fill:C.white,s:pop(ta,.1)*B}); tag('एल्युमिनियम',R-10,1105,62,{fill:C.white,s:pop(ta,.2)*B}); }
    const inn=ease.out(span(ch,-.35,.25)), snap=ease.in(span(cp,-.14,.02)), hov=Math.sin(t*5)*9*(1-snap), fall=ease.in(span(cp,.02,.62)), y=lerp(100,lerp(620,850,snap),inn);
    at(L+hit,y+hov,{s:.98*B},()=>naal(92)); if(fall<1) at(R+fall*70,y+hov*.6+fall*760,{s:.98*B*(1-fall*.3),r:fall*1.7},()=>naal(92)); if(snap<1&&ks>-.3) for(let i=0;i<3;i++){ const u=frac(t*2+i/3); [L-92,L+92].forEach(x=>stroke([[x-22,690+u*100],[x+22,690+u*100]],{lw:12,color:SPARK,alpha:Math.sin(u*Math.PI)*span(ks,-.3,0)})); }
    chamak(L,850,130,span(cp,0,.45),11); if(cp>.05) tag('चिपका',L,420,100,{fill:C.mustard,s:pop(cp,.05)*B,r:-.05}); if(ja>-.05) at(R,Y,{s:B},()=>kaata(0,0,120,span(ja,-.05,.28),{lw:36})); }
  if(D>0){ at(520,1130,{s:ease.back(D)},()=>chulha(800,{t,ring:1})); const dr=ease.in(span(to,-.1,.34)), bb=to>.34?Math.exp(-(to-.34)*7)*Math.abs(Math.sin((to-.34)*16))*24:0, h=ease.io(span(to,.5,1.2)); steam(520,850,300,370,t,{amount:h*.9,r:44}); at(520,lerp(120,1140,dr)-bb,{s:to>-.1?1:0},()=>kadhai(560,h,t));
    if(cl>-.15) at(860,430,{s:pop(cl,-.15),r:-.05},()=>{ shape(circle(0,0,150),C.white,{off:9,lw:12}); [[64,C.ink],[42,C.leaf]].forEach(([w,c])=>stroke([[-72,4],[-20,60],[80,-56]],{lw:w,color:c})); }); }
};
SCENES.end=s=>{
  const t=s.T, ga=s.word('e1','गर्मी'), chm=s.word('e1','चूल्हे'), no=s.word('e1','नहीं'), hi=s.word('e1','ही'), bn=s.word('e1','बनती'), ya=s.word('e1','यानी'), kd=s.word('e1','खुद'), cv=s.word('e1','चूल्हा'); bg(C.night); 
  const heat=ease.io(span(no,.45,1.1)), z=1+.07*ease.io(span(ya,-.2,1.2)); ctx.save(); ctx.globalAlpha=heat; rays(520,900,HOT,{alpha:.3,rot:t*.07}); ctx.restore(); if(heat<1) rays(520,900,C.sky,{alpha:.1*(1-heat),rot:t*.07});
  steam(520,790,330,470,t,{amount:heat,r:48}); at(520,1130,{s:pop(s.t+.35,0)*z},()=>{ chulha(820,{t,ring:1}); at(0,10,{},()=>kadhai(620,heat,t)); if(heat>0) at(0,-52,{},()=>bhanwar(150,.3,t,heat,{lw:12,rings:2,color:C.white})); });
  /* heat is not in the stove */
  const g=pop(chm,-.15)*(1-ease.in(span(no,.35,.55))); if(g>0){ at(520,1235,{s:g},()=>flame(0,30,120,t,1)); if(no>-.05) at(520,1200,{s:g},()=>kaata(0,0,95,span(no,-.05,.22),{lw:32})); } if(ga>-.1&&hi<-.1) tag('गर्मी?',520,520,120,{fill:C.white,s:pop(ga,-.1)*(1-span(hi,-.35,-.1)),r:-.04});
  if(hi>-.1&&ya<-.05){ const k=1-span(ya,-.25,-.05); [[190,640,300,820],[850,640,740,820]].forEach(([a,b,c,d])=>arrow(a,b+Math.sin(t*8)*10,c,d+Math.sin(t*8)*10,span(hi,-.1,.2),{color:C.mustard,lw:30*k+.1})); tag('यहाँ!',520,470,130,{fill:HOT,color:C.white,s:pop(hi,-.05)*k,r:-.04}); }
  if(kd>-.4) tag('बर्तन',280,350,130,{fill:C.white,s:pop(kd,-.4),r:-.03}); if(kd>0) text('=',525,350,170*pop(kd,0),{color:C.mustard,outline:C.ink}); if(cv>-.05){ tag('चूल्हा',775,350,130,{fill:HOT,color:C.white,s:pop(cv,-.05)*(1+.04*Math.sin(t*8)),r:.03}); chamak(775,350,170,span(cv,0,.5),12); }
};
