/* Roti episode: why a flat roti blows up like a balloon. Drawing area: y 230-1290. Captions sit at y ~1410. */

/* ----- colours and props for this episode ----- */
const ATTA='#F3D9A4', ATTAD='#DDB673', PAPDI='#C98A45', CHITTI='#8E4F22', CAVITY='#5A2E1E', KHALI='#3E6E96', LOHA='#3A3742', LOHAD='#26242D', NEELI='#2E74E6', NEELIL='#A9E4FF', PEETAL='#E3A233', PEETALD='#B5761C', BOOND='#3FA9E0', STEEL2='#AEBBC1';
const hexRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const blend=(a,b,p)=>{ const x=hexRgb(a),y=hexRgb(b),q=clamp(p); return '#'+x.map((v,i)=>Math.round(lerp(v,y[i],q)).toString(16).padStart(2,'0')).join(''); };
const frac=v=>v-Math.floor(v);
const oval=(x,y,rx,ry)=>{ const p=new Path2D(); p.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,Math.PI*2); return p; };
/* 0,0 = tip side centre of a water drop of radius r */
function boond(x,y,r,{a=1,lw=6}={}){ if(r<=0)return; const p=new Path2D(); p.moveTo(x,y-r*1.55); p.bezierCurveTo(x+r*.35,y-r*.95,x+r,y-r*.45,x+r,y+r*.1); p.arc(x,y+r*.1,r,0,Math.PI); p.bezierCurveTo(x-r,y-r*.45,x-r*.35,y-r*.95,x,y-r*1.55); p.closePath();
  shape(p,BOOND,{lw,off:0,alpha:a}); ctx.save(); ctx.globalAlpha*=a*.85; ctx.strokeStyle=C.white; ctx.lineWidth=Math.max(2,r*.2); ctx.lineCap='round'; ctx.beginPath(); ctx.arc(x,y+r*.1,r*.58,2.2,3.3); ctx.stroke(); ctx.restore(); }
/* one bubble of steam */
function bhaapKan(x,y,r,a=1){ shape(circle(x,y,r),C.white,{lw:5,off:0,alpha:a}); }
/* blue gas flames in a row; x,y = middle of the base */
function neeliAanch(x,y,w,h,t,p=1,n=9){ if(p<=0)return; for(let i=0;i<n;i++){ const k=(i/(n-1)-.5), cx=x+k*w, f=1+.13*Math.sin(t*17+i*2.1)+.08*Math.sin(t*29+i*5), H=h*f*p*(1-.35*Math.abs(k)*2*.6), b=w/n*.44, sw=Math.sin(t*11+i*1.7)*h*.04+k*h*.35;
    [[1,NEELI,7],[.55,NEELIL,0]].forEach(([s,c,lw])=>{ const q=new Path2D(); q.moveTo(cx-b*s,y); q.bezierCurveTo(cx-b*1.25*s,y-H*s*.45,cx-b*.2*s+sw*s,y-H*s*.65,cx+sw*s,y-H*s); q.bezierCurveTo(cx+b*.2*s+sw*s,y-H*s*.65,cx+b*1.25*s,y-H*s*.45,cx+b*s,y); q.closePath(); if(lw)shape(q,c,{lw,off:0}); else { ctx.fillStyle=c; ctx.fill(q); } }); } }
/* gas burner: 0,0 = top of the ring where flames start */
function choolha(w){ shape(rrect(-w*.09,40,w*.18,34,6),LOHAD,{off:0}); shape(path([[-w*.5,0],[w*.5,0],[w*.4,50],[-w*.4,50]]),PEETAL,{off:0}); for(let i=0;i<11;i++){ ctx.fillStyle=C.ink; ctx.beginPath(); ctx.arc(-w*.42+i*w*.084,20,6,0,7); ctx.fill(); } shape(rrect(-w*.75,68,w*1.5,28,12),STEEL2,{off:0}); }
/* round wire rack with a handle; 0,0 = middle */
function jali(w){ const rx=w/2, ry=w*.115; stroke([[rx*.96,-4],[rx+150,-34]],{lw:34}); stroke([[rx+30,-14],[rx+146,-33]],{lw:18,color:'#C2412E'}); const o=oval(0,0,rx,ry); ctx.save(); ctx.clip(o); for(let i=-7;i<=7;i++){ stroke([[i*rx/7.5,-ry],[i*rx/7.5+30,ry]],{lw:9}); } for(let i=-2;i<=2;i++) stroke([[-rx,i*ry/2.6],[rx,i*ry/2.6]],{lw:9}); ctx.restore(); shape(o,null,{lw:22}); shape(o,null,{lw:9,ink:STEEL2}); }
/* whole roti seen from the side and a little above. 0,0 = middle of its base plate, puff 0..1 */
function phulka(w,puff,t,{hole=0,seed=1}={}){ const br=1+.016*Math.sin(t*9)*puff, rx=w/2*(1-.07*puff), ry=w*.125, H=w*.33*puff*br, up=ry+H, dn=ry+16+w*.15*puff*br, lift=-w*.105*puff; ctx.save(); ctx.translate(0,lift);
  const b=new Path2D(); b.ellipse(0,0,rx,up,0,Math.PI,Math.PI*2); b.ellipse(0,0,rx,dn,0,0,Math.PI); b.closePath();
  shape(b,ATTA,{off:0}); ctx.save(); ctx.clip(b); ctx.fillStyle=ATTAD; ctx.globalAlpha=.6; const sh=new Path2D(); sh.ellipse(0,0,rx*1.02,dn*1.02,0,0,Math.PI); sh.ellipse(-rx*.1,-dn*.12,rx*1.0,dn*.72+H*.1,0,Math.PI,0,true); sh.closePath(); ctx.fill(sh); ctx.globalAlpha=.4; ctx.beginPath(); ctx.ellipse(rx*.92,-H*.1,rx*.42,up*1.1,.12,0,7); ctx.fill(); ctx.globalAlpha=1;
  const at2=(r,a)=>[r*Math.cos(a)*rx,r*Math.sin(a)*ry*(1+.9*puff)-H*Math.sqrt(Math.max(0,1-r*r))*.9];
  for(let i=0;i<19;i++){ const r=Math.sqrt((i+.5)/19)*.88, a=i*2.4+rnd(i,seed+22)*.7, [x,y]=at2(r,a), q=w*(.018+.032*rnd(i,seed+23)), sq=lerp(.42,1-.45*r,puff); ctx.fillStyle=PAPDI; ctx.globalAlpha=.85; ctx.fill(oval(x,y,q*1.45,q*1.45*sq)); ctx.fillStyle=CHITTI; ctx.globalAlpha=.9; ctx.fill(oval(x+2,y+1,q*.85,q*.85*sq)); }
  ctx.restore(); ctx.save(); ctx.globalAlpha=.25+.55*puff; ctx.strokeStyle=CHITTI; ctx.lineWidth=6; ctx.beginPath(); ctx.ellipse(0,0,rx*.985,ry*.8+10+dn*.12*puff,0,.1,Math.PI-.1); ctx.stroke(); ctx.restore();
  if(puff>.2){ ctx.save(); ctx.strokeStyle=C.white; ctx.globalAlpha=.9*clamp(puff); ctx.lineWidth=w*.026; ctx.lineCap='round'; ctx.beginPath(); ctx.ellipse(0,0,rx*.8,up*.78,0,Math.PI*1.13,Math.PI*1.34); ctx.stroke(); ctx.restore(); }
  shape(b,null); let q=null; if(hole>0){ const [x,y]=at2(.42,-1.0); shape(oval(x,y,w*.055*hole,w*.055*hole*lerp(.5,.85,puff)),CAVITY,{lw:8,off:0}); q=[x,y+lift]; } ctx.restore(); return q; }
/* roti cut open and seen edge-on. up/dn = how far each layer is pushed out, crust = [top,bottom] 0..1, thick(x -1..1) = share of full thickness */
function kaat(w,th,{up=0,dn=0,crust=[1,1],thick=()=>1,cw=24,air=true}={}){ const N=72, h=w/2, X=[...Array(N+1)].map((_,i)=>-h+i*w/N), f=x=>Math.pow(Math.max(0,1-Math.pow(x/(h*.93),2)),.62), e=x=>Math.sqrt(Math.max(0,1-Math.pow(Math.abs(x/h),14)));
  const thin=1-.3*clamp((up+dn)/th/3), T=x=>-(th*(thick(x/h)*2-1))/2*e(x)*(thick(x/h)*2-1>0?1:1), half=th/2;
  const top=x=>-(half*(2*thick(x/h)-1))*e(x)*thin-up*f(x), bot=x=>half*e(x)*thin+dn*f(x), it=x=>-up*f(x), ib=x=>dn*f(x);
  const poly=(a,b)=>path([...X.map(x=>[x,a(x)]),...X.slice().reverse().map(x=>[x,b(x)])]);
  const body=poly(top,bot); shape(body,ATTA,{off:0}); ctx.save(); ctx.clip(body);
  for(let i=0;i<46;i++){ const x=(rnd(i,51)-.5)*w*.96, u=rnd(i,52), y=lerp(top(x)+cw,bot(x)-cw,u); ctx.fillStyle=ATTAD; ctx.globalAlpha=.7; ctx.fill(oval(x,y,6+12*rnd(i,53),4+6*rnd(i,54))); } ctx.globalAlpha=1;
  [[top,1,crust[0]],[bot,-1,crust[1]]].forEach(([fn,s,c],k)=>{ if(c<=0)return; ctx.globalAlpha=clamp(c*1.6); ctx.fillStyle=PAPDI; ctx.fill(poly(x=>fn(x)-s*20,x=>fn(x)+s*cw*c*(1+.16*Math.sin(x*.05+k*2)))); ctx.fillStyle=CHITTI; for(let i=0;i<15;i++){ const x=(i/14-.5)*w*.93+rnd(i,60+k)*26; ctx.fill(oval(x,fn(x)+s*4,20+16*rnd(i,61+k),cw*.55*c)); } ctx.globalAlpha=1; }); ctx.restore();
  if(air&&up+dn>2){ const Xc=X.filter(x=>f(x)>0), c=path([...Xc.map(x=>[x,it(x)]),...Xc.slice().reverse().map(x=>[x,ib(x)])]); shape(c,KHALI,{off:0,lw:7}); }
  shape(body,null); return {top,bot,it,ib,f,h}; }
/* steam bouncing inside the opening of a cut roti */
function andar(k,t,n,{r=17,speed=1,a=1,seed=0}={}){ const fold=v=>{v=((v%2)+2)%2; return v>1?2-v:v;}; for(let i=0;i<n;i++){ const vx=(.25+.5*rnd(i,seed+31))*speed*(rnd(i,seed+32)>.5?1:-1), vy=(.7+rnd(i,seed+33))*speed, x=(fold(rnd(i,seed+34)*2+vx*t)*2-1)*k.h*.8, u=fold(rnd(i,seed+35)*2+vy*t), y0=k.it(x), y1=k.ib(x), rr=Math.min(r,(y1-y0)*.42); if(rr<3)continue; bhaapKan(x,lerp(y0+rr+4,y1-rr-4,u),rr,a); } }
/* steam shooting out of a point in direction a */
function dhaar(x,y,a,len,t,amt,{n=9,r=26,spread=.32}={}){ if(amt<=0)return; for(let i=0;i<n;i++){ const p=frac(t*1.5+i/n), g=a+(rnd(i,41)-.5)*spread*2, d=p*len; ctx.save(); ctx.globalAlpha*=Math.min(1,p*7)*Math.pow(1-p,.7)*amt; bhaapKan(x+Math.cos(g)*d,y+Math.sin(g)*d,r*(.35+.95*p)); ctx.restore(); } }
/* solid arrow: starts at x,y and points along angle a */
function teer(x,y,a,len,w,p=1,color=C.mustard){ if(p<=0)return; const L=len*p, h=Math.min(w*1.5,L*.62); at(x,y,{r:a},()=>shape(path([[0,-w/2],[L-h,-w/2],[L-h,-w*1.15],[L,0],[L-h,w*1.15],[L-h,w/2],[0,w/2]]),color,{lw:9,off:0})); }
function kaata(x,y,r,p,{lw=30,color=C.red}={}){ const a=span(p,0,.5), b=span(p,.5,1); [[lw+16,C.ink],[lw,color]].forEach(([w,c])=>{ if(a>0)stroke([[x-r,y-r],[x-r+2*r*a,y-r+2*r*a]],{lw:w,color:c}); if(b>0)stroke([[x+r,y-r],[x+r-2*r*b,y-r+2*r*b]],{lw:w,color:c}); }); }
function chamak(x,y,r0,p,n=11,color=C.mustard,len=52){ if(p<=0||p>=1)return; for(let i=0;i<n;i++){ const a=i*Math.PI*2/n+.3, d=r0+p*90; stroke([[x+Math.cos(a)*d,y+Math.sin(a)*d*.8],[x+Math.cos(a)*(d+len),y+Math.sin(a)*(d+len)*.8]],{lw:15,color,alpha:1-p}); } }

/* ----- scenes ----- */
SCENES.phool=s=>{
  const t=s.T, kh=s.word('h1','खमीर'), so=s.word('h1','सोडा'), ph=s.word('h1','फिर'), gu=s.word('h1','गुब्बारे'), ky=s.word('h1','क्यों'); bg('#C93A2C'); rays(500,930,'#FF8A5C',{alpha:.32,rot:t*.05});
  const pf=clamp(ease.back(span(gu,-.15,.6)),0,1.12), hop=Math.sin(clamp(s.t/.3)*Math.PI)*26, out=ease.in(span(ph,-.1,.28));
  at(480,1130,{s:pop(s.t+.35,0)},()=>choolha(420)); neeliAanch(480,1130,380,lerp(84,122,span(gu,-.4,.1)),t,1,9); at(480,1000,{s:pop(s.t+.35,0)},()=>jali(700));
  at(480,960-hop,{},()=>phulka(600,pf,t)); if(gu>.1) steam(480,560,330,220,t,{amount:.55*span(gu,.1,.6),r:30});
  /* what is not in the dough */
  const z=1-out, box=(x,w0,fn,name,col)=>{ const g=pop(w0,-.12)*z; if(g>0) at(x,560,{s:g,r:Math.sin(t*3+x)*.03},()=>{ fn(); tag(name,0,170,74,{fill:C.white}); kaata(0,-10,104,span(w0,.08,.36),{lw:32,color:C.mustard}); }); };
  box(270,kh,()=>{ shape(rrect(-82,-92,164,190,30),'#E9F3F4',{off:0}); ctx.save(); ctx.clip(rrect(-82,-92,164,190,30)); ctx.fillStyle='#B98B55'; ctx.fillRect(-90,-20,190,130); for(let i=0;i<26;i++){ ctx.fillStyle=i%2?'#8F6636':'#D7AE78'; ctx.beginPath(); ctx.arc(-76+rnd(i,3)*152,-12+rnd(i,4)*110,8,0,7); ctx.fill(); } ctx.restore(); shape(rrect(-82,-92,164,190,30),null); shape(rrect(-92,-128,184,48,10),C.teal,{off:0}); },'खमीर');
  box(730,so,()=>{ shape(rrect(-88,-120,176,220,8),'#F28C28',{off:0}); shape(rrect(-88,-120,176,54,8),C.white,{off:0}); shape(circle(0,20,52),C.white,{off:0,lw:7}); for(let i=0;i<8;i++){ ctx.fillStyle=BOOND; ctx.beginPath(); ctx.arc(Math.cos(i*.785)*28,20+Math.sin(i*.785)*28,8,0,7); ctx.fill(); } },'सोडा');
  if(ky>-.06) text('?',900,520,350*pop(ky,-.06),{color:C.mustard,outline:C.ink,olw:.13});
};
/* wide steel dish seen at a slant; 0,0 = middle of the inside */
function paraat(w){ const rx=w/2, ry=w*.17; const b=new Path2D(); b.moveTo(-rx,0); b.bezierCurveTo(-rx*.96,ry*1.0,-rx*.7,ry*1.5,-rx*.5,ry*1.5); b.lineTo(rx*.5,ry*1.5); b.bezierCurveTo(rx*.7,ry*1.5,rx*.96,ry*1.0,rx,0); b.closePath(); shape(b,C.steelDark,{off:0}); shape(oval(0,0,rx,ry),C.steel,{off:0,lw:12}); shape(oval(0,ry*.14,rx*.84,ry*.76),STEEL2,{off:0,lw:6}); }
/* brass lota; 0,0 = middle of the body */
function lota(r){ const b=new Path2D(); b.moveTo(-r*.55,-r*.95); b.bezierCurveTo(-r*.5,-r*.7,-r*1.05,-r*.5,-r*1.05,r*.12); b.bezierCurveTo(-r*1.05,r*.72,-r*.5,r*.98,0,r*.98); b.bezierCurveTo(r*.5,r*.98,r*1.05,r*.72,r*1.05,r*.12); b.bezierCurveTo(r*1.05,-r*.5,r*.5,-r*.7,r*.55,-r*.95); b.closePath(); shape(b,PEETAL,{off:0}); ctx.save(); ctx.clip(b); ctx.fillStyle=PEETALD; ctx.globalAlpha=.7; ctx.beginPath(); ctx.ellipse(r*.75,r*.2,r*.5,r*1.1,.1,0,7); ctx.fill(); ctx.restore(); stroke([[-r*.72,-r*.12],[-r*.74,r*.34]],{lw:15,color:C.white,alpha:.8}); shape(rrect(-r*.8,-r*1.14,r*1.6,r*.24,r*.1),PEETAL,{off:0}); shape(b,null); }
SCENES.paani=s=>{
  const t=s.T, pa=s.word('p1','पानी'), ji=s.word('p1','जिससे'), aa=s.word('p1','आटा'), gu=s.word('p1','गूँथा'), ga=s.word('p1','गया'); bg('#F2A43A'); dots(C.white,{alpha:.2,dx:s.t*20});
  const mix=ease.io(span(ji,-.1,.75)), ball=gu>-.12?1:0, sq=ease.in(span(gu,-.34,-.12)), grow=ease.back(span(gu,-.12,.2)), pr=(gu>0?Math.exp(-gu*6)*Math.sin(gu*20)*.16:0)+(ga>0?Math.exp(-ga*6)*Math.sin(ga*20)*.13:0), Y=1000;
  at(540,Y,{s:pop(s.t+.35,0)},()=>paraat(900));
  /* flour heap turns into one ball */
  if(ball<1){ const h=lerp(230,190,mix)*(1-.25*sq), w=lerp(330,290,mix)*(1-.32*sq), b=new Path2D(); b.moveTo(540-w,Y+26); b.bezierCurveTo(540-w*.55,Y-10,540-w*.42,Y-h,540-40,Y-h); b.lineTo(540+40,Y-h); b.bezierCurveTo(540+w*.42,Y-h,540+w*.55,Y-10,540+w,Y+26); b.bezierCurveTo(540+w*.6,Y+84,540-w*.6,Y+84,540-w,Y+26); b.closePath(); ctx.save(); ctx.globalAlpha=1-ball; shape(b,blend('#FBEFD2',ATTA,mix),{off:0}); ctx.save(); ctx.clip(b); for(let i=0;i<34;i++){ ctx.fillStyle=ATTAD; ctx.beginPath(); ctx.arc(540+(rnd(i,3)-.5)*w*1.8,Y+60-rnd(i,4)*h,4+4*rnd(i,5),0,7); ctx.fill(); } ctx.fillStyle=BOOND; ctx.globalAlpha*=.5*span(pa,.15,.6)*(1-mix*.7); ctx.fill(oval(540,Y-h+10,60+150*span(pa,.15,1.2),20+110*span(pa,.15,1.2))); ctx.restore(); ctx.restore(); }
  if(ball>0) at(540,Y+58,{a:ball},()=>{ ctx.scale((1+pr)*lerp(.88,1,grow),(1-pr)*lerp(.62,1,grow)); const R=212, b=new Path2D(); b.moveTo(-R,-R*.62); b.bezierCurveTo(-R,-R*1.5,R,-R*1.5,R,-R*.62); b.bezierCurveTo(R*1.02,R*.12,-R*1.02,R*.12,-R,-R*.62); b.closePath(); shape(b,ATTA,{off:0}); ctx.save(); ctx.clip(b); ctx.fillStyle=ATTAD; ctx.globalAlpha=.55; ctx.beginPath(); ctx.ellipse(R*.55,-R*.35,R*.75,R*.72,-.4,0,7); ctx.fill(); ctx.restore(); shape(b,null); stroke([[-R*.6,-R*.98],[-R*.35,-R*1.12]],{lw:14,color:C.white,alpha:.8});
    /* the water is still in there */ const g=ease.back(span(gu,.12,.5)); for(let i=0;i<9;i++){ const a=i*2.4, d=R*.24*Math.sqrt(i); boond(Math.cos(a)*d*.98,-R*.62+Math.sin(a)*d*.72+Math.sin(t*4+i)*5,24*g*(.75+.4*rnd(i,8))); } });
  /* pouring */
  const inn=ease.out(span(s.t,-.25,.3)), away=ease.in(span(aa,-.05,.3)), tilt=ease.io(span(pa,-.35,.05)); const lx=lerp(1200,810,inn)+away*680, ly=520-away*80;
  const pour=span(pa,-.1,.12)*(1-span(aa,-.2,0)); if(pour>0){ const q=[...Array(16)].map((_,i)=>{ const u=i/15; return [lerp(688,560,Math.sqrt(u))+Math.sin(t*22+i)*4,lerp(505,Y-205,u*u*.6+u*.4)]; }); ctx.save(); ctx.globalAlpha=pour; stroke(q,{lw:58}); stroke(q,{lw:42,color:BOOND}); stroke(q.map(([x,y])=>[x-8,y]),{lw:9,color:C.white}); ctx.restore(); for(let i=0;i<7;i++){ const u=frac(t*2.6+i/7), a=-Math.PI*(.12+.76*rnd(i,9)); boond(560+Math.cos(a)*150*u,Y-205+Math.sin(a)*130*u+170*u*u,15,{a:pour*(1-u)}); } }
  at(lx,ly,{r:-1.15*tilt+Math.sin(t*5)*.02,s:1},()=>lota(135));
  if(s.t<1.3) tag('राज़',235,350,100,{fill:C.white,s:pop(s.word('p1','राज़'),0)*(1-span(ji,-.25,-.05)),r:-.06}); if(gu>.05) tag('छिपा पानी',540,560,100,{fill:BOOND,color:C.white,s:pop(gu,.05),r:-.03}); if(ji>-.05&&gu<.05) tag('आटा',235,560,96,{fill:C.white,s:pop(ji,0)*(1-span(gu,-.15,.05)),r:-.05});
};
SCENES.jaal=s=>{
  const t=s.T, go=s.word('g1','गूँथने'), aa=s.word('g1','आटा'), la=s.word('g1','लचीला'), kh=s.word('g1','खिंचता'), pr=s.word('g1','पर'), as=s.word('g1','आसानी'), fa=s.word('g1','फटता'), na=s.word('g1','नहीं'); bg('#54378F'); dots(C.white,{alpha:.09,dy:s.t*24});
  const join=ease.io(span(go,.15,1.15)), pull=ease.out(span(kh,-.1,.6)), more=ease.out(span(as,-.1,.5)), rel=span(na,.12,.2), spring=na>.12?Math.exp(-(na-.12)*4)*Math.cos((na-.12)*17):0;
  const st=(pull*.72+more*.28)*(1-rel)+rel*spring*.75, knead=(1-pull)*Math.sin(t*7)*.045*join*(1-span(la,.4,1)), sx=lerp(.72,.93,st)+knead, sy=lerp(1.06,.72,st)-knead, taut=more*(1-rel)*Math.sin(t*60)*3;
  const W2=440, H2=300, cx=540, cy=760, M=([x,y])=>[cx+x*sx,cy+y*sy*(1-.16*st*(1-Math.pow(Math.abs(x)/W2,2)))+taut];
  const edge=[...Array(64)].map((_,i)=>{ const a=i/64*Math.PI*2, c=Math.cos(a), q=Math.sin(a), k=Math.pow(Math.pow(Math.abs(c),4)+Math.pow(Math.abs(q),4),-.25); return M([c*k*W2,q*k*H2]); }); const B=path(edge); shape(B,ATTA,{off:0,lw:12}); ctx.save(); ctx.clip(B);
  for(let i=0;i<44;i++){ const [x,y]=M([(rnd(i,3)-.5)*2*W2,(rnd(i,4)-.5)*2*H2]); ctx.fillStyle=i%3?'#EBC98C':'#FBEBC6'; ctx.fill(oval(x,y,(20+26*rnd(i,5))*sx,(16+16*rnd(i,6))*sy)); }
  /* strands: loose first, then linked into a net */
  const nx=5, ny=4, P=(i,j)=>[(-1+2*(i+.5*(j%2))/(nx-.5))*W2*.97+(rnd(i*7+j,11)-.5)*36,(-1+2*(j+.35)/(ny-.3))*H2*.92+(rnd(i*7+j,12)-.5)*34];
  let id=0; const strand=(a,b)=>{ id++; const mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2, L=Math.hypot(b[0]-a[0],b[1]-a[1]), g0=rnd(id,13)*Math.PI*2, g1=Math.atan2(b[1]-a[1],b[0]-a[0]), g=lerp(g0,g1,join), l=L*lerp(.62,1,join), ox=(1-join)*(rnd(id,14)-.5)*90, oy=(1-join)*(rnd(id,15)-.5)*90, am=lerp(17,2.5,clamp(st*1.05)); const q=[...Array(19)].map((_,k)=>{ const u=k/18-.5, w=Math.sin(k*1.05+t*(1-join)*5)*am*(1-Math.pow(Math.abs(u)*2,6)); return M([mx+ox+Math.cos(g)*u*l-Math.sin(g)*w,my+oy+Math.sin(g)*u*l+Math.cos(g)*w]); }); stroke(q,{lw:20}); stroke(q,{lw:11,color:'#F07A3A'}); };
  for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ if(i<nx-1) strand(P(i,j),P(i+1,j)); if(j<ny-1){ strand(P(i,j),P(i,j+1));  } }
  if(join>.7) for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const [x,y]=M(P(i,j)); shape(circle(x,y,15*pop(join-.7,0,.3)),C.mustard,{lw:6,off:0}); }
  ctx.restore(); shape(B,null,{lw:12});
  const ar=span(kh,-.1,.2)*(1-rel); if(ar>0){ const d=Math.sin(t*9)*8, xl=cx-W2*sx, xr=cx+W2*sx; teer(xl+34-d,cy,Math.PI,104,46,ar,C.red); teer(xr-34+d,cy,0,104,46,ar,C.red); }
  if(la>-.1&&kh<.0) tag('लचीला',540,330,118,{fill:C.mustard,s:pop(la,-.1)*(1-span(kh,-.2,0)),r:-.03}); if(aa>-.2&&la<-.05) tag('आटा',540,330,104,{fill:C.white,s:pop(aa,-.2)*(1-span(la,-.2,-.05)),r:.02});
  if(kh>.05) tag('ग्लूटेन का जाल',540,330,88,{fill:'#F07A3A',color:C.white,s:pop(kh,.05),r:-.02}); if(na>0) tag('फटा नहीं',540,1200,108,{fill:C.leaf,color:C.white,s:pop(na,0),r:-.03}); chamak(cx,cy,330,span(na,.1,.6),12);
};
/* side view of a tawa; 0,0 = where the roti rests */
function tawaKaat(w){ stroke([[w*.44,18],[w*.5+130,-52]],{lw:52}); stroke([[w*.46,14],[w*.5+128,-51]],{lw:32,color:C.brown}); const b=new Path2D(); b.moveTo(-w*.5,-26); b.quadraticCurveTo(0,24,w*.5,-26); b.lineTo(w*.49,8); b.quadraticCurveTo(0,96,-w*.49,8); b.closePath(); shape(b,LOHA,{off:0}); stroke([[-w*.36,24],[-w*.12,40]],{lw:8,color:C.steelDark,alpha:.7}); }
SCENES.tava=s=>{
  const t=s.T, dn=s.word('t1','दोनों'), su=s.word('t1','सूखी'), pp=s.word('t1','पपड़ी'), bi=s.word('t1','बीच'), nm=s.word('t1','नम'); bg('#3F8F62'); rays(540,900,C.white,{alpha:.13,rot:-t*.04});
  const fl=span(dn,.05,.8), flip=ease.io(fl), jump=Math.sin(fl*Math.PI)*250, fall=ease.in(span(s.t,-.15,.16)), bn=s.t>.16?Math.exp(-(s.t-.16)*9)*Math.abs(Math.sin((s.t-.16)*20))*30:0;
  const c1=span(s.t,.2,.85), c2=span(su,.05,.75), foc=ease.io(span(bi,-.2,.35));
  at(500,1166,{s:pop(s.t+.35,0)*.98},()=>choolha(400)); neeliAanch(500,1166,370,78,t,1,9); at(500,1036,{s:pop(s.t+.35,0)},()=>tawaKaat(930));
  const cy=lerp(640,932,fall)-bn-jump; at(500,cy,{r:flip*Math.PI},()=>{ const k=kaat(800,190,{crust:[c2,c1],cw:34});
    for(let i=0;i<15;i++){ const x=(i/14-.5)*640+(rnd(i,7)-.5)*18, y=(rnd(i,8)-.5)*58, z=1+.28*foc*Math.sin(t*7+i); at(x,y,{r:-flip*Math.PI,s:z},()=>boond(0,0,lerp(15,20,foc))); } });
  /* moisture leaving the surface */ if(fl<=0||fl>=1){ const top=cy-110; steam(500,top,620,170,t,{amount:.45*(1-foc*.6),r:24}); }
  if(pp>-.1){ const g=pop(pp,-.1)*(1-foc); if(g>0){ tag('पपड़ी',300,560,104,{fill:PAPDI,color:C.white,s:g,r:-.04}); const a=span(pp,0,.25)*(1-foc); if(a>0){ teer(330,634,1.42,178,24,a,C.white); } } }
  if(foc>0){ const r=rrect(500-352,cy-52,704,104,50); shape(r,null,{lw:16,ink:C.ink,alpha:foc}); shape(r,null,{lw:8,ink:blend(BOOND,C.white,.5+.5*Math.sin(t*8)),alpha:foc}); if(nm>-.1){ tag('नम आटा',500,600,120,{fill:BOOND,color:C.white,s:pop(nm,-.1),r:-.03}); teer(500,690,Math.PI/2,168,26,span(nm,.02,.28),C.white); } }
};
/* a cube drawn at a slant. x,y = front bottom left corner, S = side */
function ghan(x,y,S,{fill,side,top,lw=LW,glass=false}={}){ const d=S*.25; const F=path([[x,y],[x+S,y],[x+S,y-S],[x,y-S]]), R=path([[x+S,y],[x+S+d,y-d],[x+S+d,y-S-d],[x+S,y-S]]), U=path([[x,y-S],[x+d,y-S-d],[x+S+d,y-S-d],[x+S,y-S]]); shape(R,side,{off:0,lw}); shape(U,top,{off:0,lw}); shape(F,fill,{off:0,lw}); return F; }
SCENES.bhaap=s=>{
  const t=s.T, aa=s.word('b1','आँच'), pa=s.word('b1','पानी'), bh=s.word('b1','भाप'), qa=s.word('b1','क़रीब'), n=s.word('b1','1,600'), ja=s.word('b1','जगह'); bg('#16324F'); dots(C.sky,{alpha:.1,dy:-s.t*30});
  /* the cubes are to scale: 60 px against 60 x 11.7 px, and 11.7 x 11.7 x 11.7 = 1,600 */
  const a=60, z=ease.io(span(bh,-.05,.5)), gp=span(bh,.05,bh-n+.3), grow=gp*(2-gp)*.6+ease.io(gp)*.4, S=lerp(300,a,z), x0=lerp(370,892,z), y0=lerp(930,1250,z), Y=1250;
  /* heating */ const fz=1-ease.in(span(bh,0,.35)); if(fz>0){ at(520,1140,{s:pop(s.t+.35,0)*fz},()=>{ choolha(400); neeliAanch(0,0,370,lerp(95,165,span(aa,-.2,.2)),t,1,9); }); }
  /* steam cube */ const big=lerp(a,a*11.7,grow); if(z>.2){ const g=span(z,.2,.45), X=92; ctx.save(); ctx.globalAlpha=g; const bx=lerp(X,92,grow), F=ghan(bx,Y,big,{fill:'#3E6E96',side:'#2B527A',top:'#5C8DB3',lw:10}); ctx.save(); ctx.clip(F); const N=Math.round(lerp(5,46,grow)); gas(bx+8,Y-big+8,big-16,big-16,t*1.15,N,{r:lerp(9,25,grow),speed:lerp(1.2,.62,grow)}); ctx.restore(); shape(F,null,{lw:10}); ctx.restore(); }
  /* water cube */ const wob=(1-z)*span(aa,-.1,.4)*Math.sin(t*34)*5; ghan(x0+wob,y0,S,{fill:BOOND,side:'#2784B8',top:'#8AD4F4',lw:lerp(11,7,z)}); if(z<.6){ ctx.save(); ctx.globalAlpha=1-z/.6; bubbles(x0+14,y0-S+16,S-28,S-26,t,{amount:.75*span(aa,-.2,.5),r:19}); stroke([[x0+26,y0-S+30],[x0+26,y0-S+110]],{lw:14,color:C.white,alpha:.8}); ctx.restore(); }
  if(pa>-.1) tag('पानी',lerp(520,905,z),lerp(420,1094,z),lerp(110,60,z),{fill:BOOND,color:C.white,s:pop(pa,-.1),r:-.03}); if(z>.6) arrow(918,1140,918,1176,span(z,.7,1),{color:C.white,lw:14});
  if(grow>.5) tag('भाप',92+big/2,1250-big/2-20,150,{fill:C.white,s:pop(grow,.5,.4),r:-.03}); if(n>-.1) at(510,292,{s:pop(n,-.1)*(1+.06*Math.exp(-Math.max(0,n-.3)*5)*Math.sin(n*30))},()=>text('1,600 गुना',0,0,136,{color:C.mustard,outline:C.ink,olw:.18})); 
  if(ja>0){ const L=130+Math.sin(t*7)*14, q=span(ja,0,.35); teer(620,880,0,L,40,q); teer(260,880,Math.PI,L,40,q); teer(440,780,-Math.PI/2,L,40,q); teer(440,980,Math.PI/2,L,40,q); }
};
SCENES.qaid=s=>{
  const t=s.T, bh=s.word('d1','भाप'), as=s.word('d1','आसानी'), ni=s.word('d1','निकलने'), na=s.word('d1','नहीं'); bg('#7E2240'); const z=1+.05*s.p; ctx.save(); ctx.translate(540,760); ctx.scale(z,z); ctx.translate(-540,-760);
  const push=k=>Math.max(0,Math.sin(t*9+k))*7, wave=(x,k)=>Math.sin(x*.012+k)*14-Math.exp(-Math.pow((x-540-300*Math.sin(t*3+k))/150,2))*push(k)*(k?-1:1), X=[...Array(41)].map((_,i)=>-60+i*30);
  const yt=x=>430+wave(x,0), yb=x=>1090+wave(x,2);
  shape(path([...X.map(x=>[x,yt(x)-20]),...X.slice().reverse().map(x=>[x,yb(x)+20])]),ATTA,{off:0,lw:0}); 
  for(let i=0;i<30;i++){ ctx.fillStyle=i%3?'#E7C383':'#FBEBC6'; ctx.fill(oval(rnd(i,3)*1080,500+rnd(i,4)*520,34+44*rnd(i,5),20+24*rnd(i,6))); }
  /* steam in the soft middle keeps knocking on both walls */
  for(let i=0;i<17;i++){ const lane=80+(i*61)%940, sp=.62+.5*rnd(i,12), u=frac(rnd(i,13)+t*sp*.8), v=Math.abs(u*2-1), y=lerp(yt(lane)+42,yb(lane)-42,ease.io(v)*.35+v*.65), r=25+17*rnd(i,14), sq=v<.07||v>.93?.78:1; at(lane+Math.sin(t*3+i)*12,y,{s:pop(s.t+.3,rnd(i,15)*.35)},()=>{ ctx.scale(1/sq,sq); bhaapKan(0,0,r); }); const hit=v<.12?1-v/.12:v>.88?(v-.88)/.12:0; if(hit>0){ const up=v<.5, Yh=up?yt(lane)+8:yb(lane)-8, d=up?1:-1; [-1,0,1].forEach(k=>stroke([[lane+k*34,Yh+d*8],[lane+k*(34+26*hit),Yh+d*(8+(k?14:30)*hit)]],{lw:9,color:C.red,alpha:hit})); } }
  const wall=(fn,dir)=>{ const p=path([...X.map(x=>[x,fn(x)]),...X.slice().reverse().map(x=>[x,fn(x)-dir*128])]); shape(p,PAPDI,{off:0,lw:11}); ctx.save(); ctx.clip(p); for(let i=0;i<26;i++){ const x=rnd(i,21+dir)*1120-20; ctx.fillStyle=i%2?CHITTI:'#DDA35C'; ctx.fill(oval(x,fn(x)-dir*(14+rnd(i,22)*110),24+34*rnd(i,23),9+9*rnd(i,24))); } ctx.restore(); shape(p,null,{lw:11}); }; wall(yt,1); wall(yb,-1);
  /* only a little leaks out */ [240,800].forEach((x,i)=>{ for(let k=0;k<3;k++){ const u=frac(t*.7+k/3+i*.4); bhaapKan(x+Math.sin(u*7+i)*14,300-u*55,9+7*u,(1-u)*.9*span(s.t,.2,.5)); } }); ctx.restore();
  if(s.t<9) tag('पपड़ी',220,366,84,{fill:C.white,s:pop(s.word('d1','पपड़ी'),0),r:-.03}); if(bh>-.05&&na<0) tag('भाप',540,760,130,{fill:C.white,s:pop(bh,-.05)*(1-span(na,-.18,-.02)),r:.03}); if(na>-.05) tag('रास्ता बंद',540,760,132,{fill:C.red,color:C.white,s:pop(na,-.05),r:-.05});
};
SCENES.parten=s=>{
  const t=s.T, bhi=s.word('d2','भीतर'), dh=s.word('d2','धक्का'), nr=s.word('d2','नरम'), doo=s.word('d2','दो'), pr=s.word('d2','परतों'), ro=s.word('d2','रोटी'), fu=s.word('d2','फूल'); bg('#0F7C86'); rays(540,780,C.white,{alpha:.12+.12*span(fu,0,.4),rot:t*.05});
  const beat=dh>0?Math.exp(-dh*5)*Math.sin(dh*22)*10:0, o1=ease.out(span(dh,-.1,.5))*26, o2=ease.io(span(doo,-.2,1.0))*104, o3=ease.back(span(fu,-.2,.45))*185, br=1+.025*Math.sin(t*9)*span(fu,.3,.6), up=(o1+o2+o3)*br+beat, dn=(o1+o2*.75+o3*.36)*br+beat*.6, cy=lerp(735,836,clamp(o3/185));
  at(500,1170,{s:pop(s.t+.35,0)},()=>choolha(400)); neeliAanch(500,1170,370,lerp(88,104,span(fu,-.3,.2)),t,1,9);
  at(500,cy,{s:pop(s.t+.3,0)},()=>{ const k=kaat(840,176,{up,dn,cw:30}); if(up<4) for(let i=0;i<14;i++) boond((i/13-.5)*680,Math.sin(i*2.3)*22,15); 
    /* drops turn to steam in the middle */ const st=span(bhi,-.2,.4)*(1-span(dh,-.05,.3)); if(st>0) for(let i=0;i<14;i++) bhaapKan((i/13-.5)*680+Math.sin(t*30+i)*4,Math.sin(i*2.3)*22,19*st); if(up>=4) andar(k,t,Math.round(lerp(14,40,span(up,0,300))),{r:lerp(13,24,span(up,20,240)),speed:1.1});
    const a=span(dh,-.05,.25)*(1-span(fu,-.35,-.1)), lab=span(pr,-.35,-.1); if(a>0) [-1,0,1].forEach((m,i)=>{ const x=m*lerp(230,318,lab), d=Math.sin(t*10+i)*8; if(i!==1||lab<.5) teer(x,k.top(x)-12-d,-Math.PI/2,84,34,i===1?a*(1-lab):a); if(i!==1||lab<.5) teer(x,k.bot(x)+12+d,Math.PI/2,84,34,i===1?a*(1-lab):a); }); });
  if(dh>-.08&&nr<.05) tag('धक्का',500,400,130,{fill:C.mustard,s:pop(dh,-.08)*(1-span(nr,-.15,.05)),r:-.04}); 
  if(pr>-.3&&ro<-.05){ const z=1-span(ro,-.25,-.05); tag('ऊपर की परत',500,400,84,{fill:C.white,s:pop(pr,-.3)*z,r:-.02}); tag('नीचे की परत',500,1010,84,{fill:C.white,s:pop(pr,.05)*z,r:.02}); }
  if(fu>-.1){ tag('फूल गई!',500,310,128,{fill:C.red,color:C.white,s:pop(fu,-.05),r:-.04}); chamak(500,780,430,span(fu,.05,.6),14,C.mustard,64); }
};
SCENES.chapti=s=>{
  const t=s.T, ky=s.word('n1','क्यों'), kh=s.word('n1','कहीं'), ch=s.word('n1','छेद'), ya=s.word('n1','या'), mo=s.word('n1','मोटाई'), ba=s.word('n1','बराबर'), ni=s.word('n1','निकल'); bg('#F29BA4'); dots(C.red,{alpha:.14,dx:-s.t*20});
  const split=ease.io(span(ya,-.1,.35)), Y=lerp(960,556,split), k0=lerp(1.12,.8,split);
  /* 1: whole roti with a hole */
  const try1=Math.sin(span(ky,-.3,.9)*Math.PI)*.16, try2=ease.io(span(kh,-.1,.35))*.42*(1-ease.io(span(ch,.12,.9))), hole=ease.back(span(ch,-.05,.2)), leak=span(ch,.08,.25)*(1-.45*split)+span(ni,-.1,.1)*.5;
  at(470,Y,{s:k0},()=>{ at(0,130,{s:pop(s.t+.35,0)},()=>choolha(420)); neeliAanch(0,130,380,lerp(100,92,split),t,1,9); at(0,10,{s:pop(s.t+.35,0)},()=>jali(700)); const y=-34; let h; at(0,y,{},()=>{ h=phulka(600,Math.max(0,try1+try2)+.02*Math.sin(t*8),t,{hole,seed:5}); }); if(h&&leak>0) dhaar(h[0],h[1]+y-10,-1.35,330,t,clamp(leak),{n:11,r:32}); });
  if(ky>-.06&&kh<.05) text('?',540,520,420*pop(ky,-.06)*(1-span(kh,-.15,.05)),{color:C.red,outline:C.white,olw:.12}); if(ky<.0) tag('चपटी',470,600,130,{fill:C.white,s:pop(s.word('n1','चपटी'),-.02)*(1-span(ky,-.2,0)),r:-.03});
  if(ch>0){ const tx=lerp(810,870,split), ty=lerp(520,310,split); tag('छेद',tx,ty,lerp(120,88,split),{fill:C.red,color:C.white,s:pop(ch,0),r:.05}); }
  /* 2: cut roti, fat on the left and thin on the right, with a rolling pin */
  if(split>0){ const to=s.word('n1','तो'), c=ease.out(span(ya,0,.45)), fire=ease.io(span(to,-.3,.15)), Yb=lerp(lerp(1500,1090,c),1030,fire), un=ease.io(span(mo,-.1,.62)), th=x=>1-.40*un*ease.io(span(x,-.35,.62)), Yt=1090+88+fire*820+(1-c)*410;
    if(fire>0){ at(480,1190,{s:fire*.9},()=>choolha(400)); neeliAanch(480,1186,350,64*fire,t,1,9); at(480,lerp(1300,1108,fire),{a:fire},()=>tawaKaat(900)); }
    if(fire<1){ ctx.fillStyle='#B9683F'; ctx.fillRect(-20,Yt,1140,1900); stroke([[-20,Yt],[1100,Yt]],{lw:14}); }
    at(480,Yb,{},()=>{ const cr=.85*span(to,-.1,.7), k=kaat(800,150,{thick:th,crust:[cr*.8,cr],cw:20}), xr=lerp(-180,310,un), off=ease.in(span(mo,.62,.95)); 
      const lk=span(ni,-.2,.1); for(let i=0;i<9;i++) boond((i/8-.5)*640-10,lerp(0,24,span(i,4,8)*un)+Math.sin(i*3)*6,13*(1-lk)); dhaar(205,k.top(205),-1.5,290,t,lk,{n:10,r:30}); dhaar(290,k.top(290),-1.35,250,t+.3,lk,{n:8,r:25});
      if(off<1) at(xr+off*560,k.top(xr)-64-Math.sin(off*3.1)*60,{},()=>{ shape(circle(0,0,60),'#C98247',{off:0,lw:11}); ctx.save(); ctx.rotate(xr/60+off*8); [.62,.34].forEach(q=>{ ctx.strokeStyle='#8A4B2A'; ctx.lineWidth=6; ctx.beginPath(); ctx.arc(0,0,60*q,.4,5.6); ctx.stroke(); }); ctx.restore(); }); });
    if(ba>.0){ tag('मोटी',215,Yb-150,80,{fill:C.white,s:pop(ba,.0),r:-.04}); tag('पतली',895,Yb-140,78,{fill:C.mustard,s:pop(ba,.22),r:.04}); } }
};
/* rubber balloon; 0,0 = the knot, g = 0..1 size */
function gubbara(r,g,t){ const R=r*g, h=R*1.18; const b=new Path2D(); b.moveTo(0,0); b.bezierCurveTo(-R*.5,-h*.35,-R*1.05,-h*.65,-R,-h*1.2); b.bezierCurveTo(-R*.95,-h*2.02,R*.95,-h*2.02,R,-h*1.2); b.bezierCurveTo(R*1.05,-h*.65,R*.5,-h*.35,0,0); b.closePath(); shape(b,C.red,{off:0}); ctx.save(); ctx.clip(b); ctx.fillStyle='#B52A1E'; ctx.globalAlpha=.6; ctx.beginPath(); ctx.ellipse(R*.7,-h*.8,R*.55,h,.25,0,7); ctx.fill(); ctx.restore(); ctx.save(); ctx.strokeStyle='#FFC0B0'; ctx.lineWidth=16*g; ctx.lineCap='round'; ctx.beginPath(); ctx.ellipse(0,-h*1.12,R*.68,h*.62,0,Math.PI*1.08,Math.PI*1.36); ctx.stroke(); ctx.restore(); shape(b,null); shape(path([[0,-6],[-22,26],[22,26]]),C.red,{off:0,lw:8}); }
SCENES.end=s=>{
  const t=s.T, gu=s.word('e1','गुब्बारा'), ha=s.word('e1','हवा'), ro=s.word('e1','रोटी'), ap=s.word('e1','अपने'), pa=s.word('e1','पानी'); const on=ease.io(span(ro,-.3,.15)), cut=lerp(1200,500,on);
  bg('#2B5FB0'); rays(lerp(540,250,on),760,C.white,{alpha:.13,rot:t*.05}); if(on>0){ ctx.save(); ctx.beginPath(); ctx.moveTo(cut+26,-10); ctx.lineTo(1100,-10); ctx.lineTo(1100,1950); ctx.lineTo(cut-26,1950); ctx.closePath(); ctx.clip(); bg('#F4B32E'); rays(770,880,'#FFE08A',{alpha:.5,rot:-t*.05}); ctx.restore(); stroke([[cut+26,-20],[cut-26,1950]],{lw:14}); }
  /* balloon filled from outside */
  const g=lerp(.3,1,ease.io(span(ha,-.15,.75)))+.018*Math.sin(t*8), bx=lerp(540,252,on), k=lerp(1.25,.86,on), bob=Math.sin(t*2.6)*12; at(bx,lerp(950,1000,on)+bob,{s:k*pop(s.t+.3,0)},()=>{ stroke([...Array(12)].map((_,i)=>[Math.sin(i*.6+t*3)*10,26+i*17]),{lw:8}); gubbara(205,g,t); });
  const w=span(ha,-.2,0)*(1-span(ha,.75,1.05)); if(w>0) for(let i=0;i<7;i++){ const u=frac(t*1.8+i/7), y=lerp(1250,1000,u), x=bx+(i-3)*62*(1-u*.8); stroke([[x,y],[lerp(x,bx,.25),y-62]],{lw:32,alpha:w*Math.sin(u*Math.PI)}); stroke([[x,y],[lerp(x,bx,.25),y-62]],{lw:18,color:C.white,alpha:w*Math.sin(u*Math.PI)}); }
  if(ha>-.05) tag('हवा',bx,lerp(290,420,on),lerp(130,104,on),{fill:C.white,s:pop(ha,-.05),r:-.05});
  /* roti filled from inside */
  if(on>0){ const x=776+(1-on)*600, pf=clamp(ease.back(span(ap,-.35,.45)),0,1.12); at(x,1140,{},()=>choolha(250)); neeliAanch(x,1140,240,lerp(84,104,pf),t,1,7); at(x-14,1024,{s:.6},()=>jali(700)); at(x-14,1000,{},()=>phulka(400,pf,t,{seed:3})); steam(x,790,200,170,t,{amount:.6*span(ap,.3,.7),r:24});
    const d=ease.back(span(pa,-.15,.2)); if(d>0) [[-96,16,24],[-34,-34,30],[42,28,26],[100,-22,24],[-28,62,22],[36,-92,22]].forEach(([dx,dy,q],i)=>boond(x-14+dx,936+dy+Math.sin(t*6+i*2)*7,q*d)); if(pa>-.05){ tag('पानी',x-6,560,116,{fill:BOOND,color:C.white,s:pop(pa,-.05)*(1+.03*Math.sin(t*8)),r:.05}); chamak(x-14,900,215,span(pa,0,.6),12,C.red); } }
};
