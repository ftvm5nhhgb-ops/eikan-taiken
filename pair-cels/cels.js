// Whole-pair broadcast cels. Each source rectangle already contains both
// athletes and their shared prop. No limb, prop, or single-athlete layers.
(()=>{
'use strict';
const base = document.currentScript?.src || document.baseURI;
const images={};
const ready=Promise.all(['relay-0','relay-1','water-0','water-1','race-sides','relay-road'].map(async key=>{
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
window.EkidenCels={ready,plan,cell,draw};
})();
