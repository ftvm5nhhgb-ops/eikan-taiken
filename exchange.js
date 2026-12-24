// Broadcast and interactive cameras for RaceTV. Use the actual race atlases; all clocks are in race seconds.
(()=>{
'use strict';
const BG=new Image(),C=document.currentScript;
BG.src=new URL('race-sides.webp?v=ink24',C?.src||document.baseURI).href;
const ROAD=new Image();
ROAD.src=new URL('relay-road.webp?v=1',C?.src||document.baseURI).href;
const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,f)=>a+(b-a)*f;
function ramp(t,a,b){const f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
function shadow(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s*.14);
 const fog=g.createRadialGradient(0,0,0,0,0,75);fog.addColorStop(0,'#1921378a');fog.addColorStop(1,'#11152600');
 g.fillStyle=fog;g.fillRect(-75,-75,150,150);g.restore()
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
function label(opt,t){
 if(opt.kind==='run')return '通常走行';
 if(opt.kind==='finish')return t<-.38?'ラストスパート':t<.33?'フィニッシュ':t<1.17?'減速':'呼吸を整える';
 if(opt.kind==='water')return t<-.37?'給水員と並走':t<.18?'ボトルを受け取る':t<.69?'口元へ':t<1.65?'走りながら給水':t<2.37?'腕を下ろす':'通常走行へ';
 return t< -1.39?'中継所へ':t<-.82?'襷を外す':t<-.37?'次走者が走り出す':t<-.12?'襷を差し出す':t<.13?'襷渡し':t<.36?'両手で広げる':t<.75?'肩に掛ける':(opt.leg+1)+'区へ'
}
function paintGroup(g,w,h,t,opt){
 const A=window.TasukiStride,kind=opt.kind,water=kind==='water',solo=kind==='finish'||kind==='run',finish=kind==='finish';
 const [one,two]=(opt.names||'').split(/\s*→\s*/),uniform=opt.uniform||window.__ucUniOf?.(window.__repHooks?.own?.())||[];
 const [top,line,pat,tas]=uniform,team={top:top||opt.color,line,pat,tas};
 const look=(n,custom)=>{if(custom?.id)return custom;let f=window.TasukiForm;return f?.style(n||'駅伝',custom||window.__bpwState?.()?.ui?.tasukiLook?.['#'+f.key(n)])};
 const person=(n,o)=>A.costume(team,look(n,o),window.TasukiForm?.intl?.(n));
 const k=person(one,opt.appearance),next=person(two,opt.nextAppearance);
 const cam=orbitCamera(opt)||{a:(solo?0:water?26:57)*degree,e:.11,zoom:1};
 const {a}=cam,sn=Math.sin(a),c=Math.cos(a),dir=(Math.round(a/(Math.PI/4))%8+8)%8;
 const j=Math.round(t*(solo&&!finish?24.53:18)),step=j;
 const post=Math.max(0,t),late=Math.max(0,t-.96),move=post*post-late*late;
 const xA=solo?(finish?317*t-160*(post*post-Math.max(0,t-1)**2):305*t):water?205*t:226*t-73*move-54*(Math.max(0,t-.92)**2-Math.max(0,t-1.72)**2);
 const xB=solo?xA:water?xA+30+112*(1-ramp(t,-1.4,-.24))-211*ramp(t,.22,1.72):158+(t<-.64?-65:t<0?-65+65*((t+.64)/.64)**2:202*t+63*move);
 const zA=solo?0:water?79:36+12*ramp(t,.31,1.14),zB=solo?0:water?-79-42*ramp(t,.08,1):-36;
 const depth=Math.abs(sn*(xA-xB)-c*(zA-zB));
 const when=ramp(t,-.62,-.12)*(1-ramp(t,.2,.83));
 const focus=solo?0:water?.5*(1-ramp(t,.48,1.55)):.5*ramp(t,-2.22,-1.13)+.5*ramp(t,.2,1.42);
 const center=mix(xA,xB,focus),lane=mix(zA,zB,focus);
 const e=cam.e+.145*when*(1-ramp(depth,33,119));
 const R=1450,ground=140+Math.min(33,Math.max(0,(k.art?.height||1)-1)*150);
 const room=solo?334:Math.max(404,depth+200)*(1-ramp(t,.34,1.29))+352*ramp(t,.34,1.29);
 const tall=Math.max(1,k.art?.height||1,solo||water?1:next.art?.height||1);
 const scale=Math.min(h/(solo?366:422+66*when),w/room)*cam.zoom/Math.max(1,tall/1.075);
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
  if(!solo&&!water&&j>=-3&&j<3)stripe3([86,ground,j*91],[86,ground,j*91+92],11,'#fffdee');
  if(j%2===0)stripe3([X,ground,-218],[X+37,ground,-218],1.1,'#44435555')
 }
 const haze=g.createLinearGradient(0,edge,0,edge+55);haze.addColorStop(0,'#a2a0a4');haze.addColorStop(1,'#a2a0a400');
 g.fillStyle=haze;g.fillRect(-W*.5,edge,W,56);
 g.restore();

 function figure(action,n,foot,kit){
  let key=A.pick(action,n,dir),v=A.get(key,kit,a);
  if(!v)v=A.get(A.pick('run',n,dir),kit);
  if(!v)return;
  const [x,y,d,f]=foot,sx=f*(kit.art?.width||1),sy=f*(kit.art?.height||1);
  return {x,y,d,f,sx,sy,foot,tip:v.hand&&[(v.hand[0]-150)*sx,(v.hand[1]-294)*sy],draw(){
   g.drawImage(v.c,this.x+(v.l-150)*sx,this.y+(v.t-294)*sy,v.c.width*sx/(v.scale||1),v.c.height*sy/(v.scale||1))
  }}
 }
 const first=project([xA,ground,zA]),second=project([xB,ground,zB]);
 const follow=kind==='relay'&&t>.27&&t<1.65;
 const clock=follow?Math.round(18*t-4.6*Math.max(0,t-.45)**2)+12:kind==='relay'&&t>=1.65?Math.min(20,Math.round(7+(t-1.65)*18)):step;
 const p=figure(follow?'plain':solo?kind:water?'water':'in',clock,first,k),q=solo?null:figure(water?'crew':'out',!water&&t>.72?Math.round((t-.72)*24.53)+13:step,second,water?{key:'crew'}:next);
 if(!p||(!solo&&!q)){g.restore();return}
 if(q){
  // Use a single point of contact. Translate the entire cel including the
  // prop. Compensation falls away before either runner resumes their stride.
  const strength=ramp(t,-.58,-.058)*(1-ramp(t,.055,water?.55:.27))
  if(strength>0){
   const target=0;
   const l=figure(water?'water':'in',target,first,k),r=figure(water?'crew':'out',target,second,water?{key:'crew'}:next);
   if(l?.tip&&r?.tip){
    const near=Math.abs(j)<=1&&p.tip&&q.tip,lt=near?p.tip:l.tip,rt=near?q.tip:r.tip;
    const dx=(p.x-q.x+lt[0]-rt[0]+(water?6*c:6*sn))*strength;
    const dy=(p.y-q.y+lt[1]-rt[1]-(water?-4:1))*strength;
    p.x-=.5*dx;q.x+=.5*dx;
    p.y-=Math.max(0,dy);q.y+=Math.min(0,dy)
   }
  }
 }
 const cast=q?[p,q]:[p];
 if(finish){
  const a=project([0,ground,-230]),b=project([0,ground,230]);
  if(t>-.98&&t<1.2){
   g.save();g.lineWidth=12;g.strokeStyle='#fffcf2';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.restore()
  }
 }
 for(const o of cast)shadow(g,o.x,Math.min(o.foot[1],o.y+5),o.f*(.7+.3*Math.abs(sn)));
 cast.sort((a,b)=>a.d-b.d).forEach(o=>o.draw());
 g.restore()
}
function frame(g,w,h,t,opt){
 if(!window.TasukiStride?.has('run0_0'))return;
 const showH=Math.min(h,w*1.16),pad=(h-showH)/2;
 g.save();g.translate(0,pad);g.beginPath();g.rect(0,0,w,showH);g.clip();
 g.translate(w*.5,showH*.5);paintGroup(g,w,showH,t,opt);g.restore();
 if(opt.clean)return;
 g.save();g.translate(0,pad);
 const f=Math.max(12,Math.min(21,w*.033)),p=f*.78;
 g.font='bold '+f+'px sans-serif';g.textBaseline='middle';
 function strip(text,x,y,center){
  const len=Math.min(w-2*p,g.measureText(text).width+2*p),left=center?x-len/2:x;
  g.fillStyle='#08192be8';g.fillRect(left,y,len,f*2);g.fillStyle='#efc76e';g.fillRect(left,y,3,f*2);g.fillStyle='white';g.textAlign=center?'center':'left';g.fillText(text,center?x:x+p,y+f,len-2*p)
 }
 strip(opt.kind==='water'?opt.leg+'区　'+opt.km+'km　給水':opt.kind==='finish'?opt.leg+'区　フィニッシュ':opt.leg+'区 → '+(opt.leg+1)+'区　襷渡し',p,p,false);
 if(opt.names)strip(opt.names,w*.5,showH-f*2.8,true);g.restore()
}
window.TasukiExchange={frame,label};
})();
