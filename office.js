/* 栄冠への襷　監督室。既存の画面遷移・選手カルテを使い、セーブには書き込まない。 */
(() => {
  'use strict';
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'office.css?v=sports13';
  document.head.append(css);

  const DAY = 86400000;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
  const n = value => Math.round(Number(value) || 0);
  const name = a => a.name.replace(/\s+/g, ' ');
  const md = date => (date.getUTCMonth()+1)+'月'+date.getUTCDate()+'日';
  const clock = value => {
    if (!(value > 0 && Number.isFinite(value))) return '未計測';
    const s = Math.round(value * 100);
    return Math.floor(s / 6000)+':'+(s / 100 % 60).toFixed(2).padStart(5,'0');
  };
  const icons = {
    training:'M5 20l3-7 5-2m-4-4 5-2 3 5 4 1m-9-2-1 6 5 1 1 5M16 3a1.5 1.5 0 1 0 0-.01',
    team:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0M5 5a4 4 0 0 0 0 7m-4 7a6 6 0 0 1 3-4m15-10a4 4 0 0 1 0 7m4 7a6 6 0 0 0-3-4',
    todo:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4',
    history:'M7 4h10v6a5 5 0 0 1-10 0ZM7 6H3v1q0 5 5 5m9-6h4v1q0 5-5 5m-4 3v5m-5 1h10',
    scout:'M10 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 6 6',
    arrow:'M4 12h15m-6-6 6 6-6 6'
  };
  const icon = key => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>';
  const quick = (key,label) => '<button type="button" data-desk="'+key+'">'+icon(key)+label+'</button>';

  function message({due, injured, returning, tired, next, left, fresh, month, daily}) {
    if (due) return '監督、先に「'+due+'」の確認をお願いします。';
    if (injured.length) return name(injured[0])+(injured.length>1?'ほか'+(injured.length-1)+'人が':'が')+'故障中です。練習前に状態を確認しましょう。';
    if (returning.length) return name(returning[0])+'が復帰に向けて調整中です。班の負荷を確認しましょう。';
    if (tired.length) return '疲労が高い選手が'+tired.length+'人います。特に'+name(tired[0])+'のメニューを見直しませんか。';
    if (next && left<=7) return (next.short||next.name)+(left===0?'は今日です。':'まであと'+left+'日。')+'出場候補の調子を確認しましょう。';
    if (month===4 && fresh.length) return '新入生は'+fresh.length+'人です。まずは一人ひとりの得意な距離を見てみましょう。';
    return (daily?'今日':'今週')+'は故障者なしです。'+(next ? (next.short||next.name)+'に向けて、練習の強さを決めましょう。':'次の目標に合わせて、練習を組みましょう。');
  }

  function managerFace(manager, mood='smile') {
    if (!manager) return '';
    const portrait = window.Portrait;
    const key = manager.art || portrait?.managerKey?.(manager);
    const gender = key==='illust_m' ? 'm' : key==='illust_f' ? 'f' : portrait?.gender?.(manager.name);
    if(key!=='svg' && !window.TASUKI_CUSTOM?.[manager.id] && !window.MANAGER_IMAGES?.[gender] &&
       (mood==='happy'||mood==='worried'||mood==='serious') && (gender==='f'||gender==='m'))
      return '<span class="run-staff '+gender+(mood==='happy'?' up':'')+'"></span>';
    const art = window.TASUKI_ART?.[key];
    const src = window.TASUKI_CUSTOM?.[manager.id] || window.MANAGER_IMAGES?.[gender] || art?.src;
    if (key!=='svg' && typeof src==='string' && /^data:image\//i.test(src))
      return '<img src="'+esc(src)+'" alt="">';
    return portrait?.svg?.(manager.id,{kind:'manager',label:esc(manager.name),mood}) || '';
  }

  function runners(team, state, risks, fresh, month) {
    const all = team.athletes;
    const pinned = (state.ui?.favoriteAthletes||[]).map(id=>all.find(a=>a.id===id)).filter(Boolean);
    const fastest = list=>list.slice().sort((a,b)=>(a.pb5||Infinity)-(b.pb5||Infinity));
    const pool = [...risks,...pinned,...(month===4?fastest(fresh):[]),...fastest(all)];
    const pick = [...new Set(pool)].slice(0,3);
    if (!pick.length) return '';
    const cards = pick.map(a=>{
      const hurt = risks.includes(a);
      const pic = window.Portrait?.svg?.(a.id,{kind:'athlete',color:team.color,mark:esc(team.short),
        mood:hurt?'tired':'neutral',label:esc(a.name)}) || '';
      const stat = a.injury?'故障中':a.returnDays?'復帰調整':hurt?'疲労 '+n(a.fatigue):clock(a.pb5);
      return '<button type="button" data-player="'+esc(a.id)+'"><span class="ds-face">'+pic+'</span>'+
        '<span class="ds-ath"><small>'+(pinned.includes(a)?'★ ':'')+esc(a.grade)+'年</small><b>'+esc(name(a))+'</b>'+
        '<span class="'+(hurt?'ds-warn':'')+'">'+stat+'</span></span></button>';
    }).join('');
    return '<div class="ds-label"><strong>注目選手</strong><small>5000m 自己ベスト・体調</small></div><div class="ds-runners">'+cards+'</div>';
  }

  function mount(main, wrap, state, team) {
    const hero = main.querySelector(':scope > .ek-v-race');
    if (!hero || !team?.athletes || !state || main.querySelector(':scope > .ds-desk')) return;
    const today = new Date(state.date);
    const month = today.getUTCMonth()+1;
    const season = Math.floor(month%12 / 3);
    const year = today.getUTCFullYear()-(month<4 ? 1:0);
    const daily = state.tempo==='daily';
    const members = team.athletes;
    const manager = team.managers?.find(m=>m.id===team.representative) || team.managers?.[0];
    const injured = members.filter(a=>a.injury);
    const returning = members.filter(a=>!a.injury && a.returnDays);
    const tired = members.filter(a=>!a.injury && !a.returnDays && a.fatigue>55).sort((a,b)=>b.fatigue-a.fatigue);
    const risks = [...injured,...returning,...tired];
    const fresh = members.filter(a=>a.grade===1);
    const due = wrap.querySelector('.k5-tl .now .k5-tx b')?.textContent;
    const next = (state.events||[]).filter(e=>e.status==='scheduled' && !e.cancelled && e.date>=state.date && (window.__ekHooks?.eligible?.(e) ?? true))
      .sort((a,b)=>a.date-b.date)[0];
    const left = next ? Math.ceil((next.date-state.date)/DAY) : 0;
    const report = message({due,injured,returning,tired,next,left,fresh,month,daily});
    const goal = hero.querySelector('.ek-hero-t em')?.textContent || '';
    const hour=new Date().getHours();
    const light=hour<5||hour>=19?'night':hour<8?'dawn':hour>=16?'sunset':'day';
    const mood=injured.length||tired.length?'worried':next&&left<4?'serious':team.morale>=80?'happy':'smile';
    const honors=[['izumo','出雲路'],['alljapan','伊勢路'],['hakone','箱根路'],['triple','三冠']]
      .filter(([k])=>team.wins?.[k]>0).map(([k,label])=>'<span>'+label+' '+n(team.wins[k])+'回</span>').join('');
    const box = document.createElement('section');
    box.dataset.light=light;
    box.dataset.mood=mood;
    box.className = 'ds-desk';
    box.setAttribute('aria-label','監督室');
    box.style.setProperty('--school',/^#[\da-f]{6}$/i.test(team.color)?team.color:'#e9c46a');
    const uni = wrap.querySelector('.uc-mine > svg');
    const summary = [
      ['部員',members.length+'人'],['士気',n(team.morale)],['平均疲労',members.length?n(members.reduce((sum,a)=>sum+(+a.fatigue||0),0)/members.length):'—'],
      ['要ケア',risks.length+'人']
    ];
    box.innerHTML = `
      <div class="ds-scene">
        <div class="ds-campus ds-s${season}" aria-hidden="true"></div>
        <div class="ds-kicker">監督室 <span>${year}年度 ・ ${'冬春夏秋'[season]}</span></div>
        <div class="ds-uni"><div><small>監督${Math.max(1,year-(state.startYear||year)+1)}年目</small>
          <h1>${esc(team.name)}</h1></div></div>
      </div>
      ${honors?'<button class="ds-honors" data-desk="history" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 2h14v2h4q0 9-7 9l-3 3v3h5v3H6v-3h5v-3l-3-3Q1 13 1 4h4zm0 4H3q0 4 4 5zm14 0-2 5q4-1 4-5"/></svg>'+honors+icon('arrow')+'</button>':''}
      <div class="ds-slip">
        <div class="ds-mgr" aria-hidden="true">${managerFace(manager,mood)}</div>
        <div><div class="ds-line"><b>${manager?'主務　'+esc(manager.name):'チーム報告'}</b><time>${md(today)}</time></div>
        <p>${esc(report)}</p></div>
      </div>
      <button type="button" class="ds-stats" data-desk="team"
        aria-label="${summary.map(pair=>pair.join(' ')).join('、')}。選手一覧を開く">
        ${summary.map(([label,value],i)=>'<span><small>'+label+'</small><b class="'+(i===3&&risks.length?'ds-warn':'')+'">'+value+'</b></span>').join('')}
        ${icon('arrow')}
      </button>
      <button type="button" class="ds-action" data-desk="${due?'todo':'training'}">${icon(due?'todo':'training')}
        <b>${due?'本日の手続きを確認':daily?'今日の練習を確認':'今週の練習を選ぶ'}</b>${icon('arrow')}
      </button>
      <div class="ds-nav">${quick('team','選手')}${quick('scout','スカウト')}${quick('todo','予定')}${quick('history','歴史館')}</div>
      ${next||goal?`<button type="button" class="ds-next${next&&left<=7?' soon':''}" data-desk="calendar">
        <span>${next?md(new Date(next.date)):'目標'}</span>
        <b>${esc(next?(next.short||next.name):goal)}</b>
        <strong>${next?(left?'あと'+left+'日':'本日'):''}</strong>${icon('arrow')}</button>`:''}
      ${goal&&next?'<div class="ds-target">'+esc(goal)+'</div>':''}
      ${runners(team,state,risks,fresh,month)}`;
    if (uni) {
      const kit = uni.cloneNode(true);
      // The school profile keeps its own SVG clip paths and identifiers.
      kit.querySelectorAll('[id]').forEach(el=>{
        const old = el.id;
        el.id = 'desk-'+old;
        kit.querySelectorAll('[clip-path]').forEach(item=>{
          if (item.getAttribute('clip-path')==='url(#'+old+')')
            item.setAttribute('clip-path','url(#'+el.id+')');
        });
      });
      kit.setAttribute('aria-hidden','true');
      box.querySelector('.ds-uni').prepend(kit);
    }
    box.addEventListener('click',e=>{
      const action = e.target.closest('[data-desk]')?.dataset.desk;
      if (!action) return;
      const dest = {todo:'.k5-todo',history:'.hx-hub',calendar:':scope > .panel'}[action];
      if (dest) {
        if (document.body.classList.contains('t21-home')) {
          document.body.classList.add('t21-arch');
          window.__t21_sync?.();
        }
        const to = main.querySelector(dest) || wrap;
        to.setAttribute('tabindex','-1');
        to.focus({preventScroll:true});
        to.scrollIntoView({block:'start'});
      } else {
        const button = document.querySelector('.mobile-nav .cd-'+action);
        if (button) button.click();
        else window.__bpwNav?.(action);
      }
    });
    const museum=main.querySelector('.hx-hub');
    if(museum && Array.isArray(state.history)){
      const results=[];
      for(const race of state.history){
        if(!race || race.parent || !['izumo','alljapan','hakone'].includes(race.kind))continue;
        const finish=race.teams?.find(t=>t.id===state.playerId);
        if(!finish || finish.dnf || ![1,2,3].includes(finish.rank))continue;
        const label=race.name||({izumo:'出雲路',alljapan:'伊勢路',hakone:'箱根路'})[race.kind];
        const date=new Date(race.date);
        const stamp=Number.isFinite(+date)?date.getUTCFullYear()+'年'+md(date):'';
        results.push('<li><small>'+esc(stamp)+'</small><b>'+esc(label)+'</b><strong>'+['','優勝','準優勝','第3位'][finish.rank]+'</strong><span>'+esc(team.name)+'</span></li>');
      }
      if(results.length){
        const gallery=document.createElement('section');
        gallery.className='run-gallery';
        gallery.innerHTML='<b>三大駅伝の賞状</b><ul>'+results.join('')+'</ul>';
        museum.querySelector('.hx-hub-t')?.after(gallery);
      }
    }
    hero.before(box);
    main.classList.add('ds-ready');
  }

  // The original app replaces main on navigation, then inserts the agenda.
  function update() {
    const wrap = document.querySelector('body.ek-on main.main > .k5-wrap');
    if (!wrap || wrap.parentElement.querySelector(':scope > .ds-desk')) return;
    try {
      mount(wrap.parentElement,wrap,window.__bpwState?.(),window.__repHooks?.own());
    } catch (err) {
      console.warn('監督室を標準表示に戻しました',err);
    }
  }
    // The event renderer owns the dialogue and choices. Only extend its artwork.
  function season(){
    const date=window.__bpwState?.()?.date;
    return date==null?1:Math.floor((new Date(date).getUTCMonth()+1)%12/3);
  }
  function scene(card){
    if(card.dataset.venue)return;
    const story=card.querySelector('.ev2-st'),face=story?.querySelector('.ev2-f');
    if(!face)return;
    const text=story.textContent+card.querySelector('.ev2-k').textContent;
    const venue=/監督室|職員室/.test(text)?'office':/寮|門限|部屋|食堂|同室|消灯|夜更かし/.test(text)?'dorm':
      /練習|トラック|グラウンド|競技場|合宿|走り|記録会|試合|レース/.test(text)||card.matches('.c-nds,.c-rival')?'field':'office';
    card.dataset.venue=venue;
    const wall=document.createElement('div');
    wall.className='run-wall run-s'+season();
    wall.setAttribute('aria-hidden','true');
    story.prepend(wall);
    const cell=face.querySelector('.portrait-cell');
    if(cell)drawRunner(face,cell);
    for(const hint of card.querySelectorAll('.ev2-ch i')){
      if(hint.textContent==='雰囲気↑')hint.textContent='士気↑';
    }
    for(const line of card.querySelectorAll('.ev2-res li')){
      const m=line.textContent.match(/^チームの(?:士気|雰囲気)\s*(\d+)\s*→\s*(\d+)$/);
      if(!m)continue;
      const [,from,to]=m;
      const gain=+to-+from;
      line.textContent='チームの士気　'+from+' → '+to;
      line.classList.add('run-morale');
      const label=document.createElement('b');
      label.textContent=(gain>0?'+':'')+gain;
      const meter=document.createElement('span');
      meter.style.setProperty('--start',from+'%');meter.style.setProperty('--finish',to+'%');
      if(gain<0)line.classList.add('negative');
      line.append(label,meter);
    }
  }
  // Draw the current expression from the game's 4 x 4 portrait sheet.
  // Keep the normal portrait visible when custom art or the canvas is unavailable.
  function drawRunner(face,cell){
    const url=getComputedStyle(cell).backgroundImage.match(/^url\("?(data:image\/[^"]+?)"?\)$/)?.[1];
    if(!url)return;
    const img=new Image();
    img.onload=()=>{
      if(!face.isConnected)return;
      const size=224,side=img.width/4,h=img.height/4;
      const x=Math.round(parseFloat(cell.style.backgroundPositionX)*.03);
      const y=Math.round(parseFloat(cell.style.backgroundPositionY)*.03);
      if(!Number.isInteger(x)||!Number.isInteger(y))return;
      const sprite=document.createElement('canvas');
      sprite.width=sprite.height=size;
      const ctx=sprite.getContext('2d');
      if(!ctx)return;
      ctx.drawImage(img,x*side+2,y*h+2,side-4,h-4,0,0,size,size);
      const px=ctx.getImageData(0,0,size,size),d=px.data;
      // Preserve the artist's entire portrait, including the original neck,
      // collarbones, shoulder contour and singlet. Remove only the sage backing.
      const kit=getComputedStyle(cell).getPropertyValue('--kit-color').trim();
      const trim=/^#[0-9a-f]{6}$/i.test(kit)?[1,3,5].map(i=>parseInt(kit.slice(i,i+2),16)):[39,70,88];
      for(let row=0;row<size;row++){
        for(let col=0;col<size;col++){
          const k=(row*size+col)*4,r=d[k],g=d[k+1],b=d[k+2];
          const sage=Math.hypot(r-187,g-201,b-174);
          if(sage<49&&g>=r-2&&g>=b+6){
            d[k+3]=Math.max(0,Math.min(255,(sage-31)*14));continue;
          }
          if(row>size*.77 && g>r+13 && g>b-5 && g<142 && r<125){
            const light=Math.min(1.35,(r+g+b)/167);
            for(let j=0;j<3;j++)d[k+j]=(trim[j]*light*.67+d[k+j]*.33);
          }
        }
      }
      ctx.putImageData(px,0,0);
      const bust=document.createElement('span');bust.className='run-bust';
      bust.setAttribute('aria-hidden','true');
      bust.append(sprite);
      face.append(bust);face.classList.add('run-cut');
    };
    img.src=url;
  }

  function recap(sum){
    const group=sum.querySelector('.t22-gain');
    const heading=group?.querySelector('.t22-gh');
    if(heading&&!heading.dataset.scoped&&group.querySelector('.t22-fl')){
      heading.dataset.scoped='1';
      const cells=group.querySelectorAll('.t22-f');
      heading.querySelector('b').textContent='A班の練習成果';
      const label=heading.querySelector('span');
      label.textContent=label.textContent.replace('伸びた人 ','成長 ')+' / '+cells.length+'人';
      group.querySelector('.t22-gt small').textContent='表示中の合計';
      const grid=group.querySelector('.t22-fl');
      if(grid){
        const more=document.createElement('details');more.className='run-more';
        more.innerHTML='<summary>選手別の伸び</summary>';
        grid.before(more);more.append(grid);
      }
    }
    const first=sum.querySelector('.gb-r');
    let team=sum.querySelector('.qu-growth');
    const entries=sum.closest('.hm-ov')?._G?.rows;
    if(!team&&entries?.length&&!sum.classList.contains('race')){
      team=document.createElement('p');team.className='qu-growth';
      team.textContent=entries.length+'人が成長';
      sum.querySelector('.sr-h').after(team);
    }
    if(team&&!team.dataset.scope){
      team.dataset.scope='team';
      team.textContent='チーム全体　'+team.textContent.split('／')[0].trim();
    }
    if(first&&!sum.querySelector('.run-star')){
      const block=document.createElement('section');block.className='run-star';
      const rank=first.querySelector('.gb-tag.up');
      const player=first.querySelector('.gb-t b');
      const amount=first.querySelector('.gb-bar em'),skill=first.querySelector('.gb-t small');
      const pic=first.querySelector('.gb-f');
      if(player&&pic&&amount){
        const portrait=pic.cloneNode(true);
        portrait.className='run-photo';portrait.setAttribute('aria-hidden','true');
        block.innerHTML='<div><small>今週の注目選手</small><strong></strong><span></span></div><div class="run-delta"><b></b><em></em></div>';
        block.prepend(portrait);
        block.querySelector('strong').textContent=player.textContent;
        block.querySelector('div span').textContent=skill?.textContent||'';
        block.querySelector('.run-delta b').textContent=amount.textContent;
        block.querySelector('.run-delta em').textContent=rank?.textContent||first.querySelector('.gb-tag')?.textContent||'';
        if(rank)block.classList.add('promoted');
        sum.querySelector('.sr-h').after(block);
      }
    }
    const review=sum.querySelector('.ct-review');
    if(review&&!review.dataset.compact){
      review.dataset.compact='1';
      const note=review.querySelector('.ct-next');
      if(note?.textContent.startsWith('主力の伸び'))review.querySelector('details')?.append(note);
    }
    if(!sum.classList.contains('race') && !sum.querySelector('.run-deep')){
      const extra=Array.from(sum.querySelectorAll(':scope > .tb,:scope > .gb'));
      if(extra.length){
        const more=document.createElement('details');more.className='run-deep run-more';
        more.innerHTML='<summary>チームの力・成長の詳細</summary>';
        extra[0].before(more);more.append(...extra);
      }
    }
  }
  function guide(){
    const panel=document.getElementById('t04t');
    if(!panel)return;
    const team=window.__bpwState?.() && window.__repHooks?.own?.();
    const manager=team?.managers?.find(m=>m.id===team.representative)||team?.managers?.[0];
    if(!manager)return;
    for(const b of panel.querySelectorAll('.t4-bub .m>b,.t4-say b')){
      if(b.dataset.staff===manager.id||b.firstChild?.nodeType!==3)continue;
      b.dataset.staff=manager.id;
      b.firstChild.nodeValue='主務　'+manager.name;
      const f=b.closest('.t4-bub,.t4-say').querySelector('.f');
      if(f)f.innerHTML=managerFace(manager,document.querySelector('.ds-desk')?.dataset.mood||'smile');
    }
  }
  const upgrades='.ev2,.sr-sum,.t22-gain,.gb-r,.qu-growth,.ct-review,.t4-bub,.t4-say,.ds-desk';
  const decorate=()=>{
    document.querySelectorAll('.arc-card.ev2:not([data-venue])').forEach(scene);
    document.querySelectorAll('.hm-ov .sr-sum').forEach(recap);
    guide();
  };
  new MutationObserver(batch=>{
    for(const change of batch)for(const node of change.addedNodes){
      if(node.nodeType===1&&(node.matches(upgrades)||(node.firstElementChild&&node.querySelector(upgrades)))){
        decorate();return;
      }
    }
  }).observe(document.body,{childList:true,subtree:true});
  decorate();

  const root = document.getElementById('app');
  if (root) {
    const observer = new MutationObserver(changes=>{
      if (changes.some(change=>Array.from(change.addedNodes).some(node=>
        node.nodeType===1 && (node.matches('.k5-wrap,.ek-v-race,main.main'))))) update();
    });
    observer.observe(root,{childList:true,subtree:true});
    update();
  }
})();
/* Keep the original cards, intensity controls and advance handler as the only
   controls that change the simulation. Read their labels after each redraw. */
(() => {
  'use strict';
  const root = document.getElementById('app');
  if (!root) return;
  let full = false;
  const text = (el,q) => el.querySelector(q)?.textContent.trim() || '';
  const el = (tag,cls,label) => {
    const node=document.createElement(tag);
    node.className=cls;
    node.textContent=label;
    return node;
  };
  function row(index,title,note) {
    const block=el('div','way-row','');
    block.append(el('b','way-num',index),el('strong','',title));
    if(note) block.append(el('span','',note));
    return block;
  }
  // The engine supplies the same rounded gains as the selected-card summary.
  // No simulated clicks or second training formula are used to get these values.
  function attachComparison(pp,grid){
    const forecasts=window.__ekHooks?.cardForecasts?.();
    if(!forecasts)return;
    const choices=Array.from(grid.querySelectorAll('.nda-c[data-nda]')).map(card=>({
      card,name:text(card,':scope>b'),f:forecasts[card.dataset.nda]
    })).filter(({f})=>f);
    if(!choices.length)return;
    const colors={ok:'#75e1bb',mid:'#ffcd70',bad:'#ff9087',empty:'#bbc9de'};
    const completion=f=>f.completion==null?'—':f.completion+'%';
    const risk=f=>!f.team?'—':f.risk===0&&f.anyRisk>0?'<1%':f.risk+'%';
    const fatigue=f=>f.team?f.before+'→'+f.after:'—';
    const values=f=>[
      ['達成率',completion(f),f.completion,f.completion==null?'empty':f.completion>=70?'ok':f.completion>=40?'mid':'bad'],
      ['疲労',fatigue(f),f.after,!f.team?'empty':f.after>=65?'bad':f.after>=40?'mid':'ok'],
      ['怪我',risk(f),f.anyRisk*100,!f.team?'empty':f.risk>=30?'bad':f.risk>=15?'mid':'ok']
    ];
    const gainMax=Math.max(1,...choices.flatMap(c=>c.f.growth.map(g=>Number(g.value)||0)));
    function gauge(parent,number,color){
      const track=el('span','fc-track','');
      const fill=el('i','','');
      fill.style.width=Math.min(100,Math.max(0,number||0))+'%';
      fill.style.background=color;
      if(number>0)fill.style.minWidth='2px';
      track.setAttribute('aria-hidden','true');
      track.append(fill);
      parent.append(track);
    }
    function gains(f){
      const body=el('span','fc-gains','');
      for(const gain of f.growth){
        const value=el('span','fc-gain','');
        const label=el('span','',gain.label);
        const num=el('b','',gain.value==null?'時々↑':'+'+gain.value);
        num.style.color=gain.color;
        value.append(label,num);
        if(gain.value!=null)gauge(value,100*Number(gain.value)/gainMax,gain.color);
        body.append(value);
      }
      if(!f.growth.length)body.append(el('span','fc-calm',f.fallback));
      return body;
    }
    for(const {card,f} of choices){
      const box=el('span','fc-metrics','');
      for(const [title,val,num,level] of values(f)){
        const item=el('span','fc-stat','');
        const number=el('b','',val);
        number.style.color=colors[level];
        item.append(el('small','',title),number);
        gauge(item,level==='empty'?0:num,colors[level]);
        box.append(item);
      }
      card.classList.add('fc-card');
      card.append(gains(f),box);
    }
    const compare=el('button','fc-open','予測を比較');
    compare.type='button';
    compare.setAttribute('aria-haspopup','dialog');
    compare.addEventListener('click',event=>{
      event.stopPropagation();
      const dialog=el('dialog','fc-dialog','');
      dialog.setAttribute('aria-label','練習の予測を比べる');
      const header=el('div','fc-head','');
      const close=el('button','fc-close','閉じる');
      close.type='button';
      close.addEventListener('click',()=>dialog.close());
      header.append(el('b','','練習の予測を比べる'),close);
      const level=choices.find(({f})=>f.intensity!=='回復')?.f.intensity;
      const note=el('p','fc-note',(level?'強さ「'+level+'」の予測。':'')+'行を押して練習を選べます。');
      const filters=el('div','fc-filters','');
      const rows=el('div','fc-rows','');
      const headings=el('div','fc-cols','');
      for(const label of ['練習と伸び','達成率','疲労','怪我'])headings.append(el('span','',label));
      const sortOptions=[['カード順',()=>0],['達成率が高い',f=>-(f.completion??-1)],['疲労が低い',f=>f.team?f.after:101],['怪我が少ない',f=>f.team?f.anyRisk:2]];
      function sorted(index){
        Array.from(filters.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
        const score=sortOptions[index][1];
        rows.replaceChildren();
        for(const {card,name,f} of [...choices].sort((a,b)=>score(a.f)-score(b.f))){
          const selected=card.classList.contains('on');
          const btn=el('button','fc-line','');
          btn.type='button';
          btn.setAttribute('aria-pressed',String(selected));
          const desc=el('span','fc-summary','');
          desc.append(el('b','',(selected?'✓ ':'')+name),gains(f));
          btn.append(desc);
          for(const [,val,num,tag] of values(f)){
            const item=el('span','fc-val',val);
            item.style.color=colors[tag];
            gauge(item,tag==='empty'?0:num,colors[tag]);
            btn.append(item);
          }
          btn.addEventListener('click',evt=>{
            evt.stopPropagation();
            dialog.close();
            if(card.isConnected&&!selected)card.click();
          });
          rows.append(btn);
        }
      }
      sortOptions.forEach(([title],i)=>{
        const b=el('button','',title);
        b.type='button';
        b.addEventListener('click',()=>sorted(i));
        filters.append(b);
      });
      sorted(0);
      const info=el('div','fc-info','');
      const current=choices.find(c=>c.card.classList.contains('on'))||choices[0];
      const f=current.f;
      info.append(el('b','','予測の見方'));
      for(const [term,detail] of [
        ['◎','現在の強さでの候補です。達成率70%未満や怪我の確率15%以上の練習には付きません。'],
        ['伸び','「＋」は能力の伸びの予測。棒は全カード共通で、最大が＋1を超えるときだけ目盛りを広げます。スピはスピード、持久は持久力、両方はその平均です。'],
        ['達成率','メニューをやり切る確率の平均。練習する選手がいないときは「—」です。'],
        ['疲労','対象選手の平均。矢印の左が現在、右が練習後の予測です。'],
        ['怪我','対象選手のうち、誰か1人以上が怪我をする確率です。'],
        ['棒の長さ','達成率・疲労・怪我は0〜100で表示。疲労は0〜39が安全、40〜64が注意、65以上が危険の目安です。怪我は短いほど低リスクです。']
      ]){
        const line=el('p','','');
        line.append(el('strong','',term),document.createTextNode(detail));
        info.append(line);
      }
      if(f.team){
        const growth=f.top&&f.growth.length?'スピードと持久力の伸びは主力'+f.top+'人の平均です。':'';
        info.append(el('small','','「'+current.name+'」の予測対象は、疲労・怪我が'+f.team+'人、達成率が'+f.count+'人です。'+growth));
      }
      dialog.append(header,note,filters,headings,rows,info);
      dialog.addEventListener('close',()=>dialog.remove(),{once:true});
      dialog.addEventListener('click',evt=>evt.stopPropagation());
      document.body.append(dialog);
      dialog.showModal();
    });
    pp.querySelector('.way-top')?.prepend(compare);
    pp.classList.add('fc-active');
    renderCoach(pp,choices);
  }
  const mean=(rows,fn)=>rows.reduce((v,a)=>v+fn(a),0)/rows.length;
  const points=v=>Number((v*10).toFixed(1));
  const signed=v=>(points(v)>0?'+':'')+points(v);
  const zone=x=>x>=65?'危険':x>=40?'注意':'安全';
  const riskText=f=>f.risk===0&&f.anyRisk>0?'1%未満':f.risk+'%';
  const trackPlan=new WeakMap();

  function memberSheet(f,lesson){
    const dialog=el('dialog','fc-dialog ct-sheet','');
    dialog.setAttribute('aria-label','主力の成長予測');
    const header=el('div','fc-head','');
    const close=el('button','fc-close','閉じる');
    close.type='button';
    close.onclick=()=>dialog.close();
    header.append(el('b','','主力の成長予測'),close);
    const athletes=[...f.members].sort((a,b)=>Number(b.grows)-Number(a.grows)||b.ds+b.dt-a.ds-a.dt);
    dialog.append(header,el('p','fc-note',lesson+'　伸びる見込み '+athletes.filter(a=>a.grows).length+' / '+athletes.length+'人'));
    const team=window.__repHooks?.own?.();
    for(const a of athletes){
      const item=el('section','ct-person','');
      const face=el('span','ct-face','');
      face.innerHTML=window.Portrait?.svg?.(a.id,{kind:'athlete',color:team?.color,mark:team?.short,mood:'neutral'})||'';
      const title=el('div','ct-name','');
      title.append(face,el('b','',a.name),el('small','',a.grows?'成長見込み':'維持見込み'));
      item.append(title);
      for(const [label,base,delta,color] of [['スピード',a.speed,a.ds,'#ff9988'],['持久力',a.stamina,a.dt,'#79deb5']]){
        const row=el('div','ct-point','');
        row.append(el('span','',label),el('b','',points(base)+' → '+points(base+delta)),el('strong','',signed(delta)));
        const bar=el('div','ct-meter','');
        const mark=el('i','','');
        // A ten-point window keeps fractions of one point visible.
        const lo=Math.max(0,Math.min(990,Math.floor(base*10)-3));
        mark.style.left=(base*10-lo)*10+'%';
        mark.style.width=Math.max(0,delta*100)+'%';
        mark.style.background=color;
        bar.style.setProperty('--from',mark.style.left);
        bar.append(mark);
        item.append(row,bar);
      }
      dialog.append(item);
    }
    dialog.append(el('p','ct-note','棒は現在値付近の10ポイントを拡大。灰色が現在、色の部分が伸びの予測です。数値は小数第1位で丸めています。'));
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    document.body.append(dialog);
    dialog.showModal();
  }

  function renderCoach(pp,choices){
    const current=choices.find(c=>c.card.classList.contains('on'));
    const cue=pp.querySelector('.way-cue');
    if(!current||!cue)return;
    const {card,f,name}=current;
    const best=choices.find(c=>c.card.querySelector('.ek-fit'));
    const plan=window.__ekHooks.coachData(card.dataset.nda);
    const focus=({speed:'スピード',stamina:'持久力',mental:'粘り',hill:'登坂力',downhill:'下り',tempo:'スピード持久力'})[plan.focus]||'走力';
    const goal=plan.phase==='peak'?'大会に向けて調整':plan.phase==='rest'||plan.phase==='rest2'?'疲労回復を優先':
      (plan.short>0?focus+' あと約'+plan.short+'で目標':focus+'を強化');
    const warning=f.over||f.after>=65||f.risk>=15||f.completion!=null&&f.completion<70;
    const standard=plan.standard;
    const same=standard&&f.growth.length&&JSON.stringify(standard.growth)===JSON.stringify(f.growth);
    const safer=standard&&standard.risk<=f.risk&&standard.after<=f.after&&standard.completion>=f.completion&&
      (standard.risk<f.risk||standard.after<f.after||standard.completion>f.completion);
    let why='',action=null,label='';
    if(!f.team)why='練習できる選手がいません。選手の状態を確認しましょう。';
    else if(safer&&(warning||same)){
      why=(same?'表示上の伸びは同じ。':'')+'標準にすると達成率 '+f.completion+'→'+standard.completion+'%、怪我 '+riskText(f)+'→'+riskText(standard)+'。';
      action=pp.querySelector('[data-ek-tier="normal"]');
      label='標準に戻す';
      if(standard.risk>=15||standard.completion<70||standard.after>=40)why+='標準でも負担に注意。';
    }else if(warning){
      why=(f.over?'強めが3週連続です。':f.after>=65?'練習後の疲労が危険域です。':f.risk>=15?'誰かが怪我をする確率は'+riskText(f)+'です。':'達成率は'+f.completion+'%です。')+
        (best?'負担を見直しましょう。':'強さを下げるか、休養を検討しましょう。');
    }else if(f.intensity==='回復'){
      why='平均疲労は'+f.before+'から'+f.after+'の見込み。'+(f.count?'調子を整えます。':'練習はお休みです。');
    }else if(best){
      const b=best.f;
      why=b.intensity==='回復'?'調整を優先し、疲労を'+b.after+'まで抑える見込みです。':
        '◎'+best.name+'なら'+b.growth.map(g=>g.label+(g.value==null?'時々↑':'＋'+g.value)).join('・')+'、達成率'+b.completion+'%、怪我'+riskText(b)+'。';
    }else why='強さを下げて、達成率と負担を比べましょう。';
    if(!action&&best&&best!==current){
      action=best.card;
      label='◎ '+best.name+'を選ぶ';
    }
    cue.replaceChildren();
    cue.classList.add('ct-cue');
    cue.classList.toggle('ct-alert',!!warning);
    const top=el('div','ct-top','');
    top.append(el('b','','コーチ'),el('strong','',goal));
    if(action&&!action.disabled){
      const choose=el('button','ct-pick',label);
      choose.type='button';
      choose.addEventListener('click',event=>{event.stopPropagation();action.click()});
      top.append(choose);
    }
    cue.append(top,el('span','',why));
    const row=pp.querySelector(':scope>.way-row');
    if(row&&f.team){
      const note=row.querySelector('span');
      if(note)note.remove();
      const z=el('span','ct-zone',!f.team?'疲労 —':f.risk>=15&&f.after<40?'怪我に注意':'疲労 '+zone(f.after));
      z.dataset.level=f.risk>=15&&f.after<40?'注意':zone(f.after);
      z.title='疲労の目安　安全 0〜39 ／ 注意 40〜64 ／ 危険 65以上。怪我は15%以上で注意';
      row.append(z);
      if(f.members.length){
        const open=el('button','ct-pick ct-people','主力の伸び ›');
        open.type='button';
        open.setAttribute('aria-haspopup','dialog');
        open.addEventListener('click',e=>{e.stopPropagation();memberSheet(f,name+'・'+f.intensity)});
        row.append(open);
      }
    }
    const submit=pp.querySelector('.nda-go');
    if(submit)trackPlan.set(submit,{f,name});
  }

  // Keep only the confirmed week's cohort in memory. No save format change.
  let pending=null;
  window.addEventListener('click',event=>{
    const go=event.target.closest?.('[data-nda-go]');
    if(!go||go.disabled)return;
    pending=null;
    const plan=trackPlan.get(go),state=window.__bpwState?.();
    if(!plan||!state||!plan.f.team||state.tempo==='daily'||window.__rlLocked?.())return;
    pending={...plan,day:state.date,team:state.playerId,state};
  },true);
  window.__ekReview=report=>{
    try{
      const s=window.__bpwState?.(),team=window.__repHooks?.own?.();
      if(!pending||!s||s!==pending.state||s.playerId!==pending.team||report.date!==s.date||
          s.date-pending.day!==7*86400000||!report.wk?.ok)return '';
      const {f,name}=pending;
      const byId=new Map(team.athletes.map(a=>[a.id,a]));
      if(!f.active.every(id=>byId.has(id))||!f.members.every(a=>byId.has(a.id)))return '';
      const box=el('section','ct-review','');
      const line=(a,b,c)=>{
        const row=el('div','ct-line');
        row.append(el('span','',a),el('span','',b),el('b','',c));
        if(box.children.length && !a.startsWith('怪我')){
          const values=[b,c].map(parseFloat);
          const cap=['達成率','平均疲労'].includes(a)?100:Math.max(4,...values.map(Math.abs));
          const scale=el('div','run-scale');
          scale.setAttribute('aria-hidden','true');
          for(const v of values){
            const bar=el('i',v<0?'negative':'');
            bar.style.width=Math.min(100,100*Math.abs(v)/cap)+'%';
            scale.append(bar);
          }
          row.append(scale);
        }
        box.append(row);
      };
      line(name+'・'+f.intensity,'予測','実績');
      if(f.members.length){
        for(const [label,prop,delta] of [['スピード','speed','ds'],['持久力','stamina','dt']]){
          line(label,signed(mean(f.members,a=>a[delta])),signed(mean(f.members,a=>byId.get(a.id)[prop]-a[prop])));
        }
      }
      const end=Math.round(mean(f.active,id=>byId.get(id).fatigue));
      line('平均疲労',f.after,end);
      const results=s.lastReport?.menuResults?.filter(r=>r.sessions>0&&f.active.includes(r.id));
      if(results?.length&&f.completion!=null){
        const actual=Math.round(100*mean(results,r=>r.completeSessions/r.sessions));
        line('達成率',f.completion+'%',actual+'%');
      }
      if(Array.isArray(report.wk.newInj)){
        line('怪我（確率／人数）',riskText(f),report.wk.newInj.filter(a=>f.active.includes(a.id)).length+'人');
      }
      const hurt=(report.wk.newInj||[]).filter(a=>f.active.includes(a.id));
      const peak=f.members.map(m=>({name:m.name,gain:byId.get(m.id).speed-m.speed+byId.get(m.id).stamina-m.stamina})).sort((a,b)=>b.gain-a.gain)[0];
      const note=hurt.length?'怪我が出ました。選手の状態を確認しましょう。':
        end>=40?'疲れが残っています。次週は調整も検討しましょう。':
        peak?.gain>.005?'主力の伸び　'+peak.name+'　2能力合計 '+signed(peak.gain):'次週に向けて、選手の調子を確認しましょう。';
      box.append(el('div','ct-next',note));
      const more=el('details','','');
      more.append(el('summary','','数字の見方'),el('small','','伸びは主力'+f.members.length+'人の平均。達成率は各選手の練習完遂率の平均。怪我は1人以上出る確率と実際の人数です。'));
      box.append(more);
      return box.outerHTML;
    }catch(e){console.warn('練習の振り返りを省略しました',e);return ''}
  };
  function showNeeds(page){
    const data=window.__ekScout?.();
    if(!data||page.querySelector('.ct-needs'))return;
    const ranks=new Map(data.targets.map(t=>[String(t.id),t]));
    const current=page.querySelector('.scm2-who');
    const selected=ranks.get(current?.dataset.coachId);
    if(!current&&!page.querySelector('.scm2-row'))return;
    const box=el('section','ct-needs','');
    box.append(el('strong','',data.grads+'人が卒業した後の補強ポイント'));
    box.append(el('p','',data.needs.join('・')||'大きな不足はありません。走力と見込みを比べましょう。'));
    if(selected)box.append(el('b','','獲得優先 '+selected.rank+'位　'+selected.tag));
    if(!current)for(const row of page.querySelectorAll('.scm2-row[data-scm-p]')){
      const target=ranks.get(row.dataset.scmP);
      if(!target)continue;
      const rank=el('span','ct-rank','優先 '+target.rank+'位　'+target.tag);
      if(target.rank<=3)rank.classList.add('ct-best');
      row.append(rank);
    }
    (page.querySelector('.scm-body')||page).prepend(box);
  }
  let advanced=false;
  function liveWeek(pp,go,aim,time,suggested){
    const engine=window.__ekHooks,state=window.__bpwState?.(),team=window.__repHooks?.own?.();
    const menu=state?.ui?.ndaC;
    if(!engine?.project||!team||!menu||state.tempo==='daily'||window.__rlLocked?.()||go.disabled)return;
    const choices=menu.list.filter(c=>!c.free);
    if(choices.length!==6||!choices[5].slot||!choices.slice(0,5).every((c,i)=>c.art===['speed','interval','distance','cross','race'][i]))return;
    const root=document.createElement('section');
    root.className='ek-live';
    function useAdvanced(flag){
      advanced=flag;
      pp.classList.toggle('dial-on',!flag);
      root.hidden=flag;
      back.hidden=!flag;
    }
    const back=el('button','dial-back','← レバーで選ぶ');
    back.onclick=()=>useAdvanced(false);
    const cache=new Map();
    const escapeName=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    const pick=choices.findIndex(c=>c.key===menu.pick);
    const start=pick<0?1:pick;
    const day=state.date;
    const recover=menu.rcRace?'taper':'jog';
    const project=(i,v,rc)=>{
      const code=i===5?rc:i+':'+v;
      if(!cache.has(code)){
        const f=engine.project(choices[i].key,v,rc);
        if(!f)throw Error('この練習の予測は利用できません');
        const players={},rows=new Map(f.inputs.map(r=>[r.id,r]));
        for(const m of f.all){
          const r=rows.get(m.id);
          if(r)players[m.id]={speed:m.ds*10,endurance:m.dt*10,done:r.done,fat:r.f1,before:r.f0,risk:r.risk};
        }
        const avg=k=>f.members.length?mean(f.members,m=>m[k])*10:0;
        if(cache.size>=64)cache.delete(cache.keys().next().value);
        cache.set(code,{raw:f,speed:avg('ds'),endurance:avg('dt'),grit:f.grit,done:f.count?f.avg:null,
          fat:f.teamEnd,before:f.before,risk:100*f.anyRisk,distance:f.q.distance,reps:f.q.reps,players});
      }
      return cache.get(code);
    };
    const sample=project(1,33,recover);
    const db={main:sample.raw.members.map(m=>m.id),meta:{}};
    for(const a of team.athletes)if(sample.players[a.id]){
      db.meta[a.id]={grade:a.grade,group:a.group||'—',name:escapeName(a.name),pic:window.Portrait?.svg(a.id,{kind:'athlete',color:team.color,mark:team.short,mood:'neutral'})||''};
    }
    if(!db.main.length||!db.meta[db.main[0]])return;
    root.innerHTML=`
<div id="light">
 <div class="ll-top"><div><button id="aimChange"><span></span> ▾</button><h1>今週の練習</h1></div><button id="compare">6種を比較</button></div>
 <div id="choices" role="group" aria-label="練習の種類"></div>
 <section class="ll-box">
  
  <div class="chartBar"><strong>チームの予測</strong><button id="open" aria-haspopup="dialog">⛶　選手別に拡大</button></div>
  <div id="chart"></div>
  <div id="tip"></div>
<div id="driver"></div>
 </section>
 <button id="play">この練習に決める</button>
 <button id="detailsMode">カード表示・詳細設定へ</button><details><summary>グラフの見方</summary>
 <p>白い線は「標準」の予測。達成率は長いほど、疲労と怪我リスクは短いほど好ましい数値です。強さは軽めを0、追い込みを100とした目盛りです。本数や距離は段階的に変わります。</p>
 <p>伸びは主力選手の平均、達成率は練習1回ごとの完遂確率を選手ごとに平均したもの、疲労は練習前と後の平均です。怪我はチームのうち少なくとも1人が怪我をする確率です。選手別では本人の確率を表示します。</p>
 <p>棒の上限は、伸びがチーム＋4、個人＋11。達成率・疲労・怪我リスクは100が上限です。チームの怪我リスクは、1人以上が怪我をする確率です。値は表示時に丸めています。休養中の達成率は「—」です。</p>
 </details>
</div>
<dialog id="players"><header><b>選手別の予測</b><button class="close">閉じる</button></header>
<div id="head"></div>
<div id="person"><button id="prev" aria-label="前の選手">‹</button><div id="identity"></div><button id="next" aria-label="次の選手">›</button></div>
<div id="pchart"></div><p class="key">白線は標準　／　本人の怪我リスクは0〜100％</p>
<div class="teamhead"><b>部員 28人</b><select aria-label="選手の並び順" id="sort"><option value="main">主力から</option><option value="grow">伸びが大きい順</option><option value="risk">怪我リスク順</option><option value="fat">疲労が高い順</option><option value="done">達成率が低い順</option></select></div>
<div id="roster"></div>
<div id="solo"></div>
</dialog>
<dialog id="compareBox"><header><b>練習を比較</b><button class="close">閉じる</button></header><div id="metricNav" role="group" aria-label="比較する項目"></div><div id="barList"></div><div id="table"></div><p class="key">伸びは主力の平均。行を押すと選べます。</p>
<div id="compareLever"></div></dialog>
`;
    const rcNames=[recover==='jog'?'ジョグ':'調整','完全休養','温泉'];
    const recs=[recover,'rest','onsen'];
    if(!engine.project('c5',33,'onsen')){rcNames.pop();recs.pop()}
    root.querySelector('.teamhead b').textContent='予測対象 '+Object.keys(db.meta).length+'人';
    root.querySelector('.ll-top span').textContent=aim?aim+' '+time:'練習計画';
    root.querySelector('#detailsMode').onclick=()=>useAdvanced(true);
    root.querySelector('#aimChange').onclick=()=>pp.querySelector('[data-ek-aim]')?.click();
    const best=choices.findIndex(c=>c.key===suggested?.dataset.nda);
    const meet=pp.querySelector('.ek-wave .ek-rh .mt-btn');
    if(meet){
      const check=el('button','dial-meet',meet.textContent.trim());
      check.onclick=()=>meet.click();
      root.querySelector('.ll-top').after(check);
    }
    const $=id=>root.querySelector('#'+id),modes=['easy','normal','attack','stretch'],intensity=['軽め','標準','強め','追い込み'],stops=[0,33,67,100],rest=recs,titles=['スピード','インターバル','距離走','クロカン','競り合い練習','調整'],art=['speed','interval','distance','cross','track','morning'];
let chosen=start,load=choices[start].q.ekDial??(state.ekTier==='stretch'?100:choices[start].slot?33:stops[modes.indexOf(choices[start].tier)]??33),method=Math.max(0,recs.indexOf(choices[5].rc)),person=db.main[0];
const initialLoad=load;
const round=Math.round,fmt=n=>n.toFixed(1),pct=x=>x==null?'—':round(x)+'%',rsk=(x,individual)=>x>0&&x<(individual?.01:.1)?(individual?'<0.01%':'<0.1%'):Number(x.toFixed(individual?2:1))+'%';
function btn(label,func){const b=document.createElement('button');b.textContent=label;b.onclick=func;return b}
function value(i=chosen,level=load,id=null){
 const f=project(i,level,rest[method]);
 return id?f.players[id]:f;
}
function title(i=chosen){return i===5?rcNames[method]:titles[i]}
function dose(f){
 const q=f.raw.q;
 if(q.rest)return '練習なし';
 if(q.kind==='recovery')return q.minutes+'分';
 return (q.distance>=10000?q.distance/1000+'km':q.distance+'m × '+q.reps+'本')+'・週'+q.sessions+'回';
}
function caption(){return title()+(chosen===5?'':'・強さ '+load)}
const cards=titles.map((name,i)=>{
 const b=btn(name,()=>{chosen=i;refresh()});const pic=document.createElement('span');pic.className='cd-art-'+art[i];b.prepend(pic);$('choices').append(b);return b;
});
function setLevel(n){load=Number(n);refresh()}
function slider(host,compare=false){
 host.className='control';
 host.innerHTML='<div class="line"><b></b><span></span><output></output></div><div class="rail"><div class="wire">'+stops.map(p=>'<i style="left:'+p+'%"></i>').join('')+'</div><input type="range" min="0" max="100" step="1" aria-label="練習の強さ"></div><div class="tags"></div>';
 const input=host.querySelector('input');
 let pendingFrame=0;
 input.oninput=()=>{
   if(!pendingFrame)pendingFrame=requestAnimationFrame(()=>{pendingFrame=0;setLevel(input.value)});
 };
 input.onchange=()=>{
   cancelAnimationFrame(pendingFrame);pendingFrame=0;
   if(+input.value!==load)setLevel(input.value);
 };
 let was=null;
 return ()=>{
  const off=!compare&&chosen===5,labels=off?rcNames:intensity;
  if(was!==off){
   host.classList.toggle('rest',off);host.querySelector('.rail').hidden=off;
   host.querySelector('.tags').replaceChildren(...labels.map((v,k)=>btn(v,()=>{if(off){method=k;refresh()}else setLevel(stops[k])})));
   was=off;
  }
  input.value=load;input.setAttribute('aria-valuetext','強さ '+load+' / 100');
  host.style.setProperty('--p',load+'%');
  host.style.setProperty('--accent',load<25?'#7de7be':load<55?'#ffdb89':load<84?'#ff9e80':'#d3aeff');
  host.querySelector('.line b').textContent=compare?'練習の強さ':title();
  host.querySelector('.line span').textContent=compare?'':dose(value());
  host.querySelector('output').textContent=off?'':(compare?'':'強さ ')+load;
  [...host.querySelector('.tags').children].forEach((b,k)=>{const active=off?k===method:load===stops[k];b.classList.toggle('on',active);b.setAttribute('aria-pressed',active)});
 };
}
const updateMain=slider($('driver')),updateSolo=slider($('solo')),updateCompare=slider($('compareLever'),true);
const config=[['speed','スピード','#ff9889'],['endurance','持久力','#7de1bb'],['grit','粘り','#ffda8b'],['done','達成率','#78d4ff'],['fat','疲労　練習前 → 練習後','#ffc978'],['risk','怪我リスク','#ff9688']];
function graph(host,individual=false){
 // Keep completion and injury probability together, including on narrow displays.
 const pair=document.createElement('div');
 pair.className='forecast-pair';
 const nodes=config.map(([id,label,color])=>{
  const row=document.createElement('div');row.className='metric';row.dataset.id=id;
  row.innerHTML='<span>'+label+(id==='risk'?'<small class="riskScale">'+(individual?'本人・0〜100%':'1人以上・0〜100%')+'</small>':'')+'</span><div class="meter" aria-hidden="true"><i></i><em></em></div><b></b>';
  if(!individual && (id==='done'||id==='risk')){
   pair.append(row);
   row.firstElementChild.textContent=id==='done'?'達成率':'故障リスク';
   if(id==='risk')row.setAttribute('aria-label','部内で1人以上が故障する確率');
  }else host.append(row);
  return {id,color,row,num:row.lastElementChild,mark:row.querySelector('em')};
 });
 if(!individual){
  const wrapper=document.createElement('div');
  wrapper.append(pair);
  const key=document.createElement('div');
  key.className='forecast-key';
  key.textContent='白線は標準　／　故障リスクは部内で1人以上';
  wrapper.append(key);
  host.append(wrapper);
 }
 return (id=null)=>{
  if(!individual)pair.parentElement.hidden=chosen===5;
  const f=value(chosen,load,id),base=value(chosen,33,id);
  for(const {id:key,color,row,num,mark} of nodes){
   row.hidden=key==='grit'&&(chosen!==4||individual);
   if(row.hidden)continue;
   const n=f[key],max=['risk','fat','done'].includes(key)?100:individual?11:4;
   const percent=x=>Math.min(1,Math.max(0,(x||0)/max));
   row.style.setProperty('--tone',key==='done'&&n!=null&&round(n)<70?'#ffb77d':key==='fat'&&n>=65?'#ff9283':color);
   row.style.setProperty('--v',percent(n));
   if(!individual&&key==='done')row.style.setProperty('--completion-tone',n<70?'#ffb77d':color);
   if(!individual&&key==='risk')row.style.setProperty('--risk-tone',n>=15?'#ff9586':n>=10?'#ffda8b':'#81e3c1');
   mark.hidden=chosen===5||base[key]==null||base[key]===0;
   mark.style.left='min(calc(100% - 2px),'+100*percent(base[key])+'%)';
   row.classList.toggle('empty',n==null);
   num.textContent=n==null?'休養のため対象外':key==='fat'?round(f.before)+'→'+round(n):key==='done'?pct(n):key==='risk'?rsk(n,individual):'+'+fmt(n);
  }
 };
}
const teamChart=graph($('chart')),playerChart=graph($('pchart'),true);
function refresh(){
 cards.forEach((b,i)=>{b.setAttribute('aria-pressed',i===chosen);b.lastChild.textContent=title(i)});
 if(best>=0)cards[best].classList.toggle('best',best===5?method===0:load===initialLoad);
 updateMain();teamChart();
 const f=value(),std=value(chosen,33),warn=chosen!==5&&(round(f.done)<70||f.risk>=15||f.fat>=40);
 $('tip').classList.toggle('warn',warn);
 $('tip').textContent=chosen===5?'回復を優先。疲労の変化を確認しよう。':
 f.raw.over?'強い練習が続いています。故障に注意。':warn?'標準なら達成率 '+pct(std.done)+'、怪我 '+rsk(std.risk,false):
 chosen===3?'山適性も伸びる可能性あり。白線は標準。':
 '白線は標準の予測。レバーで強さを調整。';
 $('play').textContent=caption()+'で1週間進む　›';
 if($('players').open)showPerson();
 if($('compareBox').open)compareRows();
}
function face(id){return '<span class="face">'+db.meta[id].pic+'</span>'}
function ordered(){
 const v=$('sort').value,score=id=>{const f=value(chosen,load,id);return v==='main'?(db.main.includes(id)?1:0):v==='grow'?f.speed+f.endurance:v==='done'?-(f.done??101):f[v]};
 return Object.keys(db.meta).sort((a,b)=>score(b)-score(a));
}
const rows={};
function selectPlayer(id){person=id;showPerson();$('players').scrollTop=0}
function showPerson(){
 updateSolo();playerChart(person);
 const p=db.meta[person];
 $('identity').innerHTML=face(person)+'<div><b>'+p.name+'</b><small>'+p.grade+'年　'+p.group+'班'+(db.main.includes(person)?'　主力':'')+'</small></div>';
 const sort=$('sort').value,order=ordered();
 order.forEach((id,k)=>{
  const a=db.meta[id],f=value(chosen,load,id);
  if(!rows[id]){
   const b=btn('',()=>selectPlayer(id));b.className='rosterBtn';
   b.innerHTML=face(id)+'<span class="rowName">'+a.name+(db.main.includes(id)?'　  ★':'')+'</span><small></small><div class="meter" aria-hidden="true"><i></i></div>';rows[id]=b;
  }
  const row=rows[id];row.classList.toggle('on',id===person);row.setAttribute('aria-pressed',id===person);
  const key=sort==='main'?(chosen===5&&method?'fat':'done'):sort;
  const tag={risk:'怪我',fat:'疲労',done:'達成率',grow:'合計'}[key];
  row.querySelector('small').textContent=tag+' '+paintRow(row,f,key,true);
  if($('roster').children[k]!==row)$('roster').insertBefore(row,$('roster').children[k]||null);
 });
 $('players').querySelector('.key').textContent=chosen===5?'★ は主力の選手です。':'白線は標準の予測　／　★ は主力の選手です。';
}
$('sort').onchange=showPerson;
for(const [id,n] of [['prev',-1],['next',1]])$(id).onclick=()=>{const arr=ordered();selectPlayer(arr[(arr.indexOf(person)+n+arr.length)%arr.length])};
const statSpec={
 done:['達成率',100,'#78d4ff'],fat:['練習後の疲労',100,'#ffc978'],risk:['怪我リスク',100,'#ff9688'],grow:['伸びの合計',22,'#7de1bb']
};
function paintRow(row,f,key,individual){
 const [label,max,tone]=statSpec[key];
 const n=key==='grow'?f.speed+f.endurance:f[key],top=max;
 const color=n==null?'#c2cde3':key==='done'&&round(n)<70?'#ffb77d':key==='fat'&&n>=65?'#ff9283':tone;
 row.style.setProperty('--tone',color);row.style.setProperty('--v',Math.min(1,Math.max(0,n/top)));
 const value=key==='done'?pct(n):key==='fat'?round(n):key==='grow'?'+'+fmt(n):rsk(n,individual);
 row.setAttribute('aria-label',row.querySelector('span.rowName').textContent+'　'+label+' '+(n==null?'対象外':value));
 return value;
}
let view='done';
const views=[['done','達成率'],['fat','疲労'],['risk','怪我'],['all','一覧']];
const modesNav=views.map(([key,txt])=>{
 const button=btn(txt,()=>{view=key;compareRows()});$('metricNav').append(button);return button;
});
const bars=titles.map((_,i)=>{
 const row=btn('',()=>{chosen=i;$('compareBox').close();refresh()});
 row.innerHTML='<span class="rowName"></span><strong></strong><div class="meter" aria-hidden="true"><i></i></div>';
 $('barList').append(row);return row;
});
function compareRows(){
 updateCompare();
 const full=view==='all';
 $('table').hidden=!full;$('barList').hidden=full;
 modesNav.forEach((b,i)=>b.setAttribute('aria-pressed',views[i][0]===view));
 $('compareBox').querySelector('.key').textContent=full?'伸びは主力の平均。行を押すと選べます。':
 (view==='done'?'達成率は長いほど完遂しやすい。':view==='fat'?'練習後の疲労は短いほど低くなります。':'1人以上が怪我をする確率（0〜100％）。')+'行を押して選択。';
 if(full){drawTable();return}
 bars.forEach((row,i)=>{
  row.classList.toggle('on',i===chosen);
  row.setAttribute('aria-pressed',i===chosen);
  row.querySelector('.rowName').textContent=title(i);
  row.querySelector('strong').textContent=paintRow(row,value(i),view,false);
 });
}

function drawTable(){
 updateCompare();
 $('table').innerHTML='<div class="tr"><span>練習と伸び</span><span>達成率</span><span>疲労後</span><span>怪我</span></div>';
 titles.forEach((_,i)=>{
  const f=value(i),b=btn('',()=>{chosen=i;$('compareBox').close();refresh()});b.className='tr'+(chosen===i?' on':'');
  b.innerHTML='<span>'+title(i)+'<small>スピ+'+fmt(f.speed)+' 持久+'+fmt(f.endurance)+(i===4?' 粘り+'+fmt(f.grit):'')+'</small></span><span>'+pct(f.done)+'</span><span>'+round(f.fat)+'</span><span>'+rsk(f.risk,false)+'</span>';
  $('table').append(b);
 });
}
$('open').onclick=()=>{$('players').showModal();showPerson();$('players').scrollTop=0};
$('compare').onclick=()=>{$('compareBox').showModal();compareRows()};
$('play').onclick=()=>{
 if(!go.isConnected||go.disabled||state.date!==day||state.ui.ndaC!==menu)return;
 const f=value().raw;
 if(!engine.setDial(choices[chosen].key,load,rest[method]))return;
 if(window.TasukiForm)window.TasukiForm.pred={date:day,pick:choices[chosen].key,rows:f.inputs.map(r=>({id:r.id,injured:!f.active.includes(r.id),end:r.f1}))};
 trackPlan.set(go,{f,name:title()});
 go.click();
};
for(const close of root.querySelectorAll('.close'))close.onclick=()=>close.closest('dialog').close();
refresh();


    
    pp.prepend(root,back);
    useAdvanced(advanced||pick<0);
  }

  function train(pp) {
    const grid = pp.querySelector(':scope>.nda-g');
    const go = pp.querySelector(':scope>.nda-go[data-nda-go]');
    if (!grid || !go || pp.querySelector('.way-top') || pp.querySelector('.rl-fq,.rl-pm')) return;
    const card=grid.querySelector('.nda-c.on');
    const tr=grid.querySelector('.ek-tr');
    const intensity=tr?.querySelector('.ek-tra');
    if(!card || !intensity) return;
    const suggested=grid.querySelector('.ek-fit')?.closest('.nda-c');
    const aim=text(pp,'.ek-aimb b');
    const time=text(pp,'.ek-aimw');
    const active=text(card,':scope>b');
    const recommended=suggested && text(suggested,':scope>b');
    const caution=pp.querySelector('.ekx-ng,.ekx-wn');
    const selected=text(intensity,'.ek-trb.on');
    const rest=intensity.querySelector('[data-ek-rc]');
    const daily=pp.querySelector('[data-rl-dy="0"]');
    const head=el('div','way-top','');
    const change=el('button','way-switch','');
    change.type='button';
    const title=el('strong','',aim ? aim+' '+time : '今週の練習');
    head.append(title,change);
    function mode(){
      pp.classList.toggle('way-simple',!full);
      change.textContent=full?'操作ガイドを表示':'ガイドを隠す';
      change.setAttribute('aria-expanded',String(!full));
    }
    change.addEventListener('click',event=>{event.stopPropagation();full=!full;mode()});
    grid.before(head);
    const one=row(1,'練習を1つ選ぶ');
    const cue=el('div','way-cue','');
    cue.setAttribute('role','status');
    if(caution){
      cue.textContent='予測に注意点があります。強さや内容を見直そう。';
    } else if(suggested===card){
      cue.textContent='◎「'+active+'」を選択中。下の赤いボタンで進めます。';
    } else {
      cue.textContent=recommended?'迷ったら ◎「'+recommended+'」がおすすめ。':'カードを押すと下の予測が変わります。';
    }
    const tip=el('div','way-tip','');
    tip.append(one,cue);
    grid.before(tip);
    const hint=rest?'疲れを抜く方法を選べます':selected==='標準'?'迷ったら標準のままでOK':selected==='軽め'?'負担を抑える設定です':'疲労と怪我の予測を確認';
    const two=row(2,rest?'調整方法を選ぶ':'強さを選ぶ',hint);
    tr.before(two);
    const three=row(3,'予測を確認して進む',daily?'1日ずつ進行':'赤いボタンで決定');
    const data=pp.querySelector(':scope>.ek-pred');
    if (data) data.before(three);
    const badge=el('span','way-picked','✓ 選択中');
    badge.setAttribute('aria-hidden','true');
    card.append(badge);
    const cta=el('span','way-verb','この内容で進む');
    go.prepend(cta);
    try{attachComparison(pp,grid)}catch(error){console.warn('練習予測を表示できません',error)}
    mode();
    try{liveWeek(pp,go,aim,time,suggested)}catch(e){console.warn('カード表示に切り替えます',e)}
  }

  function help(host,title,copy,jump) {
    const line=el('div','way-help','');
    const body=el('div','','');
    body.append(el('b','',title),el('p','',copy));
    line.append(body);
    if (jump) {
      const btn=el('button','',jump.label);
      btn.type='button';
      btn.addEventListener('click',event=>{event.stopPropagation();jump.run()});
      line.append(btn);
    }
    host.prepend(line);
  }
  function other(main) {
    const team=main.querySelector(':scope>.sd-roster');
    const scout=main.querySelector(':scope>.scm-page');
    const page=team||scout;
    if (!page || page.querySelector('.way-help')) return;
    if(team){
      const sort=team.querySelector('[data-sd-sort]');
      const canSort=sort?.querySelector('option[value="fatigue"]');
      help(team,sort?.value==='fatigue'?'疲労の高い順に並んでいます':'選手の調子を確認しよう',
        canSort?'名前を押すとカルテが開きます。疲れた選手から確認できます。':'名前を押すと、記録や得意な距離を確認できます。',
        canSort && sort.value!=='fatigue'?{label:'疲労順にする',run:()=>{
          sort.value='fatigue';
          sort.dispatchEvent(new Event('change',{bubbles:true}));
        }}:null);
    }else{
      try{showNeeds(page)}catch(e){console.warn('補強案を省略しました',e)}
      const left=text(scout,'.scm-h span b:last-child');
      const detail=scout.querySelector('[data-scm-back]');
      const first=scout.querySelector('[data-scm-p]');
      const visit=scout.querySelector('[data-scm-act="visit"]:not(:disabled)');
      const invite=scout.querySelector('[data-scm-act="invite"]:not(:disabled)');
      if(left==='0'){
        help(page,'今の行動回数を使い切りました','練習で日程を進めると、半月ごとに行動回数が戻ります。');
      }else if(detail && (visit||invite)){
        help(page,'この選手をどうする？', [visit?'「視察する」で伸びしろを調べます。':'',invite?'「誘う」で入学の見込みを上げます。':''].join(''));
      }else if(!detail && first){
        help(page,'来春の新入生を探そう','気になる選手の名前をタップ。詳細を見るだけなら行動回数は減りません。');
      }else if(!detail && scout.querySelector('[data-scm-tab="star"].on')){
        help(page,'気になる選手を登録しよう','「狙い目」で選手を開き、下の「☆ 狙う選手にする」を押します。');
      }
    }
  }

  // Keep this observer scoped to menu redraws, excluding races and training animations.
  function refresh(){
    if(!document.body.classList.contains('ek-on'))return;
    const main=root.querySelector('main.main');
    if (!main) return;
    const pp=main.querySelector('#pp-root.ek-v2:not(.home)');
    if(pp) train(pp);
    else other(main);
  }
  let queued=false;
  const observe=new MutationObserver(changes=>{
    if (queued || !document.body.classList.contains('ek-on'))return;
    const match = 'main.main,.ek-v-team,.ek-v-scout,.nc-screen,#pp-root,.nda-g,.scm-page,.scm-h,.sd-roster,.sd-filters,.ek-tr';
    if(!changes.some(c=>Array.from(c.addedNodes).some(n=>n.nodeType===1 && n.matches(match)))) return;
    queued=true;
    queueMicrotask(()=>{queued=false;refresh()});
  });
  observe.observe(root,{childList:true,subtree:true});
  refresh();
})();

// Use the same values that the game reveals in the athlete and recruiting views.
(()=>{
  const el=(tag,cls,text='')=>{const node=document.createElement(tag);node.className=cls;node.textContent=text;return node};
  const own=()=>window.__repHooks?.own?.();
  const signed=x=>(x>0?'+':'')+Number((x*10).toFixed(1));
  function roster(row){
    if(row.querySelector('.ts-weapon'))return;
    const a=own()?.athletes.find(x=>x.id===row.dataset.player),main=row.querySelector('.tm-main');
    if(!a||!main)return;
    const k=a.speed>=a.stamina?'speed':'stamina';
    const badge=el('span','ts-weapon',(k==='speed'?'スピード':'持久力')+' '+Math.round(10*a[k]));
    if(a.sp?.length)badge.append(el('b','',' ★'+a.sp.length));
    main.append(badge);
  }
  function athlete(hero){
    const panel=hero.parentElement,team=own(),id=panel.querySelector('[data-favorite-player]')?.dataset.favoritePlayer;
    const a=team?.athletes.find(x=>String(x.id)===id);
    if(!a||panel.querySelector('.ts-form'))return;
    const vals=[...panel.querySelectorAll('.pl-ability .ability-row')].map(e=>parseFloat(e.querySelector('.tiny-meter i')?.style.width));
    if(vals.length!==5)return;
    const card=el('div','ts-form'),chart=el('div','ts-radar'),list=el('div','ts-numbers');
    const names=['スピード','持久力','粘り','上り','下り'];
    const pos=(i,r)=>[76+Math.sin(i*2*Math.PI/5)*r,68-Math.cos(i*2*Math.PI/5)*r].map(v=>v.toFixed(1));
    const scale=r=>vals.map((_,i)=>pos(i,r).join(',')).join(' ');
    const known=vals.map((v,i)=>Number.isFinite(v)?i:null).filter(i=>i!==null);
    chart.innerHTML='<svg aria-hidden="true" viewBox="0 0 152 130">'+
      [12,24,36,48].map(r=>'<polygon points="'+scale(r)+'" fill="none" stroke="#465e79"/>').join('')+
      vals.map((_,i)=>'<path d="M76 68L'+pos(i,48)+'" stroke="#465e79"/>').join('')+
      '<polygon points="'+known.map(i=>pos(i,vals[i]*.48)).join(' ')+'" fill="#69d8bc40" stroke="#73dfbc" stroke-width="2"/>'+
      known.map(i=>'<circle cx="'+pos(i,vals[i]*.48)[0]+'" cy="'+pos(i,vals[i]*.48)[1]+'" r="2.6" fill="#a8f8da"/>').join('')+
      names.map((n,i)=>'<text x="'+pos(i,60)[0]+'" y="'+(+pos(i,60)[1]+4)+'" fill="'+(known.includes(i)?'#f8e0a4':'#bdcce0')+'" text-anchor="middle" font-size="10">'+n+(!known.includes(i)?'？':'')+'</text>').join('')+'</svg>';
    list.append(el('b','','能力値 ・ 入部時比'));
    names.forEach((name,i)=>{
      const line=el('div','',name),v=vals[i],key=['speed','stamina'][i];
      line.append(el('strong','',known.includes(i)?String(Math.round(v*10)):'未確認'));
      if(key&&known.includes(i)&&Number.isFinite(a.initial?.[key])&&Number.isFinite(a[key])){
        const delta=a[key]-a.initial[key];
        line.append(el('em',delta<0?'loss':'',signed(delta)));
      }
      list.append(line);
    });
    card.append(chart,list);
    const records=el('div','ts-bests');
    const times=panel.querySelectorAll('.profile-records > div > b');
    const half=Math.round(a.pbHalf);
    const two=n=>String(n).padStart(2,'0');
    const halfTime=Number.isFinite(half)&&half>0?
      [Math.floor(half/3600),two(Math.floor(half/60)%60),two(half%60)].join(':'):'—';
    for(const [label,time] of [['5000m',times[0]?.textContent],['10000m',times[1]?.textContent],['ハーフ',halfTime]]){
      const cell=el('div','');
      cell.append(el('small','',label),el('b','',time||'—'));
      records.append(cell);
    }
    records.setAttribute('role','group');
    records.setAttribute('aria-label','自己ベスト');
    card.append(records);
    const links=el('div','ts-shortcuts');
    for(const [key,name] of [['rec','自己ベスト'],['grow','成長'],['sp','★ 特殊能力 '+(a.sp?.length||0)]]){
      const tab=key==='grow'?[...panel.querySelectorAll('[data-pl-tab]')].find(b=>b.textContent==='成長'):panel.querySelector('[data-pl-tab="'+key+'"]');
      if(!tab)continue;
      const b=el('button','',name);b.type='button';
      b.onclick=()=>{tab.click();panel.querySelector('.pl-tabs')?.scrollIntoView({block:'start'})};
      links.append(b);
    }
    hero.style.setProperty('--uni',/^#[0-9a-f]{6}$/i.test(team.color)?team.color:'#406c84');
    hero.classList.add('ts-athlete');
    hero.after(card,links);
  }
  function scout(row){
    const head=row.querySelector('.scm2-r1')||row;
    if(head.querySelector('.ts-face'))return;
    const id=row.dataset.scmP||row.dataset.coachId;
    if(!id)return;
    const face=el('span','ts-face');
    face.innerHTML=window.Portrait?.svg(id,{kind:'athlete',color:'#647b95',mood:'neutral'})||'';
    head.prepend(face);
    if(row.dataset.scmP)return;
    const page=row.closest('.scm-page');
    for(const box of page?.querySelectorAll('.scm2-box')||[]){
      if(!box.querySelector('.scm2-h')?.textContent.includes('見立て'))continue;
      box.classList.add('ts-reveal');
      for(const val of box.querySelectorAll('.scm2-rw b'))val.classList.toggle('found',val.textContent.trim()!=='？');
    }
  }
  // Overview samples from the running view (courses/race.js). Axes differ per leg.
  const hills=[[[0,6],[8,8],[14,4],[21.3,4]],[[0,4],[8,15],[11,25],[13,62],[15,40],[19,35],[21,70],[23.1,48]],[[0,48],[4,30],[9,10],[21.4,5]],[[0,5],[14,10],[18,25],[20.9,35]],[[0,35],[3,100],[6,300],[9,430],[12,600],[14,720],[16.2,874],[18,800],[20.8,725]],[[0,725],[4.6,874],[7,720],[10,560],[13,400],[16,200],[18,100],[20.8,35]],[[0,35],[5,20],[10,25],[15,15],[21.3,10]],[[0,10],[12,8],[15.5,15],[16.5,50],[21.4,45]],[[0,48],[2,70],[10,60],[13,25],[23.1,5]],[[0,5],[23,5]]];
  function board(node){
    if(node.dataset.ts)return;
    node.dataset.ts='1';
    const slots=[...node.querySelectorAll('.nd-slot')];
    if(!slots.length)return;
    const enabled=node.querySelectorAll('[data-runner]').length>1;
    const note=el('p','ts-note',enabled?'左の区間をドラッグして入れ替え。タップで候補を選択。':'区間をタップして候補を選択。');
    node.querySelector('.nd-head')?.before(note);
    const reveal=(slot)=>{
      const k=+slot.dataset.ebSlot,h=hills[k];
      if(!h||slots.length!==10||!node.querySelector('.nd-sum')?.textContent.includes('往路'))return;
      const min=Math.min(...h.map(p=>p[1])),max=Math.max(...h.map(p=>p[1]));
      const path=h.map(([d,z])=>(2+44*d/h.at(-1)[0]).toFixed(1)+','+(14-12*(z-min)/Math.max(55,max-min)).toFixed(1)).join(' ');
      const glyph=el('span','ts-course');
      glyph.innerHTML='<svg viewBox="0 0 48 16" role="img" aria-label="コース概略 標高'+min+'〜'+max+'m"><polygon points="2,16 '+path+' 46,16" fill="#67dabc40"/><polyline points="'+path+'" stroke="#88e1cc" fill="none" stroke-width="1.6"/></svg>';
      slot.querySelector('.nd-leg')?.append(glyph);
      if(slot.nextElementSibling?.classList.contains('nd-open'))slot.nextElementSibling.prepend(el('div','ts-note','コース概略　標高 '+min+'〜'+max+'m　／　区間ごとに縮尺が異なります'));
    };
    for(const slot of slots){
      reveal(slot);
      const handle=slot.querySelector('.nd-leg');
      if(!enabled||!slot.dataset.runner||!handle)continue;
      handle.classList.add('ts-grip');
      handle.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||e.button!==0)return;
        let end,drag=false;
        const hit=ev=>document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.nd-slot[data-runner]');
        const move=ev=>{
          if(ev.pointerId!==e.pointerId)return;
          if(!drag&&Math.hypot(ev.clientY-e.clientY,ev.clientX-e.clientX)<9)return;
          drag=true;slot.classList.add('ts-drag');
          end?.classList.remove('ts-drop');end=hit(ev);
          if(end&&end!==slot&&slots.includes(end))end.classList.add('ts-drop');
        };
        const up=ev=>{
          if(ev.pointerId!==e.pointerId)return;
          document.removeEventListener('pointermove',move,true);
          document.removeEventListener('pointerup',up,true);
          document.removeEventListener('pointercancel',up,true);
          slot.classList.remove('ts-drag');end?.classList.remove('ts-drop');
          if(!drag||ev.type!=='pointerup')return;
          const stop=evt=>{if(evt.target.closest?.('.nd-slot')){evt.preventDefault();evt.stopImmediatePropagation()}};
          window.addEventListener('click',stop,true);
          setTimeout(()=>window.removeEventListener('click',stop,true),140);
          const dest=hit(ev);
          if(!node.isConnected||!slots.includes(dest)||slot===dest)return;
          const allows=(a,b)=>a.dataset.accept.split(' ').includes(b.dataset.runner);
          if(!allows(dest,slot)||!allows(slot,dest)){
            note.textContent='その区間には配置できません。候補を確認してください。';return;
          }
          // Route through the game's eligibility, squad and duplicate checks.
          const b=document.createElement('button');
          b.hidden=true;b.type='button';b.dataset.ebPick=slot.dataset.runner;b.dataset.ebFor=dest.dataset.ebSlot;
          node.append(b);b.click();b.remove();
        };
        document.addEventListener('pointermove',move,true);
        document.addEventListener('pointerup',up,true);
        document.addEventListener('pointercancel',up,true);
      });
    }
  }
  function result(list){
    const row=list.querySelector(':scope>.me');
    if(!row||list.previousElementSibling?.classList.contains('ts-place'))return;
    const text=[...row.children].map(n=>n.textContent.trim()).filter(Boolean).join('　');
    if(text)list.before(el('div','ts-place','自校　'+text));
  }
  const targets={'.sd-roster .tm-row[data-player]':roster,'.profile-hero':athlete,'.scm2-row,.scm2-who':scout,'.nd-board':board,'.av-rows,.ar-sts':result};
  function paint(root){
    for(const [key,fn] of Object.entries(targets)){
      if(root.matches(key))fn(root);
      root.querySelectorAll(key).forEach(fn);
    }
  }
  new MutationObserver(records=>{
    if(!document.body.classList.contains('ek-on'))return;
    for(const rec of records)for(const n of rec.addedNodes){
      if(n.nodeType===1&&!n.matches('svg,path,span,i,b,small,canvas')&&!n.closest('.ek-live,.ts-form,.ts-shortcuts'))paint(n);
    }
  }).observe(document.body,{childList:true,subtree:true});
  paint(document.body);
})();
