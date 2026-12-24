// Side camera for RaceTV. Use the actual race atlases; all clocks are in race seconds.
(()=>{
'use strict';
const BG=new Image(),C=document.currentScript;
BG.src=new URL('race-sides.webp?v=ink24',C?.src||document.baseURI).href;
const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,f)=>a+(b-a)*f;
function ramp(t,a,b){const f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
const sheets={},cache=new Map();
function warm(){
 const data=window.TV3D_DATA;
 if(!data||sheets.t)return;
 for(const [key,part] of [['t',data.TEX6.tasuki],['r',data.TEX4.aS],['w',data.TEX6.wF],['f',data.TEX6.aF],['d',data.TEX6.n45f]]){
  sheets[key]=part.frames.map(src=>{const im=new Image();im.src=src;return im});
 }
}
warm();window.addEventListener('load',warm,{once:true});
const hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')&&[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
function kit(o){
 let u=o.uniform;
 try{if(!u)u=window.__ucUniOf?.(window.__repHooks?.own?.())}catch{}
 const shirt=hex(u?.[0])||hex(o.color)||[32,82,151], [r,g,b]=shirt;
 const bright=r*.3+g*.59+b*.11>170;
 const shorts=shirt.map(c=>c*(r+g+b>675?.75:.55));
 const sash=hex(u?.[3])&&u[3].toLowerCase()!==u[0]?.toLowerCase()?hex(u[3]):shirt.map(c=>bright?c*.55:c+(255-c)*.42);
 return {shirt,shorts,sash,trim:hex(u?.[1])||[246,246,241],pat:u?.[2],key:[...shirt,...sash,u?.[1],u?.[2]].join(',')};
}
function selectRunner(k,name,sample){
 const f=window.TasukiForm;
 if(!f?.style||!name)return k;
 const custom=window.__bpwState?.()?.ui?.tasukiLook;
 const art=f.style(name,sample||custom?.['#'+f.key(name)]);
 return {...k,art,key:k.key+'|'+art.id+'|'}
}
function stripe(p,x,y){
 switch(p){
 case 'band':return y>.42&&y<.6;
 case 'side':return x<.15||x>.85;
 case 'split':return x>.5;
 case 'yoke':return y<.26;
 case 'pin':return x*7%1<.18;
 case 'v':return y<.6&&Math.abs(Math.abs(x-.5)-(.4-y*.66))<.08;
 case 'sash':return Math.abs(x-y)<.1;
 default:return false;
 }
}
// Waist registration points for the 3 native frame sequences.
const hips={t:[143,143,142,146,143,144,136,144,148,141,141,149,146,140,140,154],
 r:[114,115,114,116,115,115,113,117],w:Array(8).fill(47),f:Array(8).fill(56),d:Array(8).fill(97)};

function paint(k,tag,n){
 const id=k.key+tag+n;
 if(cache.has(id))return cache.get(id);
 const src=sheets[tag][n],c=document.createElement('canvas');
 c.width=src.width;c.height=src.height;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.drawImage(src,0,0);
 // At this scale the additional hairstyle covers the original fringe and
 // doubles the crown. Keep the artist's silhouette, colour and race gear.
 if(k.art&&tag!=='w')window.TasukiForm.paint(c,tag==='f'?'aF':tag==='d'?'n45f':'aS',n,{...k.art,cut:0},null);
 const image=g.getImageData(0,0,c.width,c.height),d=image.data;
 for(let a=0;a<d.length;a+=4){
  if(d[a+3]<9)continue;
  const r=d[a],v=d[a+1],b=d[a+2],x=(a/4)%c.width,y=Math.floor(a/4/c.width);
  if(y<48||y>=(tag==='w'?297:183))continue;
  let col,base=65;
  if(tag==='f'&&k.bare&&y>=50&&y<=128){
    // Rebuild the native singlet between its seams *before* applying school trim.
    // The red sash includes two very dark ink edges as well as its centre.
    const cloth=y>71?x>=37&&x<=(y<109?76:79):
      x>=37&&x<=44+(y-51)*.39&&!(v>122&&r>164);
    if(cloth&&!(r>157&&v>128&&r-b>38&&y<105)){
     const crease=Math.sin(x*.25+y*.52)*Math.max(0,y-90)/295;
     const light=1.08+.15*Math.sin((x-37)*.088)+crease+.022*Math.cos(y*.62+x*.16)+.035*Math.sin(x*1.43-y*1.79);
     const trim=stripe(k.pat,(x-46)/39,(y-56)/88);
     for(let j=0;j<3;j++)d[a+j]=(trim?k.trim:k.shirt)[j]*light;
     continue;
    }
  }
  if(r>110&&r-v>85&&r-b>80&&v<130&&b<105){col=k.sash;base=134}
  else if(b>r+12&&b>=v-6&&Math.max(r,v,b)<175){
    if(tag==='w')base=78;
    const yn=(y-56)/88,xn=(x-hips[tag][n]+11)/39;
    col=tag==='w'?(y<146?k.shirt.map((v,j)=>.10*v+[29,45,74][j]):[36,45,68]):
      y>=135?k.shorts:stripe(k.pat,xn,yn)?k.trim:k.shirt;
  }
  if(!col)continue;
  const f=Math.max(.31,Math.min(1.32,(r+v+b)/(3*base)));
  for(let j=0;j<3;j++)d[a+j]=Math.min(255,col[j]*f);
 }
 g.putImageData(image,0,0);
 if(cache.size>=80)cache.delete(cache.keys().next().value);
 cache.set(id,c);return c;
}
function shadow(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s*.14);
 const fog=g.createRadialGradient(0,0,0,0,0,75);fog.addColorStop(0,'#1921378a');fog.addColorStop(1,'#11152600');
 g.fillStyle=fog;g.fillRect(-75,-75,150,150);g.restore()
}
function bottle(g,x,y,angle){
 g.save();g.translate(x,y);g.rotate(angle);
 const b=g.createLinearGradient(-9,0,9,0);
 for(const [n,c] of [[0,'#7f97a6'],[.2,'#d5e3e4'],[.37,'#f7f5eb'],[.47,'#a9c6d0'],[.82,'#d5e2e2'],[1,'#7591a2']])b.addColorStop(n,c);
 const p=new Path2D('M-3 -19L-3 -16 Q-9 -14 -9 -10V-5L9 -5V-10Q9 -14 3 -16V-19Z M-9 5V12Q-9 16 -7 16H7Q9 16 9 12V5Z');
 g.fillStyle=b;g.fillRect(-8.9,-6,17.8,12);g.strokeStyle='#463b3390';g.lineWidth=1;g.fill(p);g.stroke(p);
 g.fillStyle='#3273a1';g.fillRect(-9,-9,18,4);g.fillRect(-9,5,18,4);
 g.fillStyle='#fff9';g.fillRect(-6,-12,2,7);g.fillRect(-6,6,2,8);
 g.fillStyle='#f9fbeb';g.fillRect(-4,-22,8,4);g.strokeRect(-4,-22,8,4);g.restore()
}
function cut(g,img,d){
 g.save();g.clip(new Path2D(d));g.drawImage(img,0,0);g.restore()
}
function loop(g,k,wrist,low,high){
 const [x,y]=wrist,[a,b]=low;
 g.save();g.lineJoin=g.lineCap='round';
 g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+7,y+18,a+4,b+9,a-5,b);
 g.bezierCurveTo(a-19,b-7,high[0],high[1],x,y);
 g.strokeStyle='#552915cb';g.lineWidth=8;g.stroke();
 g.strokeStyle='rgb('+k.sash.join(',')+')';g.lineWidth=6.5;g.stroke();
 g.strokeStyle='#ffebbb8f';g.lineWidth=1.35;g.stroke();g.restore();
}
// One gait clock drives the normal race, the bent runner and the attendant.
// Each runner keeps moving through the hand-off. Props follow one world-space grip.
const S=window.TasukiStride;
function phase(s,offset){return Math.floor(s*26+offset)&15}
function bounce(s,offset){
 const q=(s*26+offset)*Math.PI/4;
 return -2.6+2.6*Math.cos(q-1.2);
}
function legs(g,k,j,x,y){
 g.save();g.translate(x-114,y-135);
 S.lower(g,paint(k,'r',0),j,false,paint(k,'r',4));g.restore()
}
// Original drawings registered at the neck and waist. All coordinates in this
// section are measured in the 300px atlas. The instant of first contact is t=0.
function at(g,x,y,fn,scale=1){
 g.save();g.translate(x,y);g.scale(scale,scale);fn();g.restore()
}
function head(g,k,x,y,dir,tilt=0){
 g.save();g.translate(x,y);g.rotate(tilt);
 if(dir<0)g.scale(-1,1);
 if(Math.abs(dir)===2){
  g.translate(-164,-49);
  cut(g,paint(k,'t',10),'M142 0H207V51L180 49L178 47L172 51L166 51L162 49L162 44L142 36Z')
 }else if(dir){
  g.scale(.78,.78);g.translate(-111,-56);
  cut(g,paint(k,'d',0),'M87 0H149V62L117 61L106 59L103 49L85 41Z')
 }else{
  g.translate(-57,-49);cut(g,paint(k,'f',0),'M32 0H82V46L70 46L65 52H49L43 45H32Z')
 }
 g.restore();
}
// Socket, elbow and wrist are keyed independently in projection. No angle
// solver: a passing wrist can never select the other elbow configuration.
function limb(g,k,x,y,ex,ey,wx,wy){
 const c=paint(k,'t',2);
 g.save();g.strokeStyle='#a58160';g.lineCap=g.lineJoin='round';
 g.lineWidth=11.9;g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.lineTo(wx,wy);g.stroke();
 g.strokeStyle='#edc9a1';g.lineWidth=10.7;g.stroke();g.restore();
 S.bone(g,c,'M141 77Q145 59 157 64Q168 68 159 86L153 118Q147 124 141 119Z',153,74,146,117,x,y,ex,ey);
 S.bone(g,c,'M142 114L154 111L180 106L191 102L193 111L157 123Q139 127 142 114Z',146,117,191,107,ex,ey,wx,wy);
 g.save();g.beginPath();g.arc(ex,ey,4.5,0,Math.PI*2);g.clip();g.drawImage(c,145,88,10,10,ex-6,ey-6,12,12);g.restore();
}
function palm(g,k,x,y,rotation,open=false){
 if(open)S.pivot(g,paint(k,'t',10),'M60 115L79 115L88 123L86 142H60Z',80,125,x,y,rotation-2.35);
 else S.pivot(g,paint(k,'t',2),'M189 103L196 94L211 91L210 109L200 111L189 111Z',201,103,x,y,rotation+.34);
}
// The outgoing athlete opens his chest toward the incoming runner. Register
// the collar to the waist and rotate the shoulders with the turn. Never mirror
// the forward chest underneath a backwards-facing chin.
function receive(g,k,t,sb,turn,lean){
 const profile=paint(k,'t',10),swing=.5+.5*Math.cos(sb*Math.PI/8);
 if(turn>=1){
  S.pivot(g,profile,'M166 106L184 104L193 88H211V118H161Z',165,113,165,113,-.19+swing*.26);
  // One uncut drawing from the waist all the way up to the hair.
  cut(g,profile,'M128 0H208V65L177 83L170 105L165 122L162 135H122L131 115L141 82L150 68L148 56L142 47Z');
  return;
 }
 const bare={...k,bare:true,key:k.key+'bare',sash:k.shirt};
 const shoulder=141+lean*.80,span=23-17*turn;
 // Use the complete bent arm from the front running drawing as the
 // counter-swing. Its original fist and sleeve stay together.
 const counter=()=>S.pivot(g,paint(k,'f',0),
  'M75 53Q89 54 94 78L104 104Q104 120 91 117L83 103L72 98L69 87L72 83L79 82L76 73Z',
  81,66,shoulder+span,66,-.15+.23*swing-.35*turn);
 if(turn>.4)counter();
 g.save();
 g.translate(141,135);
 g.transform(1-.19*turn,0,-lean/86,1,0,0);
 g.translate(-57,-135);
 cut(g,paint(bare,'f',4),'M49 48L62 47L66 50L75 54L77 60L77 85L76 114L77 128L72 135H39L35 115L37 82L33 56L48 51Z');
 cut(g,paint(bare,'f',0),'M31 58L39 53L53 84L53 113L35 113L34 85Z');
 g.restore();
 if(turn<=.4)counter();
 const dir=t<.015?-2:t<.085?-1:t<.145?0:1;
 head(g,k,141+lean,49,dir,dir===-2?-.105-.15*ramp(t,-.56,0):dir*.069);
}
function renderRelay(g,k,t,s,next,width){
 if(t>=.9){don(g,next,t,s,width);return}
 const advance=ramp(t,-1.95,-.02),depart=ramp(t,.14,1.83);
 const b=83*(1-depart),a=b-166-86*(1-advance)-315*depart;
 const sa=phase(s,12),sb=phase(s,1),ay=42+bounce(s,12),by=18+bounce(s,1);
 const reach=ramp(t,-.84,-.09),release=ramp(t,.065,.76),pull=ramp(t,.085,.85);
 const carry=(1-reach)*(.5+.5*Math.cos(sa*Math.PI/8));
 const ux=a+62+41*reach-78*release-43*carry,uy=ay-32-9*reach+25*release+29*carry;
 const wait=1-ramp(t,-1.27,-.34);
 const gather=wait*(.5+.5*Math.sin(sb*Math.PI/8));
 const vx=b-62+103*pull+28*wait+35*gather,vy=by-4+Math.sin(pull*Math.PI)*19-25*pull+9*wait-10*gather;
 const hold=ramp(t,-.21,-.035)*(1-ramp(t,.085,.31));
 const rx=mix(vx,ux+8,hold),ry=mix(vy,uy+3,hold);
 shadow(g,b,176,1);shadow(g,a,205,1);
 const turn=ramp(t,.005,.235),lean=5+5*ramp(t,-.7,-.02)+13*turn;
 legs(g,next,sb,b,by);
 at(g,b-141,by-135,()=>receive(g,next,t,sb,turn,lean));
 // Incoming athlete keeps the free arm back and drives the folded loop forward.
 legs(g,k,sa,a,ay);
 at(g,a-136,ay-135,()=>{
  const swing=-.08+.10*Math.sin(sa*Math.PI/8)-.76*carry;
  S.pivot(g,paint(k,'t',6),'M63 72L140 62L131 86L115 92L95 150H62Z',134,76,134,76,swing);
  cut(g,paint(k,'t',6),'M56 0H196V60L162 63L150 83L158 96L153 134L115 134L124 117L131 90L138 72L145 62L135 56Z')
 });
 {
  const swap=ramp(t,-.045,.075),px=mix(ux,rx,swap),py=mix(uy,ry,swap);
  const wind=5*Math.sin(s*10);
  loop(g,k,[px,py],[px-26-wind,py+31+wind*.6],[px-47-wind,py+25]);
 }
 const bend=reach*(1-release);
 limb(g,k,a+17,ay-61,a+10+39*bend-22*release-28*carry,ay-18-17*bend-10*carry,ux-6,uy+3);
 palm(g,k,ux,uy,t>.092?.18:-.24,t>.092&&t<.47);
 {
  const shoulder=mix(.8*lean-23,15,turn);
  const ex=b-26+pull*17+6*wait+4*gather-7*(1-turn),ey=by-45+pull*23+11*Math.sin(pull*Math.PI)+10*wait+8*gather;
  const q=Math.atan2(ry-ey,rx-ex);
  limb(g,next,b+shoulder,by-67,ex,ey,rx-5*Math.cos(q),ry-5*Math.sin(q));
  palm(g,next,rx,ry,q,t<-.025&&t> -1.1);
 }
}
// The front camera looks along the road. Preserve the hand-painted skyline,
// move the two verges in perspective and let the attendant drop back in depth.
function road(g,width,coast,s){
 const y=coast?515:3,sc=Math.max(width/1440,.85),edge=coast?396:408;
 g.drawImage(BG,3,y,1530,edge,-765*sc,-28-edge*sc,1530*sc,edge*sc);
 g.drawImage(BG,3,y+440,1530,64,-765*sc,-28,1530*sc,325);
 const fog=g.createLinearGradient(0,-28,0,265);fog.addColorStop(0,'#b0b2b4a0');fog.addColorStop(1,'#292d3687');
 g.fillStyle=fog;g.fillRect(-width/2,-28,width,325);
 g.fillStyle='#f7f4debd';
 for(const sign of [-1,1]){
  g.beginPath();g.moveTo(93*sign,-28);g.lineTo(98*sign,-28);g.lineTo(sign*288,270);g.lineTo(sign*273,270);g.fill()
 }
 g.fillStyle='#ded9c516';
 for(let n=0;n<5;n++){
  const q=(n+1-((s*1.3%1+1)%1))/5;
  g.fillRect(-width/2,-27+q*q*310,width,1.6*q)
 }
}
function frontCel(k,j,c){
 if(!(j&1))return c;
 const id=k.key+'front'+j;
 if(!cache.has(id)){
  if(cache.size>=80)cache.delete(cache.keys().next().value);
  cache.set(id,S.cel('aF',j>>1,true,c,paint(k,'f',0)));
 }
 return cache.get(id);
}
function waterBody(g,k,j,crew,watch=false){
 const n=j>>1,c=paint(k,crew?'w':'f',n);
 if(crew){
  cut(g,c,'M16 137H78V158H101V300H0V158H16Z');
  const top=watch?48:0;
  cut(g,paint(k,'w',0),'M10 '+top+'H71L69 91L73 144H15L20 110L37 106L39 68L17 68Z');
  if(watch)head(g,{...k,art:null,key:'crew'},46,50,-1,-.095);
  cut(g,c,'M67 56H101V145H76L69 89Z');
  // Cover the original, tucked-in bottle with the team bib.
  g.fillStyle='#28395b';g.fillRect(21,63,20,48);
  g.fillStyle='#f7f5ea';g.fillRect(20,70,49,36);
  g.strokeStyle='#aea79f';g.lineWidth=.6;g.strokeRect(20,70,49,36);
  g.fillStyle='#34374a';g.font='bold 17px sans-serif';g.textAlign='center';g.fillText('給水',44,95,42);
 }else{
  const frame=frontCel(k,j,c);
  cut(g,frame,'M28 158H83V168H109V300H0V168H28Z');
  cut(g,paint(k,'f',0),'M32 132H80L84 157L59 166L30 158Z');
  cut(g,paint(k,'f',4),'M50 46H64L66 50L78 55L81 69L77 75L76 112L80 138H28L35 111L36 73Z');
  cut(g,paint(k,'f',0),'M29 55L38 53L49 90L53 111H33L33 74Z');
 }
}
function jacket(g,k,x,y,ex,ey,hx,hy){
 const src=paint(k,'w',0);
 g.save();g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.lineTo(hx,hy);
 g.lineJoin=g.lineCap='round';g.strokeStyle='#253453';g.lineWidth=16;g.stroke();g.restore();
 S.bone(g,src,'M68 57Q74 53 81 63L93 82L81 92L71 77Z',74,65,86,86,x,y,ex,ey);
 S.bone(g,src,'M76 85Q89 72 92 83L92 117L82 119Z',85,85,87,116,ex,ey,hx,hy);
}
function renderWater(g,k,t,s,width,coast){
 road(g,width,coast,s);
 const approach=ramp(t,-1.95,-.24),peel=ramp(t,.22,2.36);
 const j=phase(s,2),m=phase(s,9),x=-79+68*peel-16*(1-approach),h=83+56*(1-approach)+112*peel;
 const y=34+bounce(s,2)-18*(1-approach),hy=32+bounce(s,9)-67*peel;
 const scale=1-.38*peel,offer=ramp(t,-1.36,-.23),withdraw=ramp(t,.065,.51);
 const reach=ramp(t,-.84,-.04),take=ramp(t,.03,.64);
 const sip=ramp(t,.67,1.2)*(1-ramp(t,1.78,2.32));
 const ox=h+scale*(-36-46*offer+49*withdraw),oy=hy+scale*(-37+12*withdraw);
 const wx=x+mix(45,82,reach)-take*51-22*sip,wy=y-30-9*reach+take*7-41*sip;
 const hold=ramp(t,-.22,-.025)*(1-ramp(t,.06,.27));
 const ax=mix(wx,ox,hold),ay=mix(wy,oy-6,hold);
 const swap=ramp(t,-.02,.08),bx=mix(ox,ax,swap),by=mix(oy-5,ay,swap);
 shadow(g,x,y+163,1);shadow(g,h,hy+162*scale,scale);
 at(g,h,hy,()=>{
  at(g,-47,-135,()=>waterBody(g,k,m,true,t<.5));
  const stretch=offer*(1-withdraw);
  jacket(g,k,-24,-67,-42-8*stretch,-33-2*stretch,(ox-h)/scale+7,(oy-hy)/scale+8);
 },scale);
 at(g,x-56,y-135,()=>waterBody(g,k,j,false));
 const glance=ramp(t,-.87,-.48)*(1-ramp(t,.05,.4));
 head(g,k,x+1,y-86,glance>.45?1:0,.10*glance);
 const swing=.5+.5*Math.cos((j-1)*Math.PI/8);
 const fx=x-38+25*swing,fy=y+2-44*swing;
 limb(g,k,x-27,y-68,x-43,y-35+7*swing,fx-3,fy+5*swing);
 palm(g,k,fx,fy,1.38-2.21*swing);
 const extended=reach*(1-take);
 const ex=x+40+12*extended-7*sip,ey=y-23-4*extended-20*sip;
 limb(g,k,x+27,y-68,ex,ey,ax-5*extended+5*sip,ay+6);
 if(t<.095) palm(g,k,ox+3,oy+9,Math.PI);
 else at(g,ox,oy+6,()=>palm(g,k,0,0,2.58,t<.45),scale);
 bottle(g,bx,by,-.05-.36*sip);
 if(t<-.115)palm(g,k,ax,ay,-.47,true);
 else{
  g.save();g.translate(ax,ay);g.scale(-1,1);
  cutHand(g,k);g.restore();
 }
}
function cutHand(g,k){
 g.translate(-24,-93);cut(g,paint(k,'w',0),'M16 91L20 84L28 82L33 85L32 98L25 102L17 102Z')
}
// On the cut to the lead camera, the athlete opens the loop, dips through it,
// slides the long side to the hip and settles back into the normal gait.
function don(g,k,t,s,width){
 road(g,width,false,s);
 const j=phase(s,1),n=j>>1,y=31+bounce(s,1);
 const lift=ramp(t,.97,1.52),through=ramp(t,1.51,1.99),dip=Math.sin(Math.PI*lift*.6+through*.4*Math.PI);
 const bare={...k,bare:true,key:k.key+'bare',sash:k.shirt};
 shadow(g,0,195,1);
 at(g,0,y,()=>{
  if(t>=2.09){
   const c=paint(k,'f',n),f=frontCel(k,j,c);
   g.drawImage(f,-56,-135);return;
  }
  const x1=-13-18*lift+14*through,x2=17+17*lift-11*through;
  const y1=-34-84*lift+49*through,y2=-31-83*lift+103*through;
  function ribbon(draw){
   g.save();g.lineJoin=g.lineCap='round';g.beginPath();draw();
   for(const [col,w] of [['#5d291ab5',9],['rgb('+k.sash.join(',')+')',7],['#ffe9b28c',1.1]]){
    g.strokeStyle=col;g.lineWidth=w;g.stroke()
   }
   g.restore()
  }
  const top=y1-6-23*lift+30*through;
  const back=()=>ribbon(()=>{g.moveTo(x1,y1);g.bezierCurveTo(x1-2,top,x2+3,top,x2,y2)});
  if(lift>.87&&through<.97)back();
  at(g,-56,-135,()=>waterBody(g,bare,j,false));
  at(g,0,-86+dip*4,()=>{g.scale(1,1-.13*dip);head(g,k,1,0,0,-dip*.09)});
  if(lift<=.87)back();
  ribbon(()=>{g.moveTo(x1,y1);g.bezierCurveTo(x1-1+14*through,y1+55-32*through,x2+12*through,y2+54-61*through,x2,y2)});
  for(const [side,x,h] of [[-1,x1,y1],[1,x2,y2]]){
   const e=lift*(1-through),ex=side*(40+18*e);
   const ey=-28-52*e-(side===-1?through*17:0);
   const angle=Math.atan2(h-ey,x-ex);
   limb(g,k,side*27,-68,ex,ey,x-5*Math.cos(angle),h-5*Math.sin(angle));
   palm(g,k,x,h,angle)
  }
 })
}

function label(opt,t){
 return opt.kind==='water'?(t<-.4?'並走してボトルを差し出す':t<.65?'給水':t<2.2?'走りながら給水':'再びペースを上げる'):
 (t<-.43?'次の走者へ':t<.58?'襷渡し':t<.9?'襷を胸元へ引き寄せる':t<2.08?'襷を肩に掛ける':(opt.leg+1)+'区へ')
}
function frame(g,w,h,t,opt){
 warm();
 if(!sheets.t||!BG.naturalWidth||Object.values(sheets).some(a=>a.some(im=>!im.naturalWidth)))return;
 const water=opt.kind==='water',colors=kit(opt);
 const [first,last]=(opt.names||'').split(/\s*→\s*/);
 const k=selectRunner(colors,first,opt.appearance),next=selectRunner(colors,last);
 const u=Math.abs(t),s=Math.sign(t)*(.395*Math.min(.57,u)+.76*Math.max(0,u-.57));
 const z=ramp(t,-1.5,-.3)*(1-ramp(t,.24,1.24));
 const showH=Math.min(h,w*1.13),pad=(h-showH)/2;
 const base=Math.min(showH/460,w/467),zoom=base*(1+.17*z);
 const mid=showH*.5,cy=mid-39*base+z*5*base;
 g.save();g.fillStyle='#0b1728';g.fillRect(0,0,w,h);g.translate(0,pad);g.beginPath();g.rect(0,0,w,showH);g.clip();
 g.translate(w*.5,cy);g.scale(zoom,zoom);
 const coast=water&&[3,4,7,8].includes(opt.leg);
 const width=w/zoom,xoff=-(s-.12)*188,pan=Math.max(-487,Math.min(487,xoff));
 const scale=Math.max(1.13,(width+2*Math.abs(pan))/1528);
 if(!water&&t<.9)g.drawImage(BG,3,coast?515:3,1530,505,pan-765*scale,252-505*scale*1.1,1530*scale,505*scale*1.1);
 if(!water&&t<.9){
  const line=pan*1.45;g.fillStyle='#f9f8e3c2';g.beginPath();g.moveTo(line-16,132);g.lineTo(line-6,132);g.lineTo(line-42,256);g.lineTo(line-59,256);g.fill()
 }
 if(water)renderWater(g,k,t,s,width,coast);else renderRelay(g,k,t,s,next,width);
 g.restore();
 if(opt.clean)return;
 g.save();g.translate(0,pad);
 const f=Math.max(12,Math.min(21,w*.033)),p=f*.78;
 g.font='bold '+f+'px sans-serif';g.textBaseline='middle';
 function strip(text,x,y,center){
  const len=Math.min(w-2*p,g.measureText(text).width+2*p),left=center?x-len/2:x;
  g.fillStyle='#08192be8';g.fillRect(left,y,len,f*2);
  g.fillStyle='#efc76e';g.fillRect(left,y,3,f*2);g.fillStyle='white';g.textAlign=center?'center':'left';
  g.fillText(text,center?x:x+p,y+f,len-2*p);
 }
 strip(water?opt.leg+'区　'+opt.km+'km　給水':opt.leg+'区 → '+(opt.leg+1)+'区　襷渡し',p,p,false);
 if(opt.names)strip(opt.names,w*.5,showH-f*2.8,true);
 g.restore()
}
window.TasukiExchange={frame,label};
})();
