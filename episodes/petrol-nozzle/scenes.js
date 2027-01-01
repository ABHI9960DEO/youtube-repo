/* Petrol-nozzle episode. Drawing area: y 230-1290. Captions sit at y ~1410.
   One idea runs through it: the nozzle breathes air (pale blue dots) through a tiny hole.
   Petrol (amber) covers the hole, the air stops, and that alone shuts the valve. */

/* ----- small tools ----- */
const TAU=Math.PI*2, fr=v=>v-Math.floor(v), smooth=u=>{ u=clamp(u); return u*u*(3-2*u); };
const ov=(x,y,rx,ry,r=0)=>{ const p=new Path2D(); p.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),r,0,TAU); return p; };
const line=(p,lw=LW,color=C.ink,a=1)=>{ if(a<=0)return; ctx.save(); ctx.globalAlpha*=a; ctx.lineCap=ctx.lineJoin='round'; ctx.lineWidth=lw; ctx.strokeStyle=color; ctx.stroke(p); ctx.restore(); };
const fillp=(p,color,a=1)=>{ if(a<=0)return; ctx.save(); ctx.globalAlpha*=a; ctx.fillStyle=color; ctx.fill(p); ctx.restore(); };
const lin=(x0,y0,x1,y1,...cs)=>{ const g=ctx.createLinearGradient(x0,y0,x1,y1); cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c)); return g; };
const rad=(x,y,r,...cs)=>{ const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(1,r)); cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c)); return g; };
const full=f=>{ ctx.fillStyle=f; ctx.fillRect(-900,-900,2900,3800); };
const clipTo=(p,fn)=>{ ctx.save(); ctx.clip(p); fn(); ctx.restore(); };
function cam(z,fx,fy,tx,ty,fn){ ctx.save(); ctx.translate(tx,ty); ctx.scale(z,z); ctx.translate(-fx,-fy); fn(); ctx.restore(); }
function ring(x,y,r,p,color=C.white,lw=16,sq=1){ if(p<=0||p>=1)return; line(ov(x,y,r*p,r*p*sq),lw*(1-p*.6),color,1-p); }
function chhaya(p,{dy=20,blur=30,a=.36,dx=0}={}){ const m=ctx.getTransform(), F=6000; ctx.save(); ctx.shadowColor=`rgba(20,14,30,${a})`; ctx.shadowBlur=blur; ctx.shadowOffsetX=dx+m.a*F; ctx.shadowOffsetY=dy+m.b*F; ctx.translate(-F,0); ctx.fillStyle='#000'; ctx.fill(p); ctx.restore(); }
function mod(q,closed=true){ const p=new Path2D(), n=q.length; if(closed){ for(let i=0;i<n;i++){ const a=q[i], b=q[(i+1)%n], mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2; i?p.quadraticCurveTo(a[0],a[1],mx,my):p.moveTo(mx,my); } const a=q[0], b=q[1]; p.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2); p.closePath(); }
  else { p.moveTo(q[0][0],q[0][1]); for(let i=1;i<n-1;i++) p.quadraticCurveTo(q[i][0],q[i][1],(q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2); p.lineTo(q[n-1][0],q[n-1][1]); } return p; }
const jhatka=(v,len=.4)=>Math.sin(clamp(v/len)*Math.PI);                       // one short bump after a word
/* walk along a smooth route: u 0..1 -> [x,y] at constant speed */
function raah(pts){ const q=[], n=pts.length, P=i=>pts[clamp(i,0,n-1)]; for(let i=0;i<n-1;i++) for(let k=0;k<14;k++){ const f=k/14,a=P(i-1),b=P(i),c=P(i+1),d=P(i+2),h=j=>.5*(2*b[j]+(c[j]-a[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(3*b[j]-a[j]-3*c[j]+d[j])*f*f*f); q.push([h(0),h(1)]); } q.push(pts[n-1]);
  const L=[0]; for(let i=1;i<q.length;i++) L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1])); const T=L[L.length-1];
  const f=u=>{ const d=clamp(u)*T; let i=1; while(i<L.length-1&&L[i]<d) i++; const k=(d-L[i-1])/(L[i]-L[i-1]||1); return [lerp(q[i-1][0],q[i][0],k),lerp(q[i-1][1],q[i][1],k)]; }; f.len=T; f.upto=u=>{ const o=[]; for(let i=0;i<=40;i++) o.push(f(u*i/40)); return o; }; return f; }

/* ----- the two things that move: petrol and air ----- */
const PET=['#FFDD70','#FFB02A','#E8780E','#A8480A'], HAWA='#D5F7FF';
function hawa(x,y,r=13,a=1){ if(a<=0||r<=0)return; ctx.save(); ctx.globalAlpha*=a; fillp(circle(x,y,r),rad(x-r*.3,y-r*.35,r*1.3,'#FFFFFF','#CFF5FF','#7FD3EE')); line(circle(x,y,r),Math.max(3,r*.3),'#0D4460'); ctx.restore(); }
/* a body of petrol with a moving surface */
function petrol(x0,x1,y,bottom,t,{amp=7,a=1,side=40}={}){ const q=[]; for(let i=0;i<=24;i++){ const x=lerp(x0,x1,i/24); q.push([x,y+Math.sin(x*.021+t*4.2)*amp+Math.sin(x*.043-t*6.1)*amp*.5]); } const p=path([...q,[x1+side*0,bottom],[x0,bottom]]); fillp(p,lin(0,y,0,Math.max(y+60,bottom),...PET),a); line(path(q.map(v=>[v[0],v[1]+14]),false),8,'#FFF1B8',.75*a); line(path(q,false),8); return p; }
/* petrol pouring down */
function dhaar(x,y0,y1,w,t,{a=1}={}){ if(y1<=y0||w<=0)return; const L=[],R=[]; const n=Math.max(8,Math.round((y1-y0)/16)); for(let i=0;i<=n;i++){ const y=lerp(y0,y1,i/n), k=w*(.5-.10*i/n)*(1+.05*Math.sin(y*.021-t*15)*Math.min(1,(y-y0)/60)); L.push([x-k,y]); R.push([x+k,y]); } const p=path([...L,...R.slice().reverse()]); fillp(p,lin(x-w/2,0,x+w/2,0,'#E8780E','#FFC445','#FFE9A0','#F79A1C'),a); line(path(L,false),7,C.ink,a); line(path(R,false),7,C.ink,a); for(let i=0;i<5;i++){ const u=fr(t*2.6+i*.2), y=lerp(y0,y1-30,u); line(path([[x-w*.2+i*w*.1,y],[x-w*.2+i*w*.1,Math.min(y1,y+50)]],false),6,'#FFF8DA',.8*a*Math.sin(u*Math.PI)); } }
function boond(x,y,r,rot=0,a=1){ if(r<=0||a<=0)return; at(x,y,{r:rot,a},()=>{ const p=new Path2D(); p.moveTo(0,-r*1.6); p.bezierCurveTo(r*.35,-r*.9,r,-r*.45,r,r*.1); p.arc(0,r*.1,r,0,Math.PI); p.bezierCurveTo(-r,-r*.45,-r*.35,-r*.9,0,-r*1.6); p.closePath(); shape(p,lin(-r,-r,r,r,'#FFE68C','#FFAE26','#C95E08'),{off:0,lw:Math.max(3,r*.24)}); fillp(ov(-r*.35,-r*.05,r*.18,r*.34,.3),C.white,.9); }); }
/* the click */
function khat(x,y,s,rot=-.06,size=128){ if(s<=0)return; at(x,y,{s,r:rot},()=>{ const q=[]; for(let i=0;i<22;i++){ const a=i*TAU/22, r=(i%2?1:.74)*(size*1.5+rnd(i,3)*size*.2); q.push([Math.cos(a)*r*1.15,Math.sin(a)*r*.78]); } shape(path(q),lin(0,-size,0,size,'#FFF6C8','#FFD23E','#F79A1C'),{off:9,lw:12}); text('खट!',0,size*.06,size,{color:C.red,outline:C.white,olw:.14}); }); }
function kaata(x,y,r,p){ if(p<=0)return; const a=clamp(p*2), b=clamp(p*2-1), s=(x0,y0,x1,y1,k)=>{ if(k>0) [[r*.44,C.ink],[r*.29,C.red]].forEach(([w,c])=>stroke([[x0,y0],[lerp(x0,x1,k),lerp(y0,y1,k)]],{lw:w,color:c})); }; s(x-r,y-r,x+r,y+r,a); s(x+r,y-r,x-r,y+r,b); }
const patti=(p,w,c)=>{ ctx.save(); ctx.lineCap='butt'; ctx.lineJoin='round'; ctx.lineWidth=w; ctx.strokeStyle=c; ctx.stroke(p); ctx.restore(); };
const DHAATU=['#FFFFFF','#DCE5EA','#A5B3BB','#6C7A84'];

/* ----- the whole nozzle, side view. Spout to the right and down, origin at the valve ----- */
const NP=[[120,0],[250,0],[330,40],[430,210]];
const nali0=u=>{ const v=1-u,[a,b,c,d]=NP, f=k=>v*v*v*a[k]+3*v*v*u*b[k]+3*v*u*u*c[k]+u*u*u*d[k], g=k=>3*v*v*(b[k]-a[k])+6*v*u*(c[k]-b[k])+3*u*u*(d[k]-c[k]), L=Math.hypot(g(0),g(1)); return {x:f(0),y:f(1),nx:-g(1)/L,ny:g(0)/L}; };
const tonti=(u0,u1,o0,o1=o0)=>{ const A=[],B=[]; for(let i=0;i<=22;i++){ const p=nali0(lerp(u0,u1,i/22)); A.push([p.x+p.nx*o0,p.y+p.ny*o0]); B.push([p.x-p.nx*o1,p.y-p.ny*o1]); } return [A,B]; };
const CHHED=(()=>{ const p=nali0(.9); return [p.x+p.nx*4,p.y+p.ny*4]; })();
/* air route from the hole to the chamber on top of the valve */
const SAANS=raah([...[.9,.75,.6,.45,.3,.15,0].map((u,i)=>{ const p=nali0(u), o=i?-11:4; return [p.x+p.nx*o,p.y+p.ny*o]; }),[70,-14],[36,-30],[32,-84]]);
function dhad(){ const p=new Path2D(); p.moveTo(-318,-36); p.bezierCurveTo(-250,-50,-180,-46,-110,-48); p.bezierCurveTo(-80,-50,-70,-66,-46,-66); p.lineTo(84,-66); p.bezierCurveTo(112,-64,118,-44,132,-34); p.lineTo(132,34); p.bezierCurveTo(112,52,104,66,80,68); p.lineTo(-34,64); p.bezierCurveTo(-70,62,-84,40,-116,38); p.lineTo(-318,34); p.closePath(); return p; }
function topi(){ const p=new Path2D(); p.moveTo(-28,-62); p.lineTo(-28,-92); p.bezierCurveTo(-24,-128,88,-128,92,-92); p.lineTo(92,-62); p.closePath(); return p; }
function nozzle(t,{press=1,xray=0,tube=0,flow=1,stop=null,col=['#FF7A5E','#E2412B','#A32214']}={}){
  const A=1-.86*xray, ly=lerp(158,82,press);
  const ganth=mod([[104,50],[112,150],[86,202],[-120,206],[-286,200],[-322,160],[-330,20]],false); line(ganth,34,C.ink,A); line(ganth,16,lin(0,40,0,210,'#8D9AA3','#4E5A64'),A);
  const lv=mod([[84,76],[20,86],[-90,lerp(104,82,press)],[-262,ly]],false); line(lv,36,C.ink,A); line(lv,18,lin(0,70,0,160,'#F4F8FA','#9FAEB7'),A);
  const [a,b]=tonti(0,1,25), sp=path([...a,...b.reverse()]); if(xray<1){ ctx.save(); ctx.globalAlpha*=A; chhaya(sp,{dy:14,blur:22,a:.3}); ctx.restore(); } shape(sp,lin(150,-30,330,150,...DHAATU),{off:0,lw:10,alpha:A}); { const [h]=tonti(.04,.94,-9); line(path(h,false),7,C.white,.9*A); }
  [.72,.8].forEach(u=>{ const p=nali0(u); line(path([[p.x+p.nx*22,p.y+p.ny*22],[p.x-p.nx*22,p.y-p.ny*22]],false),5,'#5D6B75',.7*A); });
  const bd=dhad(); if(xray<1){ ctx.save(); ctx.globalAlpha*=A; chhaya(bd,{dy:18,blur:26,a:.34}); ctx.restore(); } shape(topi(),lin(-28,0,92,0,...DHAATU),{off:0,lw:10,alpha:A}); shape(bd,lin(0,-66,0,68,...col),{off:0,lw:11,alpha:A}); line(mod([[-296,-20],[-180,-30],[-110,-32],[-40,-50],[70,-50]],false),9,'#FFD2C4',.75*A); for(let i=0;i<6;i++) line(path([[-290+i*26,2],[-290+i*26,22]],false),8,'#7E1A10',.6*A);
  shape(rrect(122,-36,34,72,9),lin(0,-36,0,36,'#FFE08A','#D8941C','#8A5A10'),{off:0,lw:8,alpha:A}); shape(rrect(-356,-42,46,82,10),lin(0,-42,0,40,...DHAATU),{off:0,lw:9,alpha:A});
  if(xray>0){ /* see inside: petrol channel, then the thin air tube */ ctx.save(); ctx.globalAlpha*=xray; fillp(bd,'rgba(150,215,255,.24)'); fillp(sp,'rgba(150,215,255,.24)'); const [c,d]=tonti(0,1,16,0); const ch=path([[-318,-14],[-60,-14],[10,-4],[56,-4],[120,-16],...d.map(([x,y])=>[x,y]),...c.slice().reverse(),[120,16],[56,12],[10,12],[-60,18],[-318,18]]); fillp(ch,lin(0,-20,0,200,'rgba(255,190,70,1)','rgba(240,130,20,1)'),.85*flow); if(flow>0) for(let i=0;i<22;i++){ const u=fr(t*.9+i/22), x=u<.55?lerp(-310,118,u/.55):null, q=x===null?nali0((u-.55)/.45):{x,y:2}; fillp(circle(q.x,q.y+(x===null?6:0),5),'#FFF1B8',.9*flow); }
    [bd,sp,topi()].forEach(p=>line(p,7,'#DDF5FF')); line(ganth,8,'#BFEBFF',.75); line(lv,10,'#DDF5FF',.85);
    line(path([[-16,-76],[80,-76]],false),9,'#FF8A7A',.95); ctx.restore(); }
  if(tube>0){ const q=mod(SAANS.upto(tube),false); line(q,24,'#06283F'); line(q,14,'#3FD0F5'); line(q,5,'#E9FCFF'); const T=stop===null?t:Math.min(t,stop); for(let i=0;i<9;i++){ const u=fr(T*.55+i/9); if(u<tube){ const [x,y]=SAANS(u); hawa(x,y,9,clamp(u*12)); } } }
  fillp(circle(...CHHED,9.5),C.ink); line(circle(...CHHED,9.5),3.5,C.white,.9); }
const NTIP=nali0(1);
function hose(q,w=46){ const p=mod(q,false); line(p,w,C.ink); line(p,w*.66,'#3E3A4A'); ctx.save(); ctx.translate(-w*.06,-w*.12); line(p,w*.13,'#8D88A0',.8); ctx.restore(); }

/* ----- 1. the pump: the tank fills, and the nozzle clicks off by itself ----- */
function machine(x,y,t,run){ /* fuel dispenser, no brand */ const b=rrect(x,y,300,830,26); chhaya(b,{dy:26,blur:40,a:.4}); shape(b,lin(x,0,x+300,0,'#FFFDF6','#F1E4CC','#C9B594'),{off:0,lw:12}); shape(path([[x,y+92],[x,y+26],[x+26,y],[x+274,y],[x+300,y+26],[x+300,y+92]]),lin(0,y,0,y+92,'#1FA6A0','#0C6664'),{off:0,lw:11}); text('पेट्रोल',x+150,y+52,64,{color:C.white});
  shape(rrect(x+30,y+118,240,150,14),lin(0,y+118,0,y+268,'#16324F','#0A1B30'),{off:0,lw:10}); const l=(12.4+run*19.6).toFixed(1); text(l,x+150,y+176,76,{color:'#FFD65C'}); text('लीटर',x+150,y+238,44,{color:'#8FE4EC',weight:700}); fillp(path([[x+40,y+128],[x+120,y+128],[x+70,y+258],[x+40,y+258]]),C.white,.1);
  for(let j=0;j<3;j++) for(let i=0;i<4;i++) shape(rrect(x+48+i*54,y+300+j*44,42,32,7),i===3?C.mustard:'#E9DCC2',{off:0,lw:5}); fillp(rrect(x+6,y+470,288,16,0),'#E2412B'); fillp(rrect(x+6,y+496,288,10,0),'#1FA6A0'); for(let i=0;i<6;i++) line(path([[x+60,y+660+i*22],[x+240,y+660+i*22]],false),7,'#8C7A5C',.6); }
SCENES.pump=s=>{
  const t=s.T, bh=s.word('h1','भर'), hai=s.word('h1','है'), nz=s.word('h1','नोज़ल'), ka=s.word('h1','कैसे'), pt=s.word('h1','पता'), G=1236, hit=hai-.02;
  const lvl=ease.io(span(s.t,-.5,.88)), z=1+.02*s.t+.42*ease.io(span(nz,-.55,.25)), fx=lerp(540,446,span(z,1.1,1.45)), fy=lerp(800,700,span(z,1.1,1.45)), sh=hit>0&&hit<.3?Math.sin(hit*85)*9*(1-hit/.3):0;
  full(lin(0,0,0,G,'#F6813F','#FFB65A','#FFE7A6'));
  cam(z,fx,fy,540,800+sh,()=>{
    fillp(circle(760,760,520),rad(760,760,520,'rgba(255,255,220,.95)','rgba(255,236,160,.35)','rgba(255,236,160,0)'));
    /* far buildings and wires */ for(let i=0;i<9;i++){ const x=-120+i*150, h=130+150*rnd(i,1); fillp(rrect(x,G-h,128,h,4),i%2?'#E58B4E':'#D9743F',.75); for(let k=0;k<6;k++) fillp(rrect(x+18+(k%3)*34,G-h+24+Math.floor(k/3)*46,18,24,2),'#FFE9A6',.7); }
    /* canopy */ fillp(rrect(-300,G,1700,1000,0),lin(0,G,0,1920,'#8C7F86','#5A4E58','#3A303C')); line(path([[-300,G],[1400,G]],false),10); for(let i=0;i<4;i++) fillp(path([[-60+i*330,G+60],[90+i*330,G+60],[40+i*360,G+96],[-120+i*360,G+96]]),'#FFE9A6',.28);
    const cn=path([[-300,178],[1400,178],[1400,312],[-300,312]]); [[470,40],[1180,40]].forEach(([x,w])=>shape(rrect(x-w/2,310,w,G-310,0),lin(x-w/2,0,x+w/2,0,'#F7F3EA','#B9AFA0'),{off:0,lw:9})); shape(cn,lin(0,178,0,312,'#FFFDF6','#E9DCC2'),{off:0,lw:12}); fillp(rrect(-300,232,1700,30,0),'#E2412B'); fillp(rrect(-300,270,1700,16,0),'#1FA6A0'); for(let i=0;i<5;i++){ fillp(path([[40+i*250,318],[150+i*250,318],[230+i*250,620],[-40+i*250,620]]),lin(0,318,0,620,'rgba(255,250,210,.5)','rgba(255,250,210,0)')); shape(rrect(40+i*250,306,110,20,8),'#FFF6C8',{off:0,lw:6}); }
    machine(64,384,t,lerp(0,1,lvl));
    /* car: the back half, filler above the wheel */ const car=new Path2D(); car.moveTo(470,1120); car.bezierCurveTo(446,1010,448,860,476,760); car.bezierCurveTo(500,720,540,700,590,690); car.bezierCurveTo(640,560,700,480,830,468); car.lineTo(1500,468); car.lineTo(1500,1160); car.lineTo(500,1160); car.closePath(); chhaya(car,{dy:30,blur:40,a:.4}); fillp(ov(900,G+14,520,34),'#2A2030',.5); shape(car,lin(0,470,0,1160,'#9EE0F2','#4FB3D9','#1F7CAF','#14557F'),{off:0,lw:12});
    const gl=path([[676,690],[742,552],[846,516],[1010,516],[1010,690]]); shape(gl,lin(0,516,0,690,'#1B3A55','#4B86A8','#BFE9F2'),{off:0,lw:10}); fillp(path([[800,540],[880,528],[800,680],[720,680]]),C.white,.3); shape(path([[1036,516],[1400,516],[1400,690],[1036,690]]),lin(0,516,0,690,'#1B3A55','#4B86A8','#BFE9F2'),{off:0,lw:10}); line(path([[1022,500],[1022,1140]],false),8); line(path([[500,736],[1500,736]],false),8,'#DDF6FF',.7); shape(rrect(1046,772,92,26,12),lin(0,772,0,798,...DHAATU),{off:0,lw:7}); shape(rrect(456,800,50,110,14),lin(456,0,506,0,'#FF9A7A','#D82F1D'),{off:0,lw:9}); shape(rrect(440,1066,150,52,20),'#2C3A46',{off:0,lw:9});
    /* wheel */ fillp(circle(660,1120,152),'#0E2233'); shape(circle(660,1124,124),rad(660,1100,140,'#5A5566','#2A2634'),{off:0,lw:12}); shape(circle(660,1124,70),rad(640,1100,90,...DHAATU),{off:0,lw:9}); for(let i=0;i<6;i++){ const a=i*TAU/6+.3; line(path([[660+Math.cos(a)*18,1124+Math.sin(a)*18],[660+Math.cos(a)*60,1124+Math.sin(a)*60]],false),11,'#4C5963'); }
    /* x-ray window: filler pipe and tank */ const pipe=mod([[654,758],[720,800],[800,840],[850,920]],false); line(pipe,58,C.ink); line(pipe,40,'#0E2E48'); line(pipe,26,'#FFB02A',lvl<1||hit<.1?1:.0+1); const tk=rrect(780,886,300,216,44); chhaya(tk,{dy:10,blur:18,a:.5}); shape(tk,lin(0,886,0,1102,'#0E2E48','#06182A'),{off:0,lw:12}); clipTo(tk,()=>petrol(770,1090,lerp(1050,912,lvl),1110,t,{amp:hit<0?6:3})); line(tk,12); fillp(rrect(800,904,20,150,10),C.white,.45); if(hit>-.02) ring(930,990,330,span(hit,0,.6),'#FFE9A6',20);
    /* filler mouth with open flap */ shape(ov(742,742,17,58,.12),lin(720,0,764,0,'#9EE0F2','#1F7CAF'),{off:0,lw:9}); shape(circle(660,752,54),rad(660,752,60,'#06121E','#274862'),{off:0,lw:10});
    /* nozzle and hose */ const pr=hit<0?1:1-ease.back(span(hit,0,.16)), N=.62; hose([[322,830],[250,1010],[90,1040],[30,860],[60,660],[150,612]],38); at(379,618,{s:N,r:hit>0&&hit<.25?Math.sin(hit*70)*.02:0},()=>nozzle(t,{press:pr})); 
  });
  if(hit>-.02) khat(706,400,pop(hit,-.02,.3)*(1-span(nz,-.62,-.4)));
  if(hit>-.02&&nz<-.5) tag('टंकी भरी',800,1196,104,{fill:C.mustard,s:pop(hit,.12),r:.03});
  if(ka>-.06) at(812,470,{r:.08+.05*Math.sin(t*5)},()=>text('?',0,0,400*pop(ka,-.06)*(1+.05*jhatka(pt)),{color:C.red,outline:C.white,olw:.12}));
};

/* ----- 2. no computer inside, only a tiny hole ----- */
function sankhya(x,y,s){ if(s<=0)return; at(x,y,{s},()=>{ const b=rrect(-170,-170,340,340,30); for(let i=0;i<6;i++) for(const k of [0,1,2,3]) at(0,0,{r:k*Math.PI/2},()=>shape(rrect(-142+i*50,-226,26,66,6),lin(0,-226,0,-160,'#FFE9A6','#D8941C'),{off:0,lw:6})); chhaya(b,{dy:24,blur:34,a:.4}); shape(b,lin(-170,-170,170,170,'#3C4A78','#1A2244'),{off:0,lw:13}); shape(rrect(-104,-104,208,208,18),lin(-100,-100,100,100,'#8FA4E8','#4257A8'),{off:0,lw:9}); for(let i=0;i<4;i++) line(path([[-70,-54+i*36],[70-i*22,-54+i*36]],false),11,'#DDE6FF',.9); fillp(circle(-134,134,13),C.mustard); }); }
/* spout mouth seen from a little below, origin at the centre of the opening */
function mukh(t,w,H,{flow=1,hy=-210,hr=25}={}){ const r=w/2, e=r*.3, b=new Path2D(); b.moveTo(-r,-H); b.lineTo(-r,0); b.ellipse(0,0,r,e,0,Math.PI,0,true); b.lineTo(r,-H); b.closePath(); ctx.save(); chhaya(b,{dy:20,blur:40,a:.4}); ctx.restore(); fillp(b,lin(-r,0,r,0,'#7C8B95','#EEF4F7','#FFFFFF','#C3CFD6','#8796A0','#55636D')); [-H*.34,-H*.34-26].forEach(y=>{ const c=new Path2D(); c.ellipse(0,y,r,e,0,Math.PI,0,true); line(c,8,'#4E5B65',.8); }); line(b,13);
  shape(ov(0,0,r,e),'#9AA8B1',{off:0,lw:12}); shape(ov(0,0,r*.84,e*.8),'#1A0C04',{off:0,lw:7}); if(flow>0){ const wd=r*1.36*flow; const q=ov(0,2,wd/2,e*.56); dhaar(0,4,1700,wd,t); fillp(q,'#FFE9A0',.9); }
  fillp(path([[-r*.52,-H],[-r*.3,-H],[-r*.3,-60],[-r*.52,-60]]),C.white,.55); shape(ov(r*.1,hy,hr*1.45,hr*1.45),lin(0,hy-hr,0,hy+hr,'#6C7A84','#F4F8FA'),{off:0,lw:7}); fillp(ov(r*.1,hy,hr,hr),'#0B0610'); }
SCENES.chhed=s=>{
  const t=s.T, cp=s.word('k1','कंप्यूटर'), na=s.word('k1','नहीं'), ba=s.word('k1','बस'), mu=s.word('k1','मुँह'), nn=s.word('k1','नन्हा'), ch=s.word('k1','छेद');
  full(rad(540,720,1300,'#38C2B4','#0E7C7B','#06403F')); dots('#BFF3EA',{gap:84,r:5,alpha:.18,dy:t*14});
  const out=ease.in(span(ba,-.25,.12)), zo=ease.io(span(mu,-.3,.35));
  /* whole nozzle, then dive to its mouth */ if(zo<1) cam(1+5*zo*zo,lerp(540,470+NTIP.x,zo),lerp(700,820+NTIP.y*1.0,zo),540,lerp(700,860,zo),()=>{ ctx.globalAlpha*=1-span(zo,.55,.95); at(500,820,{s:.98*pop(s.t,-.05,.4),r:.03*Math.sin(t*1.6)},()=>{ hose([[-350,0],[-430,20],[-520,160],[-640,420]],48); nozzle(t,{press:1}); }); });
  if(cp>-.08&&out<1) at(0,-700*out,{},()=>{ sankhya(540,470,pop(cp,-.08)*.92); kaata(540,470,170,span(na,-.03,.3)); });
  if(zo>.45){ const k=smooth(span(zo,.45,1)), sc=lerp(.25,1.25,k)+.05*Math.max(0,mu); at(540,930,{s:sc,r:.2*(1-k)+.02*Math.sin(t*1.3),a:span(zo,.45,.7)},()=>mukh(t,300,1400)); }
  if(nn>-.15){ const X=540+.1*150*1.3, Y=930-210*1.3; for(let i=0;i<3;i++) ring(X,Y,300,fr((nn+.15)*.9+i/3)*.98,C.mustard,18); line(circle(X,Y,66*pop(nn,-.15)+5*Math.sin(t*7)),14,C.red); line(circle(X,Y,84*pop(nn,-.15)+5*Math.sin(t*7)),6,C.white);
    /* air goes in */ for(let i=0;i<18;i++){ const u=fr(t*.8+i/18), a=-1.1+2.1*rnd(i,2), R=lerp(450,24,Math.pow(u,1.6)); hawa(X+Math.cos(a)*R,Y+Math.sin(a)*R,lerp(22,9,u),Math.min(1,u*5)*span(ch,-.2,.2)); } }
  if(ch>-.3){ tag('नन्हा छेद',290,430,112,{fill:C.mustard,s:pop(ch,-.3),r:-.04}); arrow(330,512,478,604,span(ch,-.05,.2),{color:C.red,lw:22}); }
};

/* ----- 3. the thin tube, seen by x-ray ----- */
SCENES.nali=s=>{
  const t=s.T, ch=s.word('k2','छेद'), pa=s.word('k2','पतली'), nl=s.word('k2','नली'), hh=s.word('k2','हत्थे'), ja=s.word('k2','जाती');
  full(rad(540,700,1350,'#2C6FD6','#153F94','#0A1E52')); ctx.save(); ctx.globalAlpha=.16; for(let i=0;i<24;i++){ stroke([[i*60-120,-100],[i*60-120,2100]],{lw:i%4?2:5,color:'#BFE0FF'}); } for(let i=0;i<38;i++) stroke([[-100,i*60-80],[1200,i*60-80]],{lw:i%4?2:5,color:'#BFE0FF'}); ctx.restore();
  const k=ease.io(span(pa,-.25,.95)), X=500, Y=560, N=1.34, RO=.5, W2=(p)=>[X+N*(p[0]*Math.cos(RO)-p[1]*Math.sin(RO)),Y+N*(p[0]*Math.sin(RO)+p[1]*Math.cos(RO))], hd=SAANS(k), cw=W2(CHHED), pull=ease.io(span(pa,.0,.95)), z=lerp(1.45,.94,pull)+.02*s.t;
  cam(z,lerp(cw[0]-40,560,pull),lerp(cw[1]-40,760,pull),540,770,()=>{ at(X,Y,{s:N,r:RO},()=>{ const xr=ease.out(span(s.t,.02,.45)); hose([[-350,0],[-450,10],[-560,60],[-760,60]],48); nozzle(t,{press:1,xray:xr,tube:Math.max(.001,k)}); if(pa<.2) for(let i=0;i<3;i++) ring(...CHHED,130,fr(t*1.1+i/3)*.98,C.mustard,13); if(k>0&&k<1){ fillp(circle(...hd,60),rad(...hd,60,'rgba(255,255,255,.95)','rgba(120,230,255,.5)','rgba(120,230,255,0)')); } if(ja>-.1) for(let i=0;i<2;i++) ring(32,-84,190,span(ja,-.1+i*.14,.6+i*.14),'#9CF0FF',16); });
    /* air is drawn in from outside */ for(let i=0;i<12;i++){ const u=fr(t*.7+i/12), a=-.6+1.5*rnd(i,4), R=lerp(230,12,Math.pow(u,1.6)); hawa(cw[0]+Math.cos(a)*R,cw[1]+Math.sin(a)*R,lerp(15,8,u),Math.min(1,u*5)*span(pa,.0,.4)); } });
  if(nl>-.35){ tag('पतली नली',300,1130,108,{fill:'#9CEBFF',s:pop(nl,-.35),r:-.03}); arrow(430,1050,700,880,span(nl,-.1,.2),{color:C.white,lw:20}); }
  if(hh>-.06){ tag('हत्था',300,300,116,{fill:C.mustard,s:pop(hh,-.06),r:-.03}); arrow(310,390,356,470,span(hh,.05,.3),{color:C.white,lw:20}); }
};

/* ----- 4. petrol races through a narrow throat and drags air along ----- */
const CY=880, galaa=x=>x<210?158:x<490?lerp(158,46,smooth((x-210)/280)):x<590?46:x<890?lerp(46,140,smooth((x-590)/300)):140;
const GTAB=(()=>{ const q=[0]; for(let x=-110;x<1200;x+=10) q.push(q[q.length-1]+galaa(x)*10); return q; })(), gx=u=>{ const d=u*GTAB[GTAB.length-1]; let a=0,b=GTAB.length-1; while(b-a>1){ const m=(a+b)>>1; GTAB[m]<d?a=m:b=m; } return -110+10*(a+(d-GTAB[a])/(GTAB[b]-GTAB[a]||1)); };
const gu=x=>{ const i=clamp((x+110)/10,0,GTAB.length-1), k=Math.floor(i); return lerp(GTAB[k],GTAB[Math.min(k+1,GTAB.length-1)],i-k)/GTAB[GTAB.length-1]; };
SCENES.sankra=s=>{
  const t=s.T, sa=s.word('k3','सँकरे'), ra=s.word('k3','रास्ते'), bg_=s.word('k3','भागता'), nl=s.word('k3','नली'), hw=s.word('k3','हवा'), kh=s.word('k3','खींचता');
  full(lin(0,0,1080,1920,'#FF8C5A','#E2542F','#9C2A1C')); rays(540,CY,'#FFE0B0',{n:20,rot:t*.05,alpha:.10});
  const z=lerp(.86,1.04,ease.out(span(s.t,0,.8)))+.02*s.t; cam(z,540,820,540,800,()=>{
    /* metal block with the channel cut through it */ const up=[],dn=[]; for(let x=-200;x<=1300;x+=20){ up.push([x,CY-galaa(x)]); dn.push([x,CY+galaa(x)]); }
    const blk=rrect(-220,CY-330,1540,660,0); fillp(blk,lin(0,CY-330,0,CY+330,'#EAF0F3','#AEBBC3','#7D8B95','#AEBBC3')); clipTo(blk,()=>{ for(let i=0;i<50;i++) line(path([[-400+i*44,CY+340],[-60+i*44,CY-340]],false),5,'#5F6D77',.35); }); line(path([[-220,CY-330],[1320,CY-330]],false),12); line(path([[-220,CY+330],[1320,CY+330]],false),12);
    /* air tube from above into the throat */ const tx=540; fillp(rrect(tx-44,-300,88,CY-36+300,0),'#F5F9FB'); fillp(rrect(tx-24,-300,48,CY-30+300,0),lin(0,0,0,CY,'#0D4460','#1C7DA6')); [-44,44].forEach(d=>line(path([[tx+d,-300],[tx+d,CY-330]],false),11)); [-24,24].forEach(d=>line(path([[tx+d,-300],[tx+d,CY-44]],false),8));
    const ch=path([...up,...dn.reverse()]); fillp(ch,lin(0,CY-160,0,CY+160,'#FFC648','#F9931A','#D9650A')); const th=span(bg_,-.1,.3); clipTo(ch,()=>fillp(circle(540,CY,230),rad(540,CY,230,'rgba(255,250,200,.95)','rgba(255,240,150,0)'),.25+.55*th));
    /* petrol streaks: the same flow, so they must run faster where it is narrow */ clipTo(ch,()=>{ for(let i=0;i<78;i++){ const lane=(rnd(i,5)-.5)*1.72, u=fr(t*.34+rnd(i,6)), x1=gx(u), x0=gx(Math.max(0,u-.03)); line(path([[x0,CY+lane*galaa(x0)],[(x0+x1)/2,CY+lane*galaa((x0+x1)/2)],[x1,CY+lane*galaa(x1)]],false),i%3?8:12,i%2?'#FFF6CE':'#FFDE7A',.9); } });
    line(path(up,false),12); line(path(dn,false),12); fillp(rrect(tx-24,CY-70,48,40,0),'#FFB838');
    /* air falls down the tube, then is swept away */ const pl=1; for(let i=0;i<20;i++){ const u=fr(t*.62+i/20); if(u<.52){ const v=u/.52; hawa(tx,lerp(-40,CY-50,Math.pow(v,1.25)),15*pl); } else { const v=(u-.52)/.48, g0=gu(545), x=gx(lerp(g0,1,v)), l=-.78+.5*rnd(i,7); hawa(x,CY+lerp(-.9,l,clamp(v*3))*galaa(x)*.9,14,1-span(v,.85,1)); } }
    /* walls squeeze in */ if(sa>-.1){ const k=span(sa,-.1,.25), b=10*Math.sin(t*7); arrow(540,CY+270,540,CY+84+b,k,{color:C.red,lw:30}); }
    if(hw>-.1) [-96,96].forEach(d=>arrow(tx+d,300,tx+d,470+12*Math.sin(t*8),span(hw,-.1,.2),{color:C.white,lw:22}));
  });
  if(sa>-.06) tag('सँकरा रास्ता',540,1180,108,{fill:C.white,s:pop(sa,-.06),r:-.02});
  if(bg_>-.06&&nl<.1) tag('तेज़!',860,640,112,{fill:C.mustard,s:pop(bg_,-.06)*(1-span(nl,-.1,.08)),r:.05});
  if(nl>-.06) tag('नली',226,330,104,{fill:'#9CEBFF',s:pop(nl,-.06),r:-.04}); if(hw>-.06) tag('हवा',862,330,118,{fill:C.white,s:pop(hw,-.06)*(1+.06*jhatka(kh)),r:.04});
};

/* ----- 5. the petrol climbs and covers the hole ----- */
const GHUS=raah([[268,300],[262,480],[286,640],[350,720],[424,738],[474,728],[480,650],[480,420],[480,-120]]);
SCENES.dhakna=s=>{
  const t=s.T, bh=s.word('a1','भरते'), pt=s.word('a1','पेट्रोल'), dk=s.word('a1','ढक'), hw=s.word('a1','हवा'), rk=s.word('a1','रुक'), L=400, R=720, M=930, HY=738;
  full(lin(0,0,0,1920,'#9AD46A','#4F9E3F','#1F5B2C')); for(let i=0;i<22;i++) fillp(circle(rnd(i,1)*1080,rnd(i,2)*1900+Math.sin(t+i)*20,20+46*rnd(i,3)),'#DDF6B0',.10);
  const z=1+.20*ease.io(span(dk,-.5,.4))+.012*s.t, sh=dk>0&&dk<.25?Math.sin(dk*85)*8*(1-dk/.25):0;
  const y=dk<0?lerp(1210,HY+18,ease.in(span(s.t,-.2,s.t-dk))*.55+.45*span(s.t,0,s.t-dk)):lerp(HY+18,620,ease.out(span(dk,0,.9)));
  cam(z,lerp(540,470,span(z,1,1.2)),820,540,820+sh,()=>{
    /* filler neck */ fillp(rrect(190,-400,700,2700,0),lin(190,0,890,0,'#123A2A','#1F5A40','#1F5A40','#123A2A')); [[120,190],[890,960]].forEach(([a,b])=>{ shape(rrect(a,-400,b-a,2700,0),lin(a,0,b,0,'#47525B','#C9D3D6','#6C7A84'),{off:0,lw:11}); });
    for(let i=0;i<3;i++) ring(560,y,330,fr(t*1.7+i/3)*.95,'#FFF1B8',12,.2);
    petrol(196,884,y,2300,t,{amp:dk<0?13:6}); for(let i=0;i<26;i++){ const u=fr(t*.9+rnd(i,4)), x=300+520*rnd(i,5), yy=lerp(y+420,y+20,u); line(circle(x+Math.sin(t*3+i)*12,yy,6+10*rnd(i,6)),5,'#FFF1B8',.7*Math.sin(u*Math.PI)); }
    /* nozzle cut open: wall, petrol core, thin tube on the left */ if(y>M) dhaar(600,M-6,y+16,206,t);
    fillp(rrect(L,-400,R-L,M+400,0),lin(L,0,R,0,'#F79A1C','#FFC445','#F0860F')); for(let i=0;i<14;i++){ const u=fr(t*1.5+rnd(i,7)), x=514+186*rnd(i,8); line(path([[x,-60+u*(M+20)],[x,10+u*(M+20)]],false),8,'#FFF1B8',.8); }
    const wl=rrect(L,-400,26,M+400,0), wr=rrect(R-26,-400,26,M+400,0); [wl,wr].forEach(p=>{ fillp(p,lin(0,0,0,M,'#F4F8FA','#B9C6CE')); line(p,9); });
    /* tube */ const tb=path([[L+10,HY-26],[458,HY-26],[458,-400],[502,-400],[502,HY+26],[L+10,HY+26]]); fillp(tb,lin(0,0,0,HY,'#0D4460','#124F6E')); line(path([[458,-400],[458,HY-26]],false),8); line(path([[502,-400],[502,HY+26],[L+22,HY+26]],false),8); line(path([[458,HY-26],[L+22,HY-26]],false),8); fillp(rrect(L-8,HY-24,40,48,0),'#124F6E');
    /* petrol plugs the hole */ if(dk>-.02){ const k=ease.out(span(dk,-.02,.25)), p=path([[L-10,HY-22],[lerp(L,456,k),HY-22],[lerp(L,458,k),HY-20-34*k],[lerp(L,500,k),HY-20-34*k],[lerp(L,500,k),HY+22],[L-10,HY+22]]); fillp(p,lin(0,HY-40,0,HY+24,'#FFDD70','#F9931A')); line(path([[458,HY-20-34*k],[500,HY-20-34*k]],false),6,C.ink,k); }
    /* air: flows, then freezes */ const T=Math.min(t,t-dk), frz=clamp(dk/.1); for(let i=0;i<22;i++){ const u=fr(T*.34+i/22), [x,yy]=GHUS(u), inn=yy<HY-60&&u>.55; if(dk>0&&!inn) continue; const c=frz*(1-.0); hawa(x+(u<.45?Math.sin(i*2.4)*24*(1-u/.45):0),yy+(dk>0?Math.sin(t*16+i)*2.5*(1-span(rk,0,.5)):0),14,(u<.05?u*20:1)*(1-.45*span(rk,-.05,.4))*c+(1-c)*(u<.05?u*20:1)); }
    if(pt<.1) line(circle(L+6,HY,50+6*Math.sin(t*8)),12,C.white,1-span(pt,-.1,.1)); if(dk>-.02) for(let i=0;i<3;i++) ring(L,HY,360,span(dk,-.02+i*.1,.6+i*.1),'#FFE9A6',24);
    if(pt>-.1&&dk<.1) [250,820].forEach(x=>arrow(x,y+230,x,y+70+12*Math.sin(t*8),span(pt,-.1,.15),{color:C.white,lw:24}));
  });
  if(bh>-.3&&dk<.0) tag('छेद खुला',796,360,96,{fill:C.white,s:pop(bh,-.3)*(1-span(dk,-.2,-.02)),r:.03}); if(dk>-.02) tag('छेद बंद',796,360,104,{fill:C.mustard,s:pop(dk,-.02),r:.03});
  if(hw>-.06&&rk<.1) tag('हवा',264,360,108,{fill:HAWA,s:pop(hw,-.06)*(1-span(rk,-.08,.04)),r:-.03}); if(rk>-.02) tag('हवा बंद',264,360,98,{fill:'#FF8A6A',s:pop(rk,-.02),r:-.03});
};

/* ----- 6. suck air from a bottle and its wall caves in, for the same reason ----- */
const BT=[[424,40],[500,42],[540,62],[590,112],[650,146],[740,150],[800,138],[860,150],[960,150],[1020,138],[1080,150],[1140,150],[1186,118]];
const pichka=(y,w,k,sd)=>w*(1-k*(.62*Math.exp(-Math.pow((y-(850+sd*46))/118,2))+.10*Math.abs(Math.sin(y*.031+sd*1.3))*span(y,560,640)*(1-span(y,1130,1180))));
const bwid=(y,k,sd)=>{ let i=1; while(i<BT.length-1&&BT[i][0]<y) i++; const a=BT[i-1],b=BT[i]; return pichka(y,lerp(a[1],b[1],clamp((y-a[0])/(b[0]-a[0]))),k,sd); };
const CHOOS=raah([[540,640],[540,500],[540,380],[560,300],[640,262],[800,256],[1300,256]]);
SCENES.botal=s=>{
  const t=s.T, kb=s.word('b1','खाली'), bo=s.word('b1','बोतल'), hw=s.word('b1','हवा'), kc=s.word('b1','खींचिए'), pi=s.word('b1','पिचक'), ja=s.word('b1','जाती');
  full(rad(540,760,1300,'#C07BE0','#7B3FA6','#3C1A63')); rays(540,800,'#F6D2FF',{n:16,rot:-t*.05,alpha:.10});
  fillp(rrect(-60,1192,1200,900,0),lin(0,1192,0,1920,'#F49FA6','#B95576','#6A2850')); line(path([[-60,1192],[1140,1192]],false),12); fillp(ov(540,1204,230,30),'#3C1030',.45);
  const k=clamp(.10*span(kc,0,.8)+.9*ease.back(span(pi,-.04,.26)))+ (pi>.26?.03*Math.sin(t*9)*Math.exp(-(pi-.26)*2):0), drop=ease.in(span(kb,-.34,.02)), dy=lerp(-900,0,drop), sh=pi>0&&pi<.35?Math.sin(pi*80)*7*(1-pi/.35):0;
  at(sh,dy,{},()=>{ const q=[],w=[]; for(let y=424;y<=1186;y+=14){ q.push([540-bwid(y,k,-1),y]); w.push([540+bwid(y,k,1),y]); } const bp=path([...q,[470,1194],[610,1194],...w.reverse()]); chhaya(bp,{dy:16,blur:30,a:.3});
    /* suction pipe */ const pp=mod(CHOOS.upto(1).filter((_,i)=>i>5),false); line(pp,62); line(pp,42,'#F5F9FB'); line(pp,26,'#2A7FA6');
    fillp(bp,lin(390,0,690,0,'rgba(190,240,255,.62)','rgba(235,252,255,.34)','rgba(255,255,255,.30)','rgba(150,214,240,.62)'));
    /* air inside leaves one dot after another */ for(let i=0;i<34;i++){ const st=hw-.05-i*.034, y0=620+540*rnd(i,1), lim=Math.max(20,Math.min(bwid(y0,k,-1),bwid(y0,k,1))-26), x0=540+(rnd(i,2)*2-1)*lim; if(st<=0||i%4===3) hawa(x0+Math.sin(t*2+i)*9,y0+Math.cos(t*1.7+i)*9,15); else { const u=st/1.05; if(u<.4){ const v=ease.in(u/.4); hawa(lerp(x0,540,v),lerp(y0,600,v),15); } else if(u<1.15){ const [x,y]=CHOOS(clamp((u-.4)/.75)); hawa(x,y,14); } } }
    line(bp,12); [740,800,1020,1080].forEach((y,i)=>{ const a=bwid(y,k,-1), b=bwid(y,k,1); line(mod([[540-a+8,y],[540,y+20-34*k*(i%2)],[540+b-8,y]],false),7,'#1B4A66',.55); });
    if(k>.3) [[-1,800,-20,850],[-1,905,-16,850],[1,850,22,896],[1,950,18,896],[-1,720,10,800],[1,1000,-6,920]].forEach(([d,y,x1,y1])=>line(path([[540+d*bwid(y,k,d)*.94,y],[540+x1,y1]],false),8,'#1B4A66',(k-.3)*1.1)); { const h=[]; for(let y=650;y<=1040;y+=20) h.push([540-bwid(y,k,-1)*.68,y]); line(mod(h,false),17,C.white,.6); }
    shape(rrect(486,396,108,62,12),lin(486,0,594,0,'#5FD3F0','#1F8DC4','#0E5A8A'),{off:0,lw:10}); for(let i=0;i<6;i++) line(path([[500+i*16,406],[500+i*16,448]],false),5,'#0A3E62',.7); });
  if(hw>-.06){ arrow(700,366,930,366,span(hw,-.06,.25),{color:C.mustard,lw:24}); tag('हवा बाहर',818,462,90,{fill:C.mustard,s:pop(hw,.05),r:.02}); }
  if(pi>-.25){ const p=span(pi,-.25,.0), b=12*Math.sin(t*9); [[120,800,350+70*k],[120,930,372+60*k]].forEach(([x,y,e])=>arrow(x,y,e+b,y,p,{color:C.white,lw:30})); [[960,860,732-70*k],[960,990,710-50*k]].forEach(([x,y,e])=>arrow(x,y,e-b,y,p,{color:C.white,lw:30})); for(let i=0;i<2;i++) ring(540,860,520,span(pi,i*.1,.55+i*.1),C.white,20); }
  if(ja>-.1) tag('पिचक गई',540,1250,88,{fill:C.white,s:pop(ja,-.1),r:-.02});
};

/* ----- 7. inside the handle: membrane up, latch free, valve shut ----- */
SCENES.jhilli=s=>{
  const t=s.T, jh=s.word('m1','झिल्ली'), kn=s.word('m1','खिंचती'), kk=s.word('m1','खटका'), cu=s.word('m1','छूटते'), rs=s.word('m1','रास्ता'), bn=s.word('m1','बंद');
  full(lin(0,0,0,1920,'#25397F','#141F52','#0A0E2C')); rays(540,520,'#8FB0FF',{n:22,rot:t*.03,alpha:.07});
  const up=ease.io(span(kn,-.1,.42)), rel=span(cu,-.02,.14), fall=ease.in(span(cu,.06,.2)), shut=bn-.02, snap=ease.back(span(cu,.06,.28)), sh=cu>.18&&cu<.45?Math.sin((cu-.18)*90)*11*(1-(cu-.18)/.27):0, X=540, MY=552, D=lerp(0,74,Math.min(1.0,snap));
  const dive=ease.io(span(s.t,.02,.62));
  if(dive<1) cam(1+4.4*dive*dive,lerp(540,532,dive),lerp(760,718,dive),540,lerp(760,560,dive),()=>{ ctx.globalAlpha*=1-span(dive,.45,.9); at(500,800,{s:1},()=>{ hose([[-350,0],[-430,20],[-520,160],[-640,420]],48); nozzle(t,{press:1}); }); });
  const fz=(.94+.012*s.t+.06*ease.io(span(kk,-.3,.2))*(1-ease.io(span(rs,-.2,.3))))*lerp(.3,1,dive); ctx.save(); ctx.globalAlpha*=span(dive,.4,.9); cam(fz,540,780,540,735+sh,()=>{
    /* valve body and channel */ const B=rrect(70,950,940,330,40); chhaya(B,{dy:24,blur:36,a:.5}); shape(B,lin(0,950,0,1280,'#DCE5EA','#8796A0','#55636D'),{off:0,lw:12});
    const inn=path([[-20,1040],[372,1040],[372,1136],[456,1136],[456,1092],[372,1092],[372,1004],[708,1004],[708,1040],[1100,1040],[1100,1236],[-20,1236]]); const ch=new Path2D(); ch.addPath(rrect(60,1020,960,222,0));
    clipTo(B,()=>{ fillp(ch,'#1A1030'); /* inlet side always wet */ const A1=path([[60,1020],[392,1020],[392,1150],[660,1150],[660,1242],[60,1242]]); fillp(A1,lin(0,1020,0,1242,...PET.slice(0,3))); const A2=path([[392,1020],[1020,1020],[1020,1242],[688,1242],[688,1122],[392,1122]]), wet=1-span(cu,.2,1.0); fillp(A2,lin(0,1020,0,1242,...PET.slice(0,3)),.12+.88*wet); fillp(rrect(462,1118,156,40,0),'#F9931A',wet);
      const P1=raah([[40,1130],[250,1150],[400,1196],[520,1190],[548,1140],[500,1088],[620,1050],[760,1110],[900,1140],[1060,1132]]), P2=raah([[40,1080],[240,1100],[380,1180],[500,1200],[560,1140],[650,1092],[740,1080],[860,1190],[1060,1180]]); for(let i=0;i<34;i++){ const T=cu<.2?t:t-(cu-.2), u=fr(T*.42+i/34), pos=(i%2?P1:P2)(u), a=u>.5?wet:1; fillp(circle(pos[0],pos[1]+(cu>.2&&u<=.5?Math.sin(t*5+i)*3:0),8+3*(i%3)),'#FFF6CE',.9*a); } });
    /* seat walls */ const W=(p)=>{ shape(p,lin(0,1020,0,1242,'#F4F8FA','#A5B3BB'),{off:0,lw:9}); }; W(path([[366,1016],[400,1016],[400,1118],[462,1118],[462,1152],[366,1152]])); W(path([[618,1118],[700,1118],[700,1246],[664,1246],[664,1152],[618,1152]])); line(B,12);
    /* fixed housing */ const H1=path([[312,640],[470,640],[470,772],[438,786],[438,838],[470,852],[470,936],[312,936]]), H2=path([[768,640],[610,640],[610,772],[642,786],[642,838],[610,852],[610,936],[768,936]]); [H1,H2].forEach((h,i)=>{ chhaya(h,{dy:14,blur:22,a:.4}); shape(h,lin(i?610:312,0,i?768:470,0,'#8796A0','#DCE5EA','#8796A0'),{off:0,lw:11}); clipTo(h,()=>{ for(let k=0;k<12;k++) line(path([[200+k*56,950],[300+k*56,620]],false),5,'#55636D',.4); }); line(h,11); }); fillp(rrect(470,640,140,300,0),'#0D1436');
    /* spring, stem, disc */ const y0=942, y1=1044+D; line(path([[X,870+D],[X,1050+D]],false),40); line(path([[X,870+D],[X,1050+D]],false),22,'#C9D3D6'); for(let i=0;i<5;i++){ const y=lerp(y0+12,y1-16,i/4); line(path([[X-58,y-8],[X+58,y+8]],false),20); line(path([[X-58,y-8],[X+58,y+8]],false),10,i%2?'#FFD65C':'#F4B32E'); } shape(rrect(X-92,1046+D,184,32,10),lin(0,1046+D,0,1078+D,'#FF8A6A','#C0301C'),{off:0,lw:10});
    /* plunger with two balls, pin between them */ const pl=path([[478,706+D],[516,706+D],[516,784+D],[478,784+D]]), pr=path([[564,706+D],[602,706+D],[602,784+D],[564,784+D]]); [pl,pr].forEach(p=>shape(p,lin(478,0,602,0,'#FFE9A6','#D8941C'),{off:0,lw:8})); shape(rrect(478,842+D,124,52,8),lin(478,0,602,0,'#FFE9A6','#F4B32E','#B8720E'),{off:0,lw:9});
    const py=-118*up, tip=up>.55?span(up,.55,.95):0, bx=lerp(44,24,Math.max(rel,tip*.0)); const pin=path([[X-20,MY+py],[X+20,MY+py],[X+20,808+py],[X+9,846+py],[X-9,846+py],[X-20,808+py]]); shape(pin,lin(X-20,0,X+20,0,'#FFFFFF','#9FD8EE','#4C8FB0'),{off:0,lw:9});
    [-1,1].forEach(d=>{ const x=X+d*lerp(52,24,rel), y=812+D; shape(circle(x,y,31),rad(x-10,y-12,40,'#FFFFFF','#FF9A7A','#D82F1D'),{off:0,lw:9}); fillp(ov(x-10,y-12,9,6,-.6),C.white,.95); });
    /* chamber and membrane */ const cb=new Path2D(); cb.moveTo(196,MY+20); cb.lineTo(196,480); cb.bezierCurveTo(200,376,880,376,884,480); cb.lineTo(884,MY+20); cb.closePath(); chhaya(cb,{dy:16,blur:30,a:.35}); fillp(cb,lin(0,390,0,MY,'#1C5E86','#0E3550')); const mem=[]; for(let i=0;i<=24;i++){ const x=lerp(196,884,i/24), b=Math.pow(Math.sin(i/24*Math.PI),.8); mem.push([x,MY-118*up*b+(kn>.42?3*Math.sin(t*24+i)*Math.exp(-(kn-.42)*3):0)+4*b*Math.sin(t*3)*(1-up)]); }
    clipTo(cb,()=>{ for(let i=0;i<20;i++){ const lv=kn+.55-i*.05, x0=270+540*rnd(i,1), yt=440+70*rnd(i,2); if(lv<=0||i>15) hawa(x0+Math.sin(t*2+i)*8,lerp(yt,Math.min(yt,430),up),14); else { const v=ease.in(clamp(lv/.5)); if(v<1) hawa(lerp(x0,930,v),lerp(yt,452,v),14); } } });
    /* pipe to the throat */ line(path([[870,452],[1160,452]],false),70); line(path([[870,452],[1160,452]],false),48,'#F5F9FB'); line(path([[850,452],[1160,452]],false),30,'#1C5E86'); for(let i=0;i<5;i++){ const u=fr(t*1.1+i/5), a=(1-span(kn,.3,.6)); hawa(880+u*240,452,12,a); } line(path([[196,MY+20],[196,480]],false),14); { const d=new Path2D(); d.moveTo(196,480); d.bezierCurveTo(200,376,880,376,884,480); line(d,14); d.closePath; } line(path([[884,486],[884,MY+20]],false),14);
    /* outside air below pushes the membrane up */ { const un=path([...mem,[884,MY+22],[196,MY+22]]); fillp(un,lin(0,MY-120,0,MY+22,'#BFEBF7','#7FC4E0')); clipTo(un,()=>{ for(let i=0;i<22;i++){ const u=fr(t*.8+rnd(i,6)); hawa(260+560*rnd(i,7),MY+24-130*u,12,up); } }); }
    line(path(mem,false),38); line(path(mem,false),20,'#FF6F8E'); line(path(mem.map(v=>[v[0],v[1]-5]),false),5,'#FFD3E0'); shape(ov(X,MY-118*up,74,20),lin(0,MY-140*up,0,MY+20,...DHAATU),{off:0,lw:8}); [[196,MY],[884,MY]].forEach(([x,y])=>shape(rrect(x-38,y-26,76,52,10),lin(0,y-26,0,y+26,...DHAATU),{off:0,lw:10}));
    if(kn>-.1&&kn<1.0) [360,720].forEach(x=>arrow(x,MY+96,x,MY+10-86*up,span(kn,-.1,.1)*(1),{color:C.mustard,lw:20}));
    if(kk>-.05&&cu<.05) [-1,1].forEach(d=>line(circle(X+d*52,812,46+5*Math.sin(t*10)),9,C.mustard)); if(cu>.18) for(let i=0;i<3;i++) ring(X,1110,520,span(cu,.18+i*.08,.8+i*.08),i?'#FFE9A6':C.white,22);
  }); ctx.restore();
  if(jh>-.06) tag('झिल्ली',540,276,110,{fill:'#FFC2D2',s:pop(jh,-.06)*(1-span(kk,-.15,.0)),r:-.02}); if(kk>-.06) { tag('खटका',200,640,100,{fill:C.mustard,s:pop(kk,-.06)*(1-span(rs,.0,.15)),r:-.05}); arrow(250,716,424,764,span(kk,.05,.25)*(rs<.02?1:0),{color:C.red,lw:24}); }
  if(cu>.14) khat(862,700,pop(cu,.14,.3)*.78); if(bn>-.06) tag('रास्ता बंद',842,1076,78,{fill:C.white,s:pop(bn,-.06),r:.02});
};

/* ----- 8. a splash can fool it while the tank is still empty ----- */
SCENES.chheenta=s=>{
  const t=s.T, tz=s.word('r1','तेज़'), cn=s.word('r1','छींटे'), ch=s.word('r1','छेद'), dk=s.word('r1','ढक'), nz=s.word('r1','नोज़ल'), ph=s.word('r1','पहले'), rk=s.word('r1','रुक'), hit=rk-.04;
  full(lin(0,0,0,1920,'#8FE0F4','#3FA9D9','#1A5E96')); dots(C.white,{gap:96,r:6,alpha:.16,dx:t*18});
  const on=hit<0?1:1-span(hit,0,.14), N=.84, OX=250, OY=420, tip=[OX+NTIP.x*N,OY+NTIP.y*N], z=1+.018*s.t, sh=hit>0&&hit<.3?Math.sin(hit*85)*9*(1-hit/.3):0;
  cam(z,540,780,540,770+sh,()=>{
    /* car body strip, neck and tank */ const nk=raah([[566,520],[632,640],[700,760],[730,850],[736,960]]), np=mod(nk.upto(1),false); const tk=rrect(130,880,860,330,70); chhaya(tk,{dy:24,blur:36,a:.4}); patti(np,214,C.ink); patti(np,188,'#D8E2E7'); shape(tk,lin(0,880,0,1210,'#F4F8FA','#B5C2CA','#7C8B95'),{off:0,lw:13}); patti(np,146,C.ink); const ti=rrect(160,908,800,274,50); fillp(ti,lin(0,908,0,1182,'#15364F','#0A1C2E')); patti(np,128,'#15364F'); fillp(rrect(672,900,128,40,0),'#15364F'); line(ti,10,C.ink,.9); patti(np,126,'#15364F'); shape(ov(560,510,101,27,-.52),lin(460,560,660,460,...DHAATU),{off:0,lw:10}); fillp(ov(560,510,72,17,-.52),'#0A1C2E');
    /* low level: the tank is far from full */ clipTo(ti,()=>petrol(150,970,1120-6*span(s.t,0,2.8),1200,t,{amp:9*on+3})); fillp(rrect(190,930,24,170,12),C.white,.25);
    /* hard jet hits the bend and breaks up */ if(on>0){ const J=mod([[tip[0]-4,tip[1]-6],[660,690],[716,800],[724,1120]],false); line(J,58,C.ink,on); line(J,42,'#FFB02A',on); line(J,16,'#FFF1B8',on); for(let i=0;i<6;i++) ring(724,1120,150,fr(t*2+i/6)*.95,'#FFF1B8',9,.25); }
    /* splash flies back up the neck */ const pw=span(tz,.05,.45)*on; if(pw>0) for(let i=0;i<30;i++){ const P=.5+.25*rnd(i,1), u=fr(t/P+rnd(i,2)), v=lerp(.66,-.04-.10*rnd(i,4),ease.out(u)), q=nk(Math.max(0,v)), o=(rnd(i,3)-.5)*104*Math.sin(Math.min(1,u*1.6)*Math.PI/2); boond(q[0]+o*.86+(v<0?v*260:0),q[1]-o*.5+(v<0?v*420:0),8+9*rnd(i,5),2.6+o*.01,pw*(1-span(u,.82,1))); }
    at(OX,OY,{s:N,r:hit>0&&hit<.25?Math.sin(hit*70)*.02:0},()=>{ hose([[-350,0],[-430,20],[-520,160],[-640,420]],48); nozzle(t,{press:hit<0?1:1-ease.back(span(hit,0,.16))}); });
    /* front lip of the neck */ { const f=new Path2D(); f.ellipse(560,510,101,27,-.52,0,Math.PI); line(f,20,C.ink); line(f,9,'#DCE5EA'); } if(cn>-.1) for(let i=0;i<3;i++) ring(716,790,190,fr(t*1.5+i/3)*.95,C.white,12);
  });
  /* lens: drops land on the hole */ if(cn>-.12){ const LX=810, LY=480, R=196, k=pop(cn,-.12,.4); at(LX,LY,{s:k},()=>{ const c=circle(0,0,R); chhaya(c,{dy:20,blur:34,a:.45}); fillp(c,'#BFEBF7'); clipTo(c,()=>{ at(-16,150,{r:.10},()=>{ mukh(t,210,700,{flow:.0,hy:-150,hr:24}); }); const cov=ease.back(span(ch,-.05,.28)); for(let i=0;i<9;i++){ const u=fr(t*1.9+rnd(i,8)); if(dk<.1) boond(lerp(190,-20+80*(rnd(i,9)-.5),u),lerp(150,-60+150*(rnd(i,10)-.5),u),13+9*rnd(i,11),-1.0); } if(cov>0){ const q=[]; for(let i=0;i<9;i++){ const a=i*TAU/9, r=(62+12*Math.sin(t*5+i*2))*cov; q.push([12+Math.cos(a)*r,2+Math.sin(a)*r*1.1]); } const b=mod(q); shape(b,rad(-6,-20,90,'#FFF1B8','#FFB02A','#D9650A'),{off:0,lw:10}); fillp(ov(-14,-22,18*cov,11*cov,-.6),C.white,.95); } }); line(c,26); line(c,13,'#FFE08A'); }); }
  if(ch>.05) tag('छेद ढका',810,722,80,{fill:C.mustard,s:pop(ch,.05),r:.02}); if(hit>-.02) khat(330,660,pop(hit,-.02,.3)*.84);
  if(ph>-.06) tag('टंकी खाली',384,1010,92,{fill:C.white,s:pop(ph,-.06),r:-.02});
};

/* ----- 9. leave room: warm petrol swells ----- */
SCENES.jagah=s=>{
  const t=s.T, nz=s.word('n1','नोज़ल'), mt=s.word('n1','मत'), bv=s.word('n1','भरवाइए'), pt=s.word('n1','पेट्रोल'), fl=s.word('n1','फैलने'), jg=s.word('n1','जगह'), ch=s.word('n1','चाहिए');
  const hot=ease.io(span(pt,-.3,.6)), gr=ease.io(span(fl,-.15,1.1)); full(lin(0,0,0,1920,'#FFC0A8','#F27C7C','#A83A62')); ctx.save(); ctx.globalAlpha=hot; full(lin(0,0,0,1920,'#FFE38A','#FF9A4A','#C2402E')); ctx.restore();
  const sx=lerp(1200,850,hot), sy=lerp(150,400,hot); if(hot>0){ rays(sx,sy,'#FFF6C8',{n:16,rot:t*.15,alpha:.22*hot}); fillp(circle(sx,sy,330),rad(sx,sy,330,'rgba(255,250,200,.95)','rgba(255,230,120,0)')); shape(circle(sx,sy,112+4*Math.sin(t*4)),rad(sx-30,sy-34,150,'#FFFBE0','#FFD84F','#F79A1C'),{off:0,lw:11}); }
  /* tank */ const tk=rrect(90,660,900,540,90), ti=rrect(126,696,828,468,66); const nk=path([[300,690],[300,500],[440,500],[440,690]]); chhaya(tk,{dy:26,blur:40,a:.4}); shape(nk,lin(300,0,440,0,...DHAATU),{off:0,lw:12}); shape(tk,lin(0,660,0,1200,'#F4F8FA','#B5C2CA','#7C8B95'),{off:0,lw:13}); fillp(ti,lin(0,696,0,1164,'#2F6E8C','#123750')); fillp(path([[324,520],[416,520],[416,720],[324,720]]),'#2F6E8C');
  const y=lerp(868,790,gr); clipTo(ti,()=>{ petrol(116,964,y,1180,t,{amp:lerp(5,10,hot)}); for(let i=0;i<46;i++){ const gx0=150+ (i%10)*86+(Math.floor(i/10)%2)*40, rw=Math.floor(i/10), y0=lerp(1130,y+60,rw/4), j=lerp(4,15,hot); const x=gx0+Math.sin(t*(4+6*hot)+i*1.7)*j, yy=y0+Math.cos(t*(5+6*hot)+i*2.3)*j; shape(circle(x,yy,lerp(17,21,gr)),rad(x-6,yy-7,26,'#FFF6CE','#FFC445','#E8780E'),{off:0,lw:6}); }
    /* vapour dots in the gap */ for(let i=0;i<12;i++){ const u=fr(t*.13+rnd(i,3)); hawa(170+u*740,lerp(722,y-26,rnd(i,4))+Math.sin(t*2+i)*6,9,.9*Math.sin(u*Math.PI)); } }); line(ti,10); fillp(rrect(160,730,24,360,12),C.white,.35);
  if(fl>-.1) [230,540,850].forEach((x,i)=>arrow(x,y+230,x,y+46+10*Math.sin(t*8+i),span(fl,-.1+i*.05,.25+i*.05),{color:C.white,lw:26}));
  /* more petrol? no */ const inn=ease.out(span(nz,-.05,.4)), away=ease.in(span(pt,-.35,.05)); if(away<1){ at(lerp(-420,40,inn)-700*away,lerp(200,352,inn)-120*away,{s:.78,r:.06*Math.sin(t*2)},()=>{ hose([[-350,0],[-430,-20],[-560,-120],[-700,-360]],48); nozzle(t,{press:0}); }); const u=fr(t*1.3); if(inn>=1&&mt<.0) boond(374,lerp(530,690,u*u),15); }
  if(pt>-.1){ const cp=ease.back(span(pt,-.1,.2)), cy=lerp(260,470,cp); shape(rrect(282,cy,176,62,16),lin(282,0,458,0,'#5A5566','#2A2634'),{off:0,lw:11}); for(let i=0;i<8;i++) line(path([[300+i*20,cy+12],[300+i*20,cy+50]],false),6,'#8D88A0'); }
  if(mt>-.05&&away<1) at(-700*away,-120*away,{},()=>kaata(372,560,118,span(mt,-.05,.25))); if(mt>.0&&pt<.05) tag('और नहीं',730,470,112,{fill:C.white,s:pop(mt,.0)*(1-span(pt,-.14,.0)),r:.03});
  if(jg>-.3){ const p=.5+.5*Math.sin(t*7); line(rrect(140,706,800,Math.max(20,y-720),30),11,C.white,.5+.5*p); tag('खाली जगह',734,592,100,{fill:C.white,s:pop(jg,-.3)*(1+.05*jhatka(ch)),r:-.02}); }
};

/* ----- 10. the nozzle never looks at the tank. The air stops, so it stops ----- */
function bike(t,lamp){ /* fuel tank, seat and engine of a motorbike, facing right */
  const e=rrect(470,1040,330,230,26); shape(e,lin(0,1040,0,1270,'#8D9AA3','#4E5A64','#2A323A'),{off:0,lw:12}); for(let i=0;i<6;i++) line(path([[486,1068+i*32],[784,1068+i*32]],false),13,i%2?'#C9D3D6':'#39434C'); const ex=mod([[760,1120],[860,1180],[800,1262],[560,1290],[240,1280],[40,1240]],false); line(ex,56); line(ex,34,lin(0,1100,0,1290,'#FFFFFF','#8796A0'));
  const fk=path([[1010,860],[1060,850],[1180,1300],[1120,1310]]); shape(fk,lin(1010,0,1100,0,...DHAATU),{off:0,lw:11});
  const st=new Path2D(); st.moveTo(-60,880); st.bezierCurveTo(120,850,300,905,440,930); st.lineTo(470,1020); st.bezierCurveTo(300,1030,120,1000,-60,990); st.closePath(); chhaya(st,{dy:16}); shape(st,lin(0,870,0,1030,'#5A5566','#2A2634','#14101C'),{off:0,lw:12}); line(mod([[-40,906],[140,884],[300,928],[430,950]],false),8,'#8D88A0',.8);
  const b=new Path2D(); b.moveTo(420,1020); b.bezierCurveTo(400,940,470,830,610,800); b.bezierCurveTo(740,772,900,776,980,840); b.bezierCurveTo(1030,890,1010,980,940,1030); b.bezierCurveTo(800,1080,560,1076,420,1020); b.closePath(); chhaya(b,{dy:26,blur:40,a:.45}); shape(b,lin(0,780,0,1070,'#FFB36A','#F2622E','#B5301A','#6E1810'),{off:0,lw:13}); clipTo(b,()=>{ line(mod([[420,1000],[600,920],[800,930],[1020,900]],false),40,'#FFE9A6',.9); line(mod([[420,1040],[600,962],[800,968],[1020,940]],false),12,C.white,.8); }); fillp(mod([[560,838],[700,806],[860,812],[850,836],[700,832],[580,864]]),C.white,.65);
  const hb=mod([[1010,860],[1000,770],[985,716],[930,690],[850,676]],false); line(hb,36); line(hb,18,'#DCE5EA'); line(path([[806,668],[900,684]],false),50); line(path([[806,668],[900,684]],false),30,'#3E3A4A'); if(lamp>0){ fillp(path([[1060,800],[1500,640],[1500,1130],[1060,880]]),lin(1060,0,1400,0,'rgba(255,246,190,.95)','rgba(255,246,190,0)'),lamp); } shape(circle(1064,842,70),rad(1044,816,90,'#FFFFFF','#C9D3D6','#6C7A84'),{off:0,lw:12}); shape(ov(1092,842,26,54),lamp>0?'#FFF6C8':'#8FB9CC',{off:0,lw:8}); }
SCENES.ant=s=>{
  const t=s.T, tk=s.word('e1','टंकी'), na=s.word('e1','नहीं'), hw=s.word('e1','हवा'), ru=s.word('e1','रुकी'), rk=s.word('e1','रुका'), hit=rk+.02;
  full(lin(0,0,0,1300,'#151A4A','#3B2A78','#8A3F86')); for(let i=0;i<34;i++) fillp(circle(rnd(i,1)*1080,rnd(i,2)*420,2.5+3*rnd(i,3)),C.white,.5+.4*Math.sin(t*2+i)); for(let i=0;i<12;i++){ const x=fr(rnd(i,4)+t*.006)*1200-60, y=640+330*rnd(i,5), r=26+40*rnd(i,6); fillp(circle(x,y,r),['#FFD65C','#FF8A6A','#7FE0F2'][i%3],.16); }
  fillp(rrect(-60,1180,1200,900,0),lin(0,1180,0,1920,'#3A2E4C','#1A1426')); line(path([[-60,1180],[1140,1180]],false),9,C.ink,.8);
  const z=1+.02*s.t+.06*ease.io(span(hw,-.3,.3)), sh=hit>0&&hit<.3?Math.sin(hit*85)*10*(1-hit/.3):0; cam(z,560,760,540,750+sh,()=>{
    at(0,0,{},()=>bike(t,ease.out(span(hit,.35,.8))));
    /* filler: open mouth on top of the tank */ shape(ov(742,800,86,26),lin(656,0,828,0,...DHAATU),{off:0,lw:10}); fillp(ov(742,800,62,16),'#14060A');
    /* the spout goes down into the tank, so the hole is under the rim, where the petrol can reach it */ const OX=340, OY=650, N=.94, upar=new Path2D(); upar.rect(-900,-900,2900,1700); upar.ellipse(742,800,62,16,0,0,TAU); clipTo(upar,()=>at(OX,OY,{s:N,r:hit>0&&hit<.25?Math.sin(hit*70)*.02:.012*Math.sin(t*1.5)},()=>{ hose([[-350,0],[-430,20],[-520,160],[-640,420]],48); const gl=.5+.5*Math.sin(t*6); nozzle(t,{press:hit<0?1:1-ease.back(span(hit,0,.16)),tube:span(tk,-.2,.3),stop:ru>0?t-ru:null}); if(ru>0) { const q=mod(SAANS.upto(1),false); line(q,10,C.red,span(ru,0,.15)*(.55+.45*gl)); } }));
    if(ru>-.25){ const k=ease.out(span(ru,-.25,.05)); fillp(ov(742,lerp(812,800,k),62*k,16*k),lin(680,0,804,0,'#FFDD70','#FFB02A','#E8780E')); fillp(ov(722,796,22*k,4*k),'#FFF6CE',.9); }
    { const f=new Path2D(); f.ellipse(742,800,86,26,0,0,Math.PI); line(f,20,C.ink); line(f,9,'#C9D3D6'); }
    /* air streams to the hole, then stops */ const T=ru>0?t-ru:t, hx=742, hy=796; for(let i=0;i<12;i++){ const u=fr(T*.7+i/12), a=-1.5+1.5*rnd(i,7), R=lerp(300,16,Math.pow(u,1.6)); hawa(hx+Math.cos(a)*R,hy+Math.sin(a)*R+(ru>0?700*Math.max(0,ru-.05)*Math.max(0,ru-.05):0),lerp(19,10,u),Math.min(1,u*5)*(1-span(ru,.15,.55))); } if(ru>0) for(let i=0;i<2;i++) ring(hx,hy,300,span(ru,i*.1,.6+i*.1),'#9CEBFF',18);
  });
  /* it does not look: the lens is crossed out */ if(tk>-.1&&hw<.0){ const k=pop(tk,-.1)*(1-span(hw,-.3,-.05)); at(816,440,{s:k,r:.06*Math.sin(t*3)},()=>{ line(path([[74,74],[150,150]],false),52); line(path([[74,74],[150,150]],false),30,'#FFB36A'); shape(circle(0,0,108),rad(-30,-30,130,'rgba(255,255,255,.9)','rgba(160,226,246,.6)'),{off:0,lw:20}); line(circle(0,0,108),8,'#FFE08A'); fillp(ov(-36,-44,34,16,-.7),C.white,.95); kaata(16,16,110,span(na,-.04,.26)); }); }
  if(hw>-.06&&ru<.1) tag('हवा',800,400,126,{fill:HAWA,s:pop(hw,-.06)*(1-span(ru,-.08,.04)),r:.03}); if(ru>-.02&&hit<.0) tag('हवा बंद',790,400,112,{fill:'#FF8A6A',s:pop(ru,-.02)*(1-span(hit,-.14,-.02)),r:.03});
  if(hit>-.02) khat(760,410,pop(hit,-.02,.32)*(1+.03*Math.sin(t*5)),-.05,150);
};
