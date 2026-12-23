/* Matka episode: why a clay pot cools water. Drawing area: y 230-1290, x 60-1020. */

const CLAY='#D0693C', CLAYD='#A5482A', CLAYW='#94402A', WARM='#F0805A', COOL='#4FB3D9', FOG='#DDF1F2';
const mix=(a,b,p)=>{ const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)), A=h(a),B=h(b); return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],clamp(p))).toString(16).padStart(2,'0')).join(''); };
/* warm water -> cool water, through lilac so it never looks muddy */
const cooling=p=>p<.5?mix(WARM,'#C9A6D2',p*2):mix('#C9A6D2',COOL,p*2-1);

/* ----- props for this episode ----- */
/* pot outline around the belly centre (0,0); R = belly radius */
function potPath(R){ const p=new Path2D(), m=(x,y)=>[x*R,y*R];
  p.moveTo(...m(-.58,-1.2)); p.lineTo(...m(.58,-1.2)); p.quadraticCurveTo(...m(.63,-1.12),...m(.5,-1.06)); p.lineTo(...m(.44,-.93));
  p.bezierCurveTo(...m(.85,-.8),...m(1.02,-.42),...m(1.02,-.02)); p.bezierCurveTo(...m(1.02,.5),...m(.7,.92),...m(.34,.94)); p.lineTo(...m(-.34,.94));
  p.bezierCurveTo(...m(-.7,.92),...m(-1.02,.5),...m(-1.02,-.02)); p.bezierCurveTo(...m(-1.02,-.42),...m(-.85,-.8),...m(-.44,-.93)); p.lineTo(...m(-.5,-1.06)); p.quadraticCurveTo(...m(-.63,-1.12),...m(-.58,-1.2)); p.closePath(); return p; }
function cavity(R){ const p=new Path2D(), m=(x,y)=>[x*R,y*R];
  p.moveTo(...m(-.36,-1.2)); p.lineTo(...m(.36,-1.2)); p.lineTo(...m(.31,-.86)); p.bezierCurveTo(...m(.7,-.7),...m(.84,-.38),...m(.84,-.02)); p.bezierCurveTo(...m(.84,.42),...m(.58,.76),...m(.28,.77));
  p.lineTo(...m(-.28,.77)); p.bezierCurveTo(...m(-.58,.76),...m(-.84,.42),...m(-.84,-.02)); p.bezierCurveTo(...m(-.84,-.38),...m(-.7,-.7),...m(-.31,-.86)); p.closePath(); return p; }
function drop(x,y,r,{fill=COOL,lw=5,sy=1}={}){ const p=new Path2D(); p.moveTo(x,y-r*1.7*sy); p.bezierCurveTo(x+r*.35,y-r*.9*sy,x+r,y-r*.35,x+r,y+r*.1); p.bezierCurveTo(x+r,y+r*.7,x+r*.55,y+r,x,y+r); p.bezierCurveTo(x-r*.55,y+r,x-r,y+r*.7,x-r,y+r*.1); p.bezierCurveTo(x-r,y-r*.35,x-r*.35,y-r*.9*sy,x,y-r*1.7*sy); p.closePath(); shape(p,fill,{lw,off:0});
  ctx.save(); ctx.fillStyle=C.white; ctx.globalAlpha*=.85; ctx.beginPath(); ctx.arc(x-r*.35,y+r*.05,r*.22,0,7); ctx.fill(); ctx.restore(); }
/* painted pot. wet 0..1 darkens it from the bottom up; beads = drops running down it */
function pot(R,t,{wet=0,beads=0,paint=true}={}){
  const p=potPath(R), lw=Math.max(7,R*.03); shape(p,CLAY,{lw:0,off:R*.012});
  ctx.save(); ctx.clip(p);
  if(wet>0){ const y=lerp(R*1.0,-R*1.0,wet), q=new Path2D(); q.moveTo(-R*1.2,R*1.3); for(let i=0;i<=24;i++)q.lineTo(-R*1.2+i*R*.1,y+Math.sin(i*1.3)*R*.06+Math.sin(i*.6+t)*R*.02); q.lineTo(R*1.2,R*1.3); q.closePath(); ctx.fillStyle=CLAYW; ctx.fill(q); }
  if(paint){ ctx.strokeStyle=C.white; ctx.fillStyle=C.white; ctx.globalAlpha=.92; ctx.lineWidth=R*.035; ctx.lineCap='round';
    const band=(y,b)=>{ ctx.beginPath(); ctx.moveTo(-R*1.1,y*R); ctx.quadraticCurveTo(0,(y+b)*R,R*1.1,y*R); ctx.stroke(); }; band(-.56,.24); band(-.14,.3);
    for(let i=-5;i<=5;i++){ const u=i/5.2, x=Math.sin(u*1.45)*R*1.02, k=Math.cos(u*1.45), y=-R*.33+R*.13*k; ctx.beginPath(); ctx.moveTo(x-R*.085*k,y+R*.1); ctx.lineTo(x,y-R*.1); ctx.lineTo(x+R*.085*k,y+R*.1); ctx.closePath(); ctx.fill(); }
    for(let i=-6;i<=6;i++){ const u=i/6.2, x=Math.sin(u*1.45)*R*1.02, k=Math.cos(u*1.45); ctx.beginPath(); ctx.ellipse(x,R*(.03+.155*k),R*.022*(.3+.7*k),R*.026,0,0,7); ctx.fill(); } }
  ctx.globalAlpha=.2; ctx.fillStyle=C.ink; ctx.beginPath(); ctx.ellipse(R*.98,R*.2,R*.36,R*1.1,0,0,7); ctx.fill();
  ctx.globalAlpha=.4; ctx.strokeStyle=C.white; ctx.lineWidth=R*.06; ctx.beginPath(); ctx.arc(0,0,R*.84,Math.PI*1.08,Math.PI*1.26); ctx.stroke(); ctx.globalAlpha=1;
  const n=Math.round(22*beads); for(let i=0;i<n;i++){ const life=2.4+rnd(i,51)*2.4, q=((t+rnd(i,52)*9)/life)%1, a=(rnd(i,53)-.5)*2.5, x=Math.sin(a)*R*.94, y=R*(-.55+1.2*rnd(i,54))+ease.in(span(q,.45,1))*R*.5, r=R*.034*(.7+.7*rnd(i,55))*ease.out(span(q,0,.25))*(1-span(q,.92,1)); if(r>1)drop(x,y,r,{lw:Math.max(3,R*.009)}); }
  ctx.restore(); shape(p,null,{lw});
  stroke([[-.46*R,-1.05*R],[.46*R,-1.05*R]],{lw:lw*.75}); }
/* pot sliced open: clay wall, water inside */
function potCut(R,t,{water=COOL,level=-.55,wave=1}={}){
  shape(potPath(R),CLAY,{lw:R*.026,off:0}); const c=cavity(R); ctx.save(); ctx.clip(c); ctx.fillStyle='#FCE9C8'; ctx.fillRect(-R*1.2,-R*1.4,R*2.4,R*2.6);
  const q=new Path2D(); q.moveTo(-R,R*1.2); for(let i=0;i<=20;i++)q.lineTo(-R+i*R*.1,level*R+Math.sin(i*.9+t*4)*R*.012*wave); q.lineTo(R,R*1.2); q.closePath(); shape(q,water,{lw:R*.018,off:0}); ctx.restore(); shape(c,null,{lw:R*.02,off:0});
  ctx.save(); ctx.fillStyle=CLAYD; for(let i=0;i<70;i++){ const a=rnd(i,61)*6.28, k=.9+rnd(i,62)*.06; const x=Math.cos(a)*R*k,y=Math.sin(a)*R*k*.93; if(y>-R*.72){ ctx.beginPath(); ctx.arc(x,y,R*.011*(1+rnd(i,63)),0,7); ctx.fill(); } } ctx.restore(); }
/* three-legged iron stand under a pot of radius R centred at 0,0 */
function stand(R){ const y=R*.86, h=R*.52; stroke([[-R*.5,y],[-R*.62,y+h]],{lw:R*.075}); stroke([[R*.5,y],[R*.62,y+h]],{lw:R*.075}); stroke([[0,y],[0,y+h*1.08]],{lw:R*.075}); const e=new Path2D(); e.ellipse(0,y,R*.56,R*.09,0,0,7); shape(e,C.steelDark,{lw:R*.04,off:0}); }
/* little packet of heat */
function heat(x,y,r,t,i=0){ const p=new Path2D(), n=9; for(let k=0;k<n*2;k++){ const a=k*Math.PI/n+t*1.6+i, q=k%2?r*.68:r*(1.12+.1*Math.sin(t*9+i+k)); k?p.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q):p.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q); } p.closePath(); shape(p,C.red,{lw:5,off:0}); ctx.fillStyle=C.mustard; ctx.beginPath(); ctx.arc(x,y,r*.42,0,7); ctx.fill(); }
/* moving air */
function wind(t,ys,{x0=-160,x1=1240,color=C.white,lw=12,alpha=.9,speed=1,len=300,bend=0}={}){ ys.forEach((y,i)=>{ const L=len*(.7+.6*rnd(i,81)), W2=x1-x0+L*2, h=x0-L+((t*speed*760*(.8+.4*rnd(i,82))+rnd(i,83)*W2)%W2), pts=[]; for(let k=0;k<=14;k++){ const x=h+k*L/14; pts.push([x,y+Math.sin(x*.011+i*2)*16+bend*Math.sin(clamp((x-x0)/(x1-x0))*Math.PI)]); } stroke(pts,{lw,color,alpha}); }); }
function flake(x,y,r,rot=0,color=C.white){ for(let i=0;i<3;i++){ const a=rot+i*Math.PI/3, c=Math.cos(a), s=Math.sin(a); stroke([[x-c*r,y-s*r],[x+c*r,y+s*r]],{lw:r*.2,color}); for(const d of [-1,1]) for(const b of [-1,1]){ const px=x+c*r*.62*d,py=y+s*r*.62*d,a2=a+(d<0?Math.PI:0)+b*.8; stroke([[px,py],[px+Math.cos(a2)*r*.3,py+Math.sin(a2)*r*.3]],{lw:r*.16,color}); } } }
function cross(x,y,r,p){ if(p<=0)return; const a=ease.out(span(p,0,.5)), b=ease.out(span(p,.4,1)); stroke([[x-r,y-r],[lerp(x-r,x+r,a),lerp(y-r,y+r,a)]],{lw:34}); stroke([[x-r,y-r],[lerp(x-r,x+r,a),lerp(y-r,y+r,a)]],{lw:20,color:C.red}); if(b>0){ stroke([[x+r,y-r],[lerp(x+r,x-r,b),lerp(y-r,y+r,b)]],{lw:34}); stroke([[x+r,y-r],[lerp(x+r,x-r,b),lerp(y-r,y+r,b)]],{lw:20,color:C.red}); } }
function plug(t){ const p=new Path2D(); p.roundRect(-70,-60,140,120,26); stroke([[0,60],[0,120],[-46,150+Math.sin(t*4)*6],[-20,196],[40,186]],{lw:18}); shape(p,C.white); stroke([[-32,-64],[-32,-116]],{lw:20,color:C.ink}); stroke([[32,-64],[32,-116]],{lw:20,color:C.ink}); const b=path([[12,-40],[-26,8],[-2,8],[-12,42],[28,-8],[4,-8]]); shape(b,C.mustard,{lw:6,off:0}); }
function ice(){ shape(path([[-84,-40],[0,-86],[84,-40],[84,52],[0,100],[-84,52]]),'#BDE6EE',{off:6}); stroke([[-84,-40],[0,4],[84,-40]],{lw:8}); stroke([[0,4],[0,100]],{lw:8}); stroke([[-58,2],[-58,40]],{lw:10,color:C.white}); stroke([[24,40],[56,24]],{lw:10,color:C.white}); }
function spoon(s,{water=COOL,fill=1}={}){ shape(rrect(s*.42,-s*.07,s*1.15,s*.14,s*.07),C.steelDark,{lw:Math.max(4,s*.05),off:0}); const e=new Path2D(); e.ellipse(0,0,s*.56,s*.36,0,0,7); shape(e,C.steel,{lw:Math.max(4,s*.06),off:0}); if(fill>.03){ const w=new Path2D(); w.ellipse(0,s*.02,s*.42*fill,s*.24*fill,0,0,7); shape(w,water,{lw:Math.max(3,s*.035),off:0}); } }
/* steel lota, cut open */
function lota(R,t){ const o=new Path2D(), m=(x,y)=>[x*R,y*R]; o.moveTo(...m(-.78,-1.18)); o.lineTo(...m(.78,-1.18)); o.quadraticCurveTo(...m(.72,-.98),...m(.52,-.86)); o.bezierCurveTo(...m(.98,-.62),...m(1.08,-.2),...m(1.0,.16)); o.bezierCurveTo(...m(.9,.62),...m(.6,.84),...m(.44,.86)); o.lineTo(...m(.5,1.0)); o.lineTo(...m(-.5,1.0)); o.lineTo(...m(-.44,.86)); o.bezierCurveTo(...m(-.6,.84),...m(-.9,.62),...m(-1.0,.16)); o.bezierCurveTo(...m(-1.08,-.2),...m(-.98,-.62),...m(-.52,-.86)); o.quadraticCurveTo(...m(-.72,-.98),...m(-.78,-1.18)); o.closePath(); shape(o,C.steel,{lw:R*.035,off:5});
  const c=lotaIn(R); ctx.save(); ctx.clip(c); ctx.fillStyle='#EAF0F0'; ctx.fillRect(-R*1.2,-R*1.3,R*2.4,R*2.4); ctx.fillStyle=WARM; const q=new Path2D(); q.moveTo(-R*1.1,R*1.1); for(let i=0;i<=22;i++)q.lineTo(-R*1.1+i*R*.1,-R*.55+Math.sin(i*.9+t*4)*R*.012); q.lineTo(R*1.1,R*1.1); q.closePath(); shape(q,WARM,{lw:R*.022,off:0}); ctx.restore(); shape(c,null,{lw:R*.024,off:0}); }
function lotaIn(R){ const c=new Path2D(), m=(x,y)=>[x*R,y*R]; c.moveTo(...m(-.6,-1.18)); c.lineTo(...m(.6,-1.18)); c.quadraticCurveTo(...m(.52,-.96),...m(.38,-.82)); c.bezierCurveTo(...m(.82,-.58),...m(.92,-.2),...m(.86,.12)); c.bezierCurveTo(...m(.76,.52),...m(.5,.72),...m(.34,.74)); c.lineTo(...m(-.34,.74)); c.bezierCurveTo(...m(-.5,.72),...m(-.76,.52),...m(-.86,.12)); c.bezierCurveTo(...m(-.92,-.2),...m(-.82,-.58),...m(-.38,-.82)); c.quadraticCurveTo(...m(-.52,-.96),...m(-.6,-1.18)); c.closePath(); return c; }
function cloud(x,y,k,col){ const p=new Path2D(); p.moveTo(x-190*k,y+60*k); p.bezierCurveTo(x-270*k,y+50*k,x-250*k,y-50*k,x-160*k,y-44*k); p.bezierCurveTo(x-140*k,y-140*k,x-10*k,y-150*k,x+20*k,y-80*k); p.bezierCurveTo(x+80*k,y-130*k,x+180*k,y-90*k,x+170*k,y-20*k); p.bezierCurveTo(x+260*k,y-20*k,x+260*k,y+60*k,x+190*k,y+60*k); p.closePath(); shape(p,col,{lw:9,off:0}); }
/* water leaving a pot of radius R at (x,y) as vapour; dir = drift to the right */
function vapour(x,y,R,t,{amount=1,dir=1,r=30,reach=1}={}){ const n=Math.round(26*amount); for(let i=0;i<n;i++){ const life=1.2+rnd(i,91)*.8, q=((t+rnd(i,92)*7)/life)%1, a=-Math.PI*.5+(rnd(i,93)-.4)*2.5, ex=x+Math.cos(a)*R*1.05, ey=y+Math.sin(a)*R*.9+R*.12; const px=ex+(Math.cos(a)*90+dir*330)*q*reach, py=ey+(Math.sin(a)*60-150)*q*reach+Math.sin(t*3+i*2)*12*q; ctx.save(); ctx.globalAlpha*=Math.min(1,q*7)*Math.pow(1-q,.75); shape(circle(px,py,r*(.45+.85*q)*(.7+.6*rnd(i,94))),FOG,{lw:5,off:0}); ctx.restore(); } }

/* ----- scenes ----- */
SCENES.hook=s=>{
  const t=s.T, bi=s.word('h1','bijli'), ba=s.word('h1','baraf'), ma=s.word('h1','matke'), th=s.word('h1','thanda'); bg('#FFC845'); rays(540,880,'#FF8A3D',{rot:s.t*.06,alpha:.42,n:20});
  shape(rrect(-140,1210,1380,1400,0),C.brown,{off:0}); for(let i=0;i<9;i++) stroke([[-140+i*170,1212],[-220+i*200,2400]],{lw:6,alpha:.35});
  const hop=ma>0?Math.abs(Math.sin(span(ma,0,.42)*Math.PI))*70:0, sq=ma>0?1+.05*Math.exp(-Math.max(0,ma-.42)*6)*Math.sin(Math.max(0,ma-.42)*26):1;
  const S=lerp(.86,1.1,ease.io(span(ma,-.1,.35)));
  at(540,870-hop,{s:S*sq},()=>{ stand(270); pot(270,t,{wet:.5*span(th,0,.4),beads:span(th,0,.3)}); });
  const out=1-ease.in(span(ma,-.12,.14));
  if(bi>-.15&&out>0) at(235,430,{s:pop(bi,-.15)*out,r:-.08},()=>{ plug(t); cross(0,0,104,span(bi,.12,.45)); });
  if(ba>-.15&&out>0) at(845,430,{s:pop(ba,-.15)*out,r:.08},()=>{ ice(); cross(0,8,104,span(ba,.12,.42)); });
  if(th>-.05){ tag('THANDA KAISE?',540,355,112,{fill:COOL,s:pop(th,-.05),r:-.04}); for(let i=0;i<6;i++){ const a=i*1.05+t*.4, k=pop(th,.04*i); if(k>0) at(540+Math.cos(a)*(i%2?430:400),850+Math.sin(a)*330,{s:k},()=>flake(0,0,40,t+i)); } }
};
SCENES.geela=s=>{
  const t=s.T, de=s.word('g1','dekh'), ba=s.word('g1','baahar'), ge=s.word('g1','geela'), le=s.word('g2','Leak'); bg('#2C6E8F'); dots(C.white,{alpha:.12,dy:s.t*24});
  const z=lerp(.72,1,ease.out(span(s.t,0,.5)))*(1+.06*ease.io(span(de,0,.7))), wet=.95*ease.io(span(ba,-.15,ge<0?ba-ge+.35:.9));
  shape(rrect(-140,1290,1380,1400,0),'#1C4C66',{off:0});
  if(le>-.3){ const k=ease.out(span(le,-.3,.7)), e=new Path2D(); e.ellipse(540,1300,470*k,66*k,0,0,7); shape(e,COOL,{lw:8,off:0}); }
  at(540,860,{s:z},()=>pot(410,t,{wet,beads:span(ge,-.4,.3)*1.15}));
  /* magnifier travels to the wall */
  if(de>-.2&&ge<.05){ const q=ease.io(span(de,-.2,.45)), x=lerp(1120,700,q)+Math.sin(t*3)*10, y=lerp(420,820,q)+Math.cos(t*3.4)*10; stroke([[x+92,y+92],[x+210,y+215]],{lw:46}); stroke([[x+92,y+92],[x+210,y+215]],{lw:26,color:C.mustard}); ctx.save(); ctx.globalAlpha=.3; ctx.fillStyle=C.white; ctx.fill(circle(x,y,122)); ctx.restore(); shape(circle(x,y,122),null,{lw:24}); stroke([[x-74,y-20],[x-44,y-66]],{lw:14,color:C.white}); }
  if(ge>0&&le<-.05) tag('GEELA!',790,420,112,{fill:COOL,s:pop(ge,0),r:.06});
  if(le>-.05){ const c=span(le,-.05,.3), pts=[[640,560],[590,680],[668,770],[600,890],[660,990],[620,1090]], n=Math.max(2,Math.ceil(c*pts.length)); stroke(pts.slice(0,n),{lw:20}); at(790,410,{s:pop(le,-.05),r:.05},()=>tag('LEAK?',0,0,136,{fill:C.red,color:C.white}));
    for(let i=0;i<4;i++){ const q=((t*1.5+i/4)%1); drop(628+Math.sin(i*5)*22,1080+q*q*200,17,{sy:1.2}); } }
};
/* the clay wall, enormously enlarged */
const PORES=[[405,.0],[545,.35],[690,.12],[835,.5],[985,.22],[1120,.42]];
function pore(y,i,x0,x1){ const pts=[]; for(let k=0;k<=26;k++){ const u=k/26; pts.push([lerp(x0,x1,u),y+Math.sin(u*7.5+i*2.1)*26*Math.sin(u*Math.PI)+Math.sin(u*17+i)*9*Math.sin(u*Math.PI)]); } return pts; }
SCENES.chhed=s=>{
  const t=s.T, no=s.word('p1','Nahi'), mi=s.word('p1','Mitti'), ch=s.word('p1','chhed'), an=s.word('p1','anginat'), pa=s.word('p1','paani'), ri=s.word('p1','rista'); bg('#F6B14A');
  if(mi<-.02){ bg('#D94A35'); rays(540,760,C.ink,{alpha:.12,rot:s.t*.2}); at(540,760,{s:1+.05*Math.exp(-no*6)*Math.sin(no*40)},()=>{ tag('LEAK',0,0,250,{fill:C.white}); cross(0,0,200,span(no,.02,.34)); }); return; }
  const z=ease.out(span(mi,-.02,.45)); ctx.save(); ctx.translate(540,800); ctx.scale(lerp(2.2,1,z),lerp(2.2,1,z)); ctx.translate(-540,-800);
  const X0=360, X1=760;
  const w=new Path2D(); w.rect(-700,-900,700+X0,4200); shape(w,COOL,{lw:0,off:0}); for(let i=0;i<26;i++){ const y=((rnd(i,101)*1700-t*40*(1+rnd(i,102)))%1700+1700)%1700-100; ctx.save(); ctx.globalAlpha=.5; ctx.strokeStyle=C.white; ctx.lineWidth=6; ctx.stroke(circle(-120+rnd(i,103)*430,y,10+rnd(i,104)*16)); ctx.restore(); }
  shape(rrect(X0,-900,X1-X0,4200,0),CLAY,{off:0,lw:12});
  ctx.save(); for(let i=0;i<120;i++){ ctx.fillStyle=i%3?CLAYD:'#E89A6C'; ctx.beginPath(); ctx.ellipse(X0+16+rnd(i,105)*(X1-X0-32),rnd(i,106)*1700-60,7+rnd(i,107)*13,5+rnd(i,108)*8,rnd(i,109)*3,0,7); ctx.fill(); } ctx.restore();
  /* extra tiny pores */
  const more=span(an,0,.8); for(let i=0;i<46*more;i++){ const x=X0+26+rnd(i,111)*(X1-X0-52), y=rnd(i,112)*1500; ctx.fillStyle=C.ink; ctx.beginPath(); ctx.ellipse(x,y,9+rnd(i,113)*9,6+rnd(i,114)*5,rnd(i,115)*3,0,7); ctx.fill(); }
  const dig=span(ch,-.55,.25), flow=ease.io(span(pa,-.1,pa-ri+.35));
  PORES.forEach(([y,d],i)=>{ const pts=pore(y,i,X0-6,X1+6), n=Math.ceil(clamp(dig*1.7-d)*pts.length); if(n>1){ stroke(pts.slice(0,n),{lw:50}); stroke(pts.slice(0,n),{lw:34,color:'#5A2416'}); }
    const f=clamp(flow*1.7-d), m=Math.ceil(f*pts.length); if(m>1){ stroke(pts.slice(0,m),{lw:30,color:COOL}); for(let k=0;k<3;k++){ const q=pts[Math.floor(((t*.9+k/3+d)%1)*(m-1))]; ctx.fillStyle=C.white; ctx.globalAlpha=.8; ctx.beginPath(); ctx.arc(q[0],q[1],7,0,7); ctx.fill(); ctx.globalAlpha=1; } }
    const b=span(ri,-.25+d*.5,.35+d*.5); if(b>0){ const g=34*ease.out(b), sl=ease.in(span(ri,.5+d*.4,1.5+d*.4))*70; drop(X1+18+g*.5,y+sl,g,{lw:7}); } });
  ctx.restore();
  tag('ANDAR',170,300,66,{fill:C.white,s:pop(mi,.35)}); tag('BAAHAR',912,300,62,{fill:C.white,s:pop(mi,.45)});
  if(ch<.02) tag('MITTI',560,620,112,{fill:C.mustard,s:pop(mi,.02)*(1-span(ch,-.12,.02)),r:-.05}); else if(ri<-.1){ tag('CHHED',905,620,94,{fill:C.red,color:C.white,s:pop(ch,.02)*(1-span(ri,-.25,-.1)),r:.05}); arrow(890,700,790,812,span(ch,.15,.4),{lw:18}); }
};
SCENES.udna=s=>{
  const t=s.T, ha=s.word('u1','hawa'), bh=s.word('u1','bhaap'), ud=s.word('u1','uda'), q=s.on('u2'), th=s.word('u2','thanda'); bg(C.sky); dots(C.white,{alpha:.25,dx:-s.t*60});
  shape(rrect(-140,1225,1380,1400,0),'#3E8F8A',{off:0});
  const blow=ease.out(span(ha,-.15,.3)), v=ease.out(span(bh,-.25,.5));
  if(blow>0) wind(t,[330,450,600],{alpha:.95*blow,speed:1.1});
  at(350,850,{s:pop(s.t+.25,0),r:Math.sin(t*5)*.012*blow},()=>{ stand(285); pot(285,t,{wet:.96,beads:1.2*(1-.45*v)}); });
  if(v>0) vapour(350,850,285,t,{amount:v*(1+.35*span(ud,0,.4)),dir:1.35,r:42,reach:lerp(.55,1.25,span(ud,-.2,.4))});
  if(blow>0) wind(t+3,[760,930,1090],{alpha:.95*blow,speed:1.2});
  if(ha>-.1&&bh<.02) tag('HAWA →',800,560,96,{fill:C.white,s:pop(ha,-.1),r:-.04});
  if(bh>.02&&q<.02) tag('BHAAP',805,560,120,{fill:C.mustard,s:pop(bh,.02),r:.05});
  if(q>.05) at(815,690,{s:pop(q,.05),r:.06*Math.sin(t*4)},()=>{ shape(circle(0,0,190),C.red,{off:10,lw:11}); text('?',4,14,330,{color:C.white}); });
  if(th>0) tag('THANDA?',815,985,92,{fill:COOL,s:pop(th,0),r:-.05});
};
SCENES.garmi=s=>{
  const t=s.T, ga=s.word('u3','garmi'), an=s.word('u3','andar'), ni=s.word('u3','nikalti'), cx=420, cy=850, R=375; bg(C.night); rays(cx,cy,COOL,{alpha:.1,rot:s.t*.04,n:22});
  const go=ease.io(span(ni,-.25,.75)), water=cooling(go);
  vapour(cx,cy,R,t,{amount:.75,dir:.35,r:30,reach:.7});
  at(cx,cy,{s:lerp(.9,1,ease.out(span(s.t,0,.35)))},()=>potCut(R,t,{water}));
  /* heat packets: wander in the water, then leave through the wall with the vapour */
  const show=ease.back(span(ga,-.1,.3)), lit=an>0&&ni<0?1+.18*Math.sin(t*16):1; if(ga>-.1) for(let i=0;i<17;i++){ const a0=rnd(i,121)*6.28+t*(.4+.5*rnd(i,122))*(i%2?1:-1), r0=Math.sqrt(rnd(i,123))*.62, x=cx+Math.cos(a0)*r0*R, y=cy+R*.12+Math.sin(a0)*r0*R*.72;
    const p=ease.in(span(ni,-.35+i*.04,.18+i*.04)), da=i%2?lerp(-.34,.22,i/16)*Math.PI:Math.PI-lerp(-.34,.22,i/16)*Math.PI, tx=cx+Math.cos(da)*R*1.75, ty=cy+Math.sin(da)*R*1.45; if(p<1&&show>0){ ctx.save(); ctx.globalAlpha=1-span(p,.75,1); heat(lerp(x,tx,p),lerp(y,ty,p),25*show*lit,t,i); ctx.restore(); } }
  const T0=lerp(35,24,go); at(905,0,{s:1},()=>{ ctx.save(); ctx.translate(0,(1-ease.out(span(ga,-.1,.35)))*-1200); thermometer(15,470,540,T0,{min:5,max:42,w:84}); ctx.restore(); });
  if(ni>.1) arrow(842,500,842,800,ease.out(span(ni,0,.6)),{color:COOL,lw:24});
  if(ga>0&&an<.1) tag('GARMI',420,330,120,{fill:C.red,color:C.white,s:pop(ga,0),r:-.04});
  if(ni>0) tag('GARMI BAAHAR',420,300,92,{fill:C.mustard,s:pop(ni,0),r:-.04});
};
SCENES.chammach=s=>{
  const t=s.T, ek=s.word('c1','Ek'), ud=s.word('c1','udkar'), pc=s.word('c1','pachaas'), d=s.word('c1','10'), th=s.word('c1','thanda'); bg(C.cream); dots(C.red,{alpha:.14,dy:-s.t*18});
  const gone=ease.io(span(ud,-.1,.75)), up=ease.io(span(pc,-.3,.05)), y=lerp(720,350,up), k=lerp(1.6,.72,up);
  at(lerp(410,190,up),y,{s:k*pop(ek,-.05)},()=>{ if(gone>0&&pc<1.2) steam(0,-30,190,300,t,{amount:1.1*(1-span(pc,.2,1.1)),r:42,color:FOG}); spoon(230,{fill:1-gone}); });
  tag('1 CHAMMACH',lerp(540,270,up),lerp(1030,480,up),lerp(100,58,up),{fill:C.mustard,s:pop(ek,.12),r:-.03});
  /* exactly fifty spoons: 10 x 5 */
  if(pc>-.1) for(let i=0;i<50;i++){ const c=i%10, r=Math.floor(i/10), st=-.08+i*.0125, cold=ease.io(span(d,-.15+c*.045+r*.03,.2+c*.045+r*.03)), a=pop(pc,st,.22), bump=cold>0&&cold<1?1+.25*Math.sin(cold*Math.PI):1; if(a>0) at(113+c*95,630+r*135,{s:a*bump,r:Math.PI/2+Math.sin(t*3+c*.6+r)*.05},()=>spoon(60,{water:cooling(cold)})); }
  if(pc>.1&&d<-.02) tag('50 CHAMMACH',785,390,72,{fill:C.white,s:pop(pc,.1),r:.03});
  if(d>-.02){ at(775,390,{s:pop(d,-.02)*(1+.025*Math.sin(t*8)),r:.04},()=>tag('−10°',0,0,164,{fill:COOL})); if(th>0) for(const [i,x,yy] of [[0,560,300],[1,985,285],[2,568,485],[3,990,495]]) at(x,yy,{s:pop(th,i*.05)},()=>{ shape(circle(0,0,42),COOL,{lw:6,off:0}); flake(0,0,28,t+i); }); }
};
SCENES.steel=s=>{
  const t=s.T, st=s.word('s0','steel'), ky=s.word('s0','kyun'), on=s.on('s1'), no=s.word('s1','nahi'), pa=s.word('s1','Paani'), ba=s.word('s1','baahar'), ud=s.word('s1','udega'); bg('#6A4478'); rays(540,820,C.pink,{alpha:.13,rot:-s.t*.05});
  shape(rrect(-140,1190,1380,1400,0),'#45294F',{off:0});
  const mv=ease.io(span(pa,-.15,.35)), cx=lerp(540,280,mv), S=lerp(1.35,.78,mv), cy=lerp(800,900,mv), R=300;
  if(st<-.05){ at(540,760,{s:pop(s.t+.2,0),r:Math.sin(t*6)*.06},()=>spoon(290,{fill:1})); text('1',540,1060,210*pop(s.t,.12),{color:C.mustard,outline:C.ink,olw:.12}); }
  else { const shake=st<.5?Math.exp(-st*6)*Math.sin(st*50)*.06:0; at(cx,cy,{s:S*pop(st,-.05),r:shake},()=>{ lota(R,t);
      /* water inside pushes at the steel and bounces back */
      if(on>-.1) for(let i=0;i<12;i++){ const a=-.35+i/11*3.85, q=Math.abs(Math.sin(t*3.4+i*1.7)), rr=lerp(.35,.8,q); const x=Math.cos(a)*R*rr*.98, y=Math.sin(a)*R*rr*.82-R*.02; drop(x,y,17,{lw:5}); if(q>.93){ const w=(q-.93)/.07; stroke([[Math.cos(a-.12)*R*.97,Math.sin(a-.12)*R*.8],[Math.cos(a+.12)*R*.97,Math.sin(a+.12)*R*.8]],{lw:12*w,color:C.red}); } } });
    if(ky>0&&on<0) at(860,430,{s:pop(ky,0),r:.1*Math.sin(t*5)},()=>text('?',0,0,340,{color:C.mustard,outline:C.ink,olw:.12}));
    if(st>0&&ky<0) tag('STEEL',540,330,120,{fill:C.steel,s:pop(st,0),r:-.03});
    if(no>-.05) tag('CHHED NAHI',lerp(540,280,mv),lerp(320,500,mv),lerp(120,70,mv),{fill:C.red,color:C.white,s:pop(no,-.05),r:-.04}); }
  if(mv>.05){ const k=pop(pa,.05), X=800, Y=895, Q=218; if(ud>-.4) vapour(X,Y,Q,t,{amount:ease.out(span(ud,-.4,.1)),dir:.25,r:34,reach:.85});
    at(X,Y,{s:k},()=>{ potCut(Q,t,{water:cooling(span(ud,-.1,.55))}); if(ba>-.1) for(let i=0;i<13;i++){ const a=-.3+i/12*3.74, q=ease.io(span(ba,-.1+rnd(i,131)*.25,.55+rnd(i,131)*.3)), rr=lerp(.5,1.06,q), lf=ud>0?1-span(ud,rnd(i,132)*.2,.35+rnd(i,132)*.4)*(.8):1; if(q>0) drop(Math.cos(a)*Q*rr,Math.sin(a)*Q*rr*.93,16*Math.min(1,q*3)*lf+1,{lw:5}); } });
    if(ba>0) tag('BAAHAR',800,500,70,{fill:C.mustard,s:pop(ba,0),r:.04}); }
};
SCENES.barsaat=s=>{
  const t=s.T, br=s.word('b1','barsaat'), ge=s.word('b1','geeli'), ka=s.word('b1','kam'), ch=s.word('b2','chhutti'), cx=540, cy=900, R=262; bg('#7E9CA8');
  const rain=ease.out(span(br,-.3,.2)); ctx.save(); ctx.strokeStyle='#D7ECF2'; ctx.lineCap='round'; ctx.lineWidth=8; ctx.globalAlpha=.9; ctx.beginPath(); for(let i=0;i<64*rain;i++){ const x=-140+rnd(i,141)*1380, sp=1300+rnd(i,142)*500, y=((t*sp+rnd(i,143)*1900)%1900)-60; ctx.moveTo(x,y); ctx.lineTo(x-14,y+58); } ctx.stroke(); ctx.restore();
  shape(rrect(-140,1215,1380,1400,0),'#4E6C78',{off:0}); for(let i=0;i<9;i++){ const q=(t*1.6+rnd(i,144)*3)%1, e=new Path2D(); e.ellipse(-60+i*150,1255+rnd(i,145)*22,70*q+4,14*q+1,0,0,7); ctx.save(); ctx.globalAlpha=(1-q)*rain; shape(e,null,{lw:6,ink:'#D7ECF2'}); ctx.restore(); }
  [[120,290,1.05],[560,250,1.3],[980,300,1.1]].forEach(([x,y,k],i)=>cloud(x+Math.sin(t*.8+i*2)*14,lerp(-200,y,ease.out(span(s.t,-.15+i*.07,.42+i*.07))),k,i===1?'#51636D':'#64798A'));
  /* the air is already full of water */
  const n=Math.round(44*ease.out(span(ge,-.35,.4))); for(let i=0;i<n;i++){ const x=70+rnd(i,151)*940+Math.sin(t*1.3+i)*22, y=480+rnd(i,152)*690+Math.cos(t*1.1+i*2)*22; if(Math.hypot((x-cx)/(R*1.2),(y-cy)/(R*1.3))<1)continue; ctx.save(); ctx.globalAlpha=.95; shape(circle(x,y,20+rnd(i,153)*9),COOL,{lw:5,off:0}); ctx.restore(); }
  const zz=span(ch,-.1,.3); at(cx,cy,{s:pop(s.t+.2,0),r:Math.sin(t*1.8)*.03*zz},()=>{ stand(R); pot(R,t,{wet:.98,beads:1.3}); });
  /* only a little gets away: a few drops leave and turn back */
  if(ka>-.3&&ch<0) for(let i=0;i<6;i++){ const a=-2.7+i*.47, q=Math.sin(((t*.9+i*.31)%1)*Math.PI)*62; shape(circle(cx+Math.cos(a)*(R*1.05+q),cy+Math.sin(a)*(R*.98+q),19),FOG,{lw:5,off:0}); }
  if(ge>0&&ka<0) tag('GEELI HAWA',540,480,104,{fill:C.white,s:pop(ge,0),r:-.03});
  if(ka>0&&ch<-.05) tag('KAM UDTA HAI',540,480,96,{fill:C.mustard,s:pop(ka,0),r:.03});
  if(ch>-.05){ const w=Math.sin(ch*7)*.16*Math.exp(-ch*1.6); at(cx,cy-R*.78,{s:Math.min(1.05,pop(ch,-.05)),r:w},()=>{ stroke([[-150,150],[0,-20],[150,150]],{lw:10}); shape(rrect(-215,140,430,170,24),C.white,{off:8}); text('CHHUTTI',0,234,92,{color:C.red}); });
    for(let i=0;i<3;i++){ const q=((t*.55+i/3)%1); text('Z',800+q*120+Math.sin(t*2+i)*14,660-q*200,60+q*70,{color:C.white,outline:C.ink,olw:.16,alpha:span(ch,.1,.4)*Math.sin(q*Math.PI)}); } }
};
function tree(t,sway){ shape(path([[-160,1240],[-60,820],[-90,300],[60,300],[50,820],[120,1240]]),C.brown,{off:0}); for(let i=0;i<13;i++){ const x=-60+rnd(i,161)*430+Math.sin(t*2.6+i)*12*sway, y=190+rnd(i,162)*250; shape(circle(x,y,92+rnd(i,163)*36),i%2?C.leaf:'#4A8740',{lw:8,off:0}); } }
function glass(t,p){ const o=path([[-78,-190],[78,-190],[60,0],[-60,0]]); ctx.save(); ctx.clip(o); ctx.fillStyle='#F2FBFC'; ctx.fillRect(-90,-200,180,210); const y=lerp(0,-150,p); ctx.fillStyle=COOL; ctx.beginPath(); ctx.moveTo(-90,10); for(let i=0;i<=12;i++)ctx.lineTo(-90+i*15,y+Math.sin(i+t*5)*4); ctx.lineTo(90,10); ctx.fill(); ctx.restore(); shape(o,null,{lw:9}); stroke([[-46,-160],[-36,-50]],{lw:10,color:C.white}); }
SCENES.end=s=>{
  const t=s.T, kh=s.word('e1','khuli'), ha=s.word('e1','hawa'), th=s.word('e1','Thoda'), ud=s.word('e1','udega'), ta=s.word('e1','tabhi'), ba=s.word('e1','baaki'), co=s.word('e1','thanda'); bg('#CFE3A0'); rays(950,265,C.mustard,{alpha:.35,rot:s.t*.05,n:16});
  const blow=ease.out(span(kh,-.2,.35)); shape(circle(950,265,92),C.mustard,{off:0}); shape(rrect(-140,1225,1380,1400,0),C.leaf,{off:0}); tree(t,.5+blow);
  if(blow>0) wind(t,[560,690],{alpha:.95*blow,speed:1.05});
  const cx=lerp(540,430,ease.io(span(ta,-.2,.35))), cy=880, R=275, jump=s.on('e1')<.75?Math.abs(Math.sin(span(s.on('e1'),0,.5)*Math.PI))*40:0;
  at(cx,cy-jump,{s:pop(s.t+.2,0)},()=>{ stand(R); pot(R,t,{wet:.97,beads:1.1}); });
  if(ud>-.7) vapour(cx,cy,R,t,{amount:.9*ease.out(span(th,-.1,.6)),dir:.9,r:36,reach:1.05});
  if(blow>0) wind(t+5,[830,1000,1130],{alpha:.95*blow,speed:1.15});
  if(s.on('e1')<.75) tag('LAGBHAG!',560,480,110,{fill:C.white,s:pop(s.on('e1'),.05)*(1-span(s.on('e1'),.62,.75)),r:-.05});
  if(kh>-.05&&th<-.02) tag('KHULI HAWA',620,470,104,{fill:C.mustard,s:pop(kh,-.05),r:-.03});
  if(th>-.02&&ba<-.05) tag('THODA UDA',640,460,108,{fill:C.white,s:pop(th,-.02),r:.03});
  if(ta>-.05) at(850,1200,{s:pop(ta,-.05)*1.25},()=>glass(t,ease.io(span(ta,.05,ta-co+.35))));
  if(ba>-.05) tag('BAAKI THANDA',570,460,116,{fill:COOL,s:pop(ba,-.05)*(1+(co>0?.08*Math.exp(-co*5):0)),r:-.03});
  if(co>0) for(let i=0;i<5;i++) at(850+Math.cos(i*1.26+t*.6)*150,1060+Math.sin(i*1.26+t*.6)*190,{s:pop(co,i*.05)},()=>{ shape(circle(0,0,34),COOL,{lw:6,off:0}); flake(0,0,22,t+i); });
};
