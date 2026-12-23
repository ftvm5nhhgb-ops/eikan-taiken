// RaceTV exchange close-ups. Positions derive only from race time and split data.
// Shared drawing vocabulary with the original Odawara front-view illustration.
(()=>{
'use strict';
let water,leg,txt;
let g,time,kit,shade,bib;
const {sin,cos,PI,atan2,sqrt,min,max,abs,hypot}=Math, tau=2*PI,clamp=x=>min(1,max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t,lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t)),plus=([x,y],a,b)=>[x+a,y+b],frac=x=>x-Math.floor(x)
const ink='#302534',line='#613c37',skin='#f5bf91',tan='#d68969',light='#ffdfad',blue='#2150ba',deep='#132c73',sky='#80dbff',white='#fff8e6'
function path(d,c,l=ink,w=.58){let p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}if(l){g.strokeStyle=l;g.lineWidth=w;g.stroke(p)}}
function oval(x,y,a,b,c,r=0){g.beginPath();g.ellipse(x,y,a,b,r,0,tau);g.fillStyle=c;g.fill()}
function at([x,y],r=0){g.save();g.translate(x,y);g.rotate(r)}
function end(){g.restore()}
function grad(x,a,b){let j=g.createLinearGradient(-x,0,x,0);j.addColorStop(0,a);j.addColorStop(1,b);return j}
function joint(a,b,l,r,k){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=min(l+r-.02,max(abs(l-r)+.01,hypot(dx,dy))),c=(d*d+l*l-r*r)/(2*d),s=sqrt(max(0,l*l-c*c))*k,f=atan2(dy,dx)
 return plus(a,c*cos(f)-s*sin(f),c*sin(f)+s*cos(f))
}
function segment(a,b,u,v,m,far,arm=false){
 const d=hypot(b[0]-a[0],b[1]-a[1]);at(a,atan2(b[1]-a[1],b[0]-a[0])-PI/2)
 path('M'+(-u)+' 0 Q0 '+(-u*1.75)+' '+u+' 0 C'+(u+m)+' '+d*.35+' '+v+' '+d*.75+' '+v+' '+d+' Q0 '+(d+v*1.6)+' '+(-v)+' '+d+' C'+(-v)+' '+d*.68+' '+(-u-m*.75)+' '+d*.47+' '+(-u)+' 0',far?'#d99270':skin,line,.54)
 path('M'+u+' 0 Q'+(u+m*.64)+' '+d*.34+' '+v+' '+d+' L'+(-v*.4)+' '+d+' Q'+(u*.95)+' '+d*.58+' '+(u*.35)+' 0Z',far?'#ad6354':tan,null)
 path('M'+(-u*.74)+' 1 Q'+(-u-m*.42)+' '+d*.3+' '+(-v*.8)+' '+d*.83+' Q'+(-u*.76)+' '+d*.31+' '+(-u*.4)+' 1Z',far?skin:light,null)
 end()
}
function head(R){
 const B=R.B,look=R.look,turn=R.turn,side=abs(turn),sgn=turn<0?-1:1
 let n=R.n
 at(n,(B?-.035:.035)*look+R.fat*.16)
 g.scale(sgn,1-.19*R.fat)
 let cheek=10+side*1.6
 path('M-10 -3 Q-10 -14 1 -13 Q11 -13 10 -3 L10 0 L'+cheek+' 2 L10 3 L9.4 7 Q9 10 '+(side*6)+' 11.3 Q-4 10 -8 5Z',grad(11,tan,light),line)
 path('M-8 -4 L4 -8 L-2 0 L-2 5 L4 10 Q-5 8 -8 4Z','#cb785745',null)
 const eye=(x,k)=>{
  at([x,-.5+R.fat*3],0);g.scale(k*(x>0?-1:1),1-R.fat*.65)
  path('M-2.45 0 Q-.2 -1.1 2.2 -.26 Q.7 1.62 -2.45 0',white,line,.33)
  const gaze=(x>0?-1:1)*side*.85+(B&&turn>0?-look*1.9:0)
  oval(gaze,0,.91,.99,ink);oval(gaze+.28,-.3,.24,.24,white)
  path('M-2.5 -2.35 L1.65 -1.64 L2.55 -2.06',null,ink,.85)
  end()
 }
 eye(-4+8.65*side,1)
 if(side<.88)eye(4+6.2*side,max(.28,1-.8*side))
 let mouth=side*7.45
 path('M'+(mouth-2.5)+' 5.4 q2.6 -2.2 4.35 -.15 q-.7 '+(B?1.9:4.5)+' -4.35 .15',B?'#c66a53':'#6a3030',line,.48)
 path('M'+(mouth-1.85)+' 5.45 l3.1 -.16',null,white,.6)
 path('M'+(side*8.3)+' 1 l1 1.5 -1.6 .4',null,'#9d5341',.42)
 let ear=-9+side*7
 path('M'+ear+' 0 c-4 -3 -4 3.8 .4 4.7',skin,line,.5)
 path('M'+(ear-1.7)+' 1 l1.1 1.5',null,tan,.65)
 let hair=B?'#302630':'#211e2b'
 path('M-9 6 L-11 2 L-10 3 L-13 -3 L-11 -2 L-14 -8 L-11 -7 Q-11 -11 -5 -13 L-8 -14 L-1 -14 L3 -16 L2 -14 Q8 -15 12 -10 L10 -10 L13 -6 L10 -7 L10 -4 L7 -8 L8 -4 L4 -7 Q3 -5 0 -4 L1 -8 L-3 -4 L-3 -1 L-6 -3 L-8 -1Z',hair,ink,.48)
 path('M-11 -7 Q-4 -15 6 -11 L3 -10 L8 -9 L-1 -9 L-6 -6 L-4 -9Z',B?'#5d4543':'#494154',null)
 for(let j=0;j<5;j++)path('M'+(-10+j*3)+' -9 l3 -2',null,'#ffdfaa48',.56)
 if(!B){g.translate(0,R.fat*2.5);path('M-11 -5 Q0 -7 10 -5 L10 -3.6 Q0 -5.9 -11 -3Z','#eaf5f2',null);path('M-10 -4 Q-16 -1 -19 '+(-4+2*sin((27-21*R.fat)*time)),null,white,1.36)}
 if(R.helper){
 path('M-11 -5 Q-11 -17 1 -16 Q11 -15 11 -6 Q2 -8 -11 -5Z',white);
 path('M-10 -6 Q3 -10 16 -5 L12 -4 Q4 -7 -10 -5Z',kit);
 }
 oval(-.7,3.5,.42,1.12,'#fff6dcdd')
 end()
}
function body(R){
 let [x,y]=R.h,[cx,cy]=R.c,[nx,ny]=R.n,q=R.twist
 at([x,y],0)
 let a=cx-x,b=cy-y,h=nx-x,k=ny-y,w=10+q*7
 path('M'+(a-10)+' '+b+' L'+(h-6)+' '+(k+2)+' L'+(h+4)+' '+(k+5)+' L'+(a+7)+' '+(b+8)+'Z',skin,line)
 path('M'+(a-7)+' '+b+' L'+(h-4)+' '+(k+5)+' L'+(h+4)+' '+(k+9)+'Z',tan,null)
 at([a,b],atan2(a,-b));g.scale(1,hypot(a,b)/44)
 path('M-'+w+' 3 Q-'+w+' -4 -7 -4 Q1 10 7 -4 Q'+w+' -4 '+w+' 4 Q'+(w+1)+' 12 11 25 L12 43 Q0 49 -12 43 L-11 25Z',R.extra?grad(14,'#68182c','#d34150'):grad(14,shade,kit))
 path('M-'+(w-3)+' 4 Q-3 22 -9 38 L7 33 L-6 43 L-12 42Z','#162e77',null)
 path('M-7 -4 Q0 9 7 -4',null,sky,1.1)
 path('M-'+(w-1)+' 9 L-9 27 L-10 42',null,sky,1.8)
 path('M-7 27 L9 24 L1 29 L8 28 L-8 34',null,'#7cb9ff8c',.76)
 let off=R.turn*5
 at([off,14],.01);g.scale(.55+.45*q,1)
 path('M-9 0 L9 0 L9 13 L-9 13Z',white,ink,.4)
 g.fillStyle=deep;g.font=R.helper?'bold 7px sans-serif':'bold 10px sans-serif';g.textAlign='center';g.fillText(R.helper?'給水':String(leg+(R.B?1:0)),0,10)
 end();end()
 path('M-11 -3 Q0 0 11 -4 L12 9 L-11 11Z',R.extra?'#821f32':shade)
 path('M-10 -1 Q0 2 11 -2',null,'#5773bb',1)
 end()
 head(R)
}
function band(d,s=1){
 for(let [c,w] of [['#552036',6.4],['#bb1724',5.8],['#ff4b30',4.5],['#ffd688',.75]])path(d,null,c,w*s)
}
function key(t,v){
 for(let i=1;i<v.length;i++)if(t<v[i][0])return lerp(v[i-1].slice(1),v[i].slice(1),ease((t-v[i-1][0])/(v[i][0]-v[i-1][0])))
 return v.at(-1).slice(1)
}
function legs(R,k){
 let {phase,dir,h,run,B}=R,p=phase+(k<0?PI:0),r=cos(p),v=sin(p)
 let start=plus(h,k*7,3)
 let knee=plus(start,dir*32*r*run-k*2*run,40-run*(17*max(0,r)**2+5*max(0,-r)**2))
 let lift=run*(33*max(0,-v)**1.6+17*max(0,-r)**2+8*max(0,r)**2)
 let foot=[k*(10-4*run)+dir*run*(40*r-26*max(0,-v)), -10-lift+run*10*r]
 let far=r<0
 function shoe(){
 at(foot,dir*.53+k*.09+run*.2*v)
 let base=B?'#f35336':'#21bfd2'
 path('M-4 -3 L4 -4 Q6 0 6 7 Q5 12 -6 9 Q-8 3 -4 -3Z',base)
 path('M-6 5 Q0 8 6 5 L6 9 Q0 12 -6 9Z',v<-.4?ink:white)
 path('M-3 0 L3 1 M-3 2 L3 3 M-4 -2 L3 -1',null,white,.82)
 end()}
 function shin(){segment(knee,foot,4.8,2.65,3.2,far);shoe()}
 if(v<0)shin()
 segment(start,knee,8.15,5.02,1.45,far)
 if(v>=0)shin()
 oval(...knee,4.92,5,far?'#d99270':skin)
 oval(knee[0]-1,knee[1]-1,2.8,1.6,far?skin:light)
 at(start,atan2(start[0]-knee[0],knee[1]-start[1]))
 g.scale(k,1);path('M-7 -4 L7 -5 L10 10 Q4 15 -7 13Z',R.extra?'#811d39':grad(9,kit,shade));path('M8 0 L9 10 L3 12',null,sky,1.2);end()
}
const exchangeStyle=document.createElement('style');
exchangeStyle.textContent='.tv-canvas-wrap.ts-exchange :is(.tvx-board,.tvx-cam,.tv-art3,.tv-flash,.tvx-flash){visibility:hidden!important}';
document.head.append(exchangeStyle);
const unit=(t,start,duration)=>ease((t-start)/duration);
const shadeLine=(p,c,w)=>path(p,null,c,w);
const local=(r,[x,y])=>[(x-r.x)/r.s,(y-r.y)/r.s];
const world=(r,[x,y])=>[r.x+x*r.s,r.y+y*r.s];
let cached,theme;
function city(){
 if(cached&&theme===water)return cached;
 theme=water;
 const old=g;
 cached=document.createElement('canvas');cached.width=1600;cached.height=860;
 g=cached.getContext('2d');g.translate(160,60);
 let seed=water?1224:1102;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const sky=g.createLinearGradient(0,-50,0,440);
 sky.addColorStop(0,'#6fafda');sky.addColorStop(.67,'#fff5df');sky.addColorStop(1,'#afc6ca');
 rect(-160,-60,1600,860,sky);
 for(let i=0;i<21;i++)oval(rnd()*1600-160,10+rnd()*135,30+rnd()*140,3+rnd()*9,'#fffffb66',-.07);
 for(let i=0;i<3;i++){
  let p='M-160 400';
  for(let x=-160;x<=1450;x+=15)p+=' L'+x+' '+(130+40*i+26*sin(x*.014+i)+43*cos((x-670)*.006)+rnd()*12);
  path(p+' L1450 420Z',['#94abb9','#748e9a','#486574'][i],null);
 }
 for(let j=-1;j<2;j+=2){
  at([640,0]);g.scale(j,1);
  for(let k=0;k<10;k++){
   let x=135+k*70,y=205-110*rnd(),w=50+rnd()*75;
   rect(x,y,w,350-y,'#d5c6b0');rect(x+w*.6,y,w*.4,350-y,'#8f9394');
   path('M'+(x-7)+' '+y+'l14 -15h'+(w-12)+'l13 15Z','#536173',null);
   for(let h=y+9;h<320;h+=34)for(let v=x+5;v<x+w-14;v+=21){rect(v,h,15,19,'#516072');rect(v,h,14,3,'#ecdaba')}
  }
  for(let k=0;k<11;k++){
   let x=125+rnd()*700,y=80+rnd()*135;
   shadeLine('M'+x+' 340 L'+x+' '+y,'#5f524c',7);
   for(let i=0;i<18;i++){
    let v=(rnd()-.5)*120;
    shadeLine('M'+x+' '+(y+95)+'l'+v*.62+' -54 l'+v*.38+' '+(-52*rnd()-26),'#665857',1+rnd()*2);
   }
  }
  for(let i=0;i<4;i++){
   let x=245+159*i,y=126-46*i;
   rect(x,y,9,375,'#485465');rect(x-15,y+20,44,4,'#414859');
   for(let h=0;h<3;h++)shadeLine('M'+x+' '+(y+h*13)+'q97 18 159 -46','#485362',1.6);
  }
  end()
 }
 const road=g.createLinearGradient(0,308,0,755);
 road.addColorStop(0,'#9c9ea0');road.addColorStop(1,'#485365');
 rect(-160,308,1600,500,road);
 for(let j of [-1,1]){
  at([640,0]);g.scale(j,1);
  path('M90 317L815 404V590Z','#c4c3bd',null);
  path('M80 319 L780 618 L780 644Z','#fff9e2',null);
  for(let i=0;i<98;i++){
   let u=i/98,x=85+u*735,y=337+89*u+20*rnd(),f=.24+.96*u;
   at([x,y]);g.scale(f,f);
   const col=['#cb5752','#384867','#d5dcdd','#235886','#4b535b','#825655','#1c263c','#dfa43f'][i%8];
   path('M-16 0L-13 -65 Q-9 -83 12 -72 L20 -4Z',col);
   oval(0,-86,10,14,'#f4c598');oval(1,-93,11,9,'#333442');
   if(i%3)path('M-9 -86L8 -84L7 -76L-7 -76Z',white,null);
   if(i%4===0){
    shadeLine('M-15 -44 L-26 -90',col,8);
    shadeLine('M-26 -84 L-41 -138','#fefbf4',1.8);
    path('M-41 -138l-34 -7 6 21 34 8Z',i%12?'#fffced':'#cc363f',null);
    if(i%12)oval(-54,-131,6,5,'#c13449');
   }
   end()
  }
  for(let i=1;i<14;i++){
   let x=70+57*i,y=330+i*10.5;
   path('M'+x+' '+y+'l57 10v'+(6+i*2)+'l-57 -12Z',i%3===0?'#2a5170':'#f8f7e7','#81929f',1);
  }
  for(let i=1;i<9;i++){
   at([96+97*i,346+28*i]);g.scale(.24+i*.1,.24+i*.1);
   path('M-16 0L-2 -57H2L14 0Z','#ed5731');path('M-7 -33H7L9 -24H-9Z',white,null);
   rect(-21,-3,42,6,'#363645');end();
  }
  end()
 }
 for(let i=0;i<1400;i++)rect(-160+rnd()*1600,355+440*rnd(),1+rnd()*7,1,'#e9ebed26');
 if(!water){
  rect(194,53,892,54,'#173859');rect(194,104,892,5,'#c43b37');
  for(let x of [194,1070])rect(x,52,16,331,'#e8e2d4');
  g.font='bold 27px sans-serif';g.fillStyle='white';g.textAlign='center';g.fillText('中 継 所',697,90);
 }
 g=old;return cached;
}
function person(B,t){
 const side=B?1:-1;
 const carrier=water?B:!B,run=carrier?1-.89*unit(t,.28,1.7):water?1:.1+.9*unit(t,-2,1.5);
 const phase=tau*((B?.09:.53)+1.45*(carrier?t-.35*max(0,t-.36)**1.42:water?t:max(t,-2)));
 const travel=carrier?unit(t,.32,2.2):0;
 const s=3.18*(1-.21*(carrier?unit(-t,.78,1.8):0)-.39*travel+.09*(!carrier?unit(t,.58,1.5):0));
 const x=640+side*(132+(carrier?138*unit(-t,.6,1.96)+194*travel:70*unit(-t,.58,1.58)-126*unit(t,.62,2.12)));
 const y=268+127*s,look=unit(t,-1.86,1.1)*(1-unit(t,.27,.76)),turn=-side*(.05+.67*look);
 const fat=!water&&!B?unit(t,.48,1.32):0;
 const h=[sin(phase)*1.25,-93+2.5*run*cos(2*phase)+fat*6],c=plus(h,turn*6+sin(phase)*1.3,-44+fat*18),n=plus(c,turn*3,-17+fat*9);
 if(water&&!B)n[1]-=3*unit(t,.66,.6)*(1-unit(t,1.98,.38));
 return {B,x,y,s,h,c,n,fat,turn,phase,run,dir:-side*.13,twist:1-abs(turn)*.36,look,helper:water&&B};
}
function draw(r,fn){at([r.x,r.y]);g.scale(r.s,r.s);fn();end()}
function arm(r,k){
 const {c,phase,turn,run,B,fat}=r;
 const near=k===(B?-1:1),sw=-k*cos(phase)*run;
 const a=plus(c,k*(15-abs(turn)*3),2+sw);
 let hand=plus(c,k*(17-10*sw),22-16*sw+fat*28);
 return {k,near,a,hand,elbow:plus(a,k*(6+sw*4),25+sw*4),open:0};
}
// Solve the elbow in the athlete's plane. Keep the palm fixed to the object.
function reach(r,f,point,w,opening){
 const grip=local(r,point),a=f.a,k=f.k;
 const wrist=plus(grip,-k*2,2);
 const target=lerp(f.hand,wrist,w);
 let delta=target[0]-a[0],dy=target[1]-a[1];
 const side=delta>0?1:-1;
 const h=hypot(delta,dy);
 const bend=joint(a,target,max(22,h*.535),max(21,h*.505),side);
 if(!water&&!f.near){
   // Outer arm across the chest: keep the elbow below the cloth.
   bend[0]-=side*4;
   bend[1]+=8;
 }
 const elbow=plus(a,k*10,23);
 // Avoid the mirror branch when a foreshortened forearm crosses the elbow.
 f.elbow=lerp(f.elbow,lerp(elbow,bend,unit(abs(delta),6,19)),w);
 f.hand=target;f.open=opening*w;
}
function sleeve(a,b,width){
 const p='M'+a+' L'+b;
 shadeLine(p,'#101f35',width+1.1);shadeLine(p,shade,width);
 shadeLine('M'+plus(a,2,0)+' L'+plus(b,2,0),kit,width*.48);
 shadeLine('M'+plus(a,3,0)+' L'+plus(b,3,0),'#e9f5ff',.9);
}
function figure(r){
 draw(r,()=>{
  const k=cos(r.phase)>0?1:-1;legs(r,-k);legs(r,k);
  for(const f of r.arms)if(r.helper)sleeve(f.a,f.elbow,11);
  else segment(f.a,f.elbow,5,3.6,1,false);
  body(r);
  if(!water){
    for(const f of r.arms)if(!f.near){
      const v=lerp(f.a,f.elbow,.11);
      segment(v,f.elbow,4.86,3.65,.9,false);
      oval(...v,4.57,4.21,skin);
    }
  }
  if(r.helper){
   path('M'+plus(r.c,-1,3)+'l2 40',null,white,.7);
   path('M'+plus(r.c,-8,-5)+'q7 9 16 0l-2 6 -12 1Z',shade);
  }
  if(water&&!r.B)band('M'+plus(r.c,-10,-3)+'Q'+plus(r.c,-7,14)+' '+plus(r.h,12,-2));
 })
}
function forearms(r){
 draw(r,()=>{for(const f of r.arms){
  if(r.helper)sleeve(f.elbow,f.hand,8.6);
  else{segment(f.elbow,f.hand,3.65,2.56,1.1,false);oval(...f.elbow,3.5,3.5,skin)}
  if(!r.B&&f.near){
   const w=lerp(f.elbow,f.hand,.73);oval(...w,3.6,3.8,'#192338');oval(...w,2.45,2.7,'#7296ab');
  }
 }})
}
function hands(r){
 draw(r,()=>{for(const f of r.arms){
  const k=f.k,b=f.open;
  at(f.hand);g.scale(k,1);
  path('M-2 -1 Q1 -5 4 -4 L6 -3 L6 2 L2 4 L-2 3Z',skin,line,.65);
  for(let j=0;j<4;j++){
   const len=5.3-j*.38+(4-.61*abs(j-1))*b;
   const y=-2.8+j*1.76;
   const d='M1 '+y+' Q'+(len-1)+' '+(y-.34)+' '+len+' '+(y+(j-1.3)*b*.86);
   shadeLine(d,line,2.05);shadeLine(d,j===3?tan:skin,1.49);
  }
  shadeLine('M-.6 -1 Q1 -5 4 -3.1',line,2.7);shadeLine('M-.6 -1 Q1 -5 4 -3.1',light,1.92);
  end()
 }})
}
function relay(a,b,t){
 const move=unit(t,-1.66,1.29),lift=unit(t,.37,.91),wear=unit(t,1.25,.88);
 const mid=[640,298+3*sin(12*t)];
 const start=world(a,plus(a.c,11,18+4*cos(a.phase)));
 let p=lerp(start,mid,move);
 const h=plus(p,0,1);
 const left=lerp(p,world(b,plus(b.c,-19,7)),unit(t,.24,.49));
 const right=lerp(plus(h,0,27),world(b,plus(b.c,13,24)),unit(t,.27,.48));
 const vl=world(b,plus(b.n,-18,-11)),vr=world(b,plus(b.n,19,-11));
 const done1=world(b,plus(b.c,-10,-3)),done2=world(b,plus(b.h,12,-2));
 const l=lerp(lerp(left,vl,lift),done1,unit(t,1.26,.59));
 const r=lerp(lerp(right,vr,lift),done2,wear);
 // Hands sit on either side of a short, taut bridge of fabric at contact.
 const tip=plus(l,-14,0),receive=plus(l,12*(1-lift),1);
 const lower=lerp(world(a,plus(a.c,-6,28)),plus(tip,-31,61),move);
 reach(a,a.arms[0],tip,1-unit(t,.17,.28),unit(t,.1,.15));
 reach(a,a.arms[1],lower,1-unit(t,.04,.32),unit(t,.06,.18));
 const wrap=unit(t,-1.25,1.07);
 reach(b,b.arms[0],receive,wrap*(1-unit(t,1.84,.36)),1-unit(t,-.24,.18));
 reach(b,b.arms[1],r,unit(t,-.79,.7)*(1-unit(t,2.14,.38)),1-unit(t,-.04,.29));
 return ()=>{
  const hang=1-unit(t,.19,.48);
  const bottom=lerp(plus(l,-25,123),lower,hang);
  const m=lerp(l,r,.53);
  const span=lerp(plus(m,-16+7*sin(t*11),200-36*lift),plus(m,-21,21),wear);
  const back=lerp(plus(m,15,5),plus(m,0,-63),lift);
  if(t<1.5){
   band('M'+l+' Q'+back+' '+r,3.12);
   if(t>1.05)draw(b,()=>head(b));
  }
  const c1=lerp(lerp(bottom,span,.43),plus(l,-7,41),wear);
  const c2=lerp(plus(span,56,0),plus(r,-17,-27),wear);
  const first=lerp(lower,l,unit(t,.07,.38));
  band('M'+l+' Q'+lerp(tip,l,1-hang)+' '+first+' C'+c1+' '+c2+' '+r,3.17);
 };
}
function drink(a,b,t){
 const pick=unit(t,-1.65,1.27),sip=unit(t,.43,.92)*(1-unit(t,1.99,.77)),drop=unit(t,2.3,.62);
 const present=lerp(world(b,plus(b.c,-13,11)),[640,253+4*sin(t*11)],pick);
 const lip=world(a,plus(a.n,3.3,6.1));
 const side=world(a,plus(a.c,22,13+drop*10));
 const cap=lerp(lerp(present,side,unit(t,.26,.59)),lip,sip);
 const angle=-1.97*sip-.1+.15*sin(9*t)*(1-sip);
 const spot=d=>plus(cap,-sin(angle)*d,cos(angle)*d);
 reach(b,b.arms[0],spot(69),1-unit(t,.18,.28),unit(t,.08,.21));
 reach(a,a.arms[0],spot(32),unit(t,-1.16,1)*(1-unit(t,3.1,.22)),1-unit(t,-.26,.2));
 return ()=>{
  at(cap,angle);
  path('M-9 14L-15 25Q-18 31 -17 43L-15 54L-17 79Q-17 87 -11 88H12Q17 87 17 80L15 54L17 42Q19 29 14 25L9 13Z',grad(18,'#75caf0','#e3f9ff'),'#16314f',2);
  path('M-15 36H15L14 54H-14Z','#1267a8',null);
  path('M-15 54L12 36H16L-9 54Z','#4de8ef',null);
  path('M-12 11L-9 6H-5V0H5V6H9L12 11V17H-12Z','#f34229','#522a34',1.5);
  shadeLine('M-11 12H10','#ffb261',2.5);
  shadeLine('M-11 26L-12 35M-12 58L-13 78','#ffffff',3);
  for(let i=0;i<3;i++)shadeLine('M-14 '+(76+i*4)+'h28','#3185b6',1.6);
  end();
 };
}
function render(ctx,w,h,t,opt){
 water=opt.kind==='water';leg=opt.leg||4;kit=opt.color||'#1962b9';shade='#182c51';
 time=t;g=ctx;
 const beat=abs(t);
 t*=.51+.49*unit(beat,.08,1.66);
 time=t;
 const a=person(false,t),b=person(true,t);
 for(const r of [a,b])r.arms=[arm(r,r.B?-1:1),arm(r,r.B?1:-1)];
 const prop=water?drink(a,b,t):relay(a,b,t);
 const z=1+.53*unit(t,-1.94,1.55)*(1-unit(t,.65,1.94));
 const s=max(w/1340,h/755)*z;
 const focus=293+81*(1-unit(t,-1.84,1.44))+61*unit(t,1.12,1.46);
 g.save();g.lineJoin='round';g.lineCap='round';g.translate(w/2,h/2);g.scale(s,s);g.translate(-640,-focus);
 g.drawImage(city(),-160,-60,1600,860);
 if(!water){
  const y=666+106*t;
  path('M-20 '+y+'h1320v12H-20Z','#f6f0d2cc',null);
 }
 for(const r of [a,b]){
  oval(r.x+42*r.s,r.y,66*r.s,6.7*r.s,'#15233d55',.11);
  oval(r.x,r.y,27*r.s,4*r.s,'#0e203e4a');
 }
 for(const r of water?[b,a]:[a,b])figure(r);
 for(const r of [a,b])forearms(r);
 prop();
 for(const r of [a,b])hands(r);
 g.restore();
}
const label=(opt,t)=>opt.kind==='water'?(t<-.43?'並走してボトルを差し出す':t<.62?'給水':t<2.3?'走りながら給水':'再びペースを上げる'):(t<-.43?'次の走者へ':t<.59?'襷渡し':t<2.16?'襷を肩に掛ける':(opt.leg+1)+'区へ');
function frame(ctx,w,h,t,opt){
 ctx.save();
 const vh=min(h,w*1.04),y=(h-vh)/2;
 ctx.fillStyle='#0b1728';ctx.fillRect(0,0,w,h);
 ctx.translate(0,y);ctx.beginPath();ctx.rect(0,0,w,vh);ctx.clip();
 render(ctx,w,vh,t,opt);
 if(!opt.clean){
  const f=max(12,min(21,w*.033)),pad=f*.8;
  const title=opt.kind==='water'?opt.leg+'区　'+opt.km+'km　給水':opt.leg+'区　→　'+(opt.leg+1)+'区　襷渡し';
  ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='bold '+f+'px sans-serif';
  ctx.fillStyle='#0a192bed';ctx.fillRect(pad,pad,ctx.measureText(title).width+pad*2,f*2);
  ctx.fillStyle='#efc76e';ctx.fillRect(pad,pad,3,f*2);ctx.fillStyle='#fff';ctx.fillText(title,pad*2,pad+f);
  if(opt.names){
   ctx.textAlign='center';
   ctx.fillStyle='#081931dc';
   const line=Math.min(w-2*pad,ctx.measureText(opt.names).width+3*pad);
   ctx.fillRect((w-line)/2,vh-f*2.9,line,f*2);
   ctx.fillStyle='white';ctx.fillText(opt.names,w/2,vh-f*1.9,line-2*pad);
  }
 }
 ctx.restore()
}
window.TasukiExchange={frame,label};
})();
