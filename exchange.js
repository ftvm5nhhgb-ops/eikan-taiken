// Side camera for RaceTV. Use the actual race atlases; all clocks are in race seconds.
(()=>{
'use strict';
const BG=new Image(),C=document.currentScript;
BG.src=new URL('race-sides.webp?v=ink24',C?.src||document.baseURI).href;
const ROAD=new Image();
ROAD.src=new URL('relay-road.webp?v=1',C?.src||document.baseURI).href;
let softBG;
function soften(){
 if(softBG||!BG.naturalWidth)return;
 const c=document.createElement('canvas');c.width=1536;c.height=512;
 const ctx=c.getContext('2d');ctx.filter='blur(2.3px)';ctx.drawImage(BG,0,0);
 softBG=c;
}
const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,f)=>a+(b-a)*f;
function ramp(t,a,b){const f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
const sheets={},cache=new Map();
function warm(){
 const data=window.TV3D_DATA;
 if(!data||sheets.t)return;
 for(const [key,part] of [['t',data.TEX6.tasuki],['r',data.TEX4.aS],['w',data.TEX6.wF],['f',data.TEX6.aF],['b',data.TEX6.aB],['d',data.TEX6.n45f]]){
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
 r:[114,115,114,116,115,115,113,117],w:Array(8).fill(47),b:Array(8).fill(51),f:Array(8).fill(56),d:Array(8).fill(97)};

function paint(k,tag,n){
 const id=k.key+tag+n;
 if(cache.has(id))return cache.get(id);
 const src=sheets[tag][n],c=document.createElement('canvas');
 c.width=src.width;c.height=src.height;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.drawImage(src,0,0);
 // At this scale the additional hairstyle covers the original fringe and
 // doubles the crown. Keep the artist's silhouette, colour and race gear.
 if(k.art&&tag!=='w')window.TasukiForm.paint(c,tag==='b'?'aB':tag==='f'?'aF':tag==='d'?'n45f':'aS',n,{...k.art,cut:0},null);
 const image=g.getImageData(0,0,c.width,c.height),d=image.data;
 for(let a=0;a<d.length;a+=4){
  if(d[a+3]<9)continue;
  const r=d[a],v=d[a+1],b=d[a+2],x=(a/4)%c.width,y=Math.floor(a/4/c.width);
  if(y<48||y>=(tag==='w'?297:183))continue;
  let col,base=65;
  if(tag==='d'&&k.bare&&y>=55&&y<=127){
   const centre=96+.413*(y-56);
   if(x>(y<88?Math.max(89,centre-12):y<115?89-(y-88)*.24:80)&&x<Math.min(centre+11,123)&&
      !(v>130&&r>165&&r-b>35)){
    const fold=.035*Math.cos(.18*x+.39*y)+.026*Math.sin(.78*x-y*.31);
    const light=1.14+.11*Math.sin((x-85)*.082)+fold+.03*Math.sin(.84*x+.73*y);
    const cloth=stripe(k.pat,(x-86)/38,(y-56)/88)?k.trim:k.shirt;
    for(let j=0;j<3;j++)d[a+j]=cloth[j]*light;
    continue
   }
  }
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
// One gait clock drives the normal race, the bent runner and the attendant.
// Each runner keeps moving through the hand-off. Props follow one world-space grip.
const S=window.TasukiStride;
function phase(s,offset){return Math.floor(s*26+offset)&15}
function bounce(s,offset){
 const q=(s*26+offset)*Math.PI/4;
 return -2.6+2.6*Math.cos(q-1.2);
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
  cut(g,paint(k,'t',10),'M142 0H207V51L180 49L178 47L172 55L165 54L160 52L162 44L142 36Z')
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
// All joints use the same local frame, with the origin at the waistband.
// Pitch moves the rib cage about the pelvis. Roll lifts one shoulder as
// the other drops. Transform the arm sockets with the chest, not the prop.
function spine(x,y,pitch,roll=0,span=1,rise=1){
 const c=Math.cos(pitch),s=Math.sin(pitch);
 const a=c*span-s*roll,b=s*span+c*roll,u=-s*rise,v=c*rise;
 return {
  point:(X,Y)=>[x+a*X+u*Y,y+b*X+v*Y],
  draw(g,fn){g.save();g.transform(a,b,u,v,x,y);fn();g.restore()}
 }
}
function strideWave(s,id){return Math.cos((26*s+id)*Math.PI/8)}
// One track in road coordinates for both men, camera, shadow and line.
// A planted shoe travels exactly the negative of the pelvis displacement.
function relayTrack(t){
 const after=Math.max(t,0);
 const a=198*t-94*after*after;
 const b=t<-.56?-48.72:t<0?-48.72+174*(t+.56)**2/1.12:174*t+149*t*t;
 const camera=-178*t+75*(1-ramp(t,-2.18,-.56))-192*after*after;
 return {a,b,camera}
}
const footPath=[
 [38,73,52,141,0],[33,75,31,139,0],[24,77,10,137,0],[14,80,-11,135,6],
 [2,81,-32,128,25],[-13,82,-53,121,45],[-23,79,-72,107,62],[-24,77,-81,87,78],
 [-15,75,-76,69,94],[0,72,-58,60,101],[18,64,-37,63,95],[36,55,-14,73,85],
 [49,46,9,92,63],[52,47,34,112,40],[48,55,55,120,12],[43,66,64,131,-6]];
function gait(q){
 const i=Math.floor(q),f=q-i;
 return footPath[i&15].map((x,j)=>mix(x,footPath[(i+1)&15][j],f))
}
function strideHeight(q){
 const h=[0,2,4,4,2,0,-4,-3],i=Math.floor(q);
 return mix(h[i&7],h[(i+1)&7],q-i)
}
function strideLeg(g,src,x,y,p){
 const [u,v,a,b,r]=p;
 S.bone(g,src,'M143 208Q147 197 160 206L175 273L166 282L160 280L136 228Z',150,208,166,276,x+u,y+v,x+a,y+b);
 S.pivot(g,src,'M152 277Q171 284 178 275L214 262V300H149Z',166,276,x+a,y+b,r*Math.PI/180);
 S.bone(g,src,'M107 174L118 161L127 161L136 164L161 201Q166 221 145 215Z',115,157,150,208,x,y+22,x+u,y+v);
}
// The loaded foot points down-course. The other knee opens toward the
// approaching teammate and tracks over the toes until the first push.
function setLegs(g,k,x,y,q,t,b,launch){
 const src=paint(k,'r',0),turn=ramp(t,-.74,-.30);
 const shift=1-turn;
 for(const far of [true,false]){
  const hip=(far?-6:9)*shift;
  const ax=(far?-29:34)-(b+48.72),ay=154-y-(far?1:0)*shift;
  const dx=ax-hip,dy=ay-22,len=Math.hypot(dx,dy);
  const flex=Math.sqrt(Math.max(0,60*60-len*len*.25));
  const projected=far?1-1.16*(1-ramp(t,-.64,-.305)):1-.49*shift;
  const ready=[(hip+ax)/2+dy/len*flex*projected,22+dy*.5-dx/len*flex*projected,ax,ay,far?7:0];
  const p=gait(q+(far?8:0)).map((v,i)=>mix(ready[i],v,far?launch:ramp(launch,.25,1)));
  const [u,v,a,h,r]=p;
  S.bone(g,src,'M143 208Q147 197 160 206L175 273L166 282L160 280L136 228Z',150,208,166,276,x+u,y+v,x+a,y+h);
  if(far&&turn<.59){
   const shoe=paint(k,'f',0);
   S.pivot(g,shoe,'M36 271H61V300H36Z',50,274,x+a,y+h,.1,.95);
  }else S.pivot(g,src,'M152 277Q171 284 178 275L214 262V300H149Z',166,276,x+a,y+h,r*Math.PI/180);
  S.bone(g,src,'M107 174L118 161L127 161L136 164L161 201Q166 221 145 215Z',115,157,150,208,x+hip,y+22-11*shift,x+u,y+v)
 }
 if(turn<.60){
  at(g,x,y,()=>{g.scale(1.08,1.09);g.translate(-56,-135);cut(g,paint(k,'f',0),'M32 132H79L84 155L62 164L30 155Z')})
 }else pelvis(g,paint(k,'r',4),x,y,-.055*Math.cos(q*Math.PI/8))
}

function feet(g,k,x,y,q){
 const src=paint(k,'r',0);
 strideLeg(g,src,x,y,gait(q+8));
 strideLeg(g,src,x,y,gait(q));
 pelvis(g,paint(k,'r',4),x,y,-.055*Math.cos(q*Math.PI/8))
}
// A folded strip, not a rigid hoop. The tail lags as the new grip rises.
function cloth(g,k,x,y,t,wave){
 const slack=ramp(t,-.74,-.04),drag=ramp(t,.02,.44),tuck=ramp(t,.51,.94);
 const dx=13+19*slack+17*drag-34*tuck+3*Math.sin(11*t);
 const dy=47-9*slack+8*drag-5*tuck+3*wave-12*ramp(t,-.064,-.002)*(1-ramp(t,.06,.36));
 const X=x-dx,Y=y+dy;
 function strip(path,light){
  const d=new Path2D(path);
  g.lineJoin=g.lineCap='round';
  g.strokeStyle='#42212bc4';g.lineWidth=7.7;g.stroke(d);
  g.strokeStyle='rgb('+k.sash.map(c=>Math.round(c*light)).join(',')+')';g.lineWidth=6.3;g.stroke(d);
  g.strokeStyle='rgba(255,243,204,.46)';g.lineWidth=1.05;g.stroke(d)
 }
 g.save();
 strip('M'+(x-2)+' '+(y+1)+' Q'+(x-9)+' '+(y+12)+' '+(X+5)+' '+(Y-9)+' Q'+(X-8)+' '+Y+' '+(X+4)+' '+Y,.74);
 strip('M'+(X+4)+' '+Y+' C'+(X+19)+' '+(Y+1)+' '+(x-2)+' '+(y+23)+' '+(x+1)+' '+y,1.13);
 g.restore()
}
function pelvis(g,c,x,y,r){
 g.save();g.translate(x,y+12);g.rotate(r);g.translate(-114,-147);
 // Fill the exposed back of the waistband when the singlet rolls.
 g.drawImage(c,107,140,14,12,98,129,31,25);
 cut(g,c,'M94 142L103 126L132 123L137 161L124 166L120 164L118 172Q102 179 90 171Z');
 g.restore();
}
// Counter-swing about the far shoulder. Its upper arm stays rooted
// behind the chest even as the runner folds over after release.
function counterSwing(g,k,x,y,f){
 const u=2.80-1.33*f,v=1.91-2.49*f;
 const ex=x+43*Math.cos(u),ey=y+43*Math.sin(u);
 S.arm(g,paint(k,'r',0),x,y,ex,ey,ex+34*Math.cos(v),ey+34*Math.sin(v));
}
// Before the first push, use the diagonal runner with a continuous
// jaw, neck, collar and trunk. The watch pose faces into the exchange.
function waiting(g,k,t,bx,by,load){
 const kit={...k,bare:true,key:k.key+'ready',sash:k.shirt};
 const open=ramp(t,-1.4,-.66);
 const coil=ramp(t,-.73,-.40);
 const tilt=.018-.152*load+.18*coil;
 const body=spine(bx,by,tilt,0,-.93,.945);
 const arm=body.point(-12,-64);
 const sx=arm[0],sy=arm[1];
 const recover=ramp(t,-.69,-.415);
 const elbow=[sx+13+15*open-10*recover,sy+38-5*open+3*recover];
 const a=1.88+.15*open+1.76*recover;
 const hand=[elbow[0]+32*Math.cos(a),elbow[1]+32*Math.sin(a)];
 body.draw(g,()=>{
  g.translate(-96,-135);
  cut(g,paint(kit,'d',0),'M81 0H150V60L132 68L124 79L121 100L119 124L119 136L74 136L71 126L82 103L83 81L76 68L81 56L95 47Z');
 });
 reachArm(g,k,sx,sy,elbow[0],elbow[1],hand[0]-5*Math.cos(a),hand[1]-5*Math.sin(a));
 grip(g,hand[0],hand[1],a,false,0);
 return body.point(35,-63);
}

function receive(g,k,t,s,x,y,turn,load,drive){
 const shift=strideWave(s,1),effort=ramp(t,-.56,.19);
 const pitch=-.105-.16*load+.145*effort+.165*turn+.095*drive+.03*turn*shift;
 const bare={...k,bare:true,key:k.key+'bare',sash:k.shirt};
 if(turn>=.94){
  const profile=paint(k,'t',10),axis=spine(x,y,pitch-.262);
  axis.draw(g,()=>{
   g.translate(-141,-135);
   counterSwing(g,k,160,71,.84+.15*ramp(t,.18,.35)-.86*ramp(t,.35,.76));
   cut(g,profile,'M128 0H208V65L177 83L170 105L165 122L162 135H122L131 115L141 82L150 68L148 56L142 47Z');
  });
  return axis.point(15-3*shift,-67);
 }
 const twist=.09+.19*load+.07*effort+.77*turn;
 const roll=-.07-.21*effort+.21*turn+.036*shift;
 const axis=spine(x,y,pitch,roll,1-.175*twist,1-.065*load);
 const far=axis.point(23-14*twist,-69);
 const counter=()=>S.pivot(g,paint(k,'f',0),
  'M75 53Q89 54 94 78L104 104Q104 120 91 117L83 103L72 98L69 87L79 82L76 73Z',
  81,66,far[0],far[1],-.21+.35*load+.21*effort-.23*turn);
 if(turn>.61)counterSwing(g,k,far[0],far[1],.64+.24*turn);
 axis.draw(g,()=>{
  g.translate(-57,-135);
  cut(g,paint(bare,'f',4),'M49 46L62 46L66 50L75 54L77 60L77 85L76 114L77 128L72 136H39L35 115L37 82L36 56L48 51Z');
  cut(g,paint(bare,'f',0),'M35 57L39 53L53 84L53 113L35 113L34 85Z');
  // Fold and side seam follow the twisting jersey.
  const edge=36+4*twist;
  g.beginPath();g.moveTo(36,80);g.quadraticCurveTo(edge+5,108,39,132);g.lineTo(35,132);g.quadraticCurveTo(38,106,36,80);
  g.fillStyle='rgba(38,23,54,.18)';g.fill();
  g.beginPath();g.moveTo(36,124);g.lineTo(63,113-8*twist);g.lineTo(39,127);g.fillStyle='rgba(56,24,58,.09)';g.fill();
 });
 if(turn<=.61)counter();
 const [nx,ny]=axis.point(0,-85);
 const dir=t<-.038?-1:t<.026?0:1;
 head(g,k,nx,ny,dir,dir*.085+.055*turn);
 return axis.point(-29+27*turn,-66);
}
// Clean silhouette for the insert. Keep the original upper arm and hand.
// One curved forearm connects the two without a joint drawn over the ink.
function reachArm(g,k,x,y,ex,ey,wx,wy){
 const c=paint(k,'t',2);
 const d=Math.hypot(wx-ex,wy-ey),a=Math.atan2(wy-ey,wx-ex);
 g.save();g.translate(x,y);g.rotate(Math.atan2(ey-y,ex-x));
 const l=Math.hypot(ex-x,ey-y);
 g.beginPath();g.moveTo(l-3,-5.6);g.lineTo(l+1,-5.5);g.arc(l,0,5.6,-1.57,1.57);g.lineTo(l-8,5.6);
 g.fillStyle='#e2bc96';g.fill();g.restore();
 S.bone(g,c,'M141 77Q145 59 157 64Q168 68 159 86L153 116Q147 122 141 119Z',153,74,146,117,x,y,ex,ey);
 g.save();g.translate(ex,ey);g.rotate(a);
 const sign=wx<ex?-1:1;
 g.scale(1,sign);
 g.beginPath();g.moveTo(-2,-5);
 g.bezierCurveTo(.19*d,-8,.48*d,-5.6,d,-4.25);
 g.lineTo(d+1,4.3);
 g.bezierCurveTo(.56*d,4.7,.29*d,8.4,-1,6.3);
 g.quadraticCurveTo(-6.4,5,-5.4,-.3);g.quadraticCurveTo(-5.6,-4,-2,-5);
 const col=g.createLinearGradient(0,-6,0,7);
 for(const [m,v] of [[0,'#d6ab83'],[.21,'#efd0a9'],[.51,'#f5d4ae'],[.69,'#edc99e'],[1,'#bb8c69']])col.addColorStop(m,v);
 g.fillStyle=col;g.fill();g.lineWidth=.72;g.strokeStyle='rgba(87,55,40,.59)';
 g.beginPath();g.moveTo(3,-6.05);g.bezierCurveTo(.34*d,-7.25,.46*d,-5.6,d,-4.25);g.stroke();
 g.beginPath();g.moveTo(d,4.3);g.bezierCurveTo(.56*d,4.7,.29*d,8.4,-1,6.3);g.quadraticCurveTo(-4.4,5.9,-5.2,3);g.stroke();
 g.fillStyle='rgba(173,108,74,.24)';g.beginPath();g.moveTo(-4,1);g.quadraticCurveTo(1,7,d*.54,3.6);g.quadraticCurveTo(0,10,-4,1);g.fill();
 g.restore()
}
// In the cut-in the normal sprite hand is only 15 texels wide. Follow its
// silhouette with finer ink at the same wrist, including the closing thumb.
function grip(g,x,y,a,reverse,open){
 g.save();g.translate(x,y);g.rotate(a);if(reverse)g.scale(1,-1);
 g.lineCap=g.lineJoin='round';
 const skin=g.createLinearGradient(0,-9,1,9);
 for(const [m,col] of [[0,'#c69170'],[.17,'#f2cfac'],[.48,'#f4d3ad'],[.75,'#e8bd96'],[1,'#b88262']])skin.addColorStop(m,col);
 function ink(path,color,line='#865a44c2',w=.53){
  const p=new Path2D(path);g.fillStyle=color;g.strokeStyle=line;g.lineWidth=w;
  if(color)g.fill(p);g.stroke(p)
 }
 // The slack fingers reach under the cloth, then close in succession.
 if(open>.115){
  for(let i=3;i>=0;i--){
   const root=-3.3+i*2.53,ext=[8.3,9.1,8,5.5][i]*clamp(open*1.18-i*.055);
   g.save();g.translate(3,root+.05);g.rotate((i-1.4)*.13*open);
   const tip=2+ext;
   const Y=[-.2,.42,.76,.9][i]+(1-open)*1.15;
   ink('M-1 -1.55 Q3 -1.85 '+(tip-1)+' '+(Y-1.14)+' q2 -.02 2 .98 q-.12 1.45 -1.96 1.02 L.35 1.39',skin);
   ink('M'+(tip*.55)+' -.73 l-.18 .86',null,'#b8846759',.35);
   g.restore()
  }
 }
 const cl=1-open;
 if(open<=.115)ink('M-8 -4.16 Q-6 -4.4 -4 -6.2 Q-1 -9 2 -8.1 Q4 -7.6 3.5 -6.6 Q2.8 -5.4 .6 -5.9 L-1 -3.1',skin);
 g.save();g.scale(1-.15*open,1);
 if(open>.46){
  ink('M-8 -4.2 C-4 -4.6 -3 -6.1 1 -6.5 Q4 -6.6 5 -5.9 L6 -4.7',null);
  ink('M-8 -4.2 C-4 -4.6 -3 -6.1 1 -6.5 Q4 -6.6 5 -5.9 L5.9 5.3 Q-.2 7.1 -4.3 5.3 L-8 4.1',skin,'transparent');
  ink('M5.75 5.28 Q-.2 7.1 -4.3 5.3 L-8 4.1',null);
 }else ink('M-8 -4.2 C-4 -4.6 -2 -6.7 1.8 -6.6 Q6.4 -6.5 7.1 -5.3 Q8.3 -3.8 6.8 -2.7 Q8.7 -1.4 7.1 .3 Q8 2.2 6.1 3.1 Q6.7 5.5 4.4 6 Q-.2 7.1 -4.3 5.3 Q-6 4.5 -8 4.1',skin);
 g.globalAlpha=cl*cl;
 for(const [i,yy] of [-2.7,.34,3.12].entries()){
  const X=[6.8,7.1,6.1][i];
  ink('M'+X+' '+yy+' q-1.4 -.73 -3.4 -.16',null,'#8f5442a3',.44);
  ink('M'+(X-2)+' '+(yy+.74)+' l1.8 .12',null,'#ffe9c8b8',.56);
 }
 g.restore();
 if(open>.115){
  g.save();g.translate(-4,-3);g.rotate(-.66*open);
  ink('M-2 -1 Q1.7 -3.9 4 -3.7 L7 -3.2 Q8.6 -2 7.1 -1 L4 -.95 Q1 -.55 0 1',skin);
  g.restore();
 }
 ink('M-5 -2 Q-3 -3 -1 -3.34 M-4 -.58 L.8 -1.23',null,'#ffedce94',.45);
 g.restore()
}

function renderRelay(g,k,t,s,next,width){
 if(t>=.9){don(g,next,t,s,width);return}
 const {a,b,camera}=relayTrack(t);
 const ax=-86+a+camera,bx=86+b+camera;
 const qa=6.3+a/21,qb=1+b/21,wa=Math.cos(qa*Math.PI/8),wb=Math.cos(qb*Math.PI/8);
 const load=ramp(t,-1.25,-.68)*(1-ramp(t,-.60,-.09)),launch=ramp(t,-.49,-.025);
 const ay=42+strideHeight(qa),by=13+strideHeight(qb)+10*(1-launch)+16*load;
 const reach=ramp(t,-.83,-.045),letgo=ramp(t,.035,.38),pull=ramp(t,.035,.62);
 const offer=reach*(1-letgo),tired=ramp(t,.1,.88);
 const turn=ramp(t,-.53,-.17),drive=ramp(t,-.45,.08)*(1-ramp(t,.28,.89));
 const wait=1-ramp(t,-.85,-.21);
 shadow(g,ax,202,1);shadow(g,bx,173,1);
 // Incoming runner. The arm is carried in front of the chest, then
 // extends from the elbow. The free arm takes the next swing on release.
 feet(g,k,ax,ay,qa);
 const pitch=.032*wa+.055*offer+.21*tired-.045*(1-reach);
 const give=spine(ax,ay,pitch);
 const carry=(1-wa)*.5;
 give.draw(g,()=>{
  g.translate(-136,-135);
  counterSwing(g,k,145,74,(1-carry)*.86*(1-reach)+.045+.85*letgo);
  cut(g,paint(k,'t',6),'M56 0H196V60L162 63L150 83L158 96L153 135L115 135L124 117L131 90L138 72L145 62L135 56Z');
 });
 const [gx,gy]=give.point(17,-61);
 const u=mix(2.13-.82*carry,.61,offer)+(.46+.30*wa)*letgo;
 const v=mix(.23-.85*carry,-.12,offer)+.81*letgo;
 const elbowX=gx+44*Math.cos(u),elbowY=gy+44*Math.sin(u);
 const ux=elbowX+49*Math.cos(v),uy=elbowY+49*Math.sin(v);
 // Outgoing runner has started his turn before the incoming hand arrives.
 if(t<0)setLegs(g,next,bx,by,qb,t,b,launch);else feet(g,next,bx,by,qb);
 const ready=ramp(t,-.69,-.385);
 const [sx,sy]=t<-.43?waiting(g,next,t,bx,by,load):
  receive(g,next,t+.33,(qb-1)/26,bx,by,turn,load,drive);
 const grasp=ramp(t,-.12,-.016)*(1-ramp(t,.035,.16));
 const outX=bx-63+113*pull+25*wait-9*load+13*ramp(t,-.52,-.22)*(1-ramp(t,-.22,0));
 const outY=by-10+9*ramp(t,-.34,-.08)*(1-ramp(t,.045,.32))+7*wait-24*pull+13*Math.sin(pull*Math.PI);
 // Flex at the elbow in profile instead of foreshortening the forearm.
 const reachBack=ramp(t,-1.36,-.46);
 const armAngle=1.68+.36*reachBack,foreAngle=2.8+.48*reachBack;
 const xe=sx+39*Math.cos(armAngle),ye=sy+39*Math.sin(armAngle);
 const rx=mix(xe+38*Math.cos(foreAngle),mix(outX,ux+13,grasp),ready);
 const ry=mix(ye+38*Math.sin(foreAngle),mix(outY,uy+14,grasp),ready);
 const change=ramp(t,-.064,-.002);
 const px=mix(ux,rx,change),py=mix(uy,ry,change);
 const ex=mix(xe,(sx+rx)*.5+9*wait-29*pull,ready);
 const ey=mix(ye,(sy+ry)*.5+3+18*load+27*pull+8*wait,ready);
 const q=Math.atan2(ry-ey,rx-ex);
 reachArm(g,k,gx,gy,elbowX,elbowY,ux-6*Math.cos(v),uy-6*Math.sin(v));
 if(t<.026)reachArm(g,next,sx,sy,ex,ey,rx-6*Math.cos(q),ry-6*Math.sin(q));
 cloth(g,k,px,py,t,wa);
 // The two fists hold separate points on the folded cloth.
 const pinch=ramp(t,-.074,-.048)*(1-ramp(t,.039,.088));
 if(pinch>0){
  const x0=mix(px,ux,pinch),y0=mix(py,uy,pinch);
  const x1=mix(px,rx,pinch),y1=mix(py,ry,pinch);
  g.save();g.lineCap='round';g.beginPath();g.moveTo(x0,y0);
  g.quadraticCurveTo(x0+2,y1-1,x1,y1);
  for(const [colour,w] of [['#562c24',9],['rgb('+k.sash.join(',')+')',7.6],['#fff3c378',1.2]]){
   g.strokeStyle=colour;g.lineWidth=w;g.stroke()
  }
  g.restore()
 }
 grip(g,ux,uy,v,false,ramp(t,.018,.09)*(1-ramp(t,.27,.37)));
 if(t>=.026)reachArm(g,next,sx,sy,ex,ey,rx-6*Math.cos(q),ry-6*Math.sin(q));
 grip(g,rx,ry,q,true,(.36+.64*ramp(t,-1.32,-.60))*(1-ramp(t,-.067,.012)))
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
// Split front cels at the waistband: the feet stay on the pavement,
// the pelvis transfers weight and the chest tracks the exchange.
function waterBody(g,k,j,crew,watch,axis,hip){
 function upper(fn){axis.draw(g,()=>{g.translate(crew?-47:-56,-135);fn()})}
 const n=j>>1,c=paint(k,crew?'w':'f',n);
 if(crew){
  cut(g,c,'M16 137H78V158H101V300H0V158H16Z');
  upper(()=>{
  const top=watch?48:0;
  cut(g,paint(k,'w',0),'M10 '+top+'H71L69 91L73 144H15L20 110L37 106L39 68L17 68Z');
  if(watch)head(g,{...k,art:null,key:'crew'},46,50,-1,.035);
  cut(g,c,'M67 56H101V145H76L69 89Z');
  // Cover the original, tucked-in bottle with the team bib.
  g.fillStyle='#28395b';g.fillRect(21,63,20,48);
  g.fillStyle='#f7f5ea';g.fillRect(20,70,49,36);
  g.strokeStyle='#aea79f';g.lineWidth=.6;g.strokeRect(20,70,49,36);
  g.fillStyle='#34374a';g.font='bold 17px sans-serif';g.textAlign='center';g.fillText('給水',44,95,42);
  });
 }else{
  const frame=frontCel(k,j,c);
  cut(g,frame,'M32 131H80L84 154V168H109V300H0V168H28V155Z');
  g.save();g.translate(56,146);g.rotate(hip);g.translate(-56,-146);
  cut(g,paint(k,'f',0),'M34 132H78L79 142L56 145L34 142Z');
  g.restore();
  upper(()=>{
  cut(g,paint(k,'f',4),'M50 46H64L66 50L78 55L81 69L77 75L76 112L80 138H28L35 111L36 73Z');
  cut(g,paint(k,'f',0),'M29 55L38 53L49 90L53 111H33L33 74Z');
  });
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
 const stretch=offer*(1-withdraw),extended=reach*(1-take);
 const foot=strideWave(s,2),other=strideWave(s,9);
 const glance=ramp(t,-.87,-.48)*(1-ramp(t,.05,.4));
 const pitch=.044*foot+.115*extended-.048*sip;
 const chest=spine(56,135,pitch,.04*foot+.018*extended,1-.078*extended);
 const crew=spine(47,135,.035*other-.11*stretch,.038*other-.012*stretch,1-.065*stretch);
 const [neck,nape]=chest.point(1,-86);
 const ox=h+scale*(-36-46*offer+49*withdraw+2*other),oy=hy+scale*(-37+12*withdraw);
 const wx=x+mix(45,82,reach)-take*51+(neck-56-23)*sip;
 const wy=y-30-9*reach+take*7-41*sip;
 const hold=ramp(t,-.22,-.025)*(1-ramp(t,.06,.27));
 const ax=mix(wx,ox,hold),ay=mix(wy,oy-6,hold);
 const swap=ramp(t,-.02,.08),bx=mix(ox,ax,swap),by=mix(oy-5,ay,swap);
 shadow(g,x,y+163,1);shadow(g,h,hy+162*scale,scale);
 at(g,h,hy,()=>{
  at(g,-47,-135,()=>waterBody(g,k,m,true,t<.5,crew,0));
  const [jx,jy]=crew.point(-24,-67);
  jacket(g,k,jx-47,jy-135,-42-15*stretch+3*other,-33-2*stretch,(ox-h)/scale+7,(oy-hy)/scale+8);
 },scale);
 at(g,x-56,y-135,()=>waterBody(g,k,j,false,false,chest,-.068*foot));
 head(g,k,x+neck-56,y+nape-135,glance>.45?1:0,.10*glance+.33*pitch-.09*sip);
 const [lx,ly]=chest.point(-26,-68),[rx,ry]=chest.point(26,-68);
 const swing=.5+.5*Math.cos((j-1)*Math.PI/8);
 const fx=x-38+25*swing,fy=y+2-44*swing;
 limb(g,k,x+lx-56,y+ly-135,x-43+pitch*40,y-35+7*swing,fx-3,fy+5*swing);
 palm(g,k,fx,fy,1.38-2.21*swing);

 const ex=x+40+12*extended-7*sip,ey=y-23-4*extended-20*sip;
 limb(g,k,x+rx-56,y+ry-135,ex+pitch*39,ey,ax-5*extended+5*sip,ay+6);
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
// The leading hand guides one edge over the crown while the other
// pulls the material down the outside of the opposite shoulder.
function don(g,k,t,s,width){
 if(!ROAD.naturalWidth)road(g,width,false,s);
 const j=phase(s,1),n=j>>1,y=31+bounce(s,1);
 const lift=ramp(t,.96,1.51),through=ramp(t,1.49,1.96);
 const duck=ramp(t,1.14,1.47)*(1-ramp(t,1.48,1.84));
 const pull=ramp(t,1.35,1.94),settle=ramp(t,1.87,2.23);
 const bare={...k,bare:true,key:k.key+'bare',sash:k.shirt};
 shadow(g,0,195,1);
 at(g,0,y,()=>{
  if(t>=2.23){
   const c=paint(k,'f',n),f=frontCel(k,j,c);
   g.drawImage(f,-56,-135);return;
  }
  const weight=strideWave(s,1);
  const tilt=(.049*weight-.117*duck+.06*through)*(1-settle);
  const chest=spine(56,135,tilt,(.055*weight+.109*pull)*(1-settle),1-.04*duck,1-.117*duck);
  const [nx,ny]=chest.point(1,-86);
  const x1=nx-57-12-15*lift+11*through,x2=nx-56+13+21*lift-14*pull;
  const y1=-35-79*lift+34*through,y2=-29-36*ramp(t,1.09,1.48)+57*pull;
  function band(a,b,c,d,e,f,h,i,back=false){
   g.save();g.lineCap='round';g.beginPath();g.moveTo(a,b);
   g.bezierCurveTo(c,d,e,f,h,i);
   const col='rgb('+k.sash.map(v=>Math.min(255,Math.round(v*(back?.79:1.18)))).join(',')+')';
   g.strokeStyle='#381525b0';g.lineWidth=10;g.stroke();
   g.strokeStyle=col;g.lineWidth=8.1;g.stroke();
   g.translate(0,-1.8);g.strokeStyle='rgba(255,247,218,.34)';g.lineWidth=1;g.stroke();
   g.restore()
  }
  const top=y1-7-17*lift+24*through;
  const behind=()=>band(x1,y1,x1+8,top-6*lift,x2-4-20*through,top-18*lift+50*through,x2,y2,true);
  if(t>1.405)behind();
  at(g,-56,-135,()=>waterBody(g,bare,j,false,false,chest,-.066*weight));
  at(g,nx-56,ny-135+duck*5,()=>{g.scale(1,1-.085*duck);head(g,k,0,0,0,tilt-.16*duck)});
  if(t<=1.405)behind();
  const sway=Math.sin(12*t)*(1-lift)*7;
  band(x1,y1,x1+1+sway+11*pull,y1+66-43*pull,x2-11-pull,y2+48-29*lift-42*pull,x2,y2);
  for(const [side,x,h] of [[-1,x1,y1],[1,x2,y2]]){
   const lead=side<0;
   const [sx,sy]=chest.point(side*26,-68);
   const e=lift*(1-through);
   const hx=mix(x,side*(28+(lead?1:-1)*weight*12),settle);
   const hy=mix(h,-25+(lead?1:-1)*weight*28,settle);
   const ex=side*(39+(lead?16:10)*e-4*settle);
   const ey=mix(-28-(lead?54:18)*e-(lead?through*18:0),-28,settle);
   const angle=Math.atan2(hy-ey,hx-ex);
   limb(g,k,sx-56,sy-135,ex,ey,hx-5*Math.cos(angle),hy-5*Math.sin(angle));
   palm(g,k,hx,hy,angle)
  }
 })
}
function label(opt,t){
 return opt.kind==='water'?(t<-.4?'並走してボトルを差し出す':t<.65?'給水':t<2.2?'走りながら給水':'再びペースを上げる'):
 (t< -1.39?'中継所へ':t<-.71?'次走者が待つ':t<-.205?'走り出す':t<.226?'襷渡し':t<.9?'襷を引き寄せる':t<2.13?'襷を肩に掛ける':(opt.leg+1)+'区へ')
}
// Cuts are selected by the race clock, so replay and frame stepping use
// exactly the same compositions. Units are native ink pixels per camera.
function cameraAt(t,water,z){
 if(water)return [0,39-5*z,1+.17*z];
 const {a,b,camera}=relayTrack(t);
 if(t< -1.39){
  const approach=ramp(t,-2.4,-1.39);
  return [-86+a+camera+51-21*approach,-30+8*approach,1.57+.16*approach];
 }
 if(t<-.71){
  const set=ramp(t,-1.39,-.71);
  return [86+b+camera-45-17*set,-13+24*set,1.69-.16*set];
 }
 if(t<-.205)return [27-21*ramp(t,-.71,-.205),26,1.07];
 if(t<.226){
  const swap=ramp(t,-.205,.226);
  return [22+9*swap,12+2*swap,3.85-.20*swap];
 }
 if(t<.9)return [12+24*ramp(t,.226,.90),29,1.11];
 if(t<2.13)return [0,-29+15*ramp(t,.9,2.13),1.8-.23*ramp(t,.9,2.13)];
 return [0,0,1];
}
// A lengthwise view down the course, with a fixed vanishing point.
function avenue(g,width,height,factor,reverse){
 const size=Math.max(width*1.14,height*1.22)*factor;
 g.save();
 if(reverse)g.scale(-1,1);
 g.drawImage(ROAD,-size*.465,-size*.48-5,size,size);
 g.restore()
}
function departure(g,k,t,width,height){
 const p=clamp((t-2.13)/.89);
 const stride=27*(t-2.13)+1;
 const j=Math.floor(stride)&15,id=k.key+'away'+j;
 let cel=cache.get(id);
 if(!cel){
  const body=paint(k,'b',j>>1);
  cel=S.cel('aB',j>>1,Boolean(j&1),body,paint(k,'b',0));
  if(cache.size>=80)cache.delete(cache.keys().next().value);
  cache.set(id,cel);
 }
 const scale=1.05/(1+1.12*p);
 const x=(21-12*p+2.2*Math.sin(stride*Math.PI/8))*scale;
 const y=-5+184*scale;
 shadow(g,x,y+2,scale);
 at(g,x,y,()=>{
  g.drawImage(cel,-cel.width/2,-300-S.rise(stride/16)*148);
 },scale)
}
function sideScene(g,width,height,t,fx,fy){
 const pan=relayTrack(t).camera;
 const scale=Math.max(1.13,(width+2*Math.abs(pan-fx))/1528,(height*.5-fy+252)/550);
 const image=softBG||BG;
 const close=width<345&&(t<-.71||t>=-.205&&t<.226);
 g.drawImage(close?image:BG,3,3,1530,505,pan-765*scale,252-505*scale*1.1,1530*scale,505*scale*1.1);
 const line=pan+61;
 g.fillStyle='#f9f8e3c2';g.beginPath();g.moveTo(line-16,132);g.lineTo(line-6,132);g.lineTo(line-42,256);g.lineTo(line-59,256);g.fill();
}

function frame(g,w,h,t,opt){
 warm();
 if(!sheets.t||!BG.naturalWidth||Object.values(sheets).some(a=>a.some(im=>!im.naturalWidth)))return;
 const water=opt.kind==='water',colors=kit(opt);
 const [first,last]=(opt.names||'').split(/\s*→\s*/);
 const k=selectRunner(colors,first,opt.appearance),next=selectRunner(colors,last);
 const u=Math.abs(t),s=Math.sign(t)*(.395*Math.min(.57,u)+.76*Math.max(0,u-.57));
 const z=water?ramp(t,-1.5,-.3)*(1-ramp(t,.24,1.24)):ramp(t,-1.06,-.21)*(1-ramp(t,.18,.9));
 const showH=Math.min(h,w*1.13),pad=(h-showH)/2;
 const base=Math.min(showH/460,w/467);
 const [cx,cy,lens]=opt.wide&&!water&&t<.9?[17,32,1.055]:cameraAt(t,water,z),zoom=base*lens;
 const width=w/zoom,height=showH/zoom;
 g.save();g.fillStyle='#0b1728';g.fillRect(0,0,w,h);g.translate(0,pad);
 g.beginPath();g.rect(0,0,w,showH);g.clip();
 g.translate(w*.5,showH*.5);g.scale(zoom,zoom);g.translate(-cx,-cy);
 if(water)renderWater(g,k,t,s,width,[3,4,7,8].includes(opt.leg));
 else{
  if(t<.9){soften();sideScene(g,width,height,t,cx,cy)}
  else if(ROAD.naturalWidth)avenue(g,width,height,t<2.13?1.46-.27*ramp(t,.9,2.13):1+.07*(t-2.13),t<2.13);
  if(t>=2.13&&ROAD.naturalWidth)departure(g,next,t,width,height);
  else renderRelay(g,k,t,s,next,width);
 }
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
