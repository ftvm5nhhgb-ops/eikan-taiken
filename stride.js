// Five full-body views, sixteen finished frames per stride.
// The normal eight drawings remain available while the atlas is loading.
(()=>{
 const sheet=new Image(),cels=new Map();
 const rows=['aF','n45f','aS','n45b','aB'];
 const has=tag=>rows.includes(tag)&&!!sheet.naturalWidth;
 function frame(tag,n,source){
  if(!has(tag))return source;
  const key=tag+':'+(n&15);
  if(!cels.has(key)){
   const c=document.createElement('canvas');
   c.width=source.width;c.height=300;
   c.getContext('2d').drawImage(sheet,(n&15)*224,rows.indexOf(tag)*300,c.width,300,0,0,c.width,300);
   cels.set(key,c)
  }
  return cels.get(key)
 }
 sheet.onload=()=>window.dispatchEvent(new Event('tasuki-sheet'));
 sheet.src=new URL('stride-whole.webp?v=1',document.currentScript?.src||document.baseURI).href;
function rise(phase,look){
 const t=phase*2-Math.floor(phase*2);
 if(t<=.48)return 0;
 const u=(t-.48)/.52;
 return .054*4*u*(1-u)*(look?.step===2?1.23:look?.step===1?.74:1)
}
window.TasukiStride={rise,frame,has};})();
