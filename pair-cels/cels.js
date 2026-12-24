// Whole-pair broadcast cels. Each source rectangle already contains both
// athletes and their shared prop. No limb, prop, or single-athlete layers.
(()=>{
'use strict';
const base = document.currentScript?.src || document.baseURI;
const images={};
const baseReady=Promise.all(['relay-0','relay-1','water-0','water-1','race-sides','relay-road'].map(async key=>{
 const im = images[key] = new Image();
 im.src = window.EkidenSheets?.[key] || new URL(key+'.webp?art=distance2',base).href;
 await im.decode();
})).then(()=>true,()=>false);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
const plan={
 relay:{frames:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,16,17],
  // Keep the reach strictly in order and cut during the contact.
  at:[-1.03,-.88,-.75,-.64,-.52,-.41,-.30,-.18,-.06,.045,.15,.255,.365,.475,.585,.72,.86,1.02]},
 water:{frames:[0,1,2,3,4,5,6,7,8,9,11,12,13,14,15,16,17],
  at:[-.98,-.88,-.77,-.66,-.55,-.445,-.33,-.21,-.075,.08,.19,.30,.43,.58,.73,.9,1.045,1.2]}
};
const feet={
 'relay-0':[320,320,320,628,629,630,938,938,939],
 'relay-1':[316,315,316,624,621,629,935,934,934],
 'water-0':[411,414,414,825,826,824,1238,1238,1238],
 'water-1':[403,404,404,822,828,818,1237,1248,1245]
};
// Camera anchor between faces compensates for different offsets within the atlas.
const anchors={
 'relay-0':[310,302,310,306,309,308,284,282,309],
 'relay-1':[288,277,283,283,280,261,288,285,277],
 'water-0':[216,214,221,217,205,201,210,205,206],
 'water-1':[225,215,207,221,213,235,218,214,217]
};
function cell(kind,time){
 const {frames,at}=plan[kind];
 const step=clamp(at.findIndex(x=>x>time)-1,-1,frames.length-1);
 const i=time<at[0]?0:step<0?frames.length-1:step;
 const n=frames[i],key=kind+'-'+Math.floor(n/9),number=n%9;
 const xx=kind==='relay'?[0,557,1114,1671]:[0,418,836,1254];
 const yy=kind==='relay'?[0,326,639,941]:[0,421,837,1254];
 const row=Math.floor(number/3),col=number%3;
 return {i,key,n,number,sx:xx[col],sy:yy[row],sw:xx[col+1]-xx[col],sh:yy[row+1]-yy[row]};
}
function draw(g,w,h,kind,t){
 const r=kind==='relay',a=cell(kind,t);
 const im=images[a.key],land=images[r?'race-sides':'relay-road'];
 if(!im.naturalWidth||!land.naturalWidth)return false;
 const prog=clamp((t+1.03)/2.23,0,1);
 g.save();
 g.beginPath();g.rect(0,0,w,h);g.clip();
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 const sky=h*.63;
 if(r){
  // The race-side panorama has a second coast scene below y=510.
  const s=Math.max(w/1140,sky/410),off=(w-s*1536)*(.12+.75*prog);
  g.drawImage(land,0,0,1536,500,off,sky-410*s,1536*s,500*s);
  const grey=g.createLinearGradient(0,sky,0,h);
  grey.addColorStop(0,'#96929a');grey.addColorStop(1,'#676975');
  g.fillStyle=grey;g.fillRect(0,sky,w,h-sky);
  const line=w*(.51-.67*t);
  g.beginPath();g.moveTo(line+h*.085,sky);g.lineTo(line+h*.12,sky);g.lineTo(line-h*.10,h);g.lineTo(line-h*.16,h);g.closePath();
  g.fillStyle='#fffbed';g.fill();
  g.fillRect(0,sky+h*.036,w,h*.006);
 }else{
  const size=Math.max(w,h*1.40)*(1.075-.075*prog);
  g.drawImage(land,w*.5-size*.493,h*.41-size*.48,size,size);
 }
 const s=Math.min(h*(r?.70:.733)/(r?292:388),w*(r?.93:.89)/(r?505:401))*(r?1:.976+.058*prog);
 const x=w*.5+(r?w*.082*smooth((1.73-w/h)/.48):0)+(r?w*(-.045+.087*prog-.047*smooth((t-.1)/.85)):w*.035*smooth((t-.27)/.85));
 const y=h*.863;
 const sx=s*(r?.956:.938);
 const dx=x-anchors[a.key][a.number]*sx,dy=y-(feet[a.key][a.number]-a.sy)*s;
 const spread=r?(a.n<6?150:114):99;
 for(const side of [-1,1]){
  g.save();g.translate(x+side*spread*sx,y+s*2);g.scale(sx,s*.117);
  const shadow=g.createRadialGradient(0,0,0,0,0,90);
  shadow.addColorStop(0,'rgba(22,27,42,.46)');shadow.addColorStop(1,'rgba(22,27,42,0)');
  g.fillStyle=shadow;g.fillRect(-90,-90,180,180);g.restore()
 }
 g.drawImage(im,a.sx,a.sy,a.sw,a.sh,dx,dy,a.sw*sx,a.sh*s);
 g.restore();return true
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
// 16 bearings x 17 cels. One WebP per exposure contains the complete pair,
// the bottle or sash, and both shadows. No skeletal data in the player.
const wrap=a=>((a%360)+360)%360;
const direction=a=>Math.round(wrap(a)/22.5)%16;
const banks=window.EkidenInk ||= {};
const pending=new Map(),cache=new Map(),recent={},bounds={};
const bankName=(k,d)=>k+Math.floor(d/4);
const record=(k,d,i)=>banks[bankName(k,d)]?.[d%4]?.[i];
const keyOf=(k,d,i)=>k+'-'+d+'-'+i;
const atlas=(k,d)=>{
 const id=bankName(k,d);
 if(banks[id])return Promise.resolve(true);
 if(pending.has(id))return pending.get(id);
 const wait=new Promise(resolve=>{
  const el=document.createElement('script');
  el.src=new URL('banks/'+k+'-'+Math.floor(d/4)+'.js?v=544a',base).href;
  el.onload=()=>{el.remove();resolve(!!banks[id])};
  el.onerror=()=>{el.remove();pending.delete(id);resolve(false)};
  document.head.appendChild(el)
 });
 pending.set(id,wait);return wait
};
function request(k,d,i){
 const key=keyOf(k,d,i);
 const row=record(k,d,i);
 if(!row)return atlas(k,d).then(ok=>ok&&request(k,d,i));
 if(cache.has(key)){
  const e=cache.get(key);cache.delete(key);cache.set(key,e);return e.ready
 }
 const im=new Image(),e={im,k,d,i,row,ok:false};
 cache.set(key,e);
 im.src='data:image/webp;base64,'+row[5];
 e.ready=im.decode().then(()=>{e.ok=im.naturalWidth===row[2]&&im.naturalHeight===row[3];return e.ok},()=>{cache.delete(key);return false});
 while(cache.size>26)cache.delete(cache.keys().next().value);
 return e.ready
}
function prepare(k,a=0,i=8){
 const d=direction(a);
 return Promise.all([request(k,d,i),request(k,d,(i+1)%17),request(k,(d+1)%16,i),request(k,(d+15)%16,i)]).then(res=>res.every(Boolean))
}
let waiting='';
function orbit(g,w,h,kind,time,deg,offset=0,zoom=1){
 const wanted=direction(deg),idx=cell(kind,time).i;
 const key=keyOf(kind,wanted,idx);
 let data=cache.get(key);
 if(!data?.ok){
  if(waiting!==key){
   waiting=key;
   prepare(kind,deg,idx).then(ok=>{
    if(waiting===key){waiting='';window.dispatchEvent(new CustomEvent(ok?'celready':'celerror'))}
   });
  }
  data=recent[kind];
  if(!data)return draw(g,w,h,kind,time)
 }else{
  recent[kind]=data;waiting='';
  request(kind,wanted,idx);request(kind,wanted,(idx+1)%17);request(kind,wanted,(idx+2)%17);
  request(kind,(wanted+1)%16,idx);request(kind,(wanted+15)%16,idx);
 }
 const {im,d,row}=data,[x,y,cw,ch,slant]=row;
 const a=d*Math.PI/8,co=Math.cos(a),si=Math.sin(a),tilt=slant*.001;
 const t=clamp(time,plan[kind].at[0],plan[kind].at.at(-1));
 // Use a common camera scale through the 17 frames, including the long approach.
 const id=kind+d;
 const half=bounds[id]||=Math.max(...banks[bankName(kind,d)][d%4].map(f=>Math.max(-f[0],f[0]+f[2])));
 const scale=Math.min(h*.00204*zoom,w*.51/half,w*.98/cw,h*.935/ch);
 const px=clamp(w*.5,w*.01-x*scale,w*.99-(x+cw)*scale);
 const py=clamp(h*(.463+offset*.12),h*.032-y*scale,h*.966-(y+ch)*scale);
 const s=.668*scale;
 const ct=Math.cos(tilt),st=Math.sin(tilt);
 const project=(x,y,z)=>{
  const along=z*co-x*si,q=along*ct+y*st;
  if(q>2250)return null;
  const f=2380/(2380-q);
  return {x:px+(x*co+z*si)*s*f,y:py+(-y*ct+along*st)*s*f,f}
 };
 g.save();g.beginPath();g.rect(0,0,w,h);g.clip();
 scene(g,w,h,kind,t,a,s,py,project,tilt);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(im,px+x*scale,py+y*scale,cw*scale,ch*scale);
 g.restore();return true
}
const ready=baseReady.then(async ok=>ok&&await prepare('water',0,8));
window.EkidenCels={ready,plan,cell,draw,orbit,wrap,direction,prepare,cacheSize:()=>cache.size};
})();
