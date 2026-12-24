// Broadcast and interactive cameras for RaceTV. Use the actual race atlases; all clocks are in race seconds.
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
// Full pose sheet, four columns of 448 x 512. Registration is relative
// to the waist. The moving hands, cloth, shoes and legs remain in world
// space so a change of lens does not move the exchange point.
const drawings=new Image(), drawn=new Map();
drawings.src=new URL('exchange-cels.webp?v=1',C?.src||document.baseURI).href;
const atlas=[
 // waist, height of hair, shoulder contours in each drawing
 [94,224,20,'M87 8H186V96L148 107L145 143L125 229H58L79 168L85 152L106 130L103 101L87 95Z'],
 [83,241,33,'M72 24H180V101L147 122L145 158L108 247H44L65 177L84 157L99 138L94 110L77 105Z'],
 [84,246,47,'M90 38H182V105L156 126L149 158L112 251H44L70 194L101 161L103 126L90 115Z'],
 [97,244,49,'M98 38H202V118L172 131L164 164L123 253H59L80 204L100 173L112 141L115 125L98 114Z'],
 [111,235,38,'M118 29H213V103L190 120L177 161L134 243H76L102 168L123 146L126 116L118 111Z'],
 [112,238,40,'M118 27H207V102L181 119L178 160L140 246H76L108 173L122 145L120 121L105 115Z'],
 [106,231,42,'M106 28H210V111L174 120L164 158L127 241H74L101 150L116 140L128 111L106 96Z'],
 [126,229,30,'M116 18H224V102L183 118L178 161L148 237H97L115 146L127 119L140 103L116 94Z'],
 [137,215,8,'M120 2H220V83L182 92L187 133L166 179L173 223H105L109 145L123 123L119 94Z'],
 [120,215,10,'M110 3H208V91L174 102L175 137L145 190L153 223H87L93 141L110 114L107 94Z'],
 [124,214,9,'M114 1H206V91L179 100L181 139L155 192L156 222H91L100 140L116 119L112 92Z'],
 [114,220,9,'M92 1H194V55L181 62L176 69L176 86L161 89L175 98L175 125L146 204L155 226H73L89 157L111 133L104 100L92 90Z'],
 [138,214,10,'M115 2H211V85L186 104L179 151L168 222H95L109 144L115 97Z'],
 [144,212,10,'M112 2H214V91L193 109L187 149L171 217H100L113 149L113 103Z'],
 [145,212,10,'M117 2H218V92L197 110L190 150L171 219H101L117 149L118 103Z'],
 [134,213,9,'M112 1H208V90L186 106L180 154L166 221H91L101 151L116 105Z']
];
function poseArt(i,k){
 if(!drawings.naturalWidth)return;
 const key=i>=12?String(i):k.key+'@'+i;
 if(drawn.has(key))return drawn.get(key);
 const [x,y,top,path]=atlas[i],c=document.createElement('canvas');c.width=240;c.height=260;
 const ctx=c.getContext('2d',{willReadFrequently:true});
 ctx.save();ctx.clip(new Path2D(path));
 ctx.drawImage(drawings,448*(i%4)+80,512*(i>=8&&i<=11&&k.art?.gear===3?4:(i>>2)),240,260,0,0,240,260);
 // Exclude baked-in hands, sleeve ends and bottle under the articulated arms.
 if(i===12||i===15){
  const shift=i===12?-5:-11;
  ctx.clearRect(0,152,240,108);
  ctx.drawImage(drawings,448+80,1536+152,240,98,shift,152,240,98);
 }
 if(i===7){
  ctx.clearRect(0,122,240,138);
  ctx.drawImage(drawings,896+80,512+123,240,122,17,122,240,119);
 }
 ctx.restore();
 const data=ctx.getImageData(0,0,240,260),d=data.data;
 for(let j=0;j<d.length;j+=4){
  if(d[j+3]<5)continue;
  const X=j/4%240,Y=Math.floor(j/960),r=d[j],v=d[j+1],b=d[j+2];
  if(Y>y+2){d[j+3]=0;continue}
  if(i>=12)continue;
  if(i===7&&Y>113&&Y<181&&X>125&&X<177){
    d[j]=238;d[j+1]=121+Math.max(0,Y-143)*.26;d[j+2]=177
  }
  if(i>=8&&Y>=[175,175,174,174][i-8]&&X<[130,100,113,136][i-8]){
   
   if(X<x-32-.2*(Y-y)){d[j+3]=0;continue}
   
   d[j]=233;d[j+1]=119+6*Math.cos((Y+X*.41)/4);d[j+2]=173;
  }
  const pink=r-v>39&&b>v+12&&r>b*.94;
  const red=i>=8&&r-v>49&&b<v+14&&b>v-16;
  if(Y>top+69&&(pink||red)){
   const shade=(r+v+b)/(red?364:532);
   const u=(X-x-(y-Y)*.28)/70+.5;
   const col=red?k.sash:stripe(k.pat,u,(Y-top-73)/124)?k.trim:k.shirt;
   for(let a=0;a<3;a++)d[j+a]=col[a]*shade
  }
 }
 ctx.putImageData(data,0,0);
 if(i<8&&k.art?.gear===3){
  const [sx,sy]=[[123,70],[115,83],[124,97],[134,99],[151,90],[149,91],[179,91],[193,79]][i];
  ctx.save();ctx.translate(sx,sy);ctx.scale(i<6?-1:1,1);
  ctx.lineWidth=3;ctx.strokeStyle='#26293a';ctx.fillStyle='#142c48';
  ctx.stroke(new Path2D('M-27 -4 L-5 -1 L16 -1'));
  for(const a of (i<6?[-5,12]:[0])){
   ctx.beginPath();ctx.ellipse(a,0,9,6,-.1,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle='#74bdd2';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(a-5,-3);ctx.lineTo(a+2,-4);ctx.stroke()
  }
  ctx.restore();
 }
 const scale=132/(y-top);
 const sprite={img:c,x,y,scale};
 if(drawn.size>56)drawn.clear();
 drawn.set(key,sprite);return sprite
}
function drawPose(g,art,tip=0){
 const {img,x,y,scale}=art;g.transform(1,0,-tip/102,1,0,0);g.drawImage(img,-x*scale,-y*scale,img.width*scale,img.height*scale);
}
// 8 distinct poses. A short hold for the glance, then the receiving
// hand leads the first step and the athlete looks back down the road.
const keys=[
 // time, forward lean, rib-cage yaw, hip drop, open hand X,Y,Z, forward wrist X,Y
 [-1.45,17,.92,0,-57,-13,36,48,-30],
 [-.94,21,.87,3,-61,-7,36,52,-29],
 [-.70,25,.79,8,-63,0,37,56,-26],
 [-.55,28,.72,11,-61,2,38,59,-29],
 [-.42,29,.66,9,-59,-3,40,60,-32],
 [-.28,28,.52,4,-60,-17,43,61,-36],
 [-.085,22,.28,0,-46,-27,43,58,-44],
 [.13,17,.15,0,-34,-26,40,52,-42],
 [.39,14,.06,0,9,-22,34,41,-35]
];
function releasePose(t){
 let i=0;
 while(i<keys.length-2&&keys[i+1][0]<t)i++;
 const a=keys[Math.max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[Math.min(keys.length-1,i+2)];
 const h=clamp((t-b[0])/(c[0]-b[0]));
 const fields=b.map((v,j)=>v+.5*h*(c[j]-a[j]+h*(2*a[j]-5*v+4*c[j]-d[j]+h*(3*(v-c[j])+d[j]-a[j]))));
 return {cel:Math.min(7,i+Number(h>.50)),values:fields,weight:1-ramp(t,.2,.48)}
}

const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,f)=>a+(b-a)*f;
function ramp(t,a,b){const f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
const sheets={},cache=new Map();
function warm(){
 const data=window.TV3D_DATA;
 if(!data||sheets.t)return;
 for(const [key,part] of [['t',data.TEX6.tasuki],['r',data.TEX4.aS],['w',data.TEX6.wF],['f',data.TEX6.aF],['b',data.TEX6.aB],['d',data.TEX6.n45f],['n',data.TEX6.n45b],['u',data.TEX6.wS],['v',data.TEX6.wB]]){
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
 r:[114,115,114,116,115,115,113,117],w:Array(8).fill(47),u:Array(8).fill(110),v:Array(8).fill(56),n:Array(8).fill(96),b:Array(8).fill(51),f:Array(8).fill(56),d:Array(8).fill(97)};

function paint(k,tag,n){
 const id=k.key+tag+n;
 if(cache.has(id))return cache.get(id);
 const src=sheets[tag][n],c=document.createElement('canvas');
 c.width=src.width;c.height=src.height;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.drawImage(src,0,0);
 // At this scale the additional hairstyle covers the original fringe and
 // doubles the crown. Keep the artist's silhouette, colour and race gear.
 if(k.art&&!'wuv'.includes(tag))window.TasukiForm.paint(c,tag==='b'?'aB':tag==='f'?'aF':tag==='d'?'n45f':tag==='n'?'n45b':'aS',n,{...k.art,cut:0},null);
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
    if('wuv'.includes(tag))base=78;
    const yn=(y-56)/88,xn=(x-hips[tag][n]+11)/39;
    col='wuv'.includes(tag)?(y<146?k.shirt.map((v,j)=>.10*v+[29,45,74][j]):[36,45,68]):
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
// Draw the arm as a single silhouette. Only external edges receive ink.
// The gradients share a common elbow colour, even under foreshortening.
function drawLimb(g,x,y,ex,ey,wx,wy,coat=false,far=false,outer=0){
 const u=Math.atan2(ey-y,ex-x),v=Math.atan2(wy-ey,wx-ex);
 const a=Math.hypot(ex-x,ey-y),b=Math.hypot(wx-ex,wy-ey);
 const elbow=coat?8.4:5.45,shoulder=coat?10.2:8.45,cuff=coat?6.25:4.05;
 const shadow=coat?'#17223c':'#bd8765',mid=coat?'#303f62':'#eac39b',lit=coat?'#45567a':'#f8d8b1';
 const edge=coat?'#162440':'#875b44';
 const arm=new Path2D(),fore=new Path2D();
 // The deltoid flows into the triceps; the inner biceps tapers to the fold.
 const p=shoulder,r=elbow;
 arm.moveTo(0,-p);
 arm.bezierCurveTo(a*.22,-p-.7,a*.27,-p+1.55,a*.44,-p+1.75);
 arm.bezierCurveTo(a*.67,-p+1.7,a*.85,-r+.32,a,-r);
 arm.arc(a,0,r,-Math.PI/2,Math.PI/2);
 arm.bezierCurveTo(a*.86,r+.44,a*.7,p-1.3,a*.48,p-1.25);
 arm.bezierCurveTo(a*.31,p-1.1,a*.22,p+.46,0,p);
 arm.bezierCurveTo(-p*1.3,p*.89,-p*1.48,-p*.88,0,-p);arm.closePath();
 fore.moveTo(0,-r);
 fore.bezierCurveTo(.28*b,-r-2.04,.58*b,-cuff-.65,b,-cuff);
 fore.lineTo(b,cuff);
 fore.bezierCurveTo(.62*b,cuff+.24,.28*b,r+2.12,0,r);
 fore.arc(0,0,r,Math.PI/2,Math.PI*1.5);fore.closePath();
 const local=(X,Y,angle,fn)=>{g.save();g.translate(X,Y);g.rotate(angle);fn();g.restore()};
 const top=fn=>local(x,y,u,fn),bottom=fn=>local(ex,ey,v,fn);
 g.save();g.lineCap=g.lineJoin='round';
 g.strokeStyle=edge;g.lineWidth=coat?1.2:1.05;
 // Soften the cap where it enters the singlet, while keeping the
 // sleeve opening defined on the torso side.
 const pen=g.createRadialGradient(x,y,4,x,y,p+5);
 pen.addColorStop(0,edge+'36');pen.addColorStop(.56,edge+'83');pen.addColorStop(1,edge);
 g.strokeStyle=pen;
 top(()=>g.stroke(arm));bottom(()=>g.stroke(fore));
 g.fillStyle=mid;top(()=>g.fill(arm));bottom(()=>g.fill(fore));
 function wash(path,angle,radius,len,upper){
  g.save();g.clip(path);
  // Light direction is fixed in screen space as the elbow changes angle.
  const sun=.86*Math.cos(angle)-.51*Math.sin(angle),amt=Math.abs(sun);
  const n=(sun<0?-1:1)*radius;
  const grad=g.createLinearGradient(0,-n,0,n);
  for(const [i,c] of [[0,mid],[.26,lit],[.47,lit],[.69,mid],[1,shadow]])grad.addColorStop(i,c);
  g.globalAlpha=.48+.45*amt;g.fillStyle=grad;g.fill(path);g.globalAlpha=1;
  if(upper){
   const light=g.createRadialGradient(-2,-2,1,0,0,radius+4);
   light.addColorStop(0,lit);light.addColorStop(1,lit+'00');
   g.fillStyle=light;g.fill(path);
  }
  g.scale(1,sun<0?-1:1);
  g.fillStyle=coat?'#101a343e':'#9d60412e';g.beginPath();
  g.moveTo(-radius*.74,radius*.18);g.quadraticCurveTo(.10*len,radius*1.02,.64*len,radius*.41);
  g.lineTo(len,radius*.60);g.lineTo(len,radius*1.2);g.lineTo(-radius,radius*1.2);g.fill();
  if(coat){
   g.beginPath();g.moveTo(.11*len,-4);g.quadraticCurveTo(.39*len,-5,.93*len,-3.75);
   g.strokeStyle='#b1c3e4ad';g.lineWidth=1.05;g.stroke();
  }
  g.restore()
 }
 top(()=>wash(arm,u,p,a,true));bottom(()=>wash(fore,v,r+1,b,false));
 // One short crease inside the flexion, no circular elbow or transverse seam.
 g.save();const whole=new Path2D();
 const matrix=(X,Y,angle)=>new DOMMatrix([Math.cos(angle),Math.sin(angle),-Math.sin(angle),Math.cos(angle),X,Y]);
 whole.addPath(arm,matrix(x,y,u));whole.addPath(fore,matrix(ex,ey,v));g.clip(whole);
 const glow=g.createRadialGradient(ex-1,ey-1,1,ex,ey,r*1.72);
 glow.addColorStop(0,mid);glow.addColorStop(.55,mid+'e1');glow.addColorStop(1,mid+'00');
 g.fillStyle=glow;g.fillRect(ex-2*r,ey-2*r,4*r,4*r);
 const bend=Math.atan2(Math.sin(v-u),Math.cos(v-u));
 const flex=clamp((Math.abs(bend)-.36)/1.14)*clamp(Math.min(a,b)/12);
 if(flex>.001){
  g.translate(ex,ey);g.rotate(v);g.scale(1,Math.sign(bend));
  g.globalAlpha=.53*flex;g.strokeStyle=edge;g.lineWidth=coat?1.6:.66;
  g.beginPath();g.moveTo(1.5,r*.42);g.quadraticCurveTo(3,r*.91,9,r+.4);g.stroke()
 }
 g.restore();
 if(far){g.fillStyle=coat?'#141b3428':'#9d523519';g.fill(whole)}
 if(Math.abs(outer)>.36&&!far){
  g.save();g.translate(x,y);g.scale(Math.sign(outer),1);
  const w=ramp(Math.abs(outer),.36,.92);
  g.globalAlpha=w;
  const cap=g.createLinearGradient(-8,-6,4,7);
  cap.addColorStop(0,coat?'#2e3c5d':lit);
  cap.addColorStop(1,coat?'#35436600':mid+'00');
  g.fillStyle=cap;
  g.beginPath();g.moveTo(-7,-8.75);g.quadraticCurveTo(-2,-8.7,1,-8.1);
  g.quadraticCurveTo(6,-5,6,2);g.lineTo(-6,9);
  g.quadraticCurveTo(-5,-2,-7,-8.75);g.fill();
  g.restore()
 }
 g.restore()
}
function limb(g,k,x,y,ex,ey,wx,wy){
 drawLimb(g,x,y,ex,ey,wx,wy)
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
// The TV side shot and the free camera share the same joint solver.
function lowerProfile(g,k,x,ground,q,load,travel,start,drop=0){
 const pose=pelvisMotion(q,load,travel);pose.y+=drop;const p=[0,pose.y,pose.sway],legs=[];
 const project=P=>[x+P[0],ground+P[1]-156,P[2],1];
 for(const side of [-1,1]){
  const {hip,knee,toe,pitch:r}=legsAt(p,q,side,load,travel,start,pose);
  const L=project(hip),K=project(knee),T=project(toe);
  if(toe[1]>119)shadow(g,T[0]+10,ground,.42*clamp((toe[1]-119)/15));
  inkLeg(g,k,L,K,T,side,Math.PI*.5,false,side<0);
  at(g,T[0],T[1],()=>sneaker(g,k,false,Math.PI*.5-load*(side>0?.36:.04),r));
  legs.push({x:hip[0],y:hip[1]-pose.y,side,near:side>0,
   u:Math.atan2(L[0]-K[0],K[1]-L[1]),len:Math.hypot(K[0]-L[0],K[1]-L[1])})
 }
 at(g,x,ground+pose.y-156,()=>runningKit(g,k,false,Math.PI*.5-pose.yaw,pose,legs))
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
// Counter-swing about the far shoulder. Its upper arm stays rooted
// behind the chest even as the runner folds over after release.
function counterSwing(g,k,x,y,f){
 const u=2.80-1.33*f,v=1.91-2.49*f;
 const ex=x+43*Math.cos(u),ey=y+43*Math.sin(u);
 const hx=ex+37*Math.cos(v),hy=ey+37*Math.sin(v);
 drawLimb(g,x,y,ex,ey,hx,hy,false,true);
 grip(g,hx+4.9*Math.cos(v),hy+4.9*Math.sin(v),v,false,0);
}
// Before the first push, use the diagonal runner with a continuous
// jaw, neck, collar and trunk. The watch pose faces into the exchange.
function waiting(g,k,t,bx,by,load){
 const kit={...k,bare:true,key:k.key+'ready',sash:k.shirt};
 const open=ramp(t,-1.4,-.66);
 const coil=ramp(t,-.73,-.40);
 const tilt=.018-.152*load+.18*coil;
 const body=spine(bx,by,tilt,0,-.93,.945);
 const arm=body.point(-15,-68);
 const sx=arm[0],sy=arm[1];
 const recover=ramp(t,-.69,-.415);
 const elbow=[sx+13+15*open-10*recover,sy+38-5*open+3*recover];
 const a=1.88+.15*open+1.76*recover;
 const hand=[elbow[0]+32*Math.cos(a),elbow[1]+32*Math.sin(a)];
 body.draw(g,()=>{
  g.translate(-96,-135);
  cut(g,paint(kit,'d',0),'M81 0H150V60L132 68L124 79L121 100L119 124L119 136L74 136L71 126L82 103L83 81L76 68L81 56L95 47Z');
 });
 limb(g,k,sx,sy,elbow[0],elbow[1],hand[0]-5*Math.cos(a),hand[1]-5*Math.sin(a));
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
 const dir=t<.07?-1:1;
 head(g,k,nx,ny,dir,dir*.085+.055*turn);
 return axis.point(-25+24*turn,-68);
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

function drawWaiting(g,x,y,cue,art){
 const [u,v]=[[99,120],[87,136],[94,151],[107,155],[125,142],[119,144],[123,134],[148,135]][cue.cel];
 const sx=x+(u-art.x)*art.scale,sy=y+(v-art.y)*art.scale;
 const hx=x+cue.values[7],hy=y+cue.values[8];
 const far=sx+24;
 const ex=far+4,ey=sy+40;
 drawLimb(g,far,sy,ex,ey,hx,hy,false,true);
 grip(g,hx,hy,Math.atan2(hy-ey,hx-ex),false,0);
 at(g,x,y,()=>drawPose(g,art));
 return [sx,sy]
}
function renderRelay(g,k,t,s,next,width){
 if(t>=.9){don(g,next,t,s,width);return}
 const {a,b,camera}=relayTrack(t);
 const ax=-86+a+camera,bx=86+b+camera;
 const qa=1.54+a/21,qb=14.38+b/21,wa=Math.cos((6.3+a/21)*Math.PI/8);
 const load=ramp(t,-1.25,-.68)*(1-ramp(t,-.60,-.09));
 const waitingLoad=1-ramp(t,-.65,-.2);
 const cue=releasePose(t);
 const ay=46+pelvisMotion(qa,0,0).y,by=17+cue.values[3]+pelvisMotion(qb,waitingLoad,b+48.72).y;
 const reach=ramp(t,-.83,-.045),letgo=ramp(t,.035,.38),pull=ramp(t,.035,.62);
 const offer=reach*(1-letgo),tired=ramp(t,.1,.88);
 const turn=ramp(t,-.53,-.17),drive=ramp(t,-.45,.08)*(1-ramp(t,.28,.89));
 const wait=1-ramp(t,-.85,-.21);
 shadow(g,ax,202,1);shadow(g,bx,173,1);
 // Incoming runner. The arm is carried in front of the chest, then
 // extends from the elbow. The free arm takes the next swing on release.
 lowerProfile(g,k,ax,202,qa,0,0,false);
 const pitch=.032*wa+.055*offer+.21*tired-.045*(1-reach);
 const give=spine(ax,ay,pitch);
 const carry=(1-wa)*.5;
 give.draw(g,()=>{
  g.translate(-136,-135);
  counterSwing(g,k,145,74,(1-carry)*.86*(1-reach)+.045+.85*letgo);
  cut(g,paint(k,'t',6),'M56 0H196V60L162 63L150 83L158 96L153 135L115 135L124 117L131 90L138 72L145 62L135 56Z');
 });
 const [gx,gy]=give.point(17,-66);
 const u=mix(2.13-.82*carry,.61,offer)+(.46+.30*wa)*letgo;
 const v=mix(.23-.85*carry,-.12,offer)+.81*letgo;
 const elbowX=gx+44*Math.cos(u),elbowY=gy+44*Math.sin(u);
 const ux=elbowX+49*Math.cos(v),uy=elbowY+49*Math.sin(v);
 // Outgoing runner has started his turn before the incoming hand arrives.
 lowerProfile(g,next,bx,173,qb,waitingLoad,b+48.72,true,cue.values[3]);
 const ready=ramp(t,-.69,-.385);
 const art=t<.226&&(!next.art?.gear||next.art.gear===3)?poseArt(cue.cel,next):null;
 const [sx,sy]=art?drawWaiting(g,bx,by,cue,art):t<-.43?waiting(g,next,t,bx,by,load):
  receive(g,next,t+.33,(qb-14.38)/26,bx,by,turn,load,drive);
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
 limb(g,k,gx,gy,elbowX,elbowY,ux-6*Math.cos(v),uy-6*Math.sin(v));
 if(t<.026)limb(g,next,sx,sy,ex,ey,rx-6*Math.cos(q),ry-6*Math.sin(q));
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
 if(t>=.026)limb(g,next,sx,sy,ex,ey,rx-6*Math.cos(q),ry-6*Math.sin(q));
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
 drawLimb(g,x,y,ex,ey,hx,hy,true)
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

// The TV orbit uses the course tangent as azimuth zero. A separate replay
// camera never writes to the saved course camera or to the race clock.
const tau=Math.PI*2, degree=Math.PI/180;
function orbitCamera(opt){
 if(Number.isFinite(opt.azimuth))return {a:opt.azimuth*degree,e:.13,zoom:opt.zoom||1};
 if(opt.clean)return;
 const tv=window.TV3D;
 if(tv?.getCam?.()!=='orb')return;
 const c=tv.orb?.();
 if(c&&Number.isFinite(c.a))return {a:c.a,e:Math.max(.035,Math.min(.38,c.e||0)),zoom:Math.max(.8,Math.min(1.27,Math.pow(9/(c.r||9),.23)))};
}
const blend=(a,b,f)=>a.map((v,i)=>mix(v,b[i],f));
const offset=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
// For each of the five illustrated headings: sprite bank, registration
// at the waist, shoulder centre, and the unbroken head-to-jersey contour.
const inkViews=[
 ['f','aF',56,0,'M22 0H86V45L65 47L68 51L81 55L78 76L77 114L81 137H32L36 104L32 57L46 50L47 44L22 39Z'],
 ['d','n45f',96,8,'M80 0H148V54L121 58L119 64L127 74L122 90L120 107L120 137H77L83 104L88 82L90 66L94 57L101 53L94 45L81 40Z'],
 ['r','aS',114,15,'M102 0H177V51L144 50L140 60L149 78L147 95L137 111L135 137H100L109 91L118 76L127 58L126 48L107 38Z'],
 ['n','n45b',96,20,'M87 0H157V59L137 61L133 67L129 90L114 120L112 138H78L90 106L94 83L97 68L109 61L117 55L113 42L90 40Z'],
 ['b','aB',51,0,'M24 0H79V43L61 46L70 53Q66 76 73 82L72 101L78 138H24L31 106L29 82Q35 72 32 54L42 48L39 43L24 42Z']
];
const staffViews=[
 ['w','wF',47,0,'M17 0H77V45L62 49L80 59L74 86L79 141H18L24 90L16 59L38 48L21 44Z'],
 ['u','wS',110,13,'M86 0H171V50L141 48L139 73L147 101L136 141H91L101 113L100 69L112 58L117 47L86 45Z'],
 ['v','wB',60,0,'M26 0H90V42L69 49L85 60L81 105L86 140H26L33 98L29 59L46 49L26 42Z']
];
const cores=new Map();
function torso(k,view,crew,worn){
 const [tag,,waist,,shape]=view.cell,key=k.key+tag+Number(worn);
 if(cores.has(key))return cores.get(key);
 const src=paint({...k,key:k.key+'neutral',sash:worn?k.sash:k.shirt},tag,0),c=document.createElement('canvas');c.width=src.width;c.height=146;
 const g=c.getContext('2d',{willReadFrequently:true});cut(g,src,shape);
 // A separate clean shirt is needed before the loop goes over the head.
 // Preserve the original face, collar, shadows and side trim.
 const d=g.getImageData(0,0,c.width,c.height),pixels=d.data;
 for(let y=52;y<139;y++)for(let x=0;x<c.width;x++){
  const i=4*(y*c.width+x),r=pixels[i],b=pixels[i+2],v=pixels[i+1];
  if(!pixels[i+3])continue;
  const back=tag==='n'||tag==='b',side=tag==='r',diag=tag==='d';
  const dx=x-waist;
  if(crew){
   if(y>57&&y<131&&dx>-25&&dx<27){
    let light=.75+.13*Math.cos(dx*.12)+.04*Math.sin(y*.39+dx*.28);
    for(let j=0;j<3;j++)pixels[i+j]=[42,61,97][j]*light+k.shirt[j]*.075;
   }
   continue;
  }
  const sashX=tag==='f'?38+.596*(y-54):diag?95+.41*(y-56):side?145-.67*(y-84):back&&tag==='b'?69-.55*(y-52):131-.74*(y-62);
  const band=(tag==='b'&&y>=53&&x>=32&&x<=70)||(Math.abs(x-sashX)<(side?11:10))||
     (y>=76&&Math.abs(dx-(side?9:diag?6:tag==='n'?9:0))<(side?13:17));
  const elbow=(tag==='f'&&y>81&&y<108&&x>68)||(side&&y>71&&y<136&&x>108)||(diag&&y>94&&x>116);
  if(y<=(side?72:back?51:diag?56:51)||y>135||(!band&&!elbow))continue;
  if((tag==='n'||tag==='d')&&y<62)continue;
  if(!side&&y<75&&r>175&&v>137&&r-b>40)continue;
  const light=1.09+.10*Math.cos(.095*(dx-3))+.052*Math.cos(.32*y+.19*x)+.025*Math.cos(x*1.4-y*.74);
  const cloth=worn&&Math.abs(x-sashX)<5.2?k.sash:stripe(k.pat,(dx+11)/39,(y-56)/88)?k.trim:k.shirt;
  for(let j=0;j<3;j++)pixels[i+j]=cloth[j]*light;
 }
 g.putImageData(d,0,0);
 // Continue the far strap up to the neckline of the three-quarter cel.
 if(!crew&&tag==='d'){
  g.save();const tape=g.createLinearGradient(116,61,127,82);
  const fabric=f=>'rgb('+k.shirt.map(v=>Math.min(255,Math.round(v*f))).join(',')+')';
  tape.addColorStop(0,fabric(1.03));tape.addColorStop(1,fabric(1.14));
  g.fillStyle=tape;
  g.fill(new Path2D('M119 61Q122 62 125 64Q124 73 126 81L120 91L108 87L106 79Q119 85 119 61Z'));
  g.strokeStyle='#5132475c';g.lineWidth=.84;
  g.stroke(new Path2D('M119 61Q119 85 106 79 M125 64Q124 70 126 81'));g.restore()
 }
 if(crew&&tag!=='u'){
  g.fillStyle='#f4f1e4';g.fillRect(waist-21,71,42,30);
  g.fillStyle='#162746';g.font='bold 16px sans-serif';g.textAlign='center';g.fillText('給水',waist,92,39);
 }
 if(cores.size>=42)cores.delete(cores.keys().next().value);
 cores.set(key,c);return c;
}
// Race coordinates: X follows the road, Y points down, Z runs across it.
// All joint positions depend on distance and time, never camera heading.
function ik(a,b,pole,r,s){
 const v=b.map((x,i)=>x-a[i]),len=Math.max(.001,Math.hypot(...v));
 const dot=v.reduce((q,k,i)=>q+k*pole[i],0)/(len*len);
 const axis=pole.map((x,i)=>x-dot*v[i]);
 const along=Math.min(r,(len*len+r*r-s*s)/(2*len));
 const height=Math.sqrt(Math.max(0,r*r-along*along))/(Math.hypot(...axis)||1);
 return v.map((x,i)=>a[i]+x*along/len+axis[i]*height)
}
// Relative ankle path over a two-step cycle. During stance the road
// coordinate, then the ball of the foot, stays fixed as the hips advance.
const track=[
 [47,127,-6],[30,137,0],[9,137,0],[-12,137,0],[-29,132,10],[-43,126,29],
 [-64,113,51],[-80,94,68],[-79,77,83],[-63,63,96],[-42,61,91],[-21,68,76],
 [3,80,60],[28,97,38],[46,110,18],[54,120,1]
];
function footAt(q){
 const i=Math.floor(q),h=q-i,phase=(i&15)+h;
 const [a,b,c,d]=[-1,0,1,2].map(j=>track[(i+j)&15]);
 const path=b.map((v,k)=>v+.5*h*(c[k]-a[k]+h*(2*a[k]-5*v+4*c[k]-d[k]+h*(3*(v-c[k])+d[k]-a[k]))));
 if(phase>=1&&phase<=3)return [51-21*phase,137,0];
 if(phase>3&&phase<6){
  const r=path[2]*degree,w=1-ramp(phase,5,6);
  path[0]=mix(path[0],51-21*phase+26*(1-Math.cos(r))+19*Math.sin(r),w);
  path[1]=mix(path[1],156-26*Math.sin(r)-19*Math.cos(r),w)
 }
 return path
}
function pelvisMotion(q,load,travel){
 const a=(q-2.5)*Math.PI/8;
 const rise=-1.9+4.35*Math.cos(2*a)+3.6*ramp(travel,5,26)*(1-ramp(travel,39,64));
 const push=load*load;
 return {y:mix(rise,1+4*ramp(travel,0,5),push),
  sway:2.2*Math.cos(a)*(1-load)-3*load,
  roll:.076*Math.cos(a)*(1-load)+.056*load,
  yaw:-.235*Math.cos(a+.67)*(1-load)+.36*load}
}
function legsAt(p,q,side,load,travel,start,motion){
 const [x,y,r]=footAt(q+(side>0?0:8));
 const hip=offset(p,-side*11.4*Math.sin(motion.yaw),13-side*11.4*motion.roll,side*11.4*Math.cos(motion.yaw));
 const toe=[p[0]+x,y,p[2]-motion.sway+side*8.25];
 let pitch=r*degree;
 if(start){
  // The outgoing athlete pushes off the forward foot. The trailing
  // knee leaves first, before he settles into his normal cadence.
  const front=side<0;
  const step=front?ramp(travel,53,112):ramp(travel,1,58);
  const angle=front?.66*ramp(travel,34,72):.80*ramp(travel,0,32);
  const planted=(front?15:-36)-travel+26*(1-Math.cos(angle))+19*Math.sin(angle);
  toe[0]=mix(p[0]+planted,toe[0],step);
  toe[1]=mix(156-26*Math.sin(angle)-19*Math.cos(angle),toe[1],step);
  toe[2]+=side*(1-step)*7;
  pitch=mix(angle,pitch,step)
 }
 const knee=ik(hip,toe,[1,0,side*.045+load*.31],64,67);
 return {hip,knee,toe,pitch}
}
// The five ink drawings have different lean and crown offsets. Register
// their waist, neck and head to one spine before blending adjacent views.
const register={f:[57,57],d:[110,114],r:[135,136],n:[120,125],b:[51,51],w:[47,47],u:[124,133],v:[57,57]};
let board,brush;
function inkTorso(g,kit,crew,worn,angle,neck,crown,gaze){
 const bank=crew?staffViews:inkViews;
 const rel=Math.atan2(Math.sin(angle),Math.cos(angle)),u=Math.abs(rel)*(bank.length-1)/Math.PI;
 const lo=Math.min(bank.length-2,Math.floor(u)),f=ramp(u-lo,.26,.74);
 if(!board){
  board=document.createElement('canvas');board.width=256;board.height=320;
  brush=board.getContext('2d');
 }
 const b=brush;b.clearRect(0,0,256,320);
 b.save();b.scale(2,2);b.translate(64,10);
 const main=f>.5?lo+1:lo;
 function stamp(j,head,face=rel){
  const weight=head?1:j===lo?1-f:f;if(weight<.0001)return;
  const flip=face<0&&j&&j<bank.length-1?-1:1;
  const cell=bank[j],[tag,,hip]=cell;
  const [nx,hx]=register[tag],img=torso(kit,{cell},crew,worn);
  const scale=crew?.96:1;
  const dx=neck-flip*(nx-hip)*scale;
  const bias=[0,1,2,1.3,0][j]*flip;
  const desired=2*Math.sin(face);
  const ratio=tag==='d'?.876:tag==='n'?.9:1;
  const width=tag==='d'?.9:tag==='n'?.92:scale;
  const surf=crown+desired-bias;
  const start=(tag==='d'||tag==='n')?60:51;
  const cutY=53;
  if(head){
   b.save();b.translate(surf,cutY);
   b.scale(flip*width,ratio);
   b.drawImage(img,0,0,img.width,start,-hx,-start,img.width,start);
   b.restore()
  }else{
   const tuck=flip*({r:-3.5,n:1,d:-2.5,f:0,b:0,w:0,u:-2,v:0}[tag]||0);
   const sections=[[start,70,cutY-1,69,surf-flip*(hx-hip)*width,dx],[70,137,69,137,dx,tuck]];
   for(const [y,end,top,last,x0,x1] of sections){
    b.save();b.translate(x0,top);b.transform(flip*scale,0,(x1-x0)/(end-y),(last-top)/(end-y),0,0);
    b.drawImage(img,0,y,img.width,end-y,-hip,0,img.width,end-y);b.restore()
   }
  }
 }
 // Fully opaque trunk and a single, unbroken facial contour.
 stamp(main,false);
 b.save();b.globalCompositeOperation='source-atop';b.globalAlpha=crew?0:Math.min(f,1-f)*.5;
 stamp(main===lo?lo+1:lo,false);b.restore();
 if(crew&&bank[main][0]!=='u'){
  const n=neck;
  b.save();b.translate(n,54);
  b.fillStyle='#2a3957';b.beginPath();
  b.moveTo(-22,12);b.quadraticCurveTo(-21,3,-13,0);b.lineTo(-12,-3);
  b.lineTo(12,-3);b.lineTo(13,0);b.quadraticCurveTo(21,3,22,12);
  b.lineTo(13,15);b.lineTo(-13,15);b.fill();
  b.strokeStyle='#536282';b.lineWidth=.83;b.beginPath();b.moveTo(-12,1);
  b.quadraticCurveTo(0,9,12,1);b.stroke();b.restore();
 }
 // Taper the bottom edge to the moving waistband across all cel widths.
 b.save();b.globalCompositeOperation='destination-in';
 const waist=21.7-2.8*Math.abs(Math.sin(angle));
 b.fillStyle='#000';b.beginPath();b.moveTo(-67,-10);b.lineTo(67,-10);b.lineTo(67,98);
 b.lineTo(waist+5,111);b.quadraticCurveTo(waist,125,waist,142);
 b.lineTo(-waist,142);b.quadraticCurveTo(-waist,125,-waist-5,111);
 b.lineTo(-67,98);b.closePath();b.fill();b.restore();
 if(gaze==null)stamp(main,true);
 else{
  const face=Math.atan2(Math.sin(gaze),Math.cos(gaze));
  const dir=Math.round(Math.abs(face)*(bank.length-1)/Math.PI);
  stamp(dir,true,face)
 }
 b.restore();g.drawImage(board,-64,-145,128,160)
}
// A thigh and calf share a continuous silhouette. Reuse the atlas for
// the fabric and skin tones without exposing a rectangular sprite edge.
function inkLeg(g,k,L,K,T,side,angle,crew,far){
 const f=L[3],dx=(K[0]-L[0])/f,dy=(K[1]-L[1])/f;
 const sx=(T[0]-K[0])/f,sy=(T[1]-K[1])/f;
 const a=Math.max(1,Math.hypot(dx,dy)),b=Math.max(1,Math.hypot(sx,sy));
 const u=Math.atan2(-dx,dy),v=Math.atan2(-sx,sy);
 const cs=Math.cos(angle),sn=Math.sin(angle);
 const bulk=Math.abs(sn),radius=crew?9.4:7.4,w=crew?13:11.9;
 const cuff=crew?7.6:5.08;
 const thigh=new Path2D(),leg=new Path2D();
 thigh.moveTo(-w,0);
 thigh.bezierCurveTo(-w-1,.41*a,-radius-.9,.73*a,-radius,a);
 thigh.bezierCurveTo(-radius,a+radius*1.29,radius,a+radius*1.38,radius,a);
 thigh.bezierCurveTo(radius+.38,.77*a,w+1.9,.59*a,w,0);
 thigh.quadraticCurveTo(0,-12,-w,0);thigh.closePath();
 leg.moveTo(-radius,0);
 leg.bezierCurveTo(-radius-.1,b*.12,-10.2-1.8*bulk,b*.22,-8.65,b*.43);
 leg.bezierCurveTo(-7.4,b*.62,-cuff+.4,b*.91,-cuff,b+2);
 leg.quadraticCurveTo(.1,b+4,cuff,b+2);
 leg.bezierCurveTo(cuff-.3,b*.65,radius+.25,b*.49,radius,b*.29);
 leg.quadraticCurveTo(radius-.55,b*.14,radius,0);
 leg.bezierCurveTo(radius,-radius*1.27,-radius,-radius*1.27,-radius,0);leg.closePath();
 const reflect=sn<0?-1:1;
 const segment=(x,y,theta,fn)=>{g.save();g.translate(x,y);g.rotate(theta);g.scale(reflect,1);fn();g.restore()};
 const upper=fn=>segment(0,0,u,fn),lower=fn=>segment(dx,dy,v,fn);
 g.save();g.translate(L[0],L[1]);g.scale(f,f);g.lineJoin=g.lineCap='round';
 g.strokeStyle=crew?'#18253c':'#86593ebf';g.lineWidth=1.2;
 upper(()=>g.stroke(thigh));lower(()=>g.stroke(leg));
 function fill(path,rad,len,t){
  const grad=g.createLinearGradient(-rad,0,rad*.92,1);
  const shades=crew?['#222b48','#2f3b5c','#3e4e72','#344568','#253351']:['#c58f6c','#e0b58f','#f3d0a7','#f6d7b1','#ddb089'];
  if(reflect<0)shades.reverse();
  shades.forEach((val,i)=>grad.addColorStop([0,.22,.58,.8,1][i],val));
  g.fillStyle=grad;g.fill(path);
  g.save();g.clip(path);
  if(!crew){
   g.globalAlpha=.17;const src=paint(k,'r',0);
   if(t)g.drawImage(src,129,178,11,23,-rad,-1,2*rad,len+2);
   else g.drawImage(src,149,223,11,29,-rad,-1,2*rad,len+2);
   g.globalAlpha=1
  }
  g.fillStyle=crew?'#10182b4c':'#aa694528';g.beginPath();g.moveTo(-rad,-2);
  g.quadraticCurveTo(.8*rad,.24*len,-rad*.54,.72*len);
  g.lineTo(-rad*.66,len);g.lineTo(-rad-4,len);g.lineTo(-rad-4,-2);g.fill();
  if(far){g.fillStyle=crew?'#0e142621':'#803f2d18';g.fill(path)}
  g.restore()
 }
 const calfBehind=T[2]<K[2];
 if(calfBehind)lower(()=>fill(leg,9.5,b,false));
 upper(()=>fill(thigh,w,a,true));
 if(!calfBehind)lower(()=>fill(leg,9.5,b,false));
 // Feather the two washes at the knee rather than stamping a joint.
 const blend=g.createRadialGradient(dx,dy,0,dx,dy,radius*1.35);
 const tone=crew?(far?'#2c3855':'#364361'):(far?'#dcb38e':'#efcba3');
 blend.addColorStop(0,tone);blend.addColorStop(.48,tone+'ea');blend.addColorStop(1,tone+'00');
 const mask=new Path2D();
 for(const [X,Y,r,path] of [[0,0,u,thigh],[dx,dy,v,leg]])
  mask.addPath(path,new DOMMatrix([reflect*Math.cos(r),reflect*Math.sin(r),-Math.sin(r),Math.cos(r),X,Y]));
 g.save();g.clip(mask);g.fillStyle=blend;g.fillRect(dx-15,dy-15,30,30);
 if(crew){
  const z=-side*cs*7;
  g.beginPath();g.moveTo(z,0);g.lineTo(dx*.8+z,dy*.8);
  g.quadraticCurveTo(dx+z,dy,dx+.18*sx+z*.9,dy+.18*sy);g.lineTo(dx+sx+z*.71,dy+sy-3);
  g.lineWidth=2.25;g.strokeStyle='#cdd4de';g.stroke();
  g.fillStyle='#1720427d';g.beginPath();g.moveTo(dx-9,dy-4);g.lineTo(dx+5,dy+1);g.lineTo(dx-9,dy);g.fill()
 }else{
  g.translate(dx,dy);g.rotate((u+v)*.5);g.scale(reflect,1);
  const bend=Math.abs(Math.sin((u-v)*.5));
  g.fillStyle='#a4654225';g.beginPath();g.moveTo(-9,-3);
  g.quadraticCurveTo(-3,1,1,3);g.quadraticCurveTo(-4,1,-8,4+2*bend);g.fill();
  g.fillStyle='#fff1cf28';g.beginPath();g.ellipse(sn*sn*3.2,-.7,2.8,1.8,-.28,0,Math.PI*2);g.fill()
 }
 g.restore();g.restore()
}
function sneaker(g,k,crew,az,pitch){
 const sin=Math.sin(az),cos=Math.cos(az),sx=Math.abs(sin),sign=sin<0?-1:1;
 const side=paint(k,crew?'u':'r',0);
 const front=1-ramp(sx,.26,.52);
 if(front>0){
  const rear=cos<0,src=paint(crew?{...k,key:k.key+'staff',art:null}:k,rear?'b':'f',0);
  g.save();g.translate(8*sin,0);g.rotate(sign*pitch*sx);
  g.scale(1+sx*.48,.91+.35*Math.abs(Math.sin(pitch)));
  g.globalAlpha=front>.5?1:front;
  S.pivot(g,src,rear?'M29 274H54V300H26Z':'M37 272H65V300H36Z',rear?44:50,rear?275:274,0,0);
  g.restore()
 }
 if(front<1){
  g.save();g.scale(sign*Math.max(.48,sx),1);g.rotate(pitch);g.scale(.94,1);
  g.globalAlpha=Math.min(1,1.5*(1-front));
  S.pivot(g,side,'M152 275Q164 281 174 273L214 263V300H149Z',crew?165:166,crew?279:276,0,0);
  g.restore()
 }
}
function runningKit(g,k,crew,angle,motion,legs){
 const sn=Math.sin(angle),cs=Math.cos(angle),profile=Math.abs(sn);
 const w=21.4-2.6*profile,roll=motion.roll*cs-.05*sn;
 const base=crew?[43,57,88]:k.shorts;
 const col=(b,a=1)=>'rgba('+base.map(t=>Math.min(255,Math.round(t*b))).join(',')+','+a+')';
 g.save();g.lineCap=g.lineJoin='round';
 g.fillStyle=col(.91);g.beginPath();
 g.moveTo(-w,-3);g.lineTo(w,-3);g.quadraticCurveTo(w+2,9,w-2,15);
 g.quadraticCurveTo(0,24,-w+2,15);g.quadraticCurveTo(-w-2,9,-w,-3);g.fill();
 for(const {x,y,u,len,side} of legs){
  const v=crew?13.3:13.1+profile*1.55,hem=Math.min(len*.5,crew?10:18.2-1.9*profile);
  const edge=-side*cs,cu=Math.cos(u),su=Math.sin(u);
  const at=(a,b)=>[x+a*cu-b*su,y+a*su+b*cu];
  const l=at(-v,hem-2.9),r=at(v,hem-1.9);
  const span=w*(.51+profile*.44),center=edge*(w-span);
  const left=center-span,right=center+span;
  const outline=new Path2D();
  outline.moveTo(left,0);
  outline.bezierCurveTo(left-1,7,...at(-v-.75,hem*.42),...l);
  outline.quadraticCurveTo(...at(-.9,hem+3.8),...r);
  outline.bezierCurveTo(...at(v+.2,hem*.39),right+1.1,6,right,0);outline.closePath();
  const fabric=g.createLinearGradient(...at(-v,2),...at(v,4));
  const light=1-.13*clamp(-side*sn);
  for(const [i,c] of [[0,.89],[.35,1.09],[.56,1.16],[.89,1.02],[1,.87]])fabric.addColorStop(i,col(light*c));
  g.save();g.fillStyle=fabric;g.fill(outline);g.clip(outline);
  if(!crew){
   g.fillStyle='#32182a28';g.beginPath();g.moveTo(...l);g.lineTo(...at(-v,hem-7));
   g.quadraticCurveTo(...at(-8,hem),...at(-1,hem-.4));g.lineTo(...at(-5,hem-10));
   g.lineTo(...at(1.4,hem-1.2));g.lineTo(...at(v,hem-5));g.lineTo(...at(v,hem+4));g.lineTo(...at(-v,hem+5));g.fill();
   g.strokeStyle='#32182a72';g.lineWidth=.88;g.beginPath();g.moveTo(...l);
   g.quadraticCurveTo(...at(-.9,hem+3.1),...r);g.stroke()
  }
  if(profile<.24||side*sn>0){
   const a=edge*(crew?7:10.6)+sn*(crew?0:2.4);
   g.strokeStyle=crew?'#cdd4de':'#eee9e4';g.lineWidth=crew?2.25:3.35;
   g.beginPath();g.moveTo(edge*(crew?18.2:19.8)+sn*1.6,-1);
   g.quadraticCurveTo(...at(a-2*sn,hem*.39),...at(a,hem+2));g.stroke()
  }
  g.restore()
 }
 g.rotate(roll);
 const belt=g.createLinearGradient(0,-4,0,9);
 belt.addColorStop(0,col(.69));belt.addColorStop(.36,col(.89));belt.addColorStop(.48,col(1));belt.addColorStop(1,col(1.05,0));
 g.beginPath();g.moveTo(-w+1.3,-4);g.quadraticCurveTo(0,-1,w-1.3,-4);
 g.quadraticCurveTo(w+.3,0,w+.85,9);g.lineTo(-w-.85,9);g.quadraticCurveTo(-w-.3,1,-w+1.3,-4);
 g.fillStyle=belt;g.fill();g.restore()
}
// Place the road and both verges on a continuous circular strip. The
// overlap is feathered on both sides, including the wrap at north.
const panoramas=new Map();
function panorama(water){
 if(panoramas.has(water))return panoramas.get(water);
 if(!ROAD.naturalWidth)return;
 const c=document.createElement('canvas');c.width=4096;c.height=480;
 const g=c.getContext('2d'),r=document.createElement('canvas');r.width=1216;r.height=480;
 const b=r.getContext('2d');
 for(let i=0;i<4;i++){
  b.clearRect(0,0,1216,480);b.save();
  if(i===2||i===3){b.translate(1216,0);b.scale(-1,1)}
  if(i%2===0)b.drawImage(ROAD,4,191,1246,501,0,0,1216,480);
  else if(water)b.drawImage(BG,6,516,1524,371,0,0,1216,480);
  else b.drawImage(BG,5,5,1526,407,0,0,1216,480);
  b.restore();
  const mask=b.createLinearGradient(0,0,1216,0);
  for(const [n,col] of [[65,'transparent'],[127,'#fff'],[1089,'#fff'],[1151,'transparent']])mask.addColorStop(n/1216,col);
  b.globalCompositeOperation='destination-in';b.fillStyle=mask;b.fillRect(0,0,1216,480);b.globalCompositeOperation='source-over';
  g.globalCompositeOperation='lighter';
  g.drawImage(r,i*1024-608,0);
  if(i===0)g.drawImage(r,4096-608,0)
 }
 panoramas.set(water,c);return c
}
function roundScene(g,w,h,t,s,water,k,next,cam){
 const {a}=cam,c=Math.cos(a),sn=Math.sin(a);
 const when=ramp(t,-.68,-.1)*(1-ramp(t,.24,.95));
 const R=1240,ground=156;
 const slow=ramp(t,-.57,-.015),active=ramp(t,-.42,-.055),release=ramp(t,.03,.46);
 const approach=ramp(t,-1.68,-.06),leave=ramp(t,.085,2.41);
 const post=Math.max(t,0),late=Math.max(0,t-.72);
 const xA=water?230*s:198*t-75*(post*post-late*late);
 const xB=water?xA+38+42*(1-approach)-146*leave:137+relayTrack(Math.min(t,0)).b+174*post+100*(post*post-late*late);
 const zA=water?69:43,zB=water?-70-24*(1-approach)-48*leave:-42;
 const qA=1.54+xA/21,qB=water?3.65+(xB-38)/21:14.38+(xB-137)/21;
 const depth=Math.abs(sn*(xA-xB)-c*(zA-zB));
 const e=cam.e+(.26-.36*cam.e)*(1-ramp(depth,12,97))*when;
 const focus=water?.5*(1-leave):.5+.5*ramp(t,.08,1.07)-.5*(1-ramp(t,-2.1,-1.1));
 const center=mix(xA,xB,focus),lane=mix(zA,zB,focus);
 const scale=Math.min(h/(422-26*when+120*Math.max(0,e-.14)),w/(478-103*when))*cam.zoom;
 const W=w/scale,H=h/scale;
 g.save();g.scale(scale,scale);
 function project(p){
  const x=p[0]-center,z=p[2]-lane,d=x*c+z*sn;
  const f=R/Math.max(115,R-d);
  return [(x*sn-z*c)*f,(p[1]+d*e)*f,d,f]
 }
 const bg=panorama(water),edge=36-270*(e-.12);
 const gradient=g.createLinearGradient(0,edge,0,H*.55);
 gradient.addColorStop(0,'#a2a0a4');gradient.addColorStop(.5,'#85838b');gradient.addColorStop(1,'#63646e');
 g.fillStyle=gradient;g.fillRect(-W/2,-H/2,W,H);
 if(bg){
  const length=Math.max(2930,W*1.8),height=Math.max(H*.68,360,length*.106);
  const rot=-a/tau-sn*center/8200;
  const shift=length*(rot-Math.floor(rot));
  g.save();g.beginPath();g.rect(-W/2,-H/2,W,H/2+edge+1);g.clip();
  g.fillStyle='#8db5dc';g.fillRect(-W/2,-H/2,W,H);
  for(let i=-2;i<=1;i++)g.drawImage(bg,shift+i*length,edge-height,length+.4,height);
  g.fillStyle='#e4e6ed29';g.fillRect(-W/2,-H/2,W,H);
  g.restore()
 }
 g.save();g.beginPath();g.rect(-W/2,edge,W,H);g.clip();
 function stripe3(p,q,width,color){
  const l=project(p),r=project(q);
  if(Math.max(l[2],r[2])>R-115||Math.min(l[2],r[2])< -2500)return;
  g.lineWidth=width*(l[3]+r[3])/2;g.strokeStyle=color;g.beginPath();g.moveTo(...l.slice(0,2));g.lineTo(...r.slice(0,2));g.stroke()
 }
 for(let j=-30;j<31;j++){
  const X=(Math.floor(center/80)+j)*80;
  for(const z of [-273,273])stripe3([X,ground,z],[X+81,ground,z],7,'#ede9d9');
  if(!water&&j>=-3&&j<3)stripe3([86,ground,j*91],[86,ground,j*91+92],11,'#fffdee');
  if(j%2===0)stripe3([X,ground,-218],[X+37,ground,-218],1.1,'#44435555')
 }
 const haze=g.createLinearGradient(0,edge,0,edge+55);haze.addColorStop(0,'#a2a0a4');haze.addColorStop(1,'#a2a0a400');
 g.fillStyle=haze;g.fillRect(-W*.5,edge,W,56);
 g.restore();
 if(cam.tv)road(g,W,cam.coast,s);
 const layers=[];
 const layer=(depth,fn)=>layers.push({depth,fn});
 const wait=water?0:1-ramp(t,-.65,-.20);
 const worn=water||t>1.97;
 const first=pelvisMotion(qA,0,0),secondStep=pelvisMotion(qB,wait,water?0:xB-88.28);
 const cue=releasePose(t);
 if(!water)secondStep.y+=cue.values[3];
 const A=[xA,first.y,zA+first.sway],B=[xB,secondStep.y,zB+secondStep.sway];
 const sip=water?ramp(t,.63,1.09)*(1-ramp(t,1.78,2.3)):0;
 const lift=ramp(t,.77,1.45),drop=ramp(t,1.45,1.99);
 const turn=water?0:cue.values[2];
 const sway=Math.sin(t*13);
 let handA,handB,prop;
 if(water){
  const bottlePos=offset(B,13,-29,34+34*approach);
  const drinking=offset(A,44+17*sip,-32-60*sip,-31+1*sip);
  handA=blend(offset(A,34,-35,-28),offset(bottlePos,0,-6,0),active);
  handA=blend(handA,drinking,release);
  handA=blend(handA,offset(A,29-32*Math.cos(phase(s,2)*Math.PI/8),-28+24*Math.cos(phase(s,2)*Math.PI/8),-34),ramp(t,2.3,2.8));
  handB=blend(offset(bottlePos,0,7,0),offset(B,29,-36,29),release);
  prop=blend(bottlePos,offset(handA,0,6,0),ramp(t,-.015,.04));
 }else{
  const swing=ramp(t,-.95,-.06);
  const reach=offset(A,51+39*swing,-35+3*sway,-29-12*swing);
  const carry=offset(B,-48+93*release-16*lift,-33-79*lift+67*drop+3*sway,44-17*release-6*lift);
  handA=blend(reach,offset(A,33,5,-34),ramp(t,.017,.53));
  handB=blend(offset(B,...cue.values.slice(4,7)),offset(reach,7,8,1),ramp(t,-.21,-.012));
  handB=blend(handB,carry,ramp(t,.008,.115));
  prop=blend(handA,handB,ramp(t,-.04,.009));
 }
 const loop2=offset(B,35,-31-30*lift+56*drop,-21);
 function person(p,kit,second,crew){
  const q=second?qB:qA, load=second&&!water?wait:0;
  const wave=Math.cos((q-.7)*Math.PI/8);
  const receiving=second&&!water,rotation=receiving?turn:0,sign=second?1:-1;
  const bearing=Math.atan2(sn,c)/degree;
  const keyView=receiving&&t<.36&&bearing>=32&&bearing<=113;
  const drinkView=water&&bearing>=21&&bearing<=62;
  const index=receiving?cue.cel:crew?(t<-.65?12:t<.02?13:t<.52?14:15):(t<-.54?8:t<.22?9:t>.91&&t<1.98?11:10);
  const useArt=(keyView&&(!kit.art?.gear||kit.art.gear===3))||(drinkView&&(crew||!kit.art?.gear||kit.art.gear===3));
  const art=useArt?poseArt(index,kit):null;
  const [px,py,d,f]=project(p);
  if(Math.abs(px)>W/2+190*f||d>R*.60)return;
  const foot=project([p[0],ground,p[2]]);
  shadow(g,foot[0],foot[1],foot[3]*(.69+.31*Math.abs(sn)));
  const wearing=water||second&&worn;
  const pitch=mix(12+3*wave+when*(second?1:5)+(second?6*lift*(1-drop):0),cue.values[1],receiving?cue.weight:0);
  const yaw=rotation+.105*wave*(receiving?1-cue.weight:1)+(water?(crew?1:-1)*.19*when:0);
  const along=Math.cos(yaw),cross=Math.sin(yaw),lean=receiving?cue.weight:0;
  const chest=offset(p,(pitch+1)*mix(along,1,lean),-72+3*lean,(pitch+1)*cross*(1-.75*lean));
  const neck=project(offset(chest,4,-12,0));
  const crown=project(offset(chest,10-8*lean,-40,0));
  const travel=second&&!water?xB-88.28:0;
  const motion=second?secondStep:first;
  const parts=[];
  for(const side of [-1,1]){
   const {hip,knee,toe,pitch:r}=legsAt(p,q,side,load,travel,second&&!water,motion);
   const L=project(hip),K=project(knee),T=project(toe);
   const sole=project([toe[0]+11,ground,toe[2]]);
   if(toe[1]>119)shadow(g,sole[0],sole[1],.48*T[3]*clamp((toe[1]-119)/15));
   const dist=.42*L[2]+.38*K[2]+.20*T[2];
   parts.push({L,K,T,r,side,dist,x:(L[0]-px)/f,y:(L[1]-py)/f,
    u:Math.atan2(L[0]-K[0],K[1]-L[1]),len:Math.hypot(K[0]-L[0],K[1]-L[1])/f})
  }
  parts.sort((l,r)=>l.dist-r.dist);
  parts[1].near=true;
  for(const leg of parts){
   const {L,K,T,r,side,dist,near}=leg;
   layer(d-2+(near?1:0),()=>{
    const foot=()=>at(g,T[0],T[1],()=>sneaker(g,kit,crew,a-(side>0?.36:.04)*load,r),T[3]);
    const hidden=T[2]<K[2]&&Math.hypot(K[0]-T[0],K[1]-T[1])<32*T[3];
    if(hidden)foot();
    inkLeg(g,kit,L,K,T,side,a,crew,!near);
    if(!hidden)foot();
   })
  }
  layer(d+3,()=>at(g,px,py,()=>runningKit(g,kit,crew,a-motion.yaw,motion,parts),f));
  layer(d,()=>at(g,px,py,()=>art?drawPose(g,art,index===11?sip*Math.max(-8,Math.min(8,61*sn+30*c-22*Math.sin(.08+1.31*Math.sin(a+.44*c))-39)):0):inkTorso(g,kit,crew,wearing,a-rotation-(second&&!water?.17*when:-.12*when),(neck[0]-px)/f,(crown[0]-px)/f,receiving&&t<-.16?a-2.36:null),f));
  for(const side of [-1,1]){
   const holds=side===sign;
   const shoulder=offset(chest,-23*side*cross,1.4*side*wave,23*side*along);
   const swing=-wave*side;
   let target=offset(p,37+24*swing,-39-19*swing,side*(28-6*swing));
   if(second&&!water&&side===-1){
    target=blend(target,offset(p,cue.values[7],cue.values[8],-21),cue.weight);
    target=blend(target,loop2,ramp(t,.45,.865)*(1-ramp(t,1.78,2.11)));
   }
   if(holds){
    const free=second?(water?release:ramp(t,1.84,2.15)):(water?1-active:release);
    target=blend(second?handB:handA,target,clamp(free));
   }
   const pole=blend(water&&holds&&!second?blend([-.89,1,-.43],[.2,1,.25],sip):[-.89,1,side*(holds?.43:.59)],holds?[.12,1,.32]:[-.72,1,-.36],lean);
   const mid=ik(shoulder,target,pole,43,44);
   const l=project(shoulder),m=project(mid),h=project(target);
   const angle=Math.atan2(h[1]-m[1],h[0]-m[0]);
   const sideDot=side*Math.sin(a-yaw);
   const clavicle=project(offset(chest,0,-4,0));
   // Connect the acromion to the base of the neck under the singlet.
   // A rear shoulder cannot leave a hole as the rib cage rotates.
   layer(Math.min(d,l[2])-1,()=>at(g,l[0],l[1],()=>{
    const dx=(clavicle[0]-l[0])/f,dy=(clavicle[1]-l[1])/f;
    if(Math.abs(dx)<4)return;
    g.scale(Math.sign(dx),1);
    const w=Math.abs(dx);
    const tone=g.createLinearGradient(0,-9,0,9);
    tone.addColorStop(0,crew?'#39496a':'#f3d2aa');
    tone.addColorStop(1,crew?'#28344f':'#c48f6e');
    g.fillStyle=tone;g.beginPath();g.moveTo(-1,-8.12);
    g.quadraticCurveTo(w*.58,-9,w,dy-7);
    g.lineTo(w,dy+17);g.lineTo(.27*w,9);g.lineTo(-1,4);g.fill()
   },f));
   const weight=l[2]*.54+m[2]*.29+h[2]*.17;
   const order=water&&!crew&&holds&&sip>.25&&c>0?Math.max(d+1,weight):art?(side>0?Math.max(d+1,weight):Math.min(d-1,weight)):(sideDot<-.32?Math.min(d-.5,weight):weight);
   const wrist=Math.min(4.5*h[3],Math.hypot(h[0]-m[0],h[1]-m[1])*.46);
   layer(order,()=>at(g,l[0],l[1],()=>{
    drawLimb(g,0,0,(m[0]-l[0])/f,(m[1]-l[1])/f,
      (h[0]-l[0]-wrist*Math.cos(angle))/f,(h[1]-l[1]-wrist*Math.sin(angle))/f,crew,order<d,-side*Math.cos(a-yaw))
   },f));
   const opened=holds?(second?(water?release*(1-leave):(.85+.15*ramp(t,-1.22,-.29))*(1-active)):water?ramp(t,-.7,-.26)*(1-active):release*(1-ramp(t,.62,1.21))):0;
   layer(Math.max(h[2]+4,order+.1),()=>at(g,h[0],h[1],()=>grip(g,0,0,angle,side*sn>0,opened),h[3]));
  }
 }
 person(A,k,false,false);person(B,water?k:next,true,water);
 const P=project(prop);
 if(water){
  layer(P[2],()=>at(g,P[0],P[1],()=>bottle(g,0,0,-.08-1.31*sip*Math.sin(a+.44*c)),P[3]))
 }else if(t<1.98){
  // The two folded edges follow one hanging loop. Open its opposite
  // edge with the free hand, pass it behind the neck, then settle it.
  const open=ramp(t,.52,.87),pull=ramp(t,.03,.65);
  const end=blend(offset(prop,4,4,0),loop2,open);
  const tail=offset(prop,-14-20*pull+6*sway,53+5*Math.sin(t*9),-5);
  const crest=offset(B,28-45*lift,-78-69*lift+62*drop,0);
  const front=offset(B,47,-1-52*lift+30*drop,4);
  function ribbon(back){
   const mid=blend(tail,back?crest:front,open);
   const knots=[];
   for(let i=0;i<=20;i++){
    const u=i/20,m=Math.sin(Math.PI*u),v=Math.sin(tau*u);
    let xyz=blend(prop,end,u).map((n,j)=>n+m*(mid[j]-(prop[j]+end[j])*.5));
    xyz[0]+=v*9*(1-open)+m*2*Math.sin(7*u+4*t);
    xyz[2]+=v*7*(1-open)+m*(back?-1:1)*3;
    knots.push(project(xyz))
   }
   const depth=knots[10][2];
   layer(depth,()=>{
    g.save();g.lineCap='round';g.lineJoin='round';
    const shade=back?.77:1.02;
    const col='rgb('+k.sash.map(x=>Math.round(x*shade)).join(',')+')';
    g.beginPath();g.moveTo(knots[0][0],knots[0][1]);
    for(let i=1;i<knots.length;i++)g.lineTo(knots[i][0],knots[i][1]);
    for(const [color,size] of [['#4e2634',9.6],[col,8.1],['#ffe4c247',1.2]]){
     g.strokeStyle=color;g.lineWidth=size*P[3];g.stroke()
    }
    g.restore()
   });
  }
  ribbon(true);ribbon(false);
  if(t>-.052&&t<.07){
   const a0=project(handA),b0=project(handB);
   layer((a0[2]+b0[2])*.5,()=>{
    g.strokeStyle='rgb('+k.sash.join(',')+')';g.lineWidth=8;g.beginPath();
    g.moveTo(a0[0],a0[1]);g.lineTo(b0[0],b0[1]);g.stroke()
   })
  }

 }
 layers.sort((a,b)=>a.depth-b.depth);
 for(const o of layers)o.fn();
 g.restore()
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
 const orbit=orbitCamera(opt);
 if(orbit){
  g.translate(cx,cy);g.scale(1/zoom,1/zoom);
  roundScene(g,w,showH,t,s,water,k,next,orbit);
 }else if(water){
  g.translate(cx,cy);g.scale(1/zoom,1/zoom);
  roundScene(g,w,showH,t,s,true,k,next,{a:29*degree,e:.13,zoom:1+.08*z,tv:true,coast:[3,4,7,8].includes(opt.leg)})
 }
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
