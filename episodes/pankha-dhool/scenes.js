/* Dusty fan episode. Drawing area: y 230-1290. Captions sit at y ~1410.
   One idea runs through it: the air that touches the blade travels with the blade, so fine dust never feels the wind. */

/* ----- small tools ----- */
const TAU=Math.PI*2, fr=v=>v-Math.floor(v), DEG=180/Math.PI;
const ov=(x,y,rx,ry,r=0)=>{ const p=new Path2D(); p.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),r,0,TAU); return p; };
const line=(p,lw=LW,color=C.ink,a=1)=>{ ctx.save(); ctx.globalAlpha*=a; ctx.lineCap=ctx.lineJoin='round'; ctx.lineWidth=lw; ctx.strokeStyle=color; ctx.stroke(p); ctx.restore(); };
const fillp=(p,color,a=1)=>{ ctx.save(); ctx.globalAlpha*=a; ctx.fillStyle=color; ctx.fill(p); ctx.restore(); };
const lin=(x0,y0,x1,y1,...cs)=>{ const g=ctx.createLinearGradient(x0,y0,x1,y1); cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c)); return g; };
const rad=(x,y,r,...cs)=>{ const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(1,r)); cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c)); return g; };
const full=f=>{ ctx.fillStyle=f; ctx.fillRect(-400,-400,1900,2800); };
/* soft shadow only: the shape itself is drawn far off the canvas, so nothing dark shows through a see-through object */
function saaya(p,{dy=20,blur=30,a=.36,dx=0}={}){ const m=ctx.getTransform(), F=6000; ctx.save(); ctx.shadowColor=`rgba(24,14,20,${a})`; ctx.shadowBlur=blur; ctx.shadowOffsetX=dx+m.a*F; ctx.shadowOffsetY=dy+m.b*F; ctx.translate(-F,0); ctx.fillStyle='#000'; ctx.fill(p); ctx.restore(); }
/* smooth closed or open curve through points */
function mod(q,closed=true){ const p=new Path2D(), n=q.length; if(closed){ for(let i=0;i<n;i++){ const a=q[i], b=q[(i+1)%n], m=[(a[0]+b[0])/2,(a[1]+b[1])/2]; i?p.quadraticCurveTo(a[0],a[1],m[0],m[1]):p.moveTo(m[0],m[1]); } const a=q[0], b=q[1]; p.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2); p.closePath(); }
  else { p.moveTo(q[0][0],q[0][1]); for(let i=1;i<n-1;i++) p.quadraticCurveTo(q[i][0],q[i][1],(q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2); p.lineTo(q[n-1][0],q[n-1][1]); } return p; }
const xf=(p,m)=>{ const q=new Path2D(); q.addPath(p,m); return q; };
/* camera: the point fx,fy of the drawing lands on tx,ty, z times larger */
function cam(z,fx,fy,tx,ty,fn){ ctx.save(); ctx.translate(tx,ty); ctx.scale(z,z); ctx.translate(-fx,-fy); fn(); ctx.restore(); }
function ghera(x,y,r,p,color=C.white,lw=16){ if(p<=0||p>=1)return; line(circle(x,y,r*p),lw*(1-p*.6),color,1-p); }

/* ----- dust ----- */
const DH=['#8C8376','#A99E8C','#6E665B','#C2B7A4','#5A534A'];
/* one lumpy grain, lit from the top left */
function kan(x,y,r,i,{lw=4,ink='#3A332C',warm=0}={}){ const q=[]; for(let k=0;k<9;k++){ const a=k*TAU/9+i, R=r*(.78+.36*rnd(i*9+k,31)); q.push([x+Math.cos(a)*R,y+Math.sin(a)*R]); } const p=mod(q); fillp(p,rad(x-r*.35,y-r*.4,r*1.5,warm?'#E8D3AE':'#D6CCBB',DH[i%3],'#5A534A')); if(lw) line(p,lw,ink); }
/* a short curled thread of fluff */
function resha(x,y,l,a,i,color='#7B7265',lw=4){ const c=(rnd(i,41)-.5)*l*1.1, dx=Math.cos(a), dy=Math.sin(a); const p=new Path2D(); p.moveTo(x,y); p.quadraticCurveTo(x+dx*l*.5-dy*c,y+dy*l*.5+dx*c,x+dx*l,y+dy*l); line(p,lw,color,.9); }
const chhota=(x,y,r,i)=>fillp(circle(x,y,r),DH[i%5]);

/* ----- ceiling fan blade, lying along +x. The +y side is the front edge, because the fan turns that way ----- */
const smooth=u=>{ u=clamp(u); return u*u*(3-2*u); };
function pattiPath(r0,R,w){ const p=new Path2D(); p.moveTo(r0,-w*.6); p.bezierCurveTo(lerp(r0,R,.4),-w*.72,lerp(r0,R,.65),-w,R-w*.55,-w); p.quadraticCurveTo(R,-w,R,-w*.4); p.lineTo(R,w*.4); p.quadraticCurveTo(R,w,R-w*.55,w); p.bezierCurveTo(lerp(r0,R,.65),w,lerp(r0,R,.4),w*.72,r0,w*.6); p.closePath(); return p; }
const dhaarY=(u,w)=>w*lerp(.6,1,smooth(u/.85));
/* fluff along the front edge and a thin film elsewhere. put() turns blade coordinates into screen coordinates */
function pattiDhool(r0,R,w,k,put,{n=230,sz=1,seed=0,film=.6}={}){ if(k<=0)return;
  for(let i=0;i<n*k;i++){ const u=.05+.92*rnd(i,51+seed), v=Math.pow(rnd(i,52+seed),1.7), [x,y]=put(lerp(r0,R,u),dhaarY(u,w)*(1.07-v*.42)); chhota(x,y,(2.4+4.4*rnd(i,53+seed))*sz,i); }
  for(let i=0;i<n*.55*k*film;i++){ const u=.05+.92*rnd(i,54+seed), [x,y]=put(lerp(r0,R,u),dhaarY(u,w)*(-.85+1.6*rnd(i,55+seed))); fillp(circle(x,y,(1.6+2*rnd(i,56+seed))*sz),DH[i%5],.75); } }
const BHOORA=['#8D5430','#6B3A1E','#4B2612'];

/* the whole fan seen from the room. tilt squashes the circle. fast 0..1 = how blurred the blades are */
function pankha(cx,cy,R,rot,{tilt=.3,fast=0,dust=1,rod=true,top=-80}={}){
  const w=R*.135, r0=R*.17, sp=pattiPath(r0,R,w), M=a=>new DOMMatrix().translate(cx,cy).scale(1,tilt).rotate(a*DEG);
  if(rod){ const p=rrect(cx-R*.026,top,R*.052,cy-R*.22-top,5); shape(p,lin(cx-R*.03,0,cx+R*.03,0,'#F3E3BF','#C9A562','#8D6A2E'),{off:0,lw:7}); }
  const mb=rrect(cx-R*.18,cy-R*.27,R*.36,R*.26,R*.07); saaya(mb,{dy:14}); shape(mb,lin(cx-R*.18,0,cx+R*.18,0,'#A9683F','#7A4424','#432110'),{off:0,lw:9}); fillp(rrect(cx-R*.18,cy-R*.17,R*.36,R*.045,4),'#F2C566'); fillp(rrect(cx-R*.13,cy-R*.25,R*.045,R*.2,8),C.white,.25);
  if(fast>0){ fillp(ov(cx,cy,R,R*tilt),'#7A4A2C',.3*fast); line(ov(cx,cy,R*.985,R*tilt*.985),6,'#F2C566',.55*fast); for(let g=0;g<7;g++) for(let i=0;i<3;i++) fillp(xf(sp,M(rot-g*.1+i*TAU/3)),'#5B321A',.17*fast*(1-g/8)); }
  const slow=1-fast; if(slow>.02){ ctx.save(); ctx.globalAlpha*=slow; [0,1,2].map(i=>rot+i*TAU/3).sort((a,b)=>Math.sin(b)-Math.sin(a)).forEach((a,j)=>{ const m=M(a), p=xf(sp,m), th=R*.028; saaya(p,{dy:26,blur:26,a:.28}); const low=xf(sp,new DOMMatrix().translate(0,-th).multiply(m)); shape(low,'#3A1C0D',{off:0,lw:8}); const e=m.transformPoint(new DOMPoint(R,0)), o=m.transformPoint(new DOMPoint(r0,0)); shape(p,lin(o.x,o.y,e.x,e.y,BHOORA[1],BHOORA[0],'#A5673C',BHOORA[0]),{off:0,lw:8}); const band=xf(rrect(R*.8,-w*.9,R*.035,w*1.8,2),m); ctx.save(); ctx.clip(p); fillp(band,'#F2C566'); ctx.restore();
    pattiDhool(r0,R,w,dust,(x,y)=>{ const q=m.transformPoint(new DOMPoint(x,y)); return [q.x,q.y]; },{n:250,sz:R/460,seed:j}); for(let i=0;i<14*dust;i++){ const u=.08+.86*rnd(i,57+j), q=m.transformPoint(new DOMPoint(lerp(r0,R,u),dhaarY(u,w))); resha(q.x,q.y,R*(.03+.03*rnd(i,58)),.9+1.3*rnd(i,59),i,'#A99E8C',2.4); } }); ctx.restore(); }
  const cap=ov(cx,cy+R*.012,R*.2,R*.2*Math.max(tilt,.3)); shape(cap,rad(cx-R*.05,cy-R*.02,R*.24,'#FBE6B0','#D9A441','#8E5F1D'),{off:0,lw:9}); shape(ov(cx,cy+R*.02,R*.075,R*.075*Math.max(tilt,.3)),'#6B3A1E',{off:0,lw:7});
}
/* turning angle that slows to a stop at `end`. w = full speed, t0 = switched off, D = time to stop */
const ruko=(t,end,w,t0,D)=>{ const u=span(t,t0,t0+D); return t<t0?end-w*D/3-w*(t0-t):end-w*D/3*Math.pow(1-u,3); };

/* ----- 1. the fan that blows paper away is itself dusty ----- */
function panna(x,y,w,r,bend,shade=0){ at(x,y,{r},()=>{ const h=w*1.32, p=new Path2D(); p.moveTo(-w/2,-h/2); p.quadraticCurveTo(0,-h/2+bend,w/2,-h/2-bend*.4); p.quadraticCurveTo(w/2+bend*.5,0,w/2,h/2); p.quadraticCurveTo(0,h/2+bend,-w/2,h/2-bend*.4); p.quadraticCurveTo(-w/2+bend*.5,0,-w/2,-h/2); p.closePath(); saaya(p,{dy:16,blur:22,a:.25}); shape(p,lin(-w/2,-h/2,w/2,h/2,'#FFFFFF','#FFF8E6','#E8DBC0'),{off:0,lw:7}); for(let i=0;i<5;i++) stroke([[-w*.34,-h*.3+i*h*.14+bend*.3],[w*(i===4?.05:.34),-h*.3+i*h*.14-bend*.1]],{lw:6,color:i?'#8FA9C4':'#D9594A',alpha:.8}); }); }
SCENES.kamra=s=>{
  const t=s.T, ud=s.word('h1','उड़ा'), us=s.word('h1','उसी'), pt=s.word('h1','पत्तियों'), dh=s.word('h1','धूल'), ky=s.word('h1','क्यों');
  full(lin(0,0,0,1300,'#F9D9A8','#F0B27A','#DD8A5C'));
  const z=ease.io(span(us,-.05,.95)), push=.05*span(pt,.5,2.2), Z=lerp(1,2.3,z)+push, rot=ruko(us,.24,15,-.35,1.15), fast=1-span(us,-.1,.5);
  cam(Z,lerp(540,806,z),lerp(960,450,z),540,lerp(960,620,z),()=>{
    /* wall, window with light, curtain */ for(let i=0;i<8;i++) stroke([[i*150+40,-200],[i*150+40,1130]],{lw:5,color:'#C9794A',alpha:.18});
    const win=rrect(690,640,280,330,14); shape(win,lin(690,640,970,970,'#BFEAF2','#7CC7DE'),{off:0,lw:14}); stroke([[830,640],[830,970]],{lw:12}); stroke([[690,800],[970,800]],{lw:12}); fillp(path([[690,970],[970,970],[760,1500],[320,1500]]),'#FFF3C4',.2);
    [[650,-1],[1010,1]].forEach(([x,d])=>{ const q=[]; for(let i=0;i<=8;i++) q.push([x+d*30+Math.sin(t*7+i*.9)*(6+i*3)*(1-z*.8)+d*i*2,610+i*52]); const p=new Path2D(); p.moveTo(x-52,610); p.lineTo(x+52,610); for(let i=0;i<=8;i++) p.lineTo(q[i][0]+42,q[i][1]); for(let i=8;i>=0;i--) p.lineTo(q[i][0]-46,q[i][1]); p.closePath(); shape(p,lin(x-50,0,x+50,0,'#E8604A','#B93A35','#E8604A'),{off:0,lw:8}); });
    /* table with papers */ const tb=rrect(90,1130,900,54,14); saaya(tb,{dy:30}); [[160,1],[880,1]].forEach(([x])=>shape(rrect(x-26,1170,52,800,8),lin(x-26,0,x+26,0,'#9A5B33','#5E3015'),{off:0,lw:9})); shape(tb,lin(0,1130,0,1184,'#C98450','#8A4F2A'),{off:0,lw:10}); for(let i=0;i<4;i++) shape(rrect(210+i*4,1112-i*10,210,16,3),i%2?'#FFFFFF':'#F2E7D0',{off:0,lw:5});
    shape(rrect(620,1042,96,90,12),lin(620,0,716,0,'#F4F8FA','#B9C6CC','#7F8E96'),{off:0,lw:8});
    /* sheets take off one after another */ for(let i=0;i<8;i++){ const st=t+.25-i*.26, u=fr(st/2.1), on=st>0?1:0; if(!on||us>.6) continue; const a=1-span(us,0,.5), x=320+(i%2?1:-1)*(80+300*Math.sin(u*2.6+i*.8))+u*180*(i%3-1), y=1080-u*760+Math.sin(u*9+i)*46; const k=a*Math.min(1,u*9)*Math.min(1,(1-u)*6); at(clamp(x,110,970),y,{s:k},()=>panna(0,0,112+10*(i%3),Math.sin(u*8+i*2)*.9,Math.sin(t*9+i)*18)); }
    /* wind lines from the fan */ if(z<.6) for(let i=0;i<9;i++){ const u=fr(t*1.5+i*.37), x=150+i*98, y=470+u*560; stroke([[x+(x-540)*u*.2,y],[x+(x-540)*(u*.2+.035),y+86]],{lw:9,color:C.white,alpha:.75*Math.sin(u*Math.PI)*(1-z)}); }
    /* the room falls out of focus */ fillp(rrect(-600,-400,2400,2800,0),lin(0,200,0,1100,'#F9D9A8','#E79C68'),.86*smooth(z));
    pankha(540,430,455,rot,{fast,dust:1,tilt:.33});
    /* fluff shakes loose from the edge */ if(dh>-.05) for(let i=0;i<12;i++){ const st=dh+.05-i*.13; if(st<=0) continue; const u=st%1.5; chhota(660+300*rnd(i,3)+Math.sin(u*5+i)*12,462+20*rnd(i,4)+u*u*110,3+3*rnd(i,5),i); }
  });
  if(ud>-.05&&us<.1) at(0,0,{a:1-span(us,-.1,.1)},()=>{ for(let i=0;i<3;i++) ghera(540,470,560,fr(ud*.9+i/3),C.white,12); });
  if(dh>-.05) tag('धूल',400,980,150,{fill:'#D8CDB9',s:pop(dh,-.05),r:-.05}); if(dh>.05) arrow(440,864,500,716,span(dh,.05,.28),{color:C.white,lw:26});
  if(ky>-.06) at(836,980,{r:.08+.05*Math.sin(t*5)},()=>text('?',0,0,340*pop(ky,-.06),{color:C.red,outline:C.white,olw:.12}));
};

/* ----- 2. the air that touches the blade rides along with it (seen from above) ----- */
SCENES.saath=s=>{
  const t=s.T, ch=s.word('k1','छूने'), ha=s.word('k1','हवा'), cp=s.word('k1','चिपककर'), sa=s.word('k1','साथ'), gh=s.word('k1','घूमती'), cx=540, cy=806, R=426, w=68, r0=88;
  full(rad(cx,cy,1200,'#23A7A0','#0D6668','#08474C')); const rot=.5+s.t*.55+Math.max(0,sa+.1)*1.15+.25*Math.pow(Math.max(0,sa),2);
  /* free air that stays where it is */ for(let j=0;j<17;j++) for(let i=0;i<10;i++){ const x=60+i*108+(j%2)*54+Math.sin(t*1.3+i+j*2)*9, y=-20+j*118+Math.cos(t*1.1+i*2+j)*9; fillp(circle(x,y,9),'#BDF3EE',.32); }
  line(circle(cx,cy,R+6),5,C.white,.18);
  /* arcs that show the ride */ if(sa>-.05) for(let i=0;i<3;i++){ const a=rot+i*TAU/3, l=.95*ease.out(span(sa,-.05,.5)); [R*.98,R*.72].forEach((r,k)=>{ ctx.save(); ctx.lineCap='round'; ctx.lineWidth=k?14:20; const p=new Path2D(); p.arc(cx,cy,r,a-.2-l,a-.2); ctx.strokeStyle='#8FF3FF'; ctx.globalAlpha*=.55; ctx.stroke(p); ctx.restore(); }); }
  const sp=pattiPath(r0,R,w);
  for(let i=0;i<3;i++){ const a=rot+i*TAU/3; at(cx,cy,{r:a},()=>{ saaya(sp,{dy:26,blur:34,a:.4}); shape(sp,lin(r0,-w,R,w,'#B67549',BHOORA[0],BHOORA[1]),{off:0,lw:10}); ctx.save(); ctx.clip(sp); fillp(rrect(R*.8,-w,18,2*w,2),'#F2C566'); fillp(rrect(r0,-w*.62,R,w*.32,20),C.white,.13); ctx.restore();
      /* air specks: first drifting near the blade, then locked onto its skin */ for(let k=0;k<30;k++){ const side=k%2?1:-1, u=.04+.94*(Math.floor(k/2)+.5)/15, X=lerp(r0,R,u), hold=dhaarY(u,w)+15, go=ease.out(span(cp,-.42+.018*k*.6,-.05+.018*k*.6)), off=(1-go)*(46+50*rnd(k,i+61)), wob=(1-go)*10; const x=X+Math.sin(t*3+k)*wob, y=side*(hold+off)+Math.cos(t*2.7+k*2)*wob, big=1+.4*Math.sin(clamp((ch+.05-k*.015)/.4)*Math.PI); if(go>.98) stroke([[x,y],[x,side*(hold-22)]],{lw:7,color:'#8FF3FF',alpha:.75}); shape(circle(x,y,15*big),go>.5?'#7DEBFF':'#D5FBFF',{off:0,lw:5}); fillp(circle(x-4,y-5,4.5),C.white,.9); } }); }
  shape(circle(cx,cy,104),rad(cx-30,cy-34,150,'#FBE6B0','#D9A441','#8E5F1D'),{off:0,lw:10}); shape(circle(cx,cy,42),'#6B3A1E',{off:0,lw:8}); for(let i=0;i<3;i++){ const a=rot+i*TAU/3; shape(circle(cx+Math.cos(a)*74,cy+Math.sin(a)*74,10),'#F7E9CB',{off:0,lw:4}); }
  if(cp>0) ghera(cx,cy,560,span(cp,0,.6),'#8FF3FF',22);
  if(ha>-.06&&sa<-.05) tag('हवा के कण',540,268,92,{fill:'#A8F2FF',s:pop(ha,-.06)*(1-span(sa,-.18,-.05)),r:-.02}); if(sa>-.05) tag('साथ घूमती हवा',540,268,92,{fill:C.mustard,s:pop(sa,-.05)*(1+.05*Math.sin(clamp(gh/.4)*Math.PI)),r:.02});
};

/* ----- 3. wind above, stillness at the skin ----- */
SCENES.jhonka=s=>{
  const t=s.T, th=s.word('k2','थोड़ी'), tz=s.word('k2','तेज़'), st=s.word('k2','सतह'), mh=s.word('k2','महीन'), dh=s.word('k2','धूल'), jh=s.word('k2','झोंका'), nh=s.word('k2','नहीं'), Y=1010;
  full(lin(0,0,0,1250,'#1E3E8F','#3E74C9','#A9D4EE')); const z=ease.io(span(st,-.35,.3)), zz=1+.42*z;
  cam(zz,540,lerp(960,Y+60,z),540,lerp(960,1090,z),()=>{
    /* streaks: the closer to the blade, the slower */ const vel=h=>1-Math.exp(-Math.max(0,h-40)/210), gust=1+1.3*Math.sin(clamp(jh/1.1)*Math.PI);
    for(let j=0;j<19;j++){ const h=78+j*43, v=vel(h), y=Y-h; for(let i=0;i<3;i++){ const L=30+330*v, x=fr(rnd(j*3+i,71)+(t*v*.95+ (jh>0?Math.min(jh,1.1)*v*.9:0)))*1700-400; stroke([[x,y+Math.sin(x*.006+j)*7*v],[x+L*.5,y+Math.sin((x+L*.5)*.006+j)*7*v],[x+L,y+Math.sin((x+L)*.006+j)*7*v]],{lw:6+9*v,color:C.white,alpha:(.2+.55*v)*Math.min(1,gust)}); } }
    /* speed arrows, short near the skin and long above */ const ar=span(th,-.05,.55); if(ar>0) for(let i=0;i<7;i++){ const h=96+i*92, L=(30+340*vel(h))*ease.out(span(ar,i*.08,i*.08+.5))*(1+.03*Math.sin(t*8+i)); arrow(236,Y-h,236+L,Y-h,1,{color:i>3?'#FFCB3D':i>1?'#FFE08A':'#FFF1C9',lw:22}); } if(ar>0) stroke([[236,Y-78],[236,Y-78-600*ar]],{lw:12,color:'#FFCB3D'});
    /* the still layer */ const g=span(st,-.1,.25); fillp(rrect(-300,Y-74,1700,74,0),lin(0,Y-74,0,Y,'rgba(125,235,255,.15)','rgba(125,235,255,.95)'),.35+.65*g); if(g>0){ ctx.save(); ctx.setLineDash([26,18]); ctx.lineDashOffset=Math.sin(t*2)*6; line(path([[-300,Y-76],[1400,Y-76]],false),7,'#E9FCFF',g); ctx.restore(); } for(let i=0;i<26;i++) shape(circle(-60+i*48+Math.sin(t*1.6+i)*3,Y-22-24*(i%2)+Math.cos(t*1.4+i*2)*3,9),'#D5FBFF',{off:0,lw:3,alpha:.35+.65*g});
    /* blade skin */ const b=rrect(-300,Y,1700,1200,0); fillp(b,lin(0,Y,0,Y+420,'#A9683F','#6B3A1E','#3A1C0D')); fillp(rrect(-300,Y,1700,20,0),'#D9975F'); for(let i=0;i<8;i++) line(mod([[-300,Y+60+i*58],[200,Y+48+i*60],[640,Y+70+i*57],[1400,Y+56+i*59]],false),6,'#3A1C0D',.28); stroke([[-300,Y],[1400,Y]],{lw:10});
    /* fine dust sits still */ for(let i=0;i<34;i++){ const x=95+i*27.5+8*rnd(i,8), r=9+9*rnd(i,9), k=mh>-.1?1+.3*Math.sin(clamp((mh+.1-i*.012)/.45)*Math.PI):1; kan(x,Y-r*.72*k,r*k,i,{lw:3.5}); } for(let i=0;i<60;i++) chhota(80+i*15.6,Y-4-5*rnd(i,12),3+3*rnd(i,13),i);
    /* a gust carries a leaf and scraps high above */ if(jh>-.1) for(let i=0;i<9;i++){ const u=span(jh,-.1+i*.05,.85+i*.05), x=lerp(-160,1250,u), y=Y-210-46*(i%4)-Math.sin(u*7+i)*34; if(u<=0||u>=1) continue; at(x,y,{r:t*7+i*2},()=>{ if(i%3===0){ const p=new Path2D(); p.moveTo(-50,0); p.quadraticCurveTo(0,-40,50,0); p.quadraticCurveTo(0,40,-50,0); shape(p,'#6FBF4E',{off:0,lw:6}); stroke([[-40,0],[36,0]],{lw:4,color:'#2F6A25'}); } else shape(rrect(-20,-16,40,32,4),i%2?'#FFFDF4':'#F9D9A8',{off:0,lw:5}); }); }
    if(jh>0) for(let i=0;i<4;i++){ const u=fr(jh*1.1+i*.25); if(jh<1.3) line(mod([[lerp(-300,900,u),Y-240-i*70],[lerp(-300,900,u)+160,Y-262-i*70],[lerp(-300,900,u)+330,Y-226-i*70]],false),18,C.white,.8*Math.sin(u*Math.PI)); }
  });
  if(tz>-.06) tag('तेज़ हवा',806,300,100,{fill:C.mustard,s:pop(tz,-.06),r:.03}); if(st>.2) arrow(540,1110,540,948,span(st,.2,.45),{color:C.white,lw:24}); if(st>.05) tag('थमी हवा',540,1158,96,{fill:'#A8F2FF',s:pop(st,.05)*(1+.06*Math.sin(clamp(nh/.4)*Math.PI)),r:-.02});
};

/* ----- 4. the front edge ploughs into the dust (blade cut across, air coming from the left) ----- */
const NX=392, NY=742, plate=x=>NY+(x-NX)*.13;
function dhaara(d,x){ const T=66*smooth((x-(NX-190))/230), sg=d<0?-1:1; return lerp(NY,plate(x),smooth((x-NX+40)/160))+sg*Math.sqrt(d*d+T*T); }
SCENES.kinara=s=>{
  const t=s.T, ag=s.word('l1','अगला'), ki=s.word('l1','किनारा'), cr=s.word('l1','चीरता'), kn=s.word('l1','कण'), tk=s.word('l1','टकराते'), l2=s.on('l2'), mo=s.word('l2','मोटी'), pr=s.word('l2','परत'), vh=s.word('l2','वहीं');
  full(rad(420,740,1300,'#FF9A4D','#E2583A','#8E1F3A')); const z=ease.io(span(l2,-.1,.7)), Z=1.24+.4*z;
  cam(Z,lerp(540,NX-10,z),NY,lerp(520,500,z),lerp(790,740,z),()=>{
    /* bending air */ const split=.6+.4*span(cr,-.1,.4); for(let j=-7;j<=7;j++){ const d=(j+.5)*66-(j<0?0:0), q=[]; for(let x=-160;x<=1260;x+=36) q.push([x,dhaara(d,x)]); ctx.save(); ctx.setLineDash([120,70]); ctx.lineDashOffset=-t*430-j*47; line(mod(q,false),Math.abs(j+.5)<2?13:9,C.white,(Math.abs(j+.5)<2.6?.8:.42)*split); ctx.restore(); }
    /* the blade, cut across */ const e=new Path2D(), L=600, th=46; e.moveTo(NX+L,plate(NX+L)-14); e.lineTo(NX+40,plate(NX+40)-th); e.quadraticCurveTo(NX-22,NY-th,NX-22,NY); e.quadraticCurveTo(NX-22,NY+th,NX+40,plate(NX+40)+th); e.lineTo(NX+L,plate(NX+L)+14); e.quadraticCurveTo(NX+L+14,plate(NX+L),NX+L,plate(NX+L)-14); e.closePath(); saaya(e,{dy:30,blur:36}); shape(e,lin(0,NY-60,0,NY+110,'#C98450','#8D5430','#4B2612'),{off:0,lw:11}); ctx.save(); ctx.clip(e); for(let i=0;i<9;i++) line(path([[NX+20+i*70,NY-90],[NX-40+i*70,NY+150]],false),7,'#3A1C0D',.22); fillp(rrect(NX,NY-44,600,14,6),C.white,.22); ctx.restore();
    /* blade moves this way */ if(cr<0){ const u=.5+.5*Math.sin(t*7); arrow(760,plate(760)-4,560-u*26,plate(560-u*26)-4,ease.out(span(s.t,.05,.4)),{color:C.mustard,lw:24}); }
    /* grains fly in; the ones straight ahead cannot turn in time and hit */ const from=cr+.2; if(from>0) for(let i=0;i<34;i++){ const P=1.25, st=from-i*.055; if(st<=0) continue; const u=fr(st/P), d=((i*7)%15-7)*34*(.8+.4*rnd(i,17)), hit=Math.abs(d)<74, x=lerp(-140,1240,u), stop=NX-34-26*Math.min(1,Math.max(0,tk)/3); if(hit&&x>stop){ const v=(x-stop)/1380*P; if(v<.16) for(let k=0;k<4;k++){ const a=Math.PI+(k-1.5)*.5; fillp(circle(stop+Math.cos(a)*v*330,NY+d*.5+Math.sin(a)*v*330,6*(1-v/.16)),'#FFE9C2'); } continue; } const y=hit?NY+d*lerp(1,.62,smooth((x+140)/500)):dhaara(d,x); kan(x,y,hit?17:13,i,{lw:4,warm:1}); }
    /* layer builds up on the nose, stays thin behind */ const grow=clamp(span(kn,0,.5)*.18+span(tk,-.1,1.1)*.5+span(l2,0,1.2)*.32), n=Math.floor(360*grow); for(let i=0;i<n;i++){ const a=Math.PI+(rnd(i,21)-.5)*2.5, lay=Math.pow(i/360,.8), R=(30+78*lay*(.55+.45*Math.cos((a-Math.PI)*1.1)))*(.86+.2*rnd(i,22)); const x=NX+14+Math.cos(a)*R*1.12, y=NY+Math.sin(a)*(R+16); chhota(x,y,6+7*rnd(i,23),i); } for(let i=0;i<16*grow;i++){ const a=Math.PI+(rnd(i,24)-.5)*2.2; resha(NX+10+Math.cos(a)*92*(.6+.5*grow),NY+Math.sin(a)*92*(.6+.5*grow),34+26*rnd(i,25),a+(rnd(i,26)-.5)*1.4,i,'#EADFCB',4); }
    for(let i=0;i<46*grow;i++){ const x=NX+60+rnd(i,27)*510, up=i%2?1:-1, half=lerp(th,14,(x-NX-40)/560); chhota(x,plate(x)+up*(half+4),4+3*rnd(i,28),i); }
    /* how thick */ if(mo>-.05){ const k=ease.out(span(mo,-.05,.25)), X0=NX-20, X1=NX-112; stroke([[X0,NY-150],[X0,NY-150-54*k]],{lw:10,color:C.white}); stroke([[X1,NY-150],[X1,NY-150-54*k]],{lw:10,color:C.white}); arrow((X0+X1)/2,NY-178,X0-3,NY-178,k,{color:C.white,lw:10}); arrow((X0+X1)/2,NY-178,X1+3,NY-178,k,{color:C.white,lw:10}); }
    if(vh>0) ghera(NX-20,NY,250,span(vh,0,.6),C.mustard,18);
  });
  if(ag>-.06&&l2<0){ const k=1-span(l2,-.25,-.05); tag('अगला किनारा',400,370,104,{fill:C.mustard,s:pop(ag,-.06)*k,r:-.03}); if(ki>-.1) arrow(340,456,334,690,span(ki,-.1,.2)*k,{color:C.white,lw:24}); }
  if(mo>-.05) tag('मोटी परत',330,340,108,{fill:'#EADFCB',s:pop(mo,-.05),r:-.03}); if(pr>-.02){ tag('पतली परत',800,1120,80,{fill:C.white,s:pop(pr,-.02),r:.03}); arrow(806,1050,808,882,span(pr,.08,.3),{color:C.white,lw:18}); }
};

/* ----- 5. touch and grip ----- */
SCENES.chipak=s=>{
  const t=s.T, ch=s.word('a1','छूते'), cp=s.word('a1','चिपक'), ja=s.word('a1','जाते'), hn=s.word('a1','हैं'), Y=1060; full(rad(540,760,1250,'#9BD06B','#3F8F52','#1C5540')); for(let i=0;i<14;i++) fillp(circle(fr(rnd(i,1)+t*.05)*1200-60,200+rnd(i,2)*760,8+16*rnd(i,3)),C.white,.12);
  /* the skin of the blade, very close: it is bumpy */ const top=x=>Y+Math.sin(x*.021)*15+Math.sin(x*.053+1)*8, q=[]; for(let x=-60;x<=1140;x+=20) q.push([x,top(x)]); const skin=path([...q,[1140,2000],[-60,2000]]); fillp(skin,lin(0,Y,0,Y+420,'#B67549','#7A4424','#3A1C0D')); line(path(q,false),12); line(path(q.map(([x,y])=>[x,y+15]),false),9,'#E2A874',.8);
  /* grip lines between grain and skin */ const pakad=(x,r,k)=>{ if(k<=0)return; for(let i=-3;i<=3;i++){ const X=x+i*r*.26, y0=top(X)+30, y1=top(X)-26-r*.13*i*i*.4, z=[]; for(let j=0;j<=6;j++) z.push([X+(j%2?1:-1)*(j===0||j===6?0:9)+Math.sin(t*20+i)*2,lerp(y0,lerp(y0,y1,k),j/6)]); stroke(z,{lw:17}); stroke(z,{lw:8,color:C.mustard}); } ghera(x,top(x)-10,r*2.1,span(k,.1,1)*.999,C.mustard,18); };
  const giro=(x,r,hit,i,stk)=>{ const u=clamp((hit+.42)/.42), y=lerp(-200,top(x)-r*.86,u*u), sq=hit>0?1-.16*Math.exp(-hit*9)*Math.cos(hit*26):1, pull=stk>0?Math.sin(t*13+i)*r*.03:0; if(hit<-.42)return; if(u<1) fillp(ov(x,top(x)+16,r*.8*u,16*u),'#000',.25); ctx.save(); ctx.translate(x+pull,y+r*.86); ctx.scale(1/Math.sqrt(sq),sq); ctx.translate(-x,-(y+r*.86)); for(let k=0;k<5;k++) resha(x+Math.cos(k*1.4+i)*r*.7,y+Math.sin(k*1.4+i)*r*.6,r*.7,k*1.4+i,k+i,'#6E665B',8); kan(x,y,r,i,{lw:10}); [[-.3,-.25,.16],[.28,.12,.13],[-.06,.38,.1],[.2,-.42,.09]].forEach(([a,b,c])=>fillp(circle(x+a*r,y+b*r,c*r),'#4F483F',.4)); ctx.restore(); pakad(x,r,span(stk,-.05,.22)); if(hit>0&&hit<.4) for(let k=0;k<9;k++){ const a=Math.PI+(k+.5)*Math.PI/9; stroke([[x+Math.cos(a)*(r+hit*220),top(x)+Math.sin(a)*(40+hit*160)],[x+Math.cos(a)*(r+44+hit*260),top(x)+Math.sin(a)*(60+hit*200)]],{lw:12,color:C.white,alpha:1-hit/.4}); } };
  giro(860,92,ja,5,ja-.12); giro(196,78,hn+.1,2,hn-.02); giro(520,196,ch,7,cp);
  /* wind tries to pull it off */ if(cp>-.1) for(let i=0;i<7;i++){ const u=fr(t*1.3+i*.29), y=330+i*78, x=lerp(-300,1100,u); line(mod([[x,y],[x+120,y-18],[x+260,y+8]],false),13,C.white,.55*Math.sin(u*Math.PI)); }
  if(cp>-.06) tag('पकड़',512,350,130,{fill:C.mustard,s:pop(cp,-.06),r:-.04});
};

/* ----- 6. a little static pulls too, the way a comb pulls paper ----- */
function bijliRekha(x0,y0,x1,y1,seed,t,{lw=9,color='#FFE45C'}={}){ const k=Math.floor(t*16)+seed*7, q=[]; for(let i=0;i<=6;i++){ const u=i/6, j=i===0||i===6?0:(rnd(k*3+i,77)-.5)*46; q.push([lerp(x0,x1,u)+j*.5,lerp(y0,y1,u)+j]); } stroke(q,{lw:lw*2.6,color:'#FFD83A',alpha:.3}); stroke(q,{lw,color}); stroke(q,{lw:lw*.4,color:C.white}); }
SCENES.bijli=s=>{
  const t=s.T, rg=s.word('a2','रगड़'), bj=s.word('a2','बिजली'), un=s.word('a2','उन्हें'), kh=s.word('a2','खींच'), js=s.word('a2','जैसे'), kg=s.word('a2','कंघी'), pp=s.word('a2','काग़ज़'); full(lin(0,0,0,1920,'#2C1557','#5A2A93','#2A1450')); dots('#C9A2FF',{alpha:.12,dx:s.t*18,gap:74});
  const up=ease.io(span(js,-.35,.2)), by=lerp(760,430,up), sc=lerp(1,.72,up), glow=span(bj,-.05,.25);
  at(540,by,{s:sc},()=>{ /* side of a blade */ const bw=880, p=rrect(-bw/2,-52,bw,104,48); if(glow>0){ fillp(rrect(-bw/2-60,-140,bw+120,280,140),rad(0,0,520,'rgba(255,226,92,.55)','rgba(255,226,92,.18)','rgba(255,226,92,0)'),glow*(.8+.2*Math.sin(t*18))); } saaya(p,{dy:26}); shape(p,lin(0,-52,0,52,'#C98450','#8D5430','#4B2612'),{off:0,lw:11}); fillp(rrect(-bw/2+40,-36,bw-80,16,8),C.white,.28); fillp(rrect(bw/2-190,-46,26,92,2),'#F2C566');
    /* air rubs along it */ const rub=span(rg,-.05,.2)*(1-.75*span(un,0,.4)); if(rub>0) for(let i=0;i<14;i++){ const u=fr(t*2.1+i*.173), side=i%2?1:-1, x=lerp(-640,560,u), y=side*(78+26*(i%3)); stroke([[x,y],[x+110,y-side*8],[x+210,y]],{lw:12,color:'#BFEFFF',alpha:.85*rub*Math.sin(u*Math.PI)}); if(rg>.3&&i<6) fillp(circle(-400+i*160+30*Math.sin(t*9+i),side*56,5+5*Math.abs(Math.sin(t*15+i))),'#FFE45C',rub); }
    if(glow>0) for(let i=0;i<7;i++){ const x=-390+i*130, sd=i%2?1:-1; if(rnd(Math.floor(t*9)+i*5,81)>.32) bijliRekha(x-36,sd*56,x+34,sd*(104+26*rnd(i,82)),i,t,{lw:7}); }
    /* dust is drawn in from both sides */ for(let i=0;i<34;i++){ const sd=i%2?1:-1, X=-400+rnd(i,83)*800, far=250+190*rnd(i,84), dl=i*.022, a=smooth(span(kh,-.75+dl,-.05+dl)), k=Math.pow(a,2.2), fl=(1-k)*14, x=X+(rnd(i,85)-.5)*170*(1-k)+Math.sin(t*2+i)*fl, y=sd*lerp(far,62,k)+Math.cos(t*2.3+i*2)*fl; if(a>0&&a<.95) stroke([[x,y],[x+(rnd(i,85)-.5)*50*(1-k),y+sd*70*(1-k)]],{lw:7,color:'#FFE9A6',alpha:.6}); kan(x,y,13+8*rnd(i,86),i,{lw:4,warm:1}); }
    if(kh>-.05&&js<0) [-250,0,250].forEach(x=>{ arrow(x,-330,x,-160,span(kh,-.05,.25),{color:C.mustard,lw:26}); arrow(x,330,x,160,span(kh,-.05,.25),{color:C.mustard,lw:26}); }); });
  /* comb and paper */ if(js>-.3){ const inn=ease.back(span(js,-.3,.25)), cy=820+Math.sin(t*3)*5, cx=lerp(1560,540,inn), lift=pp+.1; const fl=ov(540,1236,470,64); fillp(fl,'#1B0C38',.55*inn); shape(rrect(120,1206,840,54,16),lin(0,1206,0,1260,'#7D55C2','#3F2478'),{off:0,lw:9,alpha:inn});
    at(cx,cy,{r:-.03+.015*Math.sin(t*4)},()=>{ fillp(ov(0,60,420,150),rad(0,60,420,'rgba(255,226,92,.45)','rgba(255,226,92,0)'),.8+.2*Math.sin(t*17)); const tooth=lin(0,-20,0,150,'#F2503C','#B4231F'); for(let i=0;i<19;i++) shape(rrect(-333+i*36,-12,19,152,9),tooth,{off:0,lw:5}); const sp=rrect(-360,-78,720,86,38); saaya(sp,{dy:12,blur:18}); shape(sp,lin(0,-78,0,8,'#FF8A72','#E23A2A','#A51E1B'),{off:0,lw:10}); fillp(rrect(-320,-62,640,15,8),C.white,.4); if(kg>-.05) for(let i=0;i<5;i++) if(rnd(Math.floor(t*10)+i*3,87)>.3) bijliRekha(-290+i*140,146,-260+i*140,206,i+9,t,{lw:6}); });
    for(let i=0;i<20;i++){ const x=190+i*37+10*rnd(i,88), k=Math.pow(smooth(span(lift,i%5*.05,.42+i%5*.05)),1.6), y=lerp(1194-14*(i%3),cy+158+10*(i%3),k)+Math.sin(t*9+i)*3*k; at(x,y,{r:(rnd(i,89)-.5)*1.2+k*Math.sin(t*6+i)*.35,s:clamp(inn)},()=>shape(path([[-21,-15],[18,-18],[22,13],[-16,17]]),i%3?'#FFFDF4':'#FFD98A',{off:0,lw:5})); }
  }
  if(bj>-.06&&js<-.25) tag('हल्की बिजली',540,300,100,{fill:'#FFE45C',s:pop(bj,-.06)*(1-span(js,-.45,-.28)),r:-.02}); if(kh>.0) tag('खिंचाव',lerp(540,540,up),lerp(1166,640,up),lerp(110,92,up),{fill:C.mustard,s:pop(kh,.0),r:.02});
};

/* ----- 7. blow on a dusty table ----- */
const mezX=(u,v)=>lerp(lerp(150,930,u),lerp(-90,1170,u),v), mezY=v=>lerp(640,1262,Math.pow(v,1.25)), mezS=v=>lerp(.6,1.15,v);
SCENES.mez=s=>{
  const t=s.T, dl=s.word('t1','धूल'), ph=s.word('t1','फूँक'), mt=s.word('t1','मोटे'), ud=s.word('t1','उड़ेंगे'), mh=s.word('t1','महीन'), pr=s.word('t1','परत'), vh=s.word('t1','वहीं'); full(lin(0,0,0,700,'#F8C54A','#E99A2C')); for(let i=0;i<7;i++) for(let j=0;j<5;j++) at(90+i*150+(j%2)*75,110+j*120,{r:Math.PI/4},()=>fillp(rrect(-22,-22,44,44,6),'#FFE29A',.4));
  /* light from a window */ fillp(path([[620,-20],[1100,-20],[1100,1000],[260,1262],[-40,1262]]),'#FFF6D0',.22);
  const topP=path([[mezX(0,0),mezY(0)],[mezX(1,0),mezY(0)],[mezX(1,1),mezY(1)],[mezX(0,1),mezY(1)]]); fillp(rrect(-90,1262,1260,900,0),lin(0,1262,0,1700,'#7A3F1C','#3F1D0B')); shape(rrect(-60,1300,1200,190,14),'#8D4B22',{off:0,lw:9}); saaya(topP,{dy:24}); shape(topP,lin(0,640,0,1262,'#8B4A22','#B66A35','#C97C41'),{off:0,lw:11}); ctx.save(); ctx.clip(topP); for(let i=0;i<11;i++) line(path([[mezX(i/10+.02,0),640],[mezX(i/10+.02,1),1262]],false),6,'#5E2E12',.3);
  /* the grey film, with a clean ring where a glass used to stand */ const ringX=mezX(.3,.52), ringY=mezY(.52), film=new Path2D(); film.addPath(topP); film.addPath(ov(ringX,ringY,96,40)); ctx.save(); ctx.fillStyle='rgba(206,196,178,.62)'; ctx.fill(film,'evenodd'); ctx.restore(); for(let i=0;i<620;i++){ const u=rnd(i,91), v=Math.sqrt(rnd(i,92)), x=mezX(u,v), y=mezY(v); if(Math.pow((x-ringX)/96,2)+Math.pow((y-ringY)/40,2)<1.05) continue; fillp(circle(x,y,(1.6+2.4*rnd(i,93))*mezS(v)),i%3?'#EDE4D2':'#8C8376',.55+.4*Math.sin(t*3+i)*(dl>0&&dl<1.1?1:.25)); } ctx.restore(); line(topP,10); stroke([[-90,1262],[1170,1262]],{lw:11});
  /* steel glass that left the ring */ const gx=mezX(.57,.2), gy=mezY(.2); fillp(ov(gx+26,gy+6,78,24),'#3A1C0D',.4); const gl=path([[gx-62,gy-190],[gx+62,gy-190],[gx+48,gy],[gx-48,gy]]); shape(gl,lin(gx-62,0,gx+62,0,'#EEF3F5','#A9B8BF','#F7FAFB','#7F8E96'),{off:0,lw:9}); shape(ov(gx,gy-190,62,17),'#5F6E76',{off:0,lw:8}); shape(ov(gx,gy,48,13),'#93A3A9',{off:0,lw:0});
  /* the puff of breath */ const blow=span(ph,.05,.35)*(1-span(ud,.5,1.0)); if(ph>.0) for(let i=0;i<16;i++){ const st=ph-.02-i*.07, u=st/.95; if(u<=0||u>=1||ud>.9) continue; const v=.12+.8*rnd(i,94), x=lerp(-160,1180,ease.out(u)), y=mezY(v)-110*mezS(v)-40*Math.sin(u*3); const r=(34+60*u)*(.8+.5*rnd(i,95)); fillp(circle(x,y,r),rad(x-r*.3,y-r*.3,r*1.3,'rgba(255,255,255,.95)','rgba(214,244,255,.45)','rgba(214,244,255,0)'),1-u*.6); }
  if(blow>0) for(let i=0;i<8;i++){ const u=fr(t*1.7+i*.31), y=720+i*66, x=lerp(-350,1000,u), q=[[x,y],[x+130,y-14],[x+260,y+4],[x+330,y-30],[x+296,y-62],[x+262,y-40]]; line(mod(q,false),13,C.white,.85*blow*Math.sin(u*Math.PI)); }
  /* big grains leave, one after another */ for(let i=0;i<24;i++){ const u=.06+.9*rnd(i,96), v=.1+.84*rnd(i,97), x0=mezX(u,v), y0=mezY(v), m=mezS(v), go=ud+.35-u*.42-.02*(i%5), r=(17+13*rnd(i,98))*m; if(Math.pow((x0-ringX)/120,2)+Math.pow((y0-ringY)/60,2)<1) continue; const g=Math.max(0,go), x=x0+g*g*1500+g*260, y=y0-r*.6-Math.sin(Math.min(1,g*1.6)*Math.PI*.6)*250*(.6+.6*rnd(i,99)), hl=mt>-.05&&go<0?1+.4*Math.sin(clamp((mt+.05-i*.008)/.4)*Math.PI):1; if(x>1180) continue; if(go<=0) fillp(ov(x0+r*.3,y0+r*.1,r,r*.36),'#3A1C0D',.35); at(x,y,{r:g*9+i,s:hl},()=>{ kan(0,0,r,i,{lw:5}); if(i%4===0) resha(r*.5,0,r*1.5,.4,i,'#5A534A',5); }); }
  /* lens on the film that stayed */ if(pr>-.3){ const k=pop(pr,-.3), lx=690, ly=940; arrow(lx-150,ly+110,lx-330,ly+200,0); at(lx,ly,{s:k},()=>{ at(0,0,{r:.8},()=>{ shape(rrect(196,-26,220,52,24),lin(0,-26,0,26,'#F6C65A','#A8680C'),{off:0,lw:10}); }); const c=circle(0,0,205); saaya(c,{dy:20}); fillp(c,'#B66A35'); ctx.save(); ctx.clip(c); fillp(rrect(-220,-220,440,440,0),lin(0,-220,0,220,'#A95F2D','#C97C41')); for(let i=0;i<5;i++) line(path([[-210+i*105,-220],[-240+i*110,220]],false),8,'#5E2E12',.35); for(let i=0;i<150;i++) kan(-215+rnd(i,101)*430,-215+rnd(i,102)*430,9+9*rnd(i,103),i,{lw:2.5}); fillp(ov(-80,-96,86,40,-.7),C.white,.4); ctx.restore(); line(c,34); line(c,18,'#E6EEF2'); }); if(vh>0) ghera(lx,ly,360,span(vh,0,.6),C.mustard,20); }
  if(mt>-.06&&mh<-.1) tag('मोटे कण',540,372,112,{fill:'#EADFCB',s:pop(mt,-.06)*(1-span(mh,-.28,-.12)),r:-.03}); if(mh>-.05) tag('महीन परत',540,372,116,{fill:C.mustard,s:pop(mh,-.05)*(1+.05*Math.sin(clamp(vh/.4)*Math.PI)),r:.02});
};

/* ----- 8. switch off, then wipe with a damp cloth ----- */
function kapdaBox(x,y,w,h,t,grime,r=0){ at(x,y,{r},()=>{ const q=[], n=7; for(let i=0;i<=n;i++) q.push([-w/2+w*i/n,-h/2+Math.sin(i*1.7+t*3)*9]); for(let i=1;i<=4;i++) q.push([w/2+Math.sin(i*2+t*3)*8,-h/2+h*i/4]); for(let i=n-1;i>=0;i--) q.push([-w/2+w*i/n,h/2+Math.sin(i*2.1+t*4)*12]); for(let i=3;i>=1;i--) q.push([-w/2+Math.cos(i*2+t*3)*8,-h/2+h*i/4]); const p=mod(q); saaya(p,{dy:20,blur:26}); shape(p,lin(-w/2,-h/2,w/2,h/2,'#8FE0F5','#46B4DA','#2486B8'),{off:0,lw:10}); ctx.save(); ctx.clip(p); for(let i=0;i<5;i++) line(path([[-w/2+w*(i+.5)/5,-h],[-w/2+w*(i+.5)/5,h]],false),13,C.white,.35); for(let i=0;i<3;i++) line(path([[-w,-h/2+h*(i+.5)/3],[w,-h/2+h*(i+.5)/3]],false),13,C.white,.35); line(mod([[-w*.3,-h/2],[-w*.18,-h*.1],[-w*.26,h*.5]],false),8,'#1C6E9A',.5); line(mod([[w*.12,-h/2],[w*.22,0],[w*.1,h*.5]],false),8,'#1C6E9A',.5); for(let i=0;i<70*grime;i++) chhota(-w/2+w*rnd(i,111),h/2-h*.42*Math.pow(rnd(i,112),1.4),4+6*rnd(i,113),i); ctx.restore(); }); }
function boond(x,y,r){ const p=new Path2D(); p.moveTo(x,y-r*1.7); p.quadraticCurveTo(x+r*1.15,y-r*.2,x+r*.85,y+r*.35); p.arc(x,y+r*.2,r*.88,.15,Math.PI-.15); p.quadraticCurveTo(x-r*1.15,y-r*.2,x,y-r*1.7); p.closePath(); shape(p,lin(x-r,y-r,x+r,y+r,'#E3FAFF','#58C4EC'),{off:0,lw:5}); }
function badiPatti(cx,cy,clean,k,{w=128,L=980,sz=1.7}={}){ const x0=cx-L/2, p=pattiPath(0,L,w), m=new DOMMatrix().translate(x0,cy), sp=xf(p,m); saaya(sp,{dy:34,blur:40}); shape(xf(p,new DOMMatrix().translate(x0,cy+22)),'#3A1C0D',{off:0,lw:9}); shape(sp,lin(0,cy-w,0,cy+w,'#C27C4C','#8D5430','#6B3A1E'),{off:0,lw:11}); ctx.save(); ctx.clip(sp); fillp(rrect(x0+L*.8,cy-w,34,2*w,2),'#F2C566'); fillp(rrect(x0+20,cy-w*.55,L,26,13),C.white,.18);
  if(clean>x0){ ctx.save(); ctx.beginPath(); ctx.rect(x0-20,cy-w-20,clean-x0+20,2*w+40); ctx.clip(); fillp(sp,lin(0,cy-w,0,cy+w,'#DA9560','#A5673C','#7A4424')); fillp(rrect(x0+L*.8,cy-w,34,2*w,2),'#FFD978'); fillp(rrect(x0+20,cy-w*.6,L,34,17),C.white,.5); ctx.restore(); } ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(Math.max(clean,-50),cy-w-60,1300,2*w+140); ctx.clip(); ctx.save(); ctx.clip(sp); fillp(sp,'#C2B7A4',.42*k); ctx.restore(); pattiDhool(x0,x0+L,w,k,(x,y)=>[x,cy+y],{n:430,sz,seed:7,film:1.3}); for(let i=0;i<20*k;i++){ const u=.05+.9*rnd(i,57), x=lerp(x0,x0+L,u); resha(x,cy+dhaarY(u,w),30+30*rnd(i,58),.9+1.4*rnd(i,59),i,'#A99E8C',5); } ctx.restore(); }
SCENES.kapda=s=>{
  const t=s.T, cu=s.word('n1','छूकर'), ht=s.word('n1','हटाना'), is=s.word('n1','इसलिए'), pk=s.word('n1','पंखा'), bd=s.word('n1','बंद'), nm=s.word('n1','नम'), kp=s.word('n1','कपड़े'), po=s.word('n1','पोंछिए');
  const A=ease.io(span(is,-.15,.25)), B=ease.io(span(nm,-.3,.05)); full(lin(0,0,1080,1920,'#F78FA7','#E8607F','#A8305E')); rays(540,760,C.white,{alpha:.12,rot:t*.05});
  /* shot 1: a cloth corner touches the layer and picks it up */ if(A<1) at(-1200*A,0,{},()=>{ badiPatti(540,900,0,1); const dn=ease.out(span(cu,-.2,.12)), lf=ease.io(span(ht,.05,.5)), y=lerp(200,800,dn)-lf*250; if(ht>0){ ctx.save(); fillp(ov(520,900,190,96),'#B0703F'); fillp(ov(480,860,110,26),C.white,.35); ctx.restore(); for(let i=0;i<14;i++){ const u=clamp(ht/.7); chhota(380+rnd(i,3)*290+Math.sin(u*5+i)*16,lerp(860,y+90,ease.out(u))+rnd(i,4)*50,6+5*rnd(i,5),i); } } kapdaBox(520,y,430,300,t,ht>0?1:0,-.06+.04*Math.sin(t*4)); if(cu>0) ghera(520,900,380,span(cu,0,.5),C.white,20); });
  /* shot 2: the switch */ if(A>0&&B<1) at(1200*(1-A)-1200*B,0,{},()=>{ const off=bd>0; pankha(540,470,430,ruko(bd,.5,14,0,.95),{fast:1-span(bd,.15,.6),dust:1,tilt:.33}); const bp=rrect(265,760,550,430,38); saaya(bp); shape(bp,lin(265,760,815,1190,'#FFFFFF','#F6EEDF','#D8CBB4'),{off:0,lw:12}); shape(rrect(310,806,210,338,26),'#ECE2CF',{off:0,lw:8});
      const f=ease.back(span(bd,-.06,.1)), key=rrect(344,840,142,270,20); shape(key,'#C9BCA3',{off:0,lw:8}); shape(rrect(350,lerp(846,978,1-f),130,126,16),lin(0,846,0,1104,'#FFFFFF',off?'#E4D8C2':'#FFF6E0'),{off:0,lw:8}); fillp(rrect(350,lerp(978,846,1-f),130,126,16),'#00000022'); shape(circle(415,lerp(870,1080,1-f)+(f>.5?38:-38),11),off?'#8B8272':'#3DDC6E',{off:0,lw:5}); if(!off) fillp(circle(415,1042,34),rad(415,1042,34,'rgba(61,220,110,.6)','rgba(61,220,110,0)'));
      shape(circle(668,975,112),lin(560,870,780,1080,'#FFFFFF','#CFC2AA'),{off:0,lw:10}); for(let i=0;i<7;i++){ const a=Math.PI*.8+i*Math.PI*1.4/6; fillp(circle(668+Math.cos(a)*138,975+Math.sin(a)*138,7),'#7A6E5B'); } at(668,975,{r:.4},()=>shape(rrect(-15,-92,30,184,14),'#E2412B',{off:0,lw:8})); if(bd>-.03) ghera(415,975,320,span(bd,-.03,.5),C.mustard,22); });
  if(bd>-.05&&B<.6) tag('बंद',540,686,100,{fill:C.red,color:C.white,s:pop(bd,-.05)*(1-span(B,0,.6)),r:-.03});
  /* shot 3: wipe */ if(B>0) at(1200*(1-B),0,{},()=>{ const u=ease.io(span(po,-.05,.62)), cx=lerp(130,1180,u); badiPatti(540,850,u>0?cx-20:0,1); const y=lerp(660,800,ease.out(span(kp,-.1,.3))), x=u>0?cx:lerp(560,130,ease.io(span(kp,-.05,.4))); if(u<1) kapdaBox(x,u>0?842+Math.sin(u*20)*12:y,300,380,t,u,-.08+Math.sin(u*22)*.06); if(u<.05) for(let i=0;i<5;i++){ const v=fr(t*1.2+i*.2); boond(x-110+i*55,y+210+v*110,17*(1-v*.4)); } if(u>=1||po>.4) for(let i=0;i<6;i++){ const a=pop((po-.45-i*.09),0,.3), X=150+i*156, Y=800+((i*37)%60)-20, k=a*(.75+.25*Math.sin(t*8+i)); at(X,Y,{s:k,r:t*.6},()=>{ const q=[]; for(let j=0;j<8;j++){ const an=j*TAU/8, R=j%2?13:52; q.push([Math.cos(an)*R,Math.sin(an)*R]); } shape(path(q),'#FFF6C9',{off:0,lw:5}); }); } });
  if(nm>-.05) tag('नम कपड़ा',540,340,112,{fill:'#A8F2FF',s:pop(nm,-.05),r:-.02});
};

/* ----- 9. wind for everyone, except its own dust ----- */
SCENES.end=s=>{
  const t=s.T, pk=s.word('e1','पंखा'), sb=s.word('e1','सबको'), hv=s.word('e1','हवा'), dt=s.word('e1','देता'), bs=s.word('e1','बस'), ap=s.word('e1','अपनी'), dh=s.word('e1','धूल'), nh=s.word('e1','नहीं'), FX=370, FY=690, R=262;
  full(lin(0,0,0,1300,'#274C77','#3F7CA6','#8FC1C9')); const z=ease.io(span(bs,-.15,.6)), Z=lerp(1,2.25,z)+.04*span(dh,0,2);
  const w1=span(sb,-.1,.4), w2=span(hv,-.1,.4), w3=span(dt,-.1,.4), px=FX+150, py=FY+40;
  cam(Z,lerp(540,px,z),lerp(960,py,z),540,lerp(960,760,z),()=>{
    for(let i=0;i<9;i++) for(let j=0;j<9;j++) if((i+j)%2) fillp(circle(i*135,j*135+40,10),C.white,.13);
    /* floor and little table */ ctx.fillStyle=lin(0,1230,0,1920,'#8A5A3C','#4E2D1B'); ctx.fillRect(-400,1230,1900,1200); stroke([[-400,1230],[1500,1230]],{lw:11});
    /* curtain */ { const q=[], b=[]; for(let i=0;i<=10;i++){ const k=i/10, sway=k*k*(150*w1+Math.sin(t*6-i*.6)*34*w1+Math.sin(t*2)*5); q.push([800+sway*.8,190+i*82]); b.push([980+sway*.9,190+i*82]); } const p=new Path2D(); q.forEach((v,i)=>i?p.lineTo(v[0],v[1]):p.moveTo(v[0],v[1])); b.reverse().forEach(v=>p.lineTo(v[0],v[1])); p.closePath(); saaya(p,{dx:10}); shape(p,lin(800,0,1010,0,'#F4B32E','#D98614','#F9CE6B','#D98614'),{off:0,lw:9}); shape(rrect(740,166,420,30,14),'#6B3A1E',{off:0,lw:8}); }
    /* potted plant */ { const X=845, Y0=1230; for(let i=0;i<7;i++){ const a=-1.5+(i-3)*.33+w3*(.34+.12*Math.sin(t*7+i)), l=190+30*(i%3); at(X,Y0-110,{r:a+Math.PI/2},()=>{ const p=new Path2D(); p.moveTo(0,0); p.quadraticCurveTo(-46,-l*.55,0,-l); p.quadraticCurveTo(46,-l*.55,0,0); shape(p,lin(-30,0,30,0,'#8FD06A','#3E8E41'),{off:0,lw:7}); stroke([[0,-10],[0,-l*.8]],{lw:5,color:'#2A6B32'}); }); } shape(path([[X-84,Y0-126],[X+84,Y0-126],[X+60,Y0],[X-60,Y0]]),lin(X-80,0,X+80,0,'#F08A5B','#B5502B'),{off:0,lw:9}); shape(rrect(X-94,Y0-150,188,36,8),'#E2723F',{off:0,lw:8}); }
    /* paper windmill */ { const X=716, Y0=560; stroke([[X,Y0],[X,1230]],{lw:22}); stroke([[X,Y0],[X,1226]],{lw:10,color:'#F7E9CB'}); at(X,Y0,{r:.3+Math.max(0,hv+.1)*9*w2},()=>{ for(let i=0;i<4;i++) at(0,0,{r:i*Math.PI/2},()=>{ shape(path([[0,0],[0,-104],[74,-74]]),['#E2412B','#5C9E4A','#F49FA6','#F4B32E'][i],{off:0,lw:8}); shape(path([[0,0],[0,-104],[-22,-46]]),C.white,{off:0,lw:7}); }); }); shape(circle(X,Y0,14),C.white,{off:0,lw:6}); }
    /* wind from the fan */ if(z<.7) for(let i=0;i<8;i++){ const u=fr(t*1.2+i*.27), y=470+i*62, x=lerp(560,1060,u); line(mod([[x,y],[x+60,y-14],[x+130,y+6]],false),11,C.white,.8*Math.sin(u*Math.PI)*span(pk,0,.4)*(1-z)); }
    /* table fan */ const slow=span(bs,-.1,.75), rot=ruko(bs,.12,13,-.1,1.0); shape(rrect(FX-34,FY+230,68,300,16),lin(FX-34,0,FX+34,0,'#F4F8FA','#A7B7BF','#6E7E86'),{off:0,lw:9}); const base=rrect(FX-190,1160,380,72,34); saaya(base); shape(base,lin(0,1160,0,1232,'#F6F9FA','#A9B8BF'),{off:0,lw:10}); [-90,-30,30,90].forEach((d,i)=>shape(rrect(FX+d-20,1146,40,26,6),i===1?C.red:C.white,{off:0,lw:6}));
    const cage=circle(FX,FY,R); saaya(cage,{dy:26,blur:40}); fillp(cage,rad(FX,FY,R,'#2E5E7E','#17364F'));
    const petal=()=>{ const p=new Path2D(); p.moveTo(30,-26); p.bezierCurveTo(90,-120,210,-118,232,-34); p.bezierCurveTo(240,30,200,86,120,74); p.bezierCurveTo(70,66,40,44,30,22); p.closePath(); return p; }, pe=petal();
    if(slow<1) for(let g=0;g<5;g++) for(let i=0;i<3;i++) at(FX,FY,{r:rot-g*.13+i*TAU/3},()=>fillp(pe,'#6FE0D2',.22*(1-slow)*(1-g/6)));
    if(slow>0) for(let i=0;i<3;i++) at(FX,FY,{r:rot+i*TAU/3,a:slow},()=>{ saaya(pe,{dy:8,blur:14}); shape(pe,lin(30,-110,220,80,'#A6F0E4','#4CC3B5','#23867F'),{off:0,lw:8}); /* its own dust, still there */ const E=u=>{ const q=[[232,-34],[240,30],[200,86],[120,74]], v=1-u; return [v*v*v*q[0][0]+3*v*v*u*q[1][0]+3*v*u*u*q[2][0]+u*u*u*q[3][0],v*v*v*q[0][1]+3*v*v*u*q[1][1]+3*v*u*u*q[2][1]+u*u*u*q[3][1]]; }; for(let k=0;k<120;k++){ const [x,y]=E(rnd(k,121)), d=Math.pow(rnd(k,122),1.6)*.22; chhota(x*(1-d)+3,y*(1-d)+3,2.6+3.4*rnd(k,123),k); } for(let k=0;k<50;k++) fillp(circle(70+rnd(k,124)*140,-70+rnd(k,125)*120,1.4+1.8*rnd(k,126)),DH[k%5],.8); if(i===0&&ap>0) line(pe,16,'#A8F2FF',.45+.35*Math.sin(t*6)); });
    shape(circle(FX,FY,48),rad(FX-14,FY-16,64,'#FFFFFF','#F4B32E','#B9780F'),{off:0,lw:8}); const wire=.85-.68*z; for(let i=0;i<26;i++){ const a=i*TAU/26; stroke([[FX+Math.cos(a)*52,FY+Math.sin(a)*52],[FX+Math.cos(a+.16)*R,FY+Math.sin(a+.16)*R]],{lw:4,color:'#E6EEF2',alpha:wire}); } [.42,.72].forEach(k=>line(circle(FX,FY,R*k),4,'#E6EEF2',wire)); line(cage,22); line(cage,11,'#E6EEF2');
  });
  if(z>.6) for(let i=0;i<5;i++){ const u=fr(t*.9+i*.21), y=300+i*52, x=lerp(-300,1100,u); line(mod([[x,y],[x+130,y-20],[x+270,y+8]],false),15,C.white,.6*Math.sin(u*Math.PI)*span(z,.6,1)); }
  if(dh>-.06) tag('धूल वहीं',540,1205,124,{fill:C.mustard,s:pop(dh,-.06)*(1+.06*Math.sin(clamp(nh/.4)*Math.PI)),r:-.03}); if(nh>0) ghera(540,760,520,span(nh,0,.7),C.mustard,20);
};
