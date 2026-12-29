// V86 战前军令。免费候选与指定出战分开，保存后才变更库存。
window.Orders86=(()=>{
'use strict';
const $=id=>document.getElementById(id),dlg=$('orders86'),byID=new Map(ALL_HEROES.map(h=>[h.id,h]));
const forms137=()=>Ink137.forms(pool());
const pool=()=>ALL_HEROES.filter(h=>HeroPrison.eligible(h.id));
const names={pick:'点将卡',swap:'换将卡'},price={pick:8800,swap:3800};
const wallet=()=>({rev:0,...PROFILE.orders86,pick:Seals86.qty(0),swap:Seals86.qty(1)});
const icon=k=>'<i class="badge86 '+k+'" role="img" aria-label="'+names[k]+'"></i>';
const mode=()=>document.querySelector('#mode-selector [data-mode="'+lobbyMode+'"] div')?.innerText.trim()||lobbyMode;
const owns=()=>[PROFILE,window.__WSS_CURRENT_USER,lobbyMode];
const same=c=>c&&owns().every((v,i)=>c[i]===v);
let owner,round,shown=[],screen='',page=0,chosen,working=false,back=null;
function message(t){
 if(!dlg.open)return showToast(t);
 $('notice86').textContent=t;
}
function save(w,patch={}){
 try{
  const saved=JSON.parse(localStorage.getItem('wanshisha_profile_v3')||'{}');
  if((saved.orders86?.rev||0)!==w.rev){message('军令已在其他页面变更，请刷新后再试');return false}
  const {pick,swap,...meta}=w;
  const items={...PROFILE.bag?.items,...Seals86.pack(pick,swap)};
  if(!pick)delete items[Seals86.id(0)];
  if(!swap)delete items[Seals86.id(1)];
  if(!W81.persist({...patch,bag:{...PROFILE.bag,items},orders86:{...meta,rev:w.rev+1}})){message('未能保存，请检查存档空间或重新登录');return false}
 }catch{message('无法写入存档，请稍后再试');return false}
 window.__wssScheduleAccountSync?.();paint();return true
}
function paint(){
 const w=wallet();
 for(const key of ['pick','swap'])document.querySelectorAll('[data-qty86="'+key+'"]').forEach(el=>el.textContent=w[key]);
 $('btn-prematch-reroll').disabled=shown.length>=pool().length;
 $('btn-prematch-reroll').title=$('btn-prematch-reroll').disabled?'已列出全部可出战武将':'消耗一张换将卡，保留身份';
}
function role(w){
 if(!Court70.identity(lobbyMode))return null;
 const pref=Court70.pref(),key=[lobbyMode,pref.id,pref.role].join('/');
 if(key!==w.rule||!w.role){w.rule=key;w.role=Court70.draft(lobbyMode)}
 return w.role
}
function random(list,n){
 const w=wallet(),available=new Set(list.map(h=>h.id)),old=(w.batch||[]).filter(id=>available.has(id));
 const ids=[...new Set(old)];
 if(ids.length<n){const used=new Set(ids);ids.push(...shuffle(list.filter(h=>!used.has(h.id))).slice(0,n-ids.length).map(h=>h.id))}
 const identity=role(w);
 if(JSON.stringify(ids)!==JSON.stringify(w.batch)||w.rule!==wallet().rule){
  w.batch=ids;if(!save(w))return null
 }
 round=owns();shown=ids.slice(0,n);paint();
 return {heroes:shown.map(id=>byID.get(id)),identity}
}
function launch(id,paid){
 const dark=paid&&id===Ink137.pick.id;if(dark)id=1174;
 if(working||!same(paid?owner:round)||!HeroPrison.eligible(id)||(!paid&&!shown.includes(id)))return message('候选已变化，请重新选将');
 if(G&&!G.over&&!$('battle-screen').classList.contains('hidden'))return message('请先结束当前战局');
 const w=wallet();
 if(paid&&w.pick<1)return supply();
 if(lobbyMode==='guozhan'&&pool().length<2)return message('国战需要两位可出战的武将');
 const forcedRole=role(w);
 working=true;
 try{
  const prev=G;
  const oldSub=selectedSubHeroId;
  if(lobbyMode==='guozhan')selectedSubHeroId=sub(byID.get(id)).id;
  startMatch(id,lobbyMode,{inkStart137:dark,forcedRole,order86:()=>{
   if(paid)w.pick--;
   delete w.batch;delete w.rule;delete w.role;delete w.sub;
   return save(w)
  }});
  if(prev===G){selectedSubHeroId=oldSub;return}
  lobbyInk137=dark;selectedLobbyHeroId=id;round=null;shown=[];selectedSubHeroId=null;
  $('prematch-draft-modal').classList.add('hidden');window.closeWssBattleDrawer?.();
  if(dlg.open)dlg.close();
 }finally{working=false}
}
function sub(main){
 const prior=byID.get(wallet().sub);
 if(prior&&prior.id!==main.id&&HeroPrison.eligible(prior.id))return prior;
 const list=pool().filter(h=>h.id!==main.id);
 return list.find(h=>h.f===main.f)||list[0]
}
function refresh(kind){
 const w=wallet(),isSub=kind==='sub',main=byID.get(selectedLobbyHeroId);
 if(!isSub&&!same(round))return message('请重新打开选将台');
 if(!w.swap)return supply();
 const banned=new Set(isSub?[main.id,sub(main)?.id]:shown);
 const others=shuffle(pool().filter(h=>!banned.has(h.id)));
 if(!others.length)return message('已无其他可换武将，不消耗换将卡');
 const next=others[0];
 const info=isSub?'更换当前副将【'+sub(main).n+'】':'保留本局身份，替换当前 '+shown.length+' 位候选。武将池较小时，部分候选会保留';
 view('swap','确认换将',`<div class="receive86">${icon('swap')}<div><h3>换将卡 × ${w.swap}</h3><p>${info}。本次消耗 1 张，换将后剩余 ${w.swap-1} 张。</p></div></div><footer><button data-o="close">取消</button><button class="prime86" data-o="swap">消耗 1 张 · 换将</button></footer>`);
 back=()=>{
  if(!same(owner)||w.rev!==wallet().rev||!HeroPrison.eligible(next.id))return message('候选已变化，请返回重试');
  if(isSub)w.sub=next.id;
  else w.batch=others.slice(0,shown.length).map(h=>h.id).concat(shuffle(shown.slice()).slice(0,Math.max(0,shown.length-others.length)));
  w.swap--;if(!save(w))return;
  dlg.close();
  if(isSub){selectedSubHeroId=next.id;updateSelectedSummary()}
  else window.redraw86();
  showToast('换将成功 · 换将卡 −1')
 }
}
function view(k,title,body){
 screen=k;owner=owns();back=null;
 dlg.innerHTML='<header><div><small>万界狂想曲　/　'+mode()+'</small><h2>'+title+'</h2></div><button data-o="close" aria-label="关闭">关闭 ×</button></header>'+body+'<div id="notice86" role="status"></div>';
 if(!dlg.open)dlg.showModal()
}
function supply(){
 const w=wallet(),prior=dlg.open&&screen==='pick'?chosen:null;
 view('supply','军令补给',`<p><b>${Thursday86.tag()}</b>　余额 ${PROFILE.yuanbao.toLocaleString()} 元宝</p><div class="stock86">${['pick','swap'].map(k=>`<article>${icon(k)}<h3>${names[k]} × ${w[k]}</h3><p>${k==='pick'?'指定已拥有的可出战主将':'重抽一批候选或更换国战副将'}</p><button class="prime86" data-o="buy" data-key="${k}" data-quote="${Thursday86.price(price[k])}" ${PROFILE.yuanbao<Thursday86.price(price[k])?'disabled':''}>${Thursday86.show(price[k],'元宝')} · 1 张</button></article>`).join('')}</div><footer><small>邮箱、抽奖、签到、任务、开箱和活动均可得。</small>${prior?'<button data-o="return">返回点将</button>':''}</footer>`);
 back=()=>picker(prior)
}
function picker(id=lobbyInk137&&selectedLobbyHeroId===1174?Ink137.pick.id:selectedLobbyHeroId){
 const w=wallet(),a=forms137();if(!a.length)return message('暂无可出战武将');
 chosen=a.some(h=>h.id===id)?id:a[0].id;
 view('pick','点将出征',`<div class="search86"><input id="text86" placeholder="姓名、称号、技能或编号" aria-label="搜索可出战武将"><select id="faction86" aria-label="筛选阵营"><option value="">全部阵营</option>${FACTIONS.filter(f=>a.some(h=>h.f===f.id)).map(f=>'<option value="'+f.id+'">'+f.name+'</option>').join('')}</select></div>
 <div class="page86"><button class="short86" data-o="close">返回</button><small id="count86"></small><button data-o="prev">上一页</button><button data-o="next">下一页</button></div>
 <div id="list86"></div><div id="chosen86"></div><footer><button data-o="supply">${icon('pick')} 点将卡 × ${w.pick}　补给</button><button class="prime86" data-o="play">${w.pick?'消耗 1 张 · 出战':'前往补给'}</button></footer>`);
 $('text86').oninput=$('faction86').onchange=()=>{page=0;list()};
 page=Math.floor(a.findIndex(h=>h.id===chosen)/12);list();
 (globalThis.Motion136?.frame||requestAnimationFrame)(()=>{if(screen==='pick'&&dlg.open)$('list86').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})})
}
function list(){
 const q=$('text86').value.trim().toLowerCase(),f=$('faction86').value;
 const a=forms137().filter(h=>(!f||h.f===f)&&(!q||[h.n,h.t,...h.s.map(sk=>sk.n),String(h.id)].some(t=>String(t).toLowerCase().includes(q))||findStyle(h,q)));
 const pages=Math.max(1,Math.ceil(a.length/12));
 page=Math.max(0,Math.min(pages-1,page));
 $('count86').textContent=a.length+' 位可选 · '+(page+1)+' / '+pages;
 dlg.querySelector('[data-o=prev]').disabled=!page;
 dlg.querySelector('[data-o=next]').disabled=page===pages-1;
 const visible=a.slice(page*12,page*12+12);
 $('list86').innerHTML=visible.map(h=>`<button data-o="hero" data-id="${h.id}" aria-pressed="${h.id===chosen}"><img alt="" data-wss-hero-id="${h.id}" src="${getHeroPortrait(h)}" loading="lazy"><strong>${h.n}</strong><small>${FACTION_MAP[h.f].name}</small></button>`).join('')||'<p>没有匹配的可出战武将</p>';
 $('list86').scrollTop=0;
 if(!visible.some(h=>h.id===chosen))chosen=null;
 summary()
}
function summary(){
 const h=chosen===Ink137.pick.id?Ink137.pick:byID.get(chosen),detail=$('chosen86');
 dlg.querySelector('[data-o=play]').disabled=!h;
 if(!h){detail.textContent='请选择一名武将，确认出战才会扣卡。';return}
 const mate=lobbyMode==='guozhan'?sub(h.inkForm137?Ink137.master:h):null;
 detail.innerHTML='<strong>'+h.n+' · '+h.t+'</strong>　'+h.hp+' 体力　'+h.s.map(s=>s.n).join(' / ')+(mate?'　副将 '+mate.n:'')+(lobbyMode==='doudizhu'?'　'+Honor85.mainRate()+' 倍 · 负扣 '+8*Honor85.mainRate()+' 元宝':'')
}
dlg.addEventListener('keydown',e=>e.stopPropagation());
dlg.addEventListener('click',e=>{
 const b=e.target.closest('[data-o]');if(!b||b.disabled||!dlg.open||working)return;
 const a=b.dataset.o;
 if(a==='close'||!same(owner))return dlg.close();
 if(a==='supply')return supply();
 if(a==='play'&&screen==='pick')return launch(chosen,true);
 if(a==='swap'||a==='return')return back?.();
 if(a==='buy'){
  const k=b.dataset.key,w=wallet(),cash=Number(PROFILE.yuanbao);
  const fee=Thursday86.price(price[k]);if(fee!==+b.dataset.quote){supply();return message('价格已变更，请重新确认')}
  if(!names[k]||!Number.isFinite(cash)||cash<fee)return message('元宝不足');
  if(!window.confirm('兑换 1 张'+names[k]+'需 '+fee.toLocaleString()+' 元宝。余额 '+cash.toLocaleString()+' → '+(cash-fee).toLocaleString()+'，确认兑换？'))return;
  if(fee!==Thursday86.price(price[k])){supply();return message('价格已变更，请重新确认')}
  w[k]++;const prev=back,returnable=!!dlg.querySelector('[data-o=return]');
  if(!save(w,{yuanbao:cash-fee,...Thursday86.charge()}))return;
  supply();if(returnable){dlg.querySelector('footer').insertAdjacentHTML('beforeend','<button data-o="return">返回点将</button>');back=prev}
  return message('已兑换 '+names[k]+' × 1，消耗 '+fee+' 元宝')
 }
 if(a==='prev'||a==='next'){page+=a==='next'?1:-1;list()}
 if(a==='hero'){
  chosen=Number(b.dataset.id);
  for(const item of $('list86').children)item.setAttribute('aria-pressed',String(item===b));
  summary()
 }
});
$('orderPick86').onclick=()=>picker();
$('orderShop86').onclick=supply;
$('pmPick86').onclick=()=>picker();
$('btn-prematch-reroll').onclick=()=>refresh('batch');
$('btn-reroll-subhero').onclick=()=>refresh('sub');
$('btn-reroll-draft').onclick=()=>picker();
$('btn-show-unlocked').onclick=()=>picker();
paint();
return {paint,random,launch,picker,sub}
})();
