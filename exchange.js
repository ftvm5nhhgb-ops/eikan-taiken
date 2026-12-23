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
function selectRunner(k,name){
 const f=window.TasukiForm;
 if(!f?.style||!name)return k;
 const custom=window.__bpwState?.()?.ui?.tasukiLook;
 const art=f.style(name,custom?.['#'+f.key(name)]);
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
const lift=[0,-3,-5,-2,0,-3,-5,-2];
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
  let col,base=58;
  if(r>110&&r-v>85&&r-b>80&&v<130&&b<105){col=k.sash;base=134}
  else if(b>r+12&&b>=v-6&&Math.max(r,v,b)<175){
    if(tag==='w')base=78;
    const yn=(y-56)/88,xn=(x-hips[tag][n]+11)/39;
    col=tag==='w'?(y<146?k.shirt.map((v,j)=>.10*v+[29,45,74][j]):[36,45,68]):
      y>=135?k.shorts:stripe(k.pat,xn,yn)?k.trim:k.shirt;
  }
  if(!col)continue;
  const f=Math.max(.31,Math.min(2.1,(r+v+b)/(3*base)));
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
function draw(g,k,tag,n,x,y,empty=false){
 g.drawImage(paint(k,tag,n,empty),x-hips[tag][n],y-135)
}
// Continue the eight running footfalls while keeping a reach pose above the waistband.
function reach(g,k,n,step,x,y,empty=false){
 const tag=n==='water'?'w':'t',idx=tag==='w'?1:n;
 if(tag==='w'){
  const legs=paint(k,'w',step),top=paint(k,'w',1,empty);
  g.drawImage(legs,0,144,legs.width,156,x-hips.w[step],y+9,legs.width,156);
  g.drawImage(top,0,0,top.width,146,x-111,y-135,top.width,146);
  if(!empty)bottle(g,x+74,y-35,0);
  return
 }
 const nLeg=[4,5,6,7,12,13,10,11][step],legs=paint(k,'t',nLeg),lowY=[142,143,141,158,142,142,140,163][step];
 const cx=hips.t[nLeg],dest=x-cx;
 g.save();g.translate(dest,y+4);
 g.beginPath();g.moveTo(cx-24,0);g.lineTo(cx+84,0);g.lineTo(cx+84,35);g.lineTo(300,35);g.lineTo(300,190);g.lineTo(0,190);g.lineTo(0,64);g.lineTo(cx-24,43);g.clip();
 g.drawImage(legs,0,lowY,legs.width,300-lowY,0,0,legs.width,300-lowY);
 g.restore();
 if(idx===-1)return;
 const upper=paint(k,tag,idx,empty);
 g.save();g.translate(x-hips.t[idx],y-135);
 g.drawImage(upper,0,0,upper.width,142,0,0,upper.width,142);
 if(idx===12||idx===14||idx===1||idx===2||idx===4){
  const start=idx===1||idx===2||idx===4?161:0;
  const width=start?80:idx===14?118:105;
  g.drawImage(upper,start,142,width,49,start,142,width,49);
 }
 g.restore();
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
function drink(g,k,step,x,y,t,relay=false){
 const f=ramp(t,.84,1.42)*(1-ramp(t,1.94,2.57)),pull=ramp(t,.38,.92);
 g.save();g.translate(x-141,y-135);
 const body=paint(k,'t',10),arm=paint(k,'t',2);
 cut(g,body,'M124 0H224V142H116L131 113L139 79L145 66L137 52Z');
 if(!relay)worn(g,k,141,135);
 const ang=-1.68*f+.10;
 let hx=mix(96,196,pull)+f*15,hy=mix(137,101,pull)+25*Math.sin(pull*Math.PI)-f*58;
 if(relay){
  const lift=ramp(t,1.06,1.61),seat=ramp(t,1.61,2.12);
  hx=151+41*(1-lift)+27*Math.sin(lift*Math.PI)+29*seat;
  hy=118-121*lift+102*seat;
  if(t<1.78){
   const lower=[157-25*lift,156-51*lift];
   loop(g,k,[hx,hy],lower,[128-27*lift,151-121*lift]);
  }
  if(t>1.62){
   g.save();g.globalAlpha=ramp(t,1.62,1.81);worn(g,k,141,135);g.restore()
  }
 }
 const dx=hx-156,dy=hy-73,d=Math.min(91,Math.hypot(dx,dy)),q=Math.atan2(dy,dx);
 const a=q+Math.acos(Math.max(-1,Math.min(1,(d*d+44*44-52*52)/(88*d))));
 const ex=156+44*Math.cos(a),ey=73+44*Math.sin(a);
 g.save();g.translate(156,73);g.rotate(a-1.70);g.translate(-152,-76);
 cut(g,arm,'M142 80Q142 61 155 64Q169 68 161 87L152 119L143 121L140 115Z');g.restore();
 g.save();g.translate(ex,ey);g.rotate(Math.atan2(hy-ey,hx-ex)+.24);g.translate(-146,-117);
 cut(g,arm,'M142 105L153 109L180 105L196 91L211 93L211 109L201 110L191 113Q145 130 141 121Z');g.restore();
 if(!relay){
  const drop=Math.max(0,t-2.4);
  bottle(g,hx+drop*12,hy+drop*drop*740,ang+drop*4);
 }
 g.restore();
}
function renderRelay(g,k,t,s,next){
 const q=ramp(t,-1.6,-.14),after=ramp(t,.13,1.85);
 const sep=140+(1-q)*93+after*226,front=69-after*69;
 const b=front,a=b-sep,sa=(Math.floor(s*13+6)&7),sb=(Math.floor(s*13+.8)&7);
 const ay=41+lift[sa],by=14+lift[sb];
 shadow(g,b,179,1);shadow(g,a,204,1);
 if(t<-.89){reach(g,next,9,sb,b,by)}
 else if(t<.09){reach(g,next,10,sb,b,by)}
 else if(t<.78){reach(g,next,12,sb,b,by)}
 else if(t<1.13){reach(g,next,14,sb,b,by)}
 else if(t<2.12){
  reach(g,next,-1,sb,b,by);drink(g,next,sb,b,by,t,true)
 }
 else draw(g,next,'r',sb,b,by);
 if(t< -1.31)reach(g,k,2,sa,a,ay);
 else if(t<-.84)reach(g,k,4,sa,a,ay);
 else if(t<.76)reach(g,k,6,sa,a-23*ramp(t,.09,.38),ay,t>=.09);
 else reach(g,k,9,sa,a,ay);
}
function renderWater(g,k,t,s){
 const approach=ramp(t,-1.6,-.15),out=ramp(t,.09,1.89);
 const runner=66-66*out,helper=runner-140-(1-approach)*83-out*200;
 const sa=Math.floor(s*13+1)&7,sb=Math.floor(s*13+4)&7;
 const ay=43+lift[sa],by=17+lift[sb];
 shadow(g,runner,180,1);shadow(g,helper,206,1);
 reach(g,k,'water',sa,helper,ay,t>.035);
 if(t<-.9||t>3.1){draw(g,k,'r',sb,runner,by);return}
 if(t<.035){reach(g,k,10,sb,runner,by);worn(g,k,runner,by);return}
 if(t<.385){
  reach(g,k,12,sb,runner,by,true);worn(g,k,runner,by);bottle(g,runner-54,by+1,.17);return
 }
 reach(g,k,-1,sb,runner,by);drink(g,k,sb,runner,by,t);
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
 const k=selectRunner(colors,first),next=selectRunner(colors,last);
 const u=Math.abs(t),s=Math.sign(t)*(.395*Math.min(.57,u)+.76*Math.max(0,u-.57));
 const z=ramp(t,-1.5,-.3)*(1-ramp(t,.24,1.24));
 const showH=Math.min(h,w*1.13),pad=(h-showH)/2;
 const base=Math.min(showH/430,w/436),zoom=base*(1+.17*z);
 const mid=showH*.5,cy=mid-29*base+z*18*base;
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
