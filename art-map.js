// One local preference for the game, replay and pose viewer. No season data is read or changed.
(()=>{
 'use strict';
 const key='tasuki.art.v1', root=document.documentElement;
 const base=new URL('./',document.currentScript.src||document.baseURI);
 const url=name=>window.__ART_PACK?.[name]||new URL('art/real/'+name+'.webp',base).href;
 const cards='morning cross interval distance speed hill pace track camp race ekiden meeting gym care meal off onsen'.split(' ');
 const faces='abcdefghij'.split('');
 let mode='real', crowdOriginal, crowdReal, waiting=false;
 try{if(localStorage.getItem(key)==='previous')mode='previous'}catch{}
 const style=document.createElement('style');
 document.head.appendChild(style);
 const rules=[];
 function map(sel,id){rules.push(sel.split(',').map(s=>'html[data-art="real"] '+s).join(',')+'{background-image:url("'+url(id)+'")!important}')}
 for(const name of cards)map('.cd-art-'+name+',body.ek-on .nda-c .bpa-bg.cd-art-'+name,name);
 for(const a of faces)map('.portrait-cell.atlas-'+a,'atlas-'+a);
 // Keep the original portrait pools and expression rows when changing artwork.
 for(const [id,column] of [[7,1],[13,0]]){
  const sel='[data-portrait-style="'+id+'"] .portrait-cell';
  map(sel,'atlas-g');
  rules.push('html[data-art="real"] '+sel+'{background-position-x:'+column*100/3+'%!important}')
 }
 map('.portrait.cp.cp-grid','coach');map('.portrait.cp.cp-solo','solo');
 map('.ek-hd-office,.topbar>.ek-tbart,.ek-bpf','office');
 map('.ek-hd-players,.ek-bph','players');map('.ek-hd-scout','scout');
 map('#app .ds-mgr .run-staff,#t04t .f .run-staff','staff');
 style.textContent=rules.join('\n')+`
 .tas-art-choice{display:flex;align-items:center;gap:12px;margin:12px 0;padding:10px 12px;border:1px solid #8291a665;border-radius:12px;font:600 14px/1.45 system-ui;color:inherit}
 .tas-art-choice select{margin-left:auto;background:#192d43;color:#fff;border:1px solid #637e9c;border-radius:8px;font:inherit;min-height:44px;padding:6px 12px;max-width:67%}
 body.t21-home.t21-arch main.ds-ready>.ds-desk,#t12-home[hidden]{display:none!important}
 #app .ds-desk .ds-tools{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;margin-top:10px}
 #app .ds-desk .ds-tools button:not([hidden]){min-height:44px;font-size:14px;font-weight:700;text-align:center;color:var(--gold);border:1px solid var(--line);border-radius:12px;padding:4px 8px}
 #app .ds-desk .ds-tools button[hidden]{display:none!important}

 /* The report header is a body pseudo-element, independent of the modal. */
 body.app-rep:has(.tv-overlay)::after{display:none!important;content:none!important}
 body:has(.tv-overlay) :is(.rep-curtain,.hm-ov:has(.sr-sum)):not(:has(.tv-overlay)){visibility:hidden!important;pointer-events:none!important}

 /* Keep the recovery choices and the group settings in separate rows. */
 body.ek-on #app .ek-pp.ek-v2 .nda-g .ek-tr.is-recovery{grid-column:1/-1;min-width:0;height:auto!important;flex-wrap:wrap!important;row-gap:4px!important}
 body.ek-on #app .ek-pp.ek-v2 .nda-g .ek-tr.is-recovery>.ek-tra{display:grid!important;grid-template-columns:max-content repeat(3,minmax(0,1fr));align-items:stretch;gap:4px;min-width:0;min-height:44px!important;height:auto!important;flex:0 0 100%!important}
 body.ek-on #app .ek-pp.ek-v2 .ek-tr.is-recovery .ek-trl{align-self:center}
 body.ek-on #app .ek-pp.ek-v2 .ek-tr.is-recovery .ek-trb{display:block;min-width:0;width:100%;height:auto!important;min-height:44px!important;white-space:normal;line-height:1.2;padding:3px 1px!important}
 body.ek-on #app .ek-pp.ek-v2 .ek-tr.is-recovery .ek-trb small{display:block;position:static;white-space:normal;line-height:1.25;margin:1px 0 0;font-size:10px}
 body.ek-on #app .ek-pp.ek-v2 .ek-tr.is-recovery .ek-q{min-width:0;flex:1 1 100%;height:auto!important;flex-wrap:wrap!important;white-space:normal!important;gap:4px}
 body.ek-on #app .ek-pp.ek-v2 .ek-tr.is-recovery .ek-q>:is(b,.ek-pt,button){min-width:0;max-width:100%;white-space:normal!important;overflow-wrap:anywhere;flex:0 1 auto}
 .mk-line.mn-steps2.recovery{grid-template-columns:minmax(0,1fr)!important}
 .mk-line.mn-steps2.recovery>:is(.mk-step,.mn-recovery-type){grid-column:1/-1;min-width:0}
 .mn-plan-inputs:has(>.mn-recovery-type){display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:6px!important}
 .mn-plan-inputs>.mn-recovery-type{grid-column:1/-1!important;width:100%;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
 .mn-plan-inputs>.mn-recovery-type button{min-width:0;white-space:nowrap;min-height:42px!important}
 .mn-plan-inputs:has(>.mn-recovery-type)>label{width:100%;max-width:none!important;grid-column:1/-1}
 html[data-art="real"] .key-title-art{object-position:53% 50%}
 `;
 function refreshCrowd(){
  const list=window.TV3D_DATA?.CROWD;if(!list)return;
  if(!crowdOriginal)crowdOriginal=list.slice();
  if(mode==='real'&&!crowdReal&&!waiting){
   waiting=true;const s=document.createElement('script');s.src=new URL('art/real/crowd.js',base).href;
   s.onerror=()=>{waiting=false};document.head.appendChild(s)
  }
  for(const id in crowdReal||{})list[id]=mode==='real'?crowdReal[id]:crowdOriginal[id]
 }
 const oldManager={};
 function apply(){
  root.dataset.art=mode;
  for(const el of document.querySelectorAll('[data-art-style]'))el.value=mode;
  for(const el of document.querySelectorAll('.key-title-art'))el.src=choose('title','art/previous/title.webp');
  for(const name of ['illust_f','illust_m']){
   const m=window.TASUKI_ART?.[name];if(!m)continue;
   if(!oldManager[name])oldManager[name]=m.src;
   if(m.src===oldManager[name]||m.src===url(name))m.src=choose(name,oldManager[name])
  }
  refreshCrowd()
 }
 function choose(name,fallback){return mode==='real'?url(name):fallback}
 function set(v){
  if(!['real','previous'].includes(v)||v===mode)return;
  mode=v;try{localStorage.setItem(key,v)}catch{}
  apply();window.dispatchEvent(new Event('tasuki-art'))
 }
 function html(){return '<label class="tas-art-choice">絵柄<select aria-label="絵柄" data-art-style><option value="real" '+(mode==='real'?'selected':'')+'>リアル</option><option value="previous" '+(mode==='previous'?'selected':'')+'>前の絵</option></select></label>'}
 window.TasukiArt={get real(){return mode==='real'},url,choose,set,html,crowd(data){crowdReal=data;refreshCrowd()}};
 root.dataset.art=mode;
 document.addEventListener('change',e=>{if(e.target.matches('[data-art-style]'))set(e.target.value)},true);
 document.addEventListener('DOMContentLoaded',apply,{once:true})
})();
