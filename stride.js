// 栄冠への襷 — 16 exposures per two steps. All coordinates are on the original 300px cels.
// Cut-outs use the ink and paint *after* the school's kit, shoes and accessories.
(()=>{
'use strict';
const TAU=Math.PI*2, angle=(x,y)=>Math.atan2(y,x),length=Math.hypot;
const has=tag=>/^(aS|aF|aB|n45f|n45b)$/.test(tag);
function canvas(w,h=300){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function cut(g,c,d){
 g.save();g.clip(new Path2D(d));g.drawImage(c,0,0);g.restore()
}
function pivot(g,c,path,x,y,X,Y,theta=0,s=1){
 g.save();g.translate(X,Y);g.rotate(theta);g.scale(s,s);g.translate(-x,-y);cut(g,c,path);g.restore()
}
// Hinge at the proximal end. Keep the original brush width even on foreshortened limbs.
function bone(g,c,path,x,y,u,v,X,Y,U,V,w=1){
 g.save();g.translate(X,Y);g.rotate(angle(U-X,V-Y));
 g.scale(length(U-X,V-Y)/length(u-x,v-y),w);g.rotate(-angle(u-x,v-y));
 g.translate(-x,-y);cut(g,c,path);g.restore()
}
// Side. A three-sample stance arc, toe-off, heel recovery and advancing knee.
// Knee x,y; ankle x,y; shoe pitch (deg). The opposite foot is eight exposures ahead.
const cycle=[
 [150,208,166,276,0],[145,210,144,276,0],[138,211,122,276,0],[125,216,100,274,9],
 [112,219,79,267,28],[98,218,58,257,45],[91,214,42,241,62],[90,212,33,222,78],
 [99,210,38,204,94],[114,207,56,195,101],[132,199,77,198,95],[150,190,100,208,85],
 [163,181,123,227,63],[166,182,148,247,40],[162,190,169,255,12],[157,201,178,266,-6]];
const thigh='M107 174L118 161L127 161L136 164L161 201Q166 221 145 215Z',
 calf='M143 208Q147 197 160 206L175 273L166 282L160 280L136 228Z',
 shoe='M152 277L159 275Q165 285 172 272L185 267L215 272V300H149Z';
const trouser='M98 152L134 146L162 209Q155 234 130 222Z',
 shin='M127 215Q134 193 153 204L178 275L154 281Z';
function sideLeg(g,c,j,pants=false){
 let [k,l,u,v,a]=cycle[j&15];
 const x=pants?111:114,y=157;
 if(pants){
  g.fillStyle="#26334e";g.beginPath();g.arc(u,v-1,9,0,TAU);g.fill();
  bone(g,c,shin,140,214,165,279,k,l,u,v);
  bone(g,c,trouser,111,155,140,214,x,y,k,l);
  pivot(g,c,'M147 278Q171 284 178 275L214 262V300H149Z',165,279,u,v,a*Math.PI/180);
 }else{
  bone(g,c,calf,150,208,166,276,k,l,u,v);
  bone(g,c,thigh,115,157,150,208,x,y,k,l);
  pivot(g,c,shoe,166,276,u,v,a*Math.PI/180);
 }
}
function lower(g,src,j,pants=false,shorts=src){
 sideLeg(g,src,j+8,pants);sideLeg(g,src,j,pants);
 if(pants)cut(g,src,'M88 134H136L139 161Q110 186 89 167Z');
 else cut(g,shorts,'M94 142L103 126L132 123L137 161L124 166L120 164L118 172Q102 179 90 171Z');
}
// The upper arm, forearm, fist and shoulder come from the runner's own sleeve.
const humerus='M80 103Q74 101 77 94L110 59Q118 52 124 57Q136 58 132 74L113 82L92 101Q86 108 80 103Z';
const fore='M80 102Q77 97 86 94L95 102L104 129L101 135L96 132Z';
const hand='M98 131L104 127L108 131Q126 132 119 144Q112 153 105 147Z';
function arm(g,c,x,y,el,ey,hx,hy){
 bone(g,c,humerus,123,68,86,99,x,y,el,ey);
 bone(g,c,fore,86,99,102,131,el,ey,hx,hy);
 pivot(g,c,hand,102,131,hx,hy,angle(hx-el,hy-ey)-1.107);
}
// Upper arm and forearm in screen degrees, paired with the opposite knee.
// The wrist stays in front of the elbow even at the back of the swing.
const swing=[
 [132,34],[125,26],[116,14],[105,0],[94,-13],[86,-24],[81,-33],[80,-37],
 [84,-34],[91,-27],[102,-16],[113,-3],[124,11],[134,24],[140,35],[138,39]];
function pump(g,c,j,x,y){
 const [u,v]=swing[j&15],a=u*TAU/360,b=v*TAU/360;
 const ex=x+46*Math.cos(a),ey=y+46*Math.sin(a);
 arm(g,c,x,y,ex,ey,ex+36*Math.cos(b),ey+36*Math.sin(b));
}
function side(g,c,j,kit,shorts){
 const rise=[0,0,0,0,1,3,6,4][j&7];
 g.save();g.translate(0,rise);
 lower(g,c,j,false,shorts);
 if(kit){
  cut(g,kit,'M0 0H217V144H98L94 153H0Z');
 }else{
  pump(g,c,j+8,126,70);
  cut(g,c,'M103 128L110 90L111 83L119 74L106 55L98 0H167V68L151 95L140 108L138 124L129 131L107 130Z');
  pump(g,c,j,123,68);
 }
 g.restore();
}
// Passing poses between the eight inked front, rear and diagonal drawings.
// Each row has a knee and ankle for the screen-left and screen-right hips.
// Rear camera reverses depth ordering when a heel passes behind the knee.
const chart={
 aF:{hip:[44,66],keys:[
 [48,206,50,274,68,204,66,213],[45,204,46,274,69,184,71,211],
 [40,205,40,236,67,181,65,252],[41,203,41,204,63,204,58,274],
 [39,203,39,211,62,206,57,274],[40,179,43,217,65,204,64,274],
 [44,182,47,252,68,204,67,232],[47,205,50,274,68,205,67,207]]},
 aB:{hip:[38,64],keys:[
 [40,205,44,275,64,200,65,222],[40,206,45,274,64,190,64,184],
 [38,208,39,262,63,195,64,202],[38,201,36,246,62,206,59,275],
 [38,200,37,218,62,207,57,275],[39,195,40,183,62,209,55,273],
 [39,195,39,204,64,205,66,259],[42,202,43,275,65,204,65,245]]},
 n45f:{hip:[90,106],keys:[
 [100,207,100,274,92,201,62,189],[110,190,81,218,92,205,65,269],
 [111,187,96,240,78,205,37,254],[105,201,106,275,68,203,42,220],
 [68,203,48,184,111,205,101,275],[64,201,37,241,114,177,87,204],
 [53,208,18,258,119,181,112,249],[79,205,57,212,108,204,115,271]]},
 n45b:{hip:[89,106],keys:[
 [101,206,80,274,116,184,69,196],[102,204,73,271,115,187,69,194],
 [94,206,55,266,123,185,90,211],[84,203,43,245,126,196,111,267],
 [71,204,43,271,121,193,104,196],[68,206,39,266,119,183,107,184],
 [60,209,27,254,131,183,119,216],[93,203,66,236,123,190,107,269]]}
};
const parts={
 aF:[[44,158,48,206,50,274],'M31 159L58 166L56 207Q49 219 39 210Z','M39 201L55 199L58 277H43Z','M37 272H65V300H36Z'],
 aB:[[37,160,41,205,44,275],'M24 160L52 166L50 205Q44 216 31 209Z','M30 202L50 198L51 280H32Z','M29 274H54V300H26Z'],
 n45f:[[87,156,101,205,106,273],'M75 157L98 163L110 202Q111 214 95 212Z','M94 207Q102 195 111 205L116 274L97 278L87 221Z','M89 273L118 267L144 282V300H91Z'],
 n45b:[[104,163,104,208,79,273],'M90 173L115 155L115 206Q110 220 96 210Z','M97 208Q103 197 116 205L87 277L68 274L86 230Z','M63 268L86 274L115 289V300H51Z']
};
function pass(g,src,tag,n,src0){
 const info=chart[tag],key=info.keys[n],rear=tag==='aB'||tag==='n45b',diagonal=tag.length>2;
 const [[hx,hy,kx,ky,ax,ay],quad,shin,shoe]=parts[tag];
 const leg=i=>{
  let [u,v,x,y]=key.slice(i*4),X=info.hip[i],Y=tag==="n45b"?166:159;
  let short=rear&&length(x-u,y-v)<17;
  let rot=diagonal?(y>265?0:Math.max(.35,Math.min(1.25,(u-x)*.032+.4))):0;
  if(short&&tag==="n45b")y=v;
  if(!short)bone(g,src0,shin,kx,ky,ax,ay,u,v,x,y);
  if(!short)pivot(g,src0,shoe,ax,ay,x,y,rot,short?.87:1);
  bone(g,src0,quad,hx,hy,kx,ky,X,Y-(diagonal?4:6),u,v);
  if(rear&&short)cutHeel(g,src0,tag,x,y);
 };
 const near=tag==='n45f'?0:tag==='n45b'?0:(n<2||n>5?0:1);
 leg(1-near);leg(near);
 let torso=src;
 if(tag==='aF'&&(n===1||n===5)){
  torso=canvas(src.width);
  const ctx=torso.getContext('2d');
  if(n===1){
   cut(ctx,src,'M0 0H109V138H30L37 95L33 74L18 54H0Z');
   pivot(ctx,src,'M3 61L30 55L36 72L25 107L25 155H0Z',31,67,31,67,-.20);
  }else{
   cut(ctx,src,'M0 0H109V58L85 58L78 78L81 112L79 138H0Z');
   pivot(ctx,src,'M83 55L108 56L109 150L85 145L79 82Z',84,68,84,68,.21);
  }
  src=torso;
 }
 const y=135;
 const hands={
  aF:'M0 132H26V154H0ZM85 129H109V151H85Z',
  aB:'M0 131H22V151H0ZM79 129H103V146H79Z',
  n45f:'M0 130H61V164H0ZM127 129H157V153H127Z',
  n45b:'M0 125H67V157H0ZM136 130H170V161H136Z'
 };
 if(tag!=='n45f'||n<4)cut(g,src,hands[tag]);
 else if(n!==6)cut(g,src,'M129 129H157V150H129Z');
 if(tag==='n45f'&&n>=4){
  cut(g,src,'M0 0H165V135H91L74 129L64 127H0Z')
 }else cut(g,src,'M0 0H220V'+y+'H0Z');
 const hem={aF:'M29 134H87V155L58 166L44 158H28Z',aB:'M24 133H78L81 158Q56 175 20 160Z',n45f:'M70 128H119L123 163L98 168L84 157L66 164Z',n45b:'M68 134H117L120 162Q93 177 68 168Z'};
 cut(g,src0,hem[tag]);
 if(tag==='aF'&&n===1)cut(g,src,'M18 124H42V152H17Z');
 if(tag==='aF'&&n===5)cut(g,src,'M70 119H90V151H71Z');
}
function cutHeel(g,c,tag,x,y){
 if(tag==='aB')pivot(g,c,'M50 240L57 235H71L82 253L73 273H52Z',64,237,x,y,0);
 else pivot(g,c,'M32 197L59 176L74 189L70 220L56 239L36 237Z',63,195,x,y,0,.93)
}
function cel(tag,n,odd,src,zero,kit=false,shorts=zero){
 if(!has(tag)||(!odd&&tag!=='aS'))return src;
 const c=canvas(src.width),g=c.getContext('2d');
 if(tag==='aS')side(g,zero,n*2+Number(odd),kit?src:null,shorts);
 else pass(g,src,tag,n,zero);
 return c
}
function rise(phase,look){
 const t=phase*2-Math.floor(phase*2);
 if(t<=.48)return 0;
 const u=(t-.48)/.52;
 return .054*4*u*(1-u)*(look?.step===2?1.23:look?.step===1?.74:1)
}
window.TasukiStride={rise,cel,has,lower,arm,cut,pivot,bone,side};
})();
