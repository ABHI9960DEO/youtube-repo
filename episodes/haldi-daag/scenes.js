/* Haldi stain episode: yellow in acid, red in soap. Drawing area: y 230-1290. Captions sit at y ~1410. */

/* ----- colours and props for this episode ----- */
const HY='#F5B211', HR='#C93A1E', SOAP='#93D6BE', SOAPD='#5FB59A', SKIN='#B87A35', PULP='#F0861A', LIME='#D3DE48';
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,p)=>{ const x=rgb(a),y=rgb(b),q=clamp(p); return '#'+x.map((v,i)=>Math.round(lerp(v,y[i],q)).toString(16).padStart(2,'0')).join(''); };
/* smooth uneven splash */
function blob(x,y,r,seed=1,amp=.17,n=15){ const q=[]; for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, k=r*(1-amp+2*amp*rnd(i,seed)); q.push([x+Math.cos(a)*k*1.12,y+Math.sin(a)*k]); }
  const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2], p=new Path2D(); p.moveTo(...m(q[n-1],q[0])); q.forEach((c,i)=>p.quadraticCurveTo(...c,...m(c,q[(i+1)%n]))); p.closePath(); return p; }
/* a stain whose second colour spreads from the middle: p 0..1 */
function daag(x,y,r,{base=HY,over=HR,p=0,seed=4,alpha=1,dx=0,dy=0}={}){
  if(r<=0||alpha<=0)return; ctx.save(); ctx.globalAlpha*=alpha;
  for(let i=0;i<7;i++){ const a=rnd(i,seed+50)*6.28, d=r*(1.32+rnd(i,seed+51)*.32); shape(circle(x+Math.cos(a)*d*1.1,y+Math.sin(a)*d,r*(.05+.07*rnd(i,seed+52))),mix(base,over,span(p,.72,.95)),{lw:6,off:3}); }
  const b=blob(x,y,r,seed); shape(b,base,{lw:0,off:0});
  if(p>0){ ctx.save(); ctx.clip(b); ctx.fillStyle=over; ctx.fill(blob(x+dx,y+dy,r*1.45*p,seed+3,.14)); ctx.restore(); }
  shape(b,null,{lw:8}); ctx.restore(); }
/* soap bar, centre at 0,0 */
function sabun(w=360){ const h=w*.56; shape(rrect(-w/2,-h/2+w*.09,w,h,w*.17),SOAPD,{off:4}); shape(rrect(-w/2,-h/2,w,h,w*.17),SOAP,{off:0});
  shape(rrect(-w*.37,-h*.3,w*.74,h*.6,w*.13),null,{lw:6}); text('साबुन',0,w*.02,w*.19); stroke([[-w*.33,-h*.4],[-w*.12,-h*.4]],{lw:w*.03,color:C.white}); }
/* heap of foam that builds up; amt 0..1 */
function jhaag(x,y,w,h,t,amt,seed=1,n=26){ for(let i=0;i<n;i++){ const g=ease.back(span(amt,i/n*.75,i/n*.75+.25)); if(g<=0)continue; const a=rnd(i,seed)*6.28, d=Math.sqrt(rnd(i,seed+1)), r=(20+44*rnd(i,seed+2))*g*(1+.06*Math.sin(t*5+i));
    const px=x+Math.cos(a)*d*w/2, py=y+Math.sin(a)*d*h/2+Math.sin(t*2.4+i*2)*4; shape(circle(px,py,r),C.white,{lw:6,off:0}); ctx.save(); ctx.strokeStyle=C.sky; ctx.lineWidth=6; ctx.lineCap='round'; ctx.beginPath(); ctx.arc(px,py,r*.6,3.5,4.6); ctx.stroke(); ctx.restore(); } }
/* white shirt, neck at 0,0; body about 620 wide, 1000 long */
function kameez(){ const b=new Path2D(); b.moveTo(-105,0); b.lineTo(-300,62); b.lineTo(-540,350); b.lineTo(-402,470); b.lineTo(-300,350); b.lineTo(-318,1000); b.lineTo(318,1000); b.lineTo(300,350); b.lineTo(402,470); b.lineTo(540,350); b.lineTo(300,62); b.lineTo(105,0); b.quadraticCurveTo(0,96,-105,0); b.closePath(); shape(b,C.white,{off:0});
  stroke([[-298,345],[-272,235]],{lw:7}); stroke([[298,345],[272,235]],{lw:7}); stroke([[-508,322],[-376,436]],{lw:6}); stroke([[508,322],[376,436]],{lw:6});
  shape(path([[-105,0],[0,120],[-78,176],[-150,20]]),'#E8DDC4',{lw:8,off:0}); shape(path([[105,0],[0,120],[78,176],[150,20]]),'#E8DDC4',{lw:8,off:0}); stroke([[0,120],[0,990]],{lw:6}); [230,360].forEach(y=>shape(circle(18,y,11),C.steelDark,{lw:5,off:0})); }
/* turmeric root, about 460 wide */
function ganth(){ const main=[[-190,40],[-70,-6],[60,14],[190,-34]], up=[[-40,-6],[-84,-120]], dn=[[80,14],[134,122]];
  [[main,118],[up,82],[dn,76]].forEach(([q,w])=>stroke(q,{lw:w+18})); [[up,82],[dn,76],[main,118]].forEach(([q,w])=>stroke(q,{lw:w,color:SKIN}));
  [[-150,-24,-134,72],[-64,-52,-52,44],[24,-40,30,58],[118,-62,132,38]].forEach(([a,b,c,d])=>{ ctx.save(); ctx.strokeStyle='#7E4E1F'; ctx.lineWidth=7; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(a,b); ctx.quadraticCurveTo(a+34,(b+d)/2,c,d); ctx.stroke(); ctx.restore(); });
  stroke([[-104,-92],[-58,-108]],{lw:6,color:'#7E4E1F'}); stroke([[96,92],[146,74]],{lw:6,color:'#7E4E1F'}); shape(circle(214,-42,30),PULP,{lw:7,off:0}); shape(circle(-86,-128,24),PULP,{lw:7,off:0}); }
/* one curcumin particle: two rings, a zigzag bridge, a loose hydrogen at each end. pull = how far the right H has gone */
function kan(col,{h=true,shake=0,snap=false}={}){ const hex=(x,r)=>path([0,1,2,3,4,5].map(i=>[x+Math.cos(i*Math.PI/3)*r,Math.sin(i*Math.PI/3)*r])), z=[]; for(let i=0;i<=8;i++)z.push([-150+i*37.5,(i%2?-34:34)*(i&&i<8?1:0)]);
  const arm=(d,on)=>{ stroke([[d*250,0],[d*400,0]],{lw:34}); stroke([[d*250,0],[d*400,0]],{lw:16,color:C.white}); if(on){ stroke([[d*400,0],[d*490,0]],{lw:30}); stroke([[d*400,0],[d*490,0]],{lw:12,color:C.white}); } shape(circle(d*402,0,40),C.white,{lw:8,off:0}); if(on)hyd(d*494,0); };
  arm(-1,true); arm(1,h); stroke(z,{lw:44}); stroke(z,{lw:26,color:col}); z.slice(1,-1).forEach(q=>shape(circle(q[0],q[1],19),col,{lw:7,off:0}));
  [-250,250].forEach(x=>{ shape(hex(x,112),col,{off:0}); shape(hex(x,66),null,{lw:7}); }); }
function hyd(x,y,r=54){ shape(circle(x,y,r),C.sky,{lw:8,off:0}); at(x,y,{},()=>text('H',0,5,r*1.15)); }
/* soap particle: an open clamp facing angle a */
function pakad(x,y,a,open,r=84){ at(x,y,{r:a},()=>{ for(const [w,c] of [[62,C.ink],[44,SOAP]]){ ctx.save(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.lineCap='round'; ctx.beginPath(); ctx.arc(0,0,r,open,Math.PI*2-open); ctx.stroke(); ctx.restore(); } }); }
function drop(x,y,r,col){ const p=new Path2D(); p.moveTo(x,y-r*1.7); p.quadraticCurveTo(x+r*1.05,y-r*.3,x+r*.86,y+r*.25); p.arc(x,y+r*.2,r*.86,0,Math.PI); p.quadraticCurveTo(x-r*1.05,y-r*.3,x,y-r*1.7); p.closePath(); shape(p,col,{lw:6,off:0}); }
/* sideways wipe to a new colour */
function wipe(x,y,p,col){ if(p<=0)return; ctx.fillStyle=col; ctx.beginPath(); ctx.arc(x,y,2300*p,0,7); ctx.fill(); }

/* ----- scenes ----- */
SCENES.daag=s=>{
  bg(C.teal); rays(540,860,C.white,{alpha:.13,rot:s.t*.05}); const t=s.T, pl=s.word('h1','पीला'), sb=s.word('h1','साबुन'), lg=s.word('h1','लगाते'), la=s.word('h1','लाल'), ky=s.word('h1','क्यों');
  const zoom=1+.05*ease.io(span(s.t,0,s.dur)); at(540,860,{s:zoom},()=>{ ctx.translate(-540,-860);
    at(540,258,{},kameez);
    const red=ease.out(span(la,-.12,.5))*.66, bump=pl>0?1+.12*Math.exp(-pl*6)*Math.sin(pl*24):1;
    at(540,860,{s:bump*(la>0?1+.16*Math.exp(-la*5)*Math.sin(la*20):1)},()=>daag(0,0,178,{p:red}));
    const fo=span(lg,.05,.75); [[330,980,250,150,3],[760,985,250,150,8],[545,1090,420,120,13]].forEach(([x,y,w,h,q])=>jhaag(x,y,w,h,t,fo,q,16));
    if(sb>-.3){ const inn=ease.out(span(sb,-.3,.15)), away=ease.io(span(la,-.2,.25)), rub=lg>0&&la<0?Math.sin(lg*17)*95:0; at(lerp(1300,560,inn)+rub*(1-away)+away*230,lerp(780,850,inn)+Math.abs(rub)*.12+away*300,{r:-.18+rub*.0012+away*.1},()=>sabun(370)); } });
  if(pl>0&&la<-.1) tag('पीला',250,650,92,{fill:HY,s:pop(pl,0)*(1-ease.in(span(sb,.1,.35))),r:-.07});
  if(la>0) tag('लाल',290,650,112,{fill:HR,color:C.white,s:pop(la,0),r:-.08});
  if(ky>0) text('?',800,640,330*pop(ky,0),{color:C.mustard,outline:C.ink,olw:.1});
};
SCENES.andar=s=>{
  bg(C.pink); dots(C.white,{alpha:.35,dy:-s.t*30}); const t=s.T, sb=s.word('q1','साबुन'), no=s.word('q1','नहीं'), ha=s.word('q1','हल्दी'), ka=s.word('q1','कमाल');
  if(ha<.25){ const g=1-ease.in(span(ha,-.25,0));
    at(540,760,{s:pop(s.t+.2,0)*g},()=>{ at(0,0,{r:Math.sin(t*2)*.03},()=>sabun(760));
      /* lens shows what is inside: clear bubbles, no red */
      const lx=lerp(-300,150,ease.io(span(s.t,.15,1.5)))+Math.sin(t*2.2)*14, ly=-40+Math.sin(t*3)*10; stroke([[lx+130,ly+130],[lx+280,ly+290]],{lw:58}); stroke([[lx+150,ly+150],[lx+276,ly+286]],{lw:34,color:C.brown});
      const c=circle(lx,ly,205); shape(c,'#E9FBF4',{lw:16,off:0}); ctx.save(); ctx.clip(c); for(let i=0;i<20;i++){ const u=fract(rnd(i,3)+t*.12*(.5+rnd(i,5))); shape(circle(lx-190+rnd(i,2)*380,ly+210-u*420,16+rnd(i,4)*24),i%3?C.white:SOAP,{lw:5,off:0}); } ctx.restore(); shape(c,null,{lw:16}); });
    if(sb>-.6) tag('लाल रंग?',540,360,100,{fill:HR,color:C.white,s:pop(sb,-.6)*g,r:-.04+Math.sin(t*5)*.01});
    if(no>0){ const p=span(no,0,.12), q=span(no,.1,.22); ctx.save(); ctx.globalAlpha=g; [[34,C.white],[22,HR]].forEach(([w,c],k)=>{ const L=w+26; stroke([[270,520],[lerp(270,810,p),lerp(520,1020,p)]],{lw:L+(k?-14:14),color:k?c:C.ink}); if(q>0)stroke([[810,520],[lerp(810,270,q),lerp(520,1020,q)]],{lw:L+(k?-14:14),color:k?c:C.ink}); }); ctx.restore(); } }
  if(ha>-.12){ wipe(540,760,ease.out(span(ha,-.12,.3)),C.mustard); ctx.save(); ctx.globalAlpha=span(ha,0,.2); rays(540,760,C.red,{alpha:.3,rot:t*.12}); ctx.restore();
    at(540,760,{s:pop(ha,-.02)*1.75,r:Math.sin(t*3)*.05},ganth); if(ka>-.1) tag('हल्दी',540,1120,130,{fill:C.white,s:pop(ka,-.1),r:-.04}); }
};
const fract=v=>v-Math.floor(v);
SCENES.ganth=s=>{
  bg(C.leaf); dots(C.ink,{alpha:.1,dx:s.t*20}); const t=s.T, cu=s.word('k1','में'), pl=s.word('k1','पीला'), rg=s.word('k1','रंग'), kr=s.word('k1','करक्यूमिन'), nm=s.word('k1','जिसका');
  const gap=ease.out(span(cu,-.05,.3)), pile=ease.out(span(pl,-.1,1.2));
  /* powder falling into a steel plate */
  const th=new Path2D(); th.ellipse(540,1180,430,74,0,0,7); shape(th,C.steelDark,{off:0}); const ti=new Path2D(); ti.ellipse(540,1166,372,52,0,0,7); shape(ti,C.steel,{lw:6,off:0});
  if(pile>0){ const hp=new Path2D(), W2=300*Math.sqrt(pile), H2=260*pile; hp.moveTo(540-W2,1172); hp.quadraticCurveTo(540-W2*.35,1172-H2*.72,540,1172-H2); hp.quadraticCurveTo(540+W2*.35,1172-H2*.72,540+W2,1172); hp.quadraticCurveTo(540,1212,540-W2,1172); hp.closePath(); shape(hp,HY,{off:4});
    for(let i=0;i<26;i++){ const u=rnd(i,61)*2-1, v=rnd(i,62); ctx.fillStyle=PULP; ctx.beginPath(); ctx.arc(540+u*W2*.72*(1-v*.8),1172-v*H2*.72,6,0,7); ctx.fill(); }
    if(s.t<s.dur) for(let i=0;i<34;i++){ const u=fract(t*1.5+rnd(i,63)), x=540+(rnd(i,64)-.5)*110; if(nm<.6) shape(circle(x+(rnd(i,65)-.5)*60*u,lerp(560,1172-H2*.8,u*u),7+rnd(i,66)*8),HY,{lw:4,off:0}); } }
  /* root cut open */
  const half=d=>at(540+d*(20+gap*96),470,{r:d*gap*.24},()=>{ const m=[[d*30,0],[d*170,-18*d],[d*285,26]], f2=[[-170,-20],[-214,-140]]; stroke(m,{lw:168}); if(d<0){ stroke(f2,{lw:92}); stroke(f2,{lw:74,color:SKIN}); } stroke(m,{lw:150,color:SKIN}); [110,205].forEach(x=>stroke([[d*x,-62],[d*(x+16),0],[d*x,60]],{lw:7,color:'#7E4E1F'}));
    const f=new Path2D(); f.ellipse(d*-24,0,46,84,0,0,7); shape(f,PULP,{off:0}); const g=new Path2D(); g.ellipse(d*-24,0,24,52,0,0,7); shape(g,HY,{lw:5,off:0}); });
  at(0,Math.sin(t*4)*5,{},()=>{ half(-1); half(1); });
  if(nm>-.1){ const k=pop(nm,-.1); at(765,825,{s:k},()=>{ stroke([[-150,150],[-190,262]],{lw:10,dash:[20,16]}); const c=circle(0,0,212); shape(c,C.night,{lw:14,off:0}); ctx.save(); ctx.clip(c); [[-30,-100,.25,.25],[40,20,-.5,.28],[-90,90,.8,.2]].forEach(([x,y,r,z],i)=>at(x+Math.sin(t*1.8+i)*14,y+Math.cos(t*1.5+i*2)*12,{s:z,r:r+Math.sin(t+i)*.15},()=>kan(HY))); ctx.restore(); shape(c,null,{lw:14}); }); }
  if(kr>-.05) tag('करक्यूमिन',690,1052,108,{fill:C.white,s:pop(kr,-.05),r:-.04});
};
SCENES.katori=s=>{
  bg(C.night); dots(C.sky,{alpha:.12,dy:s.t*16}); const t=s.T, kh=s.word('k2','खट्टी'), pl=s.word('k2','पीला'), sb=s.word('k2','साबुन'), la=s.word('k2','लाल');
  const glass=(x,col,foam)=>{ const gl=path([[x-190,690],[x+190,690],[x+150,1130],[x-150,1130]]); shape(gl,'#2A4C6E',{off:0}); const w=new Path2D(); w.moveTo(x-180,800); for(let i=0;i<=16;i++)w.lineTo(x-180+i*22.5,800+Math.sin(i*.9+t*5+x)*6); w.lineTo(x+150,1126); w.lineTo(x-150,1126); w.closePath(); shape(w,col,{lw:6,off:0}); };
  const strip=(x,d,red)=>{ const y=lerp(-420,470,ease.out(d))+Math.sin(t*3+x)*6, L=520, p=rrect(x-66,y,132,L,10); shape(p,HY,{off:0}); if(red>0){ ctx.save(); ctx.clip(p); const top=y+L-red*(L-175); ctx.fillStyle=HR; ctx.beginPath(); ctx.moveTo(x-90,y+L+10); for(let i=0;i<=8;i++)ctx.lineTo(x-90+i*22.5,top+Math.sin(i*1.4+t*4)*9); ctx.lineTo(x+90,y+L+10); ctx.fill(); ctx.restore(); shape(p,null); }
    shape(rrect(x-88,y-34,176,50,10),C.brown,{lw:8,off:0}); };
  const front=(x,col,a=.36)=>{ ctx.save(); ctx.globalAlpha=a; ctx.fillStyle=col; ctx.fill(path([[x-176,806],[x+176,806],[x+150,1126],[x-150,1126]])); ctx.restore(); stroke([[x-190,690],[x-150,1130],[x+150,1130],[x+190,690]],{lw:12}); stroke([[x-150,760],[x-128,1040]],{lw:12,color:C.white,alpha:.7}); };
  const LX=285, RX=795, k1=pop(s.t+.25,0), k2=pop(s.t+.15,0);
  at(LX,900,{s:k1},()=>{ ctx.translate(-LX,-900); glass(LX,LIME); strip(LX,span(kh,-.1,.45),0); front(LX,LIME); });
  at(RX,900,{s:k2},()=>{ ctx.translate(-RX,-900); glass(RX,SOAP); strip(RX,span(sb,-.2,.3),ease.out(span(la,-.1,.45))); front(RX,SOAP,.36-.2*span(la,-.1,.3)); jhaag(RX-105,790,150,60,t,1,5,9); jhaag(RX+110,790,140,60,t,1,9,9); });
  /* lemon slice on the rim */
  at(LX+176,712,{s:k1,r:.3+Math.sin(t*2)*.05},()=>{ shape(circle(0,0,78),LIME,{off:0}); shape(circle(0,0,60),C.white,{lw:5,off:0}); for(let i=0;i<8;i++){ const a=i*Math.PI/4; stroke([[0,0],[Math.cos(a)*56,Math.sin(a)*56]],{lw:5}); } });
  tag('खट्टा',LX,1215,80,{fill:LIME,s:k1}); tag('साबुन',RX,1215,80,{fill:SOAP,s:k2});
  if(pl>0) tag('पीला',LX,350,96,{fill:HY,s:pop(pl,0),r:-.05}); if(la>0) tag('लाल',RX,350,112,{fill:HR,color:C.white,s:pop(la,0),r:.05});
};
SCENES.kheench=s=>{
  bg('#5B3A8C'); dots(C.white,{alpha:.1,dx:s.t*24}); const t=s.T, sb=s.word('m1','साबुन'), kn=s.word('m1','कणों'), hy=s.word('m1','हाइड्रोजन'), kh=s.word('m1','खींच');
  const cx=500, cy=880, r=-.32, k=.84, hx=cx+Math.cos(r)*494*k, hyy=cy+Math.sin(r)*494*k, pull=ease.out(span(kh,-.05,.4)), tug=kh<0&&hy>.5?Math.sin(t*34)*7:0, col=mix(HY,HR,span(kh,.12,.5));
  /* other soap particles drifting */
  for(let i=0;i<5;i++) at([150,600,930,140,900][i]+Math.sin(t*1.4+i*2)*26,[560,420,1200,700,1010][i]+Math.cos(t*1.2+i)*22,{s:.52*pop(s.t,-.2+i*.12),a:.8},()=>pakad(0,0,t*.5+i*1.7,.7));
  const jig=kh>0?Math.exp(-kh*6)*Math.sin(kh*40)*.04:0;
  at(cx-tug*.5,cy+tug*.3,{s:k*pop(s.t+.25,0)*(1+.0*jig),r:r+Math.sin(t*2)*.012+jig},()=>kan(col,{h:kh<0}));
  /* clamp comes in, closes on the hydrogen, pulls it away */
  const inn=ease.io(span(sb,.05,1.05)), gx=lerp(1240,hx,inn)+tug-pull*120, gy=lerp(120,hyy,inn)-pull*330, cl=lerp(1.05,.62,span(hy,-.1,.3));
  if(kh>=0) hyd(gx,gy,46); pakad(gx,gy,lerp(2.2,2.5,inn)+pull*.4+Math.sin(t*3)*.04,cl);
  if(kh>0&&kh<.4) for(let i=0;i<8;i++){ const a=i*Math.PI/4+.2, d=30+kh*260; stroke([[hx-40+Math.cos(a)*d,hyy+10+Math.sin(a)*d],[hx-40+Math.cos(a)*(d+34),hyy+10+Math.sin(a)*(d+34)]],{lw:12,color:C.mustard,alpha:1-kh/.4}); }
  if(sb>0) tag('साबुन',270,330,96,{fill:SOAP,s:pop(sb,.0),r:-.05});
  if(kn>0) tag('हल्दी का कण',400,1130,76,{fill:C.white,s:pop(kn,0),r:-.03});
  if(hy>0&&kh<.0) tag('हाइड्रोजन',760,930,70,{fill:C.sky,s:pop(hy,0)});
};
const BAND=['#8A5BD6','#3E7BE0','#3FB56B','#F6DC4A','#F08A2C','#E2412B'];
function safed(x0,x1,y,p,t){ if(p<=0)return; const e=lerp(x0,x1,p), h=19; ctx.fillStyle=C.ink; ctx.fillRect(x0-9,y-h*3-9,e-x0+18,h*6+18); BAND.forEach((c,i)=>{ ctx.fillStyle=c; ctx.fillRect(x0,y-h*3+i*h,e-x0,h+.5); }); ctx.save(); ctx.globalAlpha=.5; ctx.beginPath(); ctx.rect(x0,y-h*3,e-x0,h*6); ctx.clip(); ctx.fillStyle=C.white; for(let i=-1;i<9;i++){ const q=x0+((i*90+t*300)%810); ctx.fillRect(q,y-h*3,26,h*6); } ctx.restore(); }
function kiran(x0,x1,y,p,t,c){ if(p<=0)return; const e=lerp(x0,x1,p); ctx.fillStyle=C.ink; ctx.fillRect(x0,y-47,e-x0+9,94); ctx.fillStyle=c; ctx.fillRect(x0,y-38,e-x0,76); ctx.save(); ctx.globalAlpha=.45; ctx.beginPath(); ctx.rect(x0,y-38,e-x0,76); ctx.clip(); ctx.fillStyle=C.white; for(let i=-1;i<9;i++) ctx.fillRect(x0+((i*90+t*300)%810),y-38,26,76); ctx.restore(); }
SCENES.roshni=s=>{
  const t=s.T, ph=s.word('m2','फिर'), ro=s.word('m2','रोशनी'), al=s.word('m2','अलग'), so=s.word('m2','सोखते'), la=s.word('m2','लाल'); bg('#1E1B3A'); 
  ctx.fillStyle='#3A1F3F'; ctx.fillRect(0,765,W,H); stroke([[-20,765],[1100,765]],{lw:9});
  for(let i=0;i<30;i++){ ctx.fillStyle=C.white; ctx.globalAlpha=.12+.2*Math.abs(Math.sin(t*2+i)); ctx.beginPath(); ctx.arc(rnd(i,71)*W,rnd(i,72)*1900,4,0,7); ctx.fill(); } ctx.globalAlpha=1;
  const row=(y,col,k,inn,out,eat)=>{ safed(-20,262,y,inn,t); kiran(col===HR?775:818,1110,y,out,t,col);
    if(eat>0) for(let i=0;i<12;i++){ const u=fract(t*1.3+i/12), a=i*2.4+u*5, d=(1-u)*190; ctx.globalAlpha=eat*(.3+.7*u); shape(circle(540+Math.cos(a)*d*1.3,y+Math.sin(a)*d*.7,17*(1-u*.6)),BAND[i%(col===HR?3:2)],{lw:5,off:0}); ctx.globalAlpha=1; }
    at(540,y,{s:.57*k*(1+(eat>0?.03*Math.sin(t*22)*eat:0)),r:Math.sin(t*1.7+y)*.04},()=>kan(col,{h:col!==HR})); };
  row(520,HY,pop(s.t+.3,0),ease.out(span(ro,-.35,0)),ease.out(span(ro,.05,.35)),span(ro,0,.3)*.9);
  row(1010,HR,pop(s.t,0),ease.out(span(al,-.1,.3)),ease.out(span(la,-.12,.2)),span(so,-.1,.2));
  tag('पहले',190,330,76,{fill:C.white,s:pop(s.t+.2,0),r:-.04}); if(al>-.1) tag('अब',170,850,84,{fill:C.white,s:pop(al,-.1),r:-.04});
  if(ro>.3) tag('पीला',870,650,72,{fill:HY,s:pop(ro,.3)}); if(la>0) tag('लाल',850,1170,128,{fill:HR,color:C.white,s:pop(la,0),r:-.05});
};
SCENES.nimbu=s=>{
  const t=s.T, nb=s.word('n1','नींबू'), ni=s.word('n1','निचोड़िए'), kt=s.word('n1','खटास'), pl=s.word('n1','पीला'); bg('#F3EAD6');
  /* checked cloth */
  ctx.save(); ctx.translate(Math.sin(t*.8)*8,0); for(let x=-90;x<1200;x+=180){ ctx.fillStyle='rgba(143,208,211,.45)'; ctx.fillRect(x,-20,74,2000); } for(let y=-60;y<2000;y+=180){ ctx.fillStyle='rgba(143,208,211,.45)'; ctx.fillRect(-60,y,1240,74); } ctx.restore();
  const sq=ease.io(span(ni,-.05,.25))*(.75+.25*Math.sin(t*9)), p=ease.io(span(kt,.1,kt-pl+.35));
  at(540,960,{s:1+(pl>0?.12*Math.exp(-pl*5)*Math.sin(pl*20):0)},()=>daag(0,0,232,{base:HR,over:HY,p:p,seed:17}));
  if(ni>0) for(let i=0;i<9;i++){ const u=fract(ni*1.35-i*.31), st=ni*1.35-i*.31; if(st<0)continue; const x=540+(rnd(i,81)-.5)*150; if(u<.62) drop(x,lerp(600,950,(u/.62)**2),24,LIME); else { const v=(u-.62)/.38; for(const d of [-1.5,-.6,.6,1.5]) shape(circle(x+d*v*84,945-Math.sin(v*Math.PI)*(110-Math.abs(d)*30),11*(1-v*.6)),LIME,{lw:5,off:0}); } }
  at(540,lerp(-200,440,ease.out(span(nb,-.35,.1))),{r:Math.sin(t*2.4)*.05},()=>{ ctx.scale(1.25*(1-.16*sq),1.25*(1+.1*sq)); shape(rrect(-26,-190,52,60,18),'#A9B52E',{lw:8,off:0}); const d=new Path2D(); d.moveTo(-190,70); d.bezierCurveTo(-200,-90,-90,-158,0,-160); d.bezierCurveTo(90,-158,200,-90,190,70); d.closePath(); shape(d,LIME,{off:0}); stroke([[-128,-20],[-92,-86]],{lw:16,color:C.white});
    const f=new Path2D(); f.ellipse(0,70,190,50,0,0,7); shape(f,C.white,{off:0}); const g=new Path2D(); g.ellipse(0,72,160,36,0,0,7); shape(g,'#EDF08A',{lw:5,off:0}); for(let i=0;i<5;i++){ const a=i*Math.PI/5; stroke([[-Math.cos(a)*156,72-Math.sin(a)*34],[Math.cos(a)*156,72+Math.sin(a)*34]],{lw:5}); } });
  if(kt>0&&pl<0) tag('खटास',250,690,88,{fill:LIME,s:pop(kt,0),r:-.06}); if(pl>0) tag('फिर पीला!',330,700,104,{fill:HY,s:pop(pl,0),r:-.05});
};
SCENES.jaanch=s=>{
  bg('#2E6A50'); const t=s.T, sk=s.word('j1','स्कूल'), ja=s.word('j1','जाँच'), ha=s.word('j1','हल्दी'), kg=s.word('j1','काग़ज़'), ch=s.word('j1','छूते'), la=s.word('j1','लाल');
  /* blackboard with chalk, desk */
  shape(rrect(-30,-30,1140,1190,0),'#27523F',{off:0,lw:0}); shape(rrect(40,236,1000,540,14),'#1F3F33',{lw:22,ink:C.brown,off:0}); shape(rrect(-40,1140,1160,900,0),C.brown,{off:0}); for(let i=0;i<6;i++) stroke([[-20,1290+i*110],[1100,1290+i*110]],{lw:6,color:'#6E3A20'});
  const chalk={color:'#F4F1E4',lw:9,alpha:.85}, w=ease.out(span(ja,-.35,.25));
  text('जाँच',540,335,130*pop(ja,-.2),{color:'#F4F1E4',alpha:.95}); if(w>0){ stroke([[390,415],[lerp(390,690,w),415+Math.sin(w*9)*5]],chalk); }
  [[130,330],[950,330]].forEach(([x,y],i)=>{ stroke([[x-18,y-60],[x-18,y-16],[x-56,y+56],[x+56,y+56],[x+18,y-16],[x+18,y-60]].slice(0,1+Math.ceil(5*span(sk,.1+i*.2,.9+i*.2))),chalk); });
  /* rack */
  const X=[230,540,850], N=['नींबू','नमक','सोडा'], L=[LIME,'#DCEBF0','#CFE3F5']; shape(rrect(70,1080,940,66,12),'#A9672F',{off:0}); 
  X.forEach((x,i)=>{ const dn=ease.out(span(kg,-.55+i*.12,-.05+i*.12)), dip=ease.io(span(ch,-.15,.22)), y=lerp(-500,455,dn)+dip*200, red=i===2?ease.out(span(la,-.18,.3)):0;
    const tb=new Path2D(); tb.moveTo(x-72,800); tb.lineTo(x-72,1040); tb.arc(x,1040,72,Math.PI,0,true); tb.lineTo(x+72,800); at(0,0,{s:1},()=>{ shape(tb,'#4B7D69',{off:0,lw:0}); });
    const lq=new Path2D(), ly=925+Math.sin(t*5+i)*4; lq.moveTo(x-70,ly); lq.lineTo(x-70,1040); lq.arc(x,1040,70,Math.PI,0,true); lq.lineTo(x+70,ly); lq.closePath(); shape(lq,L[i],{lw:6,off:0});
    if(dn>0){ const p=rrect(x-42,y,84,360,6); shape(p,HY,{off:0}); if(red>0){ ctx.save(); ctx.clip(p); ctx.fillStyle=HR; ctx.fillRect(x-60,y+360-red*262+Math.sin(t*6)*4,120,400); ctx.restore(); shape(p,null); } }
    ctx.save(); ctx.globalAlpha=.4-red*.22; ctx.fillStyle=L[i]; ctx.fill(lq); ctx.restore(); if(i===2&&dip>.4) bubbles(x-60,ly,120,170,t,{amount:.35,r:11}); stroke([[x-72,800],[x-72,1040]],{lw:10}); stroke([[x+72,800],[x+72,1040]],{lw:10}); { ctx.save(); ctx.strokeStyle=C.ink; ctx.lineWidth=10; ctx.beginPath(); ctx.arc(x,1040,72,Math.PI,0,true); ctx.stroke(); ctx.restore(); } shape(rrect(x-90,782,180,30,14),C.white,{lw:8,off:0}); stroke([[x-44,850],[x-44,1010]],{lw:10,color:C.white,alpha:.75});
    tag(N[i],x,1218,64,{fill:i===2&&la>0?HR:C.white,color:i===2&&la>0?C.white:C.ink,s:pop(s.t,.1+i*.12)*(i===2&&la>0?1+.25*Math.exp(-la*4):1)}); });
  shape(rrect(70,870,940,34,10),'#A9672F',{off:0,lw:8}); 
  if(ha>0&&ch<-.1) tag('हल्दी लगा काग़ज़',540,640,70,{fill:HY,s:pop(ha,0),r:-.03});
};
SCENES.dhoop=s=>{
  const t=s.T, ks=s.word('d1','कैसे'), dk=s.word('d1','धोकर'), dh=s.word('d1','धूप'), su=s.word('d1','सुखाइए'), dr=s.word('d1','धीरे'), to=s.word('d1','तोड़'); 
  bg(C.sky); const up=ease.out(span(dh,-.25,.4)), sx=815, sy=lerp(-260,410,up); ctx.save(); ctx.globalAlpha=up; rays(sx,sy,C.white,{alpha:.5,rot:t*.1,n:14}); ctx.restore();
  for(let i=0;i<3;i++){ const x=((i*470+t*26)%1500)-200, y=[300,560,420][i]; ctx.save(); ctx.globalAlpha=.9; [[0,0,52],[62,-20,66],[132,4,50]].forEach(([a,b,r])=>{ ctx.fillStyle=C.white; ctx.beginPath(); ctx.arc(x+a,y+b,r,0,7); ctx.fill(); }); ctx.restore(); }
  shape(rrect(-60,1235,1200,900,0),C.leaf,{off:0}); for(let i=0;i<14;i++){ const x=i*84+20; stroke([[x,1238],[x+10+Math.sin(t*3+i)*6,1200]],{lw:8,color:'#3F7432'}); }
  /* sun */
  for(let i=0;i<12;i++){ const a=i*Math.PI/6+t*.35; at(sx+Math.cos(a)*148,sy+Math.sin(a)*148,{r:a},()=>shape(path([[-14,-24],[40+Math.sin(t*5+i)*7,0],[-14,24]]),C.red,{lw:7,off:0})); } shape(circle(sx,sy,108),C.mustard,{off:0});
  /* rope, shirt */
  const sag=x=>430+Math.sin(clamp((x+40)/1160)*Math.PI)*46; stroke([...Array(24)].map((_,i)=>[-40+i*52,sag(-40+i*52)+Math.sin(t*2)*4]),{lw:10,color:C.brown});
  const wind=ease.out(span(su,-.1,.5)), sw=Math.sin(t*3.1)*(.025+.06*wind), fade=ease.io(span(dr,0,1.25)), wash=span(dk,0,.4);
  at(400,476,{s:.66},()=>{ ctx.transform(1,0,sw,1+.012*Math.sin(t*4),0,0); kameez(); at(0,560,{},()=>daag(0,0,165,{base:mix(HY,C.white,fade*.93),seed:4,alpha:1-fade*.86})); if(wash>0&&dh<.3) for(let i=0;i<10;i++){ const u=fract(t*1.4+rnd(i,91)); ctx.globalAlpha=1-span(dh,0,.3); drop(-250+rnd(i,92)*500,980+u*230,17,C.water); ctx.globalAlpha=1; } });
  [[205,455],[595,470]].forEach(([x,y])=>shape(rrect(x-14,y-30,28,86,8),C.red,{lw:7,off:0}));
  if(ks>-.1&&dk<.1) text('?',800,790,420*pop(ks,-.1)*(1-span(dk,-.1,.1)),{color:C.red,outline:C.white,olw:.12});
  if(dk>0&&dh<.1) tag('धोकर',800,790,104,{fill:C.water,s:pop(dk,0)*(1-span(dh,-.05,.1)),r:-.05});
  /* sunlight hits the stain, lens shows the particle breaking */
  const hit=span(s.word('d1','इस'),-.3,.2); if(hit>0) for(let i=0;i<3;i++){ const u=fract(t*1.1+i/3), a=[sx-120,sy+110], b=[500,810]; const x=lerp(a[0],b[0],u), y=lerp(a[1],b[1],u); ctx.save(); ctx.globalAlpha=hit*Math.sin(u*Math.PI); arrow(x,y,x-62,y+62,1,{color:C.red,lw:20}); ctx.restore(); }
  if(dr>-.1){ const k=pop(dr,-.1), c=circle(0,0,220), br=ease.out(span(to,-.05,.5)); at(790,960,{s:k},()=>{ shape(c,C.night,{lw:14,off:0}); ctx.save(); ctx.clip(c); const col=mix(HY,C.steel,span(to,.1,.6)), z=.36;
      if(to<-.05) at(Math.sin(t*30)*4*span(dr,.2,.6),0,{s:z,r:.2+Math.sin(t*2)*.05},()=>kan(HY));
      else { const hx=(x,r)=>path([0,1,2,3,4,5].map(i=>[x+Math.cos(i*Math.PI/3)*r,Math.sin(i*Math.PI/3)*r])); [[-1,-90,-30],[1,90,34]].forEach(([d,x,y])=>at(x+d*br*22,y+d*br*48,{r:.2+d*br*.9+Math.sin(t*2)*.05},()=>{ shape(hx(0,44),col,{lw:8,off:0}); stroke([[-d*44,0],[-d*72,16]],{lw:12}); })); for(let i=0;i<5;i++) shape(circle((i-2)*30*(1+br*.7),Math.sin(i*2.3+t*2)*20+(i%2?-1:1)*br*46,15),col,{lw:6,off:0}); }
      ctx.restore(); shape(c,null,{lw:14}); if(to>0&&to<.4) for(let i=0;i<8;i++){ const a=i*Math.PI/4, d=40+to*300; stroke([[Math.cos(a)*d,Math.sin(a)*d],[Math.cos(a)*(d+30),Math.sin(a)*(d+30)]],{lw:11,color:C.mustard,alpha:1-to/.4}); } }); }
};
SCENES.end=s=>{
  bg(C.mustard); rays(540,760,C.red,{alpha:.25,rot:-s.t*.06}); const t=s.T, la=s.word('e1','लाल'), bi=s.word('e1','बिगड़ा'), no=s.word('e1','नहीं'), ha=s.word('e1','हल्दी'), bt=s.word('e1','बता'), ya=s.word('e1','यहाँ'), sb=s.word('e1','साबुन');
  /* handkerchief */
  at(540,730,{s:pop(s.t+.3,0),r:-.05+Math.sin(t*1.6)*.015},()=>{ const h=new Path2D(); h.moveTo(-370,-350); h.quadraticCurveTo(0,-385+Math.sin(t*2)*10,370,-350); h.quadraticCurveTo(395,0,365,345); h.quadraticCurveTo(0,372,-365,345); h.quadraticCurveTo(-392,0,-370,-350); h.closePath(); shape(h,C.white,{off:8}); const g=new Path2D(); g.rect(-325,-305,650,606); shape(g,null,{lw:9,ink:C.teal}); });
  const mo=ease.io(span(bt,-.1,.25)), beat=la>0?1+.1*Math.exp(-la*5)*Math.sin(la*22):1;
  if(mo<1) at(540,700,{s:beat*(1-mo*.4),a:1-mo},()=>daag(0,0,178,{base:HR,seed:4}));
  if(bi>-.05&&ha<.0){ const o=1-ease.in(span(ha,-.25,0)); at(540,330,{s:pop(bi,-.05)*o,r:-.04},()=>{ tag('बिगड़ा',0,0,124,{fill:C.white}); const x=span(no,-.05,.18); if(x>0) stroke([[-250,34],[lerp(-250,250,x),lerp(34,-34,x)]],{lw:26,color:C.red}); }); }
  /* the stain becomes a signboard pointing at the soap */
  if(mo>0) at(540,620,{s:ease.back(mo),r:.02*Math.sin(t*5)},()=>{ const b=path([[-300,-140],[300,-140],[300,120],[110,120],[40,262],[-30,120],[-300,120]]); shape(b,HR,{lw:12,off:8}); if(sb>-.1) text('साबुन!',4,0,168*pop(sb,-.1),{color:C.white}); else [-120,0,120].forEach((x,i)=>shape(circle(x,-6+Math.sin(t*9-i)*16,24),C.white,{lw:7,off:0})); });
  if(ya>-.3){ const k=pop(ya,-.3); jhaag(600,1105,560,170,t,span(ya,-.2,.5),21,22); at(590,1050,{s:k,r:.05+Math.sin(t*3)*.02},()=>sabun(380)); jhaag(600,1190,600,110,t,span(ya,-.1,.6),31,18); }
  if(ha>-.2) at(lerp(-300,205,ease.out(span(ha,-.2,.25))),1150,{s:.78,r:-.25+Math.sin(t*3)*.03},ganth);
};
