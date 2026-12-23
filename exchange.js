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
 for(const [key,part] of [['t',data.TEX6.tasuki],['r',data.TEX4.aS],['w',data.TEX6.wS]]){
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
 r:[114,115,114,116,115,115,113,117],w:[110,111,109,111,111,110,111,111]};

function paint(k,tag,n,empty=false){
 const id=k.key+tag+n+empty;
 if(cache.has(id))return cache.get(id);
 const src=sheets[tag][n],c=document.createElement('canvas');
 c.width=src.width;c.height=src.height;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.drawImage(src,0,0);
 if(k.art&&tag!=='w')window.TasukiForm.paint(c,'aS',n,k.art,null);
 const image=g.getImageData(0,0,c.width,c.height),d=image.data;
 for(let a=0;a<d.length;a+=4){
  if(d[a+3]<9)continue;
  const r=d[a],v=d[a+1],b=d[a+2],x=(a/4)%c.width,y=Math.floor(a/4/c.width);
  if(y<48||y>=(tag==='w'?297:183))continue;
  let col,base=65;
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
 if(empty){
  // The trailing runner releases his loop. Keep his original fingertips intact.
  if(tag==='t'&&n===6){
   g.globalCompositeOperation='destination-out';g.fillStyle='#000';
   g.fill(new Path2D('M190 106 L217 106 L231 102 L247 100 L257 158 L188 157Z'));
  }
  if(tag==='t'&&n===12){
   g.clearRect(0,147,110,58);
   g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.fill(new Path2D('M44 131L80 131L99 144L94 156H40Z'));
  }
  if(tag==='w'){
   g.clearRect(166,58,42,32);g.clearRect(169,110,40,20);
  }
 }
 if(cache.size>=80)cache.delete(cache.keys().next().value);
 cache.set(id,c);return c;
}
function shadow(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s*.14);
 const fog=g.createRadialGradient(0,0,0,0,0,75);fog.addColorStop(0,'#1921378a');fog.addColorStop(1,'#11152600');
 g.fillStyle=fog;g.fillRect(-75,-75,150,150);g.restore()
}
function worn(g,k,x,y){
 const c=k.sash;
 g.save();g.translate(x,y-135);
 const brush=g.createLinearGradient(-14,125,23,90);
 for(const [d,f] of [[0,.72],[.27,.91],[.47,.78],[.78,.99],[1,.74]])brush.addColorStop(d,'rgb('+c.map(v=>Math.round(v*f)).join(',')+')');
 g.fillStyle=brush;g.strokeStyle='#64261080';g.lineWidth=1;
 const p=new Path2D('M22 61 C36 93 14 100 -10 120 L-13 132 C12 115 43 100 23 61Z');g.fill(p);g.stroke(p);g.restore();
}
function bottle(g,x,y,angle){
 g.save();g.translate(x,y);g.rotate(angle);
 const b=g.createLinearGradient(-9,0,9,0);
 for(const [n,c] of [[0,'#7f97a6'],[.2,'#d5e3e4'],[.37,'#f7f5eb'],[.47,'#a9c6d0'],[.82,'#d5e2e2'],[1,'#7591a2']])b.addColorStop(n,c);
 const p=new Path2D('M-3 -19L-3 -16 Q-9 -14 -9 -10V-5L9 -5V-10Q9 -14 3 -16V-19Z M-9 5V12Q-9 16 -7 16H7Q9 16 9 12V5Z');
 g.fillStyle=b;g.strokeStyle='#463b3390';g.lineWidth=1;g.fill(p);g.stroke(p);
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
function legs(g,k,j,x,y,crew=false){
 g.save();g.translate(x-(crew?111:114),y-135);
 S.lower(g,paint(k,crew?'w':'r',0),j,crew,paint(k,'r',4));g.restore()
}
function runner(g,k,j,x,y){
 g.save();g.translate(x-114,y-135);
 S.side(g,paint(k,'r',0),j,null,paint(k,'r',4));g.restore();
}
function upper(g,k,x,y,giving){
 g.save();g.translate(x-(giving?134:141),y-135);
 if(giving)cut(g,paint(k,'t',6),'M56 0H196V56L151 61L146 87L158 96L154 144L117 143L124 117L129 90L114 93L99 151H58Z');
 else cut(g,paint(k,'t',10),'M124 0H224V141H121L131 116L139 82L149 69L137 52Z');
 g.restore()
}
// Solve the two arm angles to keep the hand in contact with its target throughout the reach.
function grasp(g,k,x,y,u,v,open=false){
 const src=paint(k,'t',2),dx=u-x,dy=v-y,d=Math.max(10,Math.min(98,Math.hypot(dx,dy)));
 let q=Math.atan2(dy,dx);
 if(q< -2.8)q+=Math.PI*2;
 const a=q+Math.acos(Math.max(-1,Math.min(1,(d*d+44*44-54*54)/(88*d))));
 const ex=x+44*Math.cos(a),ey=y+44*Math.sin(a);
 S.bone(g,src,'M141 78Q145 59 157 64Q171 69 160 87L153 118Q148 125 140 118Z',153,74,146,117,x,y,ex,ey);
 S.bone(g,src,'M142 114L154 109L179 106L196 94L209 93L210 108L198 111L192 113Q144 130 142 119Z',146,117,201,103,ex,ey,u,v);
 g.save();g.beginPath();g.arc(ex,ey,5.25,0,Math.PI*2);g.clip();g.drawImage(src,145,88,10,10,ex-6,ey-6,12,12);g.restore();
 if(open)S.pivot(g,paint(k,'t',10),'M61 116L81 115L90 123L87 142H60Z',79,125,u,v,Math.atan2(v-ey,u-ex)-2.35);
}
function renderRelay(g,k,t,s,next){
 const approach=ramp(t,-1.54,-.13),out=ramp(t,.12,1.86);
 const b=75-75*out,a=b-163-88*(1-approach)-226*out;
 const sa=phase(s,12),sb=phase(s,1),ay=39+bounce(s,12),by=14+bounce(s,1);
 shadow(g,b,177,1);shadow(g,a,202,1);
 const stretch=ramp(t,-1.32,-.16),release=ramp(t,.055,.64);
 let ux=a+mix(54,100,stretch)-54*release,uy=ay-30-8*stretch+24*release;
 const pull=ramp(t,.085,.86),raise=ramp(t,.93,1.52),seat=ramp(t,1.52,2.11);
 let vx=b-57+pull*110-raise*39+seat*32+28*Math.sin(raise*Math.PI),
     vy=by-8+Math.sin(pull*Math.PI)*31-20*pull-99*raise+91*seat;
 const meet=ramp(t,-.26,-.04)*(1-ramp(t,.09,.31));
 vx=mix(vx,ux+9,meet);vy=mix(vy,uy+3,meet);
 legs(g,k,sa,a,ay);upper(g,k,a,ay,true);
 if(t<2.12){
  legs(g,next,sb,b,by);upper(g,next,b,by,false);
  if(t>1.52){g.save();g.globalAlpha=ramp(t,1.52,1.81);worn(g,next,b,by);g.restore()}
 }else runner(g,next,sb,b,by);
 if(t<1.82){
  const hold=ramp(t,-.055,.075),px=mix(ux,vx,hold),py=mix(uy,vy,hold);
  const trail=18+6*Math.sin(s*10);
  g.save();g.globalAlpha=1-ramp(t,1.57,1.82);
  loop(g,k,[px,py],[mix(px-trail,b-11,raise),mix(py+39,by-3,raise)],[mix(px-49,b-29,raise),mix(py+29,by-94,raise)]);
  g.restore();
 }
 grasp(g,k,a+17,ay-60,ux,uy);
 if(t<2.12)grasp(g,next,b+14,by-64,vx,vy,t<-.05);
}
function renderWater(g,k,t,s){
 const approach=ramp(t,-1.6,-.16),out=ramp(t,.11,1.93);
 const x=67-67*out,h=x-137-(1-approach)*89-out*206;
 const sa=phase(s,2),sb=phase(s,8),ay=44+bounce(s,2),by=17+bounce(s,8);
 shadow(g,x,180,1);shadow(g,h,207,1);
 legs(g,k,sa,h,ay,true);
 g.save();g.translate(h-111,ay-135);
 cut(g,paint(k,'w',1,true),'M0 0H224V144H0Z');g.restore();
 const drink=ramp(t,.77,1.37)*(1-ramp(t,1.83,2.29)),pull=ramp(t,.08,.84);
 let vx=x-60+pull*117+drink*12,vy=by-12+30*Math.sin(pull*Math.PI)-20*pull-62*drink;
 const meet=ramp(t,-.23,-.03)*(1-ramp(t,.08,.25));
 vx=mix(vx,h+78,meet);vy=mix(vy,ay-48,meet);
 const take=ramp(t,.005,.12),drop=Math.max(0,t-2.38);
 const bx=mix(h+74,vx,take)+drop*10,byy=mix(ay-37,vy+2,take)+drop*drop*850;
 if(t>2.62||t< -1.37)runner(g,k,sb,x,by);
 else{
  legs(g,k,sb,x,by);upper(g,k,x,by,false);worn(g,k,x,by);
  const reach=ramp(t,-1.37,-.62)*(1-ramp(t,2.38,2.62));
  vx=mix(x+40,vx,reach);vy=mix(by-34,vy,reach);
  grasp(g,k,x+14,by-64,vx,vy,t<-.075);
 }
 bottle(g,bx,byy,.08-1.65*drink+drop*3)
}
function label(opt,t){
 return opt.kind==='water'?(t<-.4?'並走してボトルを差し出す':t<.65?'給水':t<2.2?'走りながら給水':'再びペースを上げる'):
 (t<-.43?'次の走者へ':t<.58?'襷渡し':t<2.12?'襷を肩に掛ける':(opt.leg+1)+'区へ')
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
 g.drawImage(BG,3,coast?515:3,1530,505,pan-765*scale,276-505*scale*1.1,1530*scale,505*scale*1.1);
 if(!water){
  const line=pan*1.45;g.fillStyle='#f9f8e3c2';g.beginPath();g.moveTo(line-16,143);g.lineTo(line-6,143);g.lineTo(line-42,256);g.lineTo(line-59,256);g.fill()
 }
 if(water)renderWater(g,k,t,s);else renderRelay(g,k,t,s,next);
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
