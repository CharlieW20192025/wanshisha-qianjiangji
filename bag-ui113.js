/* 百工行囊。原键位、邮件、工坊与背包仍使用同一目录。 */
window.BagUI113=(()=>{
'use strict';
const B=BG113,T=Treasury113,R=RoadBag113,L=Locks113,A=AtlasBag113;
const {item,parts,esc,num,rank}=B,$=id=>document.getElementById(id);
let modal,panel,grid,detail,owner,view='bag',cat='all',term='',rarity='all',era=-1,sort='smart',page=0,selected=0,rows=[],cache,seq=0,
 back='',tab='tasks',confirming=null,board=null,road=0,level=0,pack=false,askExit=false,form=null,more=false,detailId=0,kit=false;
const per=40;
// 推荐图鉴每八格轮换一遍门类，每 320 格展示全部物名，再变更时代。
// 两个步长分别与 40、32 互质。编号排序依然完全按旧版编号排列。
let collection,byId;
function catalogue(smart){
 if(!smart)return byId??=Array.from({length:WSS_ITEMS.TOTAL},(_,i)=>i+1);
 return collection??=Array.from({length:WSS_ITEMS.TOTAL},(_,i)=>{
  if(i>=10240)return i+1;
  const c=i%8,n=(Math.floor(i/8)*7+c*3)%40,e=(Math.floor(i/320)+i*11)%32;
  return B.idOf(e,c,n)
 })
}
const extra={wonder:'奇物',gpu:'招募',order:'军令',revive:'复活',social:'互动'};
const opts=(list,cur)=>Object.entries(list).map(([k,v])=>'<option value="'+k+'" '+(String(cur)===k?'selected':'')+'>'+esc(v)+'</option>').join('');
const sel=(id,list,cur,name)=>'<select aria-label="'+name+'" id="'+id+'">'+opts(list,cur)+'</select>';
const btn=(a,label,cls='',disabled=false,id='')=>'<button type="button" data-bg="'+a+'" '+(id?'id="'+id+'" ':'')+'class="'+cls+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
const active=k=>k?'on':'',line=s=>'<p class="bg-sub">'+s+'</p>';
const chip=s=>'<span class="bg-chip">'+s+'</span>';
const art=id=>Loot822.art(item(id)),sname=i=>item(i).name.split('·').pop();
const body=()=>$('bg-body');
const qty=i=>T.count(i);
const hero=(id,title='',desc='')=>'<div class="bg-hero" style="--q:'+item(id).qColor+'"><div class="bg-picture">'+art(id)+'</div><div><small>'+esc(title||item(id).catName)+' · #'+id+'</small><h3>'+esc(item(id).name)+'</h3>'+line(esc(desc||item(id).desc))+'</div></div>';
function tally(bundle,cls=''){
 const arr=Object.entries(bundle);
 return '<div class="bg-bundle '+cls+'">'+arr.slice(0,40).map(([id,n])=>'<div>'+art(id)+'<span>'+esc(item(id).name)+' <strong>×'+num(n)+'</strong></span></div>').join('')+(arr.length>40?'<small>另 '+(arr.length-40)+' 种，共 '+num(arr.reduce((s,v)=>s+v[1],0))+' 件</small>':'')+'</div>'
}
const cats={all:'全部',...Object.fromEntries(B.types.map((x,i)=>[x,B.cat[i]])),extra:'特殊'};
function install(){
 modal=$('wss-bag-modal');if(!modal)return;
 modal.innerHTML='<section id="bg-shell" class="bag-shell">'+
 '<header class="bg-head"><div class="bg-brand"><h2>百工行囊</h2><small id="bag-total-count-pill"></small></div>'+
 '<div class="bg-modes">'+btn('view:bag','我的行囊','on',false,'btn-bag-mode-owned')+btn('view:codex','图鉴','',false,'btn-bag-mode-codex')+btn('view:pin','收藏')+'</div>'+
 '<div class="bg-links">'+btn('kit','领行囊','bg-prize',false,'bg-kit')+btn('ledger','办事簿','',false,'bg-book')+btn('travel','百宝行旅','prime')+btn('more','更多')+btn('close','关闭','',false,'btn-close-bag')+'</div></header>'+
 '<div class="bg-work"><div class="bg-list"><div class="bg-filter"><nav id="bag-cat-tabs">'+Object.entries(cats).map(([k,v],i)=>'<button data-bag-cat="'+k+'" data-bg="cat:'+k+'">'+(i&&i<9?art((i-1)*40+[1,1,3,4,20,2,1,3][i-1]):'')+v+'</button>').join('')+'</nav>'+
 '<div class="bg-find"><input id="bag-search-input" aria-label="搜索道具" type="search" placeholder="名称、用途、编号"><select id="bag-category" aria-label="道具类别">'+opts({...cats,...extra},cat)+'</select>'+
 sel('bag-rarity-filter',{all:'品质',...Object.fromEntries(B.tiers.map((v,k)=>[v,B.title[k]]))},rarity,'品阶')+
 sel('bg-era',{'-1':'时代',...B.eras},era,'时代')+sel('bg-sort',{smart:'推荐',name:'物名',id:'编号',count:'持有',rank:'品质',kept:'保护',gear:'行装'},sort,'排序和筛选')+btn('reset','重置')+'</div></div>'+
 '<div id="bag-item-grid"></div><footer id="bag-pager"><span id="bag-page-info"></span><div>'+btn('prev','上一页','',false,'btn-bag-prev')+'<input id="bg-page" aria-label="跳页" type="number" min="1" inputmode="numeric">'+btn('next','下一页','',false,'btn-bag-next')+'</div></footer></div>'+
 '<aside id="bag-detail-panel"></aside></div><div class="bg-foot"><span id="bag-active-buffs"></span><div id="bagCredit89"></div>'+btn('odd','奇物阁','',false,'openOdd891')+btn('shop','万象工坊')+btn('guide','玩法说明')+'</div></section>';
 grid=$('bag-item-grid');detail=$('bag-detail-panel');
 panel=document.createElement('dialog');panel.id='bg-panel';panel.setAttribute('aria-labelledby','bg-title');document.body.append(panel);
 panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
 panel.addEventListener('keydown',e=>e.stopPropagation());panel.onclick=click;modal.onclick=click;
 modal.addEventListener('change',change);panel.addEventListener('change',change);
 $('bag-search-input').oninput=()=>{term=$('bag-search-input').value.trim().toLowerCase();const t=++seq;setTimeout(()=>{if(t===seq&&!modal.classList.contains('hidden'))filter()},view==='bag'?30:110)};
 $('bg-page').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
 window.openWssBag=open;
 window.refreshBag891=()=>{if(!modal.classList.contains('hidden')){if(owner!==PROFILE){closePanel();reset();owner=PROFILE}refresh()}};
 addEventListener('wss-cloud-applied',()=>{closePanel();window.refreshBag891()});
}
function open(){
 Club82.sync();if(owner!==PROFILE)reset();owner=PROFILE;
 $('stage-bag-dot')?.classList.add('hidden');modal.classList.remove('hidden','viewing');
 refresh();$('btn-close-bag').focus({preventScroll:true})
}
function reset(){view='bag';cat=rarity='all';term='';era=-1;sort='smart';page=selected=0;seq++;$('bag-search-input').value='';modal.classList.remove('viewing')}
function closePanel(){if(panel?.open)panel.close();if(panel)panel.innerHTML='';confirming=null;back='';form=null;board=null;askExit=false}
function close(){closePanel();modal.classList.add('hidden')}
function filter(){page=0;selected=0;modal.classList.remove('viewing');grid.scrollTop=0;refresh()}
function change(e){
 const {id,value}=e.target;
 if(id==='bag-category')cat=value;
 else if(id==='bag-rarity-filter')rarity=value;
 else if(id==='bg-era')era=+value;
 else if(id==='bg-sort')sort=value;
 else if(id==='bg-page'){page=Math.max(0,Math.floor(Number(value)||1)-1);grid.scrollTop=0;paint();return}
 else if(id==='bg-road'){road=+value;return travel()}
 else if(id==='bg-level'){level=+value;return travel()}
 else if(id==='bg-pack'){pack=e.target.checked;return}
 else if(id==='bg-hero'){form.hero=+value;return offer(form)}
 else if(id==='bg-amount'){form.n=Math.max(1,Math.min(9999,Math.trunc(+value||1)));return offer(form)}
 else if(id==='bg-source'){form.source=+value;return}
 else return;
 filter()
}
function matches(i,terms,exact){
 if(exact&&i!==exact)return false;
 const t=item(i),x=t.bg113;
 if(cat!=='all'&&(cat==='extra'?!extra[t.cat]:cat!==t.cat)||rarity!=='all'&&rarity!==t.q||era>=0&&x?.e!==era)return false;
 if(!term||exact)return true;
 const text=searchable(t);return terms.every(k=>text.includes(k))
}
const lookup=[],spellLabels=[];
function searchable(t){
 const x=t.bg113;
 return lookup[t.id]??=[t.name,t.qName,t.catName,t.desc,t.source,x&&[B.modes[x.c],x.label,B.quick[x.c],x.fast,B.places[x.e],B.stampMeta[x.e],spellLabels[(t.id-1)%320]??=R.describe(R.spell(t.id))].join(' ')].join(' ').toLowerCase()
}
function refresh(){
 if(owner!==PROFILE)return;
 const bag=WSS_ITEMS.ensureBag(),s=T.read(),own=Object.keys(bag.items).map(Number).filter(k=>Number.isSafeInteger(k)&&k>0&&k<=WSS_ITEMS.TOTAL&&bag.items[k]>0);
 $('bag-total-count-pill').textContent=num(own.length)+' / '+num(WSS_ITEMS.TOTAL)+' 种';
 $('bg-kit').hidden=!!s.kit;
 const cnt=s.tasks.filter(t=>!T.contractNext(t).length).length+s.notes.filter(t=>t.done>=T.clause(t.id).goal).length;
 $('bg-book').textContent='办事簿'+(cnt?' · '+cnt:'');
 const buffs=['gold2x','exp2x','rep2x'].map((k,i)=>bag.buffs[k]?B.charms[i][1]+' '+bag.buffs[k]+' 场':'').filter(Boolean);
 $('bag-active-buffs').textContent=[...buffs,...s.charms.map(sname)].join(' · ')||'行装 '+s.gear.length+'/4　委托 '+s.tasks.length+'/3　契约 '+s.notes.length+'/3　展品 '+s.shelf.length+'/40';
 Vault89.hud();
 for(const b of modal.querySelectorAll('[data-bag-cat]'))b.classList.toggle('on',b.dataset.bagCat===cat||b.dataset.bagCat==='extra'&&!!extra[cat]);
 for(const b of modal.querySelectorAll('[data-bg^="view:"]'))b.classList.toggle('on',b.dataset.bg==='view:'+view);
 $('bag-category').value=cat;$('bag-rarity-filter').value=rarity;$('bg-era').value=era;$('bg-sort').value=sort;
 const all=view==='codex'?catalogue(sort==='smart'&&cat==='all'&&!term&&era<0):view==='pin'?s.pinned:own;
 const set=new Set(sort==='kept'?s.kept:sort==='gear'?s.gear:[]);
 const plain=cat==='all'&&era===-1&&rarity==='all'&&!term;
 const exact=/^#?\d+$/.test(term)?Number(term.replace('#',''))||-1:0,terms=term.split(/\s+/);
 rows=all.filter(i=>(sort!=='kept'&&sort!=='gear'||set.has(i))&&(plain||matches(i,terms,exact)));
 if(sort==='smart'&&view==='bag'||sort==='rank'){
  const favorite=new Set(s.pinned),scores=new Int16Array(WSS_ITEMS.TOTAL+1),smart=sort==='smart';
  for(const i of rows){
   const it=item(i);
   scores[i]=rank(it)+(smart?(favorite.has(i)?100:0)+(it.bg113?18:0):0)
  }
  rows.sort((a,b)=>scores[b]-scores[a]||(smart?bag.items[b]-bag.items[a]:0)||a-b)
 }else if(sort==='count')rows.sort((a,b)=>(bag.items[b]||0)-(bag.items[a]||0)||a-b);
 else if(sort==='id')rows.sort((a,b)=>a-b);
 else if(sort==='name')rows.sort((a,b)=>(a-1)%320-(b-1)%320||a-b);
 paint()
}
// Selection is updated separately. Reuse the current cells until their actual item data changes.
let shownGrid,shownDetail;
function paint(){
 const pages=Math.max(1,Math.ceil(rows.length/per)),s=T.read();
 page=Math.min(pages-1,page);
 const ids=rows.slice(page*per,page*per+per);
 if(!ids.includes(selected)){selected=ids[0]||0;modal.classList.remove('viewing')}
 $('btn-bag-prev').disabled=page===0;$('btn-bag-next').disabled=page+1===pages;
 $('bg-page').value=page+1;$('bg-page').max=pages;$('bag-page-info').textContent=num(rows.length)+' 种 · '+(page+1)+' / '+pages+' 页';
 const pins=new Set(s.pinned),gear=new Set(s.gear),guards=new Set(s.kept);
 const cells=ids.map(i=>{
  const t=item(i),x=t.bg113,q=qty(i),state=gear.has(i)?'行装':s.charms.includes(i)?'已配':guards.has(i)?'保护':pins.has(i)?'★':'';
  const label=x?x.c===5?['商股交易','卖出','任意两胜','定存','盈利','活期','到期补息','开空补贴','两次盈利','三笔交易','合造','行旅','委托','两笔买入','亏损补贴','两笔卖出','两笔定存','平空','定存到期','解机关','守星门','潮生','三境','常规','扑克','两笔到期','入藏','两段行旅','申购','盈利平空','两次合造','买入补贴','盈利分红','全程行旅','招募','十次招募','开启三箱','双展品','三次胜局','三次机关'][x.n]:x.label:t.catName;
  return '<button type="button" data-bg="select:'+i+'" data-item-id="'+i+'" data-q="'+t.q+'" aria-pressed="'+(selected===i)+'" title="'+esc(t.name+' · '+t.qName+' · '+t.desc)+'" style="--q:'+t.qColor+'" class="bg-card '+active(selected===i)+'">'+
   '<span class="bg-badges"><em>'+state+'</em><b>'+(q?'×'+num(q):'')+'</b></span><span class="bg-icon wss-item-art-wrap">'+art(i)+'</span><strong>'+esc(t.name)+'</strong><small>'+esc(x?B.cat[x.c]+' · '+label:label)+'</small></button>'
 }).join('')||'<div class="bg-none"><h3>'+(view==='pin'?'还没有收藏符合条件的道具':'没有符合条件的道具')+'</h3>'+line('试试搜索「护甲」「聚魂」或某个编号。')+btn('reset','查看全部库存')+btn('view:codex','去图鉴寻找')+'</div>';
 if(shownGrid!==cells||!grid.firstElementChild){grid.innerHTML=cells;shownGrid=cells}
 inspect()
}
function inspect(){
 const i=selected;
 if(!i){shownDetail=null;detail.innerHTML='<div class="bg-none">选择道具查看用途与搭配</div>';return}
 const t=item(i),x=t.bg113,s=T.read(),q=qty(i),inGear=s.gear.includes(i),kept=s.kept.includes(i),star=s.pinned.includes(i);
 const name=x?B.modes[x.c]:t.catName;
 let action='';
 const classic=btn('quick:'+i,x?B.quick[x.c]:t.verb,'soft',kept,'btn-item-use-1');
 if(x){
  const verb=['挑选宝物','接取委托','选择武将','进入机关',x.n<3?'激活'+B.charms[x.n][1]:s.charms.includes(i)?'收回符箓':'装备符箓','签订契约','送入展馆','查看配方'][x.c];
  action=(q||x.c===3?btn('use:'+i,verb,'prime',kept&&x.c!==3,'bg-special'):btn('find:'+i,'工坊制备','prime'))+(q&&(x.c!==4||x.n>=3)?classic:'');
  if(x.c===6&&T.seen(s,x.n))action=btn('gallery','已入藏 · 看展馆','prime')+(q?classic:'');
  if(x.c===1&&s.tasks.some(a=>a.id===i)||x.c===5&&s.notes.some(a=>a.id===i))action=btn('ledger','查看进度','prime')+(q?classic:'')
 }else if(t.cat==='wonder')action=btn('odd:'+t.relic891,'奇物阁','prime',false,'visit891');
 else if(t.cat==='gpu')action=btn('gpu','天机阁招募','prime',false,'bagGo82');
 else if(t.cat==='order')action=btn('order','前往点将台','prime',false,'goOrder86');
 else if(t.cat==='revive')action=btn('life','前往鹤影潮生','prime',false,'rise89');
 else if((t.ranges||t.contents1125)&&q)action=classic;
 else if(t.cat==='social')action=line('牌局中点玩家头像，选择互动。');
 const desc=x?'<section class="bg-desc"><h4>'+name+'</h4><p>'+esc(t.desc)+'</p></section>':'<section class="bg-desc"><p>'+esc(t.desc)+'</p></section>';
 const content='<div class="bg-tags">'+btn('back','‹ 返回列表','',false,'bag-back')+'<span>#'+i+'　'+esc(t.catName)+'</span>'+btn('pin:'+i,star?'★ 已收藏':'☆ 收藏',active(star))+(t.id<Club82.id?btn('keep:'+i,kept?'已保护':'保护',active(kept)):'')+'</div>'+
 '<section class="bg-show" style="--q:'+t.qColor+'"><div class="bg-large wss-item-art-wrap">'+art(i)+'</div><div><h2>'+esc(t.name)+'</h2><small style="color:'+t.qColor+'">'+t.qName+'　·　持有 '+num(q)+'</small></div></section>'+
 desc+(kept?line('已保护。取消保护后才可消耗、售卖或分解。'):'')+
 '<div class="bg-actions">'+action+'</div>'+
 (x?'<section class="bg-skill"><div><h4>行旅招式</h4><span>'+esc(R.describe(R.spell(i)))+'</span></div>'+btn('gear:'+i,inGear?'卸下':'装入行装',inGear?'on':'',!q)+
 '<small>'+t.era+' · '+B.stampMeta[x.e]+'　'+esc(R.describe(B.blessings[x.e]))+'（同朝两件或走本朝古道）</small></section>':'')+
 '<div class="bg-sources">'+line(esc(t.source))+
 (x?btn('find:'+i,'定向制备')+btn('related:'+i,'看同名异代'):'')+
 (q&&i<Club82.id?btn('swap:'+i,'工坊易物','',kept,'bagMarket99')+btn('seal:'+i,'武将战印','',kept,'bagSeal96')+btn('melt:'+i,'熔铸奇物','',kept,'recast891')+btn('sell:'+i,'出售 · '+num(t.sell)+'/件','',kept,'btn-item-sell-1'):'')+'</div>'
 if(shownDetail!==content||!detail.firstElementChild){detail.innerHTML=content;shownDetail=content}
 if(detailId!==i){if(detailId)detail.scrollTop=0;detailId=i}
}
function sheet(title,html,foot='',mode=''){
 const old=panel.open;
 panel.className=mode;panel.innerHTML='<header><h2 id="bg-title">'+esc(title)+'</h2>'+btn('dismiss','返回行囊')+'</header><section id="bg-body">'+html+'</section>'+(foot?'<footer>'+foot+'</footer>':'')+'<output id="bg-error" role="status"></output>';
 if(!old)panel.showModal();
 body().scrollTop=0
}
function warn(msg){if(panel.open&&$('bg-error'))$('bg-error').textContent=msg;else showToast(msg)}
function receipt(q,done=false){
 return (Object.keys(q.cost).length?'<h4>'+(done?'已消耗':'将消耗')+'</h4>'+tally(q.cost,'out'):'')+
 (Object.keys(q.gain).length?'<h4>'+(done?'已入库':'将获得')+'</h4>'+tally(q.gain):'')+
 '<div class="bg-ribbon">'+[q.gold?chip('元宝 +'+num(q.gold)):'',q.rep?chip('声望 +'+num(q.rep)):'',q.xp?chip('经验 +'+num(q.xp)):''].join('')+'</div>'+
 q.lines.map(s=>'<p class="bg-good">'+esc(s)+'</p>').join('')+(!done&&q.comment?line(esc(q.comment)):'')+q.missing.map(m=>'<p class="bg-bad">'+esc(m)+'</p>').join('')
}
function quote(o,returnTo=''){
 const q=T.quote(o);confirming={o,q};back=returnTo;
 sheet(q.label,receipt(q),btn('return','取消')+btn('commit','确认'+(o.op==='claim'?'领取':o.op==='cancel'?'撤回':'执行'),'prime',!!q.missing.length))
}
function complete(o,hash){
 const q=T.execute(o,owner,hash);
 if(o.op==='puzzle')o.board.claimed=true;
 confirming=null;refresh();
 if(['pin','keep','gear'].includes(o.op))return;
 if(q.sound)playSfx('win');
 const next=o.op==='exhibit'||o.op==='wing'?btn('gallery','看展馆'):['note','task','cancel','claim','arm'].includes(o.op)?btn('ledger','办事簿'):btn('travel','去行旅');
 sheet('已完成 · '+q.label,receipt(q,true)||line('已写入存档。'),next+btn('dismiss','收下','prime'),'bg-done')
}
// 随礼与节物沿用旧物品结构，只有合造与聚魂需要读取百工门类。
function offerActionLabel(op,meta){
 if(op==='mix')return meta.c===2?'聚魂':'合造';
 return {quick:'使用',choose:'开箱',sell:'出售'}[op]
}
function offer(o){
 const {op,id}=o,t=item(id),x=t.bg113;form=o;
 let h=hero(id),n=o.n||1;
 const bulk=op==='sell'||op==='quick'||op==='choose';
 if(bulk){
  const size=op==='quick'&&x?x.c===2?10:x.c===7?3:1:1;
  const cap=Math.max(1,Math.min(9999,Math.floor(qty(id)/size)));
  o.n=Math.min(n,cap);
  h+='<div class="bg-amount"><label>份数 <input id="bg-amount" type="number" min="1" max="'+cap+'" inputmode="numeric" value="'+o.n+'"></label>'+btn('amount:1','一份')+btn('amount:'+Math.min(cap,10),'十份','',cap<10)+btn('amount:'+cap,'最多 '+cap)+'</div>'
 }
 if(op==='choose'){
  const c=B.cases[x.n],s=T.read();
  h+='<h4>只取其一</h4><div class="bg-choice">'+[0,1,2].map(k=>{
   const a=T.chest(t,s,k,o.hero||0),i=Object.keys(a.reward)[0];
   return btn('opt:'+k,(i?art(i):A.landmark(x.e))+'<b>'+(k===2?B.bonus[c[3]]:item(i).name)+'</b>',active(k===o.opt))
  }).join('')+'</div>';
  if(o.opt===2&&c[3]==='choose')h+=sel('bg-hero',B.heroLabels,o.hero||0,'聚魂方向')
 }
 if(op==='mix'){
  const m=T.blend(id,o);
  if(x.c===2){
   const list=B.heroChoice(t);
   h+=list.length?'<h4>选择招募目标</h4><div class="bg-choice">'+list.map((v,i)=>btn('opt:'+i,'<img alt="" src="'+esc(getHeroPortrait(v))+'"><b>'+esc(v.n)+'</b><small>'+(DiamondShop.isPrestige(v)?getHeroQuality(v).short+'凭证':getHeroQuality(v).short)+'</small>',active(i===o.opt))).join('')+'</div>':'';
   o.hero=list[o.opt]?.id
  }else{
   const c=T.craft(id,m.take);
   h+='<h4>工艺选择</h4>'+line((c.aligned?'同工种升一阶。':'同工种三件可提升一阶。')+(c.same?'本朝材料齐备，额外产出共仓材料。':''))+
    '<div class="bg-choice pair">'+[c.result,c.alt].map((i,k)=>btn('opt:'+k,art(i)+'<b>'+(k?'改制':'原方')+' · '+item(i).name+'</b><small>'+item(i).qName+'</small>',active(k===o.opt))).join('')+'</div>'
  }
  const ids=[id,...m.choices],used=m.cost;
  const left=ids.filter(i=>T.free(i)>(used[i]||0));
  o.source=left[0];
  h+='<div class="bg-amount"><b>选材 '+m.take.length+' / '+m.need+'</b>'+btn('auto','自动配齐')+btn('clear','只留主材')+btn('remove','退一件','',m.take.length<2)+'</div>';
  if(m.missing&&left.length)h+='<div class="bg-amount">'+sel('bg-source',Object.fromEntries(left.map(i=>[i,item(i).name+' · 余 '+(qty(i)-(used[i]||0))])),o.source,'选取辅料')+btn('add','加入')+'</div>';
  o.mix=m.take.slice(1)
 }
 const q=T.quote(o);
 confirming={o,q};back='';
 sheet(q.label,h+receipt(q),btn('dismiss','取消')+(q.missing.length?btn('find:'+id,'去工坊补货'):btn('commit','确认'+offerActionLabel(op,x),'prime')))
}
function ledger(v=tab){
 tab=v;const s=T.read();
 let h='<nav class="bg-tabs">'+Object.entries({tasks:'委托',notes:'契约',charms:'符箓',history:'记录'}).map(([k,n])=>btn('tab:'+k,n,active(k===v))).join('')+'</nav>';
 if(v==='history')h+=s.history.map(x=>'<p class="bg-log">'+esc(x)+'</p>').join('')||line('暂无处置记录。');
 else if(v==='charms'){
  h+=line('每格携带一枚，成功触发才消耗。战术与常规结算符限标准单机单挑、五人和八人局。');
  h+=T.slots.map((name,i)=>{
   const id=T.worn(s,i);
   return id?'<article class="bg-ticket">'+hero(id,name)+btn('disarm:'+id,'收回')+'</article>':line(name+'　空置')
  }).join('');
  h+=btn('jump:4','选择符箓')
 }else{
  const task=v==='tasks',n=task?1:5;
  h+=line((task?'在对应馆正常获胜，已完成的站点不受失败影响。':'存入契券后，完成指定的游戏内操作，再回这里领取。')+'可同时登记 3 份，撤回会退还道具并清空本单进度。');
  for(const a of s[v]){
   const i=a.id,t=item(i),r=B.route(t.bg113.n),c=T.clause(i),next=task?T.contractNext(a):[],ok=task?!next.length:a.done>=c.goal;
   const progress=task?'已完成 '+(a.done.map(i=>B.venue[i]).join('、')||'0 站')+(ok?'':' · 下一站 '+next.map(j=>B.venue[j]).join(' 或 ')):a.done+' / '+c.goal+' · '+(ok?'可领 '+num(c.face+a.extra)+' 元宝':c.extra);
   h+='<article class="bg-ticket">'+hero(i,ok?'已完成':'进行中')+line(esc(progress))+'<div class="bg-actions">'+btn('cancel:'+i,'撤回')+btn('claim:'+i,ok?'交付领取':'进行中','prime',!ok)+'</div></article>'
  }
  h+=btn('jump:'+n,task?'寻找信物':'挑选契券','soft')
 }
 sheet('办事簿',h,btn('gallery','百物展馆')+btn('travel','百宝行旅','prime'))
}
function gallery(){
 const s=T.read();
 let h=line('已入藏 '+s.shelf.length+' / 40 件。每厅五件，物名相同任选一个时代即可。集齐后选择一项特长带入下次行旅。');
 h+=B.exhibits.map((list,j)=>{
  const ready=T.readyWing(s,j);
  return '<section class="bg-wing"><h4>'+B.themes[j]+' · '+B.museumBonus[j]+'</h4><div>'+list.map(n=>{
   const owned=T.seen(s,n),i=owned||B.idOf(0,6,n);
   return btn('collect:'+n,art(i)+'<small>'+sname(i)+'</small>',owned?'':'vacant')
  }).join('')+'</div>'+(ready?btn('wing:'+j,s.activeWing===j?'已携带 · 停用':'携带特长',active(s.activeWing===j)):'')+'</section>'
 }).join('');
 sheet('百物展馆',h,btn('jump:6','我有的典藏')+btn('travel','去行旅','prime'))
}
function lockPanel(){
 const p=board,t=item(p.id),k=p.k,done=L.solved(p),lit=k===1?L.flood(p.a):[];
 let h=hero(p.id,'秘境 · '+B.locks[k],B.lockRules[k]),map='';
 const cell=(i,html,c='',off=false)=>btn('tile:'+i,html,'bg-tile '+c+(p.selected===i?' chosen':'')+(p.tip?.[0]===i?' hint':p.tip?.[1]===i?' hint2':''),off||done);
 const gem=v=>'<i class="gem-'+v+'">'+['','◆','●','▲'][v]+'</i>';
 if(k===5){
  for(let i=0;i<3;i++){
   const rings=p.a.map((v,j)=>v===i?'<i style="--w:'+(30+j*15)+'%;--h:'+(30+45*j)+'">'+(j+1)+'</i>':'').join('');
   map+=cell(i,'<span class="bg-pillar">'+rings+'</span><small>'+['左柱','中柱','右柱'][i]+'</small>')
  }
 }else if(k===7){
  h+='<div class="bg-target">'+p.goal.map(gem).join('')+'</div>';
  p.a.forEach((v,i)=>{map+='<span>'+gem(v)+'</span>';if(i%3===2)map+=cell(Math.floor(i/3),'→')});
  for(let j=3;j<6;j++)map+=cell(j,'↓')
 }else if(k===4||k===6){
  for(let i=0;i<25;i++)map+=k===4?cell(i,(p.a[0]===i?A.landmark(32):p.a[1]===i?art(1):p.rocks.includes(i)?A.landmark(36):i===p.goal?'◎':'·'),i===p.goal?'goal':''):cell(i,p.a[i]?'<i class="peg"></i>':'·')
 }else p.a.forEach((v,i)=>{
  if(k===0)map+=cell(i,v?'✦':'✧',v?'burn':'');
  if(k===1)map+=cell(i,[0,1,2,3].map(j=>v&(1<<j)?'<i class="bg-tube" style="transform:rotate('+j*90+'deg)"></i>':'').join('')+'<b>'+(i===0?'源':i===15?'终':'')+'</b>',lit.includes(i)?'flow':'');
  if(k===2)map+=cell(i,v||'',v?'tile-num':'blank');
  if(k===3)map+=cell(i,v||p.revealed.includes(i)?art(p.deck[i]):'✤',v?'matched':'',!!v)
 });
 h+='<div class="bg-board k'+k+'" style="--w:'+(k===7?4:p.w)+'">'+map+'</div>'+line('已走 '+p.moves+' 步　'+(done?'机关已解。确认领奖才消耗一把钥匙。':esc(p.note||'可随时重置或退出，不扣钥匙。')));
 sheet(B.locks[k],h,done?qty(t.id)?btn('solve','确认领奖','prime',T.locked(t.id)):btn('find:'+p.id,'未持有 · 去工坊'):btn('hint','提示一步')+btn('undo','撤销','',!p.moves)+btn('restart','重置'),'bg-game')
}
function prep(s){
 const gear=s.gear.filter(i=>qty(i)>0),automatic=!gear.length;
 if(automatic)gear.push(...Object.keys(PROFILE.bag.items).map(Number).filter(i=>B.kind(i)&&qty(i)).slice(0,4));
 const best=s.best[road*3+level];
 return '<section class="bg-road-intro">'+A.landmark(road)+'<div><small>古道 '+(road+1)+' / 32　'+(best?'最高 '+best+' 分':'尚未通关')+'</small><h3>'+B.places[road]+'</h3>'+line('首段 · '+R.laws[road%8])+'</div></section>'+
 '<div class="bg-amount">'+sel('bg-road',B.eras.map((x,i)=>x+' · '+B.places[i]),road,'行旅路线')+sel('bg-level',['游历','涉险','绝境'],level,'难度')+'</div>'+
 line('三段行旅，每段先收集两枚路印，再进右下关口。点相邻格移动。每段每件可用一次，行装不消耗库存。每步自动保存。')+
 '<h4>'+(automatic?'自动选装':'随身行装')+' · '+gear.length+'/4</h4>'+
 gear.map(i=>btn((automatic?'locate:':'unpack:')+i,art(i)+'<span>'+item(i).name+'<small>'+R.describe(R.spell(i))+'</small></span><b>'+(automatic?'查看':'卸下')+'</b>','bg-load')).join('')+
 line('带两件同朝道具，或一件本朝道具，入段时获得对应加成。'+B.eras[road]+'加成 · '+R.describe(B.blessings[road]))+
 (s.supply?'<label><input type="checkbox" id="bg-pack" '+(pack?'checked':'')+'> 消耗一份干粮，首段行力 +3（余 '+s.supply+'）</label>':'')+
 (s.last?line('上次通关 · '+esc(s.last)):'')
}
function travel(){
 const s=T.read(),r=s.run;
 if(!r){
  sheet('百宝行旅',prep(s),btn('dismiss','回行囊选装')+btn('start','出发','prime'),'bg-game');return
 }
 const stage=B.places[r.era]+' · 第 '+(r.leg+1)+' / 3 段';
 const stats='<div class="bg-ribbon">'+[['体力',r.hp],['行力',r.steps],['护甲',r.armor],['刀劲',r.atk],['旅钱',r.cash],['路印',r.seals+'/2']].map(([k,v])=>chip(k+' '+v)).join('')+'</div>';
 if(askExit){sheet('放弃行旅',line('本趟将结束，行装原物保留，未取得的奖励不会发放。'),btn('resume','继续行旅')+btn('abandon','确认放弃','danger'));return}
 if(r.phase==='lost'){sheet(stage,stats+line('行旅止步，行装仍在。试试携带治疗或跨越障碍的招式。'),btn('abandon','返回选装','prime'));return}
 if(r.phase==='camp'){
  sheet(stage,stats+line(r.leg<2?'下段 · '+R.laws[(r.era+r.leg+1)%8]+'。休整后行力和招式会恢复。':'三段已通过。选择一种同朝物品，首次通关双份。')+
  '<div class="bg-choice">'+(r.leg<2?['免费 · 刀劲 +1','2 旅钱 · 回复 4','3 旅钱 · 护甲 +3'].map((n,i)=>btn('camp:'+i,n,'soft',r.cash<[0,2,3][i])).join(''):[1,3,6,7].map((c,i)=>{
   const t=item(B.idOf(r.era,c,(r.score+r.level)%40)),id=T.local(t,c,r.score,r.level+1);
   return btn('prize:'+i,art(id)+'<b>'+item(id).name+'</b>')
  }).join(''))+'</div>',line('选择后自动保存。'),'bg-game');return
 }
 const status=Object.entries({jump:'跨步',free:'轻行',sail:'涉水',hide:'避战',guard:'防陷',calm:'息风'}).filter(([k])=>r[k]).map(([k,v])=>v+' '+r[k]).join(' · ');
 const marker={印:33,关:34,军:35,石:36,险:37,泉:38,箱:39};
 const boardHTML=r.map.map((v,i)=>{
  const here=r.pos===i,d=R.span(r.pos,i),open=r.lit[i],can=d>0&&d<=Math.max(r.jump,1);
  const picture=here?A.landmark(32):!open?'·':marker[v]?A.landmark(marker[v]):v==='水'?'≈':'';
  return '<button data-bg="walk:'+i+'" title="'+(here?'我':open?v:'未探索')+'" aria-label="'+(i+1)+' '+(here?'我':open?v:'迷雾')+'" class="'+(here?'here':!open?'fog':v==='水'?'water':'')+(can?' can':'')+'">'+picture+'</button>'
 }).join('');
 const h=stats+'<div class="bg-voyage"><div><div class="bg-map">'+boardHTML+'</div>'+line('第 '+r.turn+' 步 · '+R.laws[r.law]+'。'+(status||''))+'</div><div class="bg-tools">'+r.gear.map((id,j)=>btn('cast:'+j,art(id)+'<span>'+sname(id)+'<small>'+R.describe(R.spell(id))+'</small></span>','bg-load',r.used.includes(j))).join('')+'</div></div>'+
 '<div class="bg-notice" role="status">'+esc(r.msg)+'</div>';
 sheet(stage,h,btn('rules','地图说明')+btn('exit','放弃')+btn('dismiss','保存退出','prime'),'bg-game bg-voy')
}

function guide(){
 sheet('百工行囊 · 玩法',[
  ['初次使用','领行囊后先选钥匙试试机关，或在任意基础道具的详情中点装入行装。百宝行旅无须消耗道具，每段可发动四种招式。'],
  ['八种用途','宝箱能指定宝物。信物要去对应场馆取胜。碎片用一枚主材配九枚同朝或同名碎片，可自选候选名将。至臻仅得招募凭证，须在图鉴达标后付钻招募。钥匙解机关可多得典藏。'],
  ['携带与合造','前三种双倍符按场次激活，其余符箓在触发时消耗。契约按实际交易或玩法进度结算。典藏永久留馆，满厅选特长。合造以第一件材料定原方，首件辅材影响改制。'],
  ['收藏和保护','收藏可快速查找。保护可防止使用、出售、合造、熔铸、铸印和工坊拆解。批量处理另外跳过收藏与行装。保护时自动卸下已装备的符箓。'],
  ['用途检索','输入“护甲”、“移印”、“武圣”或编号。图鉴中点击定向制备进入万象工坊。右下角的地标代表年代，同名器物可对照不同年代的品质与行旅能力。'],
  ['战斗范围','双倍收益只计算标准单机单挑、五人或八人对局的正收益。教学、定制、联机和投降不扣次数。潮生只在新开战局使用，续战不重复扣。']
 ].map(([a,b])=>'<h4>'+a+'</h4>'+line(b)).join(''),btn('ledger','办事簿')+btn('travel','百宝行旅','prime'))
}
function tools(){
 sheet('行囊工具','<div class="bg-utilities">'+btn('gallery','百物展馆')+btn('odd','万象奇物阁')+btn('shop','万象工坊')+btn('events','活动兑换','',false,'btn-bag-go-events')+
 btn('all','批量开箱','',false,'btn-bag-open-all-chests')+btn('junk','出售凡品材料','danger',false,'btn-bag-sell-junk')+btn('guide','玩法说明')+btn('tab:history','处置记录')+
 Object.entries(extra).map(([k,n])=>btn('cat:'+k,n+'道具')).join('')+
 '</div>'+line('批量开箱与出售会先列出清单，跳过收藏、保护和行装。'),btn('dismiss','返回行囊'))
}
function selectId(i){
 reset();view=qty(i)?'bag':'codex';term='#'+i;$('bag-search-input').value=term;selected=i;refresh();modal.classList.add('viewing')
}
function click(e){
 if(e.target===modal)return close();
 if(e.target===panel)return;
 const el=e.target.closest('button[data-bg]');if(!el||el.disabled||!el.isConnected)return;
 if(owner!==PROFILE){close();showToast('账号已变动，请重开行囊。');return}
 const [key,v]=el.dataset.bg.split(':'),i=Number(v),id=selected,t=item(id),x=t?.bg113;
 try{
  switch(key){
   case 'close':return close();
   case 'dismiss':return closePanel();
   case 'return':{const a=back;confirming=null;if(a==='lock')return lockPanel();if(a==='book')return ledger();if(a==='gallery')return gallery();return closePanel()}
   case 'back':modal.classList.remove('viewing');return;
   case 'more':return tools();
   case 'guide':return guide();
   case 'kit':return quote({op:'kit'});
   case 'reset':reset();return filter();
   case 'cat':closePanel();cat=v;return filter();
   case 'jump':closePanel();reset();cat=B.types[i];return filter();
   case 'view':view=v;return filter();
   case 'prev':case 'next':page+=key==='prev'?-1:1;grid.scrollTop=0;return paint();
   case 'select':if(selected!==i)shownGrid=null;selected=i;modal.classList.toggle('viewing',matchMedia('(max-width:710px)').matches);
    for(const b of grid.querySelectorAll('[data-item-id]')){
     const on=+b.dataset.itemId===i;if(b.getAttribute('aria-pressed')===String(on))continue;
     b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)
    }
    return inspect();
   case 'related':case 'collect':{
    closePanel();const q=key==='related'?sname(i):sname(B.idOf(0,6,i));reset();view='codex';term=q.toLowerCase();$('bag-search-input').value=q;sort='count';return filter()
   }
   case 'locate':closePanel();return selectId(i);
   case 'pin':case 'keep':case 'gear':return complete({op:key,id:i});
   case 'unpack':complete({op:'gear',id:i});return travel();
   case 'ledger':return ledger(T.read().notes.length&&!T.read().tasks.length?'notes':'tasks');
   case 'tab':return ledger(v);
   case 'gallery':return gallery();
   case 'wing':return quote({op:'wing',opt:i},'gallery');
   case 'claim':case 'cancel':return quote({op:key,id:i},'book');
   case 'disarm':return quote({op:'arm',id:i},'book');
   case 'all':case 'junk':return quote({op:key});
   case 'use':{
    const op=['choose','task','mix','puzzle',x.n<3?'quick':'arm','note','exhibit','mix'][x.c];
    if(op==='puzzle'){board=L.start(i);return lockPanel()}
    if(['mix','choose','quick'].includes(op))return offer({op,id:i,opt:0,n:1});
    return quote({op,id:i})
   }
   case 'quick':case 'sell':return offer({op:key,id:i,opt:0,n:1});
   case 'amount':form.n=i;return offer(form);
   case 'opt':form.opt=i;return offer(form);
   case 'auto':delete form.mix;return offer(form);
   case 'clear':form.mix=[];return offer(form);
   case 'remove':form.mix.pop();return offer(form);
   case 'add':if(form.source)form.mix.push(form.source);return offer(form);
   case 'commit':{
    if(!confirming)return;const {o,q}=confirming;confirming=null;
    try{return complete(o,q.fingerprint)}catch(err){confirming={o,q};throw err}
   }
   case 'hint':L.showHint(board);return lockPanel();
   case 'tile':L.move(board,i);return lockPanel();
   case 'restart':board=L.start(board.id);return lockPanel();
   case 'undo':L.undo(board);return lockPanel();
   case 'solve':return quote({op:'puzzle',id:board.id,board},'lock');
   case 'travel':case 'resume':askExit=false;return travel();
   case 'exit':askExit=true;return travel();
   case 'start':case 'walk':case 'cast':case 'camp':case 'prize':case 'abandon':{
    askExit=false;const r=R.update({key:({cast:'use',camp:'next',prize:'claim'})[key]||key,i,era:road,level,pack},owner);
    if(key==='start')pack=false;
    if(!r)refresh();
    if(key==='prize')return sheet('行旅归来','<div class="bg-victory">'+A.landmark(road)+'<h3>'+esc(T.read().last)+'</h3></div>',btn('travel','再走一程')+btn('dismiss','收下','prime'));
    return travel()
   }
   case 'rules':return sheet('古道图例','<div class="bg-legend">'+['你的位置','路印 · 集两枚','关口 · 付体力通行','守军 · 损失 2 体力','岩石 · 消耗刀劲穿过','陷阱 · 损失 2 体力','泉水 · 恢复 3 体力和 2 行力','宝箱 · 获得旅钱'].map((n,j)=>'<div>'+A.landmark(j+32)+n+'</div>').join('')+'</div>'+line('点击相邻格，行走消耗 1 行力。水面额外消耗 1。每 5 步有一次风暴，损失 1 体力。路段规则会改变这些数值。护甲吸收伤害，刀劲优先击退守军。关口消耗为段数加难度（0、1、2）。')+line('招式自动选最近的目标。跨步按横纵距离之和计算。每段最多用招式直接取一枚印。体力归零或行力透支将失败。'),btn('resume','继续行旅','prime'));
   case 'find':case 'shop':case 'swap':{
    closePanel();Market99.open(key==='swap'?i:0,key==='find'?'bag':'badge',key==='find'?i:0);$('foundry99').addEventListener('close',()=>window.refreshBag891(),{once:true});return
   }
   case 'odd':closePanel();return Relics891.open(i||0);
   case 'melt':return Relics891.open(0,i);
   case 'seal':WarSeal96.open(item(i));$('seal96').addEventListener('close',()=>window.refreshBag891(),{once:true});return;
   case 'gpu':if(Draw89.select(t.lite89??Draw89.premium))close();return;
   case 'life':close();$('gate-tide').click();return;
   case 'order':close();switchTab('play');openWssBattleDrawer();return;
   case 'events':close();window.openWssCalendar?.('events');return
  }
 }catch(err){warn(err.message||'操作未完成');if(err instanceof TypeError||err instanceof ReferenceError)console.error(err)}
}
return {install,refresh,open}
})();

// 寰宇绝品 · 2177
