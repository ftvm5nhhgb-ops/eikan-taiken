// A common deck for the race, the trial and the replay. All motion comes
// from whole cels. Never layer a hand, bottle or sash over an exchange.
(()=>{
'use strict';
const base=document.currentScript?.src||document.baseURI;
const boxes={"race":[[106,18,92,264],[367,41,107,242],null,null,[108,304,86,262],[346,324,138,240],null,null,[70,584,134,258],[299,600,194,243],null,null,[76,870,117,246],[316,879,182,232],null,null,[108,1141,85,254],[348,1147,120,250],null,null],"end":[[77,10,197,273],[342,18,159,265],[634,26,107,258],[898,75,104,209],[90,296,168,265],[346,301,156,261],[637,308,97,254],[892,357,110,205],[89,573,136,258],[354,581,133,257],[640,587,94,252],[890,637,127,202],[90,846,151,262],[355,858,126,255],[632,871,94,243],[890,914,115,200],[81,1122,184,271],[344,1137,160,256],[631,1150,103,243],[893,1189,104,204]],"ref":[[38,26,451,295],[597,26,435,294],[1212,6,394,314],[41,342,432,289],[640,344,399,287],[1202,349,366,283],[29,666,401,272],[627,668,399,268],[1160,672,432,267]],"post":[[48,19,417,280],[624,19,411,283],[1200,19,392,284],[92,325,382,290],[644,327,369,289],[1212,334,366,285],[113,647,329,285],[641,650,392,282],[1178,650,426,283]],"a":[null,null,null,[77,336,357,279],null,[1205,336,339,280],[127,652,285,280],[766,651,110,282],null],"b":[[119,14,297,287],[662,17,310,293],[1229,17,309,294],[103,330,354,294],[614,331,447,289],[1195,330,387,290],[99,645,332,289],[725,645,159,286],null],"front":[[113,149,453,511],[795,156,500,505],[1472,156,607,505]],"water":[[154,10,263,297],[697,10,282,298],[1214,11,326,297],[105,324,331,297],[661,323,329,299],[1218,323,327,299],null,null,null],"wa":[null,[691,9,285,300],null,null,[653,321,335,300],[1210,321,331,301],[114,635,320,298],[675,635,312,297],null],"wb":[[145,9,274,296],[682,13,290,289],[1249,13,268,290],[154,327,278,297],[660,326,352,299],[1235,326,268,299],[151,643,262,291],[695,644,250,288],null],"sip":[[140,11,276,296],[697,11,276,296],[1220,11,275,296],[139,324,277,297],[689,324,284,297],[1214,324,282,297],[134,639,282,295],[683,639,291,295],[1206,639,292,296]],"near":[[151,9,262,299],[693,9,279,299],null,[102,322,335,300],null,null,null,[670,636,286,298],null],"launch":[[2,0,96,302],[154,0,99,278]]},images={},sheets=[],cache=new Map();
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const wrap=a=>(a%360+360)%360,direction=a=>Math.round(wrap(a)/22.5)%16;
const rgba=c=>/^#[\da-f]{6}$/i.test(c||'')?c.slice(1).match(/../g).map(q=>parseInt(q,16)):null;
const liveKits=new WeakMap();
const blue={top:'#386abb',shorts:'#414867',tas:'#8ad2ed',line:'#fffefa'};
// Type A skin reference measured from the normal running drawing.
// Per-sheet diffuse colour. One shared palette keeps ink and shadows intact.
const baseTan={launch:[232,192,152],race:[239,202,164],water:[237,198,154],end:[239,204,154],ref:[240,201,162],front:[240,199,156],a:[241,204,166],b:[241,200,155],post:[244,205,163],wa:[243,204,162],wb:[243,204,162],near:[246,202,162],sip:[240,203,163]};
const sun=[229,194,156];
const typeA={skin:2,tone:0,shoe:4,cut:0,gear:0,cm:172};
const liveLook=new WeakMap();
const pinkA={top:'#fe8dd7',shorts:'#b7487a',tas:'#b22d3a',pat:'solid'};
const matchA=t=>/^#(f278b6|ef7bb3|fe8dd7|e46aa0)$/i.test(t?.top||'');
function raceLook(v,it){
 const custom=it?.name&&it?.team?.own&&window.__bpwState?.()?.ui?.tasukiLook?.['#'+String(it.name).replace(/[　\s]/g,'')];
 // Do not apply a random haircut at a cut. Keep the selected colours and saved preferences.
 return {...typeA,...v,shoe:custom?.shoe??4,tone:custom?.tone??0,cut:custom?.cut??0,gear:custom?.gear??(v?.manualGear?v.gear:0)}
}
let loaded=false;
const ready=Promise.all(['run','race','end','race-sides','relay-road',...Object.keys(boxes).slice(2)].map(async key=>{
 const im=images[key]=new Image;
 im.src=window.LineArt?.[key]||new URL((key in boxes||key==='run'?'line-':'')+key+'.webp?athlete=A2',base).href;
 await im.decode()
})).then(()=>{sheets[16]=images.run;loaded=true;window.dispatchEvent(new Event('celready'));return true},err=>{console.error(err);return false});
// Colours are material swatches. Keep soft creases, seams and ink on either side of diffuse.
const sat=x=>Math.min(1,Math.max(0,x));
function light(v,lo,hi,gain=1){
 return v<lo?Math.max(.27,1+(v-lo)*gain/lo):v>hi?Math.min(1.23,1+(v-hi)*gain/hi):1
}
function paintRGB(p,i,c,l,m=1){
 for(let u=0;u<3;u++)p[i+u]+=(l*c[u]-p[i+u])*m
}
function plainShoe(p,i,l,kit,edge){
 const basic=kit.art?.shoe===4||kit.art?.shoe==null;
 const v=basic?clamp(247+(l-214)*.17-Math.max(0,161-l)*.52-49*edge,108,255):l;
 paintRGB(p,i,basic?[255,255,255]:kit.shoe,v/(basic?255:221))
}
function flesh(p,i,l,base,tint){
 const v=light(l,base-7,base+6,.97);
 for(let u=0;u<3;u++)p[i+u]=sun[u]*v*tint[u]
}
// Original stride atlas, original phase/anchor/foot lift. Subpixel ink coverage
// at the vest, sash, waist and shorts is evaluated before any recolouring.
function shadeRun(z,w,row,n,flip,bare,k,y0){
 const p=z.data,tint=dxSkin[k.art?.skin]||dxSkin[2],cx=hips[row];
 const belt=[129,129,132,131,130][row]+(y0-4)*.64;
 for(let i=0;i<p.length;i+=4){
  if(p[i+3]<6)continue;
  const x=i/4%w,y=Math.floor(i/4/w),r=p[i],g=p[i+1],b=p[i+2],l=(r+g+b)/3;
  if(y>=181&&((r-b<31&&b-r<40)||(r-b<53&&g-b<21)||y>=280||row===4&&y>212&&r-b<57)&&l>55){
   const edge=p[i+3]<198||p[i-4+3]<100||p[i+7]<100||p[i-w*4+3]<100||p[i+w*4+3]<100;
   plainShoe(p,i,l,k,edge);continue
  }
  if(y-y0<(row>2?40:32)&&l<112&&r-b<48&&b<r+15){
   for(let j=0;j<3;j++)p[i+j]=Math.max(8,k.hair[j]+(l-44)*.86);
   continue
  }
  if(y>=(row===4?36:y0+41)&&y<=184){
   const fabric=sat((b-r+1)/18)*sat((b-g+6)/17)*sat((185-l)/52);
   const sash=y<=148&&y>y0+42?sat((r-g-29)/31)*sat((r-b-11)/29)*sat((r-Math.max(b,g)-14)/30)*sat((154-g)/36)*sat((154-b)/35):0;
   const join=sat((r-g-10)/21)*sat((32-(r-b))/14)*sat((103-r)/19)*sat((b-g+20)/20)*sat((132-l)/25)*sat((b-51)/17);
   if(fabric+sash+join>0.01){
    const xx=(x-cx)/23,dy=y-belt+Math.min(1.5,xx*xx)*3.35-(row===1||row===3?1.65*xx:0);
    const seam=sat(.5+dy*.51);
    let u=sat(fabric+sash+join),red=sash;
    if(flip&&!bare){
     const q=y-60,center=row===1?128-q*.71+(y0-5)*.23:row===3?102+q*.29+(n>7?1.5:0):q<17?125+(q-5)*1.5:145-.35*(q-23);
     const span=row===1?4.2:row===3?3.9:q<22?5.1:2.25;
     red=q>=-10&&q<69?sat(span+.55-Math.abs(x-center)):0
    }
    const top=stripe(k.pat,(x-cx+18)/39,(y-56)/88)?k.trim:k.shirt;
    const fold=light(l,77,102,.82),bright=(1-sash)*fold+sash;
    const upper=bright*(1-.25*sat(1-Math.abs(dy+.8)*.68));
    const ribbon=light(l,112,135,.97);
    for(let j=0;j<3;j++){
     let v=(1-seam)*top[j]*upper+seam*k.shorts[j]*bright;
     if(!bare)v+=(k.sash[j]*ribbon-v)*red;
     p[i+j]+=(v-p[i+j])*u
    }
    continue
   }
  }
  if(y>y0+16&&r>b+24&&r>g+5&&g>b+4&&r>96)flesh(p,i,l,199,tint)
 }
 inkEdges(p,w,y0+43,171);
}
// Trim the white matte on the original fully inked cels. No erosion of dark
// stride outlines. Check enclosed white islands too, including sash loops.
function trimPaper(z,w,h){
 const p=z.data,a=new Uint8ClampedArray(p),s=w*4;
 for(let i=0;i<p.length;i+=4){
  const alpha=a[i+3];
  if(alpha<=32){p[i+3]=0;continue}
  const r=a[i],g=a[i+1],b=a[i+2],lo=Math.min(r,g,b),hi=Math.max(r,g,b);
  const x=i/4%w,y=Math.floor(i/s);
  if(lo>235&&hi-lo<12&&y<h*.78){
   // White sportswear and a bottle have ink borders. A remnant of the
   // backing touches transparent pixels or spans a neutral white pocket.
   let open=0;
   for(let j of [i-4,i+4,i-s,i+s]){
    if(a[j+3]<80)open++;

   }
   if(open>=2)p[i+3]=0;
  }
  let fringe=0,inner=0,pick=0;
  for(let off of [-4,4,-s,s]){
   if((x===0&&off===-4)||(x===w-1&&off===4)||(y===0&&off===-s)||(y===h-1&&off===s))continue;
   let v=a[i+off+3];
   if(v<170){fringe=Math.max(fringe,1-v/170);if(a[i-off+3]>205){inner++;pick=i-off}}
  }
  if(fringe||alpha<210){
   let matte=sat((lo-74)/90);
   p[i+3]*=sat((alpha-48)/197)*(1-matte*fringe);
   if(inner&&lo>78){
    for(let u=0;u<3;u++)p[i+u]=Math.min(p[i+u],a[pick+u]*.95+3)
   }
  }
 }
}
function tintCel(pix,w,h,key,n,k,d,kit,team,look){
 removeGaps(pix.data,w,h,key,n,d);
 trimPaper(pix,w,h);
 const p=pix.data,tint=dxSkin[look.skin]||dxSkin[2],base=baseTan[key].reduce((s,x)=>s+x,0)/3;
 for(let j=0;j<p.length;j+=4){
  if(p[j+3]<15)continue;
  const r=p[j],v=p[j+1],b=p[j+2],Y=j/(4*w*h),X=(j/4%w)/w,l=(r+v+b)/3;
  const helper=k==='water'&&((d>=8&&d<=14)?X<.5:X>.5);
  if(helper)continue;
  if(Y>.69&&l>61&&(Math.abs(r-b)<35||r-b<53&&v-b<21||Y>.966)){
   plainShoe(p,j,l,kit,p[j+3]<215||p[j-1]<100||p[j+7]<100||p[j-w*4+3]<100||p[j+w*4+3]<100);continue
  }
  if((k==='relay'||Y>.12&&Y<.64)&&r-v>64&&r-b>64&&b-v<23&&b-v> -30&&r>106&&b<142&&v<135){
   paintRGB(p,j,team.noSash?kit.shirt:kit.sash,light((r+v),217,259))
  }else if(r-v>24&&b-v>11&&r>b-12&&r>83&&b>60){
   const shorts=Y>.34&&v<124&&b<176&&r-b>21&&Y>.39;
   paintRGB(p,j,shorts?kit.shorts:kit.shirt,shorts?light(l,113,131):light(l,188,214))
  }else if(Y>.057&&r>v+5&&v>b+5&&r-b>24&&r>96){
   flesh(p,j,l,base,tint)
  }else if(Y<.22&&l<158&&Math.max(r,v,b)-Math.min(r,v,b)<31){
   for(let u=0;u<3;u++)p[j+u]=Math.max(8,kit.hair[u]+(l-59)*.81)
  }else if(Y>.68&&l>74&&Math.max(r,v,b)-Math.min(r,v,b)<32){
   plainShoe(p,j,l,kit,p[j+3]<215||p[j-1]<100||p[j+7]<100||p[j-w*4+3]<100||p[j+w*4+3]<100)
  }
 }
}
// Neutral unprinted areas between legs or between the arm and the seam.
// Work on connected regions, protecting white piping, bottle and white shoes.
function removeGaps(p,w,h,key,n,d){
 const mask=new Uint8Array(w*h),queue=new Int32Array(w*h);
 const start=key==='launch';
 for(let y=0;y<h*.927;y++)for(let x=0;x<w;x++){
  let z=y*w+x,i=4*z;
  const lo=Math.min(p[i],p[i+1],p[i+2]),hi=Math.max(p[i],p[i+1],p[i+2]);
  if(p[i+3]&&lo>=(y>h*.54?202:219)&&hi-lo<22)mask[z]=1
 }
 for(let a=0;a<mask.length;a++)if(mask[a]){
  queue[0]=a;mask[a]=0;
  let l=w,r=0,t=h,b=0,m=1,white=0,holes=0;
  for(let j=0;j<m;j++){
   let z=queue[j],x=z%w,y=z/w|0;
   if(p[4*z]>247&&p[4*z+1]>246&&p[4*z+2]>246)white++;
   l=Math.min(x,l);r=Math.max(x,r);t=Math.min(y,t);b=Math.max(y,b);
   for(let off of [-1,1,-w,w]){
    if(p[4*(z+off)+3]<100)holes++;
    if(mask[z+off]){queue[m++]=z+off;mask[z+off]=0}
   }
  }
  const mid=(r+l)/(2*w),legs=t>=h*.45&&b<h*.92&&t<h*.69,arm=t>h*.18&&b<h*.53&&(r-l>3||holes);
  const frontGap=(key==='water'||key==='near'||key==='sip')&&d===0&&mid<.38&&t>=h*.52&&t<h*.65&&b<h*.74&&r-l<9;
  const empty=frontGap||(legs&&b<h*.71&&r-l<9&&white>.18*m||arm&&white>.78*m&&r-l>5&&holes>=3)&&(holes>=1||m>5)&&!(t>h*.29&&b<h*.42&&mid>.25&&mid<.75&&key==='water');
  if(empty||start&&n===0&&mid<.36&&t<h*.46&&white>.18*m){
   for(let j=0;j<m;j++)p[queue[j]*4+3]=0
  }
 }
}
// Soften chroma stair steps at dye boundaries without changing the alpha,
// the athlete's silhouette, or any stride coordinates.
function inkEdges(p,w,top,bottom){
 const a=new Uint8ClampedArray(p),s=w*4;
 for(let i=s*top+4;i<s*bottom-4;i+=4){
  if(a[i+3]<216||a[i]<105||a[i]-a[i+1]<12||a[i+1]-a[i+2]>17)continue;
  const x=(i/4)%w;if(!x||x===w-1)continue;
  for(let j=0;j<3;j++){
   const v=a[i+j],k=i+j;
   let delta=0;
   for(const dir of [-4,4,-s,s]){
    if(a[i+dir+3]<180)continue;
    if(Math.abs(a[i+dir]-a[i])+Math.abs(a[i+dir+1]-a[i+1])+Math.abs(a[i+dir+2]-a[i+2])<40)continue;
    delta+=a[k+dir]-v
   }
   p[k]=v+delta*.165
  }
 }
}
// Use the same ink softness on the double-density relay sheet on iOS and desktop.
function softenPair(p,w,h){
 const work=new Uint8ClampedArray(p.length);
 for(let j=0;j<p.length;j+=4){
  const a=p[j+3]/255;
  for(let k=0;k<3;k++)p[j+k]*=a
 }
 for(let pass=0;pass<2;pass++){
  for(let i=4;i<p.length-4;i++)work[i]=(p[i-4]+2*p[i]+p[i+4])*.25;
  let dy=w*4;
  for(let i=0;i<p.length;i++)p[i]=(work[i<dy?i:i-dy]+2*work[i]+work[i>=p.length-dy?i:i+dy])*.25;
 }
 for(let j=0;j<p.length;j+=4)if(p[j+3]){
  const f=255/p[j+3];for(let k=0;k<3;k++)p[j+k]*=f
 }
}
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
 shadeRun(z,w,row,n,flip,bare,k,y);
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

const plan={goal:{at:[-.66,-.50,-.34,-.18,-.05,.11,.28,.50,.72,.94,1.18,1.44,1.82]},relay:{at:[-1.03,-.88,-.75,-.64,-.52,-.41,-.30,-.18,-.06,.07,.18,.30,.42,.54,.66,.78,.9,1.08]},water:{at:[-1.06,-.88,-.71,-.56,-.39,-.23,-.077,.095,.22,.34,.46,.58,.70,.82,.94,1.06,1.18,1.34]}};
const cell=(kind,t)=>({i:Math.max(0,plan[kind].at.slice(1,-1).filter(n=>n<=t).length)});
const sequences={start:10,group:16,run:16,water:17,relay:17,kick:16,goal:12,rest:6};
const moments={start:3,group:3,run:3,water:6,relay:8,kick:3,goal:4,rest:5};
const pair=k=>k==='water'||k==='relay';
const view=(k,i,d)=>pair(k)?i===moments[k]?d:k==='relay'?4:0:Math.round(d/2)*2%16;
function artIndex(k,i,d){
 if(k==='water'){
  // One complete pair with one bottle per exposure, always taken with the inside hand.
  if(i<6)return [['water',0],['near',0],['water',1],['near',1],['water',2],['water',3]][i];
  if(i>6)return i===7?['water',5]:['sip',i-8];
  if(d===0)return ['water',4];
  if(d===2||d===3)return ['near',d===2?7:3];
  return d<8?['wa',d]:['wb',d-8]
 }
 if(k==='relay'){
  if(i<8||i===8&&d===4)return ['ref',i];
  if(i>8)return ['post',i===16?8:i-9];
  return d<3?['front',d]:d<8?['a',d]:['b',d-8]
 }
 const row=Math.min(d,16-d)/2;
 if(k==='start'&&i<4)return [row?'race':'launch',row*4+Number(i===3)];
 if(k==='goal'&&i>=3)return ['end',row*4+Number(i>6)];
 if(k==='rest')return ['end',row*4+(i===0?1:i<4?2:3)];
 return ['run',((k==='start'?i-4:i)+16)%16]
}
function memo(id,fn){
 const v=cache.get(id)||fn();cache.delete(id);cache.set(id,v);
 if(cache.size>108)cache.delete(cache.keys().next().value);
 return v
}
// Only substitute supported full-body shots. User-defined outfits, hair and
// equipment keep the complete existing set, including all camera directions.
const strips={"relay":{"w":864,"h":344,"cols":4,"n":17,"unit":319,"floor":338,"head":[[132,466],[151,466],[170,466],[192,473],[212,487],[236,507],[266,536],[281,569],[289,605],[365,631],[389,657],[415,682],[438,703],[454,724],[464,744],[463,764],[552,790]],"air":[[7,0],[0,0],[0,0],[7,0],[0,5],[0,0],[5,4],[0,2],[6,8],[2,0],[6,8],[0,0],[2,2],[0,0],[0,0],[0,7],[0,0]]},"water":{"w":420,"h":444,"cols":5,"n":17,"unit":410,"floor":434,"head":[[123,297],[119,301],[125,295],[119,301],[108,312],[105,315],[108,312],[104,316],[121,299],[118,302],[116,304],[117,303],[115,305],[114,306],[119,301],[117,303],[115,305]],"air":[[0,0],[7,7],[10,10],[3,3],[0,0],[6,6],[9,9],[3,3],[0,0],[8,8],[11,11],[3,3],[0,0],[6,6],[8,8],[2,2],[0,0]]},"finish":{"w":336,"h":472,"cols":4,"n":12,"unit":416,"floor":460,"head":[[168],[168],[168],[168],[168],[168],[168],[168],[168],[168],[168],[168]],"air":[[0],[9],[1],[7],[1],[7],[1],[10],[0],[3],[0],[0]]}};
const realBank={}, art=window.TasukiArt;
let request;
function prepareArt(){
 if(!art?.real)return Promise.resolve();
 return request??=Promise.all(['side','water','relay','finish'].map(async key=>{
  try{const im=new Image;const src=art.url(strips[key]?key+"-seq":key);im.src=key==="side"&&!src.startsWith("data:")?src+"?v=real2":src;await im.decode();realBank[key]=im}catch{/* retain original */}
 }))
}
window.addEventListener('tasuki-art',()=>{cache.clear();prepareArt().then(()=>window.dispatchEvent(new Event('art-ready')))});
function newShot(k,i,d,team,look){
 if(!art?.real||!rgba(team.top)||(team.pat&&team.pat!=="solid"&&team.pat!=="side")||team.noSash||look.gear||look.wear||look.cut||look.tone||look.whiteArm||
  (look.shoe!=null&&look.shoe!==4)||(look.skin!=null&&look.skin!==2))return;
 if((k==='run'||k==='kick'||k==='group'||k==='start'&&i>=4||k==='goal'&&i<3)&&(d===4||d===12))return 'side';
 if(k==='water'&&d===0)return 'water';
 if(k==='relay'&&d===4)return 'relay';
 if(k==='goal'&&d===0)return 'finish'
}
// Recolor fabric only. The two figures and the item in their hands remain a single cel.
function teamInk(c,g,key,team,frame){
 if(matchA(team))return;
 const p=g.getImageData(0,0,c.width,c.height),pixels=p.data;
 const top=rgba(team.top),shorts=rgba(team.shorts)||top,tas=rgba(team.tas||team.sash)||top;
 for(let j=0;j<pixels.length;j+=4){
  if(!pixels[j+3])continue;
  const r=pixels[j],a=pixels[j+1],b=pixels[j+2];
  const y=(j>>2)/c.width/c.height;
  const cloth=r-a>21&&r-b>5&&b-a>6;
  const loop=key==='relay'&&y>.08&&y<.8;
  const limit=key==='side'?[173,173,173,169,169,158,151,156,172,174,177,174,171,159,158,162][frame]/350:key==='finish'?.455:.435;
  const red=(key==='relay'?loop:y<limit)&&r-a>58&&b-a>-14&&b-a<.16*(r-a)&&a<128;
  if(!(cloth||red))continue;
  const sash=red;
  const short=!sash&&y>(key==='finish'?.463:key==='side'?limit:key==='relay'?.475:.445);
  const ink=sash?tas:short?shorts:top;
  const gain=Math.min(1.45,(r*.5+a*.35+b*.15)/(sash?115:short?141:206));
  const weight=Math.min(1,Math.max(0,(r-a-18)/19));
  for(let t=0;t<3;t++)pixels[j+t]=pixels[j+t]*(1-weight)+ink[t]*gain*weight
 }
 g.putImageData(p,0,0)
}

// Approved side-view stride. Ground is y=346; the painted shoe clearance
// is already in each complete cel. Never raise the sprite a second time.
const lift=[0,0,0,0,0,8,15,10];
const sideFrame=(i,d)=>(i+(d===12?8:0))%16;
const flight=(i,d)=>lift[sideFrame(i,d)%8]/15;
function inkShot(key,i,d,team){
 const im=realBank[key],c=document.createElement('canvas');
 const strip=strips[key];
 if(strip){
  const {w,h,cols,unit,floor,head,air}=strip;
  c.width=w;c.height=h;
  const g=c.getContext('2d');
  g.drawImage(im,i%cols*w,Math.floor(i/cols)*h,w,h,0,0,w,h);
  teamInk(c,g,key,team,i);
  return {c,anchor:w/2,floor,unit,head:head[i],lifts:air[i],air:air[i][0]/10}
 }
 const side=key==='side',flip=d===12,frame=sideFrame(i,d);
 c.width=side?280:im.width;c.height=side?350:im.height;
 const g=c.getContext('2d');
 if(flip){g.translate(c.width,0);g.scale(-1,1)}
 if(side)g.drawImage(im,(frame%4)*280,(frame>>2)*350,280,350,0,0,280,350);
 else g.drawImage(im,0,0);
 teamInk(c,g,key,team,frame);
 return {c,anchor:c.width/2,air:side?flight(i,d):0,floor:side?346:c.height,unit:side?312:key==='finish'?c.height*.92:c.height}
}

function exposure(k,i,d,team=blue,look={}){
 if(matchA(team))team={...team,...pinkA};
 d=view(k,i,d);
 const shot=newShot(k,i,d,team,look);
 if(shot&&realBank[shot]){const idx=k==='start'?i-4:i,id='real/'+shot+'/'+idx+'/'+d+'/'+[team.top,team.shorts,team.tas,team.sash].join('-');return {key:id,air:shot==="side"?flight(idx,d):0,render:()=>memo(id,()=>inkShot(shot,idx,d,team))}}
 const [key,n]=artIndex(k,i,d),kit=costume(team,look),id='A-'+key+'-'+n+'-'+d+'-'+Number(!!team.noSash)+'-'+kit.key;
 return {key:id,render:()=>memo(id,()=>{
  if(key==='run'){
   const it=classicCel((team.noSash?'plain':'run')+n+'_'+d/2,kit);
   return {c:it.c,anchor:(150-it.l)/it.scale,floor:(294-it.t)/it.scale,unit:269/it.scale}
  }
  const [x,y,w,h]=boxes[key][n],c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d',{willReadFrequently:true});
  if(!pair(k)&&d>8){g.translate(w,0);g.scale(-1,1)}
  g.drawImage(images[key],x,y,w,h,0,0,w,h);
  const pix=g.getImageData(0,0,w,h);
  tintCel(pix,w,h,key,n,k,d,kit,team,look);
  if(key==='front')softenPair(pix.data,w,h);
  g.putImageData(pix,0,0);
  const unit=key==='ref'?[291,291,286,285,284,282,275,274,270][n]:
   key==='launch'?299:key==='post'?282:key==='race'?[264,262,258,246,254][n>>2]:
   key==='end'?(n%4===0?h-[12,9,7,8,11][n>>2]:n%4===3?[258,254,252,243,243][n>>2]:h):
   k==='water'?(d===0?[297,299,294,298,293,291,293,294,292,292,292,294,297,294,293,292,293][i]:h):h;
  // Calibrate the entire plate once, including both people and their common
  // object. No independent scaling, animation or repositioning of body parts.
  const aspect=key==='launch'?(n?.952:.982):
   key==='end'&&n===2?.881:key==='front'&&n===0?1.074:
   k==='water'&&d===0?(i===1?.897:i>=2&&i<=7?[.805,.822,.805,.806,.818,.806][i-2]:.882):1;
  const rise=k==='water'&&d===0?.047:key==='launch'?.025:key==='end'&&n===2?.035:0;
  if(aspect===1&&!rise&&key!=='front')return {c,anchor:w*.5,floor:h,unit};
  const page=document.createElement('canvas');page.width=Math.round(w*aspect);page.height=h;
  const ctx=page.getContext('2d');ctx.imageSmoothingQuality='high';
  if(rise){
   // Register crown, waist and ground once on the static illustration.
   // Continuous scan conversion over the full width incl. any shared prop.
   const copy=ctx.createImageData(w,h),p=pix.data;
   for(let y=0;y<h;y++){
    const y0=y+rise*(h-1)*Math.sin(Math.PI*y/(h-1));
    const row=Math.floor(y0),f=y0-row;
    for(let x=0;x<w;x++){
     const a=4*(row*w+x),b=Math.min(p.length-4,a+4*w),j=4*(y*w+x);
     const v=(1-f)*p[a+3],u=f*p[b+3],alpha=v+u;
     copy.data[j+3]=alpha;
     if(alpha)for(let j0=0;j0<3;j0++)copy.data[j+j0]=(p[a+j0]*v+p[b+j0]*u)/alpha
    }
   }
   g.putImageData(copy,0,0)
  }
  ctx.drawImage(c,0,0,page.width,h);
  return {c:page,anchor:page.width/2,floor:h,unit}
 })}
}
function runner(person,d){
 if(!loaded||person.giver)return;
 const v=raceLook(person.look,person.it);
 if(person.it?.team?.own&&person.t&&!person.t.noSash&&!person.it.wait&&!person.it.fin){
  liveKits.set(person.it.team,person.t);liveLook.set(person.it.team,v)
 }
 const ph=(Math.floor((person.ph||0)*16)%16+16)%16;
 let k='run',i=ph;
 if(person.ready||person.it?.wait){k='start';i=0}
 else if(person.tp!=null&&person.tp>=4){k='goal';i=person.tp}
 else if(person.it?.fin&&person.tp==null&&!person.release5){k='rest';i=4}
 else if(person.look?.state==='kick')k='kick';
 return exposure(k,i,d*2,person.t||blue,v)
}
// World marks are registered to the camera, not to the bounding box of a pose.
function sequencePaint(g,w,h,k,i,t,p,white,look,zoom,offset){
 const relay=k==='relay',goal=k==='goal';
 const cm=clamp((look.cm||172)/172,.91,1.09);
 const base=h*(506/590+offset*.1),mid=w*.5;
 const goalFoot=[425,433,445,461,474,488,499,509,518,526,532,536][i];
 const ground=goal&&!white?base+(goalFoot-506)*h/590:base;
 const H=white?(relay?319:410):relay?319:goal?(goalFoot-222)*1.47:410;
 const fit=Math.min(h/590*zoom,w*.988/(relay?864:goal?395:440));
 const scale=fit*H/p.unit*(relay?1:Math.min(cm,ground/(fit*H)*.95));
 g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.imageSmoothingQuality='high';
 if(white){g.fillStyle='#fff';g.fillRect(0,0,w,h)}
 else{
   g.fillStyle='#83818a';g.fillRect(0,0,w,h);
   if(relay){
     const edge=h*.58,bg=images['race-sides'],bw=Math.max(w,edge*1536/494),bh=bw*494/1536;
     g.drawImage(bg,0,0,1536,494,(w-bw)/2,edge-bh,bw,bh);
     const asphalt=g.createLinearGradient(0,edge,0,h);asphalt.addColorStop(0,'#928d90');asphalt.addColorStop(.3,'#85828a');asphalt.addColorStop(1,'#696976');
     g.fillStyle=asphalt;g.fillRect(0,edge,w,h-edge);
     g.fillStyle='#efece1';g.fillRect(0,edge+h*.009,w,h*.005);g.fillRect(mid-w*.005,edge+h*.01,w*.01,h);
   }else{
     const mark=h*222/590,road=Math.max(w*1.08,h*1.78)*(goal?1:1+.24*clamp(t-plan.water.at[0],0,2.4));
     g.drawImage(images['relay-road'],mid-road/2,mark-road*524/1080,road,road);
     const asphalt=g.createLinearGradient(0,h*.43,0,h);asphalt.addColorStop(0,'#79768000');asphalt.addColorStop(.4,'#807d8690');asphalt.addColorStop(1,'#737581');
     g.fillStyle=asphalt;g.fillRect(0,h*.42,w,h*.58);
     if(goal){g.fillStyle='#faf6ea';g.fillRect(0,h*474/590,w,h*11/590)}
   }
   p.head.forEach((x,n)=>{
     if(relay)x-=n?17:[17,17,19,24,18,26,34,31,44,43,20,17,15,9,8,2,84][i];
     const air=p.lifts[n]*.1,r=p.unit*scale*.21;
     g.save();g.translate(mid+(x-p.anchor)*scale,ground);g.scale(r*(1-.22*air),r*.147*(1-.27*air));g.globalAlpha*=1-.48*air;
     const sh=g.createRadialGradient(0,0,0,0,0,1);sh.addColorStop(0,'#151a3099');sh.addColorStop(1,'#151a3000');g.fillStyle=sh;g.fillRect(-1,-1,2,2);g.restore()
   })
 }
 g.drawImage(p.c,mid-p.anchor*scale,ground-p.floor*scale,p.c.width*scale,p.c.height*scale);
 g.restore();return true
}

function paint(g,w,h,k,i,d,white=false,team=blue,look={},time=0,zoom=1,offset=0){
 if(!loaded)return false;
 d=view(k,i,d);
 const a=d*Math.PI/8,si=Math.sin(a),co=Math.cos(a),tilt=.125,ct=Math.cos(tilt),st=Math.sin(tilt);
 const sprite=exposure(k,i,d,team,look).render();
 if(sprite.head)return sequencePaint(g,w,h,k,i,time,sprite,white,look,zoom,offset);
 const size=Math.min(h*.69*zoom*(look.cm?clamp(look.cm/172,.91,1.09):1),w*(k==='relay'?.56:k==='water'?.76:1.08),w*.934*sprite.unit/sprite.c.width);
 const floor=h*(.855+offset*.1),s=size/525,cy=floor-s*284;
 g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.imageSmoothingQuality='high';
 const project=(x,y,z)=>{const l=z*co-x*si,q=l*ct+y*st;if(q>2140)return null;const f=2380/(2380-q);return {x:w*.5+(x*co+z*si)*s*f,y:cy+(-y*ct+l*st)*s*f,f}};
 if(white){g.fillStyle='#fff';g.fillRect(0,0,w,h)}
 else scene(g,w,h,['relay','goal','start'].includes(k)?'relay':'water',time,a,s,cy,project,tilt);
 function put(t,x,y,H,two=false){
  const factor=H/t.unit;
  if(!white)for(const side of (two?[-1,1]:[0])){
   g.save();g.translate(x+side*t.c.width*factor*.25,y+H*.006);const air=t.air||0;g.globalAlpha*=1-.48*air;g.scale(H*.21*(1-.22*air),H*.032*(1-.27*air));
   const sh=g.createRadialGradient(0,0,0,0,0,1);sh.addColorStop(0,'#151a30a6');sh.addColorStop(1,'#151a3000');g.fillStyle=sh;g.fillRect(-1,-1,2,2);g.restore()
  }
  g.drawImage(t.c,x-t.anchor*factor,y-t.floor*factor,t.c.width*factor,t.c.height*factor)
 }
 if(k==='group'){
  const colors=['#c54433','#3863b4','#158972','#ce922a'];
  for(let m=0;m<4;m++){
   const u=(m<2?.68:.83),cx=w/2+[1,-1,-1,1][m]*Math.min(w*(m<2?.155:.295),size*(m<2?.34:.60));
   put(exposure('run',(i+3+m*5)%16,d,{top:colors[m],shorts:['#432535','#2c405c','#193947','#333347'][m],tas:m===1?'#b8333e':'#f8ebd5'},{tone:m,skin:[2,1,6,3][m],shoe:m}).render(),cx, floor-size*(1-u)*.55,size*u)
  }
 }
 put(sprite,w*.5,floor,size,pair(k));g.restore();return true
}
let kit=blue,appearance={};
function uniform(team,v){
 const u=window.__ucUniOf?.(team);
 kit=liveKits.get(team)||(Array.isArray(u)?{top:u[0],line:u[1],pat:u[2],tas:u[3]}:{...team,top:team.top||team.color});appearance={...typeA,...(liveLook.get(team)||raceLook(v))}
}
function orbit(g,w,h,k,t,deg,offset=0,zoom=1){
 return paint(g,w,h,k,cell(k,t).i,direction(deg),false,kit,appearance,t,zoom,offset)
}
function draw(g,w,h,k,t){return orbit(g,w,h,k,t,k==='relay'?90:0)}
window.EkidenCels={type:"A",exposure,ready:Promise.all([ready,prepareArt()]).then(r=>r[0]),plan,cell,draw,orbit,uniform,hasFinish:()=>!!(art?.real&&realBank.finish),runner,wrap,direction,prepare:()=>ready,paint,view,sequences,moments,pair,blue,cacheSize:()=>cache.size};
})();
