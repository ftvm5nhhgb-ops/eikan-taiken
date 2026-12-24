// A common deck for the race, the trial and the replay. All motion comes
// from whole cels. Never layer a hand, bottle or sash over an exchange.
(()=>{
'use strict';
const base=document.currentScript?.src||document.baseURI;
const boxes={"race": [[114, 19, 87, 261], [369, 41, 106, 241], null, null, [110, 304, 84, 261], [346, 320, 140, 244], null, null, [73, 585, 132, 256], [300, 600, 198, 242], null, null, [78, 867, 120, 250], [318, 879, 180, 232], null, null, [111, 1144, 80, 250], [352, 1150, 119, 245], null, null], "end": [[78, 11, 196, 270], [342, 19, 162, 262], [639, 29, 105, 252], [900, 77, 104, 205], [91, 296, 167, 264], [346, 300, 157, 261], [638, 308, 95, 253], [894, 360, 109, 201], [90, 575, 138, 255], [357, 579, 132, 259], [644, 588, 90, 251], [894, 641, 123, 198], [92, 846, 148, 260], [357, 856, 127, 256], [639, 870, 88, 245], [892, 917, 118, 196], [82, 1123, 182, 269], [347, 1133, 159, 258], [634, 1149, 98, 243], [893, 1193, 101, 199]], "ref": [[40, 27, 449, 293], [600, 29, 433, 291], [1219, 7, 386, 313], [42, 342, 432, 288], [645, 344, 394, 287], [1204, 349, 368, 282], [30, 663, 402, 275], [630, 667, 396, 271], [1162, 670, 431, 270]], "post": [[48, 20, 416, 280], [624, 20, 412, 281], [1202, 20, 390, 282], [93, 326, 383, 290], [645, 328, 367, 288], [1213, 334, 362, 283], [110, 647, 333, 284], [644, 650, 389, 280], [1182, 650, 420, 281]], "a": [null, null, null, [78, 333, 354, 281], null, [1211, 334, 332, 281], [131, 648, 280, 284], [768, 648, 107, 284], null], "b": [[170, 10, 244, 294], [698, 12, 270, 292], [1246, 11, 284, 293], [126, 329, 333, 289], [623, 331, 440, 286], [1196, 328, 382, 291], [113, 642, 320, 291], [754, 644, 129, 291], null], "front": [[136, 110, 416, 525], [809, 123, 485, 510], [1510, 127, 565, 504]], "water": [[142, 13, 278, 292], [697, 12, 283, 293], [1215, 12, 330, 292], [112, 325, 330, 294], [668, 323, 328, 295], [1226, 324, 324, 295], null, null, null], "wa": [[149, 12, 270, 292], [699, 11, 269, 293], [1256, 12, 253, 292], [126, 323, 267, 295], [665, 323, 278, 295], [1240, 323, 271, 295], [144, 636, 267, 295], [697, 636, 264, 295], null], "wb": [[147, 11, 272, 293], [685, 13, 289, 289], [1247, 15, 269, 287], [151, 330, 280, 291], [661, 327, 350, 297], [1236, 326, 266, 297], [155, 643, 257, 291], [689, 643, 255, 289], null], "sip": [[144, 11, 272, 293], [702, 10, 272, 294], [1225, 11, 271, 293], [141, 324, 275, 296], [692, 323, 282, 296], [1217, 323, 281, 296], [137, 639, 279, 293], [685, 639, 290, 293], [1209, 638, 290, 295]]},images={},sheets=[],cache=new Map();
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const wrap=a=>(a%360+360)%360,direction=a=>Math.round(wrap(a)/22.5)%16;
const rgba=c=>/^#[\da-f]{6}$/i.test(c||'')?c.slice(1).match(/../g).map(q=>parseInt(q,16)):null;
const liveKits=new WeakMap();
const blue={top:'#386abb',shorts:'#414867',tas:'#8ad2ed',line:'#fffefa'};
let loaded=false;
const ready=Promise.all(['run','race','end','race-sides','relay-road',...Object.keys(boxes).slice(2)].map(async key=>{
 const im=images[key]=new Image;
 im.src=window.LineArt?.[key]||new URL((key in boxes||key==='run'?'line-':'')+key+'.webp',base).href;
 await im.decode()
})).then(()=>{sheets[16]=images.run;loaded=true;window.dispatchEvent(new Event('celready'));return true},err=>{console.error(err);return false});
const stripe=(p,x,y)=>p==='band'?y>.42&&y<.6:p==='yoke'?y<.26:p==='side'?x<.15||x>.85:p==='split'?x>.5:p==='pin'?x*7%1<.18:p==='v'?y<.6&&Math.abs(Math.abs(x-.5)-(.4-y*.66))<.08:p==='sash'?Math.abs(x-y)<.1:false;
function costume(team,art,fx=false){
 const shirt=rgba(team.top)||[239,123,179],shorts=rgba(team.shorts)||shirt.map(v=>v*.55),
 trim=rgba(team.line)||[255,255,246],sash=rgba(team.tas)||rgba(team.sash)||[186,49,55],
 shoe=rgba(window.TasukiForm?.shoes?.[art?.shoe])||([[230,76,56],[34,191,192],[245,185,46],[74,113,192],[249,244,232],[182,130,219],[122,196,84],[38,52,86]][art?.shoe]||[87,129,209]),
 hair=rgba(hairColours[art?.tone])||[47,37,36];
 return {shirt,shorts,trim,sash,shoe,hair,art,fx,pat:team.pat,key:[shirt,shorts,trim,sash,shoe,hair,team.pat,art?.skin,art?.cut,art?.gear,art?.wear,art?.whiteArm,fx].join('/')}
}
const skins=['#ffe1c7','#f6c99e','#e8af80','#d29464','#ba7953','#995939','#74412d','#512f25'];
const skinNames=['ライト','ライトベージュ','ベージュ','ハニー','キャラメル','ブラウン','ダークブラウン','ディープ'];
const hairColours=['#372a29','#242336','#644235','#302125','#1f1b21'];
const pencil=[71,49,48];
const dye=(v,f,o=0)=>'rgb('+v.map((x,i)=>Math.min(255,Math.max(0,Math.round(x*f+o*(1-i*.11))))).join(',')+')';
// The game's original painted stride, indexed by camera and contact phase.
// Left cameras are registered half a cycle later to keep the same leading foot.
const anchors=[[[57,36,3,48,296],[57,36,3,49,296],[56,35,3,48,296],[56,35,3,56,296],[57,35,9,54,296],[57,35,9,57,274],[56,36,7,55,296],[56,36,7,57,296],[57,35,4,55,296],[57,35,4,57,296],[56,36,4,54,296],[56,36,4,57,296],[57,35,13,46,296],[57,35,13,47,274],[57,35,4,57,296],[57,35,4,57,296]],[[118,47,5,81,296],[118,47,5,81,297],[118,47,4,81,296],[118,47,4,81,292],[118,47,13,73,296],[118,47,13,75,282],[118,45,17,71,296],[118,45,17,72,298],[117,46,4,93,296],[117,46,4,95,298],[118,46,4,91,296],[118,46,4,95,269],[118,47,6,92,296],[118,47,6,95,286],[118,47,6,88,296],[118,47,6,95,294]],[[136,45,3,112,296],[136,45,3,112,296],[136,45,3,112,296],[136,45,3,112,296],[136,45,4,112,297],[136,45,6,112,295],[136,45,9,113,285],[136,45,7,112,290],[136,45,3,112,296],[136,45,3,112,296],[136,45,3,112,296],[136,45,3,112,296],[136,45,4,112,297],[136,45,6,112,295],[136,45,9,113,285],[136,45,7,112,290]],[[124,48,4,84,296],[124,48,4,83,297],[126,47,4,86,296],[126,47,4,84,294],[125,47,3,87,296],[125,47,3,86,289],[125,47,8,86,296],[125,47,8,84,290],[125,47,8,113,296],[125,47,8,112,294],[125,47,6,115,296],[125,47,6,112,289],[125,47,5,113,296],[125,47,5,112,285],[125,47,8,101,296],[125,47,8,94,292]],[[56,37,2,51,298],[56,37,2,51,298],[55,38,2,50,296],[55,38,2,50,297],[56,37,2,51,293],[56,37,2,51,285],[53,38,1,41,292],[53,38,1,41,298],[47,37,2,52,298],[47,37,2,51,298],[47,38,2,52,296],[47,38,2,51,296],[47,37,2,51,293],[47,37,2,51,282],[48,39,2,60,292],[48,39,2,60,298]]];
const rows=['aF','n45f','aS','n45b','aB'];
const hips=[56,97,115,96,51],widths=[109,157,217,170,103];
const dxSkin=[[1.07,1.1,1.16],[1.035,1.046,1.065],[1,1,1],[.93,.855,.773],[.814,.68,.586],[.69,.505,.408],[.523,.369,.301],[.391,.279,.251]];
const sourceCache=new Map(),portraitCache=new Map();
function foundation(row,n){
 const id=row*16+n;
 if(sourceCache.has(id))return sourceCache.get(id);
 const w=widths[row],c=document.createElement('canvas');c.width=w;c.height=300;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.drawImage(sheets[16],n*224,row*300,w,300,0,0,w,300);
 sourceCache.set(id,c);return c
}
function curls(g,a,x,y,rx,row){
 if(!a.cut||a.cut<15)return;
 const tone=rgba(hairColours[a.tone]||hairColours[0]);
 const rand=i=>{const f=Math.sin(65.783*i+100.61)*6571;return f-Math.floor(f)};
 g.save();g.translate(x,y);
 if(a.cut===18||a.cut===15){
  g.lineCap='round';
  for(let i=-4;i<=4;i++){
   let q=i/5,t=Math.sqrt(1-q*q);
   if(a.cut===18){
    g.strokeStyle=dye(tone,.84);g.lineWidth=2.9;
    g.beginPath();g.moveTo(rx*q*.6,4+q*q*5);g.quadraticCurveTo(rx*q,9,rx*q*1.05,(row>2?29:15)+7*q*q);g.stroke();
    g.strokeStyle=dye(tone,1.5,23);g.setLineDash([1,2]);g.lineWidth=.83;g.stroke();g.setLineDash([]);
   }else{
    for(let j=0;j<25;j++){
     g.fillStyle=dye(tone,1,rand(j)*37);
     g.fillRect((q+.24*rand(i*22+j)-.12)*rx,18-(15-rand(j+i*9)*13)*t,1,1)
    }
   }
  }
 }else{
  const afro=a.cut===17,twist=a.cut===19;
  for(let l=0;l<4;l++)for(let i=0;i<23;i++){
   const u=i+41*l,t=.13+(i+rand(u)*.7)*2.86/22;
   const radius=(afro?4.15:twist?2.6:2.8)*(.76+.52*rand(u+63));
   const X=(rx+(afro?2:-1)-l*2.85)*Math.cos(t),Y=20-(17+(afro?4:0)-l*3.3)*Math.sin(t)-rand(i+5*l)*1.9;
   g.fillStyle=dye(tone,.76+rand(u)*.5,rand(132+u)*7);g.beginPath();g.ellipse(X,Y,radius,twist?radius*1.63:radius,twist?-.44:0,0,Math.PI*2);g.fill();
   g.beginPath();g.arc(X,Y,radius*.76,3.5,5.6);g.strokeStyle=dye(tone,1.32,rand(u)*30);g.lineWidth=.66;g.stroke()
  }
 }
 g.restore()
}
function classicCel(key,k){
 const a=k.art||{},dir=+key.slice(-1),row=Math.min(dir,8-dir),flip=dir>4;
 const bare=key.startsWith('plain'),phase=Number(key.slice(key.startsWith('run')?3:5,-2));
 let n=(phase+(flip?8:0))&15;
 // Skip the two short inbetweens which lose the wrist or the trailing foot.
 if(row===1&&n===13)n=14;
 if(row===1&&n===11)n=10;
 const [x,wide,y]=anchors[row][n],src=foundation(row,n);
 const c=document.createElement('canvas'),p=10,w=src.width;
 c.width=w+2*p;c.height=300+2*p;
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,p,p);
 const z=g.getImageData(p,p,w,300),d=z.data;
 let bleed;
 if(bare){
  bleed=new Uint8Array(w*156);
  for(let yy=44;yy<=141;yy++)for(let xx=3;xx<w-3;xx++){
   const u=yy*w+xx,i=4*u;
   if(d[i+3]>110&&d[i]>106&&d[i]-d[i+1]>72&&d[i]-d[i+2]>72){
    for(let y=-2;y<=2;y++)for(let x=-3;x<=3;x++)if(x*x+y*y<=10)bleed[u+y*w+x]=1
   }
  }
 }
 const tint=dxSkin[a.skin]||dxSkin[2],hc=k.hair;
 for(let j=0;j<d.length;j+=4){
  if(d[j+3]<8)continue;
  const r=d[j],v=d[j+1],b=d[j+2],X=(j/4)%w,Y=Math.floor(j/4/w),l=(r+v+b)/3;
  let col,scale=1;
  const ribbon=Y>=44&&Y<=148&&r>107&&r-v>77&&r-b>70&&v<137&&b<117;
  const fabric=Y>=(row===4?37:42)&&Y<=184&&b>r+10&&b>=v-7&&l<175;
  if(bare&&Y>=43&&Y<=145&&(ribbon||bleed[j/4]&&l<138||r>94&&r-v>55&&r-b>53&&v<139&&b<130)){
   col=Y>=135?k.shorts:stripe(k.pat,(X-hips[row]+18)/39,(Y-56)/88)?k.trim:k.shirt;
   scale=1.045+.084*Math.cos(X*.29+Y*.055)+.031*Math.sin(Y*.62-X*.11)
  }else if(!bare&&flip&&Y>=50&&Y<=136&&(ribbon||fabric||Y>=54&&r>96&&r-v>61&&r-b>55&&b<98)){
   // At opposite azimuth the strap crosses from the far shoulder to
   // the near hip. Use the vest material as the occlusion mask.
   const q=Y-60;
   const center=row===1?128-q*.71+(y-5)*.23:row===3?102+q*.29+(n>7?1.5:0):q<17?125+(q-5)*1.5:145-.35*(q-23);
   const span=row===1?4.2:row===3?3.9:q<22?5.1:2.25;
   const off=Math.abs(X-center);
   const bright=ribbon?1.09+.07*Math.cos(X*.4):Math.max(.49,Math.min(1.23,l/68));
   if(off<=span&&q<69){
    col=k.sash;scale=bright*(off>span-1?.69:1.04)
   }else{
    col=Y>=135?k.shorts:stripe(k.pat,(X-hips[row]+18)/39,(Y-56)/88)?k.trim:k.shirt;
    scale=bright
   }
  }else if(ribbon){
   col=k.sash;scale=Math.min(1.4,Math.max(.38,l/122))
  }else if(fabric){
   col=Y>=135?k.shorts:stripe(k.pat,(X-hips[row]+18)/39,(Y-56)/88)?k.trim:k.shirt;
   scale=Math.min(1.32,Math.max(.32,l/65))
  }else if(Y>183&&l>65&&Math.max(r,v,b)-Math.min(r,v,b)<=32&&b<=r+10){
   const mix=Math.min(1,(l-65)/65)*.92;
   for(let i=0;i<3;i++)d[j+i]=d[j+i]*(1-mix)+mix*(k.shoe[i]*l/206+Math.max(0,l-214)*1.15)
  }else if(Y-y<(row>2?40:32)&&l<112&&r-b<48&&b<r+15){
   const shade=(l-44)*.86;
   for(let i=0;i<3;i++)d[j+i]=Math.max(8,hc[i]+shade)
  }else if(a.skin!==2&&r>b+16&&r>v+5&&v>b+2){
   for(let i=0;i<3;i++)d[j+i]=d[j+i]*tint[i]+Math.max(0,l-215)*.16
  }
  if(col)for(let i=0;i<3;i++)d[j+i]=col[i]*scale
 }
 g.putImageData(z,p,p);
 g.save();g.translate(p,p);
 const F=window.TasukiForm;
 if(a.wear&&F?.kit)F.kit(g,rows[row],n>>1,a,k.shirt);
 decorate(g,a,x,y,wide,row,n>>1);
 g.restore();
 if(flip){
  g.save();g.translate(c.width,0);g.scale(-1,1);g.globalCompositeOperation='copy';g.drawImage(c,0,0);g.restore()
 }
 // Project the full drawing to the shared 269-pixel race height.
 const scale=.918,ox=flip?w-hips[row]:hips[row],ground=297;
 const lift=[0,0,0,1,1,2,2,1][n&7];
 return {c,l:150-(ox+p)*scale,t:294-(ground+p)*scale-lift,hand:null,scale}
}
function decorate(g,a,x,y,wide,row,n){
 const back=row>=3,profile=row===2,diag=row===1;
 const v=a,hair=hairColours,shoes=window.TasukiForm?.shoes||[];
 curls(g,v,x,y,wide/2,row);
 g.save();g.translate(x,y);g.scale(wide/40,wide/40);g.lineJoin='round';g.lineCap='round';
 const F=rows[row];
  if(v.cut&&v.cut<15&&!/^x/.test(F)&&F!=='aT'){
  g.fillStyle=hair[v.tone];g.strokeStyle='#231d20';g.lineWidth=.65;
  const line=['','M-14 10 Q-8 0 0 3 L-3 0 Q7 0 13 4 L10 1 Q19 5 20 12 Q1 5 -14 10','M-18 13 L-20 5 L-13 8 L-12 2 L-7 6 L-3 -1 L1 5 L8 0 L9 6 L16 3 L14 9 L20 8 L17 14 Q4 7 -18 13','M-18 15 Q-23 3 -12 5 Q-9 -2 -2 2 Q4 -1 9 3 Q18 1 18 11 Q0 6 -18 15','M-15 22 L-24 20 L-19 17 L-25 13 L-18 12 L-22 6 L-14 8 L-16 3 L-6 5 L-4 2 L10 4 Q-15 6 -15 22',
  'M-18 15 Q-21 2 -7 1 Q-1 1 0 6 Q6 -4 16 5 L20 14 Q8 9 0 17 Q-5 9 -18 15',
  'M-21 14 Q-10 -2 8 2 L15 0 L12 4 Q20 5 21 12 Q6 5 -10 13 L-8 10 Z',
  'M-18 13 Q-11 -2 3 1 Q16 2 19 13 Q0 10 -18 13',
  'M-17 15 L-23 11 L-14 10 L-20 4 L-8 6 L-9 0 L1 5 L6 -1 L9 6 L18 3 L14 7 L23 8 L15 14 Q-4 7 -17 15',
  'M-15 12 L-5 3 L-7 0 L2 3 L5 -2 L10 4 L15 3 L16 10 Q2 6 -15 12',
  'M-20 15 Q-24 8 -17 7 Q-17 0 -9 4 Q-5 -3 1 2 Q9 -2 13 4 Q21 2 20 12 Q0 10 -20 15',
  'M-19 17 Q-17 3 -10 7 Q0 -4 12 3 L21 12 Q14 7 10 10 Q-8 14 -10 7 Z',
  'M-19 12 L-16 4 L-8 6 L-6 0 L-1 4 L2 -1 L6 4 L10 0 L13 5 L19 4 L18 12 Q0 6 -19 12',
  'M-19 12 Q-17 2 -4 4 L-7 1 Q6 3 10 7 L6 1 Q19 0 21 11 Q11 6 2 12 Z',
  'M-20 18 Q-22 2 -5 1 Q19 -1 20 16 L14 15 L12 20 L6 15 L-3 20 L-8 15 Z'][v.cut];
  const path=new Path2D(line);g.stroke(path);g.fill(path);
  g.strokeStyle='rgba(255,235,215,.21)';g.lineWidth=1.1;g.stroke(new Path2D('M-12 9 Q-5 4 3 6 M6 6 L10 7'));
 }
 if(v.gear===1||v.gear===2){
  const pos=profile?18:20,color=v.gear===1?'#fff7e2':shoes[v.shoe];
  g.beginPath();g.moveTo(-19,pos);g.quadraticCurveTo(0,pos+(back?4:-5),19,pos-1);
  g.strokeStyle='#372f3a';g.lineWidth=5.4;g.stroke();g.strokeStyle=color;g.lineWidth=4;g.stroke();
  if(profile||back){g.strokeStyle=color;g.lineWidth=3;const x=profile?-17:-4;g.beginPath();g.moveTo(x,pos+1);g.lineTo(x-8,pos+6+(n%3));g.lineTo(x-14,pos+5+(n%4));g.stroke()}
 }else if(v.gear===3&&!back){
  const x=profile?13:diag?6:0,y=profile?25:diag?26:25;
  g.translate(x,y);g.fillStyle='#17243c';g.strokeStyle='#263444';g.lineWidth=1.9;
  g.beginPath();g.moveTo(-15-x,-3);g.lineTo(0,0);g.lineTo(15-x,0);g.stroke();
  for(let a of profile?[0]:[-7,6]){g.beginPath();g.ellipse(a,0,6.5,4.1,-.07,0,Math.PI*2);g.fill();g.strokeStyle='#66cddd';g.lineWidth=1.25;g.beginPath();g.moveTo(a-4,-2);g.lineTo(a+2,-3);g.stroke()}
 }

 g.restore()
}
const horizons={};
function pan(water){
 const key=water?'water':'relay';
 if(horizons[key])return horizons[key];
 delete horizons[water?"relay":"water"];
 const c=document.createElement('canvas');c.width=6144;c.height=636;
 const g=c.getContext('2d'),strip=document.createElement('canvas');strip.width=1904;strip.height=c.height;
 const b=strip.getContext('2d');
 const road=images['relay-road'],edge=images['race-sides'];
 for(let i=0;i<4;i++){
  b.clearRect(0,0,strip.width,strip.height);b.save();
  if(i===2||i===3){b.translate(strip.width,0);b.scale(-1,1)}
  if(i%2===0)b.drawImage(road,2,195,1250,517,0,0,1904,636);
  else if(water&&i===3)b.drawImage(edge,0,514,1536,387,0,0,1904,636);
  else b.drawImage(edge,0,1,1536,416,0,0,1904,636);
  b.restore();
  const mask=b.createLinearGradient(0,0,1904,0);
  [[0,'#0000'],[.04,'#0000'],[.1533,'#000'],[.8467,'#000'],[.96,'#0000'],[1,'#0000']].forEach(([f,v])=>mask.addColorStop(f,v));
  b.globalCompositeOperation='destination-in';b.fillStyle=mask;b.fillRect(0,0,1904,636);b.globalCompositeOperation='source-over';
  g.globalCompositeOperation='lighter';g.drawImage(strip,i*1536-952,0);if(!i)g.drawImage(strip,6144-952,0)
 }
 return horizons[key]=c
}
function scene(g,w,h,kind,t,a,s,eye,project,tilt){
 const isWater=kind==='water',pano=pan(isWater);
 const horizon=eye-h*.034-tilt*h*.56;
 const edge=horizon+h*(.052+.086*Math.sin(a)**2);
 const gh=Math.max(edge+4,h*.72,w*.42),span=gh*pano.width/pano.height;
 const u=-a/(Math.PI*2)-Math.sin(a)*t*.026;
 const start=(u-Math.floor(u))*span-span;
 g.fillStyle='#b7d8ef';g.fillRect(0,0,w,h);
 g.save();g.beginPath();g.rect(0,0,w,edge+1);g.clip();
 for(let i=-1;i<=1;i++)g.drawImage(pano,w*.5+start+i*span,edge-gh,span+.35,gh);
 g.restore();
 const pavement=g.createLinearGradient(0,edge,0,h);
 pavement.addColorStop(0,'#99949a');pavement.addColorStop(.29,'#84828e');pavement.addColorStop(1,'#626675');
 g.fillStyle=pavement;g.fillRect(0,edge,w,h-edge);
 g.save();g.beginPath();g.rect(0,edge,w,h);g.clip();
 const path=(x,z,X,Z,b,col)=>{
   const v=project(x,-291,z),l=project(X,-291,Z);
   if(!v||!l)return;
   g.beginPath();g.moveTo(v.x,v.y);g.lineTo(l.x,l.y);g.strokeStyle=col;g.lineWidth=b*s*(v.f+l.f)*.5;g.stroke()
 };
 g.lineCap='round';
 for(let i=-70;i<26;i++){
  const Z=i*110;
  for(const j of [-1,1])path(j*600,Z,j*600,Z+112,10,'#ecebe1');
 }
 if(!isWater)for(let i=-10;i<10;i++)path(i*60,-t*920,(i+1)*60,-t*920,19,'#fffdf0');
 const fade=g.createLinearGradient(0,edge,0,edge+h*.068);fade.addColorStop(0,'#9e9ba5ca');fade.addColorStop(1,'#9e9ba500');g.fillStyle=fade;g.fillRect(0,edge,w,h*.07);g.restore();
}

const plan={relay:{at:[-1.03,-.88,-.75,-.64,-.52,-.41,-.30,-.18,-.06,.07,.18,.30,.42,.54,.66,.78,.9,1.08]},water:{at:[-1.06,-.78,-.52,-.29,-.09,.095,.22,.34,.46,.58,.70,.82,.94,1.06,1.18,1.34]}};
const cell=(kind,t)=>({i:Math.max(0,plan[kind].at.slice(1,-1).filter(n=>n<=t).length)});
const sequences={start:10,group:16,run:16,water:15,relay:17,kick:16,goal:9,rest:6};
const moments={start:3,group:3,run:3,water:4,relay:8,kick:3,goal:3,rest:5};
const pair=k=>k==='water'||k==='relay';
const view=(k,i,d)=>pair(k)?i===moments[k]?d:k==='relay'?4:0:Math.round(d/2)*2%16;
function artIndex(k,i,d){
 if(k==='water')return i>=6?['sip',i-6]:i!==4||d===0?['water',i]:d<8?['wa',d]:['wb',d-8];
 if(k==='relay'){
  if(i<8||i===8&&d===4)return ['ref',i];
  if(i>8)return ['post',i===16?8:i-9];
  return d<3?['front',d]:d<8?['a',d]:['b',d-8]
 }
 const row=Math.min(d,16-d)/2;
 if(k==='start'&&i<4)return ['race',row*4+Number(i===3)];
 if(k==='goal'&&i>=3)return ['end',row*4+Number(i>6)];
 if(k==='rest')return ['end',row*4+(i===0?1:i<4?2:3)];
 return ['run',((k==='start'?i-4:i)+16)%16]
}
function memo(id,fn){
 const v=cache.get(id)||fn();cache.delete(id);cache.set(id,v);
 if(cache.size>108)cache.delete(cache.keys().next().value);
 return v
}
function exposure(k,i,d,team=blue,look={}){
 d=view(k,i,d);
 const [key,n]=artIndex(k,i,d),kit=costume(team,look),id=key+'-'+n+'-'+d+'-'+kit.key;
 return {key:id,render:()=>memo(id,()=>{
  if(key==='run'){
   const it=classicCel((team.noSash?'plain':'run')+n+'_'+d/2,kit);
   return {c:it.c,anchor:(150-it.l)/it.scale,floor:(294-it.t)/it.scale,unit:269/it.scale}
  }
  const [x,y,w,h]=boxes[key][n],c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d',{willReadFrequently:true});
  if(!pair(k)&&d>8){g.translate(w,0);g.scale(-1,1)}
  g.drawImage(images[key],x,y,w,h,0,0,w,h);
  // Apply university colours to the completed drawing, without displacing any pixels.
  const pix=g.getImageData(0,0,w,h),p=pix.data,tint=dxSkin[look.skin]||dxSkin[2];
  for(let j=0;j<p.length;j+=4){
   if(p[j+3]<28)continue;
   const r=p[j],v=p[j+1],b=p[j+2],Y=j/(4*w*h),sat=b-r;
   const X=(j/4%w)/w;
   const helper=k==='water'&&((d>=8&&d<=14)?X<.5:X>.5);
   if(helper)continue;
   let col,lum=1;
   if(sat>18&&b>v&&v-r>14&&b-v<.51*sat&&v>134&&Y<.69){
     if(k==="water"&&X>.41&&X<.59)continue;
     col=team.noSash?kit.shirt:kit.sash;lum=b/230
   }else if(sat>34&&b>v+22&&v-r>9&&b>112&&sat/b>.33){
     col=Y>.74?(k==='relay'?null:kit.shoe):kit.shirt;lum=b/181
   }else if(Y>.36&&Y<.68&&b-r>13&&b>v+8&&b<152){
     col=kit.shorts;lum=b/103
   }else if(r>v+7&&v>b+4&&r>108&&look.skin!=null&&look.skin!==2){
     for(let u=0;u<3;u++)p[j+u]*=tint[u]
   }
   if(col)for(let u=0;u<3;u++)p[j+u]=col[u]*lum
  }
  g.putImageData(pix,0,0);
  const unit=key==='ref'?[291,291,286,285,284,282,275,274,270][n]:
   key==='post'?282:key==='race'?257:key==='end'?[287,262,258,258][n%4]:h;
  return {c,anchor:w*.5,floor:h,unit}
 })}
}
function runner(person,d){
 if(!loaded||person.giver)return;
 if(person.it?.team?.own&&!person.t?.noSash)liveKits.set(person.it.team,person.t);
 const ph=(Math.floor((person.ph||0)*16)%16+16)%16;
 let k='run',i=ph;
 if(person.ready||person.it?.wait){k='start';i=0}
 else if(person.tp!=null&&person.tp>=4){k='goal';i=person.tp}
 else if(person.it?.fin&&person.tp==null&&!person.release5){k='rest';i=4}
 else if(person.look?.state==='kick')k='kick';
 return exposure(k,i,d*2,person.t||blue,person.look||{})
}
function paint(g,w,h,k,i,d,white=false,team=blue,look={},time=0,zoom=1,offset=0){
 if(!loaded)return false;
 d=view(k,i,d);
 const a=d*Math.PI/8,si=Math.sin(a),co=Math.cos(a),tilt=.125,ct=Math.cos(tilt),st=Math.sin(tilt);
 const sprite=exposure(k,i,d,team,look).render();
 const size=Math.min(h*.69*zoom*(look.cm&&!pair(k)?clamp(look.cm/172,.91,1.09):1),w*(k==='relay'?.56:k==='water'?.76:1.08),w*.934*sprite.unit/sprite.c.width);
 const floor=h*(.855+offset*.1),s=size/525,cy=floor-s*284;
 g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.imageSmoothingQuality='high';
 const project=(x,y,z)=>{const l=z*co-x*si,q=l*ct+y*st;if(q>2140)return null;const f=2380/(2380-q);return {x:w*.5+(x*co+z*si)*s*f,y:cy+(-y*ct+l*st)*s*f,f}};
 if(white){g.fillStyle='#fff';g.fillRect(0,0,w,h)}
 else scene(g,w,h,['relay','goal','start'].includes(k)?'relay':'water',time,a,s,cy,project,tilt);
 function put(t,x,y,H,two=false){
  const factor=H/t.unit;
  if(!white)for(const side of (two?[-1,1]:[0])){
   g.save();g.translate(x+side*t.c.width*factor*.25,y+H*.006);g.scale(H*.21,H*.032);
   const sh=g.createRadialGradient(0,0,0,0,0,1);sh.addColorStop(0,'#151a30a6');sh.addColorStop(1,'#151a3000');g.fillStyle=sh;g.fillRect(-1,-1,2,2);g.restore()
  }
  g.drawImage(t.c,x-t.anchor*factor,y-t.floor*factor,t.c.width*factor,t.c.height*factor)
 }
 if(k==='group'){
  const colors=['#c54433','#ee77ae','#158972','#ce922a'];
  for(let m=0;m<4;m++){
   const u=(m<2?.68:.83),cx=w/2+[1,-1,-1,1][m]*Math.min(w*(m<2?.155:.295),size*(m<2?.34:.60));
   put(exposure('run',(i+3+m*5)%16,d,{top:colors[m],shorts:['#432535','#93335c','#193947','#333347'][m],tas:m===1?'#b8333e':'#f8ebd5'},{tone:m,skin:[2,1,6,3][m],shoe:m}).render(),cx, floor-size*(1-u)*.55,size*u)
  }
 }
 put(sprite,w*.5,floor,size,pair(k));g.restore();return true
}
let kit=blue,appearance={};
function uniform(team,v){
 const u=window.__ucUniOf?.(team);
 kit=liveKits.get(team)||(Array.isArray(u)?{top:u[0],line:u[1],pat:u[2],tas:u[3]}:{...team,top:team.top||team.color});appearance=v||{}
}
function orbit(g,w,h,k,t,deg,offset=0,zoom=1){
 return paint(g,w,h,k,cell(k,t).i,direction(deg),false,kit,appearance,t,zoom,offset)
}
function draw(g,w,h,k,t){return orbit(g,w,h,k,t,k==='relay'?90:0)}
window.EkidenCels={ready,plan,cell,draw,orbit,uniform,runner,wrap,direction,prepare:()=>ready,paint,view,sequences,moments,pair,blue,cacheSize:()=>cache.size};
})();
