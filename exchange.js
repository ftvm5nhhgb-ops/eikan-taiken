// Broadcast and interactive cameras for RaceTV. Use the actual race atlases; all clocks are in race seconds.
(()=>{
'use strict';
const BG=new Image(),C=document.currentScript;
BG.src=new URL('race-sides.webp?v=ink24',C?.src||document.baseURI).href;
const ROAD=new Image();
ROAD.src=new URL('relay-road.webp?v=1',C?.src||document.baseURI).href;
const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,f)=>a+(b-a)*f;
function ramp(t,a,b){const f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
const sheets={},cache=new Map();
function warm(){
 const data=window.TV3D_DATA;
 if(!data||sheets.r)return;
 for(const [key,part] of [['r',data.TEX4.aS],['f',data.TEX6.aF],['b',data.TEX6.aB],['d',data.TEX6.n45f],['n',data.TEX6.n45b]]){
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

function paint(k,tag,n,step=n*2){
 const normal=({f:'aF',b:'aB',r:'aS',n:'n45b',d:'n45f'})[tag];
 const bank=window.TasukiStride;
 const id=k.key+tag+step+':'+bank?.has(normal);
 if(cache.has(id))return cache.get(id);
 const src=bank?.frame(normal,step,sheets[tag][n])||sheets[tag][n],c=document.createElement('canvas');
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
function at(g,x,y,fn,scale=1){
 g.save();g.translate(x,y);g.scale(scale,scale);fn();g.restore()
}
function relayTrack(t){
 const after=Math.max(t,0);
 const a=198*t-94*after*after;
 const b=t<-.56?-48.72:t<0?-48.72+174*(t+.56)**2/1.12:174*t+149*t*t;
 const camera=-178*t+75*(1-ramp(t,-2.18,-.56))-192*after*after;
 return {a,b,camera}
}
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
function label(opt,t){
 return opt.kind==='water'?(t<-.4?'並走してボトルを差し出す':t<.65?'給水':t<2.2?'走りながら給水':'再びペースを上げる'):
 (t< -1.39?'中継所へ':t<-.71?'次走者が待つ':t<-.205?'走り出す':t<.226?'襷渡し':t<.48?'襷を引き寄せる':t<.8?'襷を肩に掛ける':(opt.leg+1)+'区へ')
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
// The outgoing athlete is always one uncut cel. No joint offsets, limb
// layers or cross-dissolves. Only the loose loop is shared by the runners.
// All anchors below are measured in the 384 x 512 original drawing.
const book=new Image(), wholeCache=new Map();
book.onload=()=>window.dispatchEvent(new Event('tasuki-sheet'));
book.src=new URL('relay-whole.webp?v=1',C?.src||document.baseURI).href;
const measures=[[[194,21,501,209],[151,21,498,213],[144,24,497,244],[179,24,496,254],[185,21,499,170],[182,23,491,119],[216,20,497,101],[204,19,498,159]],[[183,30,487,213],[159,31,482,234],[159,32,481,257],[125,31,483,252],[157,28,487,147],[174,28,485,91],[203,30,486,82],[194,29,489,97]],[[190,18,489,226],[175,20,490,236],[163,21,481,235],[195,18,480,248],[194,17,490,169],[197,15,483,132],[193,15,481,113],[174,17,489,133]],[[232,26,484,236],[169,26,459,257],[193,30,483,275],[205,30,485,263],[171,19,486,161],[164,18,486,116],[169,18,486,102],[197,18,456,129]],[[225,16,487,219],[145,18,485,231],[171,22,485,267],[178,20,501,245],[190,7,498,176],[165,10,499,104],[168,11,492,74],[194,8,479,116]],[[203,26,493,191],[159,26,493,199],[164,28,490,233],[174,28,487,224],[193,23,490,183],[186,25,486,139],[183,24,487,113],[176,23,493,135]],[[213,16,497,195],[127,18,466,199],[185,21,493,273],[182,17,495,232],[200,14,495,193],[182,15,497,121],[191,16,494,113],[211,15,468,139]],[[214,24,497,193],[162,25,496,187],[139,26,493,239],[152,20,495,208],[197,19,495,194],[204,20,490,141],[205,24,489,112],[212,22,494,166]],[[180,21,479,226],[165,33,479,212],[163,49,476,223],[161,50,475,237],[175,39,482,249],[175,40,481,240],[168,38,487,242],[202,31,470,251]],[[158,12,502,191],[143,13,502,185],[136,12,502,209],[143,12,502,190],[207,10,502,193],[201,10,502,142],[223,10,502,140],[231,11,502,170]]];
const waistX=[
 [190,152,158,171,184,177,209,197],
 [185,159,163,146,159,158,196,185],
 [193,170,166,199,189,182,187,170],
 [207,182,195,202,171,166,173,173],
 [201,171,178,184,184,156,153,166],
 [188,162,166,175,190,184,182,179],
 [187,155,193,181,195,177,184,182],
 [188,150,151,154,193,182,190,207],
 [173,161,162,171,182,188,181,190],
 [192,157,149,150,192,192,205,214]
];
const palms=[
 [[84,179],[61,177],[83,180],[143,181],[299,175],[286,170],[298,175],[301,173]],
 [[113,233],[79,236],[110,232],[124,238],[277,214],[253,218],[239,213],[262,222]],
 [[135,221],[115,225],[141,226],[140,223],[240,218],[226,220],[212,214],[220,220]]
];
const eyes=[
 [[189,76],[191,76],[257,80],null,null,[92,79],[78,75],[139,79]],
 [[192,88],[210,89],[288,88],[274,84],[184,87],[116,85],[47,85],[91,86]],
 [[202,76],[209,77],[269,76],[269,76],null,[108,73],[80,73],[111,72]],
 [[222,77],[228,77],[301,78],null,null,[81,73],[65,74],[104,73]],
 [[216,78],[211,77],[294,77],[272,81],null,[74,69],[40,68],[98,71]],
 [[192,78],[218,77],[259,77],null,null,[114,74],[88,73],[121,79]],
 [[194,81],[203,80],[267,79],null,null,[96,72],[87,77],[139,77]],
 [[193,95],[210,93],[253,93],null,null,null,[92,91],[150,91]],
 [[202,70],[195,84],[207,96],[221,99],[232,88],[231,91],[260,92],[281,77]],
 [[188,77],[197,75],[241,71],[217,70],null,null,[114,72],[153,81]]
];
const incoming=new Image();
incoming.onload=book.onload;
incoming.src=new URL('relay-incoming.webp?v=1',C?.src||document.baseURI).href;
const incomingSize=[[[203,23,482,194],[208,23,454,220],[227,24,487,254],[223,23,493,251],[184,20,486,190],[167,21,484,147],[157,19,483,116],[158,19,478,123]],[[189,19,493,193],[200,18,492,210],[210,17,492,232],[198,17,492,228],[187,16,492,192],[183,15,493,166],[191,15,493,147],[182,15,495,161]],[[192,16,486,194],[199,16,485,224],[223,16,487,266],[219,16,489,247],[192,14,489,194],[178,14,489,152],[154,16,487,112],[179,17,486,145]],[[195,22,488,207],[200,23,488,237],[188,24,488,251],[198,23,487,243],[180,23,486,191],[194,24,485,159],[212,22,485,126],[184,23,488,144]],[[189,24,482,188],[206,24,479,238],[225,26,483,276],[208,24,485,262],[177,23,484,185],[189,24,482,151],[197,22,479,92],[177,22,479,133]],[[179,25,487,180],[149,24,487,188],[163,24,470,221],[169,24,486,210],[181,21,487,198],[199,22,487,166],[203,20,485,133],[210,20,464,169]],[[199,14,491,189],[138,14,484,180],[151,13,387,235],[168,15,495,236],[185,10,496,192],[227,8,493,173],[226,7,405,133],[208,8,482,152]],[[184,25,487,181],[147,23,483,190],[169,24,465,225],[168,25,483,220],[186,23,491,201],[232,21,490,180],[245,20,482,136],[218,19,466,177]],[[170,17,493,168],[154,16,493,190],[137,16,492,233],[151,16,492,222],[211,16,490,213],[245,16,487,180],[239,16,489,132],[225,16,492,179]],[[184,23,494,177],[172,21,493,217],[175,24,492,272],[186,21,492,255],[210,21,489,207],[230,22,488,154],[201,20,489,98],[192,21,491,127]],[[182,27,493,196],[170,27,493,238],[132,28,491,285],[142,30,492,266],[191,29,489,190],[235,29,488,131],[269,28,483,98],[271,30,488,134]]];
const incomingHands=[[[225,172],[265,181],[307,176],[288,178],[108,190],[113,190],[76,171],[47,188]],[[226,207],[267,205],[274,203],[262,211],[114,197],[122,206],[106,202],[112,207]],[[253,226],[255,221],[181,221],[159,226],[130,218],[169,223],[193,222],[233,223]],[[247,229],[270,230],[280,218],[276,212],[123,202],[112,207],[114,203],[119,206]],[[225,199],[264,202],[299,199],[285,199],[111,195],[96,195],[81,196],[107,198]],[[275,207],[307,204],[340,203],[299,198],[114,185],[74,194],[33,192],[79,199]],[[262,145],[338,140],[366,116],[330,132],[128,120],[57,128],[15,110],[50,130]],[[276,240],[307,243],[337,242],[304,236],[112,214],[73,232],[33,240],[69,244]]];
const incomingEyes=[[[199,76],[244,79],[299,80],null,null,null,[93,82],[121,83]],[[195,73],[238,72],[277,71],null,null,null,[105,69],[140,73]],[[196,69],[249,69],[305,67],null,null,null,[82,69],[128,72]],[[206,78],[235,83],[285,79],null,null,null,[93,73],[116,80]],[[190,81],[260,79],[310,74],null,null,null,[58,71],[102,75]],[[181,86],[211,83],[257,79],null,null,null,[110,77],[152,78]],[[190,69],[204,69],[258,52],null,null,null,[112,50],[126,65]],[[184,81],[213,79],[259,76],null,null,null,[103,73],[156,76]],[[171,72],[212,70],[261,68],null,null,null,[100,68],[156,73]],[[182,84],[240,84],[302,79],null,null,null,[87,83],[110,80]],[[197,102],[249,104],[303,99],null,null,null,[77,98],[124,107]]];
const waterBook=new Image();
waterBook.onload=book.onload;
waterBook.src=new URL('refreshment.webp?v=1',C?.src||document.baseURI).href;
const waterSize=[[[156,32,474,160],[133,34,461,157],[156,35,470,198],[172,36,472,202],[232,32,479,232],[245,32,472,221],[222,33,470,190],[229,32,460,204]],[[197,32,466,197],[199,31,446,215],[221,32,459,237],[209,32,472,226],[189,32,471,186],[189,31,472,166],[170,31,464,146],[172,32,451,156]],[[190,31,472,193],[199,31,469,213],[191,32,465,237],[194,32,463,221],[198,33,471,197],[191,33,462,164],[199,32,467,150],[192,33,469,175]],[[192,26,470,187],[184,27,467,182],[193,26,466,206],[182,27,468,188],[194,27,473,191],[206,28,462,197],[185,28,468,181],[193,28,474,199]],[[187,36,465,181],[190,37,446,184],[203,36,455,214],[195,35,474,200],[196,35,481,197],[195,35,469,185],[175,35,452,178],[187,34,462,198]],[[200,23,477,198],[199,25,465,204],[199,26,458,240],[200,25,478,228],[190,27,477,187],[191,25,479,167],[168,26,468,135],[177,25,453,163]],[[227,37,470,229],[213,38,468,248],[194,37,466,231],[166,38,466,197],[160,39,467,157],[171,37,461,139],[185,36,465,148],[239,37,469,227]],[[239,48,462,240],[224,48,461,244],[198,47,460,222],[159,47,446,178],[150,47,465,145],[165,47,458,142],[184,47,459,164],[233,47,466,224]],[[199,33,473,194],[199,33,473,200],[212,34,473,232],[196,34,473,212],[192,35,470,191],[195,37,470,171],[171,37,470,148],[192,35,472,168]],[[155,35,478,158],[139,36,478,154],[137,37,478,163],[150,36,479,172],[234,35,477,229],[244,35,476,222],[243,35,478,223],[239,36,478,214]],[[197,34,474,192],[199,34,468,204],[196,35,466,213],[195,34,470,210],[191,37,474,190],[200,36,470,181],[178,36,469,163],[184,35,468,174]],[[194,32,475,194],[193,32,456,202],[209,34,440,215],[200,34,429,211],[196,35,468,198],[194,34,471,179],[176,33,440,158],[177,33,444,162]]];
const waterEyes=[[[160,75],[178,77],[227,78],null,null,null,[163,76],[188,75]],[[197,75],[236,74],[266,75],null,null,null,[119,74],[140,75]],[[193,74],[234,74],[266,75],null,null,null,[123,75],[159,76]],[[187,62],[203,63],[235,62],null,null,null,[154,64],[183,64]],[[181,72],[205,73],[243,72],null,null,null,[151,71],[182,70]],[[198,59],[225,61],[269,62],null,null,null,[108,62],[147,61]],[[229,73],[269,74],[260,73],null,null,null,[121,72],[211,73]],[[240,84],[265,84],[251,83],null,null,null,[137,83],[208,83]],[[194,69],[221,69],[261,70],null,null,null,[121,73],[152,71]],[[158,71],[175,72],[192,73],null,null,null,[196,71],[198,72]],[[192,70],[225,70],[242,71],null,null,null,[136,72],[158,71]],[[194,68],[223,68],[244,70],null,null,null,[131,69],[146,69]]];
const grab=[[269,170],[294,174],[325,178],[289,177],[109,176],[99,177],[57,178],[89,176]],give=[[100,141],[101,150],[143,151],[294,145],[282,144],[284,143],[242,151],[92,149]];
// Width measurements are relative to the standing height of the regular
// distance runner. Retain the foreshortening on the side views.
const runnerWidth=dir=>[.819,.851,.874,.851,.825,.851,.874,.851][dir];
// Keep the paint on the face, fingers, seams and shoes. Compress interior
// skin contrast and reduce hatching to the tone of the long-distance cels.
// Remove heavy edge ink on exposed skin. Leave the unbroken silhouettes of
// the face, fingers, uniform and accessories untouched.
function lightEdge(d,top,base,hx){
 const src=d.slice();
 for(let y=Math.ceil((top+76)*.75);y<(base-38)*.75;y++){
  const u=(y*4/3-top)/(base-top);
  if(u>.79||u>.365&&u<.53)continue;
  for(let x=3;x<285;x++){
   if(y<(top+93)*.75&&Math.abs(x-.75*hx)<34)continue;
   const i=4*(288*y+x);
   if(src[i+3]<8)continue;
   let nearest=10,side=0;
   for(let step of [-4,4,-1152,1152,1148,-1148,1156,-1156]){
    let dist=(Math.abs(step)===4||Math.abs(step)===1152)?1:1.414;
    if(src[i+step+3]>120)dist=src[i+2*step+3]<120?dist*2:10;
    if(dist<nearest){nearest=dist;side=step}
   }
   if(!side||nearest>2.1)continue;
   const j=i-2*side;
   if(src[j+3]<205||src[j]<156||src[j]-src[j+1]<11||src[j+1]-src[j+2]<15)continue;
   if(nearest===1){
    d[i+3]*=u<.37?.22:.32
   }else{
    d[i+3]*=u<.355?(nearest<1.6?.39:.69):(nearest<1.6?.59:.87);
    d[i]*=.82;d[i+1]*=.76;d[i+2]*=.73
   }
  }
 }
}

function distanceInk(d,top,base,hx,water){
 const src=d.slice(),width=288,pitch=width*4;
 for(let y=Math.ceil((top+57)*.75);y<Math.floor((base-14)*.75);y++){
  for(let x=2,i=y*pitch+8;x<286;x++,i+=4){
   const a=src[i+3],r=src[i],g=src[i+1],b=src[i+2];
   if(a<12||r<113||g<73||r-g<9||g-b<6||r-b<26||r-g>79)continue;
   if(y<(top+92)*.75&&Math.abs(x-.75*hx)<29)continue;
   const boundary=Math.min(src[i-4+3],src[i+4+3],src[i-pitch+3],src[i+pitch+3]);
   if(boundary<40)continue;
   const avg=(src[i-pitch*2+1]+src[i+pitch*2+1]+src[i-7]+src[i+9]+g*2)/6;
   const tone=Math.min(1.055,Math.max(.78,.965+(avg-186)*.0011+(g-182)*.00084));
   const edge=Math.min(src[i-5],src[i+11],src[i-2*pitch+3],src[i+2*pitch+3]);
   const f=water?.52:.91;
   const scale=tone*(edge<50?.84:1);
   d[i]=r+(246*scale-r)*f;d[i+1]=g+(201*scale-g)*f;d[i+2]=b+(157*scale-b)*f
  }
 }
}

function readyCel(k,row,dir,giver=false,water=false){
 const id=(water?'W':giver?'A':'B')+row+'/'+dir+'/'+k.key;
 if(wholeCache.has(id))return wholeCache.get(id);
 const c=document.createElement('canvas');c.width=288;c.height=384;
 const g=c.getContext('2d',{willReadFrequently:true});
 if(water)g.drawImage(waterBook,dir*252,row*336,252,336,0,0,288,384);
 else g.drawImage(giver?incoming:book,dir*288,row*384,288,384,0,0,288,384);
 const img=g.getImageData(0,0,288,384),d=img.data;
 const shoe=hex(window.TasukiForm?.shoes?.[k.art?.shoe]),hair=hex(window.TasukiForm?.hair?.[k.art?.tone]);
 const [hip,top,base,hx]=(water?waterSize:giver?incomingSize:measures)[row][dir],wx=water||giver?hip:waistX[row][dir];
 for(let i=0;i<d.length;i+=4){
  if(d[i+3]<8)continue;
  const r=d[i],v=d[i+1],b=d[i+2],y=Math.floor(i/1152)*4/3,x=i/4%288*4/3;
  let col,shade;
  const fabric=y>top+(.344*(base-top))&&y<base-.35*(base-top)&&r<188&&v<126&&r-v>13&&b-v>=-12&&r-b<73;
  const cloth=water?r-v>68&&r-b>76&&v<141&&b-v<19:!giver&&(row===6||row===7||row===9)&&r-v>56&&r-b>74&&b-v<9&&v<137&&y<311;
  if(cloth){col=k.sash;shade=(r+v+b)/(water?360:314)}
  else if(fabric||r-v>22&&b-v>(giver?-4:3)&&r>b*.93&&y>top+48&&y<312){
   const shorts=fabric|| (giver?y>top+.35*(base-top)&&v<124&&r<185&&b<145:y>180&&v<116&&r<196&&b<150);
   const center=wx+(hx-wx)*clamp((230-y)/170);
   col=shorts?k.shorts:stripe(k.pat,.5+(x-center)/91,(y-98)/130)?k.trim:k.shirt;
   shade=shorts?(r+v+b)/(giver?305:315):(r+v+b)/(giver?494:548);
  }else if((water||giver)&&shoe&&y>top+.45*(base-top)&&v>b+25&&v>r*.989&&r-b>12){
   col=shoe;shade=(r+v+b*.5)/416;
    }else if(!giver&&!water&&shoe&&y>305&&Math.max(r,v,b)-Math.min(r,v,b)<24&&v>109){
   col=shoe;shade=(r+v+b)/620
  }else if(hair&&y<top+78&&v<105&&r-v<30&&Math.abs(x-hx)<46){
   col=hair;shade=.62+(v/102)
  }
  if(col)for(let j=0;j<3;j++)d[i+j]=col[j]*(.28+.72*shade)*(col===k.shirt||col===k.shorts?1.07:1)
 }
 distanceInk(d,top,base,hx,water);if(!water)lightEdge(d,top,base,hx);
 g.putImageData(img,0,0);
 const gear=k.art?.gear,eye=(water?waterEyes:giver?incomingEyes:eyes)[row][dir];
 g.save();g.scale(.75,.75);
 if(gear===3&&eye){
  g.translate(...eye);
  const face=!giver&&row===8?(dir<6?-1:1):dir===0?0:dir<4?1:-1;
  const side=(!giver&&row===8?dir>5:dir===2||dir===6||dir===3||dir===5);
  if(face<0)g.scale(-1,1);
  g.strokeStyle='#1a2538';g.lineWidth=3.5;g.lineCap='round';
  g.beginPath();g.moveTo(side?-28:-30,-4);g.lineTo(0,-2);g.lineTo(face?(side?4:15):30,-4);g.stroke();
  for(const x of side?[0]:[-10,10]){
   g.fillStyle='#14263c';g.beginPath();g.ellipse(x,0,side?10:9,6.6,-.12,0,tau);g.fill();
   g.fillStyle='#7cc9d5';g.fillRect(x-5,-4,9,1.5)
  }
 }else if(gear===1||gear===2){
  g.translate(hx,giver&&eye?eye[1]-13:top+43);g.strokeStyle=gear===1?'#fffdfa':window.TasukiForm.shoes[k.art.shoe];
  g.lineWidth=6;g.beginPath();g.moveTo(-33,1);g.quadraticCurveTo(0,-5,33,0);g.stroke()
 }
 g.restore();
 if(wholeCache.size>=104)wholeCache.delete(wholeCache.keys().next().value);
 wholeCache.set(id,c);return c
}
function wholePose(k,t,a,x,y,f){
 const dir=(Math.round(a/(Math.PI/4))%8+8)%8;
 const step=Math.floor((t-.74)*23+1)&15,stride=step>>1;
 if(t>=.74||!book.naturalWidth){
  const j=Math.min(dir,8-dir),tag=['f','d','r','n','b'][j];
  const c=paint(k,tag,stride,step),fl=dir>4?-1:1;
  const bounce=[0,0,1,3,0,0,1,3][stride];
  return {x,y:y-f*bounce,f,dir,row:9,draw(g){
    at(g,this.x,this.y,()=>{g.scale(fl,1);g.drawImage(c,-hips[tag][stride],-300)},f)
  }}
 }
 let row=t<-.72?0:t<-.395?1:t<-.108?2:t<.047?3:t<.149?4:t<.248?5:t<.365?9:t<.535?6:7;
 const phase=row;
 let cell=dir;
 // The right-side camera has additional inbetweens with a backward glance.
 if((dir===2||dir===1)&&t<-.108){
  cell=t<-.96?0:t<-.71?1:t<-.55?2:t<-.395?3:t<-.2?4:5;
  if(dir===2||t>=-.71&&t<-.395||t>=-.2)row=8;else cell=dir
 }
 const c=readyCel(k,row,cell);
 const [,top,base]=measures[row][cell];
 const h=[291,276,285,283,288,286,287,284,0,285][phase];
 const u=h/(base-top),sx=runnerWidth(dir);
 const hip=waistX[row][cell];
 const air=9*ramp(t,-.215,-.069)*(1-ramp(t,.016,.12))+10*ramp(t,.29,.425)*(1-ramp(t,.46,.565));
 y-=air*f;
 const point=palms[phase-3]?.[dir];
 const hand=point?[x+(point[0]-hip)*u*f*sx,y+(point[1]-base)*u*f]:null;
 return {x,y,dir,hand,f,row:phase,draw(g){
  const w=u*f;
  g.drawImage(c,this.x-hip*w*sx,this.y-base*w,384*w*sx,512*w)
 }}
}
function looseLoop(g,x,y,s,k,t,a){
 const dx=-Math.sin(a)*(11+10*ramp(t,.04,.29))+Math.sin(13*t)*2;
 const length=55+7*Math.cos(t*14);
 at(g,x,y,()=>{
  g.lineCap='round';g.lineJoin='round';
  g.beginPath();g.moveTo(-2,1);
  g.bezierCurveTo(-9,12,dx-14,length-7,dx-5,length);
  g.bezierCurveTo(dx+11,length+13,9,17,2,1);
  for(const [w,col] of [[8.8,'#512d3c'],[7,'rgb('+k.sash.join(',')+')'],[1,'#ffe9d463']]){
   g.lineWidth=w;g.strokeStyle=col;g.stroke()
  }
 },s)
}

// One complete drawing per pose. All values below are in road coordinates.
function incomingPose(k,t,dir,foot){
 const [x,y,d,f]=foot;
 const cycle=(t+.42)/.68,beat=cycle-Math.floor(cycle);
 const row=t<-.42?Math.floor(beat*4):t<-.274?4:t<-.195?7:t<-.108?5:t<.047?6:t<.207?8:t<.52?9:10;
 const [hip,top,base]=incomingSize[row][dir];
 const height=[290,288,290,286,286,279,274,280,281,269,248][row];
 const u=height/(base-top)*f,sx=runnerWidth(dir);
 const box=(t<-.42?10*Math.max(0,Math.cos(beat*4*Math.PI-Math.PI/2)):7*ramp(t,-.38,-.18)*(1-ramp(t,-.08,.056)))*f;
 const fist=incomingHands[row]?.[dir];
 return {x,y:y-box,f,d,row,u,hand:fist?[x+(fist[0]-hip)*u*sx,y-box+(fist[1]-base)*u]:null,
 draw(g){
   const cel=readyCel(k,row,dir,true);
   g.drawImage(cel,this.x-hip*this.u*sx,this.y-base*this.u,384*this.u*sx,512*this.u)
 }}
}

// The bottle is inked into one cel at a time. Align palms at the exchange;
// both runners stay intact even in the side and reverse views.
function waterScene(g,k,t,a,A,B,layer){
 const dir=(Math.round(a/(Math.PI/4))%8+8)%8;
 const crewDir=dir===3?2:dir===7?6:dir;
 const side=Math.sin(a),cross=Math.cos(a);
 const phase=Math.floor((t-.065)/.157)&1;
 const rr=t<-.32||!waterBook.naturalWidth?-1:t<.035?0:t<.18?9:t<.73?1+phase:t<1.99?3+phase:1+phase;
 const cc=t<-.48?(Math.floor((-t-.48)/.166)&1?11:5):t<.035?6:t<.205?7:Math.floor((t-.205)/.177)&1?10:8;
 const start=ramp(t,-1.2,-.27),end=ramp(t,.14,.92);
 function pose(row,idx,foot,assist){
  const [x,y,d,f]=foot;
  const [hip,top,base]=waterSize[row][idx];
  const scale=(assist?280:row===0?285:row===4?282:289)*f/(base-top);
  const aspect=assist?.95:[.899,.921,.967,.937,.902,.937,.967,.921][idx];
  const height=scale,width=height*aspect;
  const hand=assist?give[idx]:grab[idx];
  return {x,y,d,f,h:height,tip:[(hand[0]-hip)*width,(base-hand[1])*height],draw(){
    if(assist){
     g.drawImage(waterBook,252*idx,336*row,252,336,this.x-hip*width,this.y-base*height,384*width,512*height)
    }else{
     const cel=readyCel(k,row,idx,false,true);
     g.drawImage(cel,this.x-hip*width,this.y-base*height,384*width,512*height)
    }
   }}
 }
 if(!waterBook.naturalWidth){
  wholePose(k,t+4,a,A[0],A[1],A[3]).draw(g);
  return
 }
 const r=rr<0?wholePose(k,t+4,a,A[0],A[1],A[3]):pose(rr,dir,A,false);
 const c=pose(cc,crewDir,B,true);
 const refR=rr===0?r:pose(0,dir,A,false),refC=cc===6?c:pose(6,crewDir,B,true);
 const delta=(A[0]+refR.tip[0]-B[0]-refC.tip[0]+Math.sign(refR.tip[0])*5)*start*(1-end);
 r.x-=.5*delta;c.x+=.5*delta;
 if(rr===0){
  const dy=(c.y-c.tip[1]-r.y+r.tip[1]-7);
  const meet=ramp(t,-.32,-.093);
  const dr=dy<0?.67:.33;r.y+=dr*dy*meet;c.y-=(1-dr)*dy*meet;
  r.x-=(1-meet)*16*cross;c.x+=(1-meet)*16*cross
 }else if(rr>0){
  r.y-=(rr===1||rr===4?9:1)*A[3];
 }
 if(cc!==6)c.y-=([5,7,10].includes(cc)?7:0)*B[3];
 shadow(g,r.x,rr===0?Math.max(A[1]-9,r.y):A[1],A[3]*(.69+.31*Math.abs(side)));
 shadow(g,c.x,rr===0?Math.max(B[1]-9,c.y):B[1],B[3]*(.69+.31*Math.abs(side)));
 layer(A[2],()=>r.draw(g));
 layer(rr===0?A[2]+1:rr===9?A[2]-1:B[2],()=>c.draw(g))
}

function roundScene(g,w,h,t,s,water,k,next,cam){
 const {a}=cam,c=Math.cos(a),sn=Math.sin(a);
 const when=ramp(t,-.68,-.1)*(1-ramp(t,.24,.95));
 const R=1240,ground=156;
 const approach=ramp(t,-1.68,-.06),leave=ramp(t,.085,2.41);
 const post=Math.max(t,0),late=Math.max(0,t-.72);
 const xA=water?230*s:198*t-137.5*(post*post-late*late);
 const xB=water?xA+38+42*(1-approach)-146*leave:137+relayTrack(Math.min(t,0)).b+174*post+100*(post*post-late*late);
 const zA=water?69:43,zB=water?-70-24*(1-approach)-48*leave:-42;
 const depth=Math.abs(sn*(xA-xB)-c*(zA-zB));
 const e=cam.e+(.26-.36*cam.e)*(1-ramp(depth,12,97))*when;
 const focus=water?.5*(1-leave):.5+.5*ramp(t,.08,.96)-.5*(1-ramp(t,-2.13,-1.26));
 const center=mix(xA,xB,focus),lane=mix(zA,zB,focus);
 const room=water?0:ramp(Math.abs(sn),.86,.92)*(1-ramp(t,.08,.69));
 const scale=Math.min(h/(422-26*when+120*Math.max(0,e-.14)),w/(water?478-103*when:Math.max(478-77*when+room*(44+83*when),depth+220+room*132)* (1-ramp(t,.4,.85)) + 443*ramp(t,.4,.85)))*cam.zoom;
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
 let receiver,giver,frontDepth;
 if(!water){
  const firstFoot=project([xA,ground,zA]),foot=project([xB,ground,zB]);
  receiver=wholePose(next,t,a,foot[0],foot[1],foot[3]);
  const dir=receiver.dir;
  if(!incoming.naturalWidth||!book.naturalWidth){
   // Cached full running illustrations while the two handoff atlases load.
   const run=wholePose(k,.74+(t+3),a,firstFoot[0],firstFoot[1],firstFoot[3]);
   run.draw(g);receiver.draw(g);g.restore();return
  }
  giver=incomingPose(k,t,dir,firstFoot);
  const weight=ramp(t,-1.72,-.56)*(1-ramp(t,.08,1.05));
  if(weight>0){
   // Register the figures using their printed hand positions at the mark.
   // Keep the spacing correction through the adjacent cels; no limb transforms.
   const ga=giver.row===6?giver:incomingPose(k,0,dir,firstFoot);
   const rb=receiver.row===3?receiver:wholePose(next,0,a,foot[0],foot[1],foot[3]);
   const spread=ga.hand[0]-rb.hand[0]+((xB-xA)-137)*sn+6*Math.sin(dir*Math.PI/4);
   const dx=(spread+13*sn*(1-ramp(t,-.108,-.017)))*weight;
   giver.x-=dx*.48;receiver.x+=dx*.52;
   if(giver.hand)giver.hand[0]-=dx*.48;
   if(receiver.hand)receiver.hand[0]+=dx*.52;
   if(giver.row===6){
    const dy=receiver.hand[1]-giver.hand[1]-4;
    const factor=Math.max(.965,Math.min(1.055,1-dy/(giver.y-giver.hand[1])));
    giver.u*=factor;
    giver.x+=(1-factor)*(giver.hand[0]-giver.x);
    giver.hand[1]=giver.y+(giver.hand[1]-giver.y)*factor;
    const delta=receiver.hand[1]-giver.hand[1]-4;
    if(delta<0){giver.y+=delta;giver.hand[1]+=delta}
    else{receiver.y-=delta;receiver.hand[1]-=delta}
   }
  }
  shadow(g,giver.x,firstFoot[1],giver.f*(.7+.3*Math.abs(sn)));
  shadow(g,receiver.x,foot[1],foot[3]*(.7+.3*Math.abs(sn)));
  frontDepth=firstFoot[2]+([3,4].includes(dir)||dir===2&&giver.row!==6?-1:1);
  layer(firstFoot[2],()=>giver.draw(g));
  layer(foot[2],()=>receiver.draw(g))
 }
 if(water){
  waterScene(g,k,t,a,project([xA,ground,zA]),project([xB,ground,zB]),layer);
 }else if(receiver.row<6){
  const source=[...(giver.hand||receiver.hand),frontDepth,giver.f],goal=receiver.hand||source;
  const pass=ramp(t,-.033,.013);
  const x=mix(source[0],goal[0],pass),y=mix(source[1],goal[1],pass);
  const far=receiver.row===5&&receiver.dir>=5;
  const dst=project([xB,ground,zB])[2]+(far?-1:2);
  layer(mix(source[2],dst,pass),()=>looseLoop(g,x,y,mix(source[3],receiver.f,pass),k,t,a))
 }
 layers.sort((a,b)=>a.depth-b.depth);
 for(const o of layers)o.fn();
 g.restore()
}

function frame(g,w,h,t,opt){
 warm();
 if(!sheets.r||!BG.naturalWidth||Object.values(sheets).some(a=>a.some(im=>!im.naturalWidth)))return;
 const water=opt.kind==='water',colors=kit(opt);
 const [first,last]=(opt.names||'').split(/\s*→\s*/);
 const k=selectRunner(colors,first,opt.appearance),next=selectRunner(colors,last,opt.nextAppearance);
 const u=Math.abs(t),s=Math.sign(t)*(.395*Math.min(.57,u)+.76*Math.max(0,u-.57));
 const z=water?ramp(t,-1.5,-.3)*(1-ramp(t,.24,1.24)):ramp(t,-1.06,-.21)*(1-ramp(t,.18,.9));
 const showH=Math.min(h,w*1.13),pad=(h-showH)/2;

 g.save();g.fillStyle='#0b1728';g.fillRect(0,0,w,h);g.translate(0,pad);
 g.beginPath();g.rect(0,0,w,showH);g.clip();
 g.translate(w*.5,showH*.5);
 const orbit=orbitCamera(opt);
 if(orbit){
  roundScene(g,w,showH,t,s,water,k,next,orbit);
 }else if(water){
  roundScene(g,w,showH,t,s,true,k,next,{a:29*degree,e:.13,zoom:1+.08*z,tv:true,coast:[3,4,7,8].includes(opt.leg)})
 }
 else{
  const angle=t<.735?65:44;
  const strength=opt.wide?.93:.96+.09*z+.12*ramp(t,.62,1.44);
  roundScene(g,w,showH,t,s,false,k,next,{a:angle*degree,e:.12,zoom:strength})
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
