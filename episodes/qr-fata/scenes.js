/* Torn QR code episode. Drawing area: y 230-1290. Captions sit at y ~1410.
   The code on screen is a real QR code (version 2, level H) that says VIGYAAN. The torn corner and the stains stay
   inside what level H can repair: both were tested with two QR readers, so what the video shows is true. */

/* ----- the real code, and which codeword every square belongs to (0-F = data, G-l = extra, . = fixed marks) ----- */
const QRM=['1111111010111110001111111','1000001001101010001000001','1011101001111100001011101','1011101010101000101011101','1011101001100011101011101','1000001000011010101000001','1111111010101010101111111','0000000000110011100000000','0010111010100000110001001','1111100101001100010010011','0101111110110001101000110','1010010000110011100010000','1001001010010001001111011','0010110111000111000101000','1001011001011010010111011','0101100000101111011101010','1000011110111000111111100','0000000010111001100010000','1111111001000010101011010','1000001011010100100011001','1011101010110011111110101','1011101000000011101101010','1011101011111001001100101','1000001000100100010111011','1111111000110010111100101'];
const CWM=['.........VUUUJIII........','.........VVUUJJII........','.........VVUUJJII........','.........VVUTJJIH........','.........WVTTKJHH........','.........WWTTKKHH........','.........................','.........WWTTKKHH........','.........WWTSKKHG........','hgggdc.ccXWSSLKGGAAAA4433','hhggdd.ccXXSSLLGGBBAA4433','hhggdd.ccXXSSLLGGBBAA4433','hhgfdd.cbXXSRLLGFBB994433','-hffed.bbYXRRMLFFBB995522','--ffee.bbYYRRMMFFCC995522','--ffee.bbYYRRMMFFCC995522','--feee.baYYRQMMF.....5522','.........ZYQQNME.....6611','.........ZZQQNNE.....6611','.........ZZQQNNE.....6611','.........ZZQPNNE.....6611','.........aZPPONEECC887700','.........aaPPOOEECC887700','.........aaPPOODDDD887700','.........aaPOOODDDD887700'];
const CWA='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijkl', cwOf=(r,c)=>CWA.indexOf(CWM[r][c]), isDark=(r,c)=>QRM[r][c]==='1';
/* jagged tear across the bottom right corner, in squares */
const CHEER=[[26.9,13.2],[25,14.2],[23.6,16.0],[22.3,15.7],[20.6,18.2],[19.2,18.0],[17.4,20.5],[15.6,20.9],[14.6,23.2],[13.2,24.0],[12.6,26.9]];
const cheerY=x=>{ for(let i=0;i<CHEER.length-1;i++){ const a=CHEER[i], b=CHEER[i+1]; if(x<=a[0]&&x>=b[0]) return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]); } return 99; };
const gayab=(r,c)=>r+.5>cheerY(c+.5);                     // is this square in the torn-off corner?
const KHOYE=[]; for(let r=0;r<25;r++) for(let c=0;c<25;c++) if(gayab(r,c)) KHOYE.push([r,c]);
KHOYE.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1]));
/* four stains: 13 of the 44 codewords = 29.5 percent */
const DAAG=[[11.2,2.2,1.7,3],[20.5,12.2,2.5,8],[10.6,15.7,1.6,10],[1.7,14.5,1.9,13]];
const INK='#1B1828', KAAGAZ='#FFFDF6', TEAL='#0B7C79', TEALL='#A6E5DC', PEELA='#B8740A', PEELAL='#FFDF85', HARA='#2E9E5B', LAAL='#E23A2A', LAKDI='#A5673A', LAKDID='#7E4A27';

/* ----- small tools ----- */
const TAU=Math.PI*2, fr=v=>v-Math.floor(v);
const ov=(x,y,rx,ry,r=0)=>{ const p=new Path2D(); p.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),r,0,TAU); return p; };
const line=(p,lw=LW,color=C.ink,a=1)=>{ ctx.save(); ctx.globalAlpha*=a; ctx.lineCap=ctx.lineJoin='round'; ctx.lineWidth=lw; ctx.strokeStyle=color; ctx.stroke(p); ctx.restore(); };
const fillp=(p,color,a=1)=>{ ctx.save(); ctx.globalAlpha*=a; ctx.fillStyle=color; ctx.fill(p); ctx.restore(); };
const lin=(x0,y0,x1,y1,...cs)=>{ const g=ctx.createLinearGradient(x0,y0,x1,y1); cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c)); return g; };
const rad=(x,y,r,...cs)=>{ const g=ctx.createRadialGradient(x,y,0,x,y,r); cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c)); return g; };
/* soft shadow under a shape */
function chhaya(p,{dy=22,blur=34,a=.38,dx=0}={}){ ctx.save(); ctx.shadowColor=`rgba(20,12,24,${a})`; ctx.shadowBlur=blur; ctx.shadowOffsetX=dx; ctx.shadowOffsetY=dy; ctx.fillStyle='#000'; ctx.fill(p); ctx.restore(); }
function lehar(x,y,r,p,color=C.white,lw=16){ if(p<=0||p>=1)return; ctx.save(); ctx.globalAlpha*=1-p; ctx.strokeStyle=color; ctx.lineWidth=lw*(1-p*.6); ctx.stroke(circle(x,y,r*p)); ctx.restore(); }
function phoot(x,y,r0,p,n=11,color=C.mustard,len=50){ if(p<=0||p>=1)return; for(let i=0;i<n;i++){ const a=i*TAU/n+.3, d=r0+p*90; stroke([[x+Math.cos(a)*d,y+Math.sin(a)*d],[x+Math.cos(a)*(d+len),y+Math.sin(a)*(d+len)]],{lw:14,color,alpha:1-p}); } }
function sahi(x,y,r,s=1){ at(x,y,{s},()=>{ chhaya(circle(0,0,r),{dy:10,blur:18}); shape(circle(0,0,r),HARA,{off:0,lw:r*.12}); fillp(ov(-r*.2,-r*.42,r*.5,r*.26,-.4),C.white,.22); stroke([[-r*.46,r*.02],[-r*.12,r*.38],[r*.5,-r*.36]],{lw:r*.27,color:C.white}); }); }

/* ----- the QR card. 0,0 = centre, S = width of the code itself ----- */
const cardH=S=>S/2+S*.076;
function cheerPts(S){ const m=S/25; return CHEER.map(([x,y])=>[(x-12.5)*m,(y-12.5)*m]); }
function cardPath(S,part){ const h=cardH(S), q=cheerPts(S); if(part==='full') return rrect(-h,-h,2*h,2*h,S*.03);
  if(part==='torn') return path([[-h,-h],[h,-h],[h,q[0][1]],...q.slice(1,-1),[q[q.length-1][0],h],[-h,h]]);
  return path([[h,q[0][1]],...q.slice(1,-1),[q[q.length-1][0],h],[h,h]]); }
/* cell(r,c,dark) may return a colour, or null to leave the square out */
function squares(S,cell,only){ const m=S/25; for(let r=0;r<25;r++) for(let c=0;c<25;c++){ if(only&&!only(r,c)) continue; const d=isDark(r,c), k=cell?cell(r,c,d):(d?INK:null); if(!k) continue; ctx.fillStyle=k; ctx.fillRect((c-12.5)*m,(r-12.5)*m,m+.7,m+.7); } }
function qrcard(S,part='full',{cell=null,shadow=true,ink=9}={}){ const p=cardPath(S,part), h=cardH(S); if(shadow) chhaya(p); fillp(p,lin(-h,-h,h,h,'#FFFFFF',KAAGAZ,'#F1EADB')); ctx.save(); ctx.clip(p); squares(S,cell,part==='torn'?(r,c)=>true:part==='piece'?null:null);
  if(part!=='full'){ const q=cheerPts(S); stroke(q,{lw:S*.045,color:'#D9D0BE'}); stroke(q,{lw:S*.026,color:'#FFFFFF'}); } ctx.restore(); line(p,ink,C.ink); }
/* phone, 0,0 = centre. screen() draws inside, clipped */
function phone(w,h,screen,{body='#22283A'}={}){ const r=w*.13, b=rrect(-w/2,-h/2,w,h,r), i=w*.045, sc=rrect(-w/2+i,-h/2+i,w-2*i,h-2*i,r*.72); chhaya(b,{dy:26,blur:44,a:.45}); shape(rrect(w/2-6,-h*.22,14,h*.13,6),body,{off:0,lw:6}); shape(b,lin(-w/2,0,w/2,0,'#4A5470',body,'#151927'),{off:0,lw:10}); ctx.save(); ctx.clip(sc); screen(); fillp(path([[-w*.5,-h*.5],[w*.06,-h*.5],[-w*.42,h*.5],[-w*.5,h*.5]]),C.white,.07); ctx.restore(); line(sc,5,'#0C0F18'); fillp(circle(0,-h/2+i+w*.05,w*.026),'#0C0F18'); }
/* four corner marks of a camera view */
function koshthak(x,y,h,{len=.34,lw=12,color=C.mustard,r=0}={}){ at(x,y,{r},()=>{ for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) stroke([[a*h,b*h*(1-len)],[a*h,b*h],[a*h*(1-len),b*h]],{lw,color}); }); }
function lens(x,y,r){ at(x,y,{},()=>{ at(0,0,{r:.78},()=>{ chhaya(rrect(r,-18,r*1.05,36,16),{dy:14,blur:20}); shape(rrect(r*.98,-20,r*1.1,40,18),lin(0,-20,0,20,'#F6C65A','#B9780F'),{off:0,lw:9}); }); fillp(circle(0,0,r),'#BFEAF5',.35); line(circle(0,0,r),30,C.ink); line(circle(0,0,r),16,'#D8E3E8'); fillp(ov(-r*.38,-r*.42,r*.3,r*.14,-.7),C.white,.75); }); }
function garari(x,y,r,rot,fill,n=10){ at(x,y,{r:rot},()=>{ const q=[]; for(let i=0;i<n;i++){ const a=i*TAU/n, w=TAU/n; for(const [k,R] of [[-.27,1],[.02,1],[.2,.78],[.55,.78]]) q.push([Math.cos(a+k*w)*r*R,Math.sin(a+k*w)*r*R]); } const p=path(q); shape(p,fill,{off:0,lw:9}); fillp(circle(0,0,r*.5),C.white,.25); shape(circle(0,0,r*.26),'#2A2438',{off:0,lw:7}); }); }
function mez(y,a='#B87B48',b='#7C4726'){ ctx.fillStyle=lin(0,y,0,1920,a,b); ctx.fillRect(-20,y,1120,1940-y); for(let i=0;i<6;i++) stroke([[-20,y+110+i*140],[300,y+104+i*140],[720,y+118+i*140],[1100,y+108+i*140]],{lw:6,color:'#5F3318',alpha:.28}); ctx.fillStyle='#E0A874'; ctx.fillRect(-20,y,1120,20); stroke([[-20,y],[1100,y]],{lw:10}); }

/* ----- 1. the shop ----- */
/* glass jar with something in it. x = middle, y = base */
function martabaan(x,y,w,h,kind){ const b=rrect(x-w/2,y-h,w,h,w*.18); chhaya(b,{dy:12,blur:18,a:.3}); fillp(b,'#E9F6F4',.92); ctx.save(); ctx.clip(b); const col=[['#F08A3C','#F6C04A','#D9483B'],['#C98544','#E0A35E','#A9632E'],['#5FB06A','#F19AB0','#F4C84B']][kind];
  for(let r=0;r<5;r++) for(let c=0;c<4;c++){ const px=x-w/2+w*(.14+.24*c)+(r%2)*w*.1, py=y-w*.12-r*w*.2; if(py<y-h*.72) continue; kind===1?shape(rrect(px-w*.13,py-w*.08,w*.26,w*.16,w*.05),col[(r+c)%3],{lw:4,off:0}):shape(circle(px,py,w*.12),col[(r*2+c)%3],{lw:4,off:0}); }
  fillp(rrect(x-w*.38,y-h*.9,w*.13,h*.76,w*.06),C.white,.55); ctx.restore(); line(b,8); shape(rrect(x-w*.44,y-h-w*.2,w*.88,w*.26,w*.07),LAAL,{off:0,lw:8}); }
SCENES.dukaan=s=>{
  const t=s.T, fa=s.word('h1','फटा'), hai=s.word('h1','है'), ph=s.word('h1','फिर'), bh=s.word('h1','भुगतान'), ka=s.word('h1','कैसे');
  ctx.fillStyle=lin(0,0,0,1200,'#2F9A92','#1B6D6A'); ctx.fillRect(-20,-20,1120,1960); for(let i=0;i<9;i++) stroke([[-20,150+i*130],[1100,150+i*130]],{lw:4,color:'#14514F',alpha:.25});
  /* shelf with jars */ [[742,0],[892,1]].forEach(([x,k])=>martabaan(x,452,128,176,k)); martabaan(1030,452,118,150,2); ctx.fillStyle='#8A5230'; ctx.fillRect(650,452,450,30); stroke([[650,452],[1100,452]],{lw:8}); stroke([[650,482],[1100,482]],{lw:8});
  mez(1130);
  /* board with the QR sticker */ const inn=ease.back(span(s.t,-.25,.2)), jolt=fa>-.05&&fa<.4?Math.sin(fa*60)*6*(1-fa/.4):0; at(362+jolt,1130,{s:lerp(.9,1,inn),r:Math.sin(t*1.8)*.006},()=>{ fillp(ov(0,16,300,26),'#3A1D0C',.4); shape(rrect(-150,-64,300,72,18),'#7C4726',{off:0,lw:10}); const b=rrect(-282,-800,564,752,36); chhaya(b); shape(b,lin(-282,-800,282,-48,'#FFC84A','#F0A21E'),{off:0,lw:11}); text('यहाँ स्कैन कीजिए',0,-728,66); 
    at(0,-370,{},()=>{ const S=400, h=cardH(S); fillp(rrect(-h,-h,2*h,2*h,12),'#C98412',.55); qrcard(S,'torn'); 
      /* the loose corner flaps, then comes off */ if(fa<1.3){ const fl=clamp(fa+.02,0,9), hang=fa<0?.05+.05*Math.sin(t*9):0; at(lerp(0,150,fl/1.1)+Math.sin(fl*7)*46*Math.min(1,fl*3),fl*fl*620,{r:hang*.4+Math.sin(fl*6)*.32*Math.min(1,fl*4)},()=>qrcard(S,'piece',{ink:8})); } if(fa>0&&fa<.7) for(let i=0;i<12;i++){ const a=rnd(i,4)*TAU, v=180+280*rnd(i,5); at(90+Math.cos(a)*v*fa,90+Math.sin(a)*v*fa+500*fa*fa,{r:fa*8+i,a:1-fa/.7},()=>{ ctx.fillStyle=i%3?KAAGAZ:INK; ctx.fillRect(-9,-9,18,18); }); }
      /* reading beam sweeps over the code */ const sc=span(hai,.35,.95); if(sc>0&&bh<0){ const y=lerp(-h,h,fr(sc*1.6)); ctx.save(); ctx.fillStyle=lin(0,y-70,0,y,'rgba(255,60,40,0)','rgba(255,60,40,.42)'); ctx.fillRect(-h,y-70,2*h,70); ctx.restore(); stroke([[-h,y],[h,y]],{lw:9,color:LAAL}); } }); });
  /* phone comes in, reads, turns green */ const pin=ease.back(span(hai,-.1,.4)); if(hai>-.1){ const ok=span(bh,-.02,.2), px=lerp(1330,838,pin), py=836+Math.sin(t*2.6)*7; if(pin>.8&&bh<.05){ fillp(path([[px-130,py-190],[600,470],[600,960],[px-130,py+60]]),'#FFE9A8',.2); }
    at(px,py,{r:-.05+.02*Math.sin(t*2)},()=>phone(316,612,()=>{ ctx.fillStyle='#122234'; ctx.fillRect(-200,-320,400,640); at(0,-60,{},()=>qrcard(178,'torn',{shadow:false,ink:5})); koshthak(0,-60,122,{color:C.white,lw:10}); if(ok<=0){ const y=-60-110+220*(.5+.5*Math.sin(t*9)); stroke([[-112,y],[112,y]],{lw:8,color:LAAL}); }
      if(ok>0){ fillp(circle(0,0,520*ease.out(ok)),lin(0,-300,0,300,'#46BE76','#1F8248')); } if(bh>0) at(0,-60,{s:pop(bh,.02)},()=>{ fillp(circle(0,0,104),C.white); stroke([[-48,4],[-12,42],[54,-38]],{lw:28,color:HARA}); }); if(bh>.1){ text('भुगतान',0,118,70,{color:C.white,alpha:span(bh,.1,.25)}); text('हो गया',0,196,70,{color:C.white,alpha:span(bh,.1,.25)}); } })); lehar(px,py-60,420,span(bh,.02,.7),C.white,20); }
  if(ka>-.06) at(846,366,{r:.08+.05*Math.sin(t*5)},()=>text('?',0,0,360*pop(ka,-.06),{color:LAAL,outline:C.white,olw:.12}));
};

/* ----- 2. black is one, white is zero ----- */
SCENES.khaane=s=>{
  const t=s.T, ka=s.word('k1','काला'), ek=s.word('k1','एक'), sf=s.word('k1','सफ़ेद'), sh=s.word('k1','शून्य'); bg('#3557B0'); rays(540,740,C.white,{alpha:.1,rot:t*.05});
  const zi=ease.io(span(s.t,-.08,.5)), zo=ease.io(span(sh,.14,.72)), m=lerp(lerp(30,168,zi),31,zo)*(1+.012*Math.sin(t*2)), f=zi*(1-zo), fx=lerp(12.5,12.4,f)+Math.sin(t*.9)*.12*f, fy=lerp(12.5,10.6,f)+Math.cos(t*.8)*.1*f, X=c=>540+(c-fx)*m, Y=r=>740+(r-fy)*m;
  const q=m*1.9, bp=rrect(X(0)-q,Y(0)-q,25*m+2*q,25*m+2*q,m*.7); chhaya(bp,{blur:50}); fillp(bp,KAAGAZ); line(bp,10);
  const blk=ka>-.05&&sf<-.05?span(ka,-.05,.12):0, wht=sf>-.05&&sh<.12?span(sf,-.05,.12):0;
  for(let r=0;r<25;r++) for(let c=0;c<25;c++){ const x=X(c), y=Y(r); if(x>1090||y>1930||x+m<-10||y+m<-10) continue; const d=isDark(r,c), dist=Math.hypot(c-12,r-10), on=d?ek-dist*.035:sh-dist*.03, k=pop(on,-.06,.3);
    ctx.fillStyle=d?(f>.4?lin(x,y,x+m,y+m,'#35304A',INK):INK):(f>.4?lin(x,y,x+m,y+m,'#FFFFFF','#F3EBDA'):'#FFFDF6'); ctx.fillRect(x,y,m+.8,m+.8);
    if(d&&wht>0){ ctx.fillStyle=`rgba(90,92,130,${.5*wht})`; ctx.fillRect(x,y,m+.8,m+.8); } if(!d&&blk>0){ ctx.fillStyle=`rgba(80,84,120,${.52*blk})`; ctx.fillRect(x,y,m+.8,m+.8); }
    if(f>.25){ ctx.strokeStyle=`rgba(60,55,85,${.55*f})`; ctx.lineWidth=4; ctx.strokeRect(x,y,m,m); }
    if((d&&blk>0)||(!d&&wht>0)){ const g=d?blk:wht, w=6+4*Math.sin(t*9); ctx.strokeStyle=d?C.mustard:TEAL; ctx.globalAlpha=g; ctx.lineWidth=w; ctx.strokeRect(x+9,y+9,m-18,m-18); ctx.globalAlpha=1; }
    if(k>0) text(d?'1':'0',x+m/2,y+m*.54,m*.74*k,{color:d?'#FFC63D':'#0B7C79'}); }
  if(f>.3){ ctx.save(); ctx.globalAlpha=f; ctx.fillStyle=lin(0,1210,0,1400,'rgba(24,30,72,0)','rgba(24,30,72,.88)'); ctx.fillRect(-20,1210,1120,740); ctx.restore(); }
  if(ek>-.08) at(290,330,{r:-.04,s:pop(ek,-.08)},()=>tag('काला = 1',0,0,104,{fill:INK,color:'#FFC63D'})); if(sh>-.08) at(786,330,{r:.04,s:pop(sh,-.08)},()=>tag('सफ़ेद = 0',0,0,104,{fill:C.white,color:TEAL}));
};

/* ----- 3. real data and extra data live side by side ----- */
SCENES.atirikt=s=>{
  const t=s.T, ra=s.word('a1','राज़'), as=s.word('a1','असली'), sa=s.word('a1','साथ'), at2=s.word('a1','अतिरिक्त'), an=s.word('a1','अंक'), ch=s.word('a1','छपे'); ctx.fillStyle=rad(540,740,1300,'#E8604A','#A92C33'); ctx.fillRect(-20,-20,1120,1960); dots(C.white,{alpha:.12,dx:s.t*22,dy:s.t*16});
  const S=664, m=S/25, fl=ease.io(span(s.t,-.1,.35)), sep=ease.io(span(ch,-.25,.3))*(1+.04*Math.sin(t*5)), cy=752, wob=Math.sin(t*1.7)*.012; ctx.save(); ctx.translate(540,cy); ctx.rotate(wob); ctx.scale(Math.max(.02,Math.abs(Math.cos((1-fl)*Math.PI*.5))),1);
  const fade=1-.62*span(ch,-.25,.2), p=cardPath(S,'full'); chhaya(p); fillp(p,lin(-300,-300,300,300,'#FFFFFF',KAAGAZ,'#F1EADB')); line(p,10);
  const mix=(k,a,b)=>k>=1?b:k<=0?a:b;
  for(let r=0;r<25;r++) for(let c=0;c<25;c++){ const i=cwOf(r,c), d=isDark(r,c), x=(c-12.5)*m, y=(r-12.5)*m; if(i<0){ if(d){ const g=(1-fade)/.62, z=(a,b)=>Math.round(lerp(a,b,g)); ctx.fillStyle=`rgb(${z(27,168)},${z(24,166)},${z(40,172)})`; ctx.fillRect(x,y,m+.7,m+.7); } continue; }
    const data=i<16, w=data?as-.02-i*.032:at2-.02-(i-16)*.021, k=span(w,0,.16), dx=(data?1:-1)*32*sep, dy=(data?1:-1)*12*sep, b=k>0&&k<1?1+.5*Math.sin(k*Math.PI):1; if(!d&&k<=0) continue;
    ctx.fillStyle=k>0?(data?(d?TEAL:TEALL):(d?PEELA:PEELAL)):INK; const e=m*(b-1)/2; if(sep>.05){ ctx.save(); ctx.globalAlpha=.25*sep; ctx.fillStyle='#000'; ctx.fillRect(x+dx+7,y+dy+10,m,m); ctx.restore(); ctx.fillStyle=data?(d?TEAL:TEALL):(d?PEELA:PEELAL); } ctx.fillRect(x+dx-e,y+dy-e,m*b+.7,m*b+.7); }
  ctx.restore();
  /* a lens looks for the secret first */ if(as<.1){ const u=span(ra,-.1,.95), a=1-span(as,-.1,.1); at(0,0,{a},()=>lens(lerp(260,800,ease.io(u)),lerp(1010,560,ease.io(u))+Math.sin(u*9)*40,112)); }
  if(as>-.06){ tag('असली जानकारी',700,1222,88,{fill:TEALL,s:pop(as,-.06),r:.02}); arrow(850,1150,846,1040,span(as,.12,.34),{color:INK,lw:18}); }
  if(at2>-.06){ tag('अतिरिक्त अंक',372,300,96,{fill:PEELAL,s:pop(at2,-.06)*(1+.05*Math.sin(clamp(an/.35)*Math.PI)),r:-.03}); arrow(478,380,500,490,span(at2,.12,.34),{color:INK,lw:18}); }
};

/* ----- 4. the same trick with three numbers ----- */
function pencil(x,y,r){ at(x,y,{r},()=>{ chhaya(rrect(8,-62,300,40,8),{dy:30,blur:22,a:.35}); shape(path([[0,0],[62,-24],[62,24]]),'#F3CF9C',{off:0,lw:8}); fillp(path([[0,0],[22,-9],[22,9]]),INK); shape(rrect(60,-24,240,48,6),lin(0,-24,0,24,'#F5695A','#C22F2A'),{off:0,lw:8}); shape(rrect(300,-24,46,48,10),'#F4A9B4',{off:0,lw:8}); }); }
SCENES.jod=s=>{
  const t=s.T, kg=s.word('m1','काग़ज़'), n3=s.word('m1','तीन'), au=s.word('m1','और'), n5=s.word('m1','पाँच'), jo=s.word('m1','जोड़'), n8=s.word('m1','आठ'), p2=s.word('m2','पाँच'), ft=s.word('m2','फट'), to=s.word('m2','तो'), bi=s.word('m2','भी'), ap=s.word('m2','आप'), us=s.word('m2','उसे'), ni=s.word('m2','निकाल'), le=s.word('m2','लेंगे');
  ctx.fillStyle=lin(0,0,1080,1920,'#4FA06B','#256B49'); ctx.fillRect(-20,-20,1120,1960); for(let i=0;i<7;i++) for(let j=0;j<13;j++) if((i+j)%2) fillp(rrect(i*160-20,j*160-60,160,160,2),'#1D5C3D',.13);
  const inn=ease.back(span(s.t,-.15,.3)), cx=540, cy=lerp(740,610,ease.io(span(p2,.35,.95))), W2=462, H2=232, tug=ft<0&&p2>0?Math.sin(t*38)*5*span(p2,.1,.8):0, gone=ft-(-.06);
  const jl=[[-118,-H2],[-100,-H2*.7],[-124,-H2*.42],[-102,-H2*.1],[-126,H2*.22],[-104,H2*.5],[-122,H2*.76],[-106,H2]], jr=jl.map(([x,y],i)=>[-x+(i%2?10:-6),y]);
  const paper=(clipP,shadow=true)=>{ const full=rrect(-W2,-H2,W2*2,H2*2,16); ctx.save(); if(clipP){ if(shadow) chhaya(clipP); ctx.clip(clipP); } else chhaya(full); fillp(full,lin(-W2,-H2,W2,H2,'#FFFFFF','#FFFBEE','#EFE6D0')); for(let i=1;i<6;i++) stroke([[-W2,-H2+i*78],[W2,-H2+i*78]],{lw:4,color:'#9CC4E0',alpha:.7}); stroke([[-W2+44,-H2],[-W2+44,H2]],{lw:5,color:'#E88A8A',alpha:.7});
    const wr=(str,x,k,col,sz=336)=>{ if(k<=0)return; ctx.save(); ctx.beginPath(); ctx.rect(x-140,-190,280,380*clamp(k)); ctx.clip(); text(str,x,18,sz,{color:col}); ctx.restore(); }; wr('3',-322,span(n3,-.12,.26),TEAL); wr('+',-180,span(au,.02,.14),INK,190); wr('5',0,span(n5,-.1,.28),LAAL); wr('=',184,span(jo,-.05,.1),INK,190); wr('8',330,span(n8,-.14,.24),'#7A3FA8'); ctx.restore(); };
  at(cx,cy+lerp(-900,0,inn),{r:lerp(-.5,-.025,inn)+Math.sin(t*1.5)*.008,s:1+.03*Math.sin(clamp(kg/.35)*Math.PI)},()=>{ if(gone<0) paper(null); else { paper(path([[-W2,-H2],...jl,[-W2,H2]])); paper(path([[W2,-H2],...jr,[W2,H2]])); }
    /* the hole */ const back=span(le,-.12,.12); if(gone>0){ const hole=path([...jl,...jr.slice().reverse()]); if(back<1){ ctx.save(); ctx.setLineDash([26,20]); ctx.lineDashOffset=-t*60; line(rrect(-84,-H2+34,168,2*H2-68,20),9,C.white,.85*span(gone,.1,.4)); ctx.restore(); text('?',0,18,260*pop(gone,.3)*(1-back),{color:C.white,alpha:.95}); }
      if(back>0) at(0,lerp(420,0,ease.out(back)),{s:lerp(.6,1,ease.back(back))},()=>{ paper(hole); line(hole,7,C.mustard); }); }
    [jl,jr].forEach(q=>{ if(gone>0){ stroke(q,{lw:12,color:'#CFC5AF'}); stroke(q,{lw:6,color:C.white}); } });
    /* the piece with 5 is ripped away */ if(p2>0&&gone<0) line(rrect(-108,-H2+10,216,2*H2-20,26),12,LAAL,.5+.5*Math.sin(t*14)); if(gone>0&&gone<1.1) at(gone*330+tug,-60*Math.sin(Math.min(1,gone*3)*Math.PI)+gone*gone*1500,{r:gone*2.2},()=>paper(path([...jl,...jr.slice().reverse()]))); });
  /* pencil */ const wt=[[n3,-322],[n5,0],[n8,330]], act=wt.filter(([k])=>k>-.3).pop()||wt[0], k=act[0], down=span(k,-.12,.26), off=n8>.45?ease.in(span(n8,.45,.8)):0, px=cx+(k<-.3?-322:lerp((wt[wt.indexOf(act)-1]||[0,-322])[1],act[1],ease.io(span(k,-.3,-.12))))+Math.sin(down*Math.PI*3)*52, py=cy-150+down*300; if(s.t>.35&&off<1) pencil(lerp(1400,px,ease.out(span(s.t,.35,.85)))+off*700,py-(k<-.12||down>=1?34:0)-off*200,-.72+Math.sin(t*3)*.03);
  if(jo>-.05) tag('जोड़',868,cy-300,104,{fill:C.mustard,s:pop(jo,-.05),r:.04}); if(jo>.05&&p2<0) arrow(868,cy-218,868,cy-140,span(jo,.1,.3)*0,{color:C.white,lw:20});
  if(gone>0) phoot(cx,cy,110,span(gone,0,.45),13,C.white,60);
  /* 8 - 3 = 5 */ [['8',to,'#7A3FA8'],['−',bi,INK],['3',ap,TEAL],['=',us,INK],['5',ni,LAAL]].forEach(([q,k2,col],i)=>{ const x=540+(i-2)*178; at(x,1090,{s:pop(k2,-.05),r:(i%2?-1:1)*.03},()=>{ const b=rrect(-78,-100,156,200,28); chhaya(b,{dy:14,blur:20}); shape(b,i===4?'#FFE08A':KAAGAZ,{off:0,lw:9}); text(q,0,14,170,{color:col}); }); }); if(le>-.1){ lehar(896,1090,260,span(le,-.1,.6),C.mustard,20); sahi(952,cy+206,84,pop(le,.12)); }
};

/* ----- 5. the phone works out the missing corner ----- */
const ANK=['#32','#61','133','94','71','49','112','236','17'].map(x=>x.replace('#',''));
SCENES.marammat=s=>{
  const t=s.T, ih=s.word('r1','इसी'), kt=s.word('r1','कठिन'), ga=s.word('r1','गणित'), kh=s.word('r1','खोया'), hi=s.word('r1','हिस्सा'), ba=s.word('r1','बना'), ha=s.word('r1','है'); ctx.fillStyle=rad(540,700,1250,'#7E4BB8','#3B1F6E'); ctx.fillRect(-20,-20,1120,1960); rays(540,620,C.white,{alpha:.08,rot:t*.06});
  /* signs float up on both sides */ ['+','−','×','÷','=','x²','%','√'].forEach((q,i)=>{ const st=kt+.1-i*.07; if(st>0){ const p=fr(st*.33+i*.13), side=i%2?1:-1, x=540+side*(408+30*Math.sin(t*1.5+i)), y=1240-p*1000; text(q,x,y,104,{color:i%3?C.white:C.mustard,alpha:Math.min(1,st*4)*Math.min(1,p*6,(1-p)*6)}); } });
  const up=ease.back(span(s.t,-.12,.35)), PY=764, done=span(ha,-.12,.12); at(540,lerp(1900,PY,up),{},()=>phone(660,1056,()=>{ ctx.fillStyle=lin(0,-530,0,530,'#1C3550','#0E1C30'); ctx.fillRect(-340,-540,680,1080);
    const S=470, m=S/25, qy=-172, gx=0, gy=236; at(0,qy,{},()=>{ qrcard(S,done>=1?'full':'torn',{shadow:false,ink:7});
      /* squares come back one after another */ const N=KHOYE.length, k0=kh+.02, k1=2.02; KHOYE.forEach(([r,c],i)=>{ const st=k0-i/N*k1; if(st<=0||done>=1) return; const d=isDark(r,c), b=pop(st,0,.26), x=(c-12)*m, y=(r-12)*m; ctx.fillStyle=st<.34?(d?TEAL:TEALL):(d?INK:'#FFFDF6'); ctx.fillRect(x-m*b/2,y-m*b/2,m*b+.6,m*b+.6); });
      if(kh<.2){ const a=.45+.55*Math.sin(t*10); const q=cheerPts(S); ctx.save(); ctx.setLineDash([20,14]); ctx.lineDashOffset=-t*50; line(path([...q.slice(1,-1),[cardH(S),cardH(S)]]),8,LAAL,a*(1-span(kh,0,.2))); ctx.restore(); at(152,158,{s:pop(ih,-.1)*(1-span(kh,-.1,.15))},()=>text('?',0,0,170,{color:LAAL,outline:C.white,olw:.12})); }
      if(done>0){ ctx.save(); ctx.globalAlpha=.75*(1-span(ha,.05,.5)); fillp(cardPath(S,'full'),C.white); ctx.restore(); } });
    /* the working: extra numbers go in, missing numbers come out */ const g=pop(kt,-.12); if(done<1) at(gx,gy,{s:g*(1-.0*done)},()=>{ garari(-92,18,96,t*2.2,'#F0A92E',11); garari(66,-34,74,-t*2.2*11/9+.2,'#48BFB4',9); garari(146,74,54,t*2.2*11/7,'#EE6A55',7); });
    if(ga>-.1&&done<1) for(let i=0;i<9;i++){ const st=ga+.1-i*.27; if(st<=0||st>.8) continue; const u=ease.io(st/.8), x=lerp(-150+((i*3)%5)*26,-92,u)-70*Math.sin(u*Math.PI), y=lerp(qy+40+((i*2)%4)*40,gy,u); at(x,y,{s:1-.55*u},()=>{ shape(rrect(-52,-36,104,72,14),PEELAL,{off:0,lw:7}); text(ANK[i],0,6,56,{color:'#6B4100'}); }); }
    if(kh>-.35&&done<1) for(let i=0;i<9;i++){ const st=kh+.35-i*.26; if(st<=0||st>.62) continue; const u=ease.io(st/.62), x=lerp(110,150,u)+86*Math.sin(u*Math.PI), y=lerp(gy-20,qy+170,u); at(x,y,{s:.5+.5*Math.sin(u*Math.PI)},()=>{ shape(rrect(-40,-36,80,72,14),TEALL,{off:0,lw:7}); text(isDark(i,9+i%7)?'1':'0',0,6,58,{color:'#084F4D'}); }); }
    if(done>0) sahi(0,gy,116,pop(ha,-.08)); }));
  if(ha>-.05) lehar(540,PY-172,560,span(ha,-.05,.6),C.mustard,22); if(kt>-.05&&kh<-.1) tag('कठिन गणित',540,1200,80,{fill:C.mustard,s:pop(kt,-.05)*(1-span(kh,-.25,-.1)),r:-.02}); if(hi>-.05) { if(ha<-.05) tag('खोया हिस्सा',540,1200,80,{fill:TEALL,s:pop(hi,-.05),r:.02}); else tag('पूरा कोड',540,1200,92,{fill:C.mustard,s:pop(ha,-.05),r:-.02}); }
};

/* ----- 6. how much can be lost ----- */
function dhabba(x,y,r,k,seed,kind){ if(k<=0)return; const n=26, q=[]; for(let i=0;i<n;i++){ const a=i*TAU/n, R=r*k*(.93+.09*Math.sin(a*3+seed)+.05*Math.sin(a*7+seed*2)); q.push([x+Math.cos(a)*R,y+Math.sin(a)*R]); } const p=new Path2D(); q.forEach((v,i)=>{ const w=q[(i+1)%n], mx=(v[0]+w[0])/2, my=(v[1]+w[1])/2; i?p.quadraticCurveTo(v[0],v[1],mx,my):p.moveTo(mx,my); }); p.closePath();
  const [c1,c2,c3]={chai:['#A8692F','#955722','#6F3A12'],syaahi:['#2E4C9E','#263F8A','#182860'],mitti:['#7D5C3E','#6C4D31','#4B321C']}[kind]; fillp(p,rad(x,y,r*1.05,c1,c1,c2)); ctx.save(); ctx.clip(p); line(p,r*.2,c3,.55); ctx.restore(); for(let i=0;i<7;i++){ const a=i*TAU/7+seed*2, d=r*(1.12+.16*rnd(i,seed+3))*k; fillp(circle(x+Math.cos(a)*d,y+Math.sin(a)*d,2.5+4*rnd(i,seed+5)),c2); } }
SCENES.seema=s=>{
  const t=s.T, ma=s.word('s1','मज़बूत'), kr=s.word('s1','क़रीब'), ti=s.word('s1','तीस'), pr=s.word('s1','प्रतिशत'), ja=s.word('s1','जानकारी'), mi=s.word('s1','मिट'), ta=s.word('s1','तब'), pa=s.word('s1','पढ़ा'); ctx.fillStyle=lin(0,0,0,1920,'#F7D794','#E7A95B'); ctx.fillRect(-20,-20,1120,1960); rays(540,680,C.white,{alpha:.3,rot:-t*.05});
  const S=560, m=S/25, cy=668, hits=[ti,pr,ja,mi], inn=ease.back(span(s.t,-.15,.3)), jolt=hits.reduce((a,k)=>a+(k>0&&k<.25?Math.sin(k*70)*9*(1-k/.25):0),0);
  at(540+jolt,cy,{s:inn,r:.012*Math.sin(t*1.6)},()=>{ qrcard(S,'full'); const kinds=['chai','syaahi','mitti','chai']; DAAG.forEach(([x,y,r],i)=>{ const k=hits[i], X=(x-12.5)*m, Yy=(y-12.5)*m; if(k>-.22&&k<0){ const u=span(k,-.22,0); fillp(ov(X,Yy,r*m*.5*u,r*m*.5*u),'#000',.25); fillp(circle(X,Yy-420*(1-u*u),r*m*.42),['#8C4F20','#1C2F7C','#5E4127','#8C4F20'][i]); } if(k>0){ dhabba(X,Yy,r*m*.96,ease.out(span(k,0,.16)),i*1.7,kinds[i]); for(let j=0;j<8;j++){ const a=j*TAU/8+i, v=r*m*(1+k*5.5); if(k<.4) fillp(circle(X+Math.cos(a)*v,Yy+Math.sin(a)*v,9*(1-k/.4)),['#8C4F20','#1C2F7C','#5E4127','#8C4F20'][i]); } } });
    /* reading line, then tick */ const u=span(ta,0,.62), h=cardH(S); if(u>0&&u<1){ const y=lerp(-h,h,u); ctx.fillStyle=lin(0,y-150,0,y,'rgba(46,170,95,0)','rgba(46,170,95,.45)'); ctx.fillRect(-h,Math.max(-h,y-150),2*h,Math.min(150,y+h)); stroke([[-h,y],[h,y]],{lw:12,color:HARA}); } });
  if(ta>-.2) koshthak(540,cy,lerp(500,362,ease.out(span(ta,-.2,.1))),{lw:18,color:pa>0?HARA:C.white,len:.22});
  if(ma>-.06) tag('सबसे मज़बूत कोड',540,292,84,{fill:HARA,color:C.white,s:pop(ma,-.06),r:-.02}); if(ma>0&&ti<-.25){ const u=fr(ma*1.1); lehar(540,cy,460,u,HARA,18); }
  /* the meter */ if(kr>-.35){ const done=hits.reduce((a,k,i)=>{ const v=DAAG[i][3]/44*100, b=i?DAAG[i-1][3]/44*100:0; return k>0?b+(v-b)*ease.out(span(k,0,.2)):a; },0); at(540,1096,{s:pop(kr,-.35)},()=>{ const w=880, h=84, b=rrect(-w/2,-h/2,w,h,24); chhaya(b,{dy:12,blur:20}); fillp(b,'#FFF9EC'); ctx.save(); ctx.clip(b); ctx.fillStyle=lin(-w/2,0,-w/2+w*.3,0,'#F0705C',LAAL); ctx.fillRect(-w/2,-h/2,w*done/100,h); for(let i=0;i<4;i++) fillp(path([[-w/2+fr(t*.6+i/4)*w*done/100,-h/2],[-w/2+fr(t*.6+i/4)*w*done/100+22,-h/2],[-w/2+fr(t*.6+i/4)*w*done/100-8,h/2],[-w/2+fr(t*.6+i/4)*w*done/100-30,h/2]]),C.white,.22); ctx.restore(); line(b,10); for(let i=1;i<10;i++) stroke([[-w/2+i*w/10,h/2-24],[-w/2+i*w/10,h/2-6]],{lw:6,alpha:.55}); if(done>1){ const x=-w/2+w*done/100; stroke([[x,-h/2-6],[x,h/2+6]],{lw:9}); } text((mi>0?'क़रीब ':'')+Math.round(done)+'%',146,8,mi>0?92:84,{color:LAAL,outline:'#FFF9EC',olw:.14}); }); if(mi>-.02) tag('मिटी हुई जानकारी',540,1212,72,{fill:LAAL,color:C.white,s:pop(mi,-.02)}); }
  if(pa>-.08){ sahi(836,950,108,pop(pa,-.08)); lehar(836,950,360,span(pa,0,.7),HARA,22); }
};

/* ----- 7. guard the three corner squares ----- */
const KONE=[[3.5,3.5],[21.5,3.5],[3.5,21.5]];
SCENES.kone=s=>{
  const t=s.T, te=s.word('n1','तीन'), ko=s.word('n1','कोनों'), bd=s.word('n1','बड़े'), bc=s.word('n1','बचाकर'), rk=s.word('n1','रखिए'), ph=s.word('n1','फ़ोन'), inh=s.word('n1','इन्हीं'), kd=s.word('n1','कोड'), dh=s.word('n1','ढूँढता'); ctx.fillStyle=rad(540,720,1250,'#27B2B4','#0C6470'); ctx.fillRect(-20,-20,1120,1960); dots(C.white,{alpha:.13,dx:-s.t*24,dy:s.t*18});
  const S=lerp(620,500,ease.io(span(ph,-.35,.05))), m=S/25, tilt=.62*ease.io(span(ph,-.45,.0))*(1-ease.back(span(dh,-.12,.3))), cy=724, hits=[te,ko,bd], gd=span(ph,-.4,-.15);
  const drawCode=()=>{ at(540,cy,{r:tilt+Math.sin(t*1.7)*.012,s:pop(s.t+.3,0)},()=>{ const lost=(r,c)=>(r<7&&c<7)||(r<7&&c>17)||(r>17&&c<7); qrcard(S,'full',{cell:(r,c,d)=>d?(lost(r,c)?null:(te>0?'#5A566C':INK)):null}); KONE.forEach(([x,y],i)=>{ const X=(x-12.5)*m, Y=(y-12.5)*m, k=hits[i], b=1+.22*Math.sin(clamp(k/.4)*Math.PI), col=k>0?LAAL:INK; at(X,Y,{s:b},()=>{ ctx.fillStyle=col; ctx.fillRect(-3.5*m,-3.5*m,7*m,7*m); ctx.fillStyle=KAAGAZ; ctx.fillRect(-2.5*m,-2.5*m,5*m,5*m); ctx.fillStyle=col; ctx.fillRect(-1.5*m,-1.5*m,3*m,3*m); }); lehar(X,Y,190,span(k,0,.6),LAAL,20);
      /* a glass guard drops on each corner */ const g=pop(bc,-.08+i*.13)*(1-gd); if(g>0) at(X,Y,{s:g},()=>{ const p=rrect(-4.5*m,-4.5*m,9*m,9*m,m*1.3); fillp(p,'#DFF6FF',.34); line(p,20,C.ink); line(p,11,C.mustard); fillp(path([[-3.6*m,-1*m],[-1*m,-3.6*m],[.2*m,-3.6*m],[-3.6*m,.2*m]]),C.white,.55); at(3.4*m,3.4*m,{s:m/24},()=>{ const sh=new Path2D(); sh.moveTo(0,-46); sh.quadraticCurveTo(24,-32,42,-32); sh.quadraticCurveTo(44,20,0,48); sh.quadraticCurveTo(-44,20,-42,-32); sh.quadraticCurveTo(-24,-32,0,-46); sh.closePath(); shape(sh,HARA,{off:0,lw:8}); stroke([[-16,2],[-4,15],[18,-13]],{lw:10,color:C.white}); }); }); });
      /* lines join the three squares */ const j=span(inh,-.05,.4); if(j>0){ const P=KONE.map(([x,y])=>[(x-12.5)*m,(y-12.5)*m]); [[0,1],[0,2]].forEach(([a,b])=>{ const q=[P[a],[lerp(P[a][0],P[b][0],j),lerp(P[a][1],P[b][1],j)]]; stroke(q,{lw:26}); stroke(q,{lw:14,color:C.mustard}); }); P.forEach(([x,y],i)=>{ const z=lerp(1.7,1,ease.out(span(inh,-.1+i*.08,.12+i*.08))); if(inh>-.1+i*.08) koshthak(x,y,4.6*m*z,{lw:13,color:dh>0?'#54E08C':C.mustard,len:.5}); }); } }); };
  if(ph<-.35) drawCode(); else { const u=ease.out(span(ph,-.35,.05)); /* the phone's own view */ ctx.save(); at(540,lerp(2000,762,u),{r:-.015+.01*Math.sin(t*2)},()=>phone(820,1064,()=>{ ctx.fillStyle=lin(0,-530,0,530,'#C9A27A','#8E623C'); ctx.fillRect(-420,-540,840,1080); for(let i=0;i<7;i++) stroke([[-420,-460+i*160],[420,-448+i*160]],{lw:5,color:'#6B4426',alpha:.35}); ctx.save(); ctx.translate(-540,-762); drawCode(); ctx.restore(); if(dh<0&&inh>-.4){ const y=-420+840*fr(t*1.1); ctx.fillStyle=lin(0,y-90,0,y,'rgba(255,220,120,0)','rgba(255,220,120,.4)'); ctx.fillRect(-420,y-90,840,90); } })); ctx.restore(); }
  if(te>-.05&&bc<0){ const n=1+(ko>0)+(bd>0); at(540,1206,{s:pop(te,-.05)*(1-span(bc,-.2,-.02))},()=>[0,1,2].forEach(i=>at((i-1)*150,0,{s:i<n?pop(hits[i],-.05):0},()=>{ shape(circle(0,0,62),LAAL,{off:0,lw:9}); text(String(i+1),0,8,92,{color:C.white}); }))); }
  if(bc>-.06&&ph<-.3) tag('इन्हें बचाइए',540,1212,104,{fill:C.mustard,s:pop(bc,-.06)*(1-span(ph,-.5,-.3)),r:-.02}); if(dh>.05) tag('मिल गया',540,1196,104,{fill:HARA,color:C.white,s:pop(dh,.05),r:-.02});
};

/* ----- 8. the code carries its own repair kit ----- */
function paana(x,y,r,s=1){ at(x,y,{r,s},()=>{ const p=new Path2D(); p.moveTo(-20,170); p.lineTo(-20,-60); p.bezierCurveTo(-70,-90,-70,-150,-34,-176); p.lineTo(-34,-112); p.lineTo(0,-94); p.lineTo(34,-112); p.lineTo(34,-176); p.bezierCurveTo(70,-150,70,-90,20,-60); p.lineTo(20,170); p.closePath(); shape(p,lin(-40,0,40,0,'#F2F6F8','#A7B7BF'),{off:0,lw:9}); }); }
SCENES.end=s=>{
  const t=s.T, ap=s.word('e1','अपनी'), mr=s.word('e1','मरम्मत'), sm=s.word('e1','सामान'), st=s.word('e1','साथ'), lk=s.word('e1','लेकर'), cl=s.word('e1','चलता'), roll=Math.max(0,cl+.05), GY=1236; ctx.fillStyle=lin(0,0,0,1300,'#1E2B63','#3C4E9E'); ctx.fillRect(-20,-20,1120,1960); rays(540,640,C.mustard,{alpha:.12,rot:t*.06}); for(let i=0;i<26;i++) fillp(circle(fr(rnd(i,1)-roll*.05+9)*1080,40+rnd(i,2)*1000,3+4*rnd(i,3)),C.white,.35+.35*Math.sin(t*3+i));
  ctx.fillStyle=lin(0,GY,0,1920,'#2C2350','#17122E'); ctx.fillRect(-20,GY,1120,700); stroke([[-20,GY],[1100,GY]],{lw:10}); for(let i=0;i<8;i++){ const x=((i*180-roll*420)%1440+1440)%1440-180; stroke([[x,GY+64],[x+90,GY+64]],{lw:14,color:C.mustard,alpha:.8}); }
  const inn=ease.back(span(s.t,-.15,.3)), hop=roll>0?-Math.abs(Math.sin(roll*9))*10:0, lid=ease.back(span(ap,-.05,.35))*(1-ease.io(span(st,-.1,.35))), bx=540, by=GY-46, S=430, qy=lerp(505,612,ease.io(span(st,.05,.45)))+hop*1.3, fixd=span(sm,-.12,.12);
  /* tools rise out of the box */ const tl=k=>ease.back(span(mr,k,k+.35))*(1-ease.in(span(st,-.15,.2)));
  ctx.save(); ctx.translate(bx,by+hop); if(lid>.5){ const bh=128*(2*lid-1); shape(rrect(-272,-210-bh,544,bh+30,18),lin(0,-340,0,-200,'#8E2217','#5E1712'),{off:0,lw:11}); } const T1=tl(-.15), T2=tl(-.02), T3=tl(.1); if(T1>0) paana(-190,-250-150*T1+60,-.25+.05*Math.sin(t*5)); if(T2>0) at(190,-210-130*T2,{r:t*.8},()=>{ shape(circle(0,0,76),lin(-70,-70,70,70,'#FFE08A','#E09A1C'),{off:0,lw:10}); shape(circle(0,0,36),'#3C4E9E',{off:0,lw:9}); }); if(T3>0) [[-60,0],[40,1],[-10,2]].forEach(([x,i])=>at(x,-215-90*T3-i*24+Math.sin(t*4+i)*8,{r:.3*Math.sin(t*2+i)},()=>shape(rrect(-30,-30,60,60,6),i%2?KAAGAZ:INK,{off:0,lw:8,ink:i%2?C.ink:C.mustard}))); ctx.restore();
  /* the code above, with its torn corner */ at(540,lerp(-500,qy,inn),{r:Math.sin(t*1.6)*.014},()=>{ if(fixd>=1) qrcard(S,'full'); else qrcard(S,'torn'); const u=ease.io(span(mr,.12,.62)); if(u>0&&fixd<1){ at(lerp(-40,0,u),lerp(620,0,u)-150*Math.sin(u*Math.PI),{r:(1-u)*2.4,s:lerp(.45,1,u)},()=>qrcard(S,'piece',{ink:7,cell:(r,c,d)=>d?TEAL:TEALL})); }
    if(fixd>=1){ const k=pop(sm,.08); const q=[[17.4,20.5],[22.3,15.7]].map(([x,y])=>[(x-12.5)*S/25,(y-12.5)*S/25]); at((q[0][0]+q[1][0])/2+14,(q[0][1]+q[1][1])/2+14,{r:.78,s:k},()=>{ const b=rrect(-96,-32,192,64,30); shape(b,lin(0,-32,0,32,'#F6C79A','#DB9A63'),{off:0,lw:8}); shape(rrect(-32,-32,64,64,6),'#FBE4CB',{off:0,lw:5}); [[-14,-12],[14,-12],[-14,12],[14,12]].forEach(([x,y])=>fillp(circle(x,y,4),'#B5763F')); [-68,-52,52,68].forEach(x=>fillp(circle(x,0,4.5),'#B5763F')); }); } });
  if(sm>-.12) phoot(620,qy+90,170,span(sm,-.02,.5),14,C.mustard,60);
  /* toolbox on wheels */ at(bx,by+lerp(500,0,inn)+hop,{},()=>{ const w=560, h=210; fillp(ov(0,52-hop,300,20),'#000',.35); const lh=62*(1-2*lid);
    if(lh>1){ const L=rrect(-w/2-8,-h-lh,w+16,lh+6,Math.min(20,lh/2)); at(0,0,{},()=>{ const H=path([[-w*.15,-h-lh],[-w*.13,-h-lh-50*(1-lid*2)],[w*.13,-h-lh-50*(1-lid*2)],[w*.15,-h-lh]],false); line(H,30); line(H,14,'#C9D3D6'); }); shape(L,lin(0,-h-62,0,-h,'#F2604E','#C5301F'),{off:0,lw:11}); }
    const b=rrect(-w/2,-h,w,h,24); chhaya(b); shape(b,lin(0,-h,0,0,'#E94C3A','#A9261A'),{off:0,lw:11}); fillp(rrect(-w/2+20,-h+18,w-40,24,12),C.white,.22); shape(rrect(-46,-h-14,92,54,12),'#F4B32E',{off:0,lw:9}); text('मरम्मत',0,-h/2+30,96,{color:C.white,outline:'#6B140C',olw:.16}); [-190,190].forEach(x=>at(x,6,{r:roll*7},()=>{ shape(circle(0,0,46),'#2A2438',{off:0,lw:9}); shape(circle(0,0,20),'#C9D3D6',{off:0,lw:6}); stroke([[-34,0],[34,0]],{lw:6,color:'#6D6784'}); stroke([[0,-34],[0,34]],{lw:6,color:'#6D6784'}); })); });
  if(roll>0) for(let i=0;i<5;i++){ const p=fr(roll*1.8+i/5); fillp(circle(bx-300-p*170,GY-24-p*40-10*rnd(i,3),26*(1-p)+6),C.white,.35*(1-p)); }
  if(cl>.1) sahi(832,330,92,pop(cl,.1));
};
