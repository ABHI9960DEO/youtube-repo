/* stage.js - drawing kit for every episode.
   Look: Indian matchbox-label print. Flat colour, chunky ink line, fill printed slightly off-register.
   Everything is a pure function of time, so any frame can be drawn on its own. */

const C = { cream:'#F7E9CB', red:'#E2412B', mustard:'#F4B32E', teal:'#0E7C7B', night:'#16324F',
            pink:'#F49FA6', sky:'#8FD0D3', leaf:'#5C9E4A', white:'#FFF9EC', ink:'#221A2B',
            steel:'#C9D3D6', steelDark:'#93A3A9', water:'#4FB3BF', brown:'#8A4B2A' };

const clamp = (v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const lerp  = (a,b,p)=>a+(b-a)*p;
/* 0..1 progress of t between a and b */
const span  = (t,a,b)=>clamp((t-a)/(b-a||1e-6));
const ease  = { out:p=>1-Math.pow(1-p,3), in:p=>p*p*p, io:p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,
                back:p=>{const c=1.9; return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2);} };
/* repeatable random number for an index */
const rnd   = (i,s=0)=>{const x=Math.sin(i*127.1+s*311.7)*43758.5453; return x-Math.floor(x);};

let ctx, W, H, FORMAT, EP, TM, GRAIN, HOSTS=null;
const FIT={s:.858,y:-67};             // with hosts, a Short's drawing is scaled to sit above them
const LW = 9;                         // default ink line

/* ---------- basic marks ---------- */
function path(points, closed=true){ const p=new Path2D(); points.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1])); if(closed)p.closePath(); return p; }
function rrect(x,y,w,h,r){ const p=new Path2D(); p.roundRect(x,y,w,h,r); return p; }
function circle(x,y,r){ const p=new Path2D(); p.arc(x,y,Math.max(0,r),0,Math.PI*2); return p; }
/* fill is shifted off the outline like a cheap print */
function shape(p, fill, {lw=LW, ink=C.ink, off=5, alpha=1}={}){
  ctx.save(); ctx.globalAlpha*=alpha; ctx.lineJoin='round'; ctx.lineCap='round';
  if(fill){ ctx.save(); ctx.translate(off,off*.8); ctx.fillStyle=fill; ctx.fill(p); ctx.restore(); }
  if(lw){ ctx.strokeStyle=ink; ctx.lineWidth=lw; ctx.stroke(p); }
  ctx.restore();
}
function stroke(points,{lw=LW,color=C.ink,dash=null,alpha=1}={}){
  ctx.save(); ctx.globalAlpha*=alpha; ctx.strokeStyle=color; ctx.lineWidth=lw; ctx.lineJoin=ctx.lineCap='round';
  if(dash)ctx.setLineDash(dash); ctx.stroke(path(points,false)); ctx.restore();
}
/* draw fn() scaled/rotated around a point; use with ease.back for pop-ins */
function at(x,y,{s=1,r=0,a=1},fn){ if(s<=0||a<=0)return; ctx.save(); ctx.translate(x,y); ctx.rotate(r); ctx.scale(s,s); ctx.globalAlpha*=a; fn(); ctx.restore(); }
const pop = (t,start,len=.38)=>t<start?0:ease.back(span(t,start,start+len));

function text(str,x,y,size,{color=C.ink,align='center',weight=800,outline=null,olw=.2,max=null,alpha=1}={}){
  ctx.save(); ctx.globalAlpha*=alpha; ctx.font=`${weight} ${size}px Baloo`; ctx.textAlign=align; ctx.textBaseline='middle'; ctx.lineJoin='round';
  if(max){ const w=ctx.measureText(str).width; if(w>max) ctx.font=`${weight} ${size*max/w}px Baloo`; }
  if(outline){ ctx.strokeStyle=outline; ctx.lineWidth=size*olw; ctx.strokeText(str,x,y); }
  ctx.fillStyle=color; ctx.fillText(str,x,y); ctx.restore();
}
/* label on a coloured tag */
function tag(str,x,y,size,{fill=C.mustard,color=C.ink,r=0,s=1}={}){
  at(x,y,{s,r},()=>{ ctx.font=`800 ${size}px Baloo`; const w=ctx.measureText(str).width+size*.9, h=size*1.35;
    shape(rrect(-w/2,-h/2,w,h,size*.22),fill,{off:6}); text(str,3,size*.07+3,size,{color}); });
}
function arrow(x1,y1,x2,y2,p=1,{color=C.ink,lw=16}={}){
  if(p<=0)return; const x=lerp(x1,x2,p),y=lerp(y1,y2,p),a=Math.atan2(y2-y1,x2-x1),h=lw*2.4;
  stroke([[x1,y1],[x-Math.cos(a)*h*.7,y-Math.sin(a)*h*.7]],{lw,color});
  ctx.save(); ctx.fillStyle=color; ctx.translate(x,y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-h,-h*.62); ctx.lineTo(-h,h*.62); ctx.closePath(); ctx.fill(); ctx.restore();
}

/* ---------- backgrounds ---------- */
function bg(color){ ctx.fillStyle=color; ctx.fillRect(-W,-H,3*W,3*H); }
function rays(x,y,color,{n=18,rot=0,alpha=.22}={}){
  ctx.save(); ctx.globalAlpha=alpha; ctx.fillStyle=color; const R=Math.hypot(W,H)*1.6;
  for(let i=0;i<n;i++){ const a=rot+i*2*Math.PI/n,b=a+Math.PI/n; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+R*Math.cos(a),y+R*Math.sin(a)); ctx.lineTo(x+R*Math.cos(b),y+R*Math.sin(b)); ctx.fill(); }
  ctx.restore();
}
function dots(color,{gap=60,r=6,alpha=.25,dx=0,dy=0}={}){
  ctx.save(); ctx.globalAlpha=alpha; ctx.fillStyle=color; ctx.beginPath();
  for(let j=0,y=-gap+(dy%gap);y<H*1.25+gap;y+=gap,j++) for(let x=-gap*3+(j%2)*gap/2+(dx%gap);x<W+gap*3;x+=gap){ ctx.moveTo(x+r,y); ctx.arc(x,y,r,0,7); }
  ctx.fill(); ctx.restore();
}

/* ---------- reusable props ---------- */
function flame(x,y,size,t,power=1){                      // x,y = centre of the base
  const n=5, w=size*1.7;
  for(const [k,col,sc] of [[0,C.red,1],[1,C.mustard,.62],[2,C.white,.3]]){
    for(let i=0;i<n;i++){ const cx=x+(i-(n-1)/2)*w/n, f=1+.16*Math.sin(t*13+i*1.9+k)+.1*Math.sin(t*21+i*4);
      const h=size*sc*f*(1-.28*Math.abs(i-(n-1)/2)/2)*power, b=w/n*.56*(.55+.45*sc)*Math.min(1,.7+power*.3), sway=Math.sin(t*9+i*2.3)*size*.05;
      const p=new Path2D(); p.moveTo(cx-b,y); p.bezierCurveTo(cx-b*1.15,y-h*.5,cx-b*.1+sway,y-h*.6,cx+sway,y-h); p.bezierCurveTo(cx+b*.1+sway,y-h*.6,cx+b*1.15,y-h*.5,cx+b,y); p.closePath();
      k?(ctx.fillStyle=col,ctx.fill(p)):shape(p,col,{lw:7,off:0}); } }
}
function burner(x,y,w){ shape(rrect(x-w/2,y,w,26,8),C.ink,{lw:0,off:0}); shape(rrect(x-w*.36,y+26,w*.72,20,6),C.steelDark,{lw:6,off:0}); }
/* bubbles rising in a box; amount 0..1 */
function bubbles(x,y,w,h,t,{amount=1,r=16,speed=1,color=C.white}={}){
  const n=Math.round(26*amount); ctx.save();
  for(let i=0;i<n;i++){ const life=.7+rnd(i,1)*.8, p=((t*speed+rnd(i,2)*9)/life)%1, bx=x+w*(.06+.88*rnd(i,3))+Math.sin(t*6+i)*6, by=y+h-p*h, rr=r*(.35+.8*rnd(i,4))*(.4+.6*p);
    ctx.globalAlpha=p>.93?(1-p)/.07:1; ctx.beginPath(); ctx.arc(bx,by,rr,0,7); ctx.fillStyle=color; ctx.globalAlpha*=.55; ctx.fill(); ctx.globalAlpha/=.55; ctx.lineWidth=4; ctx.strokeStyle=C.ink; ctx.stroke(); }
  ctx.restore();
}
/* puffs of steam drifting up from a mouth of width w */
function steam(x,y,w,rise,t,{amount=1,r=46,speed=1,color=C.white,spread=1}={}){
  const n=Math.round(14*amount);
  for(let i=0;i<n;i++){ const life=1.1+rnd(i,5)*.7, p=((t*speed+rnd(i,6)*7)/life)%1, px=x+(rnd(i,7)-.5)*w*(1+p*spread)+Math.sin(t*2+i*3)*14*p, py=y-p*rise, rr=r*(.4+1.0*p)*(.7+.5*rnd(i,8));
    ctx.save(); ctx.globalAlpha=.92*Math.min(1,p*6)*Math.pow(1-p,.8); shape(circle(px,py,rr),color,{lw:5,off:0}); ctx.restore(); }
}
/* gas particles bouncing in a box (folded path, so no state to keep) */
function gas(x,y,w,h,t,n,{r=15,speed=1,color=C.white}={}){
  const fold=v=>{v=((v%2)+2)%2; return v>1?2-v:v;};
  for(let i=0;i<n;i++){ const vx=(.35+rnd(i,11))*speed*(rnd(i,12)>.5?1:-1), vy=(.45+rnd(i,13))*speed*(rnd(i,14)>.5?1:-1);
    shape(circle(x+r+(w-2*r)*fold(rnd(i,15)*2+vx*t), y+r+(h-2*r)*fold(rnd(i,16)*2+vy*t), r),color,{lw:5,off:0}); }
}
function thermometer(x,y,h,temp,{min=0,max=140,marks=[],w=74,shake=0}={}){   // x = centre, y = top
  const yOf=v=>y+h-(v-min)/(max-min)*h, bx=x+shake;
  const outer=new Path2D(); outer.roundRect(bx-w/2,y-w/2,w,h+w,w/2);
  shape(outer,C.white,{lw:LW}); shape(circle(bx,y+h+w*.75,w*.92),C.red,{lw:LW,off:3});
  ctx.save(); ctx.fillStyle=C.red; ctx.beginPath(); ctx.roundRect(bx-w*.25,yOf(temp),w*.5,y+h+w*.5-yOf(temp),w*.25); ctx.fill(); ctx.restore();
  marks.forEach(m=>{ const my=yOf(m.v), side=m.side||1; stroke([[bx+side*w*.18,my],[bx+side*(w*.5+34),my]],{lw:8,color:m.color||C.ink});
    text(m.label||m.v+'°',bx+side*(w*.5+50),my+5,m.size||62,{align:side>0?'left':'right',color:m.color||C.ink,alpha:m.alpha??1,outline:!m.color||m.color===C.ink?C.white:m.color===C.red?C.white:C.ink,olw:.22}); });
  return yOf(temp);
}
function gauge(x,y,r,v,{labels=['1×','2×'],lo=0,hi=1}={}){                 // v 0..1
  shape(circle(x,y,r),C.white,{off:7}); const a0=Math.PI*.8, a1=Math.PI*2.2, A=p=>lerp(a0,a1,p);
  ctx.save(); ctx.lineWidth=r*.18; ctx.strokeStyle=C.sky; ctx.beginPath(); ctx.arc(x,y,r*.72,A(0),A(.62)); ctx.stroke(); ctx.strokeStyle=C.red; ctx.beginPath(); ctx.arc(x,y,r*.72,A(.62),A(1)); ctx.stroke(); ctx.restore();
  labels.forEach((l,i)=>{ const k=labels.length>1?i/(labels.length-1)*2-1:0; text(l,x+k*r*.4,y+r*.56,r*.3); });      // under the dial, clear of the needle
  const a=A(lerp(.14,.86,v)); stroke([[x,y],[x+Math.cos(a)*r*.7,y+Math.sin(a)*r*.7]],{lw:r*.075,color:C.red}); shape(circle(x,y,r*.1),C.ink,{lw:0,off:0});
}

/* ---------- captions ---------- */
function captions(T){
  const L=TM.lines.find(l=>T>=l.start-.02 && T<l.end+.12); if(!L||!L.words.length)return;
  const long=FORMAT==='long', size=long?64:84, maxW=long?(HOSTS?1080:1300):(HOSTS?940:850), cx=long||HOSTS?W/2:W/2-14, cy=long?H-(HOSTS?90:112):(HOSTS?1160:1408);
  ctx.font=`800 ${size}px Baloo`; const gapW=ctx.measureText(' ').width, wd=w=>ctx.measureText(w.text).width;
  /* chunks: break on punctuation, or when two rows are full */
  const sents=[]; let cur=[];
  L.words.forEach(w=>{ cur.push(w); if(/[.?!]$/.test(w.text)){ sents.push(cur); cur=[]; } }); if(cur.length)sents.push(cur);
  /* split long sentences into equal parts, preferring a comma, so no single word is left over */
  const chunks=[], cap=maxW*(long?1:1.75), len=a=>a.reduce((s,w)=>s+wd(w)+gapW,-gapW);
  const cutUp=a=>{ if(len(a)<=cap||a.length<2){ chunks.push(a); return; } let best=1,bs=1e9; for(let i=1;i<a.length;i++){ const l=len(a.slice(0,i)), r=len(a.slice(i)); let sc=Math.abs(l-r); if(/,$/.test(a[i-1].text)) sc-=maxW*.55; if(sc<bs){bs=sc;best=i;} } cutUp(a.slice(0,best)); cutUp(a.slice(best)); };
  sents.forEach(cutUp);
  const ch=chunks.filter(c=>T>=c[0].start-.02).pop()||chunks[0];
  /* wrap the chunk into balanced rows */
  const total=ch.reduce((s,w)=>s+wd(w)+gapW,-gapW), need=total>maxW?2:1, out=[[]]; let acc=0;
  ch.forEach(w=>{ const ww=wd(w); if(need===2&&out.length===1&&acc&&acc+ww/2>total/2){ out.push([]); acc=0; } out[out.length-1].push(w); acc+=ww+gapW; });
  const lh=size*1.12, s=lerp(.92,1,ease.out(span(T,ch[0].start-.02,ch[0].start+.12)));
  at(cx,cy,{s},()=>{ out.forEach((row,ri)=>{ const rw=row.reduce((a,w)=>a+wd(w)+gapW,-gapW); let px=-rw/2, py=(ri-(out.length-1)/2)*lh;
    const fit=Math.min(1,(maxW+40)/rw); ctx.save(); ctx.scale(fit,1);
    row.forEach(w=>{ const on=T>=w.start&&T<w.end+.02; text(w.text,px,py,size,{align:'left',color:on?C.mustard:C.white,outline:C.ink,olw:.24}); px+=wd(w)+gapW; }); ctx.restore(); }); });
}

/* ---------- hosts ---------- */
/* Two cut-out hosts. The one whose line is playing talks (mouth follows the sounds), leans in and nods; the other listens. */
function mouthAt(l,T){ let o=0,w=0,n=0; for(const d of [-.03,0,.03]){ const m=l.mouth.find(m=>T+d>=m[0]&&T+d<m[1]); o+=m?m[2]:0; w+=m?m[3]:.8; n++; } return [o/n,w/n]; }
function drawMouth(g,m,open,wide){ g.save(); g.translate(...m.c); g.rotate(m.a*Math.PI/180); const w=m.w*(.62+.38*wide), h=m.w*(m.open||.6)*open, x=w/2, sag=m.w*.1;
  g.lineJoin=g.lineCap='round'; g.strokeStyle='#1d1014'; g.lineWidth=5;
  if(open<.07){ g.beginPath(); g.moveTo(-x,-sag*.5); g.quadraticCurveTo(0,sag*1.9,x,-sag*.5); g.stroke(); }
  else { const p=new Path2D(); p.moveTo(-x,-sag*.4); p.quadraticCurveTo(0,sag*.7,x,-sag*.4); p.bezierCurveTo(x*.85,h*1.15,-x*.85,h*1.15,-x,-sag*.4); p.closePath(); g.fillStyle='#4a1218'; g.fill(p); g.save(); g.clip(p);
    g.fillStyle='#fffaf0'; g.fillRect(-x,-m.w,w,m.w+sag*.35+Math.min(h*.3,m.w*.11)); g.fillStyle='#e2685f'; g.beginPath(); g.ellipse(0,h*.98,x*.5,h*.34,0,0,7); g.fill(); g.restore(); g.stroke(p); }
  g.restore(); }
function drawEyes(g,eyes,shut){ if(shut<=0)return; eyes.forEach(e=>{ g.save(); g.translate(...e.c); g.rotate(e.a*Math.PI/180); g.beginPath(); g.ellipse(0,0,e.rx+2,e.ry+2,0,0,7); g.clip(); g.fillStyle=e.skin; g.fillRect(-60,-60,120,60-e.ry+2*e.ry*shut+4); g.restore();
  g.save(); g.translate(...e.c); g.rotate(e.a*Math.PI/180); g.strokeStyle='#1d1014'; g.lineWidth=5; g.lineCap='round'; const y=-e.ry+2*e.ry*shut*.72; g.beginPath(); g.moveTo(-e.rx,y-e.ry*.25*(1-shut)); g.quadraticCurveTo(0,y+e.ry*.5,e.rx,y-e.ry*.25*(1-shut)); g.stroke(); g.restore(); }); }
function hosts(T){
  const L=TM.lines.find(l=>T>=l.start-.05&&T<l.end+.05), long=FORMAT==='long', S=long?.56:.75;
  Object.entries(HOSTS).forEach(([name,h],i)=>{ const me=TM.lines.filter(l=>l.who===name), talk=me.reduce((v,l)=>Math.max(v,ease.io(span(T,l.start-.16,l.start+.08))*(1-ease.io(span(T,l.end-.02,l.end+.22)))),0);
    const [o,w]=L&&L.who===name?mouthAt(L,T):[0,.8], g=h.g, sgn=h.side==='left'?1:-1;
    g.clearRect(0,0,h.w,h.h); g.drawImage(h.img,0,0); 
    const bl=2.7+rnd(i,71)*1.1, ph=(T+rnd(i,72)*bl)%bl, shut=ph<.16?Math.sin(ph/.16*Math.PI):0; drawEyes(g,h.eyes,shut); drawMouth(g,h.mouth,o,w);
    /* bend: feet stay put, the head moves most */
    const s=S*(1+.045*talk), lean=sgn*(10*talk)+Math.sin(T*1.7+i*2)*4+Math.sin(T*5.1+i)*5*talk, bob=(Math.abs(Math.sin(T*6.3+i))*9+o*5)*talk+Math.sin(T*2.1+i*1.7)*2.5;
    const x0=h.side==='left'?h.x*S-(s-S)*h.w*.25:W-(h.w)*s+(s-S)*h.w*.25, y0=H-h.h*s+6, n=60, sh=h.h/n;
    for(let k=0;k<n;k++){ const u=1-(k+.5)/n, b=Math.pow(u,1.6), f=q=>{const uu=1-q/n; return y0+q*sh*s-bob*Math.pow(uu,1.3);}; const ya=f(k), yb=f(k+1); ctx.drawImage(h.cv,0,k*sh,h.w,sh,x0+lean*b,ya,h.w*s,yb-ya+.8); }
  }); }

/* ---------- player ---------- */
function makeGrain(){ const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d'), d=g.createImageData(256,256);
  for(let i=0;i<256*256;i++){ const v=rnd(i,99); d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v>.5?255:0; d.data[i*4+3]=Math.abs(v-.5)*14; } g.putImageData(d,0,0); return c; }
window.setup=async(ep,tm,rig)=>{ EP=ep; TM=tm; FORMAT=ep.format||'short'; [W,H]=FORMAT==='long'?[1920,1080]:[1080,1920];
  const cv=document.getElementById('c'); cv.width=W; cv.height=H; ctx=cv.getContext('2d',{alpha:false}); GRAIN=ctx.createPattern(makeGrain(),'repeat');
  await Promise.all([700,800].map(w=>document.fonts.load(`${w} 80px Baloo`,'Aaकमल°')));
  if(rig){ HOSTS=rig; for(const h of Object.values(rig)){ h.img=new Image(); h.img.src=h.src; await h.img.decode(); h.cv=document.createElement('canvas'); h.cv.width=h.w; h.cv.height=h.h; h.g=h.cv.getContext('2d'); } }
  const missing=TM.scenes.filter(s=>typeof SCENES[s.name]!=='function').map(s=>s.name); if(missing.length) throw new Error('No drawing for scene: '+missing.join(', ')); };
/* s passed to a scene: t (seconds into scene), p (0..1), dur, on(id) seconds since that line began, word(id,'text') seconds since that caption word is spoken */
window.draw=(T,withCaptions=true)=>{ const sc=TM.scenes.filter(s=>T>=s.start-1e-6).pop()||TM.scenes[0], t=T-sc.start;
  const key=x=>x.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  const s={t,T,dur:sc.end-sc.start,p:clamp(t/(sc.end-sc.start)),
    on:id=>{const l=TM.lines.find(l=>l.id===id); if(!l)throw new Error('No line '+id); return T-l.start;},
    word:(id,w)=>{const l=TM.lines.find(l=>l.id===id); if(!l)throw new Error('No line '+id); const k=l.words.find(q=>key(q.text)===key(w)); if(!k)throw new Error(`No word "${w}" in line ${id}`); return T-k.start;}};
  ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1; ctx.save(); if(HOSTS&&FORMAT!=='long'){ ctx.translate(W/2*(1-FIT.s),FIT.y); ctx.scale(FIT.s,FIT.s); } SCENES[sc.name](s); ctx.restore(); if(HOSTS)hosts(T);
  if(withCaptions)captions(T); ctx.save(); ctx.fillStyle=GRAIN; ctx.fillRect(0,0,W,H); ctx.restore(); };
window.grab=(T,q=.92)=>{ window.draw(T); return document.getElementById('c').toDataURL('image/jpeg',q).slice(23); };
window.SCENES={};
